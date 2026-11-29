import type { AppLanguage } from '../types';

export interface LanguageOption {
  code: AppLanguage;
  nativeLabel: string;
  englishName: string;
  regionLabel: string;
  speechLocale: string;
  isPrimary: boolean;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'HINDI',
    nativeLabel: 'हिंदी',
    englishName: 'Hindi',
    regionLabel: 'उत्तर भारत / हिंदी',
    speechLocale: 'hi-IN',
    isPrimary: true,
  },
  {
    code: 'ENGLISH',
    nativeLabel: 'English',
    englishName: 'English',
    regionLabel: 'All India / English',
    speechLocale: 'en-IN',
    isPrimary: true,
  },
  {
    code: 'HINGLISH',
    nativeLabel: 'Hinglish',
    englishName: 'Hinglish',
    regionLabel: 'Hindi + English',
    speechLocale: 'en-IN',
    isPrimary: true,
  },
  {
    code: 'MARATHI',
    nativeLabel: 'मराठी',
    englishName: 'Marathi',
    regionLabel: 'महाराष्ट्र (Maharashtra)',
    speechLocale: 'mr-IN',
    isPrimary: false,
  },
  {
    code: 'PUNJABI',
    nativeLabel: 'ਪੰਜਾਬੀ',
    englishName: 'Punjabi',
    regionLabel: 'ਪੰਜਾਬ (Punjab)',
    speechLocale: 'pa-IN',
    isPrimary: false,
  },
  {
    code: 'BHOJPURI',
    nativeLabel: 'भोजपुरी',
    englishName: 'Bhojpuri',
    regionLabel: 'UP / बिहार (Bihar)',
    speechLocale: 'hi-IN',
    isPrimary: false,
  },
  {
    code: 'TAMIL',
    nativeLabel: 'தமிழ்',
    englishName: 'Tamil',
    regionLabel: 'தமிழ்நாடு (Tamil Nadu)',
    speechLocale: 'ta-IN',
    isPrimary: false,
  },
  {
    code: 'TELUGU',
    nativeLabel: 'తెలుగు',
    englishName: 'Telugu',
    regionLabel: 'తెలంగాణ / ఆంధ్ర (South)',
    speechLocale: 'te-IN',
    isPrimary: false,
  },
];

export interface UiTranslations {
  // Navigation & Top Bar
  navHome: string;
  navKhata: string;
  navStock: string;
  navSales: string;
  callAssistantBtn: string;
  registeredDukaanLabel: string;
  shopTagline: string;
  regionalLangLabel: string;
  onlineSyncBtn: string;
  offlineModeBtn: string;
  loadingDbText: string;

  // Home Screen Hero & Pulse
  heroTitle: string;
  heroSubtitle: string;
  speakToDukaanMitraBtn: string;
  openVoiceSheetLink: string;
  livePulseHeading: string;
  todaySaleCardTitle: string;
  billsCountSuffix: string;
  totalUdhaarCardTitle: string;
  pendingCollectionSub: string;
  lowStockCardTitle: string;
  itemsCountSuffix: string;
  orderNowSub: string;
  allGoodSub: string;

  // Interactive Demos Section
  demosHeading: string;
  demosSubtitle: string;
  demo1Title: string;
  demo1Sub: string;
  demo2Title: string;
  demo2Sub: string;
  demo3Title: string;
  demo3Sub: string;
  demo4Title: string;
  demo4Sub: string;
  demo5Title: string;
  demo5Sub: string;
  demo6Title: string;
  demo6Sub: string;
  demo7Title: string;
  demo7Sub: string;

  // Voice Workspace & Workflow Stepper
  assistantHeaderTitle: string;
  assistantOnlineSub: string;
  assistantOfflineSub: string;
  stageUnderstand: string;
  stageValidate: string;
  stageConfirm: string;
  stageSave: string;
  stageVerify: string;
  richTodayTotalSale: string;
  openSalesDashboardLink: string;
  lowStockBadge: string;
  availableSuffix: string;
  minAlertLabel: string;
  rateLabel: string;
  openStockRegisterLink: string;
  totalPendingLabel: string;
  khataSyncedLabel: string;
  openKhataLedgerLink: string;
  disambiguateTitle: string;
  disambiguateSub: string;
  cancelActionBtn: string;
  confirmBeforeSaveTitle: string;
  udhaarAddPrefix: string;
  paymentReceivedPrefix: string;
  currentPendingLabel: string;
  afterSaveLabel: string;
  todaySaleConfirmPrefix: string;
  correctAmountPlaceholder: string;
  updateBtn: string;
  noCancelBtn: string;
  yesSaveBtn: string;
  cancelEditBtn: string;
  wrongAmountEditLink: string;
  listeningBannerText: string;
  chipConfirmSave: string;
  chipChangeAmount: string;
  chipCancel: string;
  chipAskSale: string;
  chipAskMaggi: string;
  chipTestNoise: string;
  manualInputPlaceholder: string;
  typeBtn: string;
  hideTypeBtn: string;
  speakActionBtn: string;
  stopListeningBtn: string;

  // Khata Module
  khataTitle: string;
  khataSubtitleSuffix: string;
  addNewCustomerBtn: string;
  totalUdhaarToCollectTitle: string;
  customersPendingSuffix: string;
  collectedTodayTitle: string;
  collectedTodaySub: string;
  khataSearchPlaceholder: string;
  filterAllPrefix: string;
  filterDueLabel: string;
  filterClearLabel: string;
  noCustomerFoundTitle: string;
  noCustomerFoundSub: string;
  sameNameBadge: string;
  dueBadge: string;
  clearBadge: string;
  editDetailsBtn: string;
  deleteCustomerBtn: string;
  shareWhatsAppBtn: string;
  totalPendingBalanceTitle: string;
  udhaarGivenBtn: string;
  paymentReceivedBtn: string;
  txHistoryTitle: string;
  noTransactionsText: string;
  txUdhaarGivenLabel: string;
  txPaymentReceivedLabel: string;
  addCustomerModalTitle: string;
  addCustomerModalSub: string;
  customerNamePlaceholder: string;
  localityPlaceholder: string;
  phonePlaceholder: string;
  openingBalancePlaceholder: string;
  saveCustomerBtn: string;
  editCustomerModalTitle: string;
  editCustomerModalSub: string;
  deleteConfirmTitle: string;
  deleteConfirmBodyPrefix: string;
  deleteConfirmBodySuffix: string;
  yesDeleteBtn: string;
  recordUdhaarTitle: string;
  recordPaymentTitle: string;
  amountPlaceholder: string;
  notePlaceholder: string;
  changeAmountBtn: string;
  verifyContinueBtn: string;
  saveChangesBtn: string;
  savingText: string;
  deletingText: string;
  paymentReminderTab: string;
  balanceSummaryTab: string;
  copyTextBtn: string;
  sendSmsPreviewBtn: string;

  // Inventory Module
  stockTitle: string;
  productsCountLabel: string;
  totalStockValueLabel: string;
  addNewProductBtn: string;
  lowStockAlertBannerSuffix: string;
  showAllItemsLink: string;
  filterLowStockLink: string;
  stockSearchPlaceholder: string;
  allItemsTabPrefix: string;
  lowStockTabPrefix: string;
  stockOkBadge: string;
  updateStockLimitLink: string;
  newQuantityLabel: string;
  minAlertLimitLabel: string;
  verifyUpdateBtn: string;
  saveProductBtn: string;
  backBtn: string;

  // Sales Dashboard Module
  salesTitle: string;
  salesSubtitle: string;
  addNewSaleBtn: string;
  cashSaleLabel: string;
  upiSaleLabel: string;
  billsTodayLabel: string;
  sevenDayTotalLabel: string;
  sevenDayTrendTitle: string;
  dukaanInsightsTitle: string;
  recentSalesTitle: string;
  verifySaleBtn: string;
  confirmSaleTitle: string;

  // Offline Banner
  offlineBannerTitle: string;
  pendingSyncReadySuffix: string;
  offlineWithQueueSub: string;
  offlineNoQueueSub: string;
  onlineReadyToSyncSub: string;
  goOnlineBtn: string;
  syncingText: string;
  retrySyncNowBtn: string;

  // Simulated Call Modal
  callHeaderSubtitle: string;
  callHeaderTitle: string;
  callConnectedPrefix: string;
  callListeningText: string;
  callTestPrompt: string;
  callMuteBtn: string;
  callUnmuteBtn: string;
  callSpeakBtn: string;
  callListeningBtn: string;
  callSpeakerBtn: string;
  callEndBtn: string;
}

const HINDI_TRANSLATIONS: UiTranslations = {
  navHome: 'होम',
  navKhata: 'खाता (उधार)',
  navStock: 'स्टॉक',
  navSales: 'बिक्री (सेल)',
  callAssistantBtn: 'कॉल असिस्टेंट',
  registeredDukaanLabel: 'पंजीकृत दुकान:',
  shopTagline: 'आपकी दुकान, आपकी भाषा, आपका AI बिज़नेस पार्टनर',
  regionalLangLabel: 'अन्य क्षेत्रीय भाषा:',
  onlineSyncBtn: 'ऑनलाइन सिंक',
  offlineModeBtn: 'ऑफलाइन मोड',
  loadingDbText: 'दुकानमित्र डेटाबेस लोड हो रहा है...',

  heroTitle: 'नमस्ते! आज दुकान के लिए क्या करना है?',
  heroSubtitle: 'उधार लिखना, आज की बिक्री या स्टॉक चेक करना — बस बोल कर बताएं',
  speakToDukaanMitraBtn: 'दुकानमित्र से बोलें',
  openVoiceSheetLink: 'वॉइस चैट और टाइप इनपुट खोलें',
  livePulseHeading: 'आज का हिसाब (लाइव)',
  todaySaleCardTitle: 'आज की बिक्री',
  billsCountSuffix: 'बिल',
  totalUdhaarCardTitle: 'कुल उधार बाकी',
  pendingCollectionSub: 'बाकी वसूली',
  lowStockCardTitle: 'कम स्टॉक',
  itemsCountSuffix: 'सामान',
  orderNowSub: 'ऑर्डर दें',
  allGoodSub: 'सब ठीक है',

  demosHeading: 'बोल कर देखें (इंटरैक्टिव वॉइस डेमो)',
  demosSubtitle: 'टैप करके सीधा डेमो चलाएं या माइक बटन दबाकर अपनी आवाज़ में बोलें',
  demo1Title: '1. उधार जोड़ें + समान नाम वाले ग्राहक की पहचान',
  demo1Sub: '"राहुल शर्मा को 500 रुपये का उधार दिया।"',
  demo2Title: '2. आज की कुल बिक्री देखें (लाइव डेटाबेस)',
  demo2Sub: '"आज कितनी सेल हुई?"',
  demo3Title: '3. मैगी स्टॉक और कम-स्टॉक चेतावनी देखें',
  demo3Sub: '"दुकान में कितना मैगी स्टॉक बचा है?"',
  demo4Title: '4. गलत राशि सुधारने का डेमो',
  demo4Sub: '"मीना देवी को 5000 रुपये का उधार दिया।" (फिर ₹500 करें)',
  demo5Title: '5. ग्राहक की पेमेंट जमा करें',
  demo5Sub: '"प्रिया वर्मा ने 300 रुपये जमा किए।"',
  demo6Title: '6. दुकान के शोर में 2 बार कोशिश → टाइप इनपुट',
  demo6Sub: 'बैकग्राउंड शोर हैंडलिंग + ऑटोमैटिक टेक्स्ट इनपुट',
  demo7Title: '7. फोन कॉल मोड (दुकानमित्र कॉल)',
  demo7Sub: 'फोन कॉल पर बोलकर खाता और बिक्री संभालें',

  assistantHeaderTitle: 'दुकानमित्र असिस्टेंट',
  assistantOnlineSub: 'हिंदी · हिंग्लिश · क्षेत्रीय भाषा वॉइस तैयार',
  assistantOfflineSub: 'ऑफलाइन मोड · सुरक्षित कतार चालू',
  stageUnderstand: 'समझें',
  stageValidate: 'जांचें',
  stageConfirm: 'पुष्टि करें',
  stageSave: 'सेव करें',
  stageVerify: 'सत्यापित',
  richTodayTotalSale: 'आज की कुल बिक्री',
  openSalesDashboardLink: 'सेल्स डैशबोर्ड खोलें →',
  lowStockBadge: 'कम स्टॉक',
  availableSuffix: 'उपलब्ध',
  minAlertLabel: 'न्यूनतम सीमा',
  rateLabel: 'रेट',
  openStockRegisterLink: 'स्टॉक रजिस्टर देखें →',
  totalPendingLabel: 'कुल बाकी',
  khataSyncedLabel: 'खाता सिंक हो गया',
  openKhataLedgerLink: 'खाता बही देखें →',
  disambiguateTitle: 'सही ग्राहक चुनें (एक जैसे नाम)',
  disambiguateSub: 'मोहल्ला या मोबाइल नंबर देखकर सही ग्राहक चुनें या बोलें:',
  cancelActionBtn: 'रद्द करें',
  confirmBeforeSaveTitle: 'सेव करने से पहले पुष्टि करें',
  udhaarAddPrefix: 'उधार जोड़ें: ',
  paymentReceivedPrefix: 'पेमेंट जमा: ',
  currentPendingLabel: 'अभी बाकी',
  afterSaveLabel: 'सेव के बाद',
  todaySaleConfirmPrefix: 'आज की बिक्री',
  correctAmountPlaceholder: 'सही राशि डालें',
  updateBtn: 'अपडेट करें',
  noCancelBtn: 'नहीं (रद्द करें)',
  yesSaveBtn: 'हाँ, सेव करें',
  cancelEditBtn: 'बदलाव रद्द करें',
  wrongAmountEditLink: 'गलत राशि? यहाँ बदलें',
  listeningBannerText: 'सुन रहा हूँ... कृपया साफ बोलें',
  chipConfirmSave: 'हाँ, सेव कर दो',
  chipChangeAmount: 'नहीं, 450 रुपये है',
  chipCancel: 'रद्द करो',
  chipAskSale: 'आज कितनी सेल हुई?',
  chipAskMaggi: 'मैगी स्टॉक?',
  chipTestNoise: 'शोर टेस्ट (Noise)',
  manualInputPlaceholder: 'यहाँ टाइप करें (हिंदी / हिंग्लिश / अंग्रेज़ी)...',
  typeBtn: 'टाइप करें',
  hideTypeBtn: 'टाइप छुपाएं',
  speakActionBtn: 'बोलें (माइक)',
  stopListeningBtn: 'सुनना बंद करें',

  khataTitle: 'स्मार्ट डिजिटल खाता',
  khataSubtitleSuffix: 'ग्राहक · डुप्लीकेट-सुरक्षित खाता बही',
  addNewCustomerBtn: 'नया ग्राहक जोड़ें',
  totalUdhaarToCollectTitle: 'कुल उधार बाकी (वसूली)',
  customersPendingSuffix: 'ग्राहकों पर बाकी है',
  collectedTodayTitle: 'आज जमा हुआ (वसूली)',
  collectedTodaySub: 'नकद / UPI खाता पेमेंट',
  khataSearchPlaceholder: 'नाम, मोहल्ला या फोन नंबर से खोजें...',
  filterAllPrefix: 'सभी',
  filterDueLabel: 'बाकी वाले',
  filterClearLabel: 'क्लियर (₹0)',
  noCustomerFoundTitle: 'कोई ग्राहक नहीं मिला',
  noCustomerFoundSub: 'खोज बदलें या नया ग्राहक जोड़ें।',
  sameNameBadge: 'समान नाम',
  dueBadge: 'बाकी',
  clearBadge: 'क्लियर',
  editDetailsBtn: 'जानकारी बदलें',
  deleteCustomerBtn: 'ग्राहक हटाएं',
  shareWhatsAppBtn: 'WhatsApp पर भेजें',
  totalPendingBalanceTitle: 'कुल बाकी उधार',
  udhaarGivenBtn: 'उधार दिया (+₹)',
  paymentReceivedBtn: 'पेमेंट जमा (-₹)',
  txHistoryTitle: 'लेन-देन का हिसाब',
  noTransactionsText: 'अभी कोई लेन-देन नहीं है।',
  txUdhaarGivenLabel: 'उधार दिया',
  txPaymentReceivedLabel: 'पेमेंट जमा',
  addCustomerModalTitle: 'नया ग्राहक जोड़ें',
  addCustomerModalSub: 'डुप्लीकेट रिकॉर्ड से बचने के लिए मोहल्ला और 10-अंकों का मोबाइल नंबर ज़रूरी है।',
  customerNamePlaceholder: 'ग्राहक का नाम * (जैसे: दीपक शर्मा)',
  localityPlaceholder: 'मोहल्ला / पता * (जैसे: गांधी रोड)',
  phonePlaceholder: '10-अंकों का मोबाइल नंबर *',
  openingBalancePlaceholder: 'पुराना बाकी उधार (वैकल्पिक ₹)',
  saveCustomerBtn: 'ग्राहक सेव करें',
  editCustomerModalTitle: 'ग्राहक की जानकारी बदलें',
  editCustomerModalSub: 'नाम, पता / मोहल्ला या फोन नंबर अपडेट करें',
  deleteConfirmTitle: 'ग्राहक खाता डिलीट करें?',
  deleteConfirmBodyPrefix: 'क्या आप सच में',
  deleteConfirmBodySuffix: 'का नाम और खाता रिकॉर्ड हटाना चाहते हैं?',
  yesDeleteBtn: 'हाँ, डिलीट करें',
  recordUdhaarTitle: 'उधार लिखना',
  recordPaymentTitle: 'पेमेंट जमा करना',
  amountPlaceholder: 'राशि (₹) *',
  notePlaceholder: 'विवरण (जैसे: आटा, तेल, नकद जमा)',
  changeAmountBtn: 'राशि बदलें',
  verifyContinueBtn: 'जांचें और आगे बढ़ें',
  saveChangesBtn: 'बदलाव सेव करें',
  savingText: 'सेव हो रहा है...',
  deletingText: 'डिलीट हो रहा है...',
  paymentReminderTab: 'पेमेंट रिमाइंडर',
  balanceSummaryTab: 'हिसाब सारांश',
  copyTextBtn: 'मैसेज कॉपी करें',
  sendSmsPreviewBtn: 'SMS प्रीव्यू भेजें',

  stockTitle: 'दुकान स्टॉक रजिस्टर',
  productsCountLabel: 'सामान',
  totalStockValueLabel: 'कुल स्टॉक मूल्य',
  addNewProductBtn: 'नया सामान जोड़ें',
  lowStockAlertBannerSuffix: 'सामान कम स्टॉक में हैं (कम स्टॉक चेतावनी)',
  showAllItemsLink: 'सभी देखें',
  filterLowStockLink: 'फिल्टर करें',
  stockSearchPlaceholder: 'मैगी, आटा, तेल, नमक खोजें...',
  allItemsTabPrefix: 'सभी सामान',
  lowStockTabPrefix: 'कम स्टॉक',
  stockOkBadge: 'स्टॉक ठीक है',
  updateStockLimitLink: 'स्टॉक / सीमा बदलें',
  newQuantityLabel: 'नयी मात्रा',
  minAlertLimitLabel: 'न्यूनतम कम-स्टॉक अलर्ट सीमा',
  verifyUpdateBtn: 'अपडेट जांचें',
  saveProductBtn: 'सामान सेव करें',
  backBtn: 'वापस',

  salesTitle: 'बिक्री (सेल्स) डैशबोर्ड',
  salesSubtitle: 'आज और पिछले 7 दिनों का लाइव किराना व्यापार हिसाब',
  addNewSaleBtn: 'नयी बिक्री जोड़ें',
  cashSaleLabel: 'नकद बिक्री (Cash)',
  upiSaleLabel: 'UPI / QR बिक्री',
  billsTodayLabel: 'आज के बिल',
  sevenDayTotalLabel: '7-दिन कुल',
  sevenDayTrendTitle: '7-दिनों की बिक्री का ग्राफ',
  dukaanInsightsTitle: 'दुकान सुझाव (इनसाइट्स)',
  recentSalesTitle: 'हाल की बिक्री',
  verifySaleBtn: 'बिक्री जांचें',
  confirmSaleTitle: 'बिक्री सेव करने की पुष्टि करें',

  offlineBannerTitle: 'इंटरनेट बंद है (ऑफलाइन मोड चालू)',
  pendingSyncReadySuffix: 'पेंडिंग एंट्री सिंक के लिए तैयार',
  offlineWithQueueSub: 'पुष्टि की गई एंट्री सुरक्षित कतार में हैं। ऑनलाइन आते ही बिना डुप्लीकेट के सेव होंगी।',
  offlineNoQueueSub: 'आप अभी भी काम जारी रख सकते हैं — एंट्री सुरक्षित कतार में सेव होंगी।',
  onlineReadyToSyncSub: 'नेटवर्क वापस आ गया है। सिंक करके डेटाबेस अपडेट करें।',
  goOnlineBtn: 'ऑनलाइन मोड चालू करें',
  syncingText: 'सिंक हो रहा है...',
  retrySyncNowBtn: 'अभी सिंक करें',

  callHeaderSubtitle: 'दुकानमित्र वॉइस कॉल · टोल-फ्री पार्टनर',
  callHeaderTitle: 'दुकानमित्र AI पार्टनर',
  callConnectedPrefix: 'कॉल चालू',
  callListeningText: 'सुन रहा हूँ... बोल कर बताएं',
  callTestPrompt: 'कॉल पर बोल कर या टैप करके टेस्ट करें:',
  callMuteBtn: 'म्यूट',
  callUnmuteBtn: 'अनम्यूट',
  callSpeakBtn: 'बोलें',
  callListeningBtn: 'सुन रहा है',
  callSpeakerBtn: 'स्पीकर',
  callEndBtn: 'कॉल काटें',
};

const ENGLISH_TRANSLATIONS: UiTranslations = {
  navHome: 'Home',
  navKhata: 'Khata Book',
  navStock: 'Inventory',
  navSales: 'Sales',
  callAssistantBtn: 'Call Assistant',
  registeredDukaanLabel: 'Registered Shop:',
  shopTagline: 'Your Shop, Your Language, Your AI Business Partner',
  regionalLangLabel: 'Regional Language:',
  onlineSyncBtn: 'Online Sync',
  offlineModeBtn: 'Offline Mode',
  loadingDbText: 'Loading DukaanMitra database...',

  heroTitle: 'Namaste! How can I help your shop today?',
  heroSubtitle: 'Record credit (udhaar), check daily sales or stock — just speak naturally',
  speakToDukaanMitraBtn: 'Speak to DukaanMitra',
  openVoiceSheetLink: 'Open Voice Conversation & Type Input',
  livePulseHeading: "Today's Business Summary (Live)",
  todaySaleCardTitle: "Today's Sales",
  billsCountSuffix: 'bills',
  totalUdhaarCardTitle: 'Total Credit Due',
  pendingCollectionSub: 'To collect',
  lowStockCardTitle: 'Low Stock',
  itemsCountSuffix: 'items',
  orderNowSub: 'Reorder now',
  allGoodSub: 'All stocked',

  demosHeading: 'Try Speaking (Interactive Voice Demos)',
  demosSubtitle: 'Tap any scenario to run a live demo or press the Mic button to speak yourself',
  demo1Title: '1. Add Credit (Udhaar) + Duplicate Customer Check',
  demo1Sub: '"Gave 500 rupees credit to Rahul Sharma."',
  demo2Title: "2. Check Today's Total Sales (Live DB)",
  demo2Sub: '"How much were today\'s sales?"',
  demo3Title: '3. Check Maggi Stock & Low-Stock Warning',
  demo3Sub: '"How much Maggi stock is left in the shop?"',
  demo4Title: '4. Incorrect Amount Correction Flow',
  demo4Sub: '"Gave 5000 rupees credit to Meena Devi." (then correct to ₹500)',
  demo5Title: '5. Record Customer Payment',
  demo5Sub: '"Priya Verma paid 300 rupees."',
  demo6Title: '6. Noisy Shop Audio (2 Retries → Manual Text Input)',
  demo6Sub: 'Background noise handling + automatic text input fallback',
  demo7Title: '7. Simulated Phone Call (DukaanMitra Call)',
  demo7Sub: 'Voice call experience synced directly with Khata & Sales',

  assistantHeaderTitle: 'DukaanMitra Assistant',
  assistantOnlineSub: 'English · Hindi · Regional Voice Ready',
  assistantOfflineSub: 'Offline Mode · Safe Queue Active',
  stageUnderstand: 'Understand',
  stageValidate: 'Validate',
  stageConfirm: 'Confirm',
  stageSave: 'Save',
  stageVerify: 'Verify',
  richTodayTotalSale: "Today's Total Sales",
  openSalesDashboardLink: 'Open Sales Dashboard →',
  lowStockBadge: 'Low Stock',
  availableSuffix: 'available',
  minAlertLabel: 'Min Alert',
  rateLabel: 'Price',
  openStockRegisterLink: 'View Inventory Register →',
  totalPendingLabel: 'Total Due',
  khataSyncedLabel: 'Ledger Synced',
  openKhataLedgerLink: 'View Customer Ledger →',
  disambiguateTitle: 'Select Correct Customer (Duplicate Name)',
  disambiguateSub: 'Tap or speak the locality or phone number to pick the right customer:',
  cancelActionBtn: 'Cancel',
  confirmBeforeSaveTitle: 'Confirm Before Saving',
  udhaarAddPrefix: 'Add Credit: ',
  paymentReceivedPrefix: 'Payment Received: ',
  currentPendingLabel: 'Current Balance',
  afterSaveLabel: 'After Save',
  todaySaleConfirmPrefix: "Today's Sale",
  correctAmountPlaceholder: 'Enter correct amount',
  updateBtn: 'Update',
  noCancelBtn: 'No (Cancel)',
  yesSaveBtn: 'Yes, Save Now',
  cancelEditBtn: 'Cancel Edit',
  wrongAmountEditLink: 'Wrong Amount? Change Here',
  listeningBannerText: 'Listening... Please speak clearly',
  chipConfirmSave: 'Yes, save it',
  chipChangeAmount: 'No, amount is 450 rupees',
  chipCancel: 'Cancel it',
  chipAskSale: 'Aaj kitni sale hui?',
  chipAskMaggi: 'Maggi stock?',
  chipTestNoise: 'Test Noise',
  manualInputPlaceholder: 'Type here in English, Hindi, or Hinglish...',
  typeBtn: 'Type',
  hideTypeBtn: 'Hide Type',
  speakActionBtn: 'Speak Now',
  stopListeningBtn: 'Stop Listening',

  khataTitle: 'Smart Digital Khata',
  khataSubtitleSuffix: 'Customers · Duplicate-Safe Account Ledger',
  addNewCustomerBtn: 'Add New Customer',
  totalUdhaarToCollectTitle: 'Total Credit Due (To Collect)',
  customersPendingSuffix: 'customers have pending dues',
  collectedTodayTitle: 'Collected Today (Payments)',
  collectedTodaySub: 'Cash / UPI customer payments',
  khataSearchPlaceholder: 'Search by name, locality, or phone number...',
  filterAllPrefix: 'All',
  filterDueLabel: 'With Due',
  filterClearLabel: 'Settled (₹0)',
  noCustomerFoundTitle: 'No customers found',
  noCustomerFoundSub: 'Try changing your search query or add a new customer.',
  sameNameBadge: 'Same Name',
  dueBadge: 'Due',
  clearBadge: 'Clear',
  editDetailsBtn: 'Edit Details',
  deleteCustomerBtn: 'Delete Customer',
  shareWhatsAppBtn: 'Share via WhatsApp',
  totalPendingBalanceTitle: 'Total Outstanding Balance',
  udhaarGivenBtn: 'Give Credit (+₹)',
  paymentReceivedBtn: 'Receive Payment (-₹)',
  txHistoryTitle: 'Transaction History',
  noTransactionsText: 'No transactions recorded yet.',
  txUdhaarGivenLabel: 'Credit Given',
  txPaymentReceivedLabel: 'Payment Received',
  addCustomerModalTitle: 'Add New Customer',
  addCustomerModalSub: 'Locality and a unique 10-digit mobile number are required to prevent duplicates.',
  customerNamePlaceholder: 'Customer Name * (e.g. Deepak Sharma)',
  localityPlaceholder: 'Locality / Address * (e.g. Gandhi Road)',
  phonePlaceholder: '10-Digit Mobile Number *',
  openingBalancePlaceholder: 'Opening Due Balance (Optional ₹)',
  saveCustomerBtn: 'Save Customer',
  editCustomerModalTitle: 'Edit Customer Details',
  editCustomerModalSub: 'Update customer name, address / locality, or phone number',
  deleteConfirmTitle: 'Delete Customer Account?',
  deleteConfirmBodyPrefix: 'Are you sure you want to delete the account and records for',
  deleteConfirmBodySuffix: 'from the ledger?',
  yesDeleteBtn: 'Yes, Delete',
  recordUdhaarTitle: 'Add Credit (Udhaar)',
  recordPaymentTitle: 'Record Payment',
  amountPlaceholder: 'Amount (₹) *',
  notePlaceholder: 'Note (e.g. Rice, Oil, Cash payment)',
  changeAmountBtn: 'Edit Amount',
  verifyContinueBtn: 'Verify & Continue',
  saveChangesBtn: 'Save Changes',
  savingText: 'Saving...',
  deletingText: 'Deleting...',
  paymentReminderTab: 'Payment Reminder',
  balanceSummaryTab: 'Balance Summary',
  copyTextBtn: 'Copy Text',
  sendSmsPreviewBtn: 'Send SMS Preview',

  stockTitle: 'Shop Inventory Register',
  productsCountLabel: 'Products',
  totalStockValueLabel: 'Total Stock Value',
  addNewProductBtn: 'Add New Product',
  lowStockAlertBannerSuffix: 'Items Are Running Low (Low Stock Alert)',
  showAllItemsLink: 'View All',
  filterLowStockLink: 'Filter Low Stock',
  stockSearchPlaceholder: 'Search Maggi, Atta, Oil, Salt...',
  allItemsTabPrefix: 'All Items',
  lowStockTabPrefix: 'Low Stock',
  stockOkBadge: 'Stock OK',
  updateStockLimitLink: 'Update Stock / Limit',
  newQuantityLabel: 'New Quantity',
  minAlertLimitLabel: 'Minimum Low-Stock Alert Limit',
  verifyUpdateBtn: 'Verify Update',
  saveProductBtn: 'Save Product',
  backBtn: 'Back',

  salesTitle: 'Sales Dashboard',
  salesSubtitle: 'Live kirana sales performance for today and the past 7 days',
  addNewSaleBtn: 'Add New Sale',
  cashSaleLabel: 'Cash Sales',
  upiSaleLabel: 'UPI / QR Sales',
  billsTodayLabel: 'bills today',
  sevenDayTotalLabel: '7-Day Total',
  sevenDayTrendTitle: '7-Day Sales Trend',
  dukaanInsightsTitle: 'Shop Insights',
  recentSalesTitle: 'Recent Sales',
  verifySaleBtn: 'Verify Sale',
  confirmSaleTitle: 'Confirm Sale Before Saving',

  offlineBannerTitle: 'No Internet Connection (Offline Mode Active)',
  pendingSyncReadySuffix: 'Pending Entries Ready to Sync',
  offlineWithQueueSub: 'Confirmed entries are safely queued and will sync without duplicates once online.',
  offlineNoQueueSub: 'You can continue working — confirmed entries will be saved in the safe offline queue.',
  onlineReadyToSyncSub: 'Connection restored. Sync now to update the shared database.',
  goOnlineBtn: 'Switch to Online Mode',
  syncingText: 'Syncing...',
  retrySyncNowBtn: 'Retry & Sync Now',

  callHeaderSubtitle: 'DukaanMitra Voice Call · Toll-Free Partner',
  callHeaderTitle: 'DukaanMitra AI Partner',
  callConnectedPrefix: 'Connected',
  callListeningText: 'Listening... Speak your command',
  callTestPrompt: 'Speak on the call or tap a quick phrase to test:',
  callMuteBtn: 'Mute',
  callUnmuteBtn: 'Unmute',
  callSpeakBtn: 'Speak',
  callListeningBtn: 'Listening',
  callSpeakerBtn: 'Speaker',
  callEndBtn: 'End Call',
};

const HINGLISH_TRANSLATIONS: UiTranslations = {
  navHome: 'Home',
  navKhata: 'Khata',
  navStock: 'Stock',
  navSales: 'Sales',
  callAssistantBtn: 'Call Assistant',
  registeredDukaanLabel: 'Registered Dukaan:',
  shopTagline: 'Your Shop, Your Language, Your AI Business Partner',
  regionalLangLabel: 'Regional Bhasha:',
  onlineSyncBtn: 'Online Sync',
  offlineModeBtn: 'Offline Mode',
  loadingDbText: 'DukaanMitra database load ho raha hai...',

  heroTitle: 'Namaste! Aaj dukaan ke liye kya karna hai?',
  heroSubtitle: 'Udhaar likhna, aaj ki sale ya stock check karna — bas bol kar batayein',
  speakToDukaanMitraBtn: 'Speak to DukaanMitra',
  openVoiceSheetLink: 'Open Voice Conversation & Type Input',
  livePulseHeading: 'Aaj Ka Hisaab (Live)',
  todaySaleCardTitle: 'Aaj ki Sale',
  billsCountSuffix: 'bills',
  totalUdhaarCardTitle: 'Total Udhaar',
  pendingCollectionSub: 'Baaki vasooli',
  lowStockCardTitle: 'Kam Stock',
  itemsCountSuffix: 'items',
  orderNowSub: 'Order dein',
  allGoodSub: 'Sab theek',

  demosHeading: 'Bol kar dekhein (Interactive Voice Demos)',
  demosSubtitle: 'Tap karke seedha demo chalayein ya Mic button se khud apni awaaz mein bolein',
  demo1Title: '1. Add Udhaar + Duplicate Customer Check',
  demo1Sub: '"Rahul Sharma ko 500 rupaye ka udhaar diya."',
  demo2Title: '2. Check Today’s Sales (Live DB)',
  demo2Sub: '"Aaj kitni sale hui?"',
  demo3Title: '3. Check Maggi Stock & Low-Stock Warning',
  demo3Sub: '"Dukaan mein kitna Maggi stock bacha hai?"',
  demo4Title: '4. Incorrect Amount Correction Flow',
  demo4Sub: '"Meena Devi ko 5000 rupaye ka udhaar diya." (then correct to ₹500)',
  demo5Title: '5. Record Payment (Hinglish Jama)',
  demo5Sub: '"Priya Verma ne 300 rupaye jama kiye."',
  demo6Title: '6. Noisy Audio Scenario (2 Retries → Text Input)',
  demo6Sub: 'Background shor handling + automatic manual text fallback',
  demo7Title: '7. Simulated Phone Call (DukaanMitra Call)',
  demo7Sub: 'Voice call experience synced directly with Khata & Sales',

  assistantHeaderTitle: 'DukaanMitra Assistant',
  assistantOnlineSub: 'Hindi · Hinglish · English Voice Ready',
  assistantOfflineSub: 'Offline Mode · Safe Queue Active',
  stageUnderstand: 'Understand',
  stageValidate: 'Validate',
  stageConfirm: 'Confirm',
  stageSave: 'Save',
  stageVerify: 'Verify',
  richTodayTotalSale: 'Aaj Ki Total Sale',
  openSalesDashboardLink: 'Sales Dashboard Kholen →',
  lowStockBadge: 'Kam Stock',
  availableSuffix: 'available',
  minAlertLabel: 'Min Alert',
  rateLabel: 'Rate',
  openStockRegisterLink: 'Stock Register Dekhein →',
  totalPendingLabel: 'Total Baaki',
  khataSyncedLabel: 'Khata Synced',
  openKhataLedgerLink: 'Khata Ledger Dekhein →',
  disambiguateTitle: 'Sahi Customer Chunein (Duplicate Naam)',
  disambiguateSub: 'Locality ya mobile number dekh kar sahi customer par tap karein ya bolein:',
  cancelActionBtn: 'Cancel Karein',
  confirmBeforeSaveTitle: 'Save Karne Se Pehle Confirm Karein',
  udhaarAddPrefix: 'Udhaar Add: ',
  paymentReceivedPrefix: 'Payment Jama: ',
  currentPendingLabel: 'Abhi baaki',
  afterSaveLabel: 'Save ke baad',
  todaySaleConfirmPrefix: 'Aaj Ki Sale',
  correctAmountPlaceholder: 'Sahi amount daalein',
  updateBtn: 'Update',
  noCancelBtn: 'Nahi (Cancel)',
  yesSaveBtn: 'Haan, Save Karein',
  cancelEditBtn: 'Cancel Edit',
  wrongAmountEditLink: 'Galat Amount? Yahan Badlein',
  listeningBannerText: 'Sun raha hoon... Kripya saaf bolein',
  chipConfirmSave: 'Haan, save kar do',
  chipChangeAmount: 'Nahi, 450 rupaye hai',
  chipCancel: 'Cancel karo',
  chipAskSale: 'Aaj kitni sale hui?',
  chipAskMaggi: 'Maggi stock?',
  chipTestNoise: 'Test Shor (Noise)',
  manualInputPlaceholder: 'Yahan type karein (Hindi / Hinglish / English)...',
  typeBtn: 'Type',
  hideTypeBtn: 'Hide Type',
  speakActionBtn: 'Bolein (Speak)',
  stopListeningBtn: 'Stop Listening',

  khataTitle: 'Smart Digital Khata',
  khataSubtitleSuffix: 'Customers · Duplicate-Safe Account Ledger',
  addNewCustomerBtn: 'Naya Grahak Jodein',
  totalUdhaarToCollectTitle: 'Kul Udhaar Baaki (To Collect)',
  customersPendingSuffix: 'customers par baaki hai',
  collectedTodayTitle: 'Aaj Jama Hua (Collected Today)',
  collectedTodaySub: 'Cash / UPI khata payments',
  khataSearchPlaceholder: 'Naam, mohalla ya phone number se khojein...',
  filterAllPrefix: 'Sabhi',
  filterDueLabel: 'Baaki Wale',
  filterClearLabel: 'Clear (₹0)',
  noCustomerFoundTitle: 'Koi customer nahi mila',
  noCustomerFoundSub: 'Search badlein ya naya customer add karein.',
  sameNameBadge: 'Same Name',
  dueBadge: 'Baaki',
  clearBadge: 'Clear',
  editDetailsBtn: 'Edit Details',
  deleteCustomerBtn: 'Delete Customer',
  shareWhatsAppBtn: 'Share via WhatsApp',
  totalPendingBalanceTitle: 'Kul Baaki Udhaar',
  udhaarGivenBtn: 'Udhaar Diya (+₹)',
  paymentReceivedBtn: 'Payment Jama (-₹)',
  txHistoryTitle: 'Len-Den History',
  noTransactionsText: 'Abhi koi transaction nahi hai.',
  txUdhaarGivenLabel: 'Udhaar Diya',
  txPaymentReceivedLabel: 'Payment Jama',
  addCustomerModalTitle: 'Naya Customer Jodein',
  addCustomerModalSub:
    'Duplicate records se bachne ke liye Mohalla/Locality aur unique 10-digit phone number zaroori hai.',
  customerNamePlaceholder: 'Customer Ka Naam * (e.g. Deepak Sharma)',
  localityPlaceholder: 'Mohalla / Locality * (e.g. Gandhi Road)',
  phonePlaceholder: '10-Digit Mobile Number *',
  openingBalancePlaceholder: 'Purana Baaki (Optional ₹)',
  saveCustomerBtn: 'Save Customer',
  editCustomerModalTitle: 'Edit Customer Details',
  editCustomerModalSub: 'Naam, Address / Mohalla ya Phone Number badlein',
  deleteConfirmTitle: 'Customer Khata Delete Karein?',
  deleteConfirmBodyPrefix: 'Kya aap sach mein',
  deleteConfirmBodySuffix: 'ka naam aur khata record delete karna chahte hain?',
  yesDeleteBtn: 'Haan, Delete Karein',
  recordUdhaarTitle: 'Udhaar Likhna',
  recordPaymentTitle: 'Payment Jama Karna',
  amountPlaceholder: 'Amount (₹) *',
  notePlaceholder: 'Note (e.g. Atta, Oil, Cash Jama)',
  changeAmountBtn: 'Amount Badlein',
  verifyContinueBtn: 'Verify & Continue',
  saveChangesBtn: 'Save Changes',
  savingText: 'Saving...',
  deletingText: 'Deleting...',
  paymentReminderTab: 'Payment Reminder',
  balanceSummaryTab: 'Balance Summary',
  copyTextBtn: 'Copy Text',
  sendSmsPreviewBtn: 'Send SMS Preview',

  stockTitle: 'Dukaan Stock Register',
  productsCountLabel: 'Products',
  totalStockValueLabel: 'Kul Stock Value',
  addNewProductBtn: 'Naya Product Add Karein',
  lowStockAlertBannerSuffix: 'Items Kam Stock Mein Hain (Low Stock Alert)',
  showAllItemsLink: 'Sabhi Dekhein',
  filterLowStockLink: 'Filter Karein',
  stockSearchPlaceholder: 'Maggi, Atta, Oil, Salt khojein...',
  allItemsTabPrefix: 'Sabhi Items',
  lowStockTabPrefix: 'Kam Stock',
  stockOkBadge: 'Stock OK',
  updateStockLimitLink: 'Update Stock / Limit',
  newQuantityLabel: 'Nayi Quantity',
  minAlertLimitLabel: 'Minimum Low-Stock Alert Limit',
  verifyUpdateBtn: 'Verify Update',
  saveProductBtn: 'Save Product',
  backBtn: 'Back',

  salesTitle: 'Sales Dashboard',
  salesSubtitle: 'Aaj aur pichle 7 din ka live kirana business hisaab',
  addNewSaleBtn: 'Nayi Sale Add Karein',
  cashSaleLabel: 'Cash Sale',
  upiSaleLabel: 'UPI / QR Sale',
  billsTodayLabel: 'bills today',
  sevenDayTotalLabel: '7-Day Total',
  sevenDayTrendTitle: '7-Day Sales Trend',
  dukaanInsightsTitle: 'Dukaan Insights',
  recentSalesTitle: 'Recent Sales',
  verifySaleBtn: 'Verify Sale',
  confirmSaleTitle: 'Sale Save Confirm Karein',

  offlineBannerTitle: 'Internet Band Hai (Offline Mode Active)',
  pendingSyncReadySuffix: 'Pending Entries Sync Ke Liye Taiyaar',
  offlineWithQueueSub:
    'Confirmed entries safely queue mein hain. Online aate hi bina duplicate ke save hongi.',
  offlineNoQueueSub:
    'Aap abhi bhi kaam jari rakh sakte hain — confirmed entries safe queue mein save hongi.',
  onlineReadyToSyncSub: 'Network wapas aa gaya hai. Safe sync karke shared database update karein.',
  goOnlineBtn: 'Online Mode Karein',
  syncingText: 'Syncing...',
  retrySyncNowBtn: 'Retry & Sync Now',

  callHeaderSubtitle: 'DukaanMitra Voice Call · Toll-Free Partner',
  callHeaderTitle: 'DukaanMitra AI Partner',
  callConnectedPrefix: 'Connected',
  callListeningText: 'Sun raha hoon... Bol kar batayein',
  callTestPrompt: 'Call par bol kar ya tap karke test karein:',
  callMuteBtn: 'Mute',
  callUnmuteBtn: 'Unmute',
  callSpeakBtn: 'Speak',
  callListeningBtn: 'Listening',
  callSpeakerBtn: 'Speaker',
  callEndBtn: 'End Call',
};

const MARATHI_TRANSLATIONS: UiTranslations = {
  ...HINDI_TRANSLATIONS,
  navHome: 'मुख्यपृष्ठ',
  navKhata: 'उधारी खाते',
  navStock: 'माल / स्टॉक',
  navSales: 'विक्री (सेल)',
  callAssistantBtn: 'कॉल असिस्टंट',
  registeredDukaanLabel: 'नोंदणीकृत दुकान:',
  shopTagline: 'तुमचे दुकान, तुमची भाषा, तुमचा AI व्यवसाय भागीदार',
  regionalLangLabel: 'प्रादेशिक भाषा:',
  onlineSyncBtn: 'ऑनलाइन सिंक',
  offlineModeBtn: 'ऑफलाइन मोड',
  loadingDbText: 'दुकानमित्र डेटाबेस लोड होत आहे...',

  heroTitle: 'नमस्कार! आज दुकानासाठी काय करायचे आहे?',
  heroSubtitle: 'उधारी लिहा, आजची विक्री किंवा स्टॉक तपासा — फक्त बोलून सांगा',
  speakToDukaanMitraBtn: 'दुकानमित्रशी बोला',
  openVoiceSheetLink: 'व्हॉइस चॅट आणि टाईप इनपुट उघडा',
  livePulseHeading: 'आजचा हिशोब (लाईव्ह)',
  todaySaleCardTitle: 'आजची विक्री',
  billsCountSuffix: 'बिले',
  totalUdhaarCardTitle: 'एकूण उधारी बाकी',
  pendingCollectionSub: 'येणे बाकी',
  lowStockCardTitle: 'कमी स्टॉक',
  itemsCountSuffix: 'वस्तू',
  orderNowSub: 'ऑर्डर द्या',
  allGoodSub: 'सर्व ठीक',

  demosHeading: 'बोलून पहा (इंटरॅक्टिव्ह व्हॉइस डेमो)',
  demosSubtitle: 'टॅप करून डेमो चालवा किंवा माईक बटण दाबून स्वतःच्या आवाजात बोला',
  assistantHeaderTitle: 'दुकानमित्र असिस्टंट (मराठी)',
  assistantOnlineSub: 'मराठी · हिंदी · हिंग्लिश व्हॉइस तयार',
  khataTitle: 'स्मार्ट डिजिटल उधारी खाते',
  addNewCustomerBtn: 'नवीन ग्राहक जोडा',
  totalUdhaarToCollectTitle: 'एकूण येणे बाकी (उधारी)',
  collectedTodayTitle: 'आज जमा झालेली रक्कम',
  khataSearchPlaceholder: 'नाव, परिसर किंवा मोबाईल नंबरने शोधा...',
  filterAllPrefix: 'सर्व',
  filterDueLabel: 'बाकी असलेले',
  filterClearLabel: 'क्लियर (₹0)',
  editDetailsBtn: 'माहिती बदला',
  deleteCustomerBtn: 'ग्राहक हटवा',
  shareWhatsAppBtn: 'WhatsApp वर पाठवा',
  totalPendingBalanceTitle: 'एकूण बाकी उधारी',
  udhaarGivenBtn: 'उधारी दिली (+₹)',
  paymentReceivedBtn: 'पैसे जमा (-₹)',
  txHistoryTitle: 'व्यवहारांचा तपशील',
  stockTitle: 'दुकान स्टॉक रजिस्टर',
  addNewProductBtn: 'नवीन वस्तू जोडा',
  salesTitle: 'विक्री डॅशबोर्ड',
  salesSubtitle: 'आजचा आणि मागील ७ दिवसांचा किराणा व्यवसायाचा हिशोब',
  addNewSaleBtn: 'नवीन विक्री जोडा',
  speakActionBtn: 'बोला (माईक)',
  yesSaveBtn: 'हो, सेव्ह करा',
  noCancelBtn: 'नाही (रद्द करा)',
};

const PUNJABI_TRANSLATIONS: UiTranslations = {
  ...HINDI_TRANSLATIONS,
  navHome: 'ਹੋਮ',
  navKhata: 'ਖਾਤਾ (ਉਧਾਰ)',
  navStock: 'ਸਟਾਕ',
  navSales: 'ਵਿਕਰੀ (ਸੇਲ)',
  callAssistantBtn: 'ਕਾਲ ਅਸਿਸਟੈਂਟ',
  registeredDukaanLabel: 'ਰਜਿਸਟਰਡ ਦੁਕਾਨ:',
  shopTagline: 'ਤੁਹਾਡੀ ਦੁਕਾਨ, ਤੁਹਾਡੀ ਭਾਸ਼ਾ, ਤੁਹਾਡਾ AI ਬਿਜ਼ਨਸ ਪਾਰਟਨਰ',
  regionalLangLabel: 'ਖੇਤਰੀ ਭਾਸ਼ਾ:',
  onlineSyncBtn: 'ਆਨਲਾਈਨ ਸਿੰਕ',
  offlineModeBtn: 'ਆਫਲਾਈਨ ਮੋਡ',
  loadingDbText: 'ਦੁਕਾਨਮਿੱਤਰ ਡੇਟਾਬੇਸ ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...',

  heroTitle: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਅੱਜ ਦੁਕਾਨ ਲਈ ਕੀ ਕਰਨਾ ਹੈ?',
  heroSubtitle: 'ਉਧਾਰ ਲਿਖਣਾ, ਅੱਜ ਦੀ ਸੇਲ ਜਾਂ ਸਟਾਕ ਚੈੱਕ ਕਰਨਾ — ਬਸ ਬੋਲ ਕੇ ਦੱਸੋ',
  speakToDukaanMitraBtn: 'ਦੁਕਾਨਮਿੱਤਰ ਨਾਲ ਬੋਲੋ',
  openVoiceSheetLink: 'ਵੌਇਸ ਚੈਟ ਅਤੇ ਟਾਈਪ ਇਨਪੁਟ ਖੋਲ੍ਹੋ',
  livePulseHeading: 'ਅੱਜ ਦਾ ਹਿਸਾਬ (ਲਾਈਵ)',
  todaySaleCardTitle: 'ਅੱਜ ਦੀ ਵਿਕਰੀ',
  billsCountSuffix: 'ਬਿੱਲ',
  totalUdhaarCardTitle: 'ਕੁੱਲ ਉਧਾਰ ਬਾਕੀ',
  pendingCollectionSub: 'ਬਾਕੀ ਵਸੂਲੀ',
  lowStockCardTitle: 'ਘੱਟ ਸਟਾਕ',
  itemsCountSuffix: 'ਸਾਮਾਨ',
  orderNowSub: 'ਆਰਡਰ ਦਿਓ',
  allGoodSub: 'ਸਭ ਠੀਕ ਹੈ',

  demosHeading: 'ਬੋਲ ਕੇ ਦੇਖੋ (ਵੌਇਸ ਡੈਮੋ)',
  demosSubtitle: 'ਟੈਪ ਕਰਕੇ ਡੈਮੋ ਚਲਾਓ ਜਾਂ ਮਾਈਕ ਬਟਨ ਦਬਾ ਕੇ ਆਪਣੀ ਆਵਾਜ਼ ਵਿੱਚ ਬੋਲੋ',
  assistantHeaderTitle: 'ਦੁਕਾਨਮਿੱਤਰ ਅਸਿਸਟੈਂਟ (ਪੰਜਾਬੀ)',
  assistantOnlineSub: 'ਪੰਜਾਬੀ · ਹਿੰਦੀ · ਹਿੰਗਲਿਸ਼ ਵੌਇਸ ਤਿਆਰ',
  khataTitle: 'ਸਮਾਰਟ ਡਿਜੀਟਲ ਖਾਤਾ',
  addNewCustomerBtn: 'ਨਵਾਂ ਗਾਹਕ ਜੋੜੋ',
  totalUdhaarToCollectTitle: 'ਕੁੱਲ ਉਧਾਰ ਬਾਕੀ (ਵਸੂਲੀ)',
  collectedTodayTitle: 'ਅੱਜ ਜਮ੍ਹਾਂ ਹੋਇਆ',
  khataSearchPlaceholder: 'ਨਾਮ, ਮੁਹੱਲਾ ਜਾਂ ਫ਼ੋਨ ਨੰਬਰ ਨਾਲ ਲੱਭੋ...',
  filterAllPrefix: 'ਸਾਰੇ',
  filterDueLabel: 'ਬਾਕੀ ਵਾਲੇ',
  filterClearLabel: 'ਕਲੀਅਰ (₹0)',
  editDetailsBtn: 'ਵੇਰਵੇ ਬਦਲੋ',
  deleteCustomerBtn: 'ਗਾਹਕ ਹਟਾਓ',
  shareWhatsAppBtn: 'WhatsApp ਤੇ ਭੇਜੋ',
  totalPendingBalanceTitle: 'ਕੁੱਲ ਬਾਕੀ ਉਧਾਰ',
  udhaarGivenBtn: 'ਉਧਾਰ ਦਿੱਤਾ (+₹)',
  paymentReceivedBtn: 'ਪੇਮੈਂਟ ਜਮ੍ਹਾਂ (-₹)',
  txHistoryTitle: 'ਲੈਣ-ਦੇਣ ਦਾ ਹਿਸਾਬ',
  stockTitle: 'ਦੁਕਾਨ ਸਟਾਕ ਰਜਿਸਟਰ',
  addNewProductBtn: 'ਨਵਾਂ ਸਾਮਾਨ ਜੋੜੋ',
  salesTitle: 'ਵਿਕਰੀ (ਸੇਲਜ਼) ਡੈਸ਼ਬੋਰਡ',
  salesSubtitle: 'ਅੱਜ ਅਤੇ ਪਿਛਲੇ 7 ਦਿਨਾਂ ਦਾ ਲਾਈਵ ਕਰਿਆਨਾ ਹਿਸਾਬ',
  addNewSaleBtn: 'ਨਵੀਂ ਸੇਲ ਜੋੜੋ',
  speakActionBtn: 'ਬੋਲੋ (ਮਾਈਕ)',
  yesSaveBtn: 'ਹਾਂ, ਸੇਵ ਕਰੋ',
  noCancelBtn: 'ਨਹੀਂ (ਰੱਦ ਕਰੋ)',
};

const BHOJPURI_TRANSLATIONS: UiTranslations = {
  ...HINDI_TRANSLATIONS,
  navHome: 'होम',
  navKhata: 'बही-खाता',
  navStock: 'माल-स्टॉक',
  navSales: 'बिक्री',
  callAssistantBtn: 'कॉल सहायिका',
  registeredDukaanLabel: 'पंजीकृत दुकान:',
  shopTagline: 'राउर दुकान, राउर भाषा, राउर AI व्यापार साथी',
  regionalLangLabel: 'क्षेत्रीय भाषा:',

  heroTitle: 'प्रणाम! आज दुकान खातिर का करे के बा?',
  heroSubtitle: 'उधार लिखे के बा, आज के बिक्री चाहे स्टॉक देखे के बा — बस बोल के बताईं',
  speakToDukaanMitraBtn: 'दुकानमित्र से बोलीं',
  openVoiceSheetLink: 'वॉइस चैट आ टाइप इनपुट खोलीं',
  livePulseHeading: 'आज के हिसाब-किताब (लाइव)',
  todaySaleCardTitle: 'आज के बिक्री',
  totalUdhaarCardTitle: 'कुल बाकी उधार',
  pendingCollectionSub: 'वसूली बाकी',
  lowStockCardTitle: 'कम स्टॉक',

  demosHeading: 'बोल के देखीं (वॉइस डेमो)',
  demosSubtitle: 'टैप करके डेमो चलाईं चाहे माइक दबा के अपना आवाज़ में बोलीं',
  assistantHeaderTitle: 'दुकानमित्र असिस्टेंट (भोजपुरी)',
  assistantOnlineSub: 'भोजपुरी · हिंदी · हिंग्लिश वॉइस तैयार बा',
  khataTitle: 'स्मार्ट डिजिटल बही-खाता',
  addNewCustomerBtn: 'नया ग्राहक जोड़ीं',
  totalUdhaarToCollectTitle: 'कुल उधार बाकी (वसूली)',
  collectedTodayTitle: 'आज जमा भइल राशि',
  editDetailsBtn: 'जानकारी बदलीं',
  deleteCustomerBtn: 'ग्राहक हटाईं',
  shareWhatsAppBtn: 'WhatsApp पर भेजीं',
  stockTitle: 'दुकान स्टॉक रजिस्टर',
  addNewProductBtn: 'नया सामान जोड़ीं',
  salesTitle: 'बिक्री डैशबोर्ड',
  salesSubtitle: 'आज आ पछिला 7 दिन के किराना दुकान के हिसाब',
  addNewSaleBtn: 'नया बिक्री जोड़ीं',
  speakActionBtn: 'बोलीं (माइक)',
  yesSaveBtn: 'हँ, सेव करीं',
  noCancelBtn: 'ना (रद्द करीं)',
};

const TAMIL_TRANSLATIONS: UiTranslations = {
  ...ENGLISH_TRANSLATIONS,
  navHome: 'முகப்பு',
  navKhata: 'கணக்கு (Khata)',
  navStock: 'சரக்கு (Stock)',
  navSales: 'விற்பனை',
  callAssistantBtn: 'அழைப்பு உதவியாளர்',
  registeredDukaanLabel: 'பதிவு செய்யப்பட்ட கடை:',
  shopTagline: 'உங்கள் கடை, உங்கள் மொழி, உங்கள் AI வணிக கூட்டாளர்',
  regionalLangLabel: 'பிராந்திய மொழி:',
  onlineSyncBtn: 'ஆன்லைன் சிங்க்',
  offlineModeBtn: 'ஆஃப்லைன் பயன்முறை',
  loadingDbText: 'DukaanMitra தரவுத்தளம் ஏற்றப்படுகிறது...',

  heroTitle: 'வணக்கம்! இன்று உங்கள் கடைக்கு என்ன செய்ய வேண்டும்?',
  heroSubtitle: 'கடன் (उधार) எழுத, இன்றைய விற்பனை அல்லது ஸ்டாக் பார்க்க — குரலில் சொல்லுங்கள்',
  speakToDukaanMitraBtn: 'DukaanMitra-விடம் பேசுங்கள்',
  openVoiceSheetLink: 'குரல் உரையாடல் & தட்டச்சு திறக்க',
  livePulseHeading: 'இன்றைய கணக்கு (Live)',
  todaySaleCardTitle: 'இன்றைய விற்பனை',
  billsCountSuffix: 'பில்கள்',
  totalUdhaarCardTitle: 'மொத்த கடன் பாக்கி',
  pendingCollectionSub: 'வசூலிக்க வேண்டியது',
  lowStockCardTitle: 'குறைந்த ஸ்டாக்',
  itemsCountSuffix: 'பொருட்கள்',
  orderNowSub: 'ஆர்டர் செய்க',
  allGoodSub: 'போதுமான ஸ்டாக்',

  demosHeading: 'பேசிப் பாருங்கள் (Interactive Voice Demos)',
  demosSubtitle: 'டெமோவை இயக்க தட்டவும் அல்லது மைக் பட்டனை அழுத்தி பேசவும்',
  assistantHeaderTitle: 'DukaanMitra உதவியாளர் (தமிழ்)',
  assistantOnlineSub: 'தமிழ் · இந்தி · ஆங்கிலம் குரல் தயார்',
  khataTitle: 'ஸ்மார்ட் டிஜிட்டல் கணக்கு (Khata)',
  addNewCustomerBtn: 'புதிய வாடிக்கையாளர் சேர்',
  totalUdhaarToCollectTitle: 'மொத்த கடன் பாக்கி (வசூல்)',
  collectedTodayTitle: 'இன்று வசூலானது',
  editDetailsBtn: 'விவரம் திருத்து',
  deleteCustomerBtn: 'வாடிக்கையாளரை நீக்கு',
  shareWhatsAppBtn: 'WhatsApp-ல் பகிர்',
  totalPendingBalanceTitle: 'மொத்த நிலுவைத் தொகை',
  udhaarGivenBtn: 'கடன் கொடுத்தது (+₹)',
  paymentReceivedBtn: 'பணம் வந்தது (-₹)',
  txHistoryTitle: 'பரிவர்த்தனை வரலாறு',
  stockTitle: 'கடை சரக்கு பதிவேடு (Stock)',
  addNewProductBtn: 'புதிய பொருள் சேர்',
  salesTitle: 'விற்பனை டாஷ்போர்டு',
  salesSubtitle: 'இன்றைய மற்றும் கடந்த 7 நாட்களின் நேரடி விற்பனை விவரம்',
  addNewSaleBtn: 'புதிய விற்பனை சேர்',
  speakActionBtn: 'பேசுங்கள் (Speak)',
  yesSaveBtn: 'ஆம், சேமிக்கவும்',
  noCancelBtn: 'இல்லை (ரத்து)',
};

const TELUGU_TRANSLATIONS: UiTranslations = {
  ...ENGLISH_TRANSLATIONS,
  navHome: 'హోమ్',
  navKhata: 'ఖాతా (ఉధార్)',
  navStock: 'స్టాక్',
  navSales: 'అమ్మకాలు (Sales)',
  callAssistantBtn: 'కాల్ అసిస్టెంట్',
  registeredDukaanLabel: 'నమోదిత దుకాణం:',
  shopTagline: 'మీ దుకాణం, మీ భాష, మీ AI వ్యాపార భాగస్వామి',
  regionalLangLabel: 'ప్రాంతీయ భాష:',
  onlineSyncBtn: 'ఆన్‌లైన్ సింక్',
  offlineModeBtn: 'ఆఫ్‌లైన్ మోడ్',
  loadingDbText: 'DukaanMitra డేటాబేస్ లోడ్ అవుతోంది...',

  heroTitle: 'నమస్కారం! ఈరోజు మీ దుకాణం కోసం ఏమి చేయాలి?',
  heroSubtitle: 'ఉధార్ రాయడం, నేటి అమ్మకాలు లేదా స్టాక్ చెక్ చేయడం — మాట్లాడి చెప్పండి',
  speakToDukaanMitraBtn: 'DukaanMitra తో మాట్లాడండి',
  openVoiceSheetLink: 'వాయిస్ చాట్ & టైప్ ఇన్‌పుట్ తెరవండి',
  livePulseHeading: 'నేటి లెక్క (Live)',
  todaySaleCardTitle: 'నేటి అమ్మకాలు',
  billsCountSuffix: 'బిల్లులు',
  totalUdhaarCardTitle: 'మొత్తం ఉధార్ బాకీ',
  pendingCollectionSub: 'వసూలు చేయాల్సినవి',
  lowStockCardTitle: 'తక్కువ స్టాక్',
  itemsCountSuffix: 'వస్తువులు',
  orderNowSub: 'ఆర్డర్ ఇవ్వండి',
  allGoodSub: 'అంతా బాగుంది',

  demosHeading: 'మాట్లాడి చూడండి (Interactive Voice Demos)',
  demosSubtitle: 'డెమో కోసం ట్యాప్ చేయండి లేదా మైక్ బటన్ నొక్కి మీ గొంతుతో మాట్లాడండి',
  assistantHeaderTitle: 'DukaanMitra అసిస్టెంట్ (తెలుగు)',
  assistantOnlineSub: 'తెలుగు · హిందీ · ఇంగ్లీష్ వాయిస్ సిద్ధం',
  khataTitle: 'స్మార్ట్ డిజిటల్ ఖాతా',
  addNewCustomerBtn: 'కొత్త కస్టమర్‌ని చేర్చండి',
  totalUdhaarToCollectTitle: 'మొత్తం ఉధార్ బాకీ (వసూలు)',
  collectedTodayTitle: 'ఈరోజు వసూలైనది',
  editDetailsBtn: 'వివరాలు మార్చండి',
  deleteCustomerBtn: 'కస్టమర్‌ని తొలగించండి',
  shareWhatsAppBtn: 'WhatsApp లో పంపండి',
  totalPendingBalanceTitle: 'మొత్తం బాకీ నిల్వ',
  udhaarGivenBtn: 'ఉధార్ ఇచ్చినది (+₹)',
  paymentReceivedBtn: 'పేమెంట్ జమ (-₹)',
  txHistoryTitle: 'లావాదేవీల చరిత్ర',
  stockTitle: 'దుకాణం స్టాక్ రిజిస్టర్',
  addNewProductBtn: 'కొత్త వస్తువు చేర్చండి',
  salesTitle: 'అమ్మకాల డ్యాష్‌బోర్డ్',
  salesSubtitle: 'ఈరోజు మరియు గత 7 రోజుల కిరాణా వ్యాపార లెక్కలు',
  addNewSaleBtn: 'కొత్త అమ్మకం చేర్చండి',
  speakActionBtn: 'మాట్లాడండి (Speak)',
  yesSaveBtn: 'అవును, సేవ్ చేయండి',
  noCancelBtn: 'వద్దు (రద్దు)',
};

const TRANSLATIONS_BY_LANG: Record<AppLanguage, UiTranslations> = {
  HINDI: HINDI_TRANSLATIONS,
  ENGLISH: ENGLISH_TRANSLATIONS,
  HINGLISH: HINGLISH_TRANSLATIONS,
  MARATHI: MARATHI_TRANSLATIONS,
  PUNJABI: PUNJABI_TRANSLATIONS,
  BHOJPURI: BHOJPURI_TRANSLATIONS,
  TAMIL: TAMIL_TRANSLATIONS,
  TELUGU: TELUGU_TRANSLATIONS,
};

export function getTranslations(lang: AppLanguage): UiTranslations {
  return TRANSLATIONS_BY_LANG[lang] ?? HINGLISH_TRANSLATIONS;
}

export function getLanguageOption(lang: AppLanguage): LanguageOption {
  return LANGUAGE_OPTIONS.find((item) => item.code === lang) ?? LANGUAGE_OPTIONS[0];
}
