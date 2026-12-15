export type KioskLanguage =
  | 'English'
  | 'हिन्दी'
  | 'తెలుగు'
  | 'தமிழ்'
  | 'ಕನ್ನಡ'
  | 'മലയാളം'
  | 'मराठी'
  | 'বাংলা';

export interface LanguageOption {
  code: KioskLanguage;
  nativeName: KioskLanguage;
  englishName: string;
}

export const KIOSK_LANGUAGES: LanguageOption[] = [
  { code: 'English', nativeName: 'English', englishName: 'English' },
  { code: 'हिन्दी', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'తెలుగు', nativeName: 'తెలుగు', englishName: 'Telugu' },
  { code: 'தமிழ்', nativeName: 'தமிழ்', englishName: 'Tamil' },
  { code: 'ಕನ್ನಡ', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada' },
  { code: 'മലയാളം', nativeName: 'മലയാളം', englishName: 'Malayalam' },
  { code: 'मराठी', nativeName: 'मराठी', englishName: 'Marathi' },
  { code: 'বাংলা', nativeName: 'বাংলা', englishName: 'Bengali' },
];

export interface QuickRequestTranslation {
  title: string;
  description: string;
  steps: string[];
  badgeLabel: string;
  channelBadge: string;
}

export interface KioskUiStrings {
  preferredLanguage: string;
  mockFallback: string;
  done: string;
  completeIn60: string;
  tapPreviewHint: string;
  interactivePreview: string;
  interactivePreviewDesc: string;
  zeroQueueNeeded: string;
  instantSelfService: string;
  noTokenNeeded: string;
  newRequest: string;
  serveNextGuest: string;
  smartTokenPass: string;
  printPass: string;
  tokenNumber: string;
  assignedCounter: string;
  estimatedWait: string;
  mins: string;
  directionsTitle: string;
  staffBriefSynced: string;
  staffBriefDesc: string;
  syncedBriefLabel: string;
  resultLanguageLabel: string;
  translatingOnly: string;
  selfServiceTimeSummary: string;
  timeSummaryTokenNo: string;
  timeSummaryGuestsAhead: string;
  timeSummaryEstWait: string;
  timeSummaryEstService: string;
  timeSummaryTotalTime: string;
  timeSummaryExpectedDone: string;
  fastTrackApplied: string;
  savedLabel: string;
  noWait: string;
  minUnit: string;
}

export const KIOSK_UI_STRINGS: Record<KioskLanguage, KioskUiStrings> = {
  English: {
    preferredLanguage: 'Preferred Language',
    mockFallback: 'Mock Fallback',
    done: 'Done',
    completeIn60: 'Complete in Under 60 Seconds',
    tapPreviewHint: 'Tap or hover any step to preview the screen path',
    interactivePreview: 'Interactive Step Preview',
    interactivePreviewDesc:
      'Follow the highlighted menu path on your phone or lobby kiosk screen. Tap any step above to highlight its screen action.',
    zeroQueueNeeded: 'Zero Queue Needed!',
    instantSelfService: 'Instant Self-Service Available',
    noTokenNeeded: 'No physical counter token required · Zero branch wait time',
    newRequest: 'New Request',
    serveNextGuest: 'Serve Next Guest',
    smartTokenPass: 'Smart Priority Token Pass',
    printPass: 'Print Pass',
    tokenNumber: 'Token Number',
    assignedCounter: 'Assigned Counter',
    estimatedWait: 'Estimated Wait',
    mins: 'mins',
    directionsTitle: 'Counter Directions & Checklist',
    staffBriefSynced: 'Staff Pre-Brief Synced to',
    staffBriefDesc:
      'Your counter officer has already received your request summary & document checklist on their HUD—no need to repeat yourself!',
    syncedBriefLabel: 'Synced RAG Brief:',
    resultLanguageLabel: 'Result Language',
    translatingOnly: 'Translating...',
    selfServiceTimeSummary: 'Estimated total time: under 1 min (no queue)',
    timeSummaryTokenNo: 'Token no.',
    timeSummaryGuestsAhead: 'Guests ahead',
    timeSummaryEstWait: 'Estimated wait',
    timeSummaryEstService: 'Estimated service time',
    timeSummaryTotalTime: 'Total time to finish',
    timeSummaryExpectedDone: 'Expected done by',
    fastTrackApplied: 'Fast-track applied',
    savedLabel: 'saved',
    noWait: 'No wait',
    minUnit: 'min',
  },
  हिन्दी: {
    preferredLanguage: 'पसंदीदा भाषा',
    mockFallback: 'Mock Fallback',
    done: 'पूर्ण',
    completeIn60: '60 सेकंड से कम में पूरा करें',
    tapPreviewHint: 'स्क्रीन पथ देखने के लिए किसी भी चरण पर टैप या होवर करें',
    interactivePreview: 'इंटरैक्टिव चरण पूर्वावलोकन',
    interactivePreviewDesc:
      'अपने फ़ोन या लॉबी कियोस्क स्क्रीन पर हाइलाइट किए गए मेनू पथ का पालन करें।',
    zeroQueueNeeded: 'कतार की आवश्यकता नहीं!',
    instantSelfService: 'त्वरित सेल्फ-सर्विस उपलब्ध',
    noTokenNeeded: 'काउंटर टोकन आवश्यक नहीं · शून्य प्रतीक्षा समय',
    newRequest: 'नया अनुरोध',
    serveNextGuest: 'अगले ग्राहक की सेवा करें',
    smartTokenPass: 'स्मार्ट प्रायोरिटी टोकन पास',
    printPass: 'पास प्रिंट करें',
    tokenNumber: 'टोकन नंबर',
    assignedCounter: 'आवंटित काउंटर',
    estimatedWait: 'अनुमानित प्रतीक्षा',
    mins: 'मिनट',
    directionsTitle: 'काउंटर निर्देश और दस्तावेज़ सूची',
    staffBriefSynced: 'स्टाफ़ प्री-ब्रीफ़ सिंक किया गया:',
    staffBriefDesc:
      'आपके काउंटर अधिकारी को पहले ही आपके अनुरोध का सारांश और दस्तावेज़ सूची मिल चुकी है!',
    syncedBriefLabel: 'सिंक किया गया RAG ब्रीफ़:',
    resultLanguageLabel: 'परिणाम भाषा',
    translatingOnly: 'अनुवाद हो रहा है...',
    selfServiceTimeSummary: 'अनुमानित कुल समय: 1 मिनट से कम (कोई कतार नहीं)',
    timeSummaryTokenNo: 'टोकन क्र.',
    timeSummaryGuestsAhead: 'आगे प्रतीक्षारत',
    timeSummaryEstWait: 'अनुमानित प्रतीक्षा',
    timeSummaryEstService: 'अनुमानित सेवा समय',
    timeSummaryTotalTime: 'पूर्ण होने का कुल समय',
    timeSummaryExpectedDone: 'अनुमानित समाप्ति समय',
    fastTrackApplied: 'फ़ास्ट-ट्रैक लागू',
    savedLabel: 'बचत',
    noWait: 'कोई प्रतीक्षा नहीं',
    minUnit: 'मिनट',
  },
  తెలుగు: {
    preferredLanguage: 'ఇష్టమైన భాష',
    mockFallback: 'Mock Fallback',
    done: 'పూర్తయింది',
    completeIn60: '60 సెకన్లలోపు పూర్తి చేయండి',
    tapPreviewHint: 'స్క్రీన్ మార్గాన్ని చూడటానికి ఏదైనా దశపై ట్యాప్ చేయండి',
    interactivePreview: 'ఇంటరాక్టివ్ దశ ప్రివ్యూ',
    interactivePreviewDesc:
      'మీ ఫోన్ లేదా లాబీ కియోస్క్ స్క్రీన్‌పై హైలైట్ చేసిన మెను మార్గాన్ని అనుసరించండి.',
    zeroQueueNeeded: 'క్యూ అవసరం లేదు!',
    instantSelfService: 'తక్షణ సెల్ఫ్-సర్వీస్ అందుబాటులో ఉంది',
    noTokenNeeded: 'కౌంటర్ టోకెన్ అవసరం లేదు · వేచి ఉండాల్సిన పని లేదు',
    newRequest: 'కొత్త అభ్యర్థన',
    serveNextGuest: 'తదుపరి అతిథికి సేవ చేయండి',
    smartTokenPass: 'స్మార్ట్ ప్రయారిటీ టోకెన్ పాస్',
    printPass: 'పాస్ ప్రింట్ చేయండి',
    tokenNumber: 'టోకెన్ నంబర్',
    assignedCounter: 'కేటాయించిన కౌంటర్',
    estimatedWait: 'అంచనా నిరీక్షణ',
    mins: 'నిమిషాలు',
    directionsTitle: 'కౌంటర్ సూచనలు & పత్రాల జాబితా',
    staffBriefSynced: 'స్టాఫ్ ప్రీ-బ్రీఫ్ సింక్ చేయబడింది:',
    staffBriefDesc:
      'మీ కౌంటర్ అధికారికి మీ అభ్యర్థన సారాంశం మరియు పత్రాల జాబితా ఇప్పటికే పంపబడింది!',
    syncedBriefLabel: 'సింక్ చేసిన RAG బ్రీఫ్:',
    resultLanguageLabel: 'ఫలిత భాష',
    translatingOnly: 'అనువదిస్తోంది...',
    selfServiceTimeSummary: 'అంచనా మొత్తం సమయం: 1 నిమిషం లోపు (క్యూ లేదు)',
    timeSummaryTokenNo: 'టోకెన్ సంఖ్య',
    timeSummaryGuestsAhead: 'ముందున్న అతిథులు',
    timeSummaryEstWait: 'అంచనా నిరీక్షణ',
    timeSummaryEstService: 'అంచనా సేవా సమయం',
    timeSummaryTotalTime: 'పూర్తి చేయడానికి మొత్తం సమయం',
    timeSummaryExpectedDone: 'అంచనా పూర్తయ్యే సమయం',
    fastTrackApplied: 'ఫాస్ట్-ట్రాక్ వర్తించబడింది',
    savedLabel: 'ఆదా',
    noWait: 'నిరీక్షణ లేదు',
    minUnit: 'నిమి',
  },
  தமிழ்: {
    preferredLanguage: 'விரும்பிய மொழி',
    mockFallback: 'Mock Fallback',
    done: 'முடிந்தது',
    completeIn60: '60 வினாடிகளுக்குள் முடிக்கவும்',
    tapPreviewHint: 'திரை வழியைப் பார்க்க எந்தப் படியையும் தட்டவும்',
    interactivePreview: 'ஊடாடும் படி முன்னோட்டம்',
    interactivePreviewDesc:
      'உங்கள் மொபைல் அல்லது லாபி கியோஸ்க் திரையில் காட்டப்படும் மெனு வழியைப் பின்பற்றவும்.',
    zeroQueueNeeded: 'வரிசை தேவையில்லை!',
    instantSelfService: 'உடனடி சுய-சேவை கிடைக்கிறது',
    noTokenNeeded: 'கவுண்டர் டோக்கன் தேவையில்லை · காத்திருப்பு நேரம் இல்லை',
    newRequest: 'புதிய கோரிக்கை',
    serveNextGuest: 'அடுத்த விருந்தினருக்குச் சேவை செய்யவும்',
    smartTokenPass: 'ஸ்மார்ட் முன்னுரிமை டோக்கன் பாஸ்',
    printPass: 'பாஸ் அச்சிடு',
    tokenNumber: 'டோக்கன் எண்',
    assignedCounter: 'ஒதுக்கப்பட்ட கவுண்டர்',
    estimatedWait: 'மதிப்பிடப்பட்ட காத்திருப்பு',
    mins: 'நிமிடங்கள்',
    directionsTitle: 'கவுண்டர் வழிகாட்டுதல்கள் & ஆவணங்கள்',
    staffBriefSynced: 'ஊழியர் முன்-சுருக்கம் ஒத்திசைக்கப்பட்டது:',
    staffBriefDesc:
      'உங்கள் கவுண்டர் அதிகாரிக்கு உங்கள் கோரிக்கை சுருக்கமும் ஆவணப் பட்டியலும் ஏற்கனவே அனுப்பப்பட்டுள்ளது!',
    syncedBriefLabel: 'ஒத்திசைக்கப்பட்ட RAG சுருக்கம்:',
    resultLanguageLabel: 'மொழி',
    translatingOnly: 'மொழிபெயர்க்கிறது...',
    selfServiceTimeSummary: 'மதிப்பிடப்பட்ட மொத்த நேரம்: 1 நிமிடத்திற்குள் (வரிசை இல்லை)',
    timeSummaryTokenNo: 'டோக்கன் எண்',
    timeSummaryGuestsAhead: 'முன்னால் உள்ளவர்கள்',
    timeSummaryEstWait: 'மதிப்பிடப்பட்ட காத்திருப்பு',
    timeSummaryEstService: 'மதிப்பிடப்பட்ட சேவை நேரம்',
    timeSummaryTotalTime: 'முடிக்க மொத்த நேரம்',
    timeSummaryExpectedDone: 'முடியும் எதிர்பார்க்கப்படும் நேரம்',
    fastTrackApplied: 'ஃபாஸ்ட்-ட்ராக் பயன்படுத்தப்பட்டது',
    savedLabel: 'சேமிப்பு',
    noWait: 'காத்திருப்பு இல்லை',
    minUnit: 'நிமி',
  },
  ಕನ್ನಡ: {
    preferredLanguage: 'ಆದ್ಯತೆಯ ಭಾಷೆ',
    mockFallback: 'Mock Fallback',
    done: 'ಮುಗಿಯಿತು',
    completeIn60: '60 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಪೂರ್ಣಗೊಳಿಸಿ',
    tapPreviewHint: 'ಪರದೆಯ ಮಾರ್ಗ ನೋಡಲು ಯಾವುದೇ ಹಂತವನ್ನು ಟ್ಯಾಪ್ ಮಾಡಿ',
    interactivePreview: 'ಸಂವಾದಾತ್ಮಕ ಹಂತದ ಪೂರ್ವವೀಕ್ಷಣೆ',
    interactivePreviewDesc:
      'ನಿಮ್ಮ ಫೋನ್ ಅಥವಾ ಲಾಬಿ ಕಿಯೋಸ್ಕ್ ಪರದೆಯಲ್ಲಿ ಹೈಲೈಟ್ ಮಾಡಿದ ಮೆನು ಮಾರ್ಗವನ್ನು ಅನುಸರಿಸಿ.',
    zeroQueueNeeded: 'ಸರತಿ ಸಾಲು ಅಗತ್ಯವಿಲ್ಲ!',
    instantSelfService: 'ತಕ್ಷಣದ ಸ್ವಯಂ-ಸೇವೆ ಲಭ್ಯವಿದೆ',
    noTokenNeeded: 'ಕೌಂಟರ್ ಟೋಕನ್ ಅಗತ್ಯವಿಲ್ಲ · ಶೂನ್ಯ ಕಾಯುವಿಕೆ ಸಮಯ',
    newRequest: 'ಹೊಸ ವಿನಂತಿ',
    serveNextGuest: 'ಮುಂದಿನ ಅತಿಥಿಗೆ ಸೇವೆ ನೀಡಿ',
    smartTokenPass: 'ಸ್ಮಾರ್ಟ್ ಆದ್ಯತಾ ಟೋಕನ್ ಪಾಸ್',
    printPass: 'ಪಾಸ್ ಮುದ್ರಿಸಿ',
    tokenNumber: 'ಟೋಕನ್ ಸಂಖ್ಯೆ',
    assignedCounter: 'ನಿಗದಿತ ಕೌಂಟರ್',
    estimatedWait: 'ಅಂದಾಜು ಕಾಯುವಿಕೆ',
    mins: 'ನಿಮಿಷಗಳು',
    directionsTitle: 'ಕೌಂಟರ್ ಸೂಚನೆಗಳು ಮತ್ತು ದಾಖಲೆ ಪಟ್ಟಿ',
    staffBriefSynced: 'ಸಿಬ್ಬಂದಿ ಪೂರ್ವ-ಸಾರಾಂಶ ಸಿಂಕ್ ಆಗಿದೆ:',
    staffBriefDesc:
      'ನಿಮ್ಮ ಕೌಂಟರ್ ಅಧಿಕಾರಿಗೆ ಈಗಾಗಲೇ ನಿಮ್ಮ ವಿನಂತಿ ಸಾರಾಂಶ ಮತ್ತು ದಾಖಲೆ ಪಟ್ಟಿ ತಲುಪಿದೆ!',
    syncedBriefLabel: 'ಸಿಂಕ್ ಆದ RAG ಸಾರಾಂಶ:',
    resultLanguageLabel: 'ಭಾಷೆ',
    translatingOnly: 'ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ...',
    selfServiceTimeSummary: 'ಅಂದಾಜು ಒಟ್ಟು ಸಮಯ: 1 ನಿಮಿಷಕ್ಕಿಂತ ಕಡಿಮೆ (ಸರತಿ ಇಲ್ಲ)',
    timeSummaryTokenNo: 'ಟೋಕನ್ ಸಂಖ್ಯೆ',
    timeSummaryGuestsAhead: 'ಮುಂದಿರುವ ಅತಿಥಿಗಳು',
    timeSummaryEstWait: 'ಅಂದಾಜು ಕಾಯುವಿಕೆ',
    timeSummaryEstService: 'ಅಂದಾಜು ಸೇವಾ ಸಮಯ',
    timeSummaryTotalTime: 'ಪೂರ್ಣಗೊಳಿಸಲು ಒಟ್ಟು ಸಮಯ',
    timeSummaryExpectedDone: 'ನಿರೀಕ್ಷಿತ ಮುಕ್ತಾಯ ಸಮಯ',
    fastTrackApplied: 'ಫಾಸ್ಟ್-ಟ್ರ್ಯಾಕ್ ಅನ್ವಯಿಸಲಾಗಿದೆ',
    savedLabel: 'ಉಳಿತಾಯ',
    noWait: 'ಕಾಯುವಿಕೆ ಇಲ್ಲ',
    minUnit: 'ನಿಮಿ',
  },
  മലയാളം: {
    preferredLanguage: 'ഇഷ്ടമുള്ള ഭാഷ',
    mockFallback: 'Mock Fallback',
    done: 'പൂർത്തിയായി',
    completeIn60: '60 സെക്കൻഡിനുള്ളിൽ പൂർത്തിയാക്കുക',
    tapPreviewHint: 'സ്ക്രീൻ വഴി കാണാൻ ഏതെങ്കിലും ഘട്ടത്തിൽ ടാപ്പ് ചെയ്യുക',
    interactivePreview: 'ഇന്ററാക്ടീവ് ഘട്ട പ്രിവ്യൂ',
    interactivePreviewDesc:
      'നിങ്ങളുടെ ഫോണിലോ ലോബി കിയോസ്ക് സ്ക്രീനിലോ ഹൈലൈറ്റ് ചെയ്ത മെനു വഴി പിന്തുടരുക.',
    zeroQueueNeeded: 'ക്യൂ ആവശ്യമില്ല!',
    instantSelfService: 'തൽക്ഷണ സെൽഫ് സർവീസ് ലഭ്യമാണ്',
    noTokenNeeded: 'കൗണ്ടർ ടോക്കൺ ആവശ്യമില്ല · കാത്തിരിപ്പ് സമയം പൂജ്യം',
    newRequest: 'പുതിയ അഭ്യർത്ഥന',
    serveNextGuest: 'അടുത്ത അതിഥിക്ക് സേവനം നൽകുക',
    smartTokenPass: 'സ്മാർട്ട് പ്രയോറിറ്റി ടോക്കൺ പാസ്',
    printPass: 'പാസ് പ്രിന്റ് ചെയ്യുക',
    tokenNumber: 'ടോക്കൺ നമ്പർ',
    assignedCounter: 'നൽകിയ കൗണ്ടർ',
    estimatedWait: 'ഏകദേശ കാത്തിരിപ്പ്',
    mins: 'മിനിറ്റ്',
    directionsTitle: 'കൗണ്ടർ നിർദ്ദേശങ്ങളും രേഖകളും',
    staffBriefSynced: 'സ്റ്റാഫ് പ്രീ-ബ്രീഫ് സിങ്ക് ചെയ്തു:',
    staffBriefDesc:
      'നിങ്ങളുടെ കൗണ്ടർ ഉദ്യോഗസ്ഥന് ഇതിനകം നിങ്ങളുടെ അഭ്യർത്ഥനയും രേഖാ വിവരങ്ങളും ലഭിച്ചിട്ടുണ്ട്!',
    syncedBriefLabel: 'സിങ്ക് ചെയ്ത RAG ബ്രീഫ്:',
    resultLanguageLabel: 'ഭാഷ',
    translatingOnly: 'വിവർത്തനം ചെയ്യുന്നു...',
    selfServiceTimeSummary: 'കണക്കാക്കിയ ആകെ സമയം: 1 മിനിറ്റിൽ താഴെ (ക്യൂ ഇല്ല)',
    timeSummaryTokenNo: 'ടോക്കൺ നമ്പർ',
    timeSummaryGuestsAhead: 'മുന്നിലുള്ള അതിഥികൾ',
    timeSummaryEstWait: 'കണക്കാക്കിയ കാത്തിരിപ്പ്',
    timeSummaryEstService: 'കണക്കാക്കിയ സേവന സമയം',
    timeSummaryTotalTime: 'പൂർത്തിയാക്കാൻ ആകെ സമയം',
    timeSummaryExpectedDone: 'പൂർത്തിയാകുന്ന സമയം',
    fastTrackApplied: 'ഫാസ്റ്റ്-ട്രാക്ക് ബാധകം',
    savedLabel: 'ലാഭം',
    noWait: 'കാത്തിരിപ്പില്ല',
    minUnit: 'മിനിറ്റ്',
  },
  मराठी: {
    preferredLanguage: 'पसंतीची भाषा',
    mockFallback: 'Mock Fallback',
    done: 'पूर्ण',
    completeIn60: '60 सेकंदांपेक्षा कमी वेळेत पूर्ण करा',
    tapPreviewHint: 'स्क्रीन मार्ग पाहण्यासाठी कोणत्याही टप्प्यावर टॅप करा',
    interactivePreview: 'इंटरअॅक्टिव्ह टप्पा पूर्वावलोकन',
    interactivePreviewDesc:
      'तुमच्या फोन किंवा लॉबी कियोस्क स्क्रीनवरील हायलाइट केलेल्या मेनू मार्गाचे अनुसरण करा.',
    zeroQueueNeeded: 'रांगेची गरज नाही!',
    instantSelfService: 'तात्काळ सेल्फ-सर्व्हिस उपलब्ध',
    noTokenNeeded: 'काउंटर टोकनची आवश्यकता नाही · शून्य प्रतीक्षा वेळ',
    newRequest: 'नवीन विनंती',
    serveNextGuest: 'पुढील पाहुण्यांची सेवा करा',
    smartTokenPass: 'स्मार्ट प्रायोरिटी टोकन पास',
    printPass: 'पास प्रिंट करा',
    tokenNumber: 'टोकन क्रमांक',
    assignedCounter: 'नेमलेला काउंटर',
    estimatedWait: 'अंदाजे प्रतीक्षा',
    mins: 'मिनिटे',
    directionsTitle: 'काउंटर सूचना आणि कागदपत्रे',
    staffBriefSynced: 'स्टाफ प्री-ब्रीफ सिंक झाले:',
    staffBriefDesc:
      'तुमच्या काउंटर अधिकाऱ्याला तुमच्या विनंतीचा सारांश आणि कागदपत्रांची यादी आधीच मिळाली आहे!',
    syncedBriefLabel: 'सिंक केलेले RAG ब्रीफ:',
    resultLanguageLabel: 'निकाल भाषा',
    translatingOnly: 'भाषांतर सुरू आहे...',
    selfServiceTimeSummary: 'अंदाजे एकूण वेळ: 1 मिनिटापेक्षा कमी (रांग नाही)',
    timeSummaryTokenNo: 'टोकन क्र.',
    timeSummaryGuestsAhead: 'पुढे असलेले पाहुणे',
    timeSummaryEstWait: 'अंदाजे प्रतीक्षा',
    timeSummaryEstService: 'अंदाजे सेवा वेळ',
    timeSummaryTotalTime: 'पूर्ण होण्याचा एकूण वेळ',
    timeSummaryExpectedDone: 'अंदाजे पूर्ण वेळ',
    fastTrackApplied: 'फास्ट-ट्रॅक लागू',
    savedLabel: 'बचत',
    noWait: 'प्रतीक्षा नाही',
    minUnit: 'मिनिटे',
  },
  বাংলা: {
    preferredLanguage: 'পছন্দের ভাষা',
    mockFallback: 'Mock Fallback',
    done: 'সম্পন্ন',
    completeIn60: '60 সেকেন্ডের কম সময়ে সম্পন্ন করুন',
    tapPreviewHint: 'স্ক্রিনের পথ দেখতে যেকোনো ধাপে ট্যাপ করুন',
    interactivePreview: 'ইন্টারঅ্যাক্টিভ ধাপ প্রিভিউ',
    interactivePreviewDesc:
      'আপনার ফোন বা লবি কিয়স্ক স্ক্রিনে হাইলাইট করা মেনু পথ অনুসরণ করুন।',
    zeroQueueNeeded: 'লাইনের প্রয়োজন নেই!',
    instantSelfService: 'তাৎক্ষণিক সেলফ-সার্ভিস উপলব্ধ',
    noTokenNeeded: 'কাউন্টার টোকেন লাগবে না · কোনো অপেক্ষার সময় নেই',
    newRequest: 'নতুন অনুরোধ',
    serveNextGuest: 'পরবর্তী অতিথিকে সেবা দিন',
    smartTokenPass: 'স্মার্ট প্রায়োরিটি টোকেন পাস',
    printPass: 'পাস প্রিন্ট করুন',
    tokenNumber: 'টোকেন নম্বর',
    assignedCounter: 'নির্ধারিত কাউন্টার',
    estimatedWait: 'আনুমানিক অপেক্ষা',
    mins: 'মিনিট',
    directionsTitle: 'কাউন্টার নির্দেশনা ও কাগজপত্রের তালিকা',
    staffBriefSynced: 'স্টাফ প্রি-ব্রিফ সিঙ্ক হয়েছে:',
    staffBriefDesc:
      'আপনার কাউন্টার অফিসার ইতিমধ্যেই আপনার অনুরোধের সারসংক্ষেপ ও কাগজপত্রের তালিকা পেয়ে গেছেন!',
    syncedBriefLabel: 'সিঙ্ক করা RAG ব্রিফ:',
    resultLanguageLabel: 'ভাষা',
    translatingOnly: 'অনুবাদ হচ্ছে...',
    selfServiceTimeSummary: 'আনুমানিক মোট সময়: 1 মিনিটের কম (কোনো লাইন নেই)',
    timeSummaryTokenNo: 'টোকেন নং',
    timeSummaryGuestsAhead: 'সামনে অপেক্ষমাণ',
    timeSummaryEstWait: 'আনুমানিক অপেক্ষা',
    timeSummaryEstService: 'আনুমানিক সেবার সময়',
    timeSummaryTotalTime: 'সম্পন্ন হতে মোট সময়',
    timeSummaryExpectedDone: 'সম্ভাব্য সমাপ্তির সময়',
    fastTrackApplied: 'ফাস্ট-ট্র্যাক প্রয়োগ করা হয়েছে',
    savedLabel: 'সাশ্রয়',
    noWait: 'অপেক্ষা নেই',
    minUnit: 'মিনিট',
  },
};

export type QuickRequestKey =
  | 'Check balance & mini statement'
  | 'Print my passbook'
  | 'Reset ATM PIN / UPI'
  | 'Apply for ₹25L home loan'
  | 'Failed EMI auto-debit dispute'
  | 'SME vendor GST RTGS'
  | 'Withdraw ₹60,000 cash'
  | 'DEFAULT_DIGITAL'
  | 'DEFAULT_COUNTER';

export const QUICK_REQUEST_TRANSLATIONS: Record<
  QuickRequestKey,
  Record<KioskLanguage, QuickRequestTranslation>
> = {
  'Check balance & mini statement': {
    English: {
      title: 'Instant Self-Service Available',
      description:
        'You can view your balance and download a mini-statement in 15 seconds via Mobile Banking or the Self-Service ATM Kiosk near the lobby entrance.',
      steps: [
        'Open the Bank Mobile App or scan the QR code below.',
        'Tap Accounts -> Mini Statement -> Download PDF.',
        "Or tap 'Mini Statement' at the Self-Service ATM Kiosk to your left.",
      ],
      badgeLabel: 'Zero Queue Needed!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    हिन्दी: {
      title: 'त्वरित सेल्फ-सर्विस उपलब्ध',
      description:
        'आप 15 सेकंड में Mobile Banking या प्रवेश द्वार के पास स्थित Self-Service ATM Kiosk से अपना बैलेंस और मिनी स्टेटमेंट देख व डाउनलोड कर सकते हैं।',
      steps: [
        'Bank Mobile App खोलें या नीचे दिया QR कोड स्कैन करें।',
        'Accounts -> Mini Statement -> Download PDF पर टैप करें।',
        "या बाईं ओर स्थित Self-Service ATM Kiosk पर 'Mini Statement' चुनें।",
      ],
      badgeLabel: 'कतार की आवश्यकता नहीं!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    తెలుగు: {
      title: 'తక్షణ సెల్ఫ్-సర్వీస్ అందుబాటులో ఉంది',
      description:
        'మీరు 15 సెకన్లలో Mobile Banking లేదా లాబీ ప్రవేశద్వారం వద్ద ఉన్న Self-Service ATM Kiosk ద్వారా బ్యాలెన్స్ మరియు మినీ స్టేట్‌మెంట్ పొందవచ్చు.',
      steps: [
        'Bank Mobile App తెరవండి లేదా క్రింది QR కోడ్‌ను స్కాన్ చేయండి.',
        'Accounts -> Mini Statement -> Download PDF పై ట్యాప్ చేయండి.',
        "లేదా మీ ఎడమవైపు ఉన్న Self-Service ATM Kiosk లో 'Mini Statement' ఎంచుకోండి.",
      ],
      badgeLabel: 'క్యూ అవసరం లేదు!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    தமிழ்: {
      title: 'உடனடி சுய-சேவை கிடைக்கிறது',
      description:
        'Mobile Banking அல்லது நுழைவாயில் அருகிலுள்ள Self-Service ATM Kiosk மூலம் 15 வினாடிகளில் உங்கள் இருப்பு மற்றும் மினி ஸ்டேட்மென்ட்டைப் பெறலாம்.',
      steps: [
        'Bank Mobile App-ஐத் திறக்கவும் அல்லது கீழே உள்ள QR குறியீட்டை ஸ்கேன் செய்யவும்.',
        'Accounts -> Mini Statement -> Download PDF என்பதைத் தட்டவும்.',
        "அல்லது உங்கள் இடதுபுறம் உள்ள Self-Service ATM Kiosk-ல் 'Mini Statement' தட்டவும்.",
      ],
      badgeLabel: 'வரிசை தேவையில்லை!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    ಕನ್ನಡ: {
      title: 'ತಕ್ಷಣದ ಸ್ವಯಂ-ಸೇವೆ ಲಭ್ಯವಿದೆ',
      description:
        'ನೀವು 15 ಸೆಕೆಂಡುಗಳಲ್ಲಿ Mobile Banking ಅಥವಾ ಪ್ರವೇಶದ್ವಾರದ ಬಳಿಯ Self-Service ATM Kiosk ಮೂಲಕ ಬ್ಯಾಲೆನ್ಸ್ ಮತ್ತು ಮಿನಿ ಸ್ಟೇಟ್‌ಮೆಂಟ್ ಪಡೆಯಬಹುದು.',
      steps: [
        'Bank Mobile App ತೆರೆಯಿರಿ ಅಥವಾ ಕೆಳಗಿನ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.',
        'Accounts -> Mini Statement -> Download PDF ಟ್ಯಾಪ್ ಮಾಡಿ.',
        "ಅಥವಾ ನಿಮ್ಮ ಎಡಭಾಗದಲ್ಲಿರುವ Self-Service ATM Kiosk ನಲ್ಲಿ 'Mini Statement' ಆಯ್ಕೆಮಾಡಿ.",
      ],
      badgeLabel: 'ಸರತಿ ಸಾಲು ಅಗತ್ಯವಿಲ್ಲ!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    മലയാളം: {
      title: 'തൽക്ഷണ സെൽഫ് സർവീസ് ലഭ്യമാണ്',
      description:
        'Mobile Banking അല്ലെങ്കിൽ പ്രവേശന കവാടത്തിനടുത്തുള്ള Self-Service ATM Kiosk വഴി 15 സെക്കൻഡിനുള്ളിൽ ബാലൻസും മിനി സ്റ്റേറ്റ്‌മെന്റും നേടാം.',
      steps: [
        'Bank Mobile App തുറക്കുക അല്ലെങ്കിൽ താഴെയുള്ള QR കോഡ് സ്കാൻ ചെയ്യുക.',
        'Accounts -> Mini Statement -> Download PDF ടാപ്പ് ചെയ്യുക.',
        "അല്ലെങ്കിൽ ഇടതുവശത്തുള്ള Self-Service ATM Kiosk-ൽ 'Mini Statement' തിരഞ്ഞെടുക്കുക.",
      ],
      badgeLabel: 'ക്യൂ ആവശ്യമില്ല!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    मराठी: {
      title: 'तात्काळ सेल्फ-सर्व्हिस उपलब्ध',
      description:
        'तुम्ही 15 सेकंदांत Mobile Banking किंवा प्रवेशद्वाराजवळील Self-Service ATM Kiosk द्वारे शिल्लक आणि मिनी स्टेटमेंट पाहू शकता.',
      steps: [
        'Bank Mobile App उघडा किंवा खालील QR कोड स्कॅन करा.',
        'Accounts -> Mini Statement -> Download PDF वर टॅप करा.',
        "किंवा डाव्या बाजूच्या Self-Service ATM Kiosk वर 'Mini Statement' निवडा.",
      ],
      badgeLabel: 'रांगेची गरज नाही!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    বাংলা: {
      title: 'তাৎক্ষণিক সেলফ-সার্ভিস উপলব্ধ',
      description:
        'আপনি 15 সেকেন্ডের মধ্যে Mobile Banking বা প্রবেশদ্বারের কাছে Self-Service ATM Kiosk থেকে ব্যালেন্স ও মিনি স্টেটমেন্ট দেখতে পারবেন।',
      steps: [
        'Bank Mobile App খুলুন অথবা নিচের QR কোডটি স্ক্যান করুন।',
        'Accounts -> Mini Statement -> Download PDF ট্যাপ করুন।',
        "অথবা বাম পাশের Self-Service ATM Kiosk-এ 'Mini Statement' নির্বাচন করুন।",
      ],
      badgeLabel: 'লাইনের প্রয়োজন নেই!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
  },
  'Print my passbook': {
    English: {
      title: 'Instant Self-Service Available',
      description:
        'No counter wait needed! You can update and print your passbook immediately at the Automated Passbook Kiosk.',
      steps: [
        'Walk to the Automated Passbook Printer Kiosk beside the entrance.',
        'Open your passbook to the last printed page and insert it barcode-down.',
        'Collect your updated passbook in under 30 seconds.',
      ],
      badgeLabel: 'Zero Queue Needed!',
      channelBadge: 'Automated Passbook Printer Kiosk',
    },
    हिन्दी: {
      title: 'त्वरित सेल्फ-सर्विस उपलब्ध',
      description:
        'काउंटर पर प्रतीक्षा की आवश्यकता नहीं! आप प्रवेश द्वार के पास Automated Passbook Kiosk पर तुरंत अपनी पासबुक प्रिंट कर सकते हैं।',
      steps: [
        'प्रवेश द्वार के पास Automated Passbook Printer Kiosk पर जाएं।',
        'अपनी पासबुक को अंतिम प्रिंट किए गए पृष्ठ पर खोलें और बारकोड नीचे रखकर डालें।',
        '30 सेकंड से कम में अपनी अपडेटेड पासबुक प्राप्त करें।',
      ],
      badgeLabel: 'कतार की आवश्यकता नहीं!',
      channelBadge: 'Automated Passbook Printer Kiosk',
    },
    తెలుగు: {
      title: 'తక్షణ సెల్ఫ్-సర్వీస్ అందుబాటులో ఉంది',
      description:
        'కౌంటర్ వద్ద వేచి ఉండాల్సిన పని లేదు! ప్రవేశద్వారం పక్కనున్న Automated Passbook Kiosk వద్ద వెంటనే మీ పాస్‌బుక్ ప్రింట్ చేసుకోండి.',
      steps: [
        'ప్రవేశద్వారం పక్కన ఉన్న Automated Passbook Printer Kiosk వద్దకు వెళ్లండి.',
        'చివరిగా ప్రింట్ అయిన పేజీని తెరిచి బార్‌కోడ్ క్రిందికి ఉండేలా పాస్‌బుక్ ఉంచండి.',
        '30 సెకన్లలోపు అప్‌డేట్ అయిన పాస్‌బుక్ తీసుకోండి.',
      ],
      badgeLabel: 'క్యూ అవసరం లేదు!',
      channelBadge: 'Automated Passbook Printer Kiosk',
    },
    தமிழ்: {
      title: 'உடனடி சுய-சேவை கிடைக்கிறது',
      description:
        'கவுண்டர் காத்திருப்பு தேவையில்லை! நுழைவாயில் அருகிலுள்ள Automated Passbook Kiosk-ல் உடனடியாக உங்கள் பாஸ்புக்கை அச்சிடலாம்.',
      steps: [
        'நுழைவாயில் அருகிலுள்ள Automated Passbook Printer Kiosk-க்குச் செல்லவும்.',
        'கடைசியாக அச்சிடப்பட்ட பக்கத்தைத் திறந்து பார்கோடு கீழே இருக்குமாறு உள்ளிடவும்.',
        '30 வினாடிகளுக்குள் புதுப்பிக்கப்பட்ட பாஸ்புக்கை எடுத்துக்கொள்ளவும்.',
      ],
      badgeLabel: 'வரிசை தேவையில்லை!',
      channelBadge: 'Automated Passbook Printer Kiosk',
    },
    ಕನ್ನಡ: {
      title: 'ತಕ್ಷಣದ ಸ್ವಯಂ-ಸೇವೆ ಲಭ್ಯವಿದೆ',
      description:
        'ಕೌಂಟರ್‌ನಲ್ಲಿ ಕಾಯುವ ಅಗತ್ಯವಿಲ್ಲ! ಪ್ರವೇಶದ್ವಾರದ ಪಕ್ಕದಲ್ಲಿರುವ Automated Passbook Kiosk ನಲ್ಲಿ ತಕ್ಷಣ ನಿಮ್ಮ ಪಾಸ್‌ಬುಕ್ ಮುದ್ರಿಸಿ.',
      steps: [
        'ಪ್ರವೇಶದ್ವಾರದ ಪಕ್ಕದಲ್ಲಿರುವ Automated Passbook Printer Kiosk ಬಳಿ ಹೋಗಿ.',
        'ಕೊನೆಯ ಮುದ್ರಿತ ಪುಟವನ್ನು ತೆರೆದು ಬಾರ್‌ಕೋಡ್ ಕೆಳಮುಖವಾಗಿರುವಂತೆ ಪಾಸ್‌ಬುಕ್ ಇರಿಸಿ.',
        '30 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ನಿಮ್ಮ ನವೀಕರಿಸಿದ ಪಾಸ್‌ಬುಕ್ ಪಡೆಯಿರಿ.',
      ],
      badgeLabel: 'ಸರತಿ ಸಾಲು ಅಗತ್ಯವಿಲ್ಲ!',
      channelBadge: 'Automated Passbook Printer Kiosk',
    },
    മലയാളം: {
      title: 'തൽക്ഷണ സെൽഫ് സർവീസ് ലഭ്യമാണ്',
      description:
        'കൗണ്ടറിൽ കാത്തിരിക്കേണ്ട! പ്രവേശന കവാടത്തിനടുത്തുള്ള Automated Passbook Kiosk വഴി ഉടൻ പാസ്ബുക്ക് പ്രിന്റ് ചെയ്യാം.',
      steps: [
        'പ്രവേശന കവാടത്തിന് അടുത്തുള്ള Automated Passbook Printer Kiosk-ലേക്ക് പോകുക.',
        'അവസാനമായി പ്രിന്റ് ചെയ്ത പേജ് തുറന്ന് ബാർകോഡ് താഴെ വരുന്ന രീതിയിൽ വയ്ക്കുക.',
        '30 സെക്കൻഡിനുള്ളിൽ പുതുക്കിയ പാസ്ബുക്ക് ശേഖരിക്കുക.',
      ],
      badgeLabel: 'ക്യൂ ആവശ്യമില്ല!',
      channelBadge: 'Automated Passbook Printer Kiosk',
    },
    मराठी: {
      title: 'तात्काळ सेल्फ-सर्व्हिस उपलब्ध',
      description:
        'काउंटरवर थांबण्याची गरज नाही! प्रवेशद्वाराजवळील Automated Passbook Kiosk वर तुम्ही लगेच पासबुक प्रिंट करू शकता.',
      steps: [
        'प्रवेशद्वाराजवळील Automated Passbook Printer Kiosk कडे जा.',
        'शेवटच्या प्रिंट केलेल्या पानावर पासबुक उघडून बारकोड खाली ठेवून आत टाका.',
        '30 सेकंदांत तुमचे अपडेटेड पासबुक घ्या.',
      ],
      badgeLabel: 'रांगेची गरज नाही!',
      channelBadge: 'Automated Passbook Printer Kiosk',
    },
    বাংলা: {
      title: 'তাৎক্ষণিক সেলফ-সার্ভিস উপলব্ধ',
      description:
        'কাউন্টারে অপেক্ষা করতে হবে না! প্রবেশদ্বারের পাশে Automated Passbook Kiosk থেকে এখনই আপনার পাসবুক প্রিন্ট করুন।',
      steps: [
        'প্রবেশদ্বারের পাশের Automated Passbook Printer Kiosk-এ যান।',
        'শেষ প্রিন্ট হওয়া পৃষ্ঠায় পাসবুক খুলে বারকোড নিচের দিকে রেখে দিন।',
        '30 সেকেন্ডের কম সময়ে আপনার আপডেটেড পাসবুক সংগ্রহ করুন।',
      ],
      badgeLabel: 'লাইনের প্রয়োজন নেই!',
      channelBadge: 'Automated Passbook Printer Kiosk',
    },
  },
  'Reset ATM PIN / UPI': {
    English: {
      title: 'Instant Self-Service Available',
      description:
        'Card PIN resets and UPI controls are instant through the Mobile App or ATM Green PIN without waiting for a desk token.',
      steps: [
        'Open Mobile Banking -> Cards -> Manage Card / Reset PIN.',
        'Verify with registered OTP and set your new 4-digit PIN.',
        "For physical card blocking, tap 'Instant Block' in the app.",
      ],
      badgeLabel: 'Zero Queue Needed!',
      channelBadge: 'Mobile Banking App / Green PIN ATM',
    },
    हिन्दी: {
      title: 'त्वरित सेल्फ-सर्विस उपलब्ध',
      description:
        'कार्ड PIN रीसेट और UPI नियंत्रण Mobile App या ATM Green PIN द्वारा बिना डेस्क टोकन के तुरंत पूरे होते हैं।',
      steps: [
        'Mobile Banking -> Cards -> Manage Card / Reset PIN खोलें।',
        'रजिस्टर्ड OTP से सत्यापित करें और नया 4-अंकीय PIN सेट करें।',
        "कार्ड ब्लॉक करने के लिए ऐप में 'Instant Block' पर टैप करें।",
      ],
      badgeLabel: 'कतार की आवश्यकता नहीं!',
      channelBadge: 'Mobile Banking App / Green PIN ATM',
    },
    తెలుగు: {
      title: 'తక్షణ సెల్ఫ్-సర్వీస్ అందుబాటులో ఉంది',
      description:
        'డెస్క్ టోకెన్ లేకుండానే Mobile App లేదా ATM Green PIN ద్వారా కార్డ్ PIN రీసెట్ మరియు UPI సెట్టింగ్‌లు వెంటనే పూర్తి అవుతాయి.',
      steps: [
        'Mobile Banking -> Cards -> Manage Card / Reset PIN తెరవండి.',
        'రిజిస్టర్డ్ OTP తో ధృవీకరించి కొత్త 4-అంకెల PIN సెట్ చేయండి.',
        "కార్డ్ బ్లాక్ చేయడానికి యాప్‌లో 'Instant Block' పై ట్యాప్ చేయండి.",
      ],
      badgeLabel: 'క్యూ అవసరం లేదు!',
      channelBadge: 'Mobile Banking App / Green PIN ATM',
    },
    தமிழ்: {
      title: 'உடனடி சுய-சேவை கிடைக்கிறது',
      description:
        'டெஸ்க் டோக்கன் இல்லாமல் Mobile App அல்லது ATM Green PIN மூலம் கார்டு PIN மீட்டமைப்பு மற்றும் UPI கட்டுப்பாடுகளை உடனடியாகச் செய்யலாம்.',
      steps: [
        'Mobile Banking -> Cards -> Manage Card / Reset PIN திறக்கவும்.',
        'பதிவு செய்யப்பட்ட OTP மூலம் சரிபார்த்து புதிய 4-இலக்க PIN அமைக்கவும்.',
        "கார்டை முடக்க செயலியில் 'Instant Block' என்பதைத் தட்டவும்.",
      ],
      badgeLabel: 'வரிசை தேவையில்லை!',
      channelBadge: 'Mobile Banking App / Green PIN ATM',
    },
    ಕನ್ನಡ: {
      title: 'ತಕ್ಷಣದ ಸ್ವಯಂ-ಸೇವೆ ಲಭ್ಯವಿದೆ',
      description:
        'ಡೆಸ್ಕ್ ಟೋಕನ್ ಇಲ್ಲದೆಯೇ Mobile App ಅಥವಾ ATM Green PIN ಮೂಲಕ ಕಾರ್ಡ್ PIN ಮರುಹೊಂದಿಸುವಿಕೆ ಮತ್ತು UPI ನಿಯಂತ್ರಣ ತಕ್ಷಣ ಲಭ್ಯವಿದೆ.',
      steps: [
        'Mobile Banking -> Cards -> Manage Card / Reset PIN ತೆರೆಯಿರಿ.',
        'ನೋಂದಾಯಿತ OTP ಮೂಲಕ ದೃಢೀಕರಿಸಿ ಹೊಸ 4-ಅಂಕಿಯ PIN ಸೆಟ್ ಮಾಡಿ.',
        "ಕಾರ್ಡ್ ಬ್ಲಾಕ್ ಮಾಡಲು ಆ್ಯಪ್‌ನಲ್ಲಿ 'Instant Block' ಟ್ಯಾಪ್ ಮಾಡಿ.",
      ],
      badgeLabel: 'ಸರತಿ ಸಾಲು ಅಗತ್ಯವಿಲ್ಲ!',
      channelBadge: 'Mobile Banking App / Green PIN ATM',
    },
    മലയാളം: {
      title: 'തൽക്ഷണ സെൽഫ് സർവീസ് ലഭ്യമാണ്',
      description:
        'ഡെസ്ക് ടോക്കൺ ഇല്ലാതെ Mobile App അല്ലെങ്കിൽ ATM Green PIN വഴി കാർഡ് PIN റീസെറ്റും UPI നിയന്ത്രണങ്ങളും ഉടൻ ചെയ്യാം.',
      steps: [
        'Mobile Banking -> Cards -> Manage Card / Reset PIN തുറക്കുക.',
        'രജിസ്റ്റർ ചെയ്ത OTP ഉപയോഗിച്ച് പരിശോധിച്ച് പുതിയ 4-അക്ക PIN സജ്ജമാക്കുക.',
        "കാർഡ് ബ്ലോക്ക് ചെയ്യാൻ ആപ്പിൽ 'Instant Block' ടാപ്പ് ചെയ്യുക.",
      ],
      badgeLabel: 'ക്യൂ ആവശ്യമില്ല!',
      channelBadge: 'Mobile Banking App / Green PIN ATM',
    },
    मराठी: {
      title: 'तात्काळ सेल्फ-सर्व्हिस उपलब्ध',
      description:
        'डेस्क टोकनशिवाय Mobile App किंवा ATM Green PIN द्वारे कार्ड PIN रीसेट आणि UPI नियंत्रणे तात्काळ करता येतात.',
      steps: [
        'Mobile Banking -> Cards -> Manage Card / Reset PIN उघडा.',
        'नोंदणीकृत OTP ने पडताळणी करून नवीन 4-अंकी PIN सेट करा.',
        "कार्ड ब्लॉक करण्यासाठी अॅपमध्ये 'Instant Block' वर टॅप करा.",
      ],
      badgeLabel: 'रांगेची गरज नाही!',
      channelBadge: 'Mobile Banking App / Green PIN ATM',
    },
    বাংলা: {
      title: 'তাৎক্ষণিক সেলফ-সার্ভিস উপলব্ধ',
      description:
        'ডেস্ক টোকেন ছাড়াই Mobile App বা ATM Green PIN-এর মাধ্যমে কার্ড PIN রিসেট ও UPI নিয়ন্ত্রণ তাৎক্ষণিকভাবে করা যায়।',
      steps: [
        'Mobile Banking -> Cards -> Manage Card / Reset PIN খুলুন।',
        'রেজিস্টার্ড OTP দিয়ে যাচাই করে নতুন 4-সংখ্যার PIN সেট করুন।',
        "কার্ড ব্লক করতে অ্যাপে 'Instant Block' ট্যাপ করুন।",
      ],
      badgeLabel: 'লাইনের প্রয়োজন নেই!',
      channelBadge: 'Mobile Banking App / Green PIN ATM',
    },
  },
  'Apply for ₹25L home loan': {
    English: {
      title: 'Loan Consultation & Eligibility',
      description:
        'I have triaged your request for Loan Consultation & Eligibility and assigned a Smart Token. Please keep PAN, Aadhaar & 6-mo salary slips / 2-yr ITR ready.',
      steps: [
        'Proceed to the assigned Loan Officer counter.',
        "Keep original PAN, Aadhaar, and last 6 months' salary slips ready.",
        'Your verified document brief has already been sent to the Loan Officer.',
      ],
      badgeLabel: 'Loan Officer',
      channelBadge: 'Loan Officer Counter',
    },
    हिन्दी: {
      title: '₹25L होम लोन परामर्श और पात्रता',
      description:
        'आपके होम लोन अनुरोध के लिए स्मार्ट टोकन जारी किया गया है। कृपया मूल PAN, Aadhaar और 6 महीने की सैलरी स्लिप / 2 वर्ष का ITR तैयार रखें।',
      steps: [
        'आवंटित Loan Officer काउंटर पर जाएं।',
        'मूल PAN, Aadhaar और पिछले 6 महीनों की सैलरी स्लिप तैयार रखें।',
        'आपका सत्यापित दस्तावेज़ ब्रीफ़ पहले ही Loan Officer को भेज दिया गया है।',
      ],
      badgeLabel: 'Loan Officer',
      channelBadge: 'Loan Officer Counter',
    },
    తెలుగు: {
      title: '₹25L హోమ్ లోన్ సంప్రదింపు & అర్హత',
      description:
        'మీ హోమ్ లోన్ అభ్యర్థనకు స్మార్ట్ టోకెన్ కేటాయించబడింది. దయచేసి అసలు PAN, Aadhaar మరియు 6 నెలల శాలరీ స్లిప్స్ / 2 ఏళ్ల ITR సిద్ధంగా ఉంచుకోండి.',
      steps: [
        'కేటాయించిన Loan Officer కౌంటర్ వద్దకు వెళ్లండి.',
        'అసలు PAN, Aadhaar మరియు గత 6 నెలల శాలరీ స్లిప్స్ సిద్ధంగా ఉంచండి.',
        'మీ ధృవీకరించిన పత్రాల సారాంశం ఇప్పటికే Loan Officer కు పంపబడింది.',
      ],
      badgeLabel: 'Loan Officer',
      channelBadge: 'Loan Officer Counter',
    },
    தமிழ்: {
      title: '₹25L வீட்டுக் கடன் ஆலோசனை & தகுதி',
      description:
        'உங்கள் வீட்டுக் கடன் கோரிக்கைக்கு ஸ்மார்ட் டோக்கன் ஒதுக்கப்பட்டுள்ளது. அசல் PAN, Aadhaar மற்றும் 6 மாத சம்பளச் சீட்டு / 2 ஆண்டு ITR தயாராக வைத்திருக்கவும்.',
      steps: [
        'ஒதுக்கப்பட்ட Loan Officer கவுண்டருக்குச் செல்லவும்.',
        'அசல் PAN, Aadhaar மற்றும் கடந்த 6 மாத சம்பளச் சீட்டுகளைத் தயாராக வைக்கவும்.',
        'உங்கள் சரிபார்க்கப்பட்ட ஆவணச் சுருக்கம் ஏற்கனவே Loan Officer-க்கு அனுப்பப்பட்டுள்ளது.',
      ],
      badgeLabel: 'Loan Officer',
      channelBadge: 'Loan Officer Counter',
    },
    ಕನ್ನಡ: {
      title: '₹25L ಗೃಹ ಸಾಲ ಸಮಾಲೋಚನೆ ಮತ್ತು ಅರ್ಹತೆ',
      description:
        'ನಿಮ್ಮ ಗೃಹ ಸಾಲ ವಿನಂತಿಗೆ ಸ್ಮಾರ್ಟ್ ಟೋಕನ್ ನೀಡಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಮೂಲ PAN, Aadhaar ಮತ್ತು 6 ತಿಂಗಳ ವೇತನ ಚೀಟಿ / 2 ವರ್ಷದ ITR ಸಿದ್ಧವಿಡಿ.',
      steps: [
        'ನಿಗದಿತ Loan Officer ಕೌಂಟರ್‌ಗೆ ತೆರಳಿ.',
        'ಮೂಲ PAN, Aadhaar ಮತ್ತು ಕಳೆದ 6 ತಿಂಗಳ ವೇತನ ಚೀಟಿಗಳನ್ನು ಸಿದ್ಧವಾಗಿಡಿ.',
        'ನಿಮ್ಮ ಪರಿಶೀಲಿಸಿದ ದಾಖಲೆ ಸಾರಾಂಶವನ್ನು ಈಗಾಗಲೇ Loan Officer ಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.',
      ],
      badgeLabel: 'Loan Officer',
      channelBadge: 'Loan Officer Counter',
    },
    മലയാളം: {
      title: '₹25L ഹോം ലോൺ കൺസൾട്ടേഷനും യോഗ്യതയും',
      description:
        'നിങ്ങളുടെ ഹോം ലോൺ അഭ്യർത്ഥനയ്ക്കായി സ്മാർട്ട് ടോക്കൺ നൽകിയിട്ടുണ്ട്. ഒറിജിനൽ PAN, Aadhaar, 6 മാസത്തെ സാലറി സ്ലിപ്പ് / 2 വർഷത്തെ ITR കരുതുക.',
      steps: [
        'നൽകിയ Loan Officer കൗണ്ടറിലേക്ക് പോകുക.',
        'ഒറിജിനൽ PAN, Aadhaar, കഴിഞ്ഞ 6 മാസത്തെ സാലറി സ്ലിപ്പുകൾ തയ്യാറാക്കി വയ്ക്കുക.',
        'നിങ്ങളുടെ രേഖകളുടെ സംഗ്രഹം ഇതിനകം Loan Officer-ക്ക് അയച്ചിട്ടുണ്ട്.',
      ],
      badgeLabel: 'Loan Officer',
      channelBadge: 'Loan Officer Counter',
    },
    मराठी: {
      title: '₹25L गृहकर्ज सल्लामसलत व पात्रता',
      description:
        'तुमच्या गृहकर्ज विनंतीसाठी स्मार्ट टोकन दिले आहे. कृपया मूळ PAN, Aadhaar आणि 6 महिन्यांच्या पगार स्लिप / 2 वर्षांचा ITR तयार ठेवा.',
      steps: [
        'नेमलेल्या Loan Officer काउंटरवर जा.',
        'मूळ PAN, Aadhaar आणि मागील 6 महिन्यांच्या पगार स्लिप तयार ठेवा.',
        'तुमच्या कागदपत्रांचा सारांश आधीच Loan Officer कडे पाठवला आहे.',
      ],
      badgeLabel: 'Loan Officer',
      channelBadge: 'Loan Officer Counter',
    },
    বাংলা: {
      title: '₹25L হোম লোন পরামর্শ ও যোগ্যতা',
      description:
        'আপনার হোম লোন অনুরোধের জন্য স্মার্ট টোকেন বরাদ্দ করা হয়েছে। অনুগ্রহ করে আসল PAN, Aadhaar এবং 6 মাসের স্যালারি স্লিপ / 2 বছরের ITR সাথে রাখুন।',
      steps: [
        'নির্ধারিত Loan Officer কাউন্টারে যান।',
        'আসল PAN, Aadhaar এবং গত 6 মাসের স্যালারি স্লিপ প্রস্তুত রাখুন।',
        'আপনার যাচাইকৃত নথির সারসংক্ষেপ ইতিমধ্যেই Loan Officer-এর কাছে পাঠানো হয়েছে।',
      ],
      badgeLabel: 'Loan Officer',
      channelBadge: 'Loan Officer Counter',
    },
  },
  'Failed EMI auto-debit dispute': {
    English: {
      title: 'KYC / Mandate / Cheque Desk',
      description:
        'I have triaged your request for KYC / Mandate / Cheque Desk and assigned a Smart Token. Please keep Original Aadhaar, PAN & mandate/cheque reference ready.',
      steps: [
        'Proceed to the assigned Customer Service Officer (CSO) counter.',
        'Keep original Aadhaar, PAN, and mandate/cheque details ready.',
        'The CSO has already received your request summary.',
      ],
      badgeLabel: 'CSO',
      channelBadge: 'CSO Counter',
    },
    हिन्दी: {
      title: 'विफल EMI ऑटो-डेबिट विवाद',
      description:
        'आपके EMI/NACH विवाद अनुरोध के लिए स्मार्ट टोकन जारी किया गया है। कृपया मूल Aadhaar, PAN और Loan ID / मैंडेट संदर्भ तैयार रखें।',
      steps: [
        'आवंटित Customer Service Officer (CSO) काउंटर पर जाएं।',
        'मूल Aadhaar, PAN और मैंडेट/चेक विवरण तैयार रखें।',
        'CSO को आपके अनुरोध का सारांश पहले ही प्राप्त हो चुका है।',
      ],
      badgeLabel: 'CSO',
      channelBadge: 'CSO Counter',
    },
    తెలుగు: {
      title: 'విఫలమైన EMI ఆటో-డెబిట్ వివాదం',
      description:
        'మీ EMI/NACH వివాద అభ్యర్థనకు స్మార్ట్ టోకెన్ కేటాయించబడింది. అసలు Aadhaar, PAN మరియు Loan ID / మాండేట్ వివరాలు సిద్ధంగా ఉంచండి.',
      steps: [
        'కేటాయించిన Customer Service Officer (CSO) కౌంటర్ వద్దకు వెళ్లండి.',
        'అసలు Aadhaar, PAN మరియు మాండేట్/చెక్ వివరాలు సిద్ధంగా ఉంచండి.',
        'CSO కు మీ అభ్యర్థన సారాంశం ఇప్పటికే అందింది.',
      ],
      badgeLabel: 'CSO',
      channelBadge: 'CSO Counter',
    },
    தமிழ்: {
      title: 'தோல்வியடைந்த EMI ஆட்டோ-டெபிட் புகார்',
      description:
        'உங்கள் EMI/NACH புகார் கோரிக்கைக்கு ஸ்மார்ட் டோக்கன் ஒதுக்கப்பட்டுள்ளது. அசல் Aadhaar, PAN மற்றும் Loan ID / மாண்டேட் குறிப்பைத் தயாராக வைக்கவும்.',
      steps: [
        'ஒதுக்கப்பட்ட Customer Service Officer (CSO) கவுண்டருக்குச் செல்லவும்.',
        'அசல் Aadhaar, PAN மற்றும் மாண்டேட்/காசோலை விவரங்களைத் தயாராக வைக்கவும்.',
        'CSO-க்கு உங்கள் கோரிக்கை சுருக்கம் ஏற்கனவே கிடைத்துள்ளது.',
      ],
      badgeLabel: 'CSO',
      channelBadge: 'CSO Counter',
    },
    ಕನ್ನಡ: {
      title: 'ವಿಫಲವಾದ EMI ಆಟೋ-ಡೆಬಿಟ್ ವಿವಾದ',
      description:
        'ನಿಮ್ಮ EMI/NACH ವಿವಾದ ವಿನಂತಿಗೆ ಸ್ಮಾರ್ಟ್ ಟೋಕನ್ ನೀಡಲಾಗಿದೆ. ಮೂಲ Aadhaar, PAN ಮತ್ತು Loan ID / ಮ್ಯಾಂಡೇಟ್ ಉಲ್ಲೇಖವನ್ನು ಸಿದ್ಧವಿಡಿ.',
      steps: [
        'ನಿಗದಿತ Customer Service Officer (CSO) ಕೌಂಟರ್‌ಗೆ ತೆರಳಿ.',
        'ಮೂಲ Aadhaar, PAN ಮತ್ತು ಮ್ಯಾಂಡೇಟ್/ಚೆಕ್ ವಿವರಗಳನ್ನು ಸಿದ್ಧವಾಗಿಡಿ.',
        'CSO ಗೆ ನಿಮ್ಮ ವಿನಂತಿ ಸಾರಾಂಶ ಈಗಾಗಲೇ ತಲುಪಿದೆ.',
      ],
      badgeLabel: 'CSO',
      channelBadge: 'CSO Counter',
    },
    മലയാളം: {
      title: 'പരാജയപ്പെട്ട EMI ഓട്ടോ-ഡെബിറ്റ് തർക്കം',
      description:
        'നിങ്ങളുടെ EMI/NACH തർക്ക അഭ്യർത്ഥനയ്ക്കായി സ്മാർട്ട് ടോക്കൺ നൽകിയിട്ടുണ്ട്. ഒറിജിനൽ Aadhaar, PAN, Loan ID / മാൻഡേറ്റ് വിവരങ്ങൾ കരുതുക.',
      steps: [
        'നൽകിയ Customer Service Officer (CSO) കൗണ്ടറിലേക്ക് പോകുക.',
        'ഒറിജിനൽ Aadhaar, PAN, മാൻഡേറ്റ്/ചെക്ക് വിവരങ്ങൾ തയ്യാറാക്കുക.',
        'CSO-ക്ക് നിങ്ങളുടെ അഭ്യർത്ഥന സംഗ്രഹം ഇതിനകം ലഭിച്ചിട്ടുണ്ട്.',
      ],
      badgeLabel: 'CSO',
      channelBadge: 'CSO Counter',
    },
    मराठी: {
      title: 'अयशस्वी EMI ऑटो-डेबिट तक्रार',
      description:
        'तुमच्या EMI/NACH तक्रारीसाठी स्मार्ट टोकन दिले आहे. कृपया मूळ Aadhaar, PAN आणि Loan ID / मँडेट संदर्भ तयार ठेवा.',
      steps: [
        'नेमलेल्या Customer Service Officer (CSO) काउंटरवर जा.',
        'मूळ Aadhaar, PAN आणि मँडेट/चेक तपशील तयार ठेवा.',
        'CSO ला तुमच्या विनंतीचा सारांश आधीच मिळाला आहे.',
      ],
      badgeLabel: 'CSO',
      channelBadge: 'CSO Counter',
    },
    বাংলা: {
      title: 'ব্যর্থ EMI অটো-ডেবিট অভিযোগ',
      description:
        'আপনার EMI/NACH অভিযোগের জন্য স্মার্ট টোকেন বরাদ্দ করা হয়েছে। অনুগ্রহ করে আসল Aadhaar, PAN এবং Loan ID / ম্যান্ডেট রেফারেন্স সাথে রাখুন।',
      steps: [
        'নির্ধারিত Customer Service Officer (CSO) কাউন্টারে যান।',
        'আসল Aadhaar, PAN এবং ম্যান্ডেট/চেকের তথ্য প্রস্তুত রাখুন।',
        'CSO ইতিমধ্যেই আপনার অনুরোধের সারসংক্ষেপ পেয়েছেন।',
      ],
      badgeLabel: 'CSO',
      channelBadge: 'CSO Counter',
    },
  },
  'SME vendor GST RTGS': {
    English: {
      title: 'SME / High-Value Advisory',
      description:
        'I have triaged your request for SME / High-Value Advisory and assigned a Smart Token. Please keep PAN, GST/Board Resolution & signatory ID ready.',
      steps: [
        'Proceed to the Relationship Manager (RM) Priority Desk.',
        'Present company GST/signatory credentials for fast-track review.',
        'Your Relationship Manager has received your pre-triage summary.',
      ],
      badgeLabel: 'RM',
      channelBadge: 'RM Counter',
    },
    हिन्दी: {
      title: 'SME वेंडर GST RTGS सलाह',
      description:
        'आपके SME/कॉर्पोरेट RTGS अनुरोध के लिए स्मार्ट टोकन जारी किया गया है। कृपया PAN, GST/बोर्ड रिज़ॉल्यूशन और सिग्नेटरी ID तैयार रखें।',
      steps: [
        'Relationship Manager (RM) प्रायोरिटी डेस्क पर जाएं।',
        'त्वरित समीक्षा के लिए कंपनी GST/सिग्नेटरी दस्तावेज़ प्रस्तुत करें।',
        'आपके Relationship Manager को आपका प्री-ट्राइएज सारांश मिल चुका है।',
      ],
      badgeLabel: 'RM',
      channelBadge: 'RM Counter',
    },
    తెలుగు: {
      title: 'SME వెండర్ GST RTGS సలహా',
      description:
        'మీ SME/కార్పొరేట్ RTGS అభ్యర్థనకు స్మార్ట్ టోకెన్ కేటాయించబడింది. దయచేసి PAN, GST/బోర్డ్ రిజల్యూషన్ మరియు సిగ్నేటరీ ID సిద్ధంగా ఉంచండి.',
      steps: [
        'Relationship Manager (RM) ప్రయారిటీ డెస్క్ వద్దకు వెళ్లండి.',
        'వేగవంతమైన పరిశీలన కోసం కంపెనీ GST/సిగ్నేటరీ పత్రాలను చూపండి.',
        'మీ Relationship Manager కు మీ అభ్యర్థన సారాంశం ఇప్పటికే అందింది.',
      ],
      badgeLabel: 'RM',
      channelBadge: 'RM Counter',
    },
    தமிழ்: {
      title: 'SME வெண்டர் GST RTGS ஆலோசனை',
      description:
        'உங்கள் SME/நிறுவன RTGS கோரிக்கைக்கு ஸ்மார்ட் டோக்கன் ஒதுக்கப்பட்டுள்ளது. PAN, GST/வாரியத் தீர்மானம் மற்றும் கையொப்பதாரர் ID தயாராக வைக்கவும்.',
      steps: [
        'Relationship Manager (RM) முன்னுரிமை டெஸ்க்கிற்குச் செல்லவும்.',
        'விரைவான சரிபார்ப்பிற்கு நிறுவன GST/கையொப்ப ஆவணங்களைக் காட்டவும்.',
        'உங்கள் Relationship Manager-க்கு உங்கள் கோரிக்கை சுருக்கம் ஏற்கனவே சென்றுள்ளது.',
      ],
      badgeLabel: 'RM',
      channelBadge: 'RM Counter',
    },
    ಕನ್ನಡ: {
      title: 'SME ವೆಂಡರ್ GST RTGS ಸಲಹೆ',
      description:
        'ನಿಮ್ಮ SME/ಕಾರ್ಪೊರೇಟ್ RTGS ವಿನಂತಿಗೆ ಸ್ಮಾರ್ಟ್ ಟೋಕನ್ ನೀಡಲಾಗಿದೆ. ದಯವಿಟ್ಟು PAN, GST/ಬೋರ್ಡ್ ರೆಸಲ್ಯೂಶನ್ ಮತ್ತು ಸಹಿ ಅಧಿಕಾರಿ ID ಸಿದ್ಧವಿಡಿ.',
      steps: [
        'Relationship Manager (RM) ಆದ್ಯತಾ ಡೆಸ್ಕ್‌ಗೆ ತೆರಳಿ.',
        'ತ್ವರಿತ ಪರಿಶೀಲನೆಗಾಗಿ ಕಂಪನಿಯ GST/ಸಹಿ ದಾಖಲೆಗಳನ್ನು ನೀಡಿ.',
        'ನಿಮ್ಮ Relationship Manager ಗೆ ನಿಮ್ಮ ವಿನಂತಿ ಸಾರಾಂಶ ತಲುಪಿದೆ.',
      ],
      badgeLabel: 'RM',
      channelBadge: 'RM Counter',
    },
    മലയാളം: {
      title: 'SME വെണ്ടർ GST RTGS സേവനം',
      description:
        'നിങ്ങളുടെ SME/കോർപ്പറേറ്റ് RTGS അഭ്യർത്ഥനയ്ക്ക് സ്മാർട്ട് ടോക്കൺ നൽകിയിട്ടുണ്ട്. PAN, GST/ബോർഡ് പ്രമേയം, സിഗ്നേറ്ററി ID എന്നിവ കരുതുക.',
      steps: [
        'Relationship Manager (RM) പ്രയോറിറ്റി ഡെസ്കിലേക്ക് പോകുക.',
        'വേഗത്തിലുള്ള പരിശോധനയ്ക്കായി കമ്പനി GST/സിഗ്നേറ്ററി രേഖകൾ ഹാജരാക്കുക.',
        'നിങ്ങളുടെ Relationship Manager-ക്ക് അഭ്യർത്ഥന സംഗ്രഹം ലഭിച്ചിട്ടുണ്ട്.',
      ],
      badgeLabel: 'RM',
      channelBadge: 'RM Counter',
    },
    मराठी: {
      title: 'SME विक्रेता GST RTGS सल्ला',
      description:
        'तुमच्या SME/कॉर्पोरेट RTGS विनंतीसाठी स्मार्ट टोकन दिले आहे. कृपया PAN, GST/बोर्ड ठराव आणि स्वाक्षरीकर्ता ID तयार ठेवा.',
      steps: [
        'Relationship Manager (RM) प्रायोरिटी डेस्कवर जा.',
        'जलद तपासणीसाठी कंपनीचे GST/स्वाक्षरी पुरावे सादर करा.',
        'तुमच्या Relationship Manager ला तुमचा सारांश आधीच मिळाला आहे.',
      ],
      badgeLabel: 'RM',
      channelBadge: 'RM Counter',
    },
    বাংলা: {
      title: 'SME ভেন্ডর GST RTGS পরামর্শ',
      description:
        'আপনার SME/কর্পোরেট RTGS অনুরোধের জন্য স্মার্ট টোকেন বরাদ্দ করা হয়েছে। অনুগ্রহ করে PAN, GST/বোর্ড রেজোলিউশন ও স্বাক্ষরকারীর ID সাথে রাখুন।',
      steps: [
        'Relationship Manager (RM) প্রায়োরিটি ডেস্কে যান।',
        'দ্রুত যাচাইয়ের জন্য কোম্পানির GST/স্বাক্ষরকারীর নথি দেখান।',
        'আপনার Relationship Manager ইতিমধ্যেই আপনার সারসংক্ষেপ পেয়েছেন।',
      ],
      badgeLabel: 'RM',
      channelBadge: 'RM Counter',
    },
  },
  'Withdraw ₹60,000 cash': {
    English: {
      title: 'Cash / Pension Transaction',
      description:
        'I have triaged your request for Cash / Pension Transaction and assigned a Smart Token. Please keep Passbook, PAN (if >= ₹50,000) & slip ready.',
      steps: [
        'Proceed to the assigned Cash Teller window.',
        'Keep your deposit/withdrawal slip and PAN card ready (mandatory >= ₹50,000).',
        'Senior & Priority guests receive priority counter calling.',
      ],
      badgeLabel: 'Teller',
      channelBadge: 'Teller Counter',
    },
    हिन्दी: {
      title: '₹60,000 नकद निकासी लेनदेन',
      description:
        'आपके नकद लेनदेन के लिए स्मार्ट टोकन जारी किया गया है। कृपया पासबुक, निकासी पर्ची और PAN कार्ड (₹50,000 से अधिक के लिए अनिवार्य) तैयार रखें।',
      steps: [
        'आवंटित Cash Teller विंडो पर जाएं।',
        'अपनी जमा/निकासी पर्ची और PAN कार्ड तैयार रखें (₹50,000 या अधिक पर अनिवार्य)।',
        'Senior और Priority ग्राहकों को प्राथमिकता से बुलाया जाता है।',
      ],
      badgeLabel: 'Teller',
      channelBadge: 'Teller Counter',
    },
    తెలుగు: {
      title: '₹60,000 నగదు ఉపసంహరణ లావాదేవీ',
      description:
        'మీ నగదు లావాదేవీ కోసం స్మార్ట్ టోకెన్ కేటాయించబడింది. పాస్‌బుక్, విత్‌డ్రాయల్ స్లిప్ మరియు PAN కార్డ్ (₹50,000 కంటే ఎక్కువకు తప్పనిసరి) సిద్ధంగా ఉంచండి.',
      steps: [
        'కేటాయించిన Cash Teller కౌంటర్ వద్దకు వెళ్లండి.',
        'మీ డిపాజిట్/విత్‌డ్రాయల్ స్లిప్ మరియు PAN కార్డ్ సిద్ధంగా ఉంచండి (₹50,000 లేదా అంతకంటే ఎక్కువకు తప్పనిసరి).',
        'Senior మరియు Priority అతిథులకు ప్రాధాన్యతతో పిలుపు ఉంటుంది.',
      ],
      badgeLabel: 'Teller',
      channelBadge: 'Teller Counter',
    },
    தமிழ்: {
      title: '₹60,000 ரொக்கம் எடுக்கும் பரிவர்த்தனை',
      description:
        'உங்கள் ரொக்கப் பரிவர்த்தனைக்கு ஸ்மார்ட் டோக்கன் ஒதுக்கப்பட்டுள்ளது. பாஸ்புக், பணம் எடுக்கும் சீட்டு மற்றும் PAN கார்டு (₹50,000-க்கு மேல் கட்டாயம்) தயாராக வைக்கவும்.',
      steps: [
        'ஒதுக்கப்பட்ட Cash Teller கவுண்டருக்குச் செல்லவும்.',
        'உங்கள் படிவச் சீட்டு மற்றும் PAN கார்டைத் தயாராக வைக்கவும் (₹50,000 மற்றும் அதற்கு மேல் கட்டாயம்).',
        'Senior மற்றும் Priority விருந்தினர்களுக்கு முன்னுரிமை அழைப்பு வழங்கப்படும்.',
      ],
      badgeLabel: 'Teller',
      channelBadge: 'Teller Counter',
    },
    ಕನ್ನಡ: {
      title: '₹60,000 ನಗದು ಹಿಂಪಡೆಯುವಿಕೆ ವಹಿವಾಟು',
      description:
        'ನಿಮ್ಮ ನಗದು ವಹಿವಾಟಿಗಾಗಿ ಸ್ಮಾರ್ಟ್ ಟೋಕನ್ ನೀಡಲಾಗಿದೆ. ಪಾಸ್‌ಬುಕ್, ಸ್ಲಿಪ್ ಮತ್ತು PAN ಕಾರ್ಡ್ (₹50,000 ಕ್ಕಿಂತ ಹೆಚ್ಚಿಗೆ ಕಡ್ಡಾಯ) ಸಿದ್ಧವಿಡಿ.',
      steps: [
        'ನಿಗದಿತ Cash Teller ಕೌಂಟರ್‌ಗೆ ತೆರಳಿ.',
        'ನಿಮ್ಮ ಠೇವಣಿ/ಹಿಂಪಡೆಯುವಿಕೆ ಸ್ಲಿಪ್ ಮತ್ತು PAN ಕಾರ್ಡ್ ಸಿದ್ಧವಾಗಿಡಿ (₹50,000 ಅಥವಾ ಹೆಚ್ಚಿಗೆ ಕಡ್ಡಾಯ).',
        'Senior ಮತ್ತು Priority ಅತಿಥಿಗಳಿಗೆ ಆದ್ಯತೆಯ ಕರೆ ನೀಡಲಾಗುತ್ತದೆ.',
      ],
      badgeLabel: 'Teller',
      channelBadge: 'Teller Counter',
    },
    മലയാളം: {
      title: '₹60,000 പണം പിൻവലിക്കൽ ഇടപാട്',
      description:
        'നിങ്ങളുടെ പണമിടപാടിനായി സ്മാർട്ട് ടോക്കൺ നൽകിയിട്ടുണ്ട്. പാസ്ബുക്ക്, സ്ലിപ്പ്, PAN കാർഡ് (₹50,000-ൽ കൂടുതൽ നിർബന്ധം) എന്നിവ കരുതുക.',
      steps: [
        'നൽകിയ Cash Teller കൗണ്ടറിലേക്ക് പോകുക.',
        'നിങ്ങളുടെ സ്ലിപ്പും PAN കാർഡും തയ്യാറാക്കുക (₹50,000-ഓ അതിൽ കൂടുതലോ ആണെങ്കിൽ നിർബന്ധം).',
        'Senior, Priority അതിഥികൾക്ക് മുൻഗണന ലഭിക്കും.',
      ],
      badgeLabel: 'Teller',
      channelBadge: 'Teller Counter',
    },
    मराठी: {
      title: '₹60,000 रोख रक्कम काढणे व्यवहार',
      description:
        'तुमच्या रोख व्यवहारासाठी स्मार्ट टोकन दिले आहे. कृपया पासबुक, स्लिप आणि PAN कार्ड (₹50,000 पेक्षा जास्त रकमेसाठी अनिवार्य) तयार ठेवा.',
      steps: [
        'नेमलेल्या Cash Teller खिडकीवर जा.',
        'तुमची जमा/काढण्याची स्लिप आणि PAN कार्ड तयार ठेवा (₹50,000 किंवा अधिकसाठी अनिवार्य).',
        'Senior आणि Priority ग्राहकांना प्राधान्याने बोलावले जाते.',
      ],
      badgeLabel: 'Teller',
      channelBadge: 'Teller Counter',
    },
    বাংলা: {
      title: '₹60,000 নগদ উত্তোলন লেনদেন',
      description:
        'আপনার নগদ লেনদেনের জন্য স্মার্ট টোকেন বরাদ্দ করা হয়েছে। অনুগ্রহ করে পাসবুক, স্লিপ এবং PAN কার্ড (₹50,000 বা তার বেশির জন্য বাধ্যতামূলক) সাথে রাখুন।',
      steps: [
        'নির্ধারিত Cash Teller কাউন্টারে যান।',
        'আপনার জমা/উত্তোলন স্লিপ এবং PAN কার্ড প্রস্তুত রাখুন (₹50,000 বা তার বেশির জন্য বাধ্যতামূলক)।',
        'Senior এবং Priority অতিথিদের অগ্রাধিকার ভিত্তিতে ডাকা হয়।',
      ],
      badgeLabel: 'Teller',
      channelBadge: 'Teller Counter',
    },
  },
  DEFAULT_DIGITAL: {
    English: {
      title: 'Instant Self-Service Available',
      description:
        'You can complete this in under 30 seconds via Mobile Banking or the Self-Service Lobby Kiosk—no counter queue needed!',
      steps: [
        'Open the Bank Mobile App or scan the QR code below.',
        'Select Accounts -> Mini Statement / Passbook / Services.',
        'Complete instantly with MPIN or OTP.',
      ],
      badgeLabel: 'Zero Queue Needed!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    हिन्दी: {
      title: 'त्वरित सेल्फ-सर्विस उपलब्ध',
      description:
        'आप इसे Mobile Banking या Self-Service Lobby Kiosk से 30 सेकंड से कम में पूरा कर सकते हैं—कतार की आवश्यकता नहीं!',
      steps: [
        'Bank Mobile App खोलें या नीचे दिया QR कोड स्कैन करें।',
        'Accounts -> Mini Statement / Passbook / Services चुनें।',
        'MPIN या OTP से तुरंत पूरा करें।',
      ],
      badgeLabel: 'कतार की आवश्यकता नहीं!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    తెలుగు: {
      title: 'తక్షణ సెల్ఫ్-సర్వీస్ అందుబాటులో ఉంది',
      description:
        'మీరు దీన్ని Mobile Banking లేదా Self-Service Lobby Kiosk ద్వారా 30 సెకన్లలోపు పూర్తి చేయవచ్చు—క్యూ అవసరం లేదు!',
      steps: [
        'Bank Mobile App తెరవండి లేదా క్రింది QR కోడ్ స్కాన్ చేయండి.',
        'Accounts -> Mini Statement / Passbook / Services ఎంచుకోండి.',
        'MPIN లేదా OTP తో వెంటనే పూర్తి చేయండి.',
      ],
      badgeLabel: 'క్యూ అవసరం లేదు!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    தமிழ்: {
      title: 'உடனடி சுய-சேவை கிடைக்கிறது',
      description:
        'இதை Mobile Banking அல்லது Self-Service Lobby Kiosk மூலம் 30 வினாடிகளில் முடிக்கலாம்—வரிசை தேவையில்லை!',
      steps: [
        'Bank Mobile App-ஐத் திறக்கவும் அல்லது கீழே உள்ள QR குறியீட்டை ஸ்கேன் செய்யவும்.',
        'Accounts -> Mini Statement / Passbook / Services தேர்ந்தெடுக்கவும்.',
        'MPIN அல்லது OTP மூலம் உடனடியாக முடிக்கவும்.',
      ],
      badgeLabel: 'வரிசை தேவையில்லை!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    ಕನ್ನಡ: {
      title: 'ತಕ್ಷಣದ ಸ್ವಯಂ-ಸೇವೆ ಲಭ್ಯವಿದೆ',
      description:
        'ನೀವು ಇದನ್ನು Mobile Banking ಅಥವಾ Self-Service Lobby Kiosk ಮೂಲಕ 30 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಪೂರ್ಣಗೊಳಿಸಬಹುದು—ಸರತಿ ಸಾಲು ಬೇಕಾಗಿಲ್ಲ!',
      steps: [
        'Bank Mobile App ತೆರೆಯಿರಿ ಅಥವಾ ಕೆಳಗಿನ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.',
        'Accounts -> Mini Statement / Passbook / Services ಆಯ್ಕೆಮಾಡಿ.',
        'MPIN ಅಥವಾ OTP ಮೂಲಕ ತಕ್ಷಣ ಪೂರ್ಣಗೊಳಿಸಿ.',
      ],
      badgeLabel: 'ಸರತಿ ಸಾಲು ಅಗತ್ಯವಿಲ್ಲ!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    മലയാളം: {
      title: 'തൽക്ഷണ സെൽഫ് സർവീസ് ലഭ്യമാണ്',
      description:
        'Mobile Banking അല്ലെങ്കിൽ Self-Service Lobby Kiosk വഴി 30 സെക്കൻഡിനുള്ളിൽ ഇത് പൂർത്തിയാക്കാം—ക്യൂ ആവശ്യമില്ല!',
      steps: [
        'Bank Mobile App തുറക്കുക അല്ലെങ്കിൽ താഴെയുള്ള QR കോഡ് സ്കാൻ ചെയ്യുക.',
        'Accounts -> Mini Statement / Passbook / Services തിരഞ്ഞെടുക്കുക.',
        'MPIN അല്ലെങ്കിൽ OTP ഉപയോഗിച്ച് ഉടൻ പൂർത്തിയാക്കുക.',
      ],
      badgeLabel: 'ക്യൂ ആവശ്യമില്ല!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    मराठी: {
      title: 'तात्काळ सेल्फ-सर्व्हिस उपलब्ध',
      description:
        'तुम्ही हे Mobile Banking किंवा Self-Service Lobby Kiosk द्वारे 30 सेकंदांत पूर्ण करू शकता—रांगेची गरज नाही!',
      steps: [
        'Bank Mobile App उघडा किंवा खालील QR कोड स्कॅन करा.',
        'Accounts -> Mini Statement / Passbook / Services निवडा.',
        'MPIN किंवा OTP ने तात्काळ पूर्ण करा.',
      ],
      badgeLabel: 'रांगेची गरज नाही!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
    বাংলা: {
      title: 'তাৎক্ষণিক সেলফ-সার্ভিস উপলব্ধ',
      description:
        'আপনি Mobile Banking বা Self-Service Lobby Kiosk-এর মাধ্যমে 30 সেকেন্ডের কম সময়ে এটি সম্পন্ন করতে পারবেন—লাইনের প্রয়োজন নেই!',
      steps: [
        'Bank Mobile App খুলুন অথবা নিচের QR কোড স্ক্যান করুন।',
        'Accounts -> Mini Statement / Passbook / Services নির্বাচন করুন।',
        'MPIN বা OTP দিয়ে তাৎক্ষণিকভাবে সম্পন্ন করুন।',
      ],
      badgeLabel: 'লাইনের প্রয়োজন নেই!',
      channelBadge: 'Mobile Banking App / Self-Service ATM',
    },
  },
  DEFAULT_COUNTER: {
    English: {
      title: 'Branch Service Request',
      description: 'Issued Smart Token for your assigned branch counter.',
      steps: [
        'Proceed to your assigned counter.',
        'Keep original PAN and Aadhaar ready for quick verification.',
        'Your counter officer has received your request summary.',
      ],
      badgeLabel: 'Smart Token',
      channelBadge: 'Branch Desk',
    },
    हिन्दी: {
      title: 'शाखा सेवा अनुरोध',
      description: 'आपके आवंटित शाखा काउंटर के लिए स्मार्ट टोकन जारी किया गया है।',
      steps: [
        'अपने आवंटित काउंटर पर जाएं।',
        'त्वरित सत्यापन के लिए मूल PAN और Aadhaar तैयार रखें।',
        'आपके काउंटर अधिकारी को अनुरोध सारांश मिल चुका है।',
      ],
      badgeLabel: 'Smart Token',
      channelBadge: 'Branch Desk',
    },
    తెలుగు: {
      title: 'బ్రాంచ్ సేవా అభ్యర్థన',
      description: 'మీకు కేటాయించిన బ్రాంచ్ కౌంటర్ కోసం స్మార్ట్ టోకెన్ జారీ చేయబడింది.',
      steps: [
        'మీకు కేటాయించిన కౌంటర్ వద్దకు వెళ్లండి.',
        'త్వరిత ధృవీకరణ కోసం అసలు PAN మరియు Aadhaar సిద్ధంగా ఉంచండి.',
        'మీ కౌంటర్ అధికారికి అభ్యర్థన సారాంశం అందింది.',
      ],
      badgeLabel: 'Smart Token',
      channelBadge: 'Branch Desk',
    },
    தமிழ்: {
      title: 'கிளை சேவை கோரிக்கை',
      description: 'உங்களுக்கு ஒதுக்கப்பட்ட கிளை கவுண்டருக்கு ஸ்மார்ட் டோக்கன் வழங்கப்பட்டுள்ளது.',
      steps: [
        'உங்களுக்கு ஒதுக்கப்பட்ட கவுண்டருக்குச் செல்லவும்.',
        'விரைவான சரிபார்ப்பிற்கு அசல் PAN மற்றும் Aadhaar தயாராக வைக்கவும்.',
        'உங்கள் கவுண்டர் அதிகாரிக்கு கோரிக்கை சுருக்கம் கிடைத்துள்ளது.',
      ],
      badgeLabel: 'Smart Token',
      channelBadge: 'Branch Desk',
    },
    ಕನ್ನಡ: {
      title: 'ಶಾಖಾ ಸೇವಾ ವಿನಂತಿ',
      description: 'ನಿಮ್ಮ ನಿಗದಿತ ಶಾಖಾ ಕೌಂಟರ್‌ಗಾಗಿ ಸ್ಮಾರ್ಟ್ ಟೋಕನ್ ನೀಡಲಾಗಿದೆ.',
      steps: [
        'ನಿಮ್ಮ ನಿಗದಿತ ಕೌಂಟರ್‌ಗೆ ತೆರಳಿ.',
        'ತ್ವರಿತ ಪರಿಶೀಲನೆಗಾಗಿ ಮೂಲ PAN ಮತ್ತು Aadhaar ಸಿದ್ಧವಿಡಿ.',
        'ನಿಮ್ಮ ಕೌಂಟರ್ ಅಧಿಕಾರಿಗೆ ವಿನಂತಿ ಸಾರಾಂಶ ತಲುಪಿದೆ.',
      ],
      badgeLabel: 'Smart Token',
      channelBadge: 'Branch Desk',
    },
    മലയാളം: {
      title: 'ബ്രാഞ്ച് സേവന അഭ്യർത്ഥന',
      description: 'നിങ്ങൾക്കായി അനുവദിച്ച ബ്രാഞ്ച് കൗണ്ടറിലേക്ക് സ്മാർട്ട് ടോക്കൺ നൽകിയിട്ടുണ്ട്.',
      steps: [
        'നിങ്ങൾക്കായി അനുവദിച്ച കൗണ്ടറിലേക്ക് പോകുക.',
        'വേഗത്തിലുള്ള പരിശോധനയ്ക്കായി ഒറിജിനൽ PAN, Aadhaar കരുതുക.',
        'നിങ്ങളുടെ കൗണ്ടർ ഉദ്യോഗസ്ഥന് അഭ്യർത്ഥന സംഗ്രഹം ലഭിച്ചിട്ടുണ്ട്.',
      ],
      badgeLabel: 'Smart Token',
      channelBadge: 'Branch Desk',
    },
    मराठी: {
      title: 'शाखा सेवा विनंती',
      description: 'तुमच्या नेमलेल्या शाखा काउंटरसाठी स्मार्ट टोकन दिले आहे.',
      steps: [
        'तुमच्या नेमलेल्या काउंटरवर जा.',
        'जलद पडताळणीसाठी मूळ PAN आणि Aadhaar तयार ठेवा.',
        'तुमच्या काउंटर अधिकाऱ्याला विनंतीचा सारांश मिळाला आहे.',
      ],
      badgeLabel: 'Smart Token',
      channelBadge: 'Branch Desk',
    },
    বাংলা: {
      title: 'শাখা সেবা অনুরোধ',
      description: 'আপনার নির্ধারিত শাখা কাউন্টারের জন্য স্মার্ট টোকেন ইস্যু করা হয়েছে।',
      steps: [
        'আপনার নির্ধারিত কাউন্টারে যান।',
        'দ্রুত যাচাইয়ের জন্য আসল PAN এবং Aadhaar প্রস্তুত রাখুন।',
        'আপনার কাউন্টার অফিসার অনুরোধের সারসংক্ষেপ পেয়েছেন।',
      ],
      badgeLabel: 'Smart Token',
      channelBadge: 'Branch Desk',
    },
  },
};

export function resolveQuickRequestKey(queryText: string, isDigitalEligible: boolean): QuickRequestKey {
  const q = (queryText || '').toLowerCase();
  if (q.includes('balance') || q.includes('mini') || q.includes('statement')) {
    return 'Check balance & mini statement';
  }
  if (q.includes('passbook')) {
    return 'Print my passbook';
  }
  if (q.includes('pin') || q.includes('upi') || q.includes('card')) {
    return 'Reset ATM PIN / UPI';
  }
  if (q.includes('home loan') || q.includes('25l') || q.includes('loan')) {
    return 'Apply for ₹25L home loan';
  }
  if (q.includes('emi') || q.includes('auto-debit') || q.includes('dispute') || q.includes('nach')) {
    return 'Failed EMI auto-debit dispute';
  }
  if (q.includes('sme') || q.includes('gst') || q.includes('rtgs') || q.includes('vendor')) {
    return 'SME vendor GST RTGS';
  }
  if (q.includes('withdraw') || q.includes('60,000') || q.includes('cash')) {
    return 'Withdraw ₹60,000 cash';
  }
  return isDigitalEligible ? 'DEFAULT_DIGITAL' : 'DEFAULT_COUNTER';
}

export function buildFallbackKioskResponse(
  queryText: string,
  guestName: string,
  segment: string
) {
  const q = (queryText || '').toLowerCase();
  const isDigital = ['balance', 'mini', 'statement', 'passbook', 'pin', 'upi'].some((kw) =>
    q.includes(kw)
  );
  const key = resolveQuickRequestKey(queryText, isDigital);
  const en = QUICK_REQUEST_TRANSLATIONS[key].English;

  if (isDigital) {
    return {
      reply_text: en.description,
      is_digital_eligible: true,
      redirect_channel: en.channelBadge,
      redirect_steps: en.steps,
      token_assigned: null,
    };
  }

  const assignedCounter = q.includes('loan')
    ? 'C-3'
    : q.includes('sme') || q.includes('gst') || q.includes('rtgs')
    ? 'C-4'
    : q.includes('cash') || q.includes('withdraw')
    ? 'C-1'
    : 'C-2';

  return {
    reply_text: en.description,
    is_digital_eligible: false,
    redirect_channel: en.channelBadge,
    redirect_steps: en.steps,
    token_assigned: {
      token_id: 'T-901',
      guest_name: guestName || 'Walk-in Guest',
      segment: segment || 'Retail',
      intent: en.title,
      is_digital_eligible: false,
      assigned_counter: assignedCounter,
      wait_mins: segment === 'Retail' ? 11 : 7,
      status: 'Waiting',
      rag_staff_brief: `${segment} guest ${guestName || 'Walk-in Guest'}: "${queryText}". Verified checklist ready.`,
    },
  };
}
