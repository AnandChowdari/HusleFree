"""SOP chunking + BM25 retrieval (pure Python, no extra dependencies).

Chunks are built per heading, and each top-level bullet inside a section becomes
its own chunk (with the heading path prefixed). Bullets are where the real rules
live ("Home Loan ... -> Role: Loan Officer, Required: ..."), so retrieving at that
granularity grounds answers precisely.
"""

from __future__ import annotations

import hashlib
import math
import re
from collections import Counter
from dataclasses import dataclass
from typing import Dict, List, Tuple

_TOKEN_RE = re.compile(r"[a-z0-9₹]+")
_STOP = {
    "the", "a", "an", "and", "or", "to", "of", "for", "in", "on", "at", "is", "are", "be", "i", "my",
    "me", "want", "need", "would", "like", "please", "can", "you", "with", "via", "if", "it", "this",
    "that", "do", "how", "what", "from", "by", "as", "should", "not", "unless", "your", "our",
}


def tokenize(text: str) -> List[str]:
    tokens = [t for t in _TOKEN_RE.findall((text or "").lower()) if t not in _STOP]
    out = []
    for t in tokens:
        # Very light stemming so "loans"/"loan", "transfers"/"transfer" match.
        if len(t) > 4 and t.endswith("s") and not t.endswith("ss"):
            t = t[:-1]
        out.append(t)
    return out


@dataclass
class Chunk:
    chunk_id: str
    heading: str
    text: str
    tokens: List[str]


def chunk_sop(sop_text: str) -> List[Chunk]:
    chunks: List[Chunk] = []
    heading_path: List[Tuple[int, str]] = []
    intro: List[str] = []
    bullet: List[str] = []

    def heading_str() -> str:
        return " > ".join(h for _, h in heading_path) or "SOP"

    def flush_bullet() -> None:
        if bullet:
            body = "\n".join(bullet).strip()
            if body:
                chunks.append(_make_chunk(heading_str(), body, len(chunks)))
            bullet.clear()

    def flush_intro() -> None:
        body = "\n".join(intro).strip()
        if body:
            chunks.append(_make_chunk(heading_str(), body, len(chunks)))
        intro.clear()

    for raw in (sop_text or "").splitlines():
        line = raw.rstrip()
        m = re.match(r"^(#{1,6})\s+(.*)$", line)
        if m:
            flush_bullet()
            flush_intro()
            level = len(m.group(1))
            heading_path = [(lvl, h) for lvl, h in heading_path if lvl < level]
            heading_path.append((level, m.group(2).strip()))
            continue
        if re.match(r"^[-*]\s+", line) or re.match(r"^\d+\.\s+", line):  # top-level bullet
            flush_bullet()
            bullet.append(line)
        elif bullet and (line.startswith(" ") or line.startswith("\t")) and line.strip():
            bullet.append(line)  # nested bullet / continuation
        elif line.strip():
            flush_bullet()
            intro.append(line)
    flush_bullet()
    flush_intro()
    return chunks


def _make_chunk(heading: str, body: str, idx: int) -> Chunk:
    clean = re.sub(r"[*`]", "", body)
    return Chunk(
        chunk_id=f"sop-{idx}",
        heading=heading,
        text=clean,
        tokens=tokenize(heading + " " + clean),
    )


class BM25Index:
    def __init__(self, chunks: List[Chunk], k1: float = 1.4, b: float = 0.7):
        self.chunks = chunks
        self.k1, self.b = k1, b
        self.doc_freq: Counter = Counter()
        for c in chunks:
            self.doc_freq.update(set(c.tokens))
        self.avg_len = sum(len(c.tokens) for c in chunks) / max(1, len(chunks))
        self.tf = [Counter(c.tokens) for c in chunks]

    def _idf(self, term: str) -> float:
        n = len(self.chunks)
        df = self.doc_freq.get(term, 0)
        return math.log(1 + (n - df + 0.5) / (df + 0.5))

    def search(self, query: str, top_k: int = 4) -> List[Tuple[Chunk, float]]:
        terms = tokenize(query)
        if not terms or not self.chunks:
            return []
        scored = []
        for i, chunk in enumerate(self.chunks):
            tf, length, score = self.tf[i], len(chunk.tokens), 0.0
            for t in terms:
                f = tf.get(t, 0)
                if f:
                    score += self._idf(t) * f * (self.k1 + 1) / (f + self.k1 * (1 - self.b + self.b * length / self.avg_len))
            if score > 0:
                scored.append((chunk, round(score, 3)))
        scored.sort(key=lambda x: x[1], reverse=True)
        return scored[:top_k]


_INDEX_CACHE: Dict[str, BM25Index] = {}


def get_index(sop_text: str) -> BM25Index:
    """Index is cached per SOP content hash, so edits to bank_sop.md are picked up live."""
    key = hashlib.md5((sop_text or "").encode("utf-8")).hexdigest()
    if key not in _INDEX_CACHE:
        _INDEX_CACHE.clear()
        _INDEX_CACHE[key] = BM25Index(chunk_sop(sop_text))
    return _INDEX_CACHE[key]
