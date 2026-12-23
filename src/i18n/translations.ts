export type AppLanguage = "tr" | "en" | "ar";

export interface LanguageOption {
  code: AppLanguage;
  nativeName: string;
  subtitle: string;
  badge: string;
  dir: "ltr" | "rtl";
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "tr", nativeName: "Türkçe", subtitle: "Turkish", badge: "TR", dir: "ltr" },
  { code: "en", nativeName: "English", subtitle: "English", badge: "EN", dir: "ltr" },
  { code: "ar", nativeName: "العربية", subtitle: "Arabic", badge: "AR", dir: "rtl" },
];

export interface Translations {
  appName: string;
  trayToggle: string;
  trayQuit: string;

  // Onboarding
  onboardingTitle: string;
  onboardingSubtitle: string;
  onboardingContinue: string;
  onboardingHint: string;

  // Header & Main
  muteSound: string;
  unmuteSound: string;
  miniMode: string;
  exitMiniMode: string;
  settings: string;
  activeDhikr: string;
  unlimited: string;
  targetPrefix: string;
  completed: string;
  cycleLabel: string;
  tapToCount: string;
  freeUnlimited: string;
  resetCounter: string;
  resetConfirm: string;
  today: string;
  globalHotkeyTitle: string;
  ezanPlayingDefault: string;
  ezanStop: string;
  prayerTimesShort: string;

  // Profiles Drawer
  profilesTitle: string;
  profilesCount: (count: number) => string;
  addNew: string;
  close: string;
  dhikrNameLabel: string;
  dhikrNamePlaceholder: string;
  targetLabel: string;
  targetPlaceholder: string;
  customBadge: string;
  cancel: string;
  save: string;
  deleteProfileAria: (name: string) => string;
  deleteProfileTitle: string;

  // Settings Modal
  settingsTitle: string;
  languageLabel: string;
  languageDesc: string;
  clickSoundTitle: string;
  clickSoundDesc: string;
  targetChimeTitle: string;
  targetChimeDesc: string;
  hotkeyTitle: string;
  hotkeyDesc: string;
  hotkeyActive: string;
  hotkeyPreparing: string;
  hotkeyError: string;
  runInBackgroundTitle: string;
  runInBackgroundDesc: string;
  runInBackgroundOffNote: string;
  trayTipClosedExit: string;
  dailyTotalTitle: string;
  dailyTotalCount: (count: number) => string;
  resetBtn: string;
  resetBtnConfirm: string;
  trayTipPrefix: string;
  trayTipQuit: string;
  trayTipSuffix: string;

  // Prayer Names
  prayers: {
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
  };

  // Default Profile Names
  defaultProfiles: {
    subhanallah: string;
    elhamdulillah: string;
    allahuekber: string;
    serbest: string;
  };

  // Prayer Panel
  prayerTitle: string;
  prayerMethod: string;
  tabTimes: (city: string) => string;
  tabSettings: string;
  refreshTimes: string;
  searchCityPlaceholder: string;
  cityNotFound: string;
  nextPrayerTomorrow: string;
  nextPrayerToday: string;
  remainingLabel: string;
  dateLabel: (date: string) => string;
  offsetLabel: (offset: string) => string;
  offlineCacheActive: string;
  loadingTimes: string;
  noTimesYet: string;
  prayerAlertsTitle: string;
  prayerAlertsDesc: string;
  alertModeTitle: string;
  modeNotification: string;
  modeNotificationDesc: string;
  modeChime: string;
  modeChimeDesc: string;
  modeEzan: string;
  modeEzanDesc: string;
  ezanVolumeLabel: string;
  defaultEzanLabel: string;
  selectAudio: string;
  selectAudioTitle: string;
  resetAudioTitle: string;
  previewEzan: string;
  stopEzanBtn: string;
  previewEzanBanner: string;
  reminderTitle: string;
  reminderOff: string;
  reminderMinutesUnit: (m: number) => string;
  reminderDesc: string;
  offsetTitle: string;
  offsetDesc: string;
  testAlertBtn: string;
  testSentOk: string;
  testPermError: string;
  customAudioLoaded: (name: string) => string;
  customAudioError: string;

  // Notifications
  notifExactTitle: (label: string, time: string) => string;
  notifExactBody: (city: string, label: string) => string;
  notifReminderTitle: (label: string, minutes: number) => string;
  notifReminderBody: (city: string, time: string) => string;
  notifTestTitle: string;
  notifTestBody: (city: string, modeLabel: string) => string;
  ezanBannerTitle: (label: string, time: string) => string;
  fetchTimesError: (status: number) => string;
  fetchInvalidError: string;
  fetchMissingPrayer: (label: string) => string;
  fetchGenericError: string;

  // Statistics
  statsTitle: string;
  statsSubtitle: string;
  statsTabDay: string;
  statsTabMonth: string;
  statsTabYear: string;
  statsToday: string;
  statsThisMonth: string;
  statsThisYear: string;
  statsTotalLabel: string;
  statsActiveDays: string;
  statsDailyAvg: string;
  statsMonthlyAvg: string;
  statsBreakdownTitle: string;
  statsEmpty: string;
  statsAllTime: string;
  statsStreak: (days: number) => string;
  statsDeletedProfile: string;
  statsPrevPeriod: string;
  statsNextPeriod: string;
  statsMonthsShort: string[];
  statsMonthsLong: string[];
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  tr: {
    appName: "Zikirmatik",
    trayToggle: "Göster / Gizle",
    trayQuit: "Çıkış",

    onboardingTitle: "Hoş Geldiniz",
    onboardingSubtitle: "Devam etmek için uygulama dilini seçin",
    onboardingContinue: "Devam Et",
    onboardingHint: "Dili daha sonra Ayarlar menüsünden değiştirebilirsiniz.",

    muteSound: "Sesi Kapat",
    unmuteSound: "Sesi Aç",
    miniMode: "Mini Mod",
    exitMiniMode: "Normal Moda Dön",
    settings: "Ayarlar",
    activeDhikr: "Aktif Zikir",
    unlimited: "Hedefsiz",
    targetPrefix: "Hedef",
    completed: "Tamamlandı",
    cycleLabel: "Tur",
    tapToCount: "+1 Say",
    freeUnlimited: "Serbest • Hedefsiz",
    resetCounter: "Sayacı Sıfırla",
    resetConfirm: "Sıfırlamak için tekrar tıkla",
    today: "Bugün",
    globalHotkeyTitle: "Global kısayol ayarları",
    ezanPlayingDefault: "Ezan okunuyor...",
    ezanStop: "Durdur",
    prayerTimesShort: "Vakitler",

    profilesTitle: "Zikir Profilleri",
    profilesCount: (n) => `${n} kayıtlı profil`,
    addNew: "Yeni Ekle",
    close: "Kapat",
    dhikrNameLabel: "Zikir Adı",
    dhikrNamePlaceholder: "Örn: Estağfirullah",
    targetLabel: "Hedef (boş bırakılırsa hedefsiz)",
    targetPlaceholder: "Hedefsiz",
    customBadge: "Özel",
    cancel: "Vazgeç",
    save: "Kaydet",
    deleteProfileAria: (name) => `${name} profilini sil`,
    deleteProfileTitle: "Profili Sil",

    settingsTitle: "Ayarlar",
    languageLabel: "Dil",
    languageDesc: "Arayüz, bildirimler ve tepsi menüsü",
    clickSoundTitle: "Mekanik Tık Sesi",
    clickSoundDesc: "Her artırmada hafif tıklama",
    targetChimeTitle: "Hedef Bildirim Tonu",
    targetChimeDesc: "Hedefe ulaşıldığında yumuşak zil",
    hotkeyTitle: "Global Kısayol",
    hotkeyDesc: "Arka planda ve sistem tepsisinde çalışır",
    hotkeyActive: "Kısayol aktif ve dinleniyor",
    hotkeyPreparing: "Kısayol hazırlanıyor...",
    hotkeyError: "Kısayol kaydedilemedi (başka bir uygulama kullanıyor olabilir).",
    runInBackgroundTitle: "Arka Planda Çalış",
    runInBackgroundDesc: "Kapatıldığında sistem tepsisinde açık kal",
    runInBackgroundOffNote: "Kapalıyken pencereyi kapattığınızda ezan bildirimleri ve global kısayol durur.",
    trayTipClosedExit: "Pencere kapatıldığında uygulama tamamen sonlandırılır.",
    dailyTotalTitle: "Günlük Toplam",
    dailyTotalCount: (n) => `Bugün çekilen: ${n}`,
    resetBtn: "Sıfırla",
    resetBtnConfirm: "Emin misin?",
    trayTipPrefix: "Pencereyi kapatınca uygulama sistem tepsisinde çalışmaya devam eder. Tam çıkış için tepsi ikonuna sağ tıklayıp",
    trayTipQuit: "Çıkış",
    trayTipSuffix: "seçin.",

    prayers: {
      Fajr: "İmsak",
      Sunrise: "Güneş",
      Dhuhr: "Öğle",
      Asr: "İkindi",
      Maghrib: "Akşam",
      Isha: "Yatsı",
    },

    defaultProfiles: {
      subhanallah: "Sübhanallah",
      elhamdulillah: "Elhamdülillah",
      allahuekber: "Allahu Ekber",
      serbest: "Serbest Zikir",
    },

    prayerTitle: "Ezan Vakitleri",
    prayerMethod: "Diyanet Hesaplama Yöntemi",
    tabTimes: (city) => `Vakitler (${city})`,
    tabSettings: "Bildirim & Ezan",
    refreshTimes: "Vakitleri Yenile",
    searchCityPlaceholder: "İl ara (ör. Ankara, 34)...",
    cityNotFound: "İl bulunamadı",
    nextPrayerTomorrow: "Yarınki İlk Vakit",
    nextPrayerToday: "Sıradaki Vakit",
    remainingLabel: "Kalan",
    dateLabel: (d) => `Tarih: ${d}`,
    offsetLabel: (o) => `Düzeltme: ${o} dk`,
    offlineCacheActive: "Çevrimdışı önbellek aktif",
    loadingTimes: "Vakitler yükleniyor...",
    noTimesYet: "Henüz vakit verisi yok",
    prayerAlertsTitle: "Ezan & Hatırlatma Bildirimleri",
    prayerAlertsDesc: "Arka planda ve sistem tepsisinde çalışır",
    alertModeTitle: "Vakit Girdiğinde Uyarı Türü",
    modeNotification: "Bildirim",
    modeNotificationDesc: "Yalnızca Windows bildirimi",
    modeChime: "Kısa Ton",
    modeChimeDesc: "Bildirim + yumuşak ton",
    modeEzan: "Ezan Sesi",
    modeEzanDesc: "Bildirim + ezan okunması",
    ezanVolumeLabel: "Ezan Ses Seviyesi",
    defaultEzanLabel: "Varsayılan Ezan (CC0)",
    selectAudio: "Seç",
    selectAudioTitle: "Kendi MP3/OGG/WAV ezan dosyanı seç",
    resetAudioTitle: "Varsayılan ezana dön",
    previewEzan: "Ezanı Önizle",
    stopEzanBtn: "Ezanı Durdur",
    previewEzanBanner: "Ezan Önizlemesi Çalıyor",
    reminderTitle: "Vakit Öncesi Hatırlatma",
    reminderOff: "Kapalı",
    reminderMinutesUnit: (m) => `${m} dk`,
    reminderDesc: "Hatırlatmalarda ezan yerine yalnızca bildirim (ve seçiliyse kısa ton) verilir.",
    offsetTitle: "Dakika Düzeltme",
    offsetDesc: "Yerel takvimle eşitlemek için (±15 dk)",
    testAlertBtn: "Bildirimi & Sesi Test Et",
    testSentOk: "Test bildirimi gönderildi.",
    testPermError: "Bildirim izni kapalı görünüyor; Windows ayarlarını kontrol edin.",
    customAudioLoaded: (name) => `Özel ses yüklendi: ${name}`,
    customAudioError: "Ses dosyası kaydedilemedi.",

    notifExactTitle: (label, time) => `${label} vakti girdi (${time})`,
    notifExactBody: (city, label) => `${city} için ${label.toLocaleLowerCase("tr-TR")} ezanı vakti.`,
    notifReminderTitle: (label, m) => `${label} vaktine ${m} dakika kaldı`,
    notifReminderBody: (city, time) => `${city} • Vakit: ${time}`,
    notifTestTitle: "Zikirmatik • Test Bildirimi",
    notifTestBody: (city, mode) => `${city} için ezan bildirimleri hazır (${mode}).`,
    ezanBannerTitle: (label, time) => `${label} Ezanı Okunuyor (${time})`,
    fetchTimesError: (s) => `Vakitler alınamadı (HTTP ${s}).`,
    fetchInvalidError: "Sunucudan geçersiz vakit verisi döndü.",
    fetchMissingPrayer: (label) => `${label} vakti okunamadı.`,
    fetchGenericError: "Vakitler alınamadı. İnternet bağlantınızı kontrol edin.",

    statsTitle: "Zikir İstatistikleri",
    statsSubtitle: "Günlük, aylık ve yıllık döküm",
    statsTabDay: "Günlük",
    statsTabMonth: "Aylık",
    statsTabYear: "Yıllık",
    statsToday: "Bugün",
    statsThisMonth: "Bu Ay",
    statsThisYear: "Bu Yıl",
    statsTotalLabel: "Toplam",
    statsActiveDays: "Aktif Gün",
    statsDailyAvg: "Günlük Ort.",
    statsMonthlyAvg: "Aylık Ort.",
    statsBreakdownTitle: "Zikir Dağılımı",
    statsEmpty: "Bu dönem için kayıtlı zikir yok.",
    statsAllTime: "Tüm Zamanlar",
    statsStreak: (d) => `${d} günlük seri`,
    statsDeletedProfile: "Silinmiş Profil",
    statsPrevPeriod: "Önceki dönem",
    statsNextPeriod: "Sonraki dönem",
    statsMonthsShort: ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"],
    statsMonthsLong: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
  },

  en: {
    appName: "Zikirmatik",
    trayToggle: "Show / Hide",
    trayQuit: "Quit",

    onboardingTitle: "Welcome",
    onboardingSubtitle: "Choose your preferred language to continue",
    onboardingContinue: "Continue",
    onboardingHint: "You can change the language anytime in Settings.",

    muteSound: "Mute Sound",
    unmuteSound: "Enable Sound",
    miniMode: "Mini Mode",
    exitMiniMode: "Exit Mini Mode",
    settings: "Settings",
    activeDhikr: "Active Dhikr",
    unlimited: "Unlimited",
    targetPrefix: "Goal",
    completed: "Completed",
    cycleLabel: "Cycle",
    tapToCount: "+1 Count",
    freeUnlimited: "Free • Unlimited",
    resetCounter: "Reset Counter",
    resetConfirm: "Click again to reset",
    today: "Today",
    globalHotkeyTitle: "Global shortcut settings",
    ezanPlayingDefault: "Adhan is playing...",
    ezanStop: "Stop",
    prayerTimesShort: "Times",

    profilesTitle: "Dhikr Profiles",
    profilesCount: (n) => `${n} saved profiles`,
    addNew: "Add New",
    close: "Close",
    dhikrNameLabel: "Dhikr Name",
    dhikrNamePlaceholder: "e.g., Astaghfirullah",
    targetLabel: "Target (leave blank for unlimited)",
    targetPlaceholder: "Unlimited",
    customBadge: "Custom",
    cancel: "Cancel",
    save: "Save",
    deleteProfileAria: (name) => `Delete ${name}`,
    deleteProfileTitle: "Delete Profile",

    settingsTitle: "Settings",
    languageLabel: "Language",
    languageDesc: "Interface, notifications & tray menu",
    clickSoundTitle: "Mechanical Click Sound",
    clickSoundDesc: "Subtle tactile click on every count",
    targetChimeTitle: "Goal Completion Chime",
    targetChimeDesc: "Soft bell tone when goal is reached",
    hotkeyTitle: "Global Shortcut",
    hotkeyDesc: "Works in background and system tray",
    hotkeyActive: "Shortcut active and listening",
    hotkeyPreparing: "Registering shortcut...",
    hotkeyError: "Could not register shortcut (may be in use by another app).",
    runInBackgroundTitle: "Run in Background",
    runInBackgroundDesc: "Keep running in system tray when closed",
    runInBackgroundOffNote: "When off, prayer alerts and global shortcut stop after closing the window.",
    trayTipClosedExit: "Closing the window exits the app completely.",
    dailyTotalTitle: "Daily Total",
    dailyTotalCount: (n) => `Counted today: ${n}`,
    resetBtn: "Reset",
    resetBtnConfirm: "Are you sure?",
    trayTipPrefix: "Closing the window minimizes the app to the system tray. Right-click the tray icon and choose",
    trayTipQuit: "Quit",
    trayTipSuffix: "to exit completely.",

    prayers: {
      Fajr: "Fajr",
      Sunrise: "Sunrise",
      Dhuhr: "Dhuhr",
      Asr: "Asr",
      Maghrib: "Maghrib",
      Isha: "Isha",
    },

    defaultProfiles: {
      subhanallah: "SubhanAllah",
      elhamdulillah: "Alhamdulillah",
      allahuekber: "Allahu Akbar",
      serbest: "Free Dhikr",
    },

    prayerTitle: "Prayer Times",
    prayerMethod: "Diyanet Calculation Method",
    tabTimes: (city) => `Times (${city})`,
    tabSettings: "Alerts & Adhan",
    refreshTimes: "Refresh Times",
    searchCityPlaceholder: "Search city (e.g., Ankara, 34)...",
    cityNotFound: "City not found",
    nextPrayerTomorrow: "Tomorrow's First Prayer",
    nextPrayerToday: "Next Prayer",
    remainingLabel: "Remaining",
    dateLabel: (d) => `Date: ${d}`,
    offsetLabel: (o) => `Offset: ${o} min`,
    offlineCacheActive: "Offline cache active",
    loadingTimes: "Loading prayer times...",
    noTimesYet: "No prayer times cached yet",
    prayerAlertsTitle: "Adhan & Reminder Alerts",
    prayerAlertsDesc: "Runs in background and system tray",
    alertModeTitle: "Alert Mode at Prayer Time",
    modeNotification: "Notify Only",
    modeNotificationDesc: "Windows notification only",
    modeChime: "Soft Chime",
    modeChimeDesc: "Notification + gentle chime",
    modeEzan: "Adhan Sound",
    modeEzanDesc: "Notification + Adhan playback",
    ezanVolumeLabel: "Adhan Volume",
    defaultEzanLabel: "Default Adhan (CC0)",
    selectAudio: "Choose",
    selectAudioTitle: "Pick your own MP3/OGG/WAV Adhan file",
    resetAudioTitle: "Restore default Adhan",
    previewEzan: "Preview Adhan",
    stopEzanBtn: "Stop Adhan",
    previewEzanBanner: "Playing Adhan Preview",
    reminderTitle: "Pre-Prayer Reminder",
    reminderOff: "Off",
    reminderMinutesUnit: (m) => `${m}m`,
    reminderDesc: "Reminders send a notification (and soft chime if enabled) without full Adhan.",
    offsetTitle: "Minute Adjustment",
    offsetDesc: "Sync with local timetable (±15 min)",
    testAlertBtn: "Test Notification & Sound",
    testSentOk: "Test notification sent.",
    testPermError: "Notification permission looks blocked; check Windows settings.",
    customAudioLoaded: (name) => `Custom audio loaded: ${name}`,
    customAudioError: "Could not save audio file.",

    notifExactTitle: (label, time) => `${label} time (${time})`,
    notifExactBody: (city, label) => `It is time for ${label} prayer in ${city}.`,
    notifReminderTitle: (label, m) => `${m} min until ${label}`,
    notifReminderBody: (city, time) => `${city} • Prayer time: ${time}`,
    notifTestTitle: "Zikirmatik • Test Alert",
    notifTestBody: (city, mode) => `Prayer alerts for ${city} are ready (${mode}).`,
    ezanBannerTitle: (label, time) => `${label} Adhan Playing (${time})`,
    fetchTimesError: (s) => `Failed to fetch prayer times (HTTP ${s}).`,
    fetchInvalidError: "Invalid prayer data returned by server.",
    fetchMissingPrayer: (label) => `Could not read ${label} time.`,
    fetchGenericError: "Failed to fetch times. Check your internet connection.",

    statsTitle: "Dhikr Statistics",
    statsSubtitle: "Daily, monthly & yearly summary",
    statsTabDay: "Daily",
    statsTabMonth: "Monthly",
    statsTabYear: "Yearly",
    statsToday: "Today",
    statsThisMonth: "This Month",
    statsThisYear: "This Year",
    statsTotalLabel: "Total",
    statsActiveDays: "Active Days",
    statsDailyAvg: "Daily Avg",
    statsMonthlyAvg: "Monthly Avg",
    statsBreakdownTitle: "Dhikr Breakdown",
    statsEmpty: "No dhikr recorded for this period.",
    statsAllTime: "All Time",
    statsStreak: (d) => `${d}-day streak`,
    statsDeletedProfile: "Deleted Profile",
    statsPrevPeriod: "Previous period",
    statsNextPeriod: "Next period",
    statsMonthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    statsMonthsLong: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  },

  ar: {
    appName: "ذِكرماتيك",
    trayToggle: "إظهار / إخفاء",
    trayQuit: "خروج",

    onboardingTitle: "أهلاً بك",
    onboardingSubtitle: "اختر لغة التطبيق للمتابعة",
    onboardingContinue: "متابعة",
    onboardingHint: "يمكنك تغيير اللغة لاحقاً من قائمة الإعدادات.",

    muteSound: "كتم الصوت",
    unmuteSound: "تفعيل الصوت",
    miniMode: "الوضع المصغّر",
    exitMiniMode: "العودة للوضع العادي",
    settings: "الإعدادات",
    activeDhikr: "الذكر الحالي",
    unlimited: "بلا هدف",
    targetPrefix: "الهدف",
    completed: "اكتمل",
    cycleLabel: "دورة",
    tapToCount: "+1 عدّ",
    freeUnlimited: "ذكر حر • بلا هدف",
    resetCounter: "تصفير العداد",
    resetConfirm: "اضغط مرة أخرى للتصفير",
    today: "اليوم",
    globalHotkeyTitle: "إعدادات الاختصار العام",
    ezanPlayingDefault: "جاري تشغيل الأذان...",
    ezanStop: "إيقاف",
    prayerTimesShort: "المواقيت",

    profilesTitle: "ملفات الأذكار",
    profilesCount: (n) => `${n} ملف محفوظ`,
    addNew: "إضافة جديد",
    close: "إغلاق",
    dhikrNameLabel: "اسم الذكر",
    dhikrNamePlaceholder: "مثال: أستغفر الله",
    targetLabel: "الهدف (اتركه فارغاً لذكر حر)",
    targetPlaceholder: "بلا هدف",
    customBadge: "مخصّص",
    cancel: "إلغاء",
    save: "حفظ",
    deleteProfileAria: (name) => `حذف ${name}`,
    deleteProfileTitle: "حذف الملف",

    settingsTitle: "الإعدادات",
    languageLabel: "اللغة",
    languageDesc: "الواجهة والإشعارات وقائمة النظام",
    clickSoundTitle: "صوت النقرة الميكانيكية",
    clickSoundDesc: "نقرة خفيفة عند كل تسبيحة",
    targetChimeTitle: "نغمة إتمام الهدف",
    targetChimeDesc: "نغمة هادئة عند الوصول للهدف",
    hotkeyTitle: "الاختصار العام",
    hotkeyDesc: "يعمل في الخلفية وشريط النظام",
    hotkeyActive: "الاختصار نشط وجاهز",
    hotkeyPreparing: "جاري تجهيز الاختصار...",
    hotkeyError: "تعذّر تسجيل الاختصار (قد يكون مستخدماً بتطبيق آخر).",
    runInBackgroundTitle: "العمل في الخلفية",
    runInBackgroundDesc: "البقاء في شريط النظام عند الإغلاق",
    runInBackgroundOffNote: "عند الإيقاف تتوقف تنبيهات الصلاة والاختصار العام بعد إغلاق النافذة.",
    trayTipClosedExit: "عند إغلاق النافذة يتم إغلاق التطبيق بالكامل.",
    dailyTotalTitle: "إجمالي اليوم",
    dailyTotalCount: (n) => `مجموع اليوم: ${n}`,
    resetBtn: "تصفير",
    resetBtnConfirm: "هل أنت متأكد؟",
    trayTipPrefix: "عند إغلاق النافذة يستمر التطبيق بالعمل في شريط النظام. للخروج النهائي انقر بزر الفأرة الأيمن على الأيقونة واختر",
    trayTipQuit: "خروج",
    trayTipSuffix: ".",

    prayers: {
      Fajr: "الفجر",
      Sunrise: "الشروق",
      Dhuhr: "الظهر",
      Asr: "العصر",
      Maghrib: "المغرب",
      Isha: "العشاء",
    },

    defaultProfiles: {
      subhanallah: "سُبْحَانَ اللّٰهِ",
      elhamdulillah: "الْحَمْدُ لِلّٰهِ",
      allahuekber: "اللّٰهُ أَكْبَرُ",
      serbest: "ذكر حر",
    },

    prayerTitle: "مواقيت الصلاة",
    prayerMethod: "طريقة حساب ديانت",
    tabTimes: (city) => `المواقيت (${city})`,
    tabSettings: "التنبيه والأذان",
    refreshTimes: "تحديث المواقيت",
    searchCityPlaceholder: "ابحث عن مدينة (مثال: Ankara، 34)...",
    cityNotFound: "لم يتم العثور على المدينة",
    nextPrayerTomorrow: "أول صلاة غداً",
    nextPrayerToday: "الصلاة القادمة",
    remainingLabel: "المتبقي",
    dateLabel: (d) => `التاريخ: ${d}`,
    offsetLabel: (o) => `التعديل: ${o} د`,
    offlineCacheActive: "الذاكرة المؤقتة مفعّلة",
    loadingTimes: "جاري تحميل المواقيت...",
    noTimesYet: "لا توجد بيانات مواقيت بعد",
    prayerAlertsTitle: "تنبيهات الأذان والتذكير",
    prayerAlertsDesc: "تعمل في الخلفية وشريط النظام",
    alertModeTitle: "نوع التنبيه عند دخول الوقت",
    modeNotification: "إشعار فقط",
    modeNotificationDesc: "إشعار ويندوز فقط",
    modeChime: "نغمة قصيرة",
    modeChimeDesc: "إشعار + نغمة هادئة",
    modeEzan: "صوت الأذان",
    modeEzanDesc: "إشعار + تشغيل الأذان",
    ezanVolumeLabel: "مستوى صوت الأذان",
    defaultEzanLabel: "الأذان الافتراضي (CC0)",
    selectAudio: "اختيار",
    selectAudioTitle: "اختر ملف الأذان الخاص بك MP3/OGG/WAV",
    resetAudioTitle: "العودة للأذان الافتراضي",
    previewEzan: "تجربة الأذان",
    stopEzanBtn: "إيقاف الأذان",
    previewEzanBanner: "جاري تجربة صوت الأذان",
    reminderTitle: "التذكير قبل الصلاة",
    reminderOff: "إيقاف",
    reminderMinutesUnit: (m) => `${m} د`,
    reminderDesc: "التذكير يرسل إشعاراً (مع نغمة قصيرة إن كانت مفعلة) دون الأذان الكامل.",
    offsetTitle: "تعديل الدقائق",
    offsetDesc: "لمطابقة التقويم المحلي (±15 دقيقة)",
    testAlertBtn: "اختبار الإشعار والصوت",
    testSentOk: "تم إرسال إشعار الاختبار.",
    testPermError: "يبدو أن إذن الإشعارات معطّل؛ تحقق من إعدادات ويندوز.",
    customAudioLoaded: (name) => `تم تحميل الصوت المخصّص: ${name}`,
    customAudioError: "تعذّر حفظ ملف الصوت.",

    notifExactTitle: (label, time) => `حان وقت صلاة ${label} (${time})`,
    notifExactBody: (city, label) => `دخل وقت صلاة ${label} في ${city}.`,
    notifReminderTitle: (label, m) => `بقي ${m} دقيقة على صلاة ${label}`,
    notifReminderBody: (city, time) => `${city} • الوقت: ${time}`,
    notifTestTitle: "ذِكرماتيك • إشعار تجريبي",
    notifTestBody: (city, mode) => `تنبيهات الصلاة في ${city} جاهزة (${mode}).`,
    ezanBannerTitle: (label, time) => `يُرفع أذان ${label} (${time})`,
    fetchTimesError: (s) => `تعذّر جلب المواقيت (HTTP ${s}).`,
    fetchInvalidError: "بيانات المواقيت غير صالحة من الخادم.",
    fetchMissingPrayer: (label) => `تعذّر قراءة وقت ${label}.`,
    fetchGenericError: "تعذّر جلب المواقيت. تحقق من اتصال الإنترنت.",

    statsTitle: "إحصائيات الأذكار",
    statsSubtitle: "ملخص يومي وشهري وسنوي",
    statsTabDay: "يومي",
    statsTabMonth: "شهري",
    statsTabYear: "سنوي",
    statsToday: "اليوم",
    statsThisMonth: "هذا الشهر",
    statsThisYear: "هذا العام",
    statsTotalLabel: "الإجمالي",
    statsActiveDays: "أيام النشاط",
    statsDailyAvg: "المتوسط اليومي",
    statsMonthlyAvg: "المتوسط الشهري",
    statsBreakdownTitle: "توزيع الأذكار",
    statsEmpty: "لا توجد أذكار مسجلة لهذه الفترة.",
    statsAllTime: "الإجمالي الكلي",
    statsStreak: (d) => `سلسلة ${d} يوم`,
    statsDeletedProfile: "ملف محذوف",
    statsPrevPeriod: "الفترة السابقة",
    statsNextPeriod: "الفترة التالية",
    statsMonthsShort: ["ينا", "فبر", "مار", "أبر", "ماي", "يون", "يول", "أغس", "سبت", "أكت", "نوف", "ديس"],
    statsMonthsLong: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
  },
};

export function getProfileDisplayName(
  profile: { id: string; name: string; isDefault: boolean },
  t: Translations,
): string {
  if (!profile.isDefault) return profile.name;
  if (profile.id in t.defaultProfiles) {
    return t.defaultProfiles[profile.id as keyof Translations["defaultProfiles"]];
  }
  return profile.name;
}
