/* ============================================================================
   rev — واجهة دردشة ذكاء اصطناعي
   ========================================================================== */
(function () {
'use strict';

/* نسخة الواجهة. تبقى صفراً في النسخة المرفقة داخل الحزمة، ويحقن سكربت
   النشر الرقم الفعلي في الملف المنشور عن بُعد، فتعرف الواجهة نفسها بنفسها
   بلا حاجة إلى دالة جسر جديدة تفرض إعادة تثبيت الحزمة. */
var UI_REV = 78;

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
/* ------------------------------------------------------------------ اللغة */

var I18N = {
  ar: {
    actGen: 'أنشئ صورة لـ ',
    actGenDone: 'أنشأت صورة: ',
    save: 'حفظ',
    edit: 'تعديل',
    delete: 'حذف',
    actMem: 'أحفظ في الذاكرة',
    actMemDone: 'حُفظ في الذاكرة: ',
    actSkill: 'أفتح دليل ',
    actSkillDone: 'راجعت دليل ',
    actDocs: 'أبحث في مستنداتك عن ',
    actDocsDone: 'بحثت في مستنداتك عن ',
    creatingImage: 'جارٍ إنشاء الصورة',
    imgFiltered: 'رُفض هذا الوصف',
    imgFailed: 'تعذّر إنشاء الصورة',
    memSection: 'الذاكرة',
    memTitle: 'الذاكرة الدائمة',
    memSub: 'يتذكّر ما يهمّك بين المحادثات',
    memManage: 'إدارة الذاكرة',
    memUnit: ' حقيقة',
    chunkUnit: ' مقطعاً',
    kcharUnit: ' ألف حرف',
    memAddNew: 'إضافة حقيقة',
    memAddSub: 'اكتب ما تريده أن يتذكره دائماً',
    memAddPh: 'مثال: أنا مهندس برمجيات وأفضّل الردود المختصرة',
    memEmpty: 'لم يحفظ شيئاً بعد. سيضيف ما يهمّك تلقائياً أثناء الحديث.',
    memClearAll: 'مسح كل الذاكرة',
    memCleared: 'مُسحت الذاكرة',
    docsTitle: 'المستندات المفهرسة',
    docsSub: 'ملفات طويلة يبحث داخلها بالمعنى',
    docsEmpty: 'لا مستندات مفهرسة بعد.',
    docsClearAll: 'حذف الفهارس',
    appName: 'rev',
    chat1: 'محادثة واحدة محفوظة',
    chat2: 'محادثتان محفوظتان',
    chatFew: 'محادثات محفوظة',
    chatMany: 'محادثة محفوظة',
    src1: 'مصدر واحد',
    src2: 'مصدران',
    srcFew: 'مصادر',
    srcMany: 'مصدراً',
    img1: 'صورة واحدة',
    img2: 'صورتان',
    imgFew: 'صور',
    imgMany: 'صورة',
    vid1: 'مقطع واحد',
    vid2: 'مقطعان',
    vidFew: 'مقاطع',
    vidMany: 'مقطعاً',
    appOnly: 'هذه الميزة متاحة داخل التطبيق فقط',
    fileWord: 'ملف',
    pickHint: 'اختر المزوّد ثم النموذج الذي تريد التحدث معه.',
    modelCount: 'عدد النماذج المتاحة: ',
    openLink: 'فتح الرابط',
    savedTo: 'حُفظ في مجلد التنزيلات',
    newChat: 'محادثة جديدة',
    searchChats: 'بحث في المحادثات',
    library: 'المكتبة',
    notebooks: 'الدفاتر',
    settings: 'الإعدادات',
    user: 'المستخدم',
    search: 'بحث',
    welcome: 'كيف أستطيع مساعدتك؟',
    ask: 'اسأل أي شيء',
    web: 'بحث',
    think: 'تفكير',
    noVision: 'النموذج الحالي لا يقرأ الصور',
    changeModel: 'تغيير النموذج',
    ok: 'حسناً',
    cancel: 'إلغاء',
    today: 'اليوم',
    yesterday: 'أمس',
    last7: 'آخر 7 أيام',
    last30: 'آخر 30 يوماً',
    older: 'أقدم',
    foldersTitle: 'المشاريع',
    newFolder: 'مشروع جديد',
    folderName: 'اسم المشروع',
    moveToFolder: 'نقل إلى مشروع',
    noFolder: 'بلا مشروع',
    folderCreated: 'أُنشئ المشروع',
    folderDeleted: 'حُذف المشروع',
    deleteFolder: 'حذف المشروع',
    folderWarn: 'لن تُحذف المحادثات، ستعود إلى القائمة العامة.',
    renameFolder: 'إعادة تسمية المشروع',
    folderEmpty: 'لا توجد محادثات في هذا المشروع بعد.',
    chatMoved: 'نُقلت المحادثة',
    chatCount: ' محادثة',
    noResults: 'لا توجد نتائج',
    noChats: 'لا توجد محادثات بعد.<br>ابدأ محادثة جديدة.',
    retry: 'إعادة المحاولة',
    showThinkSteps: 'عرض خطوات التفكير',
    thinking: 'يفكّر…',
    typing: 'يكتب…',
    bytes: ' بايت',
    kb: ' ك.ب',
    mb: ' م.ب',
    pagePdf: ' صفحة · PDF',
    remove: 'إزالة',
    maxAtts: 'الحد الأقصى ',
    attsWord: ' مرفقات',
    images: 'الصور',
    camera: 'الكاميرا',
    filesWord: 'الملفات',
    preparing: 'جارٍ تجهيز المرفقات…',
    noAnswer: 'لم يصل أي رد من النموذج. جرّب مرة أخرى أو اختر نموذجاً آخر.',
    partialNote: 'انقطع الرد قبل اكتماله.',
    diag: 'التشخيص',
    crashTitle: 'تقرير آخر إغلاق مفاجئ',
    crashSub: 'اضغط لنسخ التقرير وإرساله للمطوّر',
    crashCopied: 'نُسخ التقرير',
    voiceNA: 'الإدخال الصوتي غير متاح في هذه النسخة',
    codeCopied: 'تم نسخ الكود',
    copied: 'تم النسخ',
    speakNA: 'قراءة النص غير متاحة في هذه النسخة',
    thanksUp: 'شكراً لتقييمك',
    thanksDown: 'شكراً، سنعمل على التحسين',
    libraryNA: 'المكتبة غير متاحة في هذه النسخة',
    rename: 'إعادة تسمية',
    share: 'مشاركة',
    del: 'حذف',
    renameChat: 'إعادة تسمية المحادثة',
    chatName: 'اسم المحادثة',
    renamed: 'تم تغيير الاسم',
    meLabel: 'أنا: ',
    aiLabel: 'الذكاء: ',
    deleteChat: 'حذف المحادثة',
    willDelete: 'سيتم حذف «',
    permanently: '» نهائياً.',
    chatDeleted: 'تم حذف المحادثة',
    chooseProvider: 'اختر مزوّد الذكاء الاصطناعي',
    currentModel: 'النموذج الحالي: ',
    modeChatOn: 'وضع المحادثة',
    modeAgentOn: 'وضع الوكيل — أدوات ومهام كاملة',
    agentNeedsApk: 'وضع الوكيل يحتاج النسخة 1.50 أو أحدث. النسخة المثبّتة عندك أقدم، وطبقة الوكيل جزء من ملف التطبيق نفسه فلا يصلها التحديث الهوائي. ثبّت الحزمة الجديدة ثم أعد المحاولة.',
    agentBadge: 'آلة rev',
    providerNote: 'اختر المزوّد ثم النموذج الذي تريد التحدث معه.',
    models: 'النماذج',
    loadingModels: 'جارٍ تحميل النماذج…',
    readsImages: 'يقرأ الصور',
    availableCount: 'عدد النماذج المتاحة: ',
    selected: 'تم اختيار ',
    account: 'الحساب',
    name: 'الاسم',
    nameSub: 'كيف يناديك الذكاء الاصطناعي',
    yourName: 'اكتب اسمك',
    modelSection: 'النموذج',
    defaultModel: 'النموذج الافتراضي',
    showThinking: 'عرض خطوات التفكير',
    showThinkingSub: 'إظهار تفكير النموذج قبل الرد',
    custom: 'التخصيص',
    instrPh: 'مثال: أجب دائماً بالعربية الفصحى وبأسلوب مختصر.',
    instrHint: 'تعليمات تُرسل مع كل محادثة لتوجيه أسلوب الرد.',
    appearance: 'المظهر',
    small: 'صغير',
    medium: 'متوسط',
    large: 'كبير',
    theme: 'السمة',
    themeLight: 'فاتح',
    themeDark: 'داكن',
    themeAuto: 'تلقائي',
    haptics: 'الاهتزاز',
    hapticsSub: 'استجابة لمسية خفيفة',
    language: 'اللغة',
    fontSize: 'حجم الخط',
    instrTitle: 'تعليمات دائمة',
    languageSub: 'لغة واجهة التطبيق',
    arabic: 'العربية',
    english: 'English',
    data: 'البيانات',
    deleteAll: 'حذف جميع المحادثات',
    savedChats: ' محادثة محفوظة',
    version: 'الإصدار 1.10',
    uiRev: 'تحديث الواجهة ',
    otaReady: 'وصل تحديث — أعد فتح التطبيق لتفعيله',
    poweredBy: 'مدعوم بنماذج انثروبيك ونفيديا',
    willDeleteN: 'سيتم حذف ',
    chatsPermanently: ' محادثة نهائياً. لا يمكن التراجع عن هذا الإجراء.',
    deleteAllBtn: 'حذف الكل',
    allDeleted: 'تم حذف جميع المحادثات',
    avatarLetter: 'ك',
    tools: 'الأدوات',
    webSearch: 'البحث في الويب',
    webSearchSub: 'السماح للنموذج بالبحث وجلب الصور والملفات',
    extThinking: 'التفكير الممتد',
    extThinkingSub: 'يفكّر النموذج خطوة بخطوة قبل الرد',
    actSearch: 'أبحث عن ',
    actSearchDone: 'بحثت عن ',
    actImage: 'أبحث عن صور ',
    actImageDone: 'وجدت صوراً لـ ',
    actVideo: 'أبحث عن فيديو ',
    actVideoDone: 'وجدت مقاطع عن ',
    actRead: 'أقرأ صفحة ',
    actReadDone: 'قرأت صفحة ',
    actBrowse: 'أتصفّح ',
    actBrowseDone: 'تصفّحت ',
    opClick: 'أنقر على ',
    opClickDone: 'نقرت على ',
    opType: 'أكتب ',
    opTypeDone: 'كتبت ',
    opScroll: 'أمرّر الصفحة',
    opScrollDone: 'مرّرت الصفحة',
    opBack: 'أرجع للصفحة السابقة',
    opBackDone: 'رجعت للصفحة السابقة',
    opReload: 'أعيد تحميل الصفحة',
    opReloadDone: 'أعدت تحميل الصفحة',
    actShot: 'ألتقط لقطة — ',
    actShotDone: 'التقطت لقطة — ',
    browser: 'المتصفح',
    browserSub: 'يفتح المواقع وينقر ويكتب ويرسل لك لقطات',
    opFill: 'أُعبّئ النموذج',
    opFillDone: 'عبّأت النموذج',
    opLogin: 'افتح صفحة الدخول في',
    opLoginDone: 'سجّلت الدخول في',
    actLoop: 'أوقفت ردّاً مكرراً',
    browseOn: 'المتصفح مُفعّل',
    browseOff: 'المتصفح متوقف',
    actFile: 'أنشئ ملف ',
    actFileDone: 'أنشأت ملف ',
    actFileFail: 'تعذّر إنشاء ',
    actFRead: 'أقرأ ملف ',
    actFReadDone: 'قرأت ملف ',
    actEdit: 'أعدّل ملف ',
    actEditDone: 'عدّلت ملف ',
    actDel: 'أحذف ملف ',
    actDelDone: 'حذفت ملف ',
    actBuild: 'أجهّز مشروع ',
    actBuildDone: 'جهّزت مشروع ',
    actWrite: 'أكتب ',
    actWriteDone: 'كتبت ',
    actCheck: 'أفحص ',
    actCheckDone: 'فحصت ',
    actDeploy: 'أنشر ',
    actDeployDone: 'نشرت ',
    actArt: 'أجهّز صورة ',
    actArtDone: 'جهّزت صورة ',
    actShotPage: 'ألتقط لقطة للصفحة',
    actShotPageDone: 'التقطت لقطة للصفحة',
    rcIllustrating: 'يجهّز صورة',
    rcUsing: 'يستخدم',
    rcCreating: 'يجهّز مشروع',
    rcWriting: 'ينشئ ملف',
    rcEditing: 'يعدّل',
    rcChecking: 'يفحص المشروع',
    rcDeploying: 'ينشر',
    rcSearching: 'يبحث عن',
    rcReading: 'يقرأ',
    rcBrowsing: 'يتصفّح',
    rcShooting: 'يلتقط لقطة',
    rcRunning: 'ينفّذ',
    rcScheduling: 'يجدول مهمة',
    rcCalling: 'ينادي',
    rcDrawing: 'يرسم',
    rcSaving: 'يحفظ',
    rcPlanning: 'يضع الخطة',
    rcThinking: 'يفكّر في الخطوة التالية',
    rcWaiting: 'ينتظر ردّ النموذج',
    rcSlow: 'الاتصال بطيء',
    rcDeep: 'يقرأ سياق المهمة كاملاً',
    inSources: ' في مصادر الويب…',
    srcCount: ' مصدراً',
    imgCount: ' صورة',
    vidCount: ' مقطعاً',
    download: 'تنزيل',
    saveFile: 'حفظ في التنزيلات',
    openFile: 'فتح بتطبيق آخر',
    previewFile: 'معاينة',
    loadingPreview: 'جارٍ تجهيز المعاينة…',
    noPreview: 'لا تتوفر معاينة لهذه الصيغة',
    moreImages: 'صور أكثر',
    webOn: 'البحث في الويب مُفعّل',
    webOff: 'البحث في الويب مُعطّل',
    thinkOn: 'التفكير مُفعّل',
    thinkOff: 'التفكير مُعطّل',
    sysPrompt: 'أجب دائماً بنفس لغة رسالة المستخدم. إذا كتب بالعربية فأجب بالعربية الفصحى السليمة.',
    sysName: ' اسم المستخدم هو ',
    titlePrompt: 'أعطِ عنواناً قصيراً جداً (من 2 إلى 5 كلمات) يلخّص موضوع المحادثة. أعد العنوان فقط بدون علامات اقتباس وبدون أي شرح.',
    attachedPdf: 'ملف PDF',
    attachedImg: 'صورة',
    attPrefix: '[أرفق المستخدم ',
    attNamed: ' باسم «',
    attNoVision: '» لكن هذا النموذج لا يستطيع قراءة الصور.]',
    whatSee: 'ما الذي تراه في المرفق؟',
    chipWrite: 'ساعدني في الكتابة',
    chipExplain: 'اشرح لي موضوعاً',
    chipCode: 'اكتب كوداً',
    chipSum: 'لخّص نصاً',
    chipWriteP: 'اكتب لي رسالة بريد إلكتروني احترافية بخصوص ',
    chipExplainP: 'اشرح لي ببساطة ',
    chipCodeP: 'اكتب لي كود ',
    chipSumP: 'لخّص لي النص التالي: '
  },
  en: {
    rcUsing: 'is using',
    rcCreating: 'Creating',
    rcWriting: 'Writing file',
    rcEditing: 'Editing',
    rcWrote: 'Wrote file',
    rcChecking: 'Checking project',
    rcDeploying: 'Deploying',
    rcSearching: 'Searching for',
    rcReading: 'Reading',
    rcBrowsing: 'Browsing',
    rcShooting: 'Capturing',
    rcRunning: 'Running',
    rcScheduling: 'Scheduling',
    rcCalling: 'Calling',
    rcDrawing: 'Drawing',
    rcSaving: 'Saving',
    rcPlanning: 'Planning',
    rcThinking: 'Thinking about the next step',
    rcDone: 'done',
    actGen: 'Creating an image of ',
    actGenDone: 'Created an image: ',
    save: 'Save',
    edit: 'Edit',
    delete: 'Delete',
    actMem: 'Updating memory',
    actMemDone: 'Memory updated: ',
    actSkill: 'Opening the guide for ',
    actSkillDone: 'Reviewed the guide: ',
    actDocs: 'Searching your documents for ',
    actDocsDone: 'Searched your documents for ',
    creatingImage: 'Creating image',
    imgFiltered: 'This description was refused',
    imgFailed: 'Could not create the image',
    memSection: 'Memory',
    memTitle: 'Persistent memory',
    memSub: 'Remembers what matters across chats',
    memManage: 'Manage memory',
    memUnit: ' facts',
    chunkUnit: ' chunks',
    kcharUnit: 'k chars',
    memAddNew: 'Add a fact',
    memAddSub: 'Write something it should always remember',
    memAddPh: 'Example: I am a software engineer and prefer short answers',
    memEmpty: 'Nothing saved yet. It will add what matters as you talk.',
    memClearAll: 'Clear all memory',
    memCleared: 'Memory cleared',
    docsTitle: 'Indexed documents',
    docsSub: 'Long files searched by meaning',
    docsEmpty: 'No indexed documents yet.',
    docsClearAll: 'Delete indexes',
    appName: 'rev',
    chat1: 'saved chat',
    chat2: 'saved chats',
    chatFew: 'saved chats',
    chatMany: 'saved chats',
    src1: 'source',
    src2: 'sources',
    srcFew: 'sources',
    srcMany: 'sources',
    img1: 'image',
    img2: 'images',
    imgFew: 'images',
    imgMany: 'images',
    vid1: 'video',
    vid2: 'videos',
    vidFew: 'videos',
    vidMany: 'videos',
    appOnly: 'Available inside the app only',
    fileWord: 'File',
    pickHint: 'Pick a provider, then the model you want to chat with.',
    modelCount: 'Available models: ',
    openLink: 'Open link',
    savedTo: 'Saved to Downloads',
    newChat: 'New chat',
    searchChats: 'Search chats',
    library: 'Library',
    notebooks: 'Notebooks',
    settings: 'Settings',
    user: 'User',
    search: 'Search',
    welcome: 'How can I help you?',
    ask: 'Ask anything',
    web: 'Search',
    think: 'Think',
    noVision: 'This model cannot read images',
    changeModel: 'Change model',
    ok: 'OK',
    cancel: 'Cancel',
    today: 'Today',
    yesterday: 'Yesterday',
    last7: 'Previous 7 days',
    last30: 'Previous 30 days',
    older: 'Older',
    foldersTitle: 'Projects',
    newFolder: 'New project',
    folderName: 'Project name',
    moveToFolder: 'Move to project',
    noFolder: 'No project',
    folderCreated: 'Project created',
    folderDeleted: 'Project deleted',
    deleteFolder: 'Delete project',
    folderWarn: 'Chats are kept and return to the main list.',
    renameFolder: 'Rename project',
    folderEmpty: 'No chats in this project yet.',
    chatMoved: 'Chat moved',
    chatCount: ' chats',
    noResults: 'No results',
    noChats: 'No chats yet.<br>Start a new conversation.',
    retry: 'Try again',
    showThinkSteps: 'Show thinking steps',
    thinking: 'Thinking…',
    typing: 'Typing…',
    bytes: ' B',
    kb: ' KB',
    mb: ' MB',
    pagePdf: ' pages · PDF',
    remove: 'Remove',
    maxAtts: 'Maximum ',
    attsWord: ' attachments',
    images: 'Photos',
    camera: 'Camera',
    filesWord: 'Files',
    preparing: 'Preparing attachments…',
    noAnswer: 'No response from the model. Try again or pick another model.',
    partialNote: 'The reply stopped early.',
    diag: 'Diagnostics',
    crashTitle: 'Last crash report',
    crashSub: 'Tap to copy the report and send it to the developer',
    crashCopied: 'Report copied',
    voiceNA: 'Voice input is not available in this build',
    codeCopied: 'Code copied',
    copied: 'Copied',
    speakNA: 'Text to speech is not available in this build',
    thanksUp: 'Thanks for your feedback',
    thanksDown: 'Thanks, we will improve',
    libraryNA: 'Library is not available in this build',
    rename: 'Rename',
    share: 'Share',
    del: 'Delete',
    renameChat: 'Rename chat',
    chatName: 'Chat name',
    renamed: 'Renamed',
    meLabel: 'Me: ',
    aiLabel: 'AI: ',
    deleteChat: 'Delete chat',
    willDelete: 'This will permanently delete “',
    permanently: '”.',
    chatDeleted: 'Chat deleted',
    chooseProvider: 'Choose a provider',
    currentModel: 'Current model: ',
    modeChatOn: 'Chat mode',
    modeAgentOn: 'Agent mode — full tools and tasks',
    agentNeedsApk: 'Agent mode needs version 1.50 or newer. Your installed build is older, and the agent layer lives inside the app package itself, so an over-the-air update cannot reach it. Install the new package and try again.',
    agentBadge: 'rev machine',
    providerNote: 'Pick a provider, then the model you want to talk to.',
    models: 'Models',
    loadingModels: 'Loading models…',
    readsImages: 'Reads images',
    availableCount: 'Available models: ',
    selected: 'Selected ',
    account: 'Account',
    name: 'Name',
    nameSub: 'How the assistant addresses you',
    yourName: 'Your name',
    modelSection: 'Model',
    defaultModel: 'Default model',
    showThinking: 'Show thinking steps',
    showThinkingSub: 'Display the model reasoning before the answer',
    custom: 'Customisation',
    instrPh: 'Example: always answer concisely and in plain English.',
    instrHint: 'Instructions sent with every chat to guide the answers.',
    appearance: 'Appearance',
    small: 'Small',
    medium: 'Medium',
    large: 'Large',
    theme: 'Theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeAuto: 'Auto',
    haptics: 'Haptics',
    hapticsSub: 'Light touch feedback',
    language: 'Language',
    fontSize: 'Text size',
    instrTitle: 'Custom instructions',
    languageSub: 'App interface language',
    arabic: 'العربية',
    english: 'English',
    data: 'Data',
    deleteAll: 'Delete all chats',
    savedChats: ' saved chats',
    version: 'Version 1.10',
    uiRev: 'UI update ',
    otaReady: 'Update downloaded — reopen the app to apply it',
    poweredBy: 'Powered by Anthropic and NVIDIA models',
    willDeleteN: 'This will permanently delete ',
    chatsPermanently: ' chats. This cannot be undone.',
    deleteAllBtn: 'Delete all',
    allDeleted: 'All chats deleted',
    avatarLetter: 'Z',
    tools: 'Tools',
    webSearch: 'Web search',
    webSearchSub: 'Let the model search the web, images and build files',
    extThinking: 'Extended thinking',
    extThinkingSub: 'The model reasons step by step before answering',
    actSearch: 'Searching for ',
    actSearchDone: 'Searched for ',
    actImage: 'Looking for images of ',
    actImageDone: 'Found images of ',
    actVideo: 'Looking for videos of ',
    actVideoDone: 'Found videos of ',
    actRead: 'Reading ',
    actReadDone: 'Read ',
    actBrowse: 'Browsing ',
    actBrowseDone: 'Browsed ',
    opClick: 'Clicking ',
    opClickDone: 'Clicked ',
    opType: 'Typing ',
    opTypeDone: 'Typed ',
    opScroll: 'Scrolling the page',
    opScrollDone: 'Scrolled the page',
    opBack: 'Going back',
    opBackDone: 'Went back',
    opReload: 'Reloading the page',
    opReloadDone: 'Reloaded the page',
    actShot: 'Screenshot — ',
    actShotDone: 'Screenshot — ',
    browser: 'Browser',
    browserSub: 'Opens sites, clicks, types and sends you screenshots',
    opFill: 'Filling the form',
    opFillDone: 'Filled the form',
    opLogin: 'Opening the sign in page of',
    opLoginDone: 'Signed in to',
    actLoop: 'Stopped a repeating reply',
    browseOn: 'Browser enabled',
    browseOff: 'Browser disabled',
    actFile: 'Creating ',
    actFileDone: 'Created ',
    actFileFail: 'Could not create ',
    actFRead: 'Reading file ',
    actFReadDone: 'Read file ',
    actEdit: 'Editing ',
    actEditDone: 'Edited ',
    actDel: 'Deleting ',
    actDelDone: 'Deleted ',
    actBuild: 'Setting up ',
    actBuildDone: 'Set up ',
    actWrite: 'Writing ',
    actWriteDone: 'Wrote ',
    actCheck: 'Checking ',
    actCheckDone: 'Checked ',
    actDeploy: 'Deploying ',
    actDeployDone: 'Deployed ',
    actArt: 'Preparing image ',
    actArtDone: 'Prepared image ',
    actShotPage: 'Capturing the page',
    actShotPageDone: 'Captured the page',
    rcIllustrating: 'Preparing image',
    rcWaiting: 'Waiting for the model',
    rcSlow: 'Slow connection',
    rcDeep: 'Reading the whole task context',
    inSources: ' across web sources…',
    srcCount: ' sources',
    imgCount: ' images',
    vidCount: ' videos',
    download: 'Download',
    saveFile: 'Save to Downloads',
    openFile: 'Open in another app',
    previewFile: 'Preview',
    loadingPreview: 'Building preview…',
    noPreview: 'No preview available for this format',
    moreImages: 'more',
    webOn: 'Web search enabled',
    webOff: 'Web search disabled',
    thinkOn: 'Thinking enabled',
    thinkOff: 'Thinking disabled',
    sysPrompt: 'Always reply in the same language the user writes in.',
    sysName: ' The user name is ',
    titlePrompt: 'Give a very short title (2 to 5 words) summarising this conversation. Reply with the title only, no quotes and no explanation.',
    attachedPdf: 'a PDF file',
    attachedImg: 'an image',
    attPrefix: '[The user attached ',
    attNamed: ' named “',
    attNoVision: '” but this model cannot read images.]',
    whatSee: 'What do you see in the attachment?',
    chipWrite: 'Help me write',
    chipExplain: 'Explain a topic',
    chipCode: 'Write code',
    chipSum: 'Summarise text',
    chipWriteP: 'Write a professional email about ',
    chipExplainP: 'Explain simply ',
    chipCodeP: 'Write code for ',
    chipSumP: 'Summarise the following text: '
  }
};

var LANG = 'ar';
function T(k) {
  var d = I18N[LANG] || I18N.ar;
  return (d[k] !== undefined) ? d[k] : (I18N.ar[k] !== undefined ? I18N.ar[k] : k);
}
function isRtl() { return LANG !== 'en'; }

function applyLang() {
  var rtl = isRtl();
  document.documentElement.setAttribute('lang', rtl ? 'ar' : 'en');
  document.documentElement.setAttribute('dir', rtl ? 'rtl' : 'ltr');
  document.title = T('appName');
  var nodes = $$('[data-i18n]');
  for (var i = 0; i < nodes.length; i++) {
    nodes[i].textContent = T(nodes[i].getAttribute('data-i18n'));
  }
  var phs = $$('[data-i18n-ph]');
  for (var j = 0; j < phs.length; j++) {
    phs[j].setAttribute('placeholder', T(phs[j].getAttribute('data-i18n-ph')));
  }
}

/* ------------------------------------------------------------------ الجسر */

var NATIVE = (typeof window.Native !== 'undefined' && window.Native && window.Native.send) ? window.Native : null;

var Bridge = {
  send: function (payload) {
    if (NATIVE) { NATIVE.send(JSON.stringify(payload)); return; }
    devSend(payload);
  },
  stop: function (id) {
    if (NATIVE) { NATIVE.stop(id); return; }
    devStop(id);
  },
  models: function (provider, reqId) {
    if (NATIVE) { NATIVE.models(provider, reqId); return; }
    devModels(provider, reqId);
  },
  copy: function (text) {
    if (NATIVE) { NATIVE.copy(text); return; }
    try { navigator.clipboard.writeText(text); } catch (e) {}
  },
  share: function (text) {
    if (NATIVE) { NATIVE.share(text); return; }
  },
  /* لقطة المهمة التي ظلّت تعمل بعد إغلاق الشاشة، وإقرار استهلاكها */
  resume: function () {
    if (NATIVE && NATIVE.resume) { return NATIVE.resume(); }
    return '{}';
  },
  resumeDone: function () {
    if (NATIVE && NATIVE.resumeDone) NATIVE.resumeDone();
  },
  memList: function (cb) {
    if (NATIVE && NATIVE.memList) { NATIVE.memList(nreqId(cb)); return; }
    cb(window.__MEMSEED || { on: true, items: [] });
  },
  memAdd: function (t) { if (NATIVE && NATIVE.memAdd) NATIVE.memAdd(t); },
  memDel: function (id) { if (NATIVE && NATIVE.memDel) NATIVE.memDel(id); },
  memClear: function () { if (NATIVE && NATIVE.memClear) NATIVE.memClear(); },
  memToggle: function (on) { if (NATIVE && NATIVE.memToggle) NATIVE.memToggle(!!on); },
  docsList: function (cb) {
    if (NATIVE && NATIVE.docsList) { NATIVE.docsList(nreqId(cb)); return; }
    cb(window.__DOCSEED || []);
  },
  docsClear: function () { if (NATIVE && NATIVE.docsClear) NATIVE.docsClear(); },
  imgSave: function (u) {
    if (NATIVE && NATIVE.imgSave) { NATIVE.imgSave(u); return; }
    try { window.open(u, '_blank'); } catch (e) {}
  },
  imgShare: function (u) { if (NATIVE && NATIVE.imgShare) NATIVE.imgShare(u); },
  haptic: function (ms) {
    if (!S.settings.haptics) return;
    if (NATIVE) { NATIVE.haptic(ms || 12); return; }
    if (navigator.vibrate) navigator.vibrate(ms || 12);
  },
  pick: function (kind) {
    if (NATIVE && NATIVE.pick) { NATIVE.pick(kind); return; }
    devPick(kind);
  },
  openUrl: function (u) {
    if (NATIVE && NATIVE.openUrl) { NATIVE.openUrl(u); return; }
    try { window.open(u, '_blank'); } catch (e) {}
  },
  fileSave: function (id) {
    if (NATIVE && NATIVE.fileSave) { NATIVE.fileSave(id); return; }
    toast(T('appOnly'));
  },
  fileShare: function (id) {
    if (NATIVE && NATIVE.fileShare) { NATIVE.fileShare(id); return; }
    toast(T('appOnly'));
  },
  fileOpen: function (id) {
    if (NATIVE && NATIVE.fileOpen) { NATIVE.fileOpen(id); return; }
    toast(T('appOnly'));
  },
  filePreview: function (id, reqId) {
    if (NATIVE && NATIVE.filePreview) { NATIVE.filePreview(id, reqId); return; }
    devPreview(id, reqId);
  },
  imageData: function (id, reqId) {
    if (NATIVE && NATIVE.imageData) { NATIVE.imageData(id, reqId); return; }
    var st = devStore[id];
    setTimeout(function () { window.__imageData(reqId, st ? st.data : ''); }, 10);
  }
};

/* وضع التطوير: يُستخدم فقط عند فتح الواجهة خارج التطبيق */
function devSend(p) {
  if (p.messages) {
    p = JSON.parse(JSON.stringify(p));
    p.messages = devExpand(p.messages, p.provider);
  }
  fetch('/__dev/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p)
  }).then(function (r) {
    var reader = r.body.getReader(); var dec = new TextDecoder(); var buf = '';
    function pump() {
      return reader.read().then(function (res) {
        if (res.done) { return; }
        buf += dec.decode(res.value, { stream: true });
        var lines = buf.split('\n'); buf = lines.pop();
        for (var i = 0; i < lines.length; i++) {
          var l = lines[i].trim(); if (!l) continue;
          try { var ev = JSON.parse(l); window.__stream(ev.id, ev.type, ev.data); } catch (e) {}
        }
        return pump();
      });
    }
    return pump();
  }).catch(function (e) { window.__stream(p.id, 'error', T('connFail') + e); });
}
function devStop(id) { fetch('/__dev/stop?id=' + encodeURIComponent(id)); }
function devModels(provider, reqId) {
  fetch('/__dev/models?provider=' + provider).then(function (r) { return r.text(); })
    .then(function (t) { window.__models(reqId, t); })
    .catch(function () { window.__models(reqId, '{"error":"offline"}'); });
}

/* مخزن المرفقات في وضع المعاينة: البيانات الكاملة تبقى في الذاكرة هنا،
   أما داخل التطبيق فهي محفوظة في مجلد خاص على مستوى النظام. */
var devStore = {};
var TEXT_EXT = ('txt,md,markdown,csv,tsv,json,xml,yaml,yml,ini,cfg,conf,log,html,htm,' +
  'css,js,ts,jsx,tsx,java,kt,py,rb,go,rs,c,h,cpp,hpp,cs,php,sh,bat,sql,swift,dart,' +
  'gradle,properties,srt,vtt,tex').split(',');

function devPick(kind) {
  var inp = $('#devFile');
  inp.setAttribute('accept', kind === 'image' || kind === 'camera' ? 'image/*' : '');
  inp.value = '';
  inp.click();
}

function devReadFiles(files) {
  if (!files || !files.length) { window.__attach('[]'); return; }
  window.__attachBusy(files.length);
  var out = [];
  var left = files.length;
  function done() { if (--left === 0) window.__attach(JSON.stringify(out)); }
  for (var i = 0; i < files.length; i++) {
    (function (f, idx) {
      var id = 'a' + Date.now().toString(36) + idx + Math.random().toString(36).slice(2, 6);
      var dot = f.name.lastIndexOf('.');
      var ext = dot >= 0 ? f.name.slice(dot + 1).toLowerCase() : '';
      if (f.type.indexOf('image/') === 0) {
        devShrink(f, function (full, thumb, w, h) {
          devStore[id] = { kind: 'image', data: full };
          out[idx] = { id: id, kind: 'image', name: f.name, size: f.size, w: w, h: h, thumb: thumb };
          done();
        }, function () { out[idx] = { error: T('imgDecodeFail'), name: f.name }; done(); });
        return;
      }
      if (f.type.indexOf('text/') === 0 || TEXT_EXT.indexOf(ext) >= 0) {
        var fr = new FileReader();
        fr.onload = function () {
          var t = String(fr.result).slice(0, 60000);
          devStore[id] = { kind: 'text', data: t };
          out[idx] = { id: id, kind: 'text', name: f.name, size: f.size, chars: t.length };
          done();
        };
        fr.onerror = function () { out[idx] = { error: T('fileReadFail'), name: f.name }; done(); };
        fr.readAsText(f);
        return;
      }
      out[idx] = { error: ext === 'pdf' ? T('pdfAppOnly') : T('unsupported'), name: f.name };
      done();
    })(files[i], i);
  }
}

function devPreview(id, reqId) {
  fetch('/__dev/preview?id=' + encodeURIComponent(id))
    .then(function (r) { return r.text(); })
    .then(function (t) { window.__filePreview(reqId, t); })
    .catch(function () { window.__filePreview(reqId, '{"error":"offline"}'); });
}

function devShrink(file, ok, bad) {
  var url = URL.createObjectURL(file);
  var im = new Image();
  im.onload = function () {
    try {
      var full = devCanvas(im, 1400, 0.86);
      var thumb = devCanvas(im, 320, 0.7);
      URL.revokeObjectURL(url);
      ok(full, thumb, im.naturalWidth, im.naturalHeight);
    } catch (e) { bad(); }
  };
  im.onerror = function () { URL.revokeObjectURL(url); bad(); };
  im.src = url;
}

function devCanvas(im, edge, q) {
  var w = im.naturalWidth, h = im.naturalHeight;
  var k = Math.min(1, edge / Math.max(w, h));
  var cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w * k));
  cv.height = Math.max(1, Math.round(h * k));
  var cx = cv.getContext('2d');
  cx.fillStyle = '#fff';
  cx.fillRect(0, 0, cv.width, cv.height);
  cx.drawImage(im, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/jpeg', q);
}

/* يستبدل العناصر النائبة ببيانات حقيقية قبل الإرسال في وضع المعاينة */
function devExpand(messages, provider) {
  var anth = provider === 'anthropic';
  var out = [];
  for (var i = 0; i < messages.length; i++) {
    var m = messages[i];
    if (Object.prototype.toString.call(m.content) !== '[object Array]') { out.push(m); continue; }
    var parts = [];
    for (var k = 0; k < m.content.length; k++) {
      var p = m.content[k];
      if (!p.__att) { parts.push(p); continue; }
      var st = devStore[p.__att];
      if (!st) { parts.push({ type: 'text', text: '[تعذّر العثور على المرفق]' }); continue; }
      if (st.kind === 'text') {
        parts.push({ type: 'text', text: 'محتوى الملف «' + (p.fn || 'ملف') + '»:\n\n```\n' + st.data + '\n```' });
      } else if (anth) {
        parts.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg',
          data: String(st.data).replace(/^data:[^,]+,/, '') } });
      } else {
        parts.push({ type: 'image_url', image_url: { url: st.data } });
      }
    }
    out.push({ role: m.role, content: parts });
  }
  return out;
}

/* ------------------------------------------------------------------ الحالة */

var PROVIDERS = [
  { id: 'anthropic', name: 'انثروبيك', sub: 'نماذج Claude', letter: 'A', cls: 'logo-a' },
  { id: 'nvidia', name: 'نفيديا', sub: 'نماذج NIM المفتوحة', letter: 'N', cls: 'logo-n' }
];

var FALLBACK = {
  anthropic: [
    { id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', desc: 'توازن بين الذكاء والسرعة' },
    { id: 'claude-opus-5-5', name: 'Claude Opus 5.5', desc: 'الأقوى في المهام المعقدة' },
    { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', desc: 'الأسرع للمهام اليومية' }
  ],
  nvidia: [
    { id: 'nvidia/nemotron-3.5-lightning-30b-a3b', name: 'Nemotron 3.5 Lightning 30B A3B', desc: 'نفيديا' },
    { id: 'nvidia/nemotron-3-ultra-550b-a55b', name: 'Nemotron 3 Ultra 550B A55B', desc: 'نفيديا' },
    { id: 'nvidia/nemotron-3.5-bolt-e4b', name: 'Nemotron 3.5 Bolt E4B', desc: 'نفيديا' },
    { id: 'moonshotai/kimi-k3.1-pro', name: 'Kimi K3.1 Pro', desc: 'مونشوت' },
    { id: 'mistralai/mistral-large-4-1t-a52b', name: 'Mistral Large 4 1T A52B', desc: 'ميسترال' }
  ]
};

var DEFAULT_MODEL = { provider: 'anthropic', id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5' };

var S = {
  chats: [],
  folders: [],
  current: null,
  settings: {
    userName: 'المستخدم',
    instructions: '',
    model: DEFAULT_MODEL,
    fontSize: 'md',
    theme: 'light',
    showThinking: true,
    haptics: true,
    streaming: true,
    lang: 'ar',
    web: true,
    think: true,
    browse: true,
    glass: true,
    mode: 'chat'
  },
  modelCache: {}
};

var KEY = 'kw_state_v2';

function load() {
  try {
    var raw = localStorage.getItem(KEY);
    if (!raw) return;
    var d = JSON.parse(raw);
    if (d.chats) S.chats = d.chats;
    if (d.folders) S.folders = d.folders;
    if (d.settings) {
      for (var k in d.settings) {
        if (Object.prototype.hasOwnProperty.call(d.settings, k)) S.settings[k] = d.settings[k];
      }
    }
    if (!S.settings.model || !S.settings.model.id) S.settings.model = DEFAULT_MODEL;
  } catch (e) {}
}

var saveTimer = null;
function save() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(function () {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        chats: S.chats, folders: S.folders, settings: S.settings
      }));
    } catch (e) {}
  }, 180);
}

/* حفظ أثناء البثّ.
   الردّ الجاري وإجراءاته كانت تعيش في الذاكرة وحدها حتى ينتهي، فإذا قتل
   أندرويد عملية التطبيق — وهو ما يفعله حين تطول الخلفية — عاد المستخدم
   إلى محادثة بلا ردّ ولا إجراءات. تُكتب الآن كل ثانيتين. */
var liveSaveAt = 0, liveSaveTimer = null;
function saveLive() {
  var now = Date.now();
  if (now - liveSaveAt > 2000) {
    liveSaveAt = now;
    if (liveSaveTimer) { clearTimeout(liveSaveTimer); liveSaveTimer = null; }
    try {
      localStorage.setItem(KEY, JSON.stringify({
        chats: S.chats, folders: S.folders, settings: S.settings
      }));
    } catch (e) {}
    return;
  }
  if (liveSaveTimer) return;
  liveSaveTimer = setTimeout(function () {
    liveSaveTimer = null;
    saveLive();
  }, 2000 - (now - liveSaveAt));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* ------------------------------------------------------------- أدوات نصية */

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* تحويل صيغ LaTeX البسيطة إلى نص عربي مقروء */
function mathTxt(a) {
  a = a.replace(/\\(d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($2)/($3)');
  a = a.replace(/\\(text|mathrm|mathbf|operatorname)\s*\{([^{}]*)\}/g, '$2');
  a = a.replace(/\\times/g, '×').replace(/\\cdot/g, '·').replace(/\\div/g, '÷');
  a = a.replace(/\\pm/g, '±').replace(/\\approx/g, '≈').replace(/\\neq/g, '≠');
  a = a.replace(/\\leq/g, '≤').replace(/\\geq/g, '≥');
  a = a.replace(/\\le(?![a-zA-Z])/g, '≤').replace(/\\ge(?![a-zA-Z])/g, '≥');
  a = a.replace(/\\infty/g, '∞').replace(/\\sqrt/g, '√').replace(/\\pi/g, 'π');
  a = a.replace(/\\alpha/g, 'α').replace(/\\beta/g, 'β').replace(/\\theta/g, 'θ');
  a = a.replace(/\\lambda/g, 'λ').replace(/\\mu/g, 'μ').replace(/\\sigma/g, 'σ');
  a = a.replace(/\\sum/g, '∑').replace(/\\int/g, '∫').replace(/\\rightarrow|\\to/g, '→');
  a = a.replace(/\\left|\\right/g, '');
  a = a.replace(/\\,|\\;|\\!|\\:|\\quad|\\qquad/g, ' ');
  a = a.replace(/\^\{([^{}]*)\}/g, '^$1').replace(/_\{([^{}]*)\}/g, '_$1');
  a = a.replace(/\\\\/g, ' ').replace(/[{}]/g, '');
  return a.replace(/\s+/g, ' ').trim();
}
function delatex(s) {
  s = s.replace(/\\\[([\s\S]{1,600}?)\\\]/g, function (m, a) { return mathTxt(a); });
  s = s.replace(/\\\(([\s\S]{1,400}?)\\\)/g, function (m, a) { return mathTxt(a); });
  s = s.replace(/\$\$([\s\S]{1,600}?)\$\$/g, function (m, a) { return mathTxt(a); });
  s = s.replace(/\$([^$\n]{1,160})\$/g, function (m, a) { return mathTxt(a); });
  return s;
}
function delatexSafe(s) {
  var parts = String(s).split(/(`[^`\n]*`)/);
  for (var i = 0; i < parts.length; i++) { if (i % 2 === 0) parts[i] = delatex(parts[i]); }
  return parts.join('');
}

function inline(s) {
  s = esc(s);
  s = s.replace(/`([^`\n]+)`/g, function (m, c) { return '<code class="inline">' + c + '</code>'; });
  s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  // صورة ماركداون: يكتبها النموذج أحياناً هكذا بدل إرسالها كوسيط،
  // وبلا هذه المعالجة تظهر للمستخدم كنصّ خام بين قوسين.
  s = s.replace(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+|data:image\/[a-z+]+;base64,[^\s)]+)\)/g,
      function (m, alt, u) {
        return '<img class="mdimg" src="' + u + '" data-gen="' + u + '" alt="' + alt + '">';
      });
  // الرابط لاتيني داخل فقرة عربية: بلا عزل اتجاهي يرحّل محرف النهاية
  // (مثل «/») إلى أوّل السطر فيظهر الرابط مشوّهاً وغير قابل للنسخ بصرياً.
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" dir="ltr">$1</a>');
  /* الرابط الخام: النموذج لا يكتبه دائماً بصيغة ماركداون ولا يسبقه
     دائماً بمسافة. قياس فعلي: «الرابط:https://…» و«(https://…)»
     كانا يصلان كنصّ ميّت لا يُنقر — وهو ما يُفقد المستخدمَ ملفَّ APK
     بعد بناء ناجح. لذا تُقبل البادئات الشائعة، ويُقصّ الترقيم اللاصق
     بآخر الرابط لأن ابتلاعه يُفسد التوقيع فيُرفض التنزيل. */
  s = s.replace(/(^|[\s(（\[【:：،,])((?:https?:\/\/)[^\s<"'）】]+)/g,
      function (whole, pre, url) {
        var tail = '';
        var mm = url.match(/[)\]】.,،؛;:!؟?]+$/);
        if (mm) {
          tail = url.slice(url.length - mm[0].length);
          url = url.slice(0, url.length - mm[0].length);
        }
        if (!url || url.length < 12) return whole;
        return pre + '<a href="' + url + '" dir="ltr">' + url + '</a>' + tail;
      });
  return s;
}

/* ------------------------------------------------- حزمة إيموجي آيفون
 *
 * خطّ الإيموجي في أندرويد هو Noto، ولا سبيل لتبديله من داخل الويب لأن
 * خطّ آبل بصيغة sbix التي لا يقرأها محرّك العرض. الحل هو استبدال كل
 * تسلسل إيموجي في النصّ بصورة WebP من حزمة آبل، تماماً كما تفعل
 * المواقع التي توحّد شكل الإيموجي عبر الأنظمة.
 *
 * الملفات في emoji/ باسم تسلسل الرموز بأحرف صغيرة بلا محدّد الشكل
 * FE0F، والفهرس يصل في emoji-index.js كسلسلة مفاتيح مفصولة بفواصل.
 */

var EMOJI_MAP = null;   // تسلسل كامل ← موجود
var EMOJI_HEAD = null;  // أوّل رمز في أيّ تسلسل ← موجود
var EMOJI_TXT = null;   // رمز مفرد يعرضه يونيكود نصّاً ما لم يتبعه FE0F

/* محارف لا تبدأ بها أيّ حزمة، لكنها تلحق: الوصل الصفري ومحدّد الشكل
   ودرجات البشرة والمفاتيح الرقمية ورايات العَلَم. */
var EMOJI_HINT = /[\u00A9\u00AE\u203C\u2049\u2122\u2139\u2194-\u21AA\u231A-\u23FA\u24C2\u25AA-\u25FE\u2600-\u27BF\u2934\u2935\u2B00-\u2BFF\u20E3\u3030\u303D\u3297\u3299\uFE0F\uD800-\uDBFF]/;

/* عناصر لا يُستبدل داخلها: الكود يجب أن يبقى كما كتبه النموذج حرفاً بحرف. */
var EMOJI_SKIP = { CODE: 1, PRE: 1, SCRIPT: 1, STYLE: 1, TEXTAREA: 1, KBD: 1, SAMP: 1 };

function emojiInit() {
  if (EMOJI_MAP) return true;
  if (!window.EMOJI_KEYS) return false;
  EMOJI_MAP = {};
  EMOJI_HEAD = {};
  EMOJI_TXT = {};
  var a = window.EMOJI_KEYS.split(',');
  for (var i = 0; i < a.length; i++) {
    var k = a[i];
    if (!k) continue;
    EMOJI_MAP[k] = 1;
    var d = k.indexOf('-');
    EMOJI_HEAD[d < 0 ? k : k.slice(0, d)] = 1;
  }
  var b = (window.EMOJI_TEXT || '').split(',');
  for (i = 0; i < b.length; i++) if (b[i]) EMOJI_TXT[b[i]] = 1;
  return true;
}

/* نقطة الرمز عند موضع ما وعدد وحدات UTF-16 التي تشغلها. */
function emojiCp(s, i) {
  var c = s.charCodeAt(i);
  if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length) {
    var d = s.charCodeAt(i + 1);
    if (d >= 0xDC00 && d <= 0xDFFF) {
      return [(c - 0xD800) * 0x400 + (d - 0xDC00) + 0x10000, 2];
    }
  }
  return [c, 1];
}

/* أسماء الملفات تتبع اصطلاح الحزمة: ست عشري بأربع خانات على الأقل.
   بدون التصفير تفشل المفاتيح الرقمية ‎0031-20e3‎ ورمزا ‎00a9‎ و‎00ae‎. */
function emojiHex(cp) {
  var h = cp.toString(16);
  while (h.length < 4) h = '0' + h;
  return h;
}

/**
 * أطول تسلسل إيموجي يبدأ عند الموضع i.
 * يرجع [مفتاح الملف, عدد الوحدات المستهلكة] أو null.
 * المطابقة من الأطول للأقصر كي تسبق التسلسلات المركّبة أجزاءها،
 * فعائلة بوصل صفري لا تتفكّك إلى أشخاص منفصلين.
 */
function emojiMatch(s, i) {
  var first = emojiCp(s, i);
  if (!EMOJI_HEAD[emojiHex(first[0])]) return null;

  var cps = [], units = [], p = i;
  while (p < s.length && cps.length < 10) {
    var r = emojiCp(s, p);
    cps.push(r[0]);
    units.push(r[1]);
    p += r[1];
  }

  for (var len = cps.length; len >= 1; len--) {
    var parts = [], used = 0, vs = false, j;
    for (j = 0; j < len; j++) {
      used += units[j];
      if (cps[j] === 0xFE0F) { vs = true; continue; }
      parts.push(emojiHex(cps[j]));
    }
    if (!parts.length) continue;

    /* رمز مفرد يعرضه يونيكود نصّاً — مثل © و♥ و▪ — لا يلوّنه آيفون
       إلا بمحدّد شكل صريح، فنتركه محرفاً عادياً كما يفعل الجهاز. */
    if (parts.length === 1 && !vs && EMOJI_TXT[parts[0]]) continue;

    if (EMOJI_MAP[parts.join('-')]) return [parts.join('-'), used];

    // لا صورة لهذه الدرجة من البشرة: نعرض الرمز المحايد بدل خلط حزمتين
    var bare = [];
    for (j = 0; j < parts.length; j++) {
      var v = parseInt(parts[j], 16);
      if (v >= 0x1F3FB && v <= 0x1F3FF) continue;
      bare.push(parts[j]);
    }
    if (bare.length && bare.length !== parts.length && EMOJI_MAP[bare.join('-')]) {
      return [bare.join('-'), used];
    }
  }
  return null;
}

/* يستبدل الإيموجي داخل عقدة نصّية واحدة بصور، ويترك بقية النصّ كما هو. */

/* إن تعذّر تحميل الصورة لأيّ سبب نُعيد المحرف الأصلي بدل أيقونة كسر. */
function emojiFail() {
  var txt = document.createTextNode(this.getAttribute('alt') || '');
  if (this.parentNode) this.parentNode.replaceChild(txt, this);
}

function emojifyText(node) {
  var s = node.nodeValue;
  if (!s || !EMOJI_HINT.test(s)) return;
  var frag = null, last = 0, i = 0;
  while (i < s.length) {
    var m = emojiMatch(s, i);
    if (m) {
      if (!frag) frag = document.createDocumentFragment();
      if (i > last) frag.appendChild(document.createTextNode(s.slice(last, i)));
      var img = document.createElement('img');
      img.className = 'emj';
      img.src = 'emoji/' + m[0] + '.webp';
      img.alt = s.slice(i, i + m[1]);
      img.setAttribute('draggable', 'false');
      img.onerror = emojiFail;
      frag.appendChild(img);
      i += m[1];
      last = i;
    } else {
      i += emojiCp(s, i)[1];
    }
  }
  if (!frag) return;
  if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
  node.parentNode.replaceChild(frag, node);
}

/**
 * يحوّل كل إيموجي داخل عنصر إلى صور حزمة آيفون.
 * يعمل على شجرة العرض لا على نصّ HTML، فلا يلمس الوسوم ولا السمات
 * ولا يكسر رابطاً أو صورة، ويتخطّى الكود المقتبس.
 */
function emojify(root) {
  if (!root || !emojiInit()) return;
  if (!document.createTreeWalker) return;
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
  var list = [], n;
  while ((n = w.nextNode())) {
    if (!n.nodeValue || !EMOJI_HINT.test(n.nodeValue)) continue;
    var skip = false, par = n.parentNode;
    while (par && par !== root) {
      if (EMOJI_SKIP[par.nodeName]) { skip = true; break; }
      par = par.parentNode;
    }
    if (!skip) list.push(n);
  }
  for (var i = 0; i < list.length; i++) emojifyText(list[i]);
}

var cbSeq = 0;
function md(src) {
  if (!src) return '';
  /* النموذج يلصق أحياناً عنصر قائمة بآخر سطرٍ سبقه: «…معي».- style.css».
     بلا هذا الفصل يبتلع العنصرُ الأولُ الثانيَ فيظهران صفّاً مشوّهاً.
     الشرط ضيّق عمداً: نهاية جملة، ثم شرطة، ثم مسافة، ثم حرف. */
  src = src.replace(/([.!?؟:»\)])-\s+(?=\S)/g, '$1\n- ');
  var fences = (src.match(/```/g) || []).length;
  if (fences % 2 === 1) src = src + '\n```';

  var blocks = [];
  src = src.replace(/```[ \t]*([a-zA-Z0-9_+#.-]*)[ \t]*\n?([\s\S]*?)```/g, function (m, lang, code) {
    blocks.push({ lang: lang || '', code: code.replace(/\n$/, '') });
    return '\u0001CB' + (blocks.length - 1) + '\u0001';
  });

  src = delatexSafe(src);

  var lines = src.split('\n');
  var out = [];
  var i = 0;

  function flushPara(buf) {
    if (buf.length) out.push('<p dir="auto">' + inline(buf.join('\n')).replace(/\n/g, '<br>') + '</p>');
    return [];
  }

  var para = [];
  while (i < lines.length) {
    var ln = lines[i];
    var t = ln.trim();

    var cb = t.match(/^\u0001CB(\d+)\u0001$/);
    if (cb) {
      para = flushPara(para);
      var b = blocks[parseInt(cb[1], 10)];
      var cid = 'cb' + (cbSeq++);
      out.push(
        '<div class="codeblock"><div class="cb-head"><span>' + esc(b.lang || 'code') + '</span>' +
        '<button class="cb-copy" data-copy="' + cid + '"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 012-2h8"></path></svg>نسخ</button></div>' +
        '<pre id="' + cid + '">' + esc(b.code) + '</pre></div>'
      );
      i++; continue;
    }

    if (t === '') { para = flushPara(para); i++; continue; }

    var h = t.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      para = flushPara(para);
      var lv = Math.min(h[1].length, 4);
      out.push('<h' + lv + ' dir="auto">' + inline(h[2]) + '</h' + lv + '>');
      i++; continue;
    }

    if (/^(---+|\*\*\*+|___+)$/.test(t)) { para = flushPara(para); out.push('<hr>'); i++; continue; }

    if (/^>\s?/.test(t)) {
      para = flushPara(para);
      var q = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) { q.push(lines[i].trim().replace(/^>\s?/, '')); i++; }
      out.push('<blockquote dir="auto">' + inline(q.join('\n')).replace(/\n/g, '<br>') + '</blockquote>');
      continue;
    }

    if (/^\|.*\|/.test(t) && i + 1 < lines.length && /^\|?[\s:-]+\|[\s:|-]*$/.test(lines[i + 1].trim())) {
      para = flushPara(para);
      var head = t.replace(/^\||\|$/g, '').split('|');
      i += 2;
      var rows = [];
      while (i < lines.length && /^\|/.test(lines[i].trim())) {
        rows.push(lines[i].trim().replace(/^\||\|$/g, '').split('|'));
        i++;
      }
      var th = head.map(function (c) { return '<th>' + inline(c.trim()) + '</th>'; }).join('');
      var tb = rows.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + inline(c.trim()) + '</td>'; }).join('') + '</tr>';
      }).join('');
      out.push('<div class="tbl-wrap"><table><thead><tr>' + th + '</tr></thead><tbody>' + tb + '</tbody></table></div>');
      continue;
    }

    var ulm = ln.match(/^(\s*)([-*+])\s+(.*)$/);
    var olm = ln.match(/^(\s*)(\d+)[.)]\s+(.*)$/);
    if (ulm || olm) {
      para = flushPara(para);
      var ordered = !!olm;
      var startNo = ordered ? parseInt(olm[2], 10) : 1;
      var items = [];
      while (i < lines.length) {
        var m2 = ordered ? lines[i].match(/^(\s*)(\d+)[.)]\s+(.*)$/) : lines[i].match(/^(\s*)([-*+])\s+(.*)$/);
        if (!m2) {
          if (lines[i].trim() !== '' && /^\s{2,}\S/.test(lines[i]) && items.length) {
            items[items.length - 1] += '\n' + lines[i].trim();
            i++; continue;
          }
          break;
        }
        items.push(m2[3]);
        i++;
      }
      var tag = ordered ? 'ol' : 'ul';
      var attr = (ordered && startNo > 1) ? ' start="' + startNo + '"' : '';
      out.push('<' + tag + attr + ' dir="auto">' + items.map(function (x) {
        return '<li>' + inline(x).replace(/\n/g, '<br>') + '</li>';
      }).join('') + '</' + tag + '>');
      continue;
    }

    para.push(ln);
    i++;
  }
  flushPara(para);
  return out.join('');
}

/* ------------------------------------------------------------ عناصر الواجهة */

var app = $('#app');
var scroller = $('#scroller');
var thread = $('#thread');
var welcome = $('#welcome');
var input = $('#input');
var composer = $('#composer');
var btnSend = $('#btnSend');
var modelLabel = $('#modelLabel');
var toastEl = $('#toast');

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(function () { toastEl.classList.remove('show'); }, 1700);
}

/* نوافذ حوارية داخل التطبيق */
var dlg = $('#dlg'), dlgScrim = $('#dlgScrim');
var dlgCb = null;

function showDialog(opts) {
  $('#dlgTitle').textContent = opts.title || '';
  var p = $('#dlgText');
  if (opts.text) { p.textContent = opts.text; p.style.display = 'block'; }
  else { p.style.display = 'none'; }
  var inp = $('#dlgInput');
  if (opts.input !== undefined) {
    inp.style.display = 'block';
    inp.value = opts.input;
    inp.setAttribute('placeholder', opts.placeholder || '');
  } else {
    inp.style.display = 'none';
  }
  var ok = $('#dlgOk');
  ok.textContent = opts.okText || T('ok');
  if (opts.danger) ok.classList.add('danger'); else ok.classList.remove('danger');
  dlgCb = opts.onOk || null;
  dlg.classList.add('show');
  dlgScrim.classList.add('show');
  if (opts.input !== undefined) setTimeout(function () { inp.focus(); inp.select(); }, 160);
}
function hideDialog() {
  dlg.classList.remove('show');
  dlgScrim.classList.remove('show');
  dlgCb = null;
  input.blur();
}
$('#dlgCancel').addEventListener('click', hideDialog);
dlgScrim.addEventListener('click', hideDialog);
$('#dlgOk').addEventListener('click', function () {
  var cb = dlgCb;
  var v = $('#dlgInput').value;
  hideDialog();
  if (cb) cb(v);
});
$('#dlgInput').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') { e.preventDefault(); $('#dlgOk').click(); }
});

function icon(name, cls) {
  var p = {
    folder: '<path d="M3 7.5A2.5 2.5 0 015.5 5h3.2a2 2 0 011.5.7l1 1.1h7.3A2.5 2.5 0 0121 9.3v8.2a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 17.5z"></path>',
    book: '<path d="M6.5 4h10A1.5 1.5 0 0118 5.5v13a1.5 1.5 0 01-1.5 1.5h-10A1.5 1.5 0 015 18.5v-13A1.5 1.5 0 016.5 4z"></path><line x1="9" y1="4" x2="9" y2="20"></line><line x1="11.5" y1="9" x2="15.5" y2="9"></line><line x1="11.5" y1="13" x2="15.5" y2="13"></line>',
    folderAdd: '<path d="M3 7.5A2.5 2.5 0 015.5 5h3.2a2 2 0 011.5.7l1 1.1h7.3A2.5 2.5 0 0121 9.3v8.2a2.5 2.5 0 01-2.5 2.5h-13A2.5 2.5 0 013 17.5z"></path><line x1="12" y1="11" x2="12" y2="16"></line><line x1="9.5" y1="13.5" x2="14.5" y2="13.5"></line>',
    sparkles: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"></path><path d="M18 14.5l.8 2.1 2.2.9-2.2.9-.8 2.1-.8-2.1-2.2-.9 2.2-.9z"></path>',
    build: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"></path><polyline points="4 7.5 12 12 20 7.5"></polyline><line x1="12" y1="12" x2="12" y2="21"></line>',
    rocket: '<path d="M12 3c3.2 2 5 5.4 5 9l-2.6 2.6h-4.8L7 12c0-3.6 1.8-7 5-9z"></path><circle cx="12" cy="9.5" r="1.6"></circle><path d="M9.6 15.6L8 20l3-1.3M14.4 15.6L16 20l-3-1.3"></path>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 012-2h8"></path>',
    up: '<path d="M7 10v9a1 1 0 001 1h8.2a2 2 0 002-1.6l1.3-6.4A1.4 1.4 0 0017 10h-4V6a2 2 0 00-2-2l-4 6z"></path><rect x="3" y="10" width="4" height="10" rx="1"></rect>',
    down: '<path d="M17 14V5a1 1 0 00-1-1H7.8a2 2 0 00-2 1.6L4.5 12A1.4 1.4 0 007 14h4v4a2 2 0 002 2l4-6z"></path><rect x="17" y="4" width="4" height="10" rx="1"></rect>',
    refresh: '<path d="M20 11a8 8 0 10-2.3 6"></path><polyline points="20 5 20 11 14 11"></polyline>',
    share: '<path d="M12 16V4"></path><polyline points="8 8 12 4 16 8"></polyline><path d="M5 14v4.5A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5V14"></path>',
    speaker: '<path d="M5 9.5h3l4-3.5v12l-4-3.5H5z"></path><path d="M16 9a4 4 0 010 6"></path>',
    warn: '<path d="M12 4l9 16H3z"></path><path d="M12 10v4"></path><circle cx="12" cy="17" r=".6"></circle>',
    trash: '<polyline points="4 7 20 7"></polyline><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2"></path><path d="M6 7l1 13a1 1 0 001 1h8a1 1 0 001-1l1-13"></path>',
    pencil: '<path d="M16.5 3.5l4 4L8 20l-4.5.5L4 16z"></path>',
    chev: '<polyline points="9 6 15 12 9 18"></polyline>',
    check: '<polyline points="4 12.5 9.5 18 20 6.5"></polyline>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"></path><circle cx="4.5" cy="6" r="1.2"></circle><circle cx="4.5" cy="12" r="1.2"></circle><circle cx="4.5" cy="18" r="1.2"></circle>',
    user: '<circle cx="12" cy="8" r="4"></circle><path d="M4.5 20a7.5 7.5 0 0115 0"></path>',
    wave: '<path d="M4 11v2M8 7.5v9M12 4.5v15M16 7.5v9M20 11v2"></path>',
    userM: '<circle cx="12" cy="7.6" r="3.6"></circle><path d="M5.2 20a6.8 6.8 0 0113.6 0"></path><path d="M16.6 4.2l3.2-1.4-1.4 3.2"></path>',
    userF: '<circle cx="12" cy="7.6" r="3.6"></circle><path d="M5.2 20a6.8 6.8 0 0113.6 0"></path><path d="M12 11.4v4.2M10.1 13.6h3.8"></path>',
    sliders: '<line x1="4" y1="8" x2="20" y2="8"></line><line x1="4" y1="16" x2="20" y2="16"></line><circle cx="15" cy="8" r="2.4"></circle><circle cx="9" cy="16" r="2.4"></circle>',
    cpu: '<rect x="7" y="7" width="10" height="10" rx="2"></rect><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"></path>',
    type: '<polyline points="5 7 5 5 19 5 19 7"></polyline><line x1="12" y1="5" x2="12" y2="19"></line><line x1="9" y1="19" x2="15" y2="19"></line>',
    brain: '<path d="M9.5 4.5A3 3 0 006.6 8 3 3 0 005 10.8a3 3 0 001.8 2.8A3 3 0 009.5 19H12V4.5z"></path><path d="M14.5 4.5A3 3 0 0117.4 8a3 3 0 011.6 2.8 3 3 0 01-1.8 2.8A3 3 0 0114.5 19H12V4.5z"></path>',
    vibe: '<rect x="8" y="3" width="8" height="18" rx="2"></rect><line x1="4" y1="9" x2="4" y2="15"></line><line x1="20" y1="9" x2="20" y2="15"></line>',
    glass: '<rect x="3.2" y="5" width="17.6" height="14" rx="5.2"></rect><path d="M6.4 9.2a3.4 3.4 0 013.2-2.1"></path><circle cx="15.4" cy="14.2" r="1.5"></circle>',
    info: '<circle cx="12" cy="12" r="9"></circle><line x1="12" y1="11" x2="12" y2="16"></line><circle cx="12" cy="7.8" r="1"></circle>',
    stopc: '<rect x="7" y="7" width="10" height="10" rx="2"></rect>',
    image: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"></rect><circle cx="8.6" cy="10" r="1.7"></circle><path d="M4 17l4.8-4.6a1.6 1.6 0 012.3 0L20 19.5"></path>',
    camera: '<path d="M4 8.5h2.8L8.4 6h7.2l1.6 2.5H20a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1v-8a1 1 0 011-1z"></path><circle cx="12" cy="13" r="3.4"></circle>',
    file: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"></path><polyline points="14 3 14 8 19 8"></polyline>',
    x: '<line x1="6" y1="6" x2="18" y2="18"></line><line x1="18" y1="6" x2="6" y2="18"></line>',
    globe: '<circle cx="12" cy="12" r="9"></circle><path d="M3.2 9h17.6M3.2 15h17.6"></path><path d="M12 3a15 15 0 010 18a15 15 0 010-18z"></path>',
    play: '<circle cx="12" cy="12" r="9"></circle><path d="M10 8.6l5.4 3.4-5.4 3.4z" fill="currentColor" stroke="none"></path>',
    eye: '<path d="M2.2 12S5.8 5.8 12 5.8 21.8 12 21.8 12 18.2 18.2 12 18.2 2.2 12 2.2 12z"></path><circle cx="12" cy="12" r="3"></circle>',
    dl: '<path d="M12 4v11"></path><polyline points="7.5 10.5 12 15 16.5 10.5"></polyline><path d="M5 18.5h14"></path>',
    alert: '<path d="M12 4.6l8.4 14.6H3.6z"></path><line x1="12" y1="10" x2="12" y2="14"></line><circle cx="12" cy="16.6" r=".9" fill="currentColor" stroke="none"></circle>',
    browse: '<rect x="3" y="4.5" width="18" height="15" rx="2.4"></rect><path d="M3 9h18"></path><circle cx="6.4" cy="6.8" r=".9" fill="currentColor" stroke="none"></circle><circle cx="9.2" cy="6.8" r=".9" fill="currentColor" stroke="none"></circle>',
    shot: '<rect x="2.6" y="6.4" width="18.8" height="13" rx="2.4"></rect><path d="M8.6 6.4l1.5-2.4h3.8l1.5 2.4"></path><circle cx="12" cy="12.8" r="3.4"></circle>',
    lang: '<path d="M3.5 6.2h9"></path><path d="M8 4.2v2"></path><path d="M10.6 6.2c0 3.6-2.6 6.6-6.1 7.8"></path><path d="M6 10.1c.9 2 2.7 3.4 4.8 3.9"></path><path d="M12.4 20l4-9.6 4 9.6"></path><path d="M13.9 16.6h5"></path>'
    ,
    mcp: '<circle cx="12" cy="5.5" r="2.2"></circle><circle cx="5.5" cy="17" r="2.2"></circle><circle cx="18.5" cy="17" r="2.2"></circle><path d="M12 7.7v4.6M12 12.3L7.2 15.6M12 12.3l4.8 3.3"></path>',
    plug: '<rect x="3.6" y="3.6" width="7" height="7" rx="2.3"></rect>' +
          '<rect x="13.4" y="3.6" width="7" height="7" rx="2.3"></rect>' +
          '<rect x="3.6" y="13.4" width="7" height="7" rx="2.3"></rect>' +
          '<rect x="13.4" y="13.4" width="7" height="7" rx="2.3"></rect>',
    clock: '<circle cx="12" cy="12" r="8.6"></circle><polyline points="12 7 12 12 15.6 14"></polyline>',
    card: '<rect x="3.2" y="4.6" width="17.6" height="14.8" rx="3"></rect><line x1="3.2" y1="9.4" x2="20.8" y2="9.4"></line><line x1="7.4" y1="13.6" x2="13.2" y2="13.6"></line>',
    term: '<rect x="3" y="4.5" width="18" height="15" rx="2.4"></rect><polyline points="7.4 10 10 12.4 7.4 14.8"></polyline><line x1="12.4" y1="15" x2="16.6" y2="15"></line>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"></rect><path d="M5.5 11.5a6.5 6.5 0 0013 0"></path><line x1="12" y1="18" x2="12" y2="21"></line>',
    bolt: '<path d="M13 2 4.5 13H11l-1 9 8.5-11H12l1-9z"></path>',
    server: '<rect x="3" y="4" width="18" height="7" rx="2"></rect><rect x="3" y="13" width="18" height="7" rx="2"></rect><circle cx="7" cy="7.5" r=".9" fill="currentColor" stroke="none"></circle><circle cx="7" cy="16.5" r=".9" fill="currentColor" stroke="none"></circle>'
  };
  return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (p[name] || '') + '</svg>';
}

/* --------------------------------------------------------------- المحادثات */

function currentChat() {
  if (!S.current) return null;
  for (var i = 0; i < S.chats.length; i++) if (S.chats[i].id === S.current) return S.chats[i];
  return null;
}

/* المحادثة الفارغة تُظهر الترحيب في المنتصف، والمحادثة الجارية تلتصق بأسفل
   الشاشة فلا يبقى فراغ أبيض بينها وبين حقل الإدخال. */
function syncChatting() {
  var sc = $('#scroller');
  if (sc) sc.classList.toggle('chatting', welcome.classList.contains('hide'));
}

function newChat(silent) {
  S.current = null;
  thread.innerHTML = '';
  welcome.classList.remove('hide');
  syncChatting();
  renderSidebar();
  updateModelLabel();
  if (typeof pending !== 'undefined') { pending = []; attBusy = 0; renderAtts(); }
  if (!silent) { input.value = ''; autoGrow(); }
}

function ensureChat() {
  var c = currentChat();
  if (c) return c;
  c = {
    id: uid(),
    title: T('newChat'),
    model: { provider: S.settings.model.provider, id: S.settings.model.id, name: S.settings.model.name },
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  S.chats.unshift(c);
  S.current = c.id;
  welcome.classList.add('hide');
  syncChatting();
  return c;
}

function openChat(id) {
  S.current = id;
  var c = currentChat();
  thread.innerHTML = '';
  if (!c) { newChat(); return; }
  welcome.classList.add('hide');
  syncChatting();
  for (var i = 0; i < c.messages.length; i++) renderMessage(c.messages[i], true);
  updateModelLabel();
  pending = []; attBusy = 0; renderAtts();
  renderSidebar();
  closeDrawer();
  requestAnimationFrame(function () { scroller.scrollTop = scroller.scrollHeight; });
}

function groupLabel(ts) {
  var d = new Date(ts);
  var now = new Date();
  var day = 86400000;
  var t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (d.getTime() >= t0) return T('today');
  if (d.getTime() >= t0 - day) return T('yesterday');
  if (d.getTime() >= t0 - 7 * day) return T('last7');
  if (d.getTime() >= t0 - 30 * day) return T('last30');
  return T('older');
}

/* المجلدات (المشاريع): محادثة تنتمي لمجلد تختفي من القائمة العامة
   وتظهر داخله فقط، تماماً كما في مشاريع ChatGPT. */

var FVIEW = null;      /* معرّف المجلد المفتوح حالياً، أو null للقائمة العامة */

function folderById(id) {
  for (var i = 0; i < S.folders.length; i++) if (S.folders[i].id === id) return S.folders[i];
  return null;
}

function folderCount(id) {
  var n = 0;
  for (var i = 0; i < S.chats.length; i++) if (S.chats[i].folder === id) n++;
  return n;
}

function chatRowHtml(c) {
  return '<div class="chat-row' + (c.id === S.current ? ' active' : '') +
    '" data-id="' + c.id + '">' +
    '<span class="t">' + esc(c.title) + '</span>' +
    '<span class="more" data-more="' + c.id + '"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="5" cy="12" r="1.5"></circle><circle cx="12" cy="12" r="1.5"></circle><circle cx="19" cy="12" r="1.5"></circle></svg></span>' +
    '</div>';
}

function renderSidebar(filter) {
  var list = $('#chatList');
  var f = (filter || '').trim();
  var items = S.chats.slice().sort(function (a, b) { return b.updatedAt - a.updatedAt; });
  if (f) {
    items = items.filter(function (c) {
      if (c.title.indexOf(f) >= 0) return true;
      for (var i = 0; i < c.messages.length; i++) {
        if (String(c.messages[i].content).indexOf(f) >= 0) return true;
      }
      return false;
    });
  }

  /* داخل مجلد مفتوح */
  if (FVIEW && !f) {
    var fo = folderById(FVIEW);
    if (!fo) { FVIEW = null; renderSidebar(); return; }
    var inner = items.filter(function (c) { return c.folder === FVIEW; });
    var h = '<button class="fold-back" id="foldBack">' +
      '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 5 8 12 15 19"></polyline></svg>' +
      '<span>' + esc(fo.name) + '</span></button>';
    if (!inner.length) {
      h += '<div class="sb-empty">' + T('folderEmpty') + '</div>';
    } else {
      for (var q = 0; q < inner.length; q++) h += chatRowHtml(inner[q]);
    }
    list.innerHTML = h;
    var bk = $('#foldBack');
    if (bk) {
      bk.addEventListener('click', function () {
        FVIEW = null; Bridge.haptic(8); renderSidebar();
      });
    }
    return;
  }

  var html = '';

  /* كتلة المشاريع أعلى القائمة */
  if (!f) {
    html += '<div class="sb-group fold-head"><span>' + T('foldersTitle') + '</span>' +
      '<button class="fold-new" id="foldNew">' + icon('folderAdd', 'ic-sm') + '</button></div>';
    if (S.folders.length) {
      for (var k = 0; k < S.folders.length; k++) {
        var fo2 = S.folders[k];
        html += '<div class="fold-row" data-fold="' + fo2.id + '">' +
          '<span class="fic">' + icon('folder', 'ic-sm') + '</span>' +
          '<span class="t">' + esc(fo2.name) + '</span>' +
          '<span class="fn">' + folderCount(fo2.id) + '</span>' +
          '<span class="more" data-fmore="' + fo2.id + '"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="5" cy="12" r="1.5"></circle><circle cx="12" cy="12" r="1.5"></circle><circle cx="19" cy="12" r="1.5"></circle></svg></span>' +
          '</div>';
      }
    }
    items = items.filter(function (c) { return !c.folder || !folderById(c.folder); });
  }

  if (!items.length) {
    html += '<div class="sb-empty">' + (f ? T('noResults') : T('noChats')) + '</div>';
    list.innerHTML = html;
    bindFolderRows();
    return;
  }

  var last = '';
  for (var i = 0; i < items.length; i++) {
    var c = items[i];
    var g = groupLabel(c.updatedAt);
    if (g !== last) { html += '<div class="sb-group">' + g + '</div>'; last = g; }
    html += chatRowHtml(c);
  }
  list.innerHTML = html;
  bindFolderRows();
}

function bindFolderRows() {
  var nb = $('#foldNew');
  if (nb) {
    nb.addEventListener('click', function (e) {
      e.stopPropagation();
      Bridge.haptic(8);
      newFolder();
    });
  }
  $$('[data-fold]', $('#chatList')).forEach(function (r) {
    r.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-fmore]')) return;
      FVIEW = r.getAttribute('data-fold');
      Bridge.haptic(8);
      renderSidebar();
    });
  });
  $$('[data-fmore]', $('#chatList')).forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      folderMenu(b.getAttribute('data-fmore'), b);
    });
  });
}

function newFolder(afterId) {
  showDialog({
    title: T('newFolder'),
    input: '',
    placeholder: T('folderName'),
    onOk: function (v) {
      if (!v || !v.trim()) return;
      var fo = { id: 'f' + Date.now().toString(36), name: v.trim(), createdAt: Date.now() };
      S.folders.push(fo);
      if (afterId) {
        var c = chatById(afterId);
        if (c) c.folder = fo.id;
      }
      save();
      renderSidebar();
      toast(T('folderCreated'));
    }
  });
}

function folderMenu(id, anchor) {
  showMenu(anchor, [
    { k: 'ren', label: T('rename'), icon: 'pencil', run: function () {
        var fo = folderById(id);
        if (!fo) return;
        showDialog({
          title: T('renameFolder'), input: fo.name, placeholder: T('folderName'),
          onOk: function (v) {
            if (v && v.trim()) { fo.name = v.trim(); save(); renderSidebar(); toast(T('renamed')); }
          }
        });
      } },
    { k: 'del', label: T('del'), icon: 'trash', danger: true, run: function () {
        var fo = folderById(id);
        showDialog({
          title: T('deleteFolder'),
          text: (fo ? fo.name : '') + ' — ' + T('folderWarn'),
          okText: T('del'), danger: true,
          onOk: function () {
            S.folders = S.folders.filter(function (x) { return x.id !== id; });
            for (var i = 0; i < S.chats.length; i++) {
              if (S.chats[i].folder === id) S.chats[i].folder = null;
            }
            if (FVIEW === id) FVIEW = null;
            save();
            renderSidebar();
            toast(T('folderDeleted'));
          }
        });
      } }
  ]);
}

function chatById(id) {
  for (var i = 0; i < S.chats.length; i++) if (S.chats[i].id === id) return S.chats[i];
  return null;
}

/* ورقة اختيار المشروع لمحادثة بعينها */
function movePick(id) {
  var c = chatById(id);
  if (!c) return;
  sheetTitle.textContent = T('moveToFolder');
  sheet.classList.remove('has-back');
  var html = '<button class="opt' + (!c.folder ? ' sel' : '') + '" data-mv="">' +
    '<span class="logo logo-f">' + icon('list', 'ic-sm') + '</span>' +
    '<span class="txt"><span class="t1">' + T('noFolder') + '</span></span>' +
    icon('check', 'check') + '</button>';
  for (var i = 0; i < S.folders.length; i++) {
    var fo = S.folders[i];
    html += '<button class="opt' + (c.folder === fo.id ? ' sel' : '') + '" data-mv="' + fo.id + '">' +
      '<span class="logo logo-f">' + icon('folder', 'ic-sm') + '</span>' +
      '<span class="txt"><span class="t1">' + esc(fo.name) + '</span>' +
      '<span class="t2">' + folderCount(fo.id) + T('chatCount') + '</span></span>' +
      icon('check', 'check') + '</button>';
  }
  html += '<button class="opt" id="mvNew">' +
    '<span class="logo logo-f">' + icon('folderAdd', 'ic-sm') + '</span>' +
    '<span class="txt"><span class="t1">' + T('newFolder') + '</span></span></button>';
  sheetBody.innerHTML = html;
  sheetBody.scrollTop = 0;
  $$('[data-mv]', sheetBody).forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-mv');
      c.folder = v || null;
      save();
      closeSheet();
      renderSidebar();
      Bridge.haptic(8);
      toast(T('chatMoved'));
    });
  });
  var mn = $('#mvNew');
  if (mn) {
    mn.addEventListener('click', function () {
      closeSheet();
      newFolder(id);
    });
  }
}

/* ------------------------------------------------------------ عرض الرسائل */

function renderMessage(m, instant) {
  var el = document.createElement('div');
  el.className = 'msg ' + (m.role === 'user' ? 'msg-user' : 'msg-ai');
  el.setAttribute('data-id', m.id);

  /* الردود التي جاءت من آلة rev تحتفظ بشارتها بعد إعادة فتح المحادثة */
  if (m.role === 'assistant' && m.mode === 'agent') {
    el.setAttribute('data-mode', 'agent');
    markAgentBubble(el);
  }

  if (m.role === 'user') {
    if (m.atts && m.atts.length) {
      var wrap = document.createElement('div');
      wrap.className = 'msg-atts';
      var h = '';
      for (var ai = 0; ai < m.atts.length; ai++) {
        var a = m.atts[ai];
        if (a.kind === 'image' && a.thumb) {
          h += '<span class="mi' + (m.atts.length === 1 ? ' one' : '') + '" data-mai="' + ai + '">' +
            '<img src="' + a.thumb + '" alt=""></span>';
        } else {
          h += '<span class="mf"><span class="fic">' + attIcon(a) + '</span>' +
            '<span class="ftxt"><span class="fname">' + esc(a.name) + '</span>' +
            '<span class="fsub">' + esc(attSub(a)) + '</span></span></span>';
        }
      }
      wrap.innerHTML = h;
      el.appendChild(wrap);
    }
    var b = document.createElement('div');
    b.className = 'bubble';
    b.setAttribute('dir', 'auto');
    b.textContent = m.content;
    emojify(b);
    if (!m.content) b.style.display = 'none';
    el.appendChild(b);
    var ua = document.createElement('div');
    ua.className = 'uacts';
    ua.innerHTML =
      '<button class="act-btn" data-act="copy">' + icon('copy') + '</button>' +
      '<button class="act-btn" data-act="edit">' + icon('pencil') + '</button>';
    el.appendChild(ua);
  } else {
    el.innerHTML =
      (m.reasoning ? thinkHtml(m.reasoning, false) : '') +
      '<div class="body"></div>' +
      '<div class="actions">' +
        '<button class="act-btn" data-act="copy">' + icon('copy') + '</button>' +
        '<button class="act-btn" data-act="speak">' + icon('speaker') + '</button>' +
        '<button class="act-btn" data-act="up">' + icon('up') + '</button>' +
        '<button class="act-btn" data-act="down">' + icon('down') + '</button>' +
        '<button class="act-btn" data-act="regen">' + icon('refresh') + '</button>' +
        '<button class="act-btn" data-act="share">' + icon('share') + '</button>' +
      '</div>';
    var body = $('.body', el);
    if (m.error) {
      body.innerHTML = '<div class="err-box">' + esc(m.error) + '<br><span class="retry" data-act="regen">'+T('retry')+'</span></div>';
    } else {
      body.innerHTML = md(m.content);
      emojify(body);
      dlScan(body);
    }
    renderExtras(el, m);
    el.classList.add('done');
  }
  thread.appendChild(el);
  return el;
}

function thinkHtml(text, open) {
  return '<div class="think' + (open ? ' open' : '') + '">' +
    '<button class="think-head"><svg class="ic ic-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"></polyline></svg>' +
    '<span class="tlabel">' + T('showThinkSteps') + '</span></button>' +
    '<div class="think-body" dir="auto">' + esc(text) + '</div></div>';
}

function updateModelLabel() {
  /* الشريط العلوي لم يعد يعرض اسم النموذج — صار مبدّل وضعين. تبقى الدالة
     لأن مواضع كثيرة تستدعيها بعد تبديل المحادثة أو النموذج. */
  if (!modelLabel) return;
  var c = currentChat();
  var m = (c && c.model) ? c.model : S.settings.model;
  modelLabel.textContent = m.name || T('appName');
}

/* ---------------------------------------------------------------- المرفقات */

var MAX_ATTS = 8;
var pending = [];
var attBusy = 0;
var attsEl = $('#atts');
var visionWarn = $('#visionWarn');

/* النماذج التي تقرأ الصور لدى نفيديا (نسخة احتياطية إن لم تصل الصفة من الخادم) */
var NV_VISION = [
  'nvidia/nemotron-3.5-super-vl-120b-a12b',
  'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning',
  'nvidia/nemotron-3.5-bolt-e4b',
  'mistralai/mistral-large-4-1t-a52b',
  'minimaxai/minimax-m3.1-flash',
  'stepfun-ai/step-5-preview',
  'z-ai/glm-5.3-flash'
];

function fmtSize(n) {
  n = Number(n) || 0;
  if (n < 1024) return n + T('bytes');
  if (n < 1048576) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + T('kb');
  return (n / 1048576).toFixed(1) + T('mb');
}

function attExt(name) {
  var d = String(name || '').lastIndexOf('.');
  return d >= 0 ? String(name).slice(d + 1).toUpperCase().slice(0, 4) : T('fileWord');
}

function attSub(a) {
  if (a.kind === 'pdf') return (a.pages || 1) + T('pagePdf');
  return fmtSize(a.size) + ' · ' + attExt(a.name);
}

function attIcon(a) {
  return icon(a.kind === 'pdf' ? 'file' : 'file');
}

/* يعيد true إذا كان النموذج الحالي يقرأ الصور */
function modelVision() {
  var m = currentModel();
  if (!m) return false;
  var list = S.modelCache[m.provider];
  if (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === m.id && typeof list[i].vision === 'boolean') return list[i].vision;
    }
  }
  if (m.provider === 'anthropic') return true;
  return NV_VISION.indexOf(m.id) >= 0;
}

function hasImageAtt() {
  for (var i = 0; i < pending.length; i++) {
    if (pending[i].kind === 'image' || pending[i].kind === 'pdf') return true;
  }
  return false;
}

function updateVisionWarn() {
  /* المستخدم لم يعد يرى النماذج إطلاقاً، فلا يصحّ أن نطلب منه تغييرها.
     إن أرفق صورة ونموذجه الحالي لا يقرؤها نبدّل نحن تلقائياً إلى نموذج
     يقرأ الصور، ولا يظهر له تحذير ولا خيار. */
  if (hasImageAtt() && !modelVision()) {
    var c = currentChat();
    S.settings.model = DEFAULT_MODEL;
    if (c) c.model = { provider: DEFAULT_MODEL.provider, id: DEFAULT_MODEL.id, name: DEFAULT_MODEL.name };
    save();
  }
  visionWarn.classList.remove('show');
}

function renderAtts() {
  var html = '';
  for (var i = 0; i < pending.length; i++) {
    var a = pending[i];
    if (a.kind === 'image') {
      html += '<div class="att" data-ai="' + i + '">' +
        '<img class="att-img" src="' + a.thumb + '" alt="">' +
        '<button class="att-x" data-rm="' + i + '" aria-label="' + T('remove') + '">' + icon('x', 'ic-xs') + '</button>' +
        '</div>';
    } else {
      html += '<div class="att">' +
        '<div class="att-file"><span class="fic">' + attIcon(a) + '</span>' +
        '<span class="ftxt"><span class="fname">' + esc(a.name) + '</span>' +
        '<span class="fsub">' + esc(attSub(a)) + '</span></span></div>' +
        '<button class="att-x" data-rm="' + i + '" aria-label="' + T('remove') + '">' + icon('x', 'ic-xs') + '</button>' +
        '</div>';
    }
  }
  for (var b = 0; b < attBusy; b++) {
    html += '<div class="att busy"><span class="spin"></span></div>';
  }
  attsEl.innerHTML = html;
  if (pending.length || attBusy) attsEl.classList.add('show');
  else attsEl.classList.remove('show');
  composer.classList.toggle('has-text', !!(input.value.trim() || pending.length));
  updateVisionWarn();
}

attsEl.addEventListener('click', function (e) {
  var rm = e.target.closest ? e.target.closest('[data-rm]') : null;
  if (rm) {
    pending.splice(parseInt(rm.getAttribute('data-rm'), 10), 1);
    renderAtts();
    Bridge.haptic(8);
    return;
  }
  var it = e.target.closest ? e.target.closest('[data-ai]') : null;
  if (it) openLightbox(pending[parseInt(it.getAttribute('data-ai'), 10)]);
});


/* يستدعيها الجانب الأصلي فور اختيار الملفات لعرض مؤشر انتظار */
window.__attachBusy = function (n) {
  attBusy = Math.max(0, Number(n) || 0);
  renderAtts();
};

/* يستدعيها الجانب الأصلي بعد معالجة الملفات */
window.__attach = function (json) {
  attBusy = 0;
  var arr = [];
  try { arr = JSON.parse(json) || []; } catch (e) { arr = []; }
  var bad = '';
  var full = false;
  for (var i = 0; i < arr.length; i++) {
    var a = arr[i];
    if (!a) continue;
    if (a.error) { bad = a.error; continue; }
    if (pending.length >= MAX_ATTS) { full = true; break; }
    pending.push(a);
  }
  renderAtts();
  if (full) toast(T('maxAtts') + MAX_ATTS + T('attsWord'));
  else if (bad) toast(bad);
  else if (arr.length) Bridge.haptic(10);
  if (hasImageAtt() && !modelVision()) Bridge.haptic(14);
};

function attachMenu(anchor) {
  showMenu(anchor, [
    { k: 'img', label: T('images'), icon: 'image', run: function () { Bridge.pick('image'); } },
    { k: 'cam', label: T('camera'), icon: 'camera', run: function () { Bridge.pick('camera'); } },
    { k: 'file', label: T('filesWord'), icon: 'file', run: function () { Bridge.pick('file'); } },
    {
      k: 'web', label: T('web'), icon: 'globe', sep: true, on: !!S.settings.web,
      run: function () { toggleTool('web'); }
    },
    {
      k: 'think', label: T('think'), icon: 'brain', on: !!S.settings.think,
      run: function () { toggleTool('think'); }
    },
    {
      k: 'browse', label: T('browser'), icon: 'browse', on: !!S.settings.browse,
      run: function () { toggleTool('browse'); }
    },
    {
      k: 'mcp', label: T('mcp'), icon: 'mcp', sep: true,
      badge: mcpBadge(),
      run: function () { openSheet(mcpSheet); }
    }
  ]);
}

/* عدد الخوادم المتصلة، يظهر بجانب عنصر القائمة فيعرف المستخدم حالته
   دون فتح الورقة. */
function mcpBadge() {
  var list = mcpCache();
  if (!list.length) return '';
  var n = 0, i;
  for (i = 0; i < list.length; i++) {
    if (list[i].enabled && list[i].status === 'ok') n++;
  }
  return n ? String(n) : '';
}

/* تبديل أداة من قائمة زر + */
function toggleTool(key) {
  S.settings[key] = !S.settings[key];
  save();
  syncTools();
  Bridge.haptic(10);
  var msgs = {
    web: [T('webOn'), T('webOff')],
    think: [T('thinkOn'), T('thinkOff')],
    browse: [T('browseOn'), T('browseOff')]
  };
  toast(S.settings[key] ? msgs[key][0] : msgs[key][1]);
}

/* ============================================================ خوادم MCP

   بروتوكول Model Context Protocol يتيح للمستخدم أن يصل نموذجه بخوادم
   أدوات يملكها هو: مستودعه، قاعدة بياناته، نظام تذاكره. الورقة هنا تدير
   السجلّ، والاتصال الحقيقي يجري في الطبقة الأصلية (McpClient.java)
   لأن الطلبات تحتاج ترويسات ومهلاً طويلة لا يحتملها WebView.

   ما تعرضه الورقة ليس تزييناً: زر «فحص» يصافح الخادم فعلاً ويعدّ أدواته،
   وزر «جرّب» ينفّذ أداة حقيقية ويعرض ناتجها الخام. فإن ظهرت أداة في
   القائمة فهي قابلة للنداء من المحادثة في الحال. */

var mcpState = { list: null, probing: {}, openTools: {}, lastCall: null };

/* تصريف عربي صحيح لعدد الأدوات: المفرد والمثنّى والجمع.
   «3 أداة» خطأ نحوي يراه المستخدم العربي فوراً. */
function arTools(n) {
  n = Number(n) || 0;
  if (LANG !== 'ar') return n + ' ' + T('mcpTools');
  if (n === 0) return 'بلا أدوات';
  if (n === 1) return 'أداة واحدة';
  if (n === 2) return 'أداتان';
  if (n <= 10) return n + ' أدوات';
  return n + ' أداة';
}

function mcpCache() { return mcpState.list || []; }

function mcpLoad(cb) {
  var raw = '[]';
  if (nativeHas('mcpList')) {
    try { raw = NATIVE.mcpList(); } catch (e) { raw = '[]'; }
  }
  try { mcpState.list = JSON.parse(raw || '[]'); } catch (e2) { mcpState.list = []; }
  if (cb) cb();
}

function mcpSheet() {
  sheetTitle.textContent = T('mcp');
  if (mcpState.list === null) mcpLoad();
  mcpPaint();
}

function mcpStatusChip(sv) {
  if (!sv.enabled) return '<span class="mcp-chip off">' + T('mcpOff') + '</span>';
  if (mcpState.probing[sv.id]) {
    return '<span class="mcp-chip busy"><span class="spinner"></span></span>';
  }
  if (sv.status === 'ok') {
    return '<span class="mcp-chip ok">' + icon('check', 'ic-xs') +
      arTools(sv.tools) + '</span>';
  }
  if (sv.status === 'error') return '<span class="mcp-chip bad">' + T('mcpDown') + '</span>';
  return '<span class="mcp-chip idle">' + T('mcpUnknown') + '</span>';
}

function mcpPaint() {
  var list = mcpCache();
  var h = '<div class="sheet-note">' + T('mcpSub') + '</div>';
  h += '<div class="mcp-list">';
  var i;
  for (i = 0; i < list.length; i++) {
    var sv = list[i];
    var host = '';
    try { host = sv.url.replace(/^https?:\/\//, '').split('/')[0]; } catch (e) { host = sv.url; }
    h += '<div class="mcp-card' + (sv.enabled ? '' : ' dim') + '" data-id="' + esc(sv.id) + '">' +
      '<div class="mcp-head">' +
        '<span class="mcp-dot ' + (sv.enabled && sv.status === 'ok' ? 'live' :
          (sv.status === 'error' ? 'dead' : 'wait')) + '"></span>' +
        '<span class="mcp-name">' + esc(sv.name) + '</span>' +
        mcpStatusChip(sv) +
        '<button class="mcp-sw' + (sv.enabled ? ' on' : '') +
          '" data-mcpsw="' + esc(sv.id) + '"><i></i></button>' +
      '</div>' +
      '<div class="mcp-url">' + esc(host) + (sv.hasAuth ? ' · ' + T('mcpAuthed') : '') + '</div>' +
      (sv.status === 'error' && sv.error
        ? '<div class="mcp-err">' + esc(String(sv.error).slice(0, 140)) + '</div>' : '') +
      '<div class="mcp-acts">' +
        '<button class="mcp-btn" data-mcpprobe="' + esc(sv.id) + '">' + T('mcpProbe') + '</button>' +
        '<button class="mcp-btn" data-mcptools="' + esc(sv.id) + '">' + T('mcpSeeTools') + '</button>' +
        '<button class="mcp-btn" data-mcpedit="' + esc(sv.id) + '">' + T('edit') + '</button>' +
        '<button class="mcp-btn danger" data-mcpdel="' + esc(sv.id) + '">' + T('delete') + '</button>' +
      '</div>' +
      (mcpState.openTools[sv.id] ? mcpToolsHtml(sv.id) : '') +
    '</div>';
  }
  h += '</div>';
  if (!list.length) {
    h += '<div class="mcp-empty">' + icon('mcp', 'ic-lg') +
      '<div>' + T('mcpEmpty') + '</div></div>';
  }
  h += '<button class="mcp-add" id="mcpAdd">' + T('mcpAdd') + '</button>';
  h += '<div class="mcp-hint">' + T('mcpHint') + '</div>';
  sheetBody.innerHTML = h;
  mcpBind();
}

function mcpToolsHtml(id) {
  var t = mcpState.openTools[id];
  if (!t || !t.length) return '<div class="mcp-tools empty">' + T('mcpNoTools') + '</div>';
  var h = '<div class="mcp-tools">', i;
  for (i = 0; i < t.length; i++) {
    h += '<div class="mcp-tool" data-try="' + esc(id) + '|' + esc(t[i].name) + '">' +
      '<b>' + esc(t[i].name) + '</b>' +
      (t[i].desc ? '<span>' + esc(t[i].desc) + '</span>' : '') +
      '<i>' + T('mcpTry') + '</i></div>';
  }
  return h + '</div>';
}

function mcpBind() {
  var add = $('#mcpAdd');
  if (add) add.addEventListener('click', function () { mcpForm(null); });

  var sws = $$('[data-mcpsw]', sheetBody), i;
  for (i = 0; i < sws.length; i++) {
    sws[i].addEventListener('click', function (e) {
      e.stopPropagation();
      var id = this.getAttribute('data-mcpsw');
      var on = !this.classList.contains('on');
      if (nativeHas('mcpEnable')) NATIVE.mcpEnable(id, on);
      Bridge.haptic(10);
      mcpLoad(mcpPaint);
      if (on) mcpProbe(id);
    });
  }
  var ps = $$('[data-mcpprobe]', sheetBody);
  for (i = 0; i < ps.length; i++) {
    ps[i].addEventListener('click', function () { mcpProbe(this.getAttribute('data-mcpprobe')); });
  }
  var ts = $$('[data-mcptools]', sheetBody);
  for (i = 0; i < ts.length; i++) {
    ts[i].addEventListener('click', function () {
      var id = this.getAttribute('data-mcptools');
      if (mcpState.openTools[id]) { delete mcpState.openTools[id]; mcpPaint(); }
      else mcpProbe(id);
    });
  }
  var es = $$('[data-mcpedit]', sheetBody);
  for (i = 0; i < es.length; i++) {
    es[i].addEventListener('click', function () {
      var id = this.getAttribute('data-mcpedit'), list = mcpCache(), j;
      for (j = 0; j < list.length; j++) if (list[j].id === id) mcpForm(list[j]);
    });
  }
  var ds = $$('[data-mcpdel]', sheetBody);
  for (i = 0; i < ds.length; i++) {
    ds[i].addEventListener('click', function () {
      var id = this.getAttribute('data-mcpdel');
      showDialog({
        title: T('mcpDelTitle'), text: T('mcpDelText'),
        okText: T('delete'), danger: true,
        onOk: function () {
          if (nativeHas('mcpRemove')) NATIVE.mcpRemove(id);
          delete mcpState.openTools[id];
          mcpLoad(mcpPaint);
          toast(T('mcpDeleted'));
        }
      });
    });
  }
  var tr = $$('[data-try]', sheetBody);
  for (i = 0; i < tr.length; i++) {
    tr[i].addEventListener('click', function () {
      var v = this.getAttribute('data-try').split('|');
      mcpTry(v[0], v[1]);
    });
  }
}

function mcpProbe(id) {
  if (!nativeHas('mcpProbe')) { toast(T('mcpNoNative')); return; }
  mcpState.probing[id] = true;
  mcpPaint();
  NATIVE.mcpProbe(id);
}

window.__mcpProbe = function (id, json) {
  delete mcpState.probing[id];
  var r = null;
  try { r = JSON.parse(json); } catch (e) { r = null; }
  if (r && r.ok) {
    mcpState.openTools[id] = r.tools || [];
    toast(T('mcpOk').replace('%n', String((r.tools || []).length))
      .replace('%ms', String(r.ms || 0)));
  } else {
    delete mcpState.openTools[id];
    toast((r && r.error) ? String(r.error).slice(0, 90) : T('mcpFail'));
  }
  mcpLoad(function () { if (sheetOpen()) mcpPaint(); });
};

/* نداء أداة حقيقي من الورقة: يسأل عن الوسائط ثم يعرض الناتج الخام.
   هذا ما يفرّق الربط الحقيقي عن قائمة أسماء. */
function mcpTry(id, tool) {
  showDialog({
    title: tool,
    text: T('mcpArgsText'),
    input: '{}',
    placeholder: '{"key":"value"}',
    okText: T('mcpRun'),
    onOk: function (v) {
      if (!nativeHas('mcpCall')) { toast(T('mcpNoNative')); return; }
      toast(T('mcpRunning'));
      NATIVE.mcpCall(id, tool, v || '{}');
    }
  });
}

window.__mcpCall = function (json) {
  var out = json;
  try { out = JSON.stringify(JSON.parse(json), null, 2); } catch (e) { out = json; }
  if (out && out.length > 4000) out = out.slice(0, 4000) + '\n…';
  showDialog({ title: T('mcpResult'), text: out, okText: T('ok'), noCancel: true });
};

/* نموذج الإضافة والتعديل. الترويسة حرّة الاسم لأن كل خادم يسمّي
   مصادقته كما يشاء: Authorization أو x-api-key أو غيرهما. */
function mcpForm(sv) {
  var e = sv || { id: '', name: '', url: '', headers: {} };
  var hk = '', hv = '', k;
  for (k in e.headers) { if (e.headers.hasOwnProperty(k)) { hk = k; hv = e.headers[k]; break; } }
  var h = '<div class="sheet-note">' + T('mcpFormSub') + '</div>' +
    '<div class="mcp-form">' +
      '<label>' + T('mcpName') + '</label>' +
      '<input id="mcpF1" type="text" value="' + esc(e.name) + '" placeholder="Linear">' +
      '<label>' + T('mcpUrl') + '</label>' +
      '<input id="mcpF2" type="url" value="' + esc(e.url) + '" ' +
        'placeholder="https://mcp.example.com/mcp" autocapitalize="off" spellcheck="false">' +
      '<label>' + T('mcpHeader') + '</label>' +
      '<div class="mcp-hrow">' +
        '<input id="mcpF3" type="text" value="' + esc(hk) + '" placeholder="Authorization" ' +
          'autocapitalize="off" spellcheck="false">' +
        '<input id="mcpF4" type="text" value="' + esc(hv) + '" placeholder="Bearer …" ' +
          'autocapitalize="off" spellcheck="false">' +
      '</div>' +
      '<div class="mcp-formhint">' + T('mcpHeaderHint') + '</div>' +
      '<button class="mcp-save" id="mcpSaveBtn">' + T('save') + '</button>' +
    '</div>';
  sheetTitle.textContent = sv ? T('mcpEditTitle') : T('mcpAdd');
  sheetBody.innerHTML = h;
  $('#mcpSaveBtn').addEventListener('click', function () {
    var name = $('#mcpF1').value, url = $('#mcpF2').value;
    var kk = $('#mcpF3').value, vv = $('#mcpF4').value;
    url = url.replace(/^\s+|\s+$/g, '');
    if (!url || url.indexOf('http') !== 0) { toast(T('mcpNeedUrl')); return; }
    var hdr = {};
    kk = kk.replace(/^\s+|\s+$/g, '');
    if (kk && vv) hdr[kk] = vv.replace(/^\s+|\s+$/g, '');
    var payload = { id: e.id || '', name: name, url: url, headers: hdr, enabled: true };
    var res = '{}';
    if (nativeHas('mcpSave')) { try { res = NATIVE.mcpSave(JSON.stringify(payload)); } catch (x) { } }
    var saved = null;
    try { saved = JSON.parse(res); } catch (x2) { saved = null; }
    Bridge.haptic(12);
    mcpLoad(function () {
      sheetTitle.textContent = T('mcp');
      mcpPaint();
      if (saved && saved.id) mcpProbe(saved.id);
    });
  });
}

/* ----------------------------------------------------------- عارض الصور */

var lightbox = $('#lightbox');
var lbImg = $('#lbImg');
var lbCap = $('#lbCap');
var lbSeq = 0;
var lbWant = '';

function openLightbox(a) {
  if (!a || a.kind !== 'image') return;
  lbImg.src = a.thumb || '';
  lbCap.textContent = a.name + (a.w ? '  ·  ' + a.w + '×' + a.h : '');
  lightbox.classList.add('show');
  Bridge.haptic(8);
  lbWant = 'l' + (lbSeq++);
  Bridge.imageData(a.id, lbWant);
}
function closeLightbox() {
  lightbox.classList.remove('show');
  lightbox.classList.remove('tall');
  lightbox.scrollTop = 0;
  lbWant = '';
  setTimeout(function () { if (!lightbox.classList.contains('show')) lbImg.removeAttribute('src'); }, 200);
}
window.__imageData = function (reqId, dataUrl) {
  if (reqId !== lbWant || !dataUrl) return;
  lbImg.src = dataUrl;
};
$('#lbClose').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', function (e) {
  if (e.target === lightbox) closeLightbox();
});

/* ------------------------------------------------------------------ الإرسال */

var activeStream = null;

function send(text) {
  text = (text === undefined) ? input.value : text;
  text = text.replace(/\s+$/, '');
  if (activeStream) return;
  if (attBusy) { toast(T('preparing')); return; }
  if (!text && !pending.length) return;
  if (!revGuard()) return;

  var c = ensureChat();
  var um = { id: uid(), role: 'user', content: text, ts: Date.now() };
  if (pending.length) { um.atts = pending.slice(); pending = []; }
  c.messages.push(um);
  c.updatedAt = Date.now();
  if (c.messages.length === 1) {
    if (text) c.title = text.length > 38 ? text.slice(0, 38).trim() + '…' : text;
    else if (um.atts) c.title = um.atts[0].name;
  }
  renderMessage(um);
  input.value = '';
  autoGrow();
  renderAtts();
  Bridge.haptic(10);
  save();
  renderSidebar();
  scrollToEnd(true);
  if (window.REV && REV.token()) {
    REV.logMessage({
      chat_id: String(c.id),
      role: 'user',
      model: (c.model && c.model.id) || '',
      text: text,
      tokens: estTokens(text.length)
    });
  }
  startAssistant(c);
}

function startAssistant(c) {
  var am = { id: uid(), role: 'assistant', content: '', reasoning: '', ts: Date.now(), model: c.model };
  c.messages.push(am);

  var el = document.createElement('div');
  el.className = 'msg msg-ai';
  el.setAttribute('data-id', am.id);
  el.innerHTML = '<div class="think-slot"></div><div class="body"><div class="pending"><span class="dot"></span>'+T('typing')+'</div></div>' +
    '<div class="actions">' +
      '<button class="act-btn" data-act="copy">' + icon('copy') + '</button>' +
      '<button class="act-btn" data-act="speak">' + icon('speaker') + '</button>' +
      '<button class="act-btn" data-act="up">' + icon('up') + '</button>' +
      '<button class="act-btn" data-act="down">' + icon('down') + '</button>' +
      '<button class="act-btn" data-act="regen">' + icon('refresh') + '</button>' +
      '<button class="act-btn" data-act="share">' + icon('share') + '</button>' +
    '</div>';
  thread.appendChild(el);
  scrollToEnd(true);

  var sid = 'g' + uid();
  activeStream = { id: sid, chat: c.id, msg: am.id, el: el, m: am, started: false };
  composer.classList.add('busy');
  /* وسم يبقى في التخزين: يعرف الإقلاع التالي أن هذا الردّ لم يكتمل
     فيعيد بناءه ويواصل متابعته بدل أن يعرضه مبتوراً أو يكرّره. */
  am.sid = sid;
  am.open = 1;
  saveLive();
  liveBeat();
  liveWatch();

  var msgs = [];
  var hist = c.messages.slice(0, -1);
  /* نافذة أوسع: طبقة الضغط في جافا تقلّص نتائج الأدوات القديمة تلقائياً،
     فلم يعد القص عند 30 رسالة ضرورياً وكان يُفقد النموذج خطته في المهام الطويلة. */
  var startIdx = Math.max(0, hist.length - 60);
  var vision = modelVision();
  for (var i = startIdx; i < hist.length; i++) {
    var mm = hist[i];
    if (!mm.content && mm.role === 'assistant') continue;
    if (mm.role === 'user' && mm.atts && mm.atts.length) {
      var parts = [];
      for (var k = 0; k < mm.atts.length; k++) {
        var a = mm.atts[k];
        if (a.kind === 'text') {
          parts.push({ __att: a.id, k: 'text', fn: a.name });
        } else if (vision) {
          parts.push({ __att: a.id, k: a.kind, fn: a.name, pages: a.pages || 1 });
        } else {
          parts.push({ type: 'text', text: T('attPrefix') +
            (a.kind === 'pdf' ? T('attachedPdf') : T('attachedImg')) + T('attNamed') + a.name +
            T('attNoVision') });
        }
      }
      parts.push({ type: 'text', text: String(mm.content || T('whatSee')) });
      msgs.push({ role: mm.role, content: parts });
    } else {
      msgs.push({ role: mm.role, content: String(mm.content) });
    }
  }

  /* الموجّه التشغيلي يُبنى كاملاً في جافا (SystemPrompt.java)؛
     الواجهة ترسل تفضيلات المستخدم فقط. */
  var sys = '';
  if (S.settings.userName && S.settings.userName !== 'المستخدم') {
    sys += T('sysName') + S.settings.userName + '.';
  }
  if (S.settings.instructions) sys += '\n\n' + S.settings.instructions;
  if (voice.on) sys += '\n\n' + T('sysVoice');

  /* حجم السياق المُرسَل: أساس تقدير التوكنات عند خصم الكريديت */
  try {
    activeStream.ctxChars = sys.length + JSON.stringify(msgs).length;
  } catch (eCtx) { activeStream.ctxChars = sys.length; }
  activeStream.atts = (hist.length && hist[hist.length - 1] &&
    hist[hist.length - 1].atts) ? hist[hist.length - 1].atts.length : 0;

  /* وضع الوكيل: نثبت الوضع على الفقاعة ليبقى الفرق ظاهراً في السجل كلّه،
     ونرفض الإرسال صراحةً إن كانت الحزمة المثبّتة أقدم من أن تعرف الوكيل
     بدل أن يذهب الطلب بصمت إلى نظام الدردشة القديم. */
  var reqMode = currentMode();
  el.setAttribute('data-mode', reqMode);
  if (reqMode === 'agent') {
    am.mode = 'agent';
    markAgentBubble(el);
    if (!agentCapable()) {
      window.__stream(sid, 'error', T('agentNeedsApk'));
      return;
    }
  }

  Bridge.send({
    id: sid,
    chat: c.id,
    provider: c.model.provider,
    model: c.model.id,
    system: sys,
    messages: msgs,
    maxTokens: 16384,
    temperature: c.model.provider === 'anthropic' ? 1 : 0.7,
    web: !!S.settings.web,
    browse: !!S.settings.browse,
    think: !!S.settings.think,
    lang: LANG,
    mode: reqMode
  });
}

/* خطاف تشخيصي: معرّف البث الجاري والمحادثة المفتوحة */
window.__dbg = function () {
  return {
    sid: activeStream ? activeStream.id : '',
    chat: activeStream ? activeStream.chat : (S.current || ''),
    busy: !!activeStream
  };
};

window.__stream = function (id, type, data) {
  if (id && id.indexOf('t:') === 0) { titleStream(id, type, data); return; }
  if (id && id.indexOf('nb:') === 0) {
    if (window.ZNB) ZNB.stream(id, type, data);
    return;
  }
  var st = activeStream;
  if (!st || st.id !== id) return;
  /* نبضة الجسر تثبت أن القناة حيّة، وليست تقدّماً من النموذج: تُحدّث دليل
     الحياة وحده، فيبقى عدّاد الانتظار صادقاً ولا يُتَّهم الاتصال بالبطء. */
  if (type === 'act' && data && String(data).indexOf('"beat"') >= 0) {
    var bt = null;
    try { bt = JSON.parse(data); } catch (e) { bt = null; }
    if (bt && bt.kind === 'beat') { liveAlive(); return; }
  }
  /* رسالة اصطفّت خلف دور سابق: صفّ صريح يشرح سبب الانتظار، فلا يبقى
     المستخدم أمام صمتٍ يظنّه عطلاً. */
  if (type === 'act' && data && String(data).indexOf('"busy"') >= 0) {
    var bz = null;
    try { bz = JSON.parse(data); } catch (e) { bz = null; }
    if (bz && bz.kind === 'busy') {
      liveBeat();
      st.m.live = { k: 'busy', tool: '', label: bz.text || '', t0: Date.now() };
      liveRefresh(st, true);
      return;
    }
  }
  liveBeat();

  if (type === 'delta') {
    if (!st.started) { st.started = true; $('.body', st.el).innerHTML = ''; }
    st.m.content += data;
    if (voice.on) voiceFeed(data);
    renderStreaming(st);
    saveLive();
  } else if (type === 'think') {
    st.m.reasoning += data;
    renderThinking(st);
    saveLive();
  } else if (type === 'act') {
    var ev = null;
    try { ev = JSON.parse(data); } catch (e) { return; }
    /* النصّ النهائي من آلة rev: البثّ التدريجي يُسقط بعض فواصل الأسطر
       فتلتصق الكتل البرمجية والقوائم، بينما حدث النتيجة يحمل النصّ
       سليماً. نستبدل المعروض به عند وصوله فيظهر التنسيق صحيحاً. */
    if (ev && ev.kind === 'full' && typeof ev.text === 'string') {
      if (ev.text.length >= st.m.content.length - 2) {
        st.m.content = ev.text;
        if (!st.started) { st.started = true; $('.body', st.el).innerHTML = ''; }
        renderStreaming(st);
      }
      return;
    }
    if (voice.on && ev) voiceFiller(ev);
    if (ev) applyAct(st, ev);
    saveLive();
  } else if (type === 'done') {
    finishStream(st, null);
  } else if (type === 'error') {
    finishStream(st, data);
  }
};

var rafPending = false;
function renderStreaming(st) {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(function () {
    rafPending = false;
    if (!activeStream || activeStream !== st) return;
    var body = $('.body', st.el);
    body.innerHTML = md(st.m.content);
    dlScan(body);
    emojify(body);
    var last = body.lastElementChild;
    var cur = document.createElement('span');
    cur.className = 'cursor';
    if (last && /^(P|H1|H2|H3|H4|BLOCKQUOTE)$/.test(last.tagName)) {
      last.appendChild(cur);
    } else if (last && /^(UL|OL)$/.test(last.tagName) && last.lastElementChild) {
      last.lastElementChild.appendChild(cur);
    } else {
      body.appendChild(cur);
    }
    scrollToEnd(false);
  });
}

function renderThinking(st) {
  if (!S.settings.showThinking) return;
  var slot = $('.think-slot', st.el);
  if (!slot) return;
  if (!slot.firstChild) {
    slot.innerHTML = thinkHtml('', false);
    $('.tlabel', slot).textContent = T('thinking');
  }
  var tb = $('.think-body', slot);
  if (tb) {
    tb.textContent = st.m.reasoning;
    tb.scrollTop = tb.scrollHeight;
  }
  scrollToEnd(false);
}

function finishStream(st, error) {
  composer.classList.remove('busy');
  /* انتهى البثّ: لا صفّ حيّ يبقى يلمع بعد نهاية العمل */
  if (st.m) st.m.live = null;
  if (st.m) st.m.open = 0;
  st.lvKey = '';
  if (st.el) st.el.classList.remove('has-live');
  // الردّ اكتمل، فلا معنى لبقاء صفّ يلمع إلى الأبد. النموذج لا يرسل دائماً
  // حدث انتهاء لكل أداة، فنُغلق هنا كل ما بقي معلّقاً.
  if (st.m && st.m.acts) {
    for (var qi = 0; qi < st.m.acts.length; qi++) {
      if (st.m.acts[qi].state === 'run') {
        st.m.acts[qi].state = 'done';
        st.m.acts[qi].pend = false;
      }
    }
    renderExtras(st.el, st.m);
  }
  var c = null;
  for (var i = 0; i < S.chats.length; i++) if (S.chats[i].id === st.chat) c = S.chats[i];
  var body = $('.body', st.el);

  if (error) {
    st.m.error = error;
    if (st.m.content) {
      // وصل جزء من الرد: نعرضه مع ملاحظة هادئة بدل بطاقة خطأ حمراء مزعجة
      st.m.error = '';
      body.innerHTML = md(st.m.content)
        + '<div class="soft-note">' + esc(T('partialNote'))
        + ' <span class="retry" data-act="regen">' + T('retry') + '</span></div>';
      emojify(body);
    } else {
      body.innerHTML = '<div class="err-box">' + esc(error)
        + '<br><span class="retry" data-act="regen">' + T('retry') + '</span></div>';
    }
  } else {
    if (!st.m.content) {
      st.m.content = '';
      body.innerHTML = '<div class="err-box">' + T('noAnswer') + '<br><span class="retry" data-act="regen">'+T('retry')+'</span></div>';
    } else {
      body.innerHTML = md(st.m.content);
    dlScan(body);
      emojify(body);
    }
  }
  renderExtras(st.el, st.m);
  var slot = $('.think-slot', st.el);
  if (slot && slot.firstChild) {
    var lbl = $('.tlabel', slot);
    if (lbl) lbl.textContent = T('showThinkSteps');
  }
  st.el.classList.add('done');
  activeStream = null;
  if (c) {
    c.updatedAt = Date.now();
    save();
    renderSidebar();
    if (!error && c.messages.length === 2) maybeTitle(c);
  }
  scrollToEnd(false);
  updateScrollDown();
  if (voice.on) voiceReply(error ? T('voiceErr') : st.m.content);
  /* خصم كلفة هذا الردّ من رصيد المستخدم وتحديث الشريط في الدرج */
  try { revChargeChat(st, error); } catch (eRev) {}
}

/* عنوان تلقائي للمحادثة */
var titleJobs = {};
function maybeTitle(c) {
  var sid = 't:' + c.id;
  titleJobs[sid] = { chat: c.id, text: '' };
  Bridge.send({
    id: sid,
    provider: 'anthropic',
    model: 'claude-haiku-4-5-20251001',
    system: T('titlePrompt'),
    messages: [{ role: 'user', content: titleSeed(c) }],
    maxTokens: 40,
    temperature: 0.3
  });
}
function titleSeed(c) {
  var m0 = c.messages[0];
  var t = String(m0.content || '').slice(0, 500);
  if (m0.atts && m0.atts.length) {
    var names = [];
    for (var i = 0; i < m0.atts.length; i++) names.push(m0.atts[i].name);
    t = '[\u0645\u0631\u0641\u0642\u0627\u062a: ' + names.join('\u060c ') + ']\n' + t;
  }
  if (!t) t = '\u0645\u0631\u0641\u0642';
  return t;
}
function titleStream(id, type, data) {
  var j = titleJobs[id];
  if (!j) return;
  if (type === 'delta') { j.text += data; return; }
  if (type === 'done') {
    var t = String(j.text).split('\n')[0];
    t = t.replace(/^[\s#>*\-–—•]+/, '');
    t = t.replace(/[*_`"'«»]/g, '');
    t = t.replace(/\s+/g, ' ').trim();
    t = t.replace(/[.،,؛;:]+$/, '').trim();
    if (t.length > 42) t = t.slice(0, 42).trim();
    if (t) {
      for (var i = 0; i < S.chats.length; i++) {
        if (S.chats[i].id === j.chat) { S.chats[i].title = t; break; }
      }
      save(); renderSidebar();
    }
  }
  delete titleJobs[id];
}

function stopStream() {
  if (!activeStream) return;
  Bridge.stop(activeStream.id);
  var st = activeStream;
  setTimeout(function () { if (activeStream === st) finishStream(st, null); }, 120);
}

function editUserMessage(msgId) {
  if (activeStream) return;
  var c = currentChat();
  if (!c) return;
  var idx = -1;
  for (var i = 0; i < c.messages.length; i++) if (c.messages[i].id === msgId) idx = i;
  if (idx < 0) return;
  input.value = c.messages[idx].content;
  pending = (c.messages[idx].atts || []).slice();
  c.messages.splice(idx, c.messages.length - idx);
  var nodes = $$('.msg', thread);
  for (var k = 0; k < nodes.length; k++) {
    if (nodes[k].getAttribute('data-id') === msgId) {
      while (thread.childNodes.length > k) thread.removeChild(thread.lastChild);
      break;
    }
  }
  if (!c.messages.length) { welcome.classList.remove('hide'); }
  save();
  autoGrow();
  renderAtts();
  input.focus();
}

function regenerate(msgId) {
  if (activeStream) return;
  var c = currentChat();
  if (!c) return;
  var idx = -1;
  for (var i = 0; i < c.messages.length; i++) if (c.messages[i].id === msgId) idx = i;
  if (idx < 0) return;
  c.messages.splice(idx, c.messages.length - idx);
  var nodes = $$('.msg', thread);
  for (var k = 0; k < nodes.length; k++) {
    if (nodes[k].getAttribute('data-id') === msgId) {
      while (thread.childNodes.length > k) thread.removeChild(thread.lastChild);
      break;
    }
  }
  startAssistant(c);
}

/* ----------------------------------------------------------------- التمرير */

var pinned = true;
function updateScrollDown() {
  var d = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
  var sd = $('#scrollDown');
  if (d > 220) sd.classList.add('show'); else sd.classList.remove('show');
  return d;
}
function scrollToEnd(force) {
  if (!force && !pinned) return;
  scroller.scrollTop = scroller.scrollHeight;
  updateScrollDown();
}
scroller.addEventListener('scroll', function () {
  pinned = updateScrollDown() < 80;
}, { passive: true });
$('#scrollDown').addEventListener('click', function () { pinned = true; scrollToEnd(true); });

/* ------------------------------------------------------------ صندوق الكتابة */

function autoGrow() {
  input.style.height = 'auto';
  var h = Math.min(input.scrollHeight, 148);
  input.style.height = h + 'px';
  if (input.value.trim() || pending.length) composer.classList.add('has-text');
  else composer.classList.remove('has-text');
}
input.addEventListener('input', autoGrow);
input.addEventListener('focus', function () {
  setTimeout(function () { scrollToEnd(false); }, 280);
});

/* ------------------------------------------------- الزجاج السائل: التخطيط
   في هذا الوضع يطفو صندوق الكتابة فوق المحادثة لتمرّ الرسائل خلف الزجاج،
   فنحجز أسفل المنطقة القابلة للتمرير مساحة مساوية لارتفاعه الفعلي. */

var compWrap = $('#composerWrap');
var lastPadH = -1;
function syncGlass() {
  if (!document.documentElement.classList.contains('glass')) {
    if (lastPadH !== -1) {
      scroller.style.paddingBottom = '';
      $('#scrollDown').style.bottom = '';
      lastPadH = -1;
    }
    return;
  }
  var h = compWrap.offsetHeight;
  if (h === lastPadH) return;
  lastPadH = h;
  var atEnd = pinned;
  scroller.style.paddingBottom = h + 'px';
  $('#scrollDown').style.bottom = (h + 10) + 'px';
  mirrorFit(h);
  if (atEnd) scrollToEnd(true);
}
if (window.ResizeObserver) {
  try { new ResizeObserver(syncGlass).observe(compWrap); } catch (eRO) {}
} else {
  input.addEventListener('input', syncGlass);
  setInterval(syncGlass, 500);
}
window.addEventListener('resize', syncGlass);
syncGlass();

/* ------------------------------------------------ الزجاج: مرآة الانعكاس
   كثير من محرّكات WebView تعلن دعم backdrop-filter ثم لا ترسمه، فيخرج
   السطح أبيض مصمتاً بلا أي انعكاس مهما كان ما خلفه ملوّناً. بدل انتظار
   المحرّك نبني الانعكاس بأنفسنا: نسخة حيّة من الرسائل المارّة خلف الشريط
   العلوي وخلف صندوق الكتابة، توضع في طبقة يموّهها مرشّح filter العادي —
   وهو مدعوم على كل محرّك — ثم تجلس الكبسولات الشفافة فوقها. */

var gmT = $('#gmirrorTop'), gmTi = $('#gmirrorTopIn');
var gmB = $('#gmirrorBot'), gmBi = $('#gmirrorBotIn');
var mirBase = 0, mirCount = -1, mirSig = '', mirY = -1e9, mirOff = false;
var mirMap = null, mirMapSig = '', mirLoop = 0, mirHold = 0;
var mirPrev = 0, mirSlow = 0, mirLite = false;
var MIR_PAD = 760;   /* هامش الالتقاط حول نطاق المرآة */
var MIR_HARD = 420;  /* إزاحة تستوجب إعادة بناء النسخة */

/* النسخة مرآة بصرية بحتة: تُنزع المعرّفات كي لا تتكرّر، وتُحذف العناصر
   التي لا تُنسخ محتوياتها أصلاً أو تستهلك بلا فائدة. */
function mirrorClean(node) {
  var i, list;
  try {
    list = node.querySelectorAll('[id]');
    for (i = 0; i < list.length; i++) list[i].removeAttribute('id');
    list = node.querySelectorAll('canvas,video,iframe,audio,script,svg');
    for (i = list.length - 1; i >= 0; i--) {
      if (list[i].parentNode) list[i].parentNode.removeChild(list[i]);
    }
  } catch (e) {}
  if (node.removeAttribute) node.removeAttribute('id');
}

/* خريطة مواضع الرسائل نسبةً إلى أعلى المحادثة. تُحسب مرّة عند تغيّر
   المحتوى فقط، فلا يدفع التمرير ثمن قياس كل رسالة في كل بناء. */
function mirrorMap() {
  var sig = thread.children.length + '/' + thread.offsetHeight;
  if (mirMap && sig === mirMapSig) return mirMap;
  mirMapSig = sig;
  var tr = thread.getBoundingClientRect();
  var kids = thread.children, m = [], i, r;
  for (i = 0; i < kids.length; i++) {
    r = kids[i].getBoundingClientRect();
    m.push([r.top - tr.top, r.height, r.left - tr.left, r.width]);
  }
  mirMap = m;
  return m;
}

function mirrorFill(host, inner, map, tTop, tLeft) {
  var hr = host.getBoundingClientRect();
  var lo = hr.top - MIR_PAD, hi = hr.bottom + MIR_PAD;
  var kids = thread.children;
  var frag = document.createDocumentFragment();
  var any = 0, i, top, n;
  for (i = 0; i < map.length && i < kids.length; i++) {
    top = tTop + map[i][0];
    if (top + map[i][1] < lo || top > hi) continue;
    n = kids[i].cloneNode(true);
    mirrorClean(n);
    n.style.position = 'absolute';
    n.setAttribute('data-mi', i);
    n.style.top = (top - hr.top) + 'px';
    n.style.left = (tLeft + map[i][2] - hr.left) + 'px';
    n.style.width = map[i][3] + 'px';
    n.style.margin = '0';
    frag.appendChild(n);
    any++;
  }
  inner.innerHTML = '';
  if (any) inner.appendChild(frag);
  return any;
}

/* البناء يلتقط نافذة أعرض من الشاشة بكثير، فيكفي التمرير الطويل بلا
   إعادة التقاط. نقطة الإسناد هي موضع التمرير وقت البناء، وكل ما بعدها
   إزاحة خالصة. */
function mirrorBuild() {
  if (mirOff || !gmT || !thread) return;
  if (!document.documentElement.classList.contains('glass')) return;
  var map = mirrorMap();
  var tr = thread.getBoundingClientRect();
  mirBase = scroller.scrollTop;
  mirY = mirBase;
  mirCount = thread.children.length;
  gmTi.style.webkitTransform = ''; gmTi.style.transform = '';
  gmBi.style.webkitTransform = ''; gmBi.style.transform = '';
  mirrorFill(gmT, gmTi, map, tr.top, tr.left);
  mirrorFill(gmB, gmBi, map, tr.top, tr.left);
}

/* أثناء التمرير تكتفي المرآة بإزاحة النسخة: عملية تركيب خالصة بلا
   تخطيط ولا نسخ. موضع التمرير يُقرأ مباشرة من الحاوية لأنه لا يستدعي
   إعادة حساب تخطيط، بخلاف قياس حدود العناصر. */
function mirrorSync(force) {
  if (mirOff || !gmT || !thread) return;
  if (!document.documentElement.classList.contains('glass')) return;
  var y = scroller.scrollTop;
  if (!force && y === mirY) return;
  mirY = y;
  if (thread.children.length !== mirCount) { mirrorBuild(); return; }
  var d = y - mirBase;
  var a = d < 0 ? -d : d;
  if (a > MIR_HARD) { mirrorBuild(); return; }
  var v = 'translate3d(0,' + (-d) + 'px,0)';
  gmTi.style.webkitTransform = v; gmTi.style.transform = v;
  gmBi.style.webkitTransform = v; gmBi.style.transform = v;
}

/* المرآة تلاحق الإصبع إطاراً بإطار. أي خنق زمني هنا يترك الانعكاس
   متأخّراً عمّا تراه العين، فيبدو السطح وكأنه يعكس الصورة بعد مرورها.
   الحلقة تدور أثناء الحركة وحدها وتهدأ بعدها بنحو ثلثي ثانية. */
function mirrorTick(ts) {
  mirLoop = 0;
  if (mirOff) return;
  if (!ts) ts = Date.now();
  mirrorSync(false);
  /* جهاز لا يلحق بالمرشّح يُخفَّف تمويهه بدل إيقاف ملاحقته، فيبقى
     الانعكاس ملتصقاً بالمحتوى ويبقى التمرير سلساً. */
  if (!mirLite && mirPrev) {
    var gap = ts - mirPrev;
    if (gap > 44 && gap < 400) mirSlow++;
    else if (mirSlow > 0) mirSlow--;
    if (mirSlow >= 16) {
      mirLite = true;
      document.documentElement.classList.add('mirlite');
    }
  }
  mirPrev = ts;
  if (mirHold > 0) {
    mirHold--;
    mirLoop = requestAnimationFrame(mirrorTick);
  } else {
    mirPrev = 0;
  }
}

function mirrorWake() {
  if (mirOff) return;
  mirHold = 44;
  if (!mirLoop) {
    mirPrev = 0;
    mirLoop = requestAnimationFrame(mirrorTick);
  }
}

/* جهاز ثبت بالقياس أنه يركّب backdrop-filter يستغني عن المرآة نهائياً:
   ضبابية المركّب تُحسب داخل الـGPU مع كل إطار فلا تتأخّر أبداً. */
function mirrorStop() {
  mirOff = true;
  if (mirLoop) { try { cancelAnimationFrame(mirLoop); } catch (e) {} mirLoop = 0; }
  try { if (gmTi) gmTi.innerHTML = ''; if (gmBi) gmBi.innerHTML = ''; } catch (e2) {}
}

/* ارتفاع المرآة السفلية يتبع ارتفاع صندوق الكتابة، والقناع يُعاد رسمه
   معه كي يبقى التلاشي عند حافته العليا تماماً. */
function mirrorFit(h) {
  if (!gmB) return;
  var H = h + 58;
  gmB.style.height = H + 'px';
  gmB.style.webkitMaskImage = '-webkit-linear-gradient(bottom,'
    + 'rgba(0,0,0,0) 0px, rgba(0,0,0,1) 28px,'
    + 'rgba(0,0,0,1) ' + (H - 30) + 'px, rgba(0,0,0,0) ' + H + 'px)';
}

if (gmT) {
  if (document.documentElement.classList.contains('hasblur')) {
    mirrorStop();
  } else {
    mirrorFit(compWrap.offsetHeight);
    scroller.addEventListener('scroll', mirrorWake, { passive: true });
    scroller.addEventListener('touchstart', mirrorWake, { passive: true });
    scroller.addEventListener('touchmove', mirrorWake, { passive: true });
    window.addEventListener('resize', function () { setTimeout(mirrorBuild, 60); });
    setInterval(function () {
      if (mirOff) return;
      if (!thread.children.length) {
        if (mirSig !== '') { mirSig = ''; mirrorBuild(); }
        return;
      }
      var sig = thread.children.length + '/' + thread.offsetHeight;
      if (sig !== mirSig) { mirSig = sig; mirrorBuild(); }
    }, 420);
    setTimeout(mirrorBuild, 300);
  }
}

/* وهج يبدأ من نقطة اللمس تماماً كما في iOS */
document.addEventListener('touchstart', function (ev) {
  if (!document.documentElement.classList.contains('glass')) return;
  var t = ev.target;
  var el = t && t.closest ? t.closest('.topbar .icon-btn, .topbar .model-btn, .scroll-down') : null;
  if (!el) return;
  var r = el.getBoundingClientRect();
  var p = ev.touches && ev.touches[0];
  if (!p || !r.width || !r.height) return;
  el.style.setProperty('--g-x', Math.round((p.clientX - r.left) / r.width * 100) + '%');
  el.style.setProperty('--g-y', Math.round((p.clientY - r.top) / r.height * 100) + '%');
}, { passive: true });

btnSend.addEventListener('click', function () {
  if (composer.classList.contains('busy')) { stopStream(); return; }
  send();
});
$('#btnMic').addEventListener('click', function () { openVoice(); });
$('#btnPlus').addEventListener('click', function () { attachMenu(this); });
$('#devFile').addEventListener('change', function () { devReadFiles(this.files); });

$$('.chip').forEach(function (b) {
  b.addEventListener('click', function () {
    input.value = b.getAttribute('data-p');
    autoGrow();
    input.focus();
  });
});

/* ------------------------------------------------------------- أحداث عامة */

thread.addEventListener('click', function (e) {
  var cp = e.target.closest ? e.target.closest('[data-copy]') : null;
  if (cp) {
    var pre = document.getElementById(cp.getAttribute('data-copy'));
    if (pre) { Bridge.copy(pre.textContent); toast(T('codeCopied')); Bridge.haptic(10); }
    return;
  }
  var th = e.target.closest ? e.target.closest('.think-head') : null;
  if (th) { th.parentNode.classList.toggle('open'); return; }

  var qz = e.target.closest
    ? e.target.closest('[data-wq],[data-wn],[data-wr],[data-wfl],[data-wfn]') : null;
  if (qz) { wgTap(qz); return; }

  var mi = e.target.closest ? e.target.closest('[data-mai]') : null;
  if (mi) {
    var mEl = mi.closest('.msg');
    var cc = currentChat();
    if (mEl && cc) {
      var mid0 = mEl.getAttribute('data-id');
      for (var q = 0; q < cc.messages.length; q++) {
        if (cc.messages[q].id === mid0 && cc.messages[q].atts) {
          openLightbox(cc.messages[q].atts[parseInt(mi.getAttribute('data-mai'), 10)]);
        }
      }
    }
    return;
  }

  var bub = e.target.closest ? e.target.closest('.msg-user .bubble') : null;
  if (bub) {
    var mu = bub.parentNode;
    var wasOpen = mu.classList.contains('open');
    $$('.msg-user.open', thread).forEach(function (x) { x.classList.remove('open'); });
    if (!wasOpen) { mu.classList.add('open'); Bridge.haptic(8); }
    return;
  }

  var btn = e.target.closest ? e.target.closest('[data-act]') : null;
  if (!btn) return;
  var msgEl = btn.closest('.msg');
  if (!msgEl) return;
  var mid = msgEl.getAttribute('data-id');
  var act = btn.getAttribute('data-act');
  var c = currentChat();
  var m = null;
  if (c) for (var i = 0; i < c.messages.length; i++) if (c.messages[i].id === mid) m = c.messages[i];

  if (act === 'copy' && m) { Bridge.copy(m.content); toast(T('copied')); Bridge.haptic(10); }
  else if (act === 'share' && m) { Bridge.share(m.content); }
  else if (act === 'regen') { regenerate(mid); }
  else if (act === 'edit' && m) { editUserMessage(mid); }
  else if (act === 'speak') { toast(T('speakNA')); }
  else if (act === 'up' || act === 'down') {
    var row = btn.parentNode;
    $$('.act-btn', row).forEach(function (b) {
      if (b.getAttribute('data-act') === 'up' || b.getAttribute('data-act') === 'down') b.classList.remove('on');
    });
    btn.classList.add('on');
    Bridge.haptic(10);
    toast(act === 'up' ? T('thanksUp') : T('thanksDown'));
  }
});

/* -------------------------------------------------------------- الدرج الجانبي */

function openDrawer() { app.classList.add('drawer-open'); input.blur(); }
function closeDrawer() { app.classList.remove('drawer-open'); }
$('#btnMenu').addEventListener('click', openDrawer);
$('#scrim').addEventListener('click', closeDrawer);
$('#btnNew').addEventListener('click', function () { if (activeStream) stopStream(); newChat(); });
$('#sbNew').addEventListener('click', function () { if (activeStream) stopStream(); newChat(); closeDrawer(); });
$('#sbSearch').addEventListener('click', function () { $('#searchInput').focus(); });
$('#sbLibrary').addEventListener('click', function () { toast(T('libraryNA')); });
$('#searchInput').addEventListener('input', function () { renderSidebar(this.value); });

$('#chatList').addEventListener('click', function (e) {
  var more = e.target.closest ? e.target.closest('[data-more]') : null;
  if (more) { e.stopPropagation(); chatMenu(more.getAttribute('data-more'), more); return; }
  var row = e.target.closest ? e.target.closest('.chat-row') : null;
  if (row) openChat(row.getAttribute('data-id'));
});

/* --------------------------------------------------------------- قائمة منبثقة */

var popmenu = $('#popmenu');
var menuScrim = $('#menuScrim');
function showMenu(anchor, items) {
  popmenu.innerHTML = items.map(function (it) {
    var cls = it.danger ? ' class="danger"' : (it.sep ? ' class="sep"' : '');
    var sw = (typeof it.on === 'boolean')
      ? '<span class="mini-switch' + (it.on ? ' on' : '') + '"><i></i></span>' : '';
    return '<button data-k="' + it.k + '"' + cls + '>' + icon(it.icon) +
      '<span>' + it.label + '</span>' + sw + '</button>';
  }).join('');
  popmenu.classList.add('show');
  menuScrim.classList.add('show');
  var r = anchor.getBoundingClientRect();
  var w = popmenu.offsetWidth;
  var left = Math.max(10, Math.min(r.right - w, window.innerWidth - w - 10));
  var top = r.bottom + 6;
  if (top + popmenu.offsetHeight > window.innerHeight - 10) top = r.top - popmenu.offsetHeight - 6;
  popmenu.style.left = left + 'px';
  popmenu.style.top = top + 'px';
  popmenu.onclick = function (e) {
    var b = e.target.closest ? e.target.closest('[data-k]') : null;
    if (!b) return;
    var k = b.getAttribute('data-k');
    var it = null;
    for (var i = 0; i < items.length; i++) if (items[i].k === k) it = items[i];
    if (!it) return;
    /* عناصر التبديل تبقى القائمة مفتوحة ويتحرّك مفتاحها مكانه */
    if (typeof it.on === 'boolean') {
      it.on = !it.on;
      var sw = b.querySelector('.mini-switch');
      if (sw) sw.classList.toggle('on', it.on);
      it.run();
      return;
    }
    hideMenu();
    it.run();
  };
}
function hideMenu() { popmenu.classList.remove('show'); menuScrim.classList.remove('show'); }
menuScrim.addEventListener('click', hideMenu);

function chatMenu(id, anchor) {
  showMenu(anchor, [
    { k: 'rename', label: T('rename'), icon: 'pencil', run: function () { renameChat(id); } },
    { k: 'mv', label: T('moveToFolder'), icon: 'folder', run: function () { openSheet(function () { movePick(id); }); } },
    { k: 'share', label: T('share'), icon: 'share', run: function () { shareChat(id); } },
    { k: 'del', label: T('del'), icon: 'trash', danger: true, run: function () { deleteChat(id); } }
  ]);
}

function renameChat(id) {
  var c = null;
  for (var i = 0; i < S.chats.length; i++) if (S.chats[i].id === id) c = S.chats[i];
  if (!c) return;
  showDialog({
    title: T('renameChat'),
    input: c.title,
    placeholder: T('chatName'),
    onOk: function (v) {
      if (v && v.trim()) { c.title = v.trim(); save(); renderSidebar(); toast(T('renamed')); }
    }
  });
}
function shareChat(id) {
  var c = null;
  for (var i = 0; i < S.chats.length; i++) if (S.chats[i].id === id) c = S.chats[i];
  if (!c) return;
  var out = c.messages.map(function (m) {
    return (m.role === 'user' ? T('meLabel') : T('aiLabel')) + m.content;
  }).join('\n\n');
  Bridge.share(out);
}
function deleteChat(id) {
  var c = null;
  for (var i = 0; i < S.chats.length; i++) if (S.chats[i].id === id) c = S.chats[i];
  showDialog({
    title: T('deleteChat'),
    text: T('willDelete') + (c ? c.title : '') + T('permanently'),
    okText: T('del'),
    danger: true,
    onOk: function () {
      S.chats = S.chats.filter(function (x) { return x.id !== id; });
      if (S.current === id) newChat();
      save();
      renderSidebar();
      toast(T('chatDeleted'));
    }
  });
}

/* ------------------------------------------------------------ ورقة النماذج */

var sheet = $('#sheet');
var sheetScrim = $('#sheetScrim');
var sheetBody = $('#sheetBody');
var sheetTitle = $('#sheetTitle');
var sheetStack = [];

function openSheet(render) {
  sheetStack = [render];
  sheetBody.onclick = null;
  render();
  sheet.classList.add('show');
  sheetScrim.classList.add('show');
  input.blur();
}
function pushSheet(render) {
  sheetStack.push(render);
  sheetBody.onclick = null;
  render();
  sheet.classList.add('has-back');
}
function popSheet() {
  if (sheetStack.length <= 1) { closeSheet(); return; }
  sheetStack.pop();
  sheetBody.onclick = null;
  sheetStack[sheetStack.length - 1]();
  if (sheetStack.length <= 1) sheet.classList.remove('has-back');
}
function closeSheet() {
  sheet.classList.remove('show');
  sheetScrim.classList.remove('show');
  sheet.classList.remove('has-back');
  sheetStack = [];
  sheetBody.onclick = null;
}
sheetScrim.addEventListener('click', closeSheet);
$('#sheetClose').addEventListener('click', closeSheet);
$('#sheetBack').addEventListener('click', popSheet);

/* ---------------------------------------------------- الذاكرة الدائمة

   الحقائق تُخزَّن في جافا لا في المتصفح، لأنها تُحقن في موجّه النظام
   قبل أن تصل الواجهة. هنا نحتفظ بنسخة للعرض فقط. */

var MEM = { on: true, items: [] };

function loadMem() {
  try {
    Bridge.memList(function (o) {
      if (!o) return;
      MEM.on = o.on !== false;
      MEM.items = o.items || [];
    });
  } catch (e) { /* لا شيء */ }
}

function memSheet() {
  sheetTitle.textContent = T('memManage');
  sheet.classList.remove('has-back');
  var draw = function () {
    var html = '';
    if (!MEM.items.length) {
      html = '<div class="sheet-note">' + T('memEmpty') + '</div>';
    } else {
      for (var i = MEM.items.length - 1; i >= 0; i--) {
        var it = MEM.items[i];
        html += '<div class="mem-row">' +
          '<span class="mt">' + esc(it.text || '') + '</span>' +
          '<button class="mdel" data-mem="' + esc(it.id || '') + '">' +
          icon('x', 'ic-sm') + '</button></div>';
      }
      html += '<button class="opt danger" id="memWipe"><span class="txt">' +
        '<span class="t1">' + T('memClearAll') + '</span></span></button>';
    }
    html = '<button class="opt" id="memNew">' +
      '<span class="logo logo-f">' + icon('sparkles', 'ic-sm') + '</span>' +
      '<span class="txt"><span class="t1">' + T('memAddNew') + '</span>' +
      '<span class="t2">' + T('memAddSub') + '</span></span></button>' + html;
    sheetBody.innerHTML = html;
    sheetBody.scrollTop = 0;
    var nb = $('#memNew');
    if (nb) {
      nb.addEventListener('click', function () {
        showDialog({
          title: T('memAddNew'),
          input: '',
          placeholder: T('memAddPh'),
          onOk: function (v) {
            if (!v || !v.trim()) return;
            var txt = v.trim().slice(0, 240);
            Bridge.memAdd(txt);
            MEM.items.push({ id: 'u' + Date.now().toString(36), text: txt });
            Bridge.haptic(8);
            draw();
          }
        });
      });
    }
    $$('[data-mem]', sheetBody).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-mem');
        Bridge.memDel(id);
        for (var k = 0; k < MEM.items.length; k++) {
          if (MEM.items[k].id === id) { MEM.items.splice(k, 1); break; }
        }
        Bridge.haptic(8);
        draw();
      });
    });
    var wipe = $('#memWipe');
    if (wipe) {
      wipe.addEventListener('click', function () {
        Bridge.memClear();
        MEM.items = [];
        Bridge.haptic(12);
        toast(T('memCleared'));
        draw();
      });
    }
  };
  draw();
}

function docsSheet() {
  sheetTitle.textContent = T('docsTitle');
  sheet.classList.remove('has-back');
  sheetBody.innerHTML = '<div class="sheet-note">…</div>';
  Bridge.docsList(function (list) {
    if (!list || !list.length) list = [];
    var html = '';
    if (!list.length) {
      html = '<div class="sheet-note">' + T('docsEmpty') + '</div>';
    } else {
      for (var i = 0; i < list.length; i++) {
        var d = list[i];
        // الامتداد يُفصل عن الاسم: خلط عربي ولاتيني في سطر واحد يجعل
        // ترتيب المحارف يبدو مقلوباً، وفصله يحلّ المشكلة نهائياً.
        var nm = String(d.title || '');
        var dot = nm.lastIndexOf('.');
        var ex = (dot > 0 && nm.length - dot <= 6) ? nm.slice(dot + 1) : '';
        if (ex) nm = nm.slice(0, dot);
        html += '<div class="mem-row"><span class="mt"><span dir="auto">' + esc(nm) +
          '</span><span class="ms">' +
          (ex ? ex.toUpperCase() + ' · ' : '') +
          d.chunks + T('chunkUnit') + ' · ' +
          Math.round((d.chars || 0) / 1000) + T('kcharUnit') + '</span></span></div>';
      }
      html += '<button class="opt danger" id="docsWipe"><span class="txt">' +
        '<span class="t1">' + T('docsClearAll') + '</span></span></button>';
    }
    sheetBody.innerHTML = html;
    var w = $('#docsWipe');
    if (w) {
      w.addEventListener('click', function () {
        Bridge.docsClear();
        Bridge.haptic(12);
        docsSheet();
      });
    }
  });
}

function providerSheet() {
  sheetTitle.textContent = T('chooseProvider');
  sheet.classList.remove('has-back');
  var cur = currentModel();
  var html = '';
  for (var i = 0; i < PROVIDERS.length; i++) {
    var p = PROVIDERS[i];
    var active = cur.provider === p.id;
    html += '<button class="opt" data-prov="' + p.id + '">' +
      '<span class="logo ' + p.cls + '">' + p.letter + '</span>' +
      '<span class="txt"><span class="t1">' + p.name + '</span><span class="t2">' +
      (active ? T('currentModel') + esc(cur.name) : p.sub) + '</span></span>' +
      '<svg class="ic chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 6 9 12 15 18"></polyline></svg>' +
      '</button>';
  }
  html += '<div class="sheet-note">' + T('pickHint') + '</div>';
  sheetBody.innerHTML = html;
  sheetBody.scrollTop = 0;
  $$('[data-prov]', sheetBody).forEach(function (b) {
    b.addEventListener('click', function () {
      var pid = b.getAttribute('data-prov');
      var fn = function () { modelSheet(pid); };
      fn.__isModels = true;      /* وسم ورقة النماذج حتى لا تُعاد عليها رسوم غيرها */
      pushSheet(fn);
    });
  });
}

var modelReqSeq = 0;
var modelReqs = {};

function modelSheet(pid) {
  var p = null;
  for (var i = 0; i < PROVIDERS.length; i++) if (PROVIDERS[i].id === pid) p = PROVIDERS[i];
  sheetTitle.textContent = p ? p.name : T('models');
  sheet.classList.add('has-back');

  var cached = S.modelCache[pid];
  if (cached && cached.length) {
    paintModels(pid, cached);
  } else {
    sheetBody.innerHTML = '<div class="sheet-loading"><span class="spinner"></span>' + T('loadingModels') + '</div>';
    var rid = 'm' + (modelReqSeq++);
    modelReqs[rid] = pid;
    Bridge.models(pid, rid);
  }
}

window.__models = function (rid, json) {
  var pid = modelReqs[rid];
  if (!pid) return;
  delete modelReqs[rid];
  var list = null;
  try {
    var d = JSON.parse(json);
    if (d && d.models && d.models.length) list = d.models;
  } catch (e) {}
  if (!list) list = FALLBACK[pid] || [];
  S.modelCache[pid] = list;
  updateVisionWarn();
  /* لا تُعِد الرسم إلا إذا كانت ورقة النماذج نفسها هي المعروضة الآن
     حتى لا تستبدل محتوى ورقة أخرى (SSH/التيرمينال/الموصّلات) */
  var top = sheetStack.length ? sheetStack[sheetStack.length - 1] : null;
  if (sheet.classList.contains('show') && top && top.__isModels) {
    paintModels(pid, list);
  }
};

function paintModels(pid, list) {
  var cur = currentModel();
  var html = '';
  for (var i = 0; i < list.length; i++) {
    var m = list[i];
    var sel = (cur.provider === pid && cur.id === m.id);
    var vis = (typeof m.vision === 'boolean') ? m.vision :
      (pid === 'anthropic' ? true : NV_VISION.indexOf(m.id) >= 0);
    html += '<button class="opt' + (sel ? ' sel' : '') + '" data-mid="' + esc(m.id) + '" data-mname="' + esc(m.name) + '">' +
      '<span class="txt"><span class="t1">' +
      (vis ? '<span class="vbadge">' + T('readsImages') + '</span>' : '') +
      esc(m.name) + '</span><span class="t2">' + esc(m.desc || '') + '</span></span>' +
      '<svg class="ic check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12.5 9.5 18 20 6.5"></polyline></svg>' +
      '</button>';
  }
  html += '<div class="sheet-note">' + T('modelCount') + list.length + '</div>';
  sheetBody.innerHTML = html;
  sheetBody.scrollTop = 0;
  $$('[data-mid]', sheetBody).forEach(function (b) {
    b.addEventListener('click', function () {
      pickModel(pid, b.getAttribute('data-mid'), b.getAttribute('data-mname'));
    });
  });
}

function currentModel() {
  var c = currentChat();
  if (c && c.model) return c.model;
  return S.settings.model;
}

function pickModel(provider, id, name) {
  var m = { provider: provider, id: id, name: name };
  S.settings.model = m;
  var c = currentChat();
  if (c) c.model = { provider: provider, id: id, name: name };
  updateModelLabel();
  updateVisionWarn();
  save();
  Bridge.haptic(12);
  closeSheet();
  toast(T('selected') + name);
  if (settingsOpen) renderSettings();
}

/* ---------------------- مبدّل الوضعين Chat / Agent ----------------------
   الشريط العلوي لم يعد يعرض اسم نموذج ولا يفتح أي قائمة: صار مقسّماً
   بخيارين تنزلق بينهما حبّة واحدة. وضع chat هو الدردشة المعتادة بالبحث
   وتوليد الصور، ووضع agent يوجّه الرسالة إلى نظام rev بكل أدواته ومهامه.
   اختيار النموذج صار داخلياً بالكامل ولا يُعرض للمستخدم إطلاقاً. */

var modeSeg = $('#modeSeg');
var modeOpts = modeSeg ? $$('.mode-opt', modeSeg) : [];

function currentMode() {
  return S.settings.mode === 'agent' ? 'agent' : 'chat';
}

/* وضع الوكيل يعيش في طبقة جافا داخل الحزمة نفسها، لا في ملفات الواجهة.
   لذلك التحديث الهوائي وحده لا يكفي: لو كانت الحزمة المثبّتة أقدم من 1.49
   فإنها تتجاهل حقل mode وتُكمل على نظام الدردشة القديم بصمت، فيبدو
   الوضعان متطابقين تماماً. نكشف ذلك هنا ونمنع الإرسال الصامت. */
var AGENT_MIN = 149;
var appVerNum = -1;

function appVersionNum() {
  if (appVerNum >= 0) return appVerNum;
  appVerNum = 0;
  try {
    var info = JSON.parse(Bridge.deviceInfo() || '{}');
    var parts = String(info.app_version || '').split('.');
    var maj = parseInt(parts[0], 10) || 0;
    var min = parseInt(parts[1], 10) || 0;
    appVerNum = maj * 100 + min;
  } catch (eVer) { appVerNum = 0; }
  return appVerNum;
}

function agentCapable() {
  var v = appVersionNum();
  return v === 0 || v >= AGENT_MIN;
}

/* شارة صغيرة أعلى الردّ تقول إن هذا الجواب جاء من آلة rev لا من نموذج
   الدردشة، فيبقى الفرق بين الوضعين مرئياً في سجل المحادثة كلّه. */
function markAgentBubble(el) {
  if (!el || el.classList.contains('from-agent')) return;
  el.classList.add('from-agent');
  var b = document.createElement('div');
  b.className = 'agent-badge';
  b.innerHTML = '<span class="agent-dot"></span>' + T('agentBadge');
  el.insertBefore(b, el.firstChild);
}

function paintMode() {
  if (!modeSeg) return;
  var m = currentMode();
  if (m === 'agent') modeSeg.classList.add('is-agent');
  else modeSeg.classList.remove('is-agent');
  for (var i = 0; i < modeOpts.length; i++) {
    var on = modeOpts[i].getAttribute('data-mode') === m;
    if (on) modeOpts[i].classList.add('on');
    else modeOpts[i].classList.remove('on');
    modeOpts[i].setAttribute('aria-selected', on ? 'true' : 'false');
  }
}

function setMode(m, silent) {
  m = (m === 'agent') ? 'agent' : 'chat';
  if (currentMode() === m) return;
  S.settings.mode = m;
  paintMode();
  save();
  Bridge.haptic(12);
  if (!silent) toast(m === 'agent' ? T('modeAgentOn') : T('modeChatOn'));
}

for (var modeIdx = 0; modeIdx < modeOpts.length; modeIdx++) {
  (function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
  })(modeOpts[modeIdx]);
}
paintMode();

/* --------------------------------------------------------------- الإعدادات */

var settingsPage = $('#settingsPage');
var settingsOpen = false;
var settingsHideTimer = null;

function openSettings() {
  renderSettings();
  if (settingsHideTimer) { clearTimeout(settingsHideTimer); settingsHideTimer = null; }
  settingsPage.style.display = 'flex';
  void settingsPage.offsetWidth;
  settingsPage.classList.add('show');
  settingsOpen = true;
  closeDrawer();
  if (window.NOTIFY) NOTIFY.surface('settings');
}
function closeSettings() {
  settingsPage.classList.remove('show');
  settingsOpen = false;
  if (window.NOTIFY) NOTIFY.surface('home');
  if (settingsHideTimer) clearTimeout(settingsHideTimer);
  settingsHideTimer = setTimeout(function () {
    if (!settingsOpen) settingsPage.style.display = 'none';
    settingsHideTimer = null;
    app.scrollLeft = 0;
  }, 300);
}
/* حارس: لا يُسمح للحاوية بالانزلاق أفقياً إطلاقاً */
app.addEventListener('scroll', function () {
  if (app.scrollLeft !== 0) app.scrollLeft = 0;
  if (app.scrollTop !== 0) app.scrollTop = 0;
});
$('#setBack').addEventListener('click', closeSettings);
$('#sbUser').addEventListener('click', openSettings);

function renderSettings() {
  var s = S.settings;
  var h = revAccountSection();

  /* ١) الحساب: الاسم وحقله في صفّ واحد بدل عنوان فوق حقل عارٍ */
  h += '<div class="set-group"><div class="set-label">' + T('account') + '</div><div class="set-card">' +
    '<div class="set-row" style="border-bottom:0">' +
      '<span class="lic">' + icon('user') + '</span>' +
      '<span class="t1" style="flex:0 0 auto">' + T('name') + '</span>' +
      '<input id="setName" class="inline-input" type="text" value="' +
        esc(s.userName) + '" placeholder="' + T('yourName') + '">' +
    '</div>' +
    '</div></div>';

  /* ٢) الأدوات: كل ما يملكه النموذج من قدرات في بطاقة واحدة */
  h += '<div class="set-group"><div class="set-label">' + T('tools') + '</div><div class="set-card">' +
    '<div class="set-row">' +
      '<span class="lic">' + icon('globe') + '</span>' +
      '<div class="txt"><span class="t1">' + T('webSearch') + '</span><span class="t2">' + T('webSearchSub') + '</span></div>' +
      '<span class="switch' + (s.web ? ' on' : '') + '" id="swWeb"><i></i></span>' +
    '</div>' +
    '<div class="set-row">' +
      '<span class="lic">' + icon('brain') + '</span>' +
      '<div class="txt"><span class="t1">' + T('extThinking') + '</span><span class="t2">' + T('extThinkingSub') + '</span></div>' +
      '<span class="switch' + (s.think ? ' on' : '') + '" id="swDeep"><i></i></span>' +
    '</div>' +
    '<div class="set-row">' +
      '<span class="lic">' + icon('browse') + '</span>' +
      '<div class="txt"><span class="t1">' + T('browser') + '</span><span class="t2">' + T('browserSub') + '</span></div>' +
      '<span class="switch' + (s.browse ? ' on' : '') + '" id="swBrowse"><i></i></span>' +
    '</div>' +
    '<div class="set-row" style="border-bottom:0">' +
      '<span class="lic">' + icon('eye') + '</span>' +
      '<div class="txt"><span class="t1">' + T('showThinking') + '</span><span class="t2">' + T('showThinkingSub') + '</span></div>' +
      '<span class="switch' + (s.showThinking ? ' on' : '') + '" id="swThink"><i></i></span>' +
    '</div>' +
    '</div></div>';

  /* ٣) الاتصال: ما يربطه بالعالم خارج المحادثة */
  h += '<div class="set-group"><div class="set-label">' + T('autoSection') + '</div><div class="set-card">' +
    '<div class="set-row tap" id="setConn">' +
      '<span class="lic">' + icon('plug') + '</span>' +
      '<div class="txt"><span class="t1">' + T('connectors') + '</span><span class="t2">' + T('connectorsSub') + '</span></div>' +
      icon('chev', 'ic-sm') +
    '</div>' +
    '<div class="set-row tap" id="setTasks" style="border-bottom:0">' +
      '<span class="lic">' + icon('clock') + '</span>' +
      '<div class="txt"><span class="t1">' + T('tasksTitle') + '</span><span class="t2">' + T('tasksSub') + '</span></div>' +
      icon('chev', 'ic-sm') +
    '</div>' +
    '</div></div>';

  /* ٤) الذاكرة */
  h += '<div class="set-group"><div class="set-label">' + T('memSection') + '</div><div class="set-card">' +
    '<div class="set-row">' +
      '<span class="lic">' + icon('brain') + '</span>' +
      '<div class="txt"><span class="t1">' + T('memTitle') + '</span><span class="t2">' +
        T('memSub') + '</span></div>' +
      '<span class="switch' + (MEM.on ? ' on' : '') + '" id="swMem"><i></i></span>' +
    '</div>' +
    '<div class="set-row tap" id="setMem">' +
      '<span class="lic">' + icon('list') + '</span>' +
      '<div class="txt"><span class="t1">' + T('memManage') + '</span><span class="t2">' +
        MEM.items.length + T('memUnit') + '</span></div>' +
      icon('chev', 'ic-sm') +
    '</div>' +
    '<div class="set-row tap" id="setDocs" style="border-bottom:0">' +
      '<span class="lic">' + icon('file') + '</span>' +
      '<div class="txt"><span class="t1">' + T('docsTitle') + '</span><span class="t2">' +
        T('docsSub') + '</span></div>' +
      icon('chev', 'ic-sm') +
    '</div>' +
    '</div></div>';

  /* ٥) الصوت */
  h += '<div class="set-group"><div class="set-label">' + T('voiceSection') + '</div><div class="set-card">' +
    '<div class="set-row tap" id="setVoiceAr">' +
      '<span class="lic">' + icon('wave') + '</span>' +
      '<div class="txt"><span class="t1">' + T('voiceAr') + '</span><span class="t2">' +
        esc(voiceLabel(ARV())) + '</span></div>' +
      icon('chev', 'ic-sm') +
    '</div>' +
    '<div class="set-row tap" id="setVoiceEn">' +
      '<span class="lic">' + icon('wave') + '</span>' +
      '<div class="txt"><span class="t1">' + T('voiceEn') + '</span><span class="t2">' +
        esc(voiceLabel(ENV())) + '</span></div>' +
      icon('chev', 'ic-sm') +
    '</div>' +
    '<div class="set-row tap" id="setVoiceTest" style="border-bottom:0">' +
      '<span class="lic">' + icon('play') + '</span>' +
      '<div class="txt"><span class="t1">' + T('voiceTest') + '</span><span class="t2" id="vtOut">' +
        T('voiceTestSub') + '</span></div>' +
    '</div>' +
    '</div></div>';

  /* ٦) المظهر: كل مقطع تحت عنوانه، فلا يبقى شريط بلا تسمية */
  h += '<div class="set-group"><div class="set-label">' + T('appearance') + '</div><div class="set-card">' +
    '<div class="set-row col">' +
      '<div class="rowhead">' + icon('sliders') + '<span class="t1">' + T('theme') + '</span></div>' +
      '<div class="seg" id="segTheme">' +
        '<button data-t="light"' + (themePref() === 'light' ? ' class="on"' : '') + '>' + T('themeLight') + '</button>' +
        '<button data-t="dark"' + (themePref() === 'dark' ? ' class="on"' : '') + '>' + T('themeDark') + '</button>' +
        '<button data-t="auto"' + (themePref() === 'auto' ? ' class="on"' : '') + '>' + T('themeAuto') + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="set-row col">' +
      '<div class="rowhead">' + icon('type') + '<span class="t1">' + T('fontSize') + '</span></div>' +
      '<div class="seg" id="segFont">' +
        '<button data-f="sm"' + (s.fontSize === 'sm' ? ' class="on"' : '') + '>' + T('small') + '</button>' +
        '<button data-f="md"' + (s.fontSize === 'md' ? ' class="on"' : '') + '>' + T('medium') + '</button>' +
        '<button data-f="lg"' + (s.fontSize === 'lg' ? ' class="on"' : '') + '>' + T('large') + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="set-row col">' +
      '<div class="rowhead">' + icon('lang') + '<span class="t1">' + T('language') + '</span></div>' +
      '<div class="seg" id="segLang">' +
        '<button data-l="ar"' + (LANG === 'ar' ? ' class="on"' : '') + '>' + T('arabic') + '</button>' +
        '<button data-l="en"' + (LANG === 'en' ? ' class="on"' : '') + '>' + T('english') + '</button>' +
      '</div>' +
    '</div>' +
    '<div class="set-row" style="border-bottom:0">' +
      '<span class="lic">' + icon('vibe') + '</span>' +
      '<div class="txt"><span class="t1">' + T('haptics') + '</span><span class="t2">' + T('hapticsSub') + '</span></div>' +
      '<span class="switch' + (s.haptics ? ' on' : '') + '" id="swHap"><i></i></span>' +
    '</div>' +
    '</div></div>';

  /* ٧) التعليمات المخصّصة: داخل بطاقة كبقية الأقسام لا نصّاً عائماً */
  h += '<div class="set-group"><div class="set-label">' + T('custom') + '</div><div class="set-card">' +
    '<div class="set-row col" style="border-bottom:0">' +
      '<div class="rowhead">' + icon('pencil') + '<span class="t1">' + T('instrTitle') + '</span></div>' +
      '<textarea id="setInstr" class="set-input" rows="4" placeholder="' + T('instrPh') + '">' +
        esc(s.instructions) + '</textarea>' +
    '</div></div>' +
    '<div class="set-hint">' + T('instrHint') + '</div>' +
    '</div>';

  /* ٨) البيانات */
  h += '<div class="set-group"><div class="set-label">' + T('data') + '</div><div class="set-card">' +
    '<div class="set-row tap danger" id="setClear" style="border-bottom:0">' +
      '<span class="lic">' + icon('trash') + '</span>' +
      '<div class="txt"><span class="t1">' + T('deleteAll') + '</span><span class="t2">' +
        plural(S.chats.length, T('chat1'), T('chat2'), T('chatFew'), T('chatMany')) + '</span></div>' +
    '</div></div></div>';

  // تقرير آخر إغلاق مفاجئ: يظهر فقط عند وجود تقرير محفوظ
  var crashTxt = '';
  try { if (nativeHas('crashReport')) crashTxt = NATIVE.crashReport() || ''; } catch (eC) { crashTxt = ''; }
  if (crashTxt) {
    h += '<div class="set-group"><div class="set-label">' + T('diag') + '</div><div class="set-card">' +
      '<div class="set-row tap" id="setCrash" style="border-bottom:0">' +
        '<span class="lic">' + icon('warn') + '</span>' +
        '<div class="txt"><span class="t1">' + T('crashTitle') + '</span><span class="t2">' +
          T('crashSub') + '</span></div>' +
      '</div></div></div>';
  }

  h += '<div class="about">' +
    '<div class="aname">' + T('appName') + '</div>' +
    '<div>' + T('version') + (UI_REV ? ' · ' + T('uiRev') + UI_REV : '') + '</div>' +
    '<div>' + T('poweredBy') + '</div>' +
    '</div>';

  $('#settingsBody').innerHTML = h;

  revBindSettings();
  $('#setName').addEventListener('change', function () {
    S.settings.userName = this.value.trim() || T('user');
    $('#sbUserName').textContent = S.settings.userName;
    $('#sbAvatar').textContent = S.settings.userName.slice(0, 1);
    save();
  });
  $('#setInstr').addEventListener('change', function () {
    S.settings.instructions = this.value;
    save();
  });

  var swMem = $('#swMem');
  if (swMem) {
    swMem.addEventListener('click', function () {
      MEM.on = !MEM.on;
      this.classList.toggle('on', MEM.on);
      Bridge.memToggle(MEM.on);
      Bridge.haptic(8);
    });
  }
  var sm = $('#setMem');
  if (sm) sm.addEventListener('click', function () { memSheet(); });
  var sd = $('#setDocs');
  if (sd) sd.addEventListener('click', function () { docsSheet(); });
  $('#setConn').addEventListener('click', function () { openSheet(connectorsSheet); });
  $('#setTasks').addEventListener('click', function () { openSheet(tasksSheet); });
  $('#setVoiceAr').addEventListener('click', function () {
    openSheet(function () { voicesSheet('ar'); });
  });
  $('#setVoiceEn').addEventListener('click', function () {
    openSheet(function () { voicesSheet('en'); });
  });
  $('#setVoiceTest').addEventListener('click', function () { runVoiceTest($('#vtOut')); });
  if ($('#setCrash')) {
    $('#setCrash').addEventListener('click', function () {
      Bridge.copy(crashTxt);
      toast(T('crashCopied'));
      try { if (nativeHas('crashClear')) NATIVE.crashClear(); } catch (e2) {}
    });
  }
  function bindSwitch(id, key, after) {
    var el = $(id);
    el.addEventListener('click', function () {
      S.settings[key] = !S.settings[key];
      el.classList.toggle('on', !!S.settings[key]);
      save();
      Bridge.haptic(10);
      if (after) after();
    });
  }
  bindSwitch('#swThink', 'showThinking', null);
  bindSwitch('#swWeb', 'web', syncTools);
  bindSwitch('#swDeep', 'think', syncTools);
  bindSwitch('#swBrowse', 'browse', null);
  bindSwitch('#swHap', 'haptics', null);
  $('#segTheme').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var t = b.getAttribute('data-t');
    if (t === themePref()) return;
    S.settings.theme = t;
    applyTheme(); save(); renderSettings();
    Bridge.haptic(10);
  });
  $('#segFont').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    S.settings.fontSize = b.getAttribute('data-f');
    applyFont(); save(); renderSettings();
  });
  $('#segLang').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var l = b.getAttribute('data-l');
    if (l === LANG) return;
    S.settings.lang = l;
    LANG = l;
    save();
    applyLang();
    renderSidebar();
    updateModelLabel();
    renderSettings();
    Bridge.haptic(10);
  });
  $('#setClear').addEventListener('click', function () {
    showDialog({
      title: T('deleteAll'),
      text: T('willDeleteN') + S.chats.length + T('chatsPermanently'),
      okText: T('deleteAllBtn'),
      danger: true,
      onOk: function () {
        S.chats = [];
        save();
        renderSidebar();
        newChat(true);
        renderSettings();
        toast(T('allDeleted'));
      }
    });
  });
}

function providerName(id) {
  for (var i = 0; i < PROVIDERS.length; i++) if (PROVIDERS[i].id === id) return PROVIDERS[i].name;
  return id;
}

function applyFont() {
  var m = { sm: '15px', md: '16px', lg: '17.5px' };
  document.documentElement.style.setProperty('--fs', m[S.settings.fontSize] || '16px');
}

/* ------------------------------------------------------------ وضع المظهر */

/* السمة المختارة: light أو dark أو auto (تتبع إعداد النظام) */
function themePref() {
  var t = S.settings && S.settings.theme;
  return (t === 'dark' || t === 'auto') ? t : 'light';
}

/* هل الواجهة داكنة الآن فعلياً؟ */
function isDark() {
  var t = themePref();
  if (t === 'dark') return true;
  if (t === 'light') return false;
  try {
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  } catch (e) { return false; }
}

/* يطبّق السمة على الصفحة وعلى الغلاف الأصلي والواجهة الصوتية */
function applyTheme() {
  var dark = isDark();
  var el = document.documentElement;
  el.setAttribute('data-theme', dark ? 'dark' : 'light');
  try { el.style.colorScheme = dark ? 'dark' : 'light'; } catch (e) {}
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#000000' : '#ffffff');
  if (window.ZVOICE && ZVOICE.setDark) { try { ZVOICE.setDark(dark); } catch (e2) {} }
  // إبلاغ الغلاف الأصلي ليلوّن النافذة وشريط الحالة بالمثل
  if (nativeHas('setTheme')) { try { NATIVE.setTheme(dark ? 'dark' : 'light'); } catch (e3) {} }
  try { localStorage.setItem('kw_theme', themePref()); } catch (e4) {}
  if (typeof mirrorBuild === 'function') { try { mirrorBuild(); } catch (e5) {} }
}

/* --------------------------------------------------------- الزجاج السائل */

/* المادة الزجاجية جزء ثابت من هوية الواجهة، لا خيار يُطفأ. تبقى الدالة
   نقطة واحدة لتثبيت الصنف ومزامنة ما يعتمد عليه بعد أي إعادة رسم. */
function applyGlass() {
  var el = document.documentElement;
  el.classList.add('glass');
  el.classList.remove('clear');
  if (S.settings) { S.settings.glass = true; }
  try {
    localStorage.setItem('kw_glass', 'on');
    localStorage.removeItem('kw_glass_clear');
  } catch (e) {}
  if (typeof syncGlass === 'function') syncGlass();
  if (typeof mirrorBuild === 'function') { try { mirrorBuild(); } catch (e2) {} }
}

/* يقيس على الشاشة نفسها هل تُرسم الضبابية فعلاً.
   بعض محرّكات WebView تعلن دعم backdrop-filter ثم لا ترسمه، فتبقى الأسطح
   شفافة بلا تمويه وتبدو الواجهة باهتة. هنا نرسم شريطاً نصفه أسود ونصفه
   أبيض تحت طبقة مموّهة، ويلتقط الغلاف الأصلي بكسلاته الحقيقية: إن لم يوجد
   تدرّج عند الحدّ نضيف صنف noblur فتعود الأسطح صلبة نظيفة. */
function probeBlur() {
  /* رقم المفتاح يرتفع مع كل تغيير في بنية الزجاج، فلا يبقى جهاز حبيس
     حكم قديم صدر عن نسخة سابقة. */
  var KEY = 'kw_blur_ok4';
  var el = document.documentElement;
  var seen = '';
  try { seen = localStorage.getItem(KEY) || ''; } catch (e) {}
  try {
    localStorage.removeItem('kw_blur_ok');
    localStorage.removeItem('kw_blur_ok2');
    localStorage.removeItem('kw_blur_ok3');
  } catch (e0) {}
  if (seen === '0') { el.classList.add('noblur'); return; }
  if (seen === '1') {
    el.classList.add('hasblur');
    if (typeof mirrorStop === 'function') { try { mirrorStop(); } catch (e1) {} }
    return;
  }
  if (el.classList.contains('noblur')) return;
  if (!window.Native || typeof Native.blurProbe !== 'function') return;

  var box = document.createElement('div');
  /* بعد أن صار العرض يملأ الشاشة صار أعلى الصفحة تحت ساعة النظام
     وأيقوناته، فينزل مربّع القياس دونها كي لا يلتقط بكسلاتها. */
  box.setAttribute('style', 'position:fixed;left:0;top:calc(var(--sat) + 4px);'
    + 'width:48px;height:12px;'
    + 'z-index:2147483647;pointer-events:none;overflow:hidden');
  box.innerHTML =
    '<i style="position:absolute;left:0;top:0;width:24px;height:12px;background:#000"></i>'
    + '<i style="position:absolute;left:24px;top:0;width:24px;height:12px;background:#fff"></i>'
    + '<i style="position:absolute;left:0;top:0;width:48px;height:12px;'
    + '-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px)"></i>';
  document.body.appendChild(box);

  function drop() {
    try { if (box.parentNode) box.parentNode.removeChild(box); } catch (e) {}
  }
  window.__blurProbe = function (ok) {
    drop();
    try { localStorage.setItem(KEY, ok ? '1' : '0'); } catch (e) {}
    if (!ok) {
      el.classList.add('noblur');
      return;
    }
    /* المحرّك يركّب الضبابية فعلاً: نسلّمه السطح كاملاً ونطفئ المرآة،
       فالانعكاس يصير فورياً بلا أي تخلّف عن التمرير. */
    el.classList.add('hasblur');
    if (typeof mirrorStop === 'function') { try { mirrorStop(); } catch (e2) {} }
  };
  setTimeout(function () {
    try {
      var r = box.getBoundingClientRect();
      Native.blurProbe(r.left, r.top, 48, 12);
    } catch (e) { drop(); }
  }, 80);
  setTimeout(drop, 2500);
}

// متابعة تغيّر سمة النظام أثناء وضع «تلقائي»
(function () {
  if (!window.matchMedia) return;
  var mq;
  try { mq = window.matchMedia('(prefers-color-scheme: dark)'); } catch (e) { return; }
  function onChange() { if (themePref() === 'auto') applyTheme(); }
  if (mq.addEventListener) mq.addEventListener('change', onChange);
  else if (mq.addListener) mq.addListener(onChange);
}());

/* ------------------------------------------------------------- زر الرجوع */

window.__back = function () {
  if (lightbox.classList.contains('show')) { closeLightbox(); return true; }
  if (dlg.classList.contains('show')) { hideDialog(); return true; }
  if (popmenu.classList.contains('show')) { hideMenu(); return true; }
  if (sheet.classList.contains('show')) {
    if (sheetStack.length > 1) popSheet(); else closeSheet();
    return true;
  }
  if (filePage.classList.contains('show')) { closeFilePage(); return true; }
  if (window.ZNB && ZNB.isOpen() && ZNB.back()) return true;
  if (settingsOpen) { closeSettings(); return true; }
  if (app.classList.contains('drawer-open')) { closeDrawer(); return true; }
  if (activeStream) { stopStream(); return true; }
  return false;
};

/* لوحة مفاتيح خارجية أو جهاز بزرّ هروب: نفس سلّم الإغلاق الذي يسلكه
   زرّ الرجوع في أندرويد، فلا تبقى نافذة معلّقة بلا مخرج */
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape' && e.keyCode !== 27) return;
  if (window.__back && window.__back()) {
    e.preventDefault();
    e.stopPropagation();
  }
});

window.__insets = function (top, bottom) {
  var t = (top > 0 ? top : 0) + 'px';
  var b = (bottom > 0 ? bottom : 0) + 'px';
  var el = document.documentElement;
  el.style.setProperty('--sat', t);
  el.style.setProperty('--sab', b);
  /* توافق مع الاسمين القديمين */
  el.style.setProperty('--inset-top', t);
  el.style.setProperty('--inset-bottom', b);
  /* الغلاف يبلّغ بعد أول رسم، فنحفظ القيمة ليقرأها السكربت المبكر في
     الإقلاع التالي ولا يقفز التخطيط أمام المستخدم. */
  try {
    localStorage.setItem('kw_sat', t);
    localStorage.setItem('kw_sab', b);
  } catch (e) {}
};

/* سحب الدرج بالإصبع */
(function () {
  var sx = 0, sy = 0, drag = false, w = 0;
  var main = $('#main'), sb = $('#sidebar');
  document.addEventListener('touchstart', function (e) {
    if (sheet.classList.contains('show') || settingsOpen) return;
    var t = e.touches[0];
    sx = t.clientX; sy = t.clientY; w = window.innerWidth;
    var open = app.classList.contains('drawer-open');
    drag = open ? true : (sx > w - 26);
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!drag) return;
    var t = e.touches[0];
    var dx = t.clientX - sx;
    var dy = t.clientY - sy;
    if (Math.abs(dy) > Math.abs(dx)) { drag = false; return; }
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!drag) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - sx;
    if (!app.classList.contains('drawer-open') && dx < -40) openDrawer();
    else if (app.classList.contains('drawer-open') && dx > 40) closeDrawer();
    drag = false;
  }, { passive: true });
})();

/* ==========================================================================
   الإجراءات (حركات النموذج) والوسائط والملفات المُنشأة
   ========================================================================== */

/* أيقونة الإجراء: كرة أرضية للبحث والقراءة، صورة، فيديو، ودائرة بصيغة الملف */
function actIconHtml(act, ext, a) {
  var cls = '', inner = '';
  if (act === 'file') {
    var e = String(ext || 'txt').toLowerCase();
    var fam = 'txt';
    if (e === 'pdf') fam = 'pdf';
    else if (e === 'docx' || e === 'doc' || e === 'rtf' || e === 'odt') fam = 'doc';
    else if (e === 'xlsx' || e === 'xls' || e === 'csv' || e === 'tsv') fam = 'xls';
    else if (e === 'pptx' || e === 'ppt') fam = 'doc';
    else if (e === 'png' || e === 'jpg' || e === 'jpeg' || e === 'svg' || e === 'webp') fam = 'img';
    cls = ' ' + fam;
    var lbl = e === 'xlsx' ? 'xls' : (e === 'docx' ? 'doc' : (e === 'pptx' ? 'ppt' : e));
    /* الرمز أولاً ثم الامتداد: صفّ الإجراء يُظهر الورقة وحدها فيبقى
       العمود متجانساً، والبطاقة تحته تحمل الامتداد بحجم مقروء. */
    inner = icon('file') + '<span class="ext">' + esc(lbl.slice(0, 4)) + '</span>';
  } else if (act === 'imagegen') {
    inner = icon('sparkles');
  } else if (act === 'memory') {
    inner = icon('brain');
  } else if (act === 'skill') {
    inner = icon('book');
  } else if (act === 'plan') {
    inner = icon('list');
  } else if (act === 'docs') {
    inner = icon('file');
  } else if (act === 'image') {
    cls = ' img';
    inner = icon('image');
  } else if (act === 'video') {
    cls = ' vid';
    inner = icon('play');
  } else if (act === 'loop') {
    cls = ' warn';
    inner = icon('alert');
  } else if (act === 'browse') {
    cls = ' brw';
    inner = icon('browse');
  } else if (act === 'shot') {
    cls = ' brw';
    inner = icon('shot');
  } else if (act === 'code') {
    cls = ' trm';
    inner = (ext === 'ffmpeg') ? icon('play') : icon('term');
  } else if (act === 'build') {
    var bop = a && a.op;
    /* كتابة ملف داخل مشروع ملفٌ قبل كل شيء: يحمل ورقته وامتداده كبقية
       الملفات، فيقرأ المستخدم نوع ما يُكتب من الأيقونة وحدها */
    if (bop === 'write' && a && a.ext) {
      return actIconHtml('file', a.ext, null);
    }
    cls = ' trm';
    inner = bop === 'deploy' ? icon('rocket')
      : (bop === 'image' ? icon('sparkles') : icon('build'));
  } else if (act === 'ssh') {
    cls = ' trm';
    inner = icon('server');
  } else if (act === 'task') {
    cls = ' clk';
    inner = icon('clock');
  } else if (act === 'widget') {
    cls = ' wgi';
    inner = icon('card');
  } else if (act === 'app') {
    var src = '';
    if (a && a.logo && String(a.logo).indexOf('http') === 0) src = String(a.logo);
    else if (a && a.app) src = appLogo(a.app);
    if (src) {
      var an = String((a && (a.label || a.app)) || '?');
      return '<span class="act-ico app"><i class="act-ini">' +
        esc(an.charAt(0).toUpperCase()) + '</i>' +
        '<img src="' + esc(src) + '" alt="" ' +
        'onload="__logoOk(this)" ' +
        'onerror="__logoErr(this,\'' + esc(String((a && a.app) || '')) + '\')"></span>';
    }
    cls = ' app';
    inner = icon('plug');
  } else {
    inner = icon('globe');
  }
  return '<span class="act-ico' + cls + '">' + inner + '</span>';
}

/* أسماء أدوات الوكيل كما يراها المستخدم العربي.

   طبقة الوكيل تضع اسم الأداة البرمجي حين لا يكون للإجراء وسيط يصلح
   عنواناً، فيقرأ المستخدم العربي «شغّلت Execute code» وهو سطر مكسور
   اللغة. هذه الخريطة تردّ الاسم إلى العربية عند اللغة العربية وحدها. */
var TOOL_AR = {
  'Execute code': 'كوداً', 'Run code': 'كوداً', 'Terminal': 'أمراً',
  'Process manage': 'عملية', 'Browser exec': 'المتصفح',
  'Web search': 'بحثاً', 'Web extract': 'صفحة', 'Search files': 'الملفات',
  'Read file': 'ملفاً', 'Write file': 'ملفاً', 'Patch': 'تعديلاً',
  'Vision analyze': 'صورة', 'Memory': 'الذاكرة', 'Todo list': 'قائمة المهام',
  'Skill manage': 'مهارة', 'Skill view': 'مهارة', 'Skills list': 'المهارات',
  'Delegate task': 'مهمة فرعية', 'Manage connections': 'الموصّلات',
  'Tool search': 'أداة', 'Tool describe': 'أداة', 'Tool call': 'أداة',
  'Session search': 'المحادثات', 'Cronjob manage': 'مهمة مجدولة',
  'Computer use': 'الحاسوب', 'Browser vault': 'الجلسات',
  'Text to speech': 'نطقاً'
};

function toolName(s) {
  if (!s) return '';
  if (LANG !== 'ar') return s;
  return TOOL_AR[s] || s;
}

/* نص الإجراء بحسب نوعه وحالته */
function actText(a) {
  var q = '<b>' + esc(toolName(a.label || '')) + '</b>';
  var done = a.state !== 'run';
  if (a.act === 'image') return (done ? T('actImageDone') : T('actImage')) + q + (done ? '' : T('inSources'));
  if (a.act === 'video') return (done ? T('actVideoDone') : T('actVideo')) + q + (done ? '' : T('inSources'));
  if (a.act === 'read') return (done ? T('actReadDone') : T('actRead')) + q;
  if (a.act === 'browse') return browseText(a, q, done);
  if (a.act === 'imagegen') return (done ? T('actGenDone') : T('actGen')) + q;
  if (a.act === 'memory') return (done ? T('actMemDone') + q : T('actMem'));
  if (a.act === 'skill') return (done ? T('actSkillDone') : T('actSkill')) + q;
  if (a.act === 'plan') return done ? T('actPlanDone') : T('actPlan');
  if (a.act === 'docs') return (done ? T('actDocsDone') : T('actDocs')) + q;
  if (a.act === 'loop') return T('actLoop');
  if (a.act === 'code') return (done ? T('actCodeDone') : T('actCode')) + q;
  if (a.act === 'ssh') return (done ? T('actSshDone') : T('actSsh')) + q;
  if (a.act === 'task') return (done ? T('actTaskDone') : T('actTask')) + q;
  if (a.act === 'widget') return (done ? T('actWgDone') : T('actWg')) + q;
  if (a.act === 'app') return (done ? T('actAppDone') : T('actApp')) + q;
  if (a.act === 'shot') {
    return a.label ? ((done ? T('actShotDone') : T('actShot')) + q)
      : (done ? T('actShotPageDone') : T('actShotPage'));
  }
  if (a.act === 'file') {
    if (a.state === 'fail') return T('actFileFail') + q;
    /* قراءة ملف موجود ليست إنشاءه، وتعديله ليس إنشاءه: بغير هذا التمييز
       يظهر الملف الواحد مرّتين بالعبارة نفسها فيبدو السجلّ مكرّراً. */
    var fop = a.op || 'new';
    if (fop === 'read') return (done ? T('actFReadDone') : T('actFRead')) + q;
    if (fop === 'edit') return (done ? T('actEditDone') : T('actEdit')) + q;
    if (fop === 'del') return (done ? T('actDelDone') : T('actDel')) + q;
    return (done ? T('actFileDone') : T('actFile')) + q;
  }
  if (a.act === 'build') {
    var op = a.op || 'new';
    if (op === 'write') return (done ? T('actWriteDone') : T('actWrite')) + q;
    if (op === 'check') return (done ? T('actCheckDone') : T('actCheck')) + q;
    if (op === 'deploy') return (done ? T('actDeployDone') : T('actDeploy')) + q;
    if (op === 'image') return (done ? T('actArtDone') : T('actArt')) + q;
    return (done ? T('actBuildDone') : T('actBuild')) + q;
  }
  return (done ? T('actSearchDone') : T('actSearch')) + q + (done ? '' : T('inSources'));
}

/* صياغة جملة إجراء المتصفح بحسب نوع العملية */
function browseText(a, q, done) {
  var op = a.op || 'open';
  var has = !!(a.label || '');
  if (op === 'click') return (done ? T('opClickDone') : T('opClick')) + (has ? q : '');
  if (op === 'type') return (done ? T('opTypeDone') : T('opType')) + (has ? '«' + q + '»' : '');
  if (op === 'scroll') return done ? T('opScrollDone') : T('opScroll');
  if (op === 'back') return done ? T('opBackDone') : T('opBack');
  if (op === 'forward' || op === 'reload') return done ? T('opReloadDone') : T('opReload');
  if (op === 'fill') return done ? T('opFillDone') : T('opFill') + (has ? ' (' + q + ')' : '');
  if (op === 'login') return (done ? T('opLoginDone') : T('opLogin')) + (has ? ' ' + q : '');
  return (done ? T('actBrowseDone') : T('actBrowse')) + (has ? q : '');
}

/* عدّاد النتائج بعد انتهاء الإجراء، بصيغة جمع عربية سليمة */
function plural(n, one, two, few, many) {
  if (LANG === 'en') return n + ' ' + (n === 1 ? one : two);
  if (n === 1) return one;
  if (n === 2) return two;
  if (n <= 10) return n + ' ' + few;
  return n + ' ' + many;
}
function actCount(a) {
  if (a.state !== 'done' || !a.count) return '';
  var t;
  if (a.act === 'image') t = plural(a.count, T('img1'), T('img2'), T('imgFew'), T('imgMany'));
  else if (a.act === 'video') t = plural(a.count, T('vid1'), T('vid2'), T('vidFew'), T('vidMany'));
  else t = plural(a.count, T('src1'), T('src2'), T('srcFew'), T('srcMany'));
  return '<span class="act-done">· ' + t + '</span>';
}

/* يبني تسلسل الخطوات: كل مخرَج ملتصق بالإجراء الذي أنتجه.
   يرقّي المحادثات القديمة تلقائياً بإلحاق كل مخرَج بأقرب إجراء مناسب. */
function toSteps(m) {
  if (!m.gens) m.gens = [];
  if (m.steps && m.steps.length) return m.steps;
  var acts = m.acts || [], out = [], i, j;
  for (i = 0; i < acts.length; i++) out.push({ ai: i });

  var used = {};
  var media = m.media || [];
  for (i = 0; i < media.length; i++) {
    var want = (media[i].mediaType === 'video') ? 'video' : null;
    var hit = -1;
    for (j = 0; j < out.length; j++) {
      var ak = acts[out[j].ai] ? acts[out[j].ai].act : '';
      if (out[j].mi === undefined && !used['m' + j] &&
          (ak === 'image' || ak === 'video' || ak === 'shot') &&
          (!want || ak === want)) { hit = j; break; }
    }
    if (hit < 0) {
      acts.push({ act: want || 'image', state: 'done', label: '' });
      out.push({ ai: acts.length - 1 });
      hit = out.length - 1;
    }
    out[hit].mi = i;
    used['m' + hit] = 1;
  }

  var files = m.files || [];
  for (i = 0; i < files.length; i++) {
    var fh = -1;
    for (j = 0; j < out.length; j++) {
      if (out[j].fi === undefined && acts[out[j].ai] &&
          acts[out[j].ai].act === 'file' && acts[out[j].ai].state !== 'fail') {
        fh = j; break;
      }
    }
    if (fh < 0) {
      acts.push({ act: 'file', state: 'done', label: files[i].name || '',
        ext: files[i].ext || '' });
      out.push({ ai: acts.length - 1 });
      fh = out.length - 1;
    }
    out[fh].fi = i;
  }

  if (m.term && m.term.length) {
    var ci = -1;
    for (j = 0; j < out.length; j++) {
      if (acts[out[j].ai] && acts[out[j].ai].act === 'code') ci = j;
    }
    if (ci < 0) {
      acts.push({ act: 'code', state: 'done', label: '' });
      out.push({ ai: acts.length - 1 });
      ci = out.length - 1;
    }
    out[ci].t = m.term;
  }

  m.acts = acts;
  m.steps = out;
  return out;
}

/* ===================== صفوف الإجراءات =====================

   سطر واحد لكل إجراء: أيقونة صغيرة محايدة ثم جملة تُقصّ عند الحافة،
   وبارتفاع واحد لكل الصفوف فيبدو العمود منتظماً. الإجراء الجاري يلمع
   ويعرض زمنه، والمتتابع الصامت يُطوى في مجموعة واحدة قابلة للفتح. */

/* ================= الصفّ الحيّ: ما يجري الآن، لا ما انتهى =================

   النموذج يدفّق مدخلات أداة واحدة عشرات الثواني حين يكتب ملفاً كاملاً.
   قياس حقيقي على مهمة «لعبة flabby bird» سجّل فجوة ٥٣٫٥ ثانية بلا حدث
   واحد يصل إلى الشاشة. هذه الكتلة تحوّل نبضات الجانب الأصلي إلى صفّ
   يظهر لحظة بدء الكتابة: مسار الملف بامتداده، وحجمه وهو ينمو، وعدّاد
   يتحرّك كل ثانية. وإن صمت كل شيء يُعلن الصمت صراحةً بدل إخفائه. */

/* فرقٌ جوهريّ كان مفقوداً: صمت النموذج شيء، وانقطاع القناة شيء آخر.
   الجسر يرسل نبضة كل خمس عشرة ثانية؛ ما دامت تصل فالاتصال سليم مهما
   أطال النموذج التفكير، ومن الظلم أن يُكتب «الاتصال بطيء» عندئذ. */
var LIVE_STALL = 26000;   /* صمت القناة كلها: هنا فقط يُتَّهم الاتصال */
var LIVE_DEEP = 25000;    /* صمت النموذج وحده مع قناة حيّة: شغل طويل */
var lastEvAt = 0;         /* آخر تقدّم حقيقي من النموذج */
var lastAlvAt = 0;        /* آخر دليل على حياة القناة: نبضةً كان أو حدثاً */

function liveBeat() { lastEvAt = Date.now(); lastAlvAt = lastEvAt; }
function liveAlive() { lastAlvAt = Date.now(); }
function liveSilence() { return lastEvAt ? (Date.now() - lastEvAt) : 0; }
function connSilence() { return lastAlvAt ? (Date.now() - lastAlvAt) : 0; }

/* حجم مقروء بجانب اسم الملف الجاري كتابته */
function sizeText(n) {
  if (!n) return '';
  if (n < 1024) return n + 'B';
  if (n < 1024 * 1024) return (Math.round(n / 102.4) / 10) + 'KB';
  return (Math.round(n / 104857.6) / 10) + 'MB';
}

function extOf(path) {
  var p = String(path || '');
  var s = p.lastIndexOf('/');
  if (s >= 0) p = p.slice(s + 1);
  var d = p.lastIndexOf('.');
  return d > 0 ? p.slice(d + 1).toLowerCase() : '';
}

/* اسم الأداة بلغة المستخدم، قبل أن يكتمل استدعاؤها */
function rcToolName(tool) {
  var t = String(tool || '');
  if (t === 'plan') return T('rcPlanning');
  if (t === 'project_new') return T('rcCreating');
  if (t === 'project_write' || t === 'create_file') return T('rcWriting');
  if (t === 'project_edit') return T('rcEditing');
  if (t === 'project_read') return T('rcReading');
  if (t === 'project_check') return T('rcChecking');
  if (t === 'project_build' || t === 'site_deploy') return T('rcDeploying');
  if (t === 'project_shot') return T('rcShooting');
  if (t === 'project_image' || t === 'generate_image') return T('rcIllustrating');
  if (t.indexOf('search') >= 0) return T('rcSearching');
  if (t.indexOf('read_page') >= 0 || t.indexOf('fetch') >= 0) return T('rcReading');
  if (t.indexOf('browser') === 0) return T('rcBrowsing');
  if (t.indexOf('shot') >= 0) return T('rcShooting');
  if (t.indexOf('run_code') >= 0 || t.indexOf('shell') >= 0 ||
      t.indexOf('terminal') >= 0) return T('rcRunning');
  if (t.indexOf('schedule') >= 0) return T('rcScheduling');
  if (t.indexOf('remember') >= 0 || t.indexOf('memory') >= 0) return T('rcSaving');
  if (t.indexOf('skill') >= 0) return T('rcUsing');
  if (t.indexOf('app_') === 0 || t.indexOf('conn') >= 0) return T('rcCalling');
  return T('rcUsing');
}

/* مضيف الصفحة وحده: العنوان الكامل أطول من أن يُقرأ في سطر */
function hostOf(u) {
  var s = String(u || '');
  var i = s.indexOf('://');
  if (i >= 0) s = s.slice(i + 3);
  i = s.indexOf('/');
  if (i >= 0) s = s.slice(0, i);
  return s;
}

/* نصّ الصفّ العابر (تفكير، أداة قيد التحضير، تصفّح) */
function liveText(lv) {
  if (!lv) return '';
  if (lv.k === 'think') return esc(T('rcThinking'));
  if (lv.k === 'wait') return esc(T('rcWaiting'));
  if (lv.k === 'busy') return esc(lv.label || T('rcWaiting'));
  if (lv.k === 'web') {
    return esc(T('rcBrowsing')) + (lv.label ? ' ' + esc(lv.label) : '');
  }
  return esc(rcToolName(lv.tool)) + (lv.label ? ' ' + esc(lv.label) : '');
}

function liveIcon(lv) {
  if (lv.k === 'think' || lv.k === 'wait' || lv.k === 'busy') {
    return actIconHtml('plan', '', null);
  }
  if (lv.k === 'web') return actIconHtml('browse', '', { op: 'open' });
  var t = String(lv.tool || '');
  if (t.indexOf('search') >= 0) return actIconHtml('search', '', null);
  if (t === 'project_check' || t === 'project_build') {
    return actIconHtml('build', '', { op: t === 'project_build' ? 'deploy' : 'check' });
  }
  if (t === 'project_shot') return actIconHtml('shot', '', null);
  return actIconHtml('build', '', { op: 'new' });
}

function liveRowHtml(m) {
  var lv = m.live;
  if (!lv) return '';
  return '<div class="step run lv">' +
    '<div class="step-head">' + liveIcon(lv) +
    '<span class="step-tx">' + liveText(lv) + '</span>' +
    '<i class="step-sl"></i>' +
    '<i class="step-el" data-t0="' + (lv.t0 || 0) + '">' +
    elapsedText(lv.t0) + '</i></div></div>';
}

/* الصفّ الحيّ الحالي: عابر في m.live أو صفّ إجراء حقيقي عليه علم live */
function liveAct(m) {
  var acts = m.acts || [];
  for (var i = 0; i < acts.length; i++) {
    if (acts[i].live && acts[i].state === 'run') return acts[i];
  }
  return null;
}

function liveKey(m) {
  if (m.live) return 'L' + m.live.k + ':' + (m.live.tool || '') + ':' + (m.live.label || '');
  var a = liveAct(m);
  if (a) return 'A' + (a.act || '') + ':' + (a.op || '') + ':' + (a.label || '');
  return '';
}

function liveInner(m) {
  if (m.live) return liveText(m.live);
  var a = liveAct(m);
  if (!a) return '';
  var tx = actText(a).replace(/<\/?b>/g, '');
  if (a.bytes) tx += ' <i class="step-kb">· ' + sizeText(a.bytes) + '</i>';
  return tx;
}

/* يُظهر الصفّ الحيّ بأقل كلفة ممكنة: تحديث نصّ في مكانه ما دام شكل الصفّ
   نفسه لم يتغيّر، وإعادة رسم كاملة حين يتغيّر. النبضات تصل أربع مرات في
   الثانية، وإعادة رسم المحادثة كلها بهذا المعدّل تُثقل عتاداً ضعيفاً. */
function liveRefresh(st, full) {
  var m = st.m;
  if (!m || !st.el) return;
  var k = liveKey(m);
  if (k) {
    st.el.classList.add('has-live');
  } else {
    st.el.classList.remove('has-live');
  }
  if (!full && k && k === st.lvKey) {
    var row = st.el.querySelector('.step.lv .step-tx');
    if (row) { row.innerHTML = liveInner(m); stepTicker(); return; }
  }
  st.lvKey = k;
  renderExtras(st.el, m);
  stepTicker();
  scrollToEnd(false);
}

/* يُطوى الصفّ العابر فور وصول أي مخرَج حقيقي */
function clearLive(st) {
  var m = st.m;
  if (!m) return;
  if (m.live) { m.live = null; st.lvKey = ''; }
  if (st.el) st.el.classList.remove('has-live');
}

/* حارس الانتظار: ما دام البثّ مفتوحاً ولا يصل شيء ولا يلمع صفّ، يُكتب
   الانتظار صراحةً مع عدّاد يتحرّك. الصمت المجهول هو ما يجعل المستخدم
   يظن أن التطبيق مات؛ الصمت المُعلن انتظارٌ يحتمله. */
var LIVE_WAIT = 1400;   /* صمت أطول من هذا يستحق صفّاً يشرحه */
var LIVE_LONG = 12000;  /* وبعد هذا الحدّ تتغيّر الكلمة: انتظار لا تفكير */
var lwTick = 0;
function liveWatch() {
  if (lwTick) return;
  lwTick = setInterval(function () {
    if (!activeStream) { clearInterval(lwTick); lwTick = 0; return; }
    var st = activeStream, m = st.m, i;
    if (!m) return;
    var q = liveSilence();
    if (q < LIVE_WAIT) return;
    if (liveAct(m)) { stepTicker(); return; }
    var acts = m.acts || [];
    for (i = 0; i < acts.length; i++) {
      if (acts[i].state === 'run') { stepTicker(); return; }
    }
    /* صفّ الانشغال يحمل سبباً حقيقياً من الخادم: لا يُستبدل بتخمين عام */
    if (m.live && m.live.k === 'busy') { stepTicker(); return; }
    var k = q < LIVE_LONG ? 'think' : 'wait';
    if (m.live && m.live.k === k) { stepTicker(); return; }
    m.live = { k: k, tool: '', label: '', t0: lastEvAt };
    liveRefresh(st, true);
  }, 500);
}

var TG_MIN = 3;        /* أقل عدد صفوف صامتة يستحق الطيّ */
var tgOpen = {};       /* حالة الفتح تبقى عبر إعادات الرسم */
var RUN_MAX = 600000;  /* صفّ بقي «جارياً» أكثر من عشر دقائق مات فعلياً */

/* زمن منقضٍ بصيغة قصيرة لاتينية، كما تعرضه أدوات المطوّرين */
function elapsedText(t0) {
  if (!t0) return '';
  var s = Math.round((Date.now() - t0) / 1000);
  if (s < 0) s = 0;
  if (s < 60) return s + 's';
  return Math.floor(s / 60) + 'm ' + (s % 60) + 's';
}

/* عدّاد واحد لكل الصفوف الجارية، يتوقّف وحده حين لا يبقى صفّ */
var stTick = 0;
function stepTicker() {
  if (stTick) return;
  stTick = setInterval(function () {
    var els = document.querySelectorAll('.step-el');
    if (!els.length) { clearInterval(stTick); stTick = 0; return; }
    for (var i = 0; i < els.length; i++) {
      els[i].textContent = elapsedText(Number(els[i].getAttribute('data-t0')) || 0);
    }
    /* الصمت الطويل يُقال صراحةً على آخر صفّ جارٍ: المستخدم يستحق أن يعرف
       أن الانتظار من الشبكة أو من النموذج، لا أن التطبيق مات */
    /* الزجاج يستنسخ المحادثة في مرآتين؛ الإعلان يُكتب في المحادثة نفسها
       وإلا ذهب إلى نسخة لا يقرأها أحد */
    var th = document.getElementById('thread');
    var sl = th ? th.querySelectorAll('.step.run .step-sl') : [];
    var q = activeStream ? liveSilence() : 0;
    var cq = activeStream ? connSilence() : 0;
    for (i = 0; i < sl.length; i++) {
      var last = activeStream && i === sl.length - 1;
      /* الصفّ يعرض عدّاده بنفسه، فلا داعي لرقم ثانٍ بجانبه */
      var note = '';
      if (last && cq > LIVE_STALL) note = ' · ' + T('rcSlow');
      else if (last && q > LIVE_DEEP) note = ' · ' + T('rcDeep');
      sl[i].textContent = note;
    }
  }, 1000);
}

/* تسمية المجموعة المطويّة */
function toolsLabel(k) {
  if (LANG === 'en') return k + ' tools used';
  return k + ' ' + (k <= 10 ? T('toolsFew') : T('toolsMany'));
}

/* صفّ واحد: يعيد شفرته وهل هو صامت (بلا مخرَج تحته) */
function stepRow(m, s, a) {
  var inner = '';
  if (a.sources && a.sources.length) inner += srcsHtml(a.sources);
  if (s.mi !== undefined && m.media) inner += mediaHtml(m.media, s.mi);
  if (s.t && s.t.length) inner += termHtml(s.t);
  if (s.gi !== undefined && m.gens && m.gens[s.gi]) inner += genHtml(m.gens[s.gi]);

  var head = a;
  if (s.fi !== undefined && m.files && m.files[s.fi]) {
    inner += filesHtml([m.files[s.fi]]);
    /* البطاقة تحمل الاسم، فلا يتكرّر في السطر فوقها */
    head = { act: a.act, state: a.state, ext: a.ext, label: '' };
  }

  var run = (a.state === 'run') &&
    !(a.t0 && (Date.now() - a.t0) > RUN_MAX);
  /* النص اللامع لون واحد متدرّج، فلا مكان لكلمة عريضة داخله */
  var tx = actText(head) + actCount(a);
  if (run) tx = tx.replace(/<\/?b>/g, '');
  var el = run
    ? '<i class="step-el" data-t0="' + (a.t0 || 0) + '">' + elapsedText(a.t0) + '</i>'
    : '';

  /* الحجم ينمو أمام العين أثناء كتابة الملف: برهان حيّ على أن العمل جارٍ
     حتى حين لا يصل أي حدث آخر */
  if (a.live && a.bytes) tx += ' <i class="step-kb">· ' + sizeText(a.bytes) + '</i>';
  var cls = 'step' + (run ? ' run' : '') + (a.live && run ? ' lv' : '') +
    (a.state === 'fail' ? ' bad' : '');
  return {
    /* صفّ الخطة عنوان المهمة كلّها، فلا يُدفن داخل مجموعة مطويّة */
    bare: !inner && !run && a.act !== 'plan',
    html: '<div class="' + cls + '">' +
      '<div class="step-head">' + actIconHtml(a.act, a.ext, a) +
      '<span class="step-tx">' + tx + '</span>' +
      (run ? '<i class="step-sl"></i>' : '') + el + '</div>' +
      (inner ? '<div class="step-body">' + inner + '</div>' : '') +
      '</div>'
  };
}

function stepsHtml(m) {
  var list = toSteps(m);
  if (!list.length && !m.live) return '';
  var acts = m.acts || [];
  var rows = [], i;

  for (i = 0; i < list.length; i++) {
    var s = list[i];
    var a = acts[s.ai];
    if (!a) continue;
    /* البطاقة تشرح نفسها بالكامل، فسطر الإجراء فوقها ضجيج بصري */
    if (s.wi !== undefined && m.widgets && m.widgets[s.wi]) {
      rows.push({ bare: false,
        html: '<div class="step wstep">' + widgetHtml(m.widgets[s.wi], m.id, s.wi) + '</div>' });
      continue;
    }
    rows.push(stepRow(m, s, a));
  }
  if (!rows.length && !m.live) return '';

  var h = '<div class="steps">', g = 0;
  i = 0;
  while (i < rows.length) {
    var j = i;
    while (j < rows.length && rows[j].bare) j++;
    var k = j - i;
    if (k >= TG_MIN) {
      var key = (m.id || '') + ':' + g;
      h += '<div class="tgroup' + (tgOpen[key] ? ' open' : '') +
        '" data-tg="' + esc(key) + '">' +
        '<button class="tg-head" type="button">' + icon('chev', 'ic-xs') +
        '<span>' + esc(toolsLabel(k)) + '</span></button>' +
        '<div class="tg-body">';
      for (var q = i; q < j; q++) h += rows[q].html;
      h += '</div></div>';
      g++;
      i = j;
    } else {
      h += rows[i].html;
      i++;
    }
  }
  /* ما يجري الآن يبقى في الذيل، تحت كل ما انتهى */
  return h + liveRowHtml(m) + '</div>';
}

/* فتح وطيّ مجموعة الأدوات */
document.addEventListener('click', function (e) {
  var t = e.target;
  if (!t || !t.closest) return;
  var hd = t.closest('.tg-head');
  if (!hd) return;
  var g = hd.parentNode;
  if (!g) return;
  var key = g.getAttribute('data-tg') || '';
  var open = !(g.className.indexOf('open') >= 0);
  g.className = 'tgroup' + (open ? ' open' : '');
  if (key) { if (open) tgOpen[key] = 1; else delete tgOpen[key]; }
  try { Bridge.haptic(6); } catch (eh) {}
}, false);

/* ------------------------------------------------- الصور المولّدة

   أثناء التوليد يظهر مستطيل بنسبة الصورة نفسها مملوء بشبكة نقاط
   نابضة، تماماً كما يفعل ChatGPT، فيعرف المستخدم المقاس قبل وصول
   الصورة ولا تقفز المحادثة عند ظهورها. */

function genHtml(g) {
  if (!g) return '';
  var w = g.w || 1024, h = g.h || 1024;
  var pad = (h / w) * 100;
  if (pad > 170) pad = 170;
  if (pad < 50) pad = 50;
  if (g.state === 'run') {
    return '<div class="genwrap"><div class="genbox" style="padding-bottom:' + pad.toFixed(2) + '%">' +
      '<div class="gendots"></div>' +
      '<span class="genlbl">' + T('creatingImage') + '</span>' +
      '</div></div>';
  }
  if (g.state === 'filtered' || g.state === 'fail') {
    return '<div class="genwrap"><div class="genbox gfail" style="padding-bottom:' + pad.toFixed(2) + '%">' +
      '<span class="genlbl">' + (g.state === 'filtered' ? T('imgFiltered') : T('imgFailed')) + '</span>' +
      '</div></div>';
  }
  return '<div class="genwrap"><div class="genbox gdone" style="padding-bottom:' + pad.toFixed(2) + '%">' +
    '<img class="genimg" src="' + esc(g.url || '') + '" data-gen="' + esc(g.url || '') + '" alt="">' +
    '</div>' +
    '<div class="genbar">' +
    '<span class="gdim" dir="ltr">' + w + ' \u00d7 ' + h + '</span>' +
    '<button class="genbtn" data-gsave="' + esc(g.url || '') + '">' + icon('dl', 'ic-sm') +
      '<span>' + T('save') + '</span></button>' +
    '<button class="genbtn" data-gshare="' + esc(g.url || '') + '">' + icon('share', 'ic-sm') +
      '<span>' + T('share') + '</span></button>' +
    '</div></div>';
}

/* شرائح المصادر: صف أفقي مضغوط بدل قائمة عمودية */
function srcsHtml(src) {
  var h = '<div class="act-srcs">';
  for (var j = 0; j < src.length && j < 6; j++) {
    var s = src[j];
    var site = String(s.site || s.url || '').replace(/^https?:\/\//, '').split('/')[0];
    site = site.replace(/^www\./, '');
    h += '<span class="act-src" data-url="' + esc(s.url || '') + '">' +
      '<span class="fav">' + esc(site.slice(0, 1)) + '</span>' +
      '<span class="st">' + esc(s.title || site) + '</span></span>';
  }
  return h + '</div>';
}

/* شبكة الصور / مقاطع الفيديو */
function mediaHtml(list, only) {
  if (!list || !list.length) return '';
  var h = '';
  for (var g = 0; g < list.length; g++) {
    if (only !== undefined && only !== null && g !== only) continue;
    var grp = list[g];
    var items = grp.items || [];
    if (!items.length) continue;
    if (grp.mediaType === 'shot') {
      for (var k = 0; k < items.length; k++) {
        var sh = items[k];
        h += '<div class="shot" data-mi="' + k + '" data-mgi="' + g + '">' +
          (sh.title ? '<div class="shot-cap">' + icon('browse') + '<span>' + esc(sh.title) + '</span></div>' : '') +
          '<span class="shot-img"><img src="' + esc(sh.url || '') + '" alt=""></span></div>';
      }
      continue;
    }
    var max = 6;
    h += '<div class="imggrid' + (items.length <= 2 ? ' two' : '') + '" data-mg="' + g + '">';
    for (var i = 0; i < items.length && i < max; i++) {
      var it = items[i];
      var more = (i === max - 1 && items.length > max);
      h += '<span class="gi' + (more ? ' more' : '') + '"' +
        (more ? ' data-more="+' + (items.length - max + 1) + '"' : '') +
        ' data-mi="' + i + '" data-mgi="' + g + '">' +
        '<img src="' + esc(it.thumb || it.url || '') + '" alt="" loading="lazy"></span>';
    }
    h += '</div>';
  }
  return h;
}

function fileFam(ext) {
  var e = String(ext || '').toLowerCase();
  if (e === 'pdf') return 'pdf';
  if (e === 'docx' || e === 'doc' || e === 'rtf' || e === 'odt') return 'doc';
  if (e === 'xlsx' || e === 'xls' || e === 'csv' || e === 'tsv') return 'xls';
  if (e === 'pptx' || e === 'ppt') return 'ppt';
  if (e === 'zip' || e === 'rar' || e === '7z') return 'zip';
  if (e === 'png' || e === 'jpg' || e === 'jpeg' || e === 'webp' || e === 'svg') return 'img';
  return 'txt';
}

function filesHtml(list) {
  if (!list || !list.length) return '';
  var h = '';
  for (var i = 0; i < list.length; i++) {
    var f = list[i];
    var e = String(f.ext || '').toLowerCase();
    h += '<div class="filecard" data-fid="' + esc(f.id || '') + '">' +
      '<span class="fc-ico ' + fileFam(e) + '">' + icon('file') +
        '<span class="ext">' + esc((e === 'xlsx' ? 'xls' : e === 'docx' ? 'doc' : e === 'pptx' ? 'ppt' : e).slice(0, 4)) + '</span></span>' +
      '<div class="fc-main">' +
        '<div class="fc-name">' + esc(f.name || '') + '</div>' +
        '<div class="fc-sub">' + esc(f.sizeText || '') + '</div>' +
      '</div>' +
      '<button class="fc-btn" data-fa="preview" aria-label="' + esc(T('previewFile')) + '">' + icon('eye') + '</button>' +
      '<button class="fc-btn" data-fa="save" aria-label="' + esc(T('download')) + '">' + icon('dl') + '</button>' +
      '<button class="fc-btn" data-fa="share" aria-label="' + esc(T('share')) + '">' + icon('share') + '</button>' +
      '</div>';
  }
  return h;
}

/* يضع/يحدّث الإجراءات فوق النص والوسائط والملفات تحته */
/* يضع تسلسل العمل فوق النص، ولا يترك شيئاً معلّقاً تحته */
function renderExtras(el, m) {
  if (!el) return;
  var body = $('.body', el);
  if (!body) return;

  var ah = stepsHtml(m);
  var slot = $('.acts-slot', el);
  if (!slot) {
    slot = document.createElement('div');
    slot.className = 'acts-slot';
    body.parentNode.insertBefore(slot, body);
  }
  if (slot.innerHTML !== ah) slot.innerHTML = ah;

  var out = $('.out-slot', el);
  if (out && out.innerHTML !== '') out.innerHTML = '';

  var tb = slot.querySelectorAll('.term-out');
  for (var i = 0; i < tb.length; i++) tb[i].scrollTop = tb[i].scrollHeight;

  stepTicker();
}

/* بطاقة خَرْج التيرمينال داخل الرد */
function termHtml(lines) {
  if (!lines || !lines.length) return '';
  /* الجانب الأصلي يرسل مصفوفة أسطر، لكن أي مسار يرسل نصاً واحداً كان
     يُقرأ حرفاً حرفاً فيظهر الخَرْج عموداً من حروف مفردة. نقسّمه هنا. */
  if (typeof lines === 'string') {
    lines = lines.replace(/\r/g, '').split('\n');
    while (lines.length && lines[lines.length - 1] === '') lines.pop();
    if (!lines.length) return '';
  }
  var h = '<div class="term-card"><div class="term-bar">' + icon('term', 'ic-xs') +
    '<span>' + T('terminal') + '</span></div><div class="term-out">';
  for (var i = 0; i < lines.length; i++) {
    var ln = lines[i];
    if (ln !== null && typeof ln === 'object') {
      ln = ln.t || ln.text || ln.line || '';
    }
    h += '<div class="tl">' + esc(String(ln)) + '</div>';
  }
  return h + '</div></div>';
}

/* ============================================================ بطاقات المحادثة

   رقم في منتصف فقرة يُقرأ مرّة ويُنسى؛ البطاقة تُقرأ بنظرة واحدة وتبقى.
   كل بطاقة هنا أبيض على أسود بلا ألوان زخرفية: الرقم الكبير هو البطل،
   وما حوله رمادي صغير. الطقس والمال يصلان مملوءين ببيانات جُلبت لحظتها
   من المصدر، فلا يظهر على الشاشة رقم كتبه النموذج من ذاكرته. */

function wgIc(n) {
  var s = '<svg class="wg-ic" viewBox="0 0 24 24" aria-hidden="true">';
  var cloud = '<path d="M7.2 18.4h9.3a4.05 4.05 0 0 0 .42-8.08 6.1 6.1 0 0 0-11.5-.6A3.85 3.85 0 0 0 7.2 18.4z"/>';
  var cloudCut = '<path stroke="#fff" stroke-width="1.8" ' +
    'd="M7.2 18.4h9.3a4.05 4.05 0 0 0 .42-8.08 6.1 6.1 0 0 0-11.5-.6A3.85 3.85 0 0 0 7.2 18.4z"/>';
  var cloudHi = '<path d="M7.2 15.6h9.3a4.05 4.05 0 0 0 .42-8.08 6.1 6.1 0 0 0-11.5-.6A3.85 3.85 0 0 0 7.2 15.6z"/>';
  if (n === 'sun') {
    s += '<circle cx="12" cy="12" r="4.6"/>';
    s += '<g stroke="currentColor" stroke-width="1.9" stroke-linecap="round">';
    s += '<path d="M12 2.4v2.5M12 19.1v2.5M2.4 12h2.5M19.1 12h2.5' +
      'M5.2 5.2l1.8 1.8M17 17l1.8 1.8M18.8 5.2L17 7M7 17l-1.8 1.8"/></g>';
  } else if (n === 'moon') {
    s += '<path d="M20.4 14.9A8.6 8.6 0 0 1 9.1 3.6a8.9 8.9 0 1 0 11.3 11.3z"/>';
  } else if (n === 'pmoon') {
    s += '<g transform="translate(11.75 2.35) scale(.404)">' +
      '<path d="M20.4 14.9A8.6 8.6 0 0 1 9.1 3.6a8.9 8.9 0 1 0 11.3 11.3z"/></g>' + cloudCut;
  } else if (n === 'part') {
    s += '<circle cx="16.6" cy="7.2" r="3.5"/>' + cloudCut;
  } else if (n === 'cloud') {
    s += cloud;
  } else if (n === 'rain') {
    s += cloudHi + '<g stroke="currentColor" stroke-width="1.9" stroke-linecap="round">' +
      '<path d="M8.6 18.1l-1 2.6M12.4 18.1l-1 2.6M16.2 18.1l-1 2.6"/></g>';
  } else if (n === 'drizzle') {
    s += cloudHi + '<g stroke="currentColor" stroke-width="1.9" stroke-linecap="round">' +
      '<path d="M9.4 18.4l-.5 1.5M13.2 18.4l-.5 1.5"/></g>';
  } else if (n === 'snow') {
    s += cloudHi + '<g stroke="currentColor" stroke-width="1.7" stroke-linecap="round">' +
      '<path d="M8.8 19.4h1.6M9.6 18.6v1.6M13.6 19.4h1.6M14.4 18.6v1.6"/></g>';
  } else if (n === 'storm') {
    s += cloudHi + '<path d="M12.9 17.2l-3.3 3.1h2.1l-.9 2.5 3.4-3.3h-2.1z"/>';
  } else if (n === 'fog') {
    s += cloudHi + '<g stroke="currentColor" stroke-width="1.9" stroke-linecap="round">' +
      '<path d="M6.4 18.6h11M8.4 21.2h7"/></g>';
  } else if (n === 'up') {
    s += '<path d="M12 5.5l6.2 7.4h-3.6v5.6h-5.2v-5.6H5.8z"/>';
  } else if (n === 'down') {
    s += '<path d="M12 18.5l-6.2-7.4h3.6V5.5h5.2v5.6h3.6z"/>';
  } else if (n === 'check') {
    s += '<path d="M9.6 17.2L4.8 12.4l1.7-1.7 3.1 3.1 7.9-7.9 1.7 1.7z"/>';
  } else if (n === 'cross') {
    s += '<path d="M18.3 7.1l-1.4-1.4-4.9 4.9-4.9-4.9-1.4 1.4 4.9 4.9-4.9 4.9 1.4 1.4 ' +
      '4.9-4.9 4.9 4.9 1.4-1.4-4.9-4.9z"/>';
  }
  return s + '</svg>';
}

/* شبكة النقاط: نفس لغة البطاقات في الصورة المرجعية — نقاط ممتلئة
   بعدد النسبة وفارغة لما تبقّى، فتُقرأ النسبة بلا قراءة رقم */
function wgDots(pct, total) {
  var n = total || 70;
  var full = Math.round(n * Math.max(0, Math.min(100, pct)) / 100);
  var h = '<div class="wg-dots">';
  for (var i = 0; i < n; i++) {
    h += '<i class="' + (i < full ? 'on' : '') + '"></i>';
  }
  return h + '</div>';
}

/* خط بياني مصغّر لإغلاقات الشهر: يقول الاتجاه دون أن يزعم دقّة لا يملكها */
function wgSpark(vals, up) {
  if (!vals || vals.length < 3) return '';
  var mn = vals[0], mx = vals[0], i;
  for (i = 1; i < vals.length; i++) {
    if (vals[i] < mn) mn = vals[i];
    if (vals[i] > mx) mx = vals[i];
  }
  var span = (mx - mn) || 1;
  var W = 240, H = 44, pts = [];
  for (i = 0; i < vals.length; i++) {
    var x = (i / (vals.length - 1)) * W;
    var y = H - 4 - ((vals[i] - mn) / span) * (H - 8);
    pts.push((Math.round(x * 10) / 10) + ',' + (Math.round(y * 10) / 10));
  }
  var line = pts.join(' ');
  return '<svg class="wg-spark' + (up === false ? ' dn' : '') + '" viewBox="0 0 ' + W + ' ' + H +
    '" preserveAspectRatio="none"><polyline points="' + line + '" fill="none" ' +
    'stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" ' +
    'stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
}

/* أطوار القمر: قرص مصمت للبدر، دائرة فارغة للمحاق، وهلالان للطورين */
function wgMoon(n) {
  var s = '<svg class="wg-ic" viewBox="0 0 24 24" aria-hidden="true">';
  if (n === 'm2') {
    s += '<circle cx="12" cy="12" r="8.6"/>';
  } else if (n === 'm0') {
    s += '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" ' +
      'stroke-width="1.6"/>';
  } else if (n === 'm1') {
    s += '<path d="M3.6 14.9A8.6 8.6 0 0 0 14.9 3.6a8.9 8.9 0 1 1-11.3 11.3z"/>';
  } else {
    s += '<path d="M20.4 14.9A8.6 8.6 0 0 1 9.1 3.6a8.9 8.9 0 1 0 11.3 11.3z"/>';
  }
  return s + '</svg>';
}

/* عشر نقاط تقرأ كتقييم من عشرة بلا ألوان ولا نجوم */
function wgPips(pct) {
  var full = Math.round(Math.max(0, Math.min(100, pct)) / 10);
  var h = '';
  for (var i = 0; i < 10; i++) h += '<i class="' + (i < full ? 'on' : '') + '"></i>';
  return h;
}

/* بطاقات المراجعة: وجه سؤال ووجه جواب، تُقلب باللمس وتتقدّم بزر.
   الحالة في الرسالة نفسها، فتبقى بعد إغلاق التطبيق مثل الاختبار. */
/* مقياس أفقي بطرفين مكتوبين: أوضح من شبكة نقاط حين يكون للرقم مدى معروف
   مثل مؤشّر جودة الهواء. */
function wgScale(pct, lo, hi) {
  var p = Math.max(0, Math.min(100, Number(pct) || 0));
  var h = '<div class="wg-sc"><span class="wg-sc-t"><i style="width:' + p.toFixed(1) +
    '%"></i></span>';
  if (lo || hi) {
    h += '<span class="wg-sc-l"><b>' + esc(lo || '') + '</b><b>' + esc(hi || '') +
      '</b></span>';
  }
  return h + '</div>';
}

function wgFlash(w, mid, wi) {
  var cards = w.items || [];
  var at = w.at || 0;
  var key = esc(mid) + '|' + wi;
  if (!cards.length) return '';
  if (at >= cards.length) at = cards.length - 1;
  var c = cards[at];
  var open = !!w.flip;
  var h = '<div class="wg-head"><span class="wg-t">' + esc(w.title || '') + '</span>' +
    '<span class="wg-m"><span class="ltr">' + (at + 1) + ' / ' + cards.length +
    '</span></span></div>';
  h += '<div class="wg-prog">';
  for (var i = 0; i < cards.length; i++) {
    h += '<i class="' + (i <= at ? 'on' : '') + '"></i>';
  }
  h += '</div>';
  h += '<button class="wg-flash' + (open ? ' open' : '') + '" data-wfl="' + key + '">' +
    '<span class="wg-fl-q">' + esc(c.label || '') + '</span>' +
    (open ? '<span class="wg-fl-a">' + esc(c.sub || c.value || '') + '</span>'
      : '<span class="wg-fl-hint">' + T('fcTap') + '</span>') + '</button>';
  if (open) {
    h += '<button class="wg-btn" data-wfn="' + key + '">' +
      (at + 1 >= cards.length ? T('fcAgain') : T('fcNext')) + '</button>';
  }
  return h;
}

function wgHead(w) {
  var t = w.title ? esc(w.title) : '';
  var meta = w.meta ? esc(w.meta) : '';
  if (!t && !meta) return '';
  return '<div class="wg-head"><span class="wg-t">' + t + '</span>' +
    (meta ? '<span class="wg-m">' + meta + '</span>' : '') + '</div>';
}

/* قيمة قد تكون رقماً أو مدى أو معادلة: الأرقام والرموز وحدها تُعزل اتجاهياً
   كي لا يقفز «1» إلى آخر السطر في سياق عربي، والنص العربي يُترك لتدفّقه. */
function wgN(s) {
  s = String(s === undefined || s === null ? '' : s);
  if (!s) return '';
  if (/[\u0600-\u06FF]/.test(s)) return esc(s);
  return '<span class="ltr">' + esc(s) + '</span>';
}

/* تطبيع حقول البطاقة.

   الجانب الأصلي يبني البطاقات الحيّة بالمخطّط الصحيح، لكن النموذج يكتب
   أحياناً ما يراه بديهياً: «t» بدل «label»، «v» بدل «value»، «questions»
   بدل «qs»، نصّ ويكي في «value» بدل «text». كل اسم خارج المتوقَّع كان
   يُنتج بطاقة نصف فارغة على الشاشة — وهو أسوأ من غياب البطاقة. هنا
   نترجم المرادفات إلى الأسماء التي يقرأها العارض، ونشتقّ ما يمكن اشتقاقه
   مثل نسبة الشريط من قيمته الرقمية. */
function wgPick(o) {
  for (var i = 1; i < arguments.length; i++) {
    var v = o[arguments[i]];
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return undefined;
}

function wgItem(it) {
  if (typeof it === 'string') return { label: it, value: '' };
  if (typeof it === 'number') return { label: String(it), value: '' };
  if (!it || typeof it !== 'object') return null;
  var o = {
    label: wgPick(it, 'label', 't', 'k', 'title', 'name', 'key', 'q') || '',
    value: wgPick(it, 'value', 'v', 'val', 'amount', 'to', 'a'),
    sub: wgPick(it, 'sub', 'desc', 'note', 'detail'),
    v2: wgPick(it, 'v2', 'value2'),
    v3: wgPick(it, 'v3', 'value3'),
    icon: it.icon,
    hi: it.hi, lo: it.lo, on: it.on, done: it.done,
    pct: typeof it.pct === 'number' ? it.pct : undefined
  };
  if (o.value === undefined) o.value = '';
  /* عنصر بلا تسمية ولا قيمة ولا تفصيل لا يضيف شيئاً للبطاقة */
  if (o.label === '' && o.value === '' &&
      !o.sub && !o.v2 && !o.v3 && o.pct === undefined &&
      o.hi === undefined && o.lo === undefined && o.done === undefined) {
    return null;
  }
  return o;
}

function wgNum(v) {
  if (typeof v === 'number') return v;
  var m = /-?\d+(\.\d+)?/.exec(String(v === undefined ? '' : v)
    .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
    .replace(/,/g, ''));
  return m ? parseFloat(m[0]) : NaN;
}

function wgNorm(w) {
  var o = {}, k, i;
  for (k in w) {
    if (Object.prototype.hasOwnProperty.call(w, k)) o[k] = w[k];
  }
  var t = o.type;

  /* حرس الأنواع: نموذج مرتبك قد يرسل نصاً مكان مصفوفة أو كائناً مكان
     رقم. نُسقط ما لا يصلح بدل أن نرسم بطاقة مشوّهة أو [object Object] */
  var arrKeys = ['items', 'rows', 'qs', 'steps', 'days', 'hours', 'spark',
    'cols', 'opts'];
  for (i = 0; i < arrKeys.length; i++) {
    var av = o[arrKeys[i]];
    if (av === undefined || av === null) continue;
    if (!(av instanceof Array)) {
      /* نص مفصول بفواصل يُقبل كقائمة، وأي شيء آخر يُحذف */
      if (typeof av === 'string' && av.indexOf(',') > 0) {
        o[arrKeys[i]] = av.split(',');
      } else {
        delete o[arrKeys[i]];
      }
    }
  }
  var scalarKeys = ['value', 'value2', 'value3', 'v2', 'v3', 'unit', 'text',
    'sub', 'title', 'from', 'to', 'pct', 'date'];
  for (i = 0; i < scalarKeys.length; i++) {
    var sv = o[scalarKeys[i]];
    if (sv && typeof sv === 'object') {
      /* مصفوفة قصيرة تُقرأ كسطر، والكائن العميق يُحذف */
      o[scalarKeys[i]] = (sv instanceof Array && sv.length &&
        typeof sv[0] !== 'object') ? sv.join('، ') : '';
    }
  }

  if (o.title === undefined || o.title === '') {
    o.title = wgPick(o, 'name', 'label', 'head', 'heading') || '';
  }
  if (o.sub === undefined || o.sub === '') {
    o.sub = wgPick(o, 'subtitle', 'note', 'desc', 'rate');
  }

  /* صفوف المفتاح/القيمة: بعض الأنواع تقرأ rows وحدها */
  var rowTypes = { weather: 1, finance: 1, prayer: 1, sun: 1, clock: 1, air: 1 };
  var src = o.rows || (rowTypes[t] ? o.items : null);
  if (src && src.length) {
    var rs = [];
    for (i = 0; i < src.length; i++) {
      var r = src[i];
      if (typeof r === 'string') { rs.push({ k: r, v: '' }); continue; }
      if (typeof r === 'number') { rs.push({ k: String(r), v: '' }); continue; }
      if (!r || typeof r !== 'object') continue;
      var rk = wgPick(r, 'k', 'label', 't', 'title', 'name') || '';
      var rv = wgPick(r, 'v', 'value', 'val') || '';
      if (rk === '' && rv === '') continue;
      rs.push({ k: rk, v: rv, on: r.on });
    }
    o.rows = rs;
    if (rowTypes[t]) o.items = undefined;
  }

  /* صفوف البطاقة العامة */
  if (o.items && o.items.length && !rowTypes[t]) {
    var ni = [];
    for (i = 0; i < o.items.length; i++) {
      var one = wgItem(o.items[i]);
      if (one) ni.push(one);
    }
    o.items = ni;
  }

  if (t === 'wiki' && (o.text === undefined || o.text === '')) {
    o.text = wgPick(o, 'value', 'body', 'summary', 'content', 'desc') || '';
  }
  if (t === 'fact' && (!o.items || !o.items.length)) {
    /* معلومة واحدة طويلة: مكانها السطر الرمادي لا الرقم الكبير */
    var fv = wgPick(o, 'value', 'text', 'body');
    if (fv && (!o.sub || o.sub === '')) o.sub = fv;
  }
  if (t === 'progress' && typeof o.pct !== 'number') {
    var pv = wgNum(wgPick(o, 'pct', 'value', 'percent', 'done'));
    if (!isNaN(pv)) o.pct = pv;
  }
  /* تقييم بجوانب بلا نسب: نشتقّها من المقياس (٤٫٨ من ٥) فلا تبقى
     صفوف النقاط فارغة تماماً كما لو أن التقييم صفر */
  if (t === 'rating' && o.items && o.items.length) {
    var sc = wgNum(wgPick(o, 'max', 'scale', 'outOf'));
    if (isNaN(sc) || sc <= 0) {
      var um = String(o.unit || '').match(/(\d+(?:[.,]\d+)?)/);
      sc = um ? wgNum(um[1]) : NaN;
    }
    if (isNaN(sc) || sc <= 0) {
      var top = wgNum(o.value);
      for (i = 0; i < o.items.length; i++) {
        var rv0 = wgNum(o.items[i].value);
        if (!isNaN(rv0) && (isNaN(top) || rv0 > top)) top = rv0;
      }
      sc = isNaN(top) ? 0 : (top <= 5 ? 5 : (top <= 10 ? 10 : 100));
    }
    for (i = 0; i < o.items.length; i++) {
      if (typeof o.items[i].pct === 'number') continue;
      var rv = wgNum(o.items[i].value);
      o.items[i].pct = (sc > 0 && !isNaN(rv))
        ? Math.max(0, Math.min(100, rv * 100 / sc)) : 0;
    }
  }
  /* شريط بلا نسبة: نشتقّها من القيم الرقمية نسبةً إلى أكبرها */
  if (t === 'chart' && o.items && o.items.length) {
    var mx = 0, vals = [];
    for (i = 0; i < o.items.length; i++) {
      var n = wgNum(o.items[i].pct !== undefined ? o.items[i].pct
                                                 : o.items[i].value);
      vals.push(n);
      if (!isNaN(n) && n > mx) mx = n;
    }
    for (i = 0; i < o.items.length; i++) {
      if (typeof o.items[i].pct === 'number') continue;
      o.items[i].pct = (mx > 0 && !isNaN(vals[i])) ? (vals[i] * 100 / mx) : 0;
    }
  }
  if (t === 'quiz') {
    var qs = o.qs || o.questions || o.items || [];
    var nq = [];
    for (i = 0; i < qs.length; i++) {
      var q = qs[i];
      if (!q || typeof q !== 'object') continue;
      var opts = q.opts || q.options || q.choices || q.answers || [];
      var ans = q.a;
      if (ans === undefined) ans = q.answer;
      if (ans === undefined) ans = q.correct;
      if (typeof ans === 'string') {
        var at = -1;
        for (var z = 0; z < opts.length; z++) {
          if (String(opts[z]) === ans) at = z;
        }
        ans = at < 0 ? 0 : at;
      }
      nq.push({ q: wgPick(q, 'q', 'question', 'label', 'text') || '',
                opts: opts, a: typeof ans === 'number' ? ans : 0,
                why: q.why || q.explain || '' });
    }
    o.qs = nq;
    o.items = undefined;
  }
  if (t === 'flash' && o.items) {
    for (i = 0; i < o.items.length; i++) {
      if (!o.items[i].sub && o.items[i].value) o.items[i].sub = o.items[i].value;
    }
  }
  return o;
}

/* هل في البطاقة ما يستحق العرض؟ بطاقة بعنوان فقط ضجيج بصري. */
function wgHasBody(w) {
  if (!w) return false;
  var keys = ['value', 'items', 'rows', 'days', 'hours', 'spark', 'qs',
    'steps', 'text', 'from', 'to', 'rise', 'set', 'sub', 'cond', 'pct',
    'image', 'date', 'mark'];
  for (var i = 0; i < keys.length; i++) {
    var v = w[keys[i]];
    if (v === undefined || v === null || v === '') continue;
    if (typeof v !== 'number' && v.length === 0) continue;
    return true;
  }
  return false;
}

/* الحارس النهائي: مهما كان النوع ومهما كانت البيانات، لا تخرج بطاقة
   خاوية إلى المحادثة. نرسمها ثم نقيس نصّها المرئي؛ إن لم يبقَ منه
   شيء ذو معنى نُسقطها بصمت بدل عرض مستطيل فارغ. */
function widgetHtml(w, mid, wi) {
  var html = widgetBody(w, mid, wi);
  if (!html) return '';
  var txt = html.replace(/<[^>]*>/g, '').replace(/&[a-z#0-9]+;/gi, ' ');
  if (txt.replace(/[\s\u00a0]/g, '').length < 3 &&
      html.indexOf('<img') < 0 && html.indexOf('<canvas') < 0 &&
      html.indexOf('wg-dots') < 0) {
    return '';
  }
  return html;
}

function widgetBody(w, mid, wi) {
  if (!w || !w.type) return '';
  w = wgNorm(w);
  if (!wgHasBody(w)) return '';
  var t = w.type, h, i, it;
  var open = '<div class="wg wg-' + esc(t) + '" data-wid="' + esc(mid) + '|' + wi + '">';

  if (t === 'weather') {
    h = open + '<div class="wg-w-top"><div class="wg-w-ic">' +
      wgIc(w.icon || 'cloud') + '</div>' +
      '<div class="wg-w-l"><div class="wg-big">' + wgN(w.value || '') + '</div></div>' +
      '<div class="wg-w-r"><div class="wg-w-city">' + esc(w.title || '') + '</div>' +
      '<div class="wg-sub">' + esc(w.cond || '') + '</div>' +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '') +
      (w.hi ? '<div class="wg-sub">' + wgN(w.hi + ' / ' + (w.lo || '')) + '</div>' : '') +
      '</div></div>';
    if (w.hours && w.hours.length) {
      h += '<div class="wg-strip">';
      for (i = 0; i < w.hours.length; i++) {
        it = w.hours[i];
        h += '<div class="wg-col"><div class="wg-ct">' + esc(it.t || '') + '</div>' +
          '<div class="wg-ci">' + wgIc(it.icon || 'cloud') + '</div>' +
          '<div class="wg-cv">' + wgN(it.v || '') + '</div></div>';
      }
      h += '</div>';
    }
    if (w.days && w.days.length) {
      h += '<div class="wg-days">';
      for (i = 0; i < w.days.length; i++) {
        it = w.days[i];
        h += '<div class="wg-day"><span class="wg-dn">' + esc(it.t || '') + '</span>' +
          '<span class="wg-di">' + wgIc(it.icon || 'cloud') + '</span>' +
          '<span class="wg-dt"><b>' + esc(it.hi || '') + '°</b>' +
          '<em>' + esc(it.lo || '') + '°</em></span></div>';
      }
      h += '</div>';
    }
    h += wgRows(w.rows, true);
    return h + '</div>';
  }

  if (t === 'finance') {
    var up = w.up !== false;
    h = open + '<div class="wg-head"><span class="wg-t">' + esc(w.title || '') + '</span>' +
      (w.meta ? '<span class="wg-m">' + esc(w.meta) + '</span>' : '') + '</div>' +
      '<div class="wg-f-row sp"><div class="wg-big">' + wgN(w.value || '') + '</div>' +
      (w.pctx ? '<div class="wg-chg' + (up ? '' : ' dn') + '">' + wgIc(up ? 'up' : 'down') +
        '<span>' + esc(w.pctx) + '</span></div>' : '') + '</div>' +
      (w.sub ? '<div class="wg-sub">' + wgN(w.sub + (w.chg ? ' · ' + w.chg : '')) +
        '</div>' : '');
    h += wgSpark(w.spark, up);
    h += wgRows(w.rows, true);
    return h + '</div>';
  }

  if (t === 'convert') {
    return open + wgHead(w) +
      '<div class="wg-cv-from">' + wgN(w.from || '') + '</div>' +
      '<div class="wg-f-row"><div class="wg-big">' + wgN(w.value || '') + '</div>' +
      '<div class="wg-unit">' + esc(w.unit || '') + '</div></div>' +
      (w.sub ? '<div class="wg-sub">' + wgN(w.sub) + '</div>' : '') + '</div>';
  }

  if (t === 'stat') {
    return open + wgHead(w) +
      '<div class="wg-f-row"><div class="wg-big">' + wgN(w.value || '') + '</div>' +
      (w.unit ? '<div class="wg-unit">' + esc(w.unit) + '</div>' : '') + '</div>' +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '') + '</div>';
  }

  if (t === 'progress') {
    var p = typeof w.pct === 'number' ? w.pct : 0;
    return open + '<div class="wg-head"><span class="wg-t">' + esc(w.title || '') + '</span>' +
      '<span class="wg-pct">' + wgN((Math.round(p * 10) / 10) + '%') + '</span></div>' +
      wgDots(p, 70) +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '') + '</div>';
  }

  if (t === 'countdown') {
    var cp = typeof w.pct === 'number' ? w.pct : -1;
    return open + wgHead(w) +
      '<div class="wg-f-row"><div class="wg-big">' + wgN(w.value || '') + '</div>' +
      (w.unit ? '<div class="wg-unit">' + esc(w.unit) + '</div>' : '') + '</div>' +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '') +
      (typeof w.dn === 'number' ? wgDots(w.dn * 100 / 42, 42)
        : (cp >= 0 ? wgDots(cp, 42) : '')) + '</div>';
  }

  if (t === 'list') {
    h = open + wgHead(w) + '<div class="wg-list">';
    var li = w.items || [];
    for (i = 0; i < li.length; i++) {
      it = li[i];
      h += '<div class="wg-li"><span class="wg-bar"></span>' +
        '<div class="wg-li-x"><div class="wg-li-t">' + esc(it.label || '') + '</div>' +
        (it.sub ? '<div class="wg-li-s">' + esc(it.sub) + '</div>' : '') + '</div>' +
        (it.value ? '<div class="wg-li-v">' + wgN(it.value) +
          (it.v2 ? '<span>' + wgN(it.v2) + '</span>' : '') + '</div>' : '') + '</div>';
    }
    return h + '</div></div>';
  }

  if (t === 'timeline') {
    h = open + wgHead(w) + '<div class="wg-tl">';
    var ti = w.items || [];
    for (i = 0; i < ti.length; i++) {
      it = ti[i];
      h += '<div class="wg-tli' + (it.done ? ' done' : '') + '">' +
        '<span class="wg-tld">' + (it.done ? wgIc('check') : '') + '</span>' +
        '<div class="wg-li-x"><div class="wg-li-t">' + esc(it.label || '') + '</div>' +
        (it.sub ? '<div class="wg-li-s">' + esc(it.sub) + '</div>' : '') + '</div>' +
        (it.value ? '<div class="wg-li-v">' + wgN(it.value) + '</div>' : '') + '</div>';
    }
    return h + '</div></div>';
  }

  if (t === 'fact') {
    h = open + wgHead(w) + (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '');
    var fi = w.items || [];
    h += '<div class="wg-rows">';
    for (i = 0; i < fi.length; i++) {
      it = fi[i];
      h += '<div class="wg-row"><span class="wg-k">' + esc(it.label || '') + '</span>' +
        '<span class="wg-v">' + wgN(it.value || '') + '</span></div>';
    }
    return h + '</div></div>';
  }

  if (t === 'compare') {
    var cols = w.cols || [], ci = w.items || [];
    h = open + wgHead(w) + '<div class="wg-cmp"><div class="wg-cmp-h"><span></span>';
    for (i = 0; i < cols.length && i < 3; i++) {
      h += '<span>' + esc(cols[i]) + '</span>';
    }
    h += '</div>';
    for (i = 0; i < ci.length; i++) {
      it = ci[i];
      h += '<div class="wg-cmp-r"><span class="wg-k">' + esc(it.label || '') + '</span>' +
        '<span>' + wgN(it.value || '') + '</span>';
      if (cols.length > 1) h += '<span>' + wgN(it.v2 || '') + '</span>';
      if (cols.length > 2) h += '<span>' + wgN(it.v3 || '') + '</span>';
      h += '</div>';
    }
    return h + '</div></div>';
  }

  if (t === 'calendar') {
    return open + wgCal(w) + '</div>';
  }


  if (t === 'prayer') {
    h = open + wgHead(w) +
      (w.sub ? '<div class="wg-sub">' + wgN(w.sub) + '</div>' : '') +
      '<div class="wg-f-row"><div class="wg-big">' + wgN(w.value || '') + '</div>' +
      (w.unit ? '<div class="wg-unit">' + esc(w.unit) + '</div>' : '') + '</div>';
    h += wgRows(w.rows, true);
    return h + '</div>';
  }

  if (t === 'air') {
    h = open + wgHead(w) +
      '<div class="wg-f-row"><div class="wg-big">' + wgN(w.value || '') + '</div>' +
      (w.unit ? '<div class="wg-unit">' + esc(w.unit) + '</div>' : '') + '</div>' +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '');
    if (typeof w.pct === 'number') h += wgScale(w.pct, w.lo, w.hi);
    h += wgRows(w.rows, true);
    return h + '</div>';
  }

  if (t === 'sun') {
    h = open + '<div class="wg-head"><span class="wg-t">' + esc(w.title || '') + '</span>' +
      (w.meta ? '<span class="wg-m">' + esc(w.meta) + '</span>' : '') + '</div>' +
      '<div class="wg-f-row"><div class="wg-big">' + wgN(w.value || '') + '</div>' +
      (w.unit ? '<div class="wg-unit">' + esc(w.unit) + '</div>' : '') +
      (w.icon ? '<div class="wg-moon">' + wgMoon(w.icon) + '</div>' : '') + '</div>';
    h += wgRows(w.rows, true);
    return h + '</div>';
  }

  if (t === 'clock') {
    h = open + wgHead(w) +
      '<div class="wg-f-row"><div class="wg-big">' + wgN(w.value || '') + '</div>' +
      (w.unit ? '<div class="wg-unit">' + esc(w.unit) + '</div>' : '') +
      '<div class="wg-moon">' + wgIc(w.night ? 'moon' : 'sun') + '</div></div>' +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '');
    h += wgRows(w.rows, true);
    return h + '</div>';
  }

  if (t === 'wiki') {
    return open + wgHead(w) +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '') +
      '<div class="wg-text">' + esc(w.text || '') + '</div></div>';
  }

  if (t === 'show') {
    h = open + wgHead(w) +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '') +
      (w.value ? '<div class="wg-f-row"><div class="wg-big">' + wgN(w.value) + '</div>' +
        (w.unit ? '<div class="wg-unit">' + esc(w.unit) + '</div>' : '') + '</div>' : '');
    h += wgRows(w.rows, true);
    if (w.text) h += '<div class="wg-text">' + esc(w.text) + '</div>';
    return h + '</div>';
  }

  if (t === 'unit') {
    return open + (w.meta ? '<div class="wg-head"><span class="wg-t"></span>' +
      '<span class="wg-m">' + esc(w.meta) + '</span></div>' : '') +
      '<div class="wg-cv-from">' + wgN(w.title || '') + '</div>' +
      '<div class="wg-f-row"><div class="wg-big">' + wgN(w.value || '') + '</div>' +
      '<div class="wg-unit">' + esc(w.unit || '') + '</div></div>' +
      (w.sub ? '<div class="wg-sub">' + wgN(w.sub) + '</div>' : '') + '</div>';
  }

  if (t === 'chart') {
    h = open + wgHead(w) +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '') + '<div class="wg-bars">';
    var bi = w.items || [];
    for (i = 0; i < bi.length; i++) {
      it = bi[i];
      var bp = typeof it.pct === 'number' ? it.pct : 0;
      h += '<div class="wg-bar-r"><span class="wg-bar-k">' + esc(it.label || '') + '</span>' +
        '<span class="wg-bar-t"><i style="width:' + bp.toFixed(1) + '%"></i></span>' +
        '<span class="wg-bar-v">' + wgN(it.value || '') + '</span></div>';
    }
    return h + '</div></div>';
  }

  if (t === 'formula') {
    h = open + wgHead(w) +
      '<div class="wg-fx">' + wgN(w.value || '') + '</div>' +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '');
    var xi = w.items || [];
    if (xi.length) {
      h += '<div class="wg-rows tight">';
      for (i = 0; i < xi.length; i++) {
        it = xi[i];
        h += '<div class="wg-row"><span class="wg-k sym">' + wgN(it.label || '') + '</span>' +
          '<span class="wg-v soft">' + esc(it.sub || it.value || '') + '</span></div>';
      }
      h += '</div>';
    }
    return h + '</div>';
  }

  if (t === 'vocab') {
    h = open + wgHead(w) +
      (w.sub ? '<div class="wg-pron">' + esc(w.sub) + '</div>' : '') +
      (w.value ? '<div class="wg-mean">' + esc(w.value) + '</div>' : '');
    var vi = w.items || [];
    if (vi.length) {
      h += '<div class="wg-rows tight">';
      for (i = 0; i < vi.length; i++) {
        it = vi[i];
        h += '<div class="wg-row"><span class="wg-k">' + esc(it.label || '') + '</span>' +
          '<span class="wg-v">' + esc(it.sub || it.value || '') + '</span></div>';
      }
      h += '</div>';
    }
    return h + '</div>';
  }

  if (t === 'recipe') {
    h = open + wgHead(w) +
      (w.value ? '<div class="wg-f-row"><div class="wg-big">' + wgN(w.value) + '</div>' +
        (w.unit ? '<div class="wg-unit">' + esc(w.unit) + '</div>' : '') + '</div>' : '') +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '');
    var ri = w.items || [];
    if (ri.length) {
      h += '<div class="wg-rows tight">';
      for (i = 0; i < ri.length; i++) {
        it = ri[i];
        h += '<div class="wg-row"><span class="wg-k">' + esc(it.label || '') + '</span>' +
          '<span class="wg-v">' + wgN(it.value || '') + '</span></div>';
      }
      h += '</div>';
    }
    var st = w.steps || [];
    if (st.length) {
      h += '<div class="wg-steps">';
      for (i = 0; i < st.length; i++) {
        h += '<div class="wg-step"><span class="wg-sn">' + (i + 1) + '</span>' +
          '<span class="wg-sx">' + esc(st[i]) + '</span></div>';
      }
      h += '</div>';
    }
    return h + '</div>';
  }

  if (t === 'rating') {
    h = open + wgHead(w) +
      '<div class="wg-f-row"><div class="wg-big">' + wgN(w.value || '') + '</div>' +
      (w.unit ? '<div class="wg-unit">' + esc(w.unit) + '</div>' : '') + '</div>' +
      (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '');
    var ai = w.items || [];
    if (ai.length) {
      h += '<div class="wg-asp">';
      for (i = 0; i < ai.length; i++) {
        it = ai[i];
        var ap = typeof it.pct === 'number' ? it.pct : 0;
        h += '<div class="wg-asp-r"><span class="wg-asp-k">' + esc(it.label || '') + '</span>' +
          '<span class="wg-asp-d">' + wgPips(ap) + '</span>' +
          (it.value ? '<span class="wg-asp-v">' + wgN(it.value) + '</span>' : '') + '</div>';
      }
      h += '</div>';
    }
    return h + '</div>';
  }

  if (t === 'flash') {
    return open + wgFlash(w, mid, wi) + '</div>';
  }

  if (t === 'quiz') {
    return open + wgQuiz(w, mid, wi) + '</div>';
  }

  return '';
}

function wgRows(rows, muted) {
  if (!rows || !rows.length) return '';
  var h = '<div class="wg-rows' + (muted ? ' tight' : '') + '">';
  for (var i = 0; i < rows.length; i++) {
    h += '<div class="wg-row' + (rows[i].on ? ' now' : '') + '">' +
      '<span class="wg-k">' + esc(rows[i].k || '') + '</span>' +
      '<span class="wg-v">' + wgN(rows[i].v || '') + '</span></div>';
  }
  return h + '</div>';
}

/* تقويم شهر كامل: نفس بطاقة الشهر في الصورة المرجعية، واليوم المعلّم
   دائرة سوداء مصمتة */
function wgCal(w) {
  var y = w.y || new Date().getFullYear();
  var mo = (w.mo || (new Date().getMonth() + 1)) - 1;
  var first = new Date(y, mo, 1);
  var start = first.getDay();              // الأحد = 0
  var days = new Date(y, mo + 1, 0).getDate();
  var mark = w.mark || [];
  var dn = isRtl() ? ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س']
    : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  var h = '<div class="wg-head"><span class="wg-t">' + esc(w.title || '') + '</span>' +
    '<span class="wg-m">' + y + '</span></div><div class="wg-cal">';
  var i;
  for (i = 0; i < 7; i++) h += '<span class="wg-cd">' + dn[i] + '</span>';
  for (i = 0; i < start; i++) h += '<span></span>';
  for (i = 1; i <= days; i++) {
    var on = false;
    for (var k = 0; k < mark.length; k++) if (parseInt(mark[k], 10) === i) on = true;
    h += '<span class="wg-dnum' + (on ? ' on' : '') + '">' + i + '</span>';
  }
  h += '</div>' + (w.sub ? '<div class="wg-sub">' + esc(w.sub) + '</div>' : '');
  return h;
}

/* الاختبار: بطاقة واحدة تتقدّم سؤالاً بسؤال، تكشف الصواب فور اللمس،
   ثم تعطي العلامة. كل شيء محفوظ داخل الرسالة، فيبقى بعد إغلاق التطبيق. */
function wgQuiz(w, mid, wi) {
  var qs = w.qs || [];
  var sel = w.sel || [];
  var at = w.at || 0;
  var key = esc(mid) + '|' + wi;
  var i, score = 0;
  for (i = 0; i < qs.length; i++) {
    if (sel[i] !== undefined && sel[i] !== null && sel[i] === qs[i].a) score++;
  }

  if (w.done || at >= qs.length) {
    var pc = qs.length ? Math.round(score * 100 / qs.length) : 0;
    var msg = pc >= 80 ? T('qzGreat') : (pc >= 50 ? T('qzOk') : T('qzTry'));
    var hh = '<div class="wg-head"><span class="wg-t">' + esc(w.title || '') + '</span>' +
      '<span class="wg-m">' + T('qzResult') + '</span></div>' +
      '<div class="wg-f-row sp"><div class="wg-big"><span class="ltr">' + score +
      '<span class="wg-of">/' + qs.length + '</span></span></div>' +
      '<div class="wg-unit">' + wgN(pc + '%') + '</div></div>' +
      '<div class="wg-sub">' + msg + '</div>' + wgDots(pc, 40) +
      '<div class="wg-qz-rev">';
    for (i = 0; i < qs.length; i++) {
      var good = sel[i] === qs[i].a;
      hh += '<div class="wg-qz-rv' + (good ? ' ok' : ' no') + '">' +
        wgIc(good ? 'check' : 'cross') + '<span>' + esc(qs[i].q || '') + '</span></div>';
    }
    hh += '</div><button class="wg-btn" data-wr="' + key + '">' + T('qzAgain') + '</button>';
    return hh;
  }

  var q = qs[at] || {};
  var ch = q.c || [];
  var picked = sel[at];
  var answered = (picked !== undefined && picked !== null);
  var h = '<div class="wg-head"><span class="wg-t">' + esc(w.title || '') + '</span>' +
    '<span class="wg-m">' + wgN((at + 1) + ' / ' + qs.length) + '</span></div>' +
    '<div class="wg-qz-bar">';
  for (i = 0; i < qs.length; i++) {
    h += '<i class="' + (i < at ? 'on' : (i === at ? 'now' : '')) + '"></i>';
  }
  h += '</div><div class="wg-qz-q">' + esc(q.q || '') + '</div><div class="wg-qz-c">';
  for (i = 0; i < ch.length; i++) {
    var cls = '';
    if (answered) {
      if (i === q.a) cls = ' ok';
      else if (i === picked) cls = ' no';
      else cls = ' dim';
    }
    h += '<button class="wg-ch' + cls + '"' +
      (answered ? ' disabled' : ' data-wq="' + key + '|' + i + '"') + '>' +
      '<span class="wg-ch-x">' + esc(ch[i]) + '</span>' +
      (answered && i === q.a ? wgIc('check') : '') +
      (answered && i === picked && i !== q.a ? wgIc('cross') : '') + '</button>';
  }
  h += '</div>';
  if (answered) {
    if (q.why) h += '<div class="wg-why">' + esc(q.why) + '</div>';
    h += '<button class="wg-btn" data-wn="' + key + '">' +
      (at + 1 >= qs.length ? T('qzSee') : T('qzNext')) + '</button>';
  }
  return h;
}

/* نقرات الاختبار: الحالة تُحفظ في الرسالة نفسها ثم تُعاد الرسالة فقط */
function wgTap(el) {
  var raw = el.getAttribute('data-wq') || el.getAttribute('data-wn') ||
    el.getAttribute('data-wr') || el.getAttribute('data-wfl') ||
    el.getAttribute('data-wfn') || '';
  var p = raw.split('|');
  if (p.length < 2) return;
  var c = currentChat();
  if (!c) return;
  var m = null, i;
  for (i = 0; i < c.messages.length; i++) if (c.messages[i].id === p[0]) m = c.messages[i];
  if (!m || !m.widgets) return;
  var w = m.widgets[parseInt(p[1], 10)];
  if (!w) return;
  if (el.hasAttribute('data-wfl')) {
    w.flip = !w.flip;
  } else if (el.hasAttribute('data-wfn')) {
    if ((w.at || 0) + 1 >= (w.items || []).length) {
      w.at = 0;
    } else {
      w.at = (w.at || 0) + 1;
    }
    w.flip = false;
  } else if (el.hasAttribute('data-wq')) {
    if (!w.sel) w.sel = [];
    w.sel[w.at || 0] = parseInt(p[2], 10);
  } else if (el.hasAttribute('data-wn')) {
    w.at = (w.at || 0) + 1;
    if (w.at >= (w.qs || []).length) w.done = true;
  } else {
    w.sel = [];
    w.at = 0;
    w.done = false;
  }
  Bridge.haptic(8);
  var el2 = thread.querySelector('.msg[data-id="' + p[0] + '"]');
  if (el2) renderExtras(el2, m);
  save();
}


/* استقبال أحداث الإجراءات القادمة من الجانب الأصلي */
function applyAct(st, ev) {
  var m = st.m, i;
  /* كل إجراء مكتمل يُخصم من رصيد الكريديت بسعره الخاص */
  try { revChargeAct(ev); } catch (eRv) {}
  // نبضة حيّة: تُترجَم إلى صفّ يقول ما يجري الآن قبل أن يكتمل الإجراء
  if (ev.kind === 'rc') { rcLive(st, ev); return; }
  clearLive(st);

  // التخطيط صار صفّاً واحداً كبقية الإجراءات، بلا لوح ملاحظات ثابت
  if (ev.kind === 'plan') {
    toSteps(m);
    if (!m.acts) m.acts = [];
    if (!m.steps) m.steps = [];
    if (!m.planRow) {
      m.planRow = true;
      m.acts.push({ act: 'plan', state: 'done', label: '' });
      m.steps.push({ ai: m.acts.length - 1 });
      renderExtras(st.el, m);
      scrollToEnd(false);
    }
    return;
  }
  toSteps(m);
  if (!m.acts) m.acts = [];
  if (!m.steps) m.steps = [];

  // بطاقة جاهزة وصلت من الجانب الأصلي: تدخل التسلسل في مكانها الصحيح
  if (ev.kind === 'widget') {
    if (!m.widgets) m.widgets = [];
    m.widgets.push(ev.w || {});
    var wi = m.widgets.length - 1;
    var wh = -1;
    for (i = m.steps.length - 1; i >= 0; i--) {
      var wa = m.acts[m.steps[i].ai];
      if (m.steps[i].wi === undefined && wa && wa.act === 'widget') { wh = i; break; }
    }
    if (wh < 0) {
      m.acts.push({ act: 'widget', state: 'done', label: '' });
      m.steps.push({ ai: m.acts.length - 1 });
      wh = m.steps.length - 1;
    } else {
      m.acts[m.steps[wh].ai].state = 'done';
      m.acts[m.steps[wh].ai].pend = false;
    }
    m.steps[wh].wi = wi;
    m.planNow = '';
    renderExtras(st.el, m);
    scrollToEnd(false);
    return;
  }

  if (ev.kind === 'term') {
    var ln = (ev.line === undefined || ev.line === null) ? '' : String(ev.line);
    if (ln.length) {
      var ti = -1;
      for (i = m.steps.length - 1; i >= 0; i--) {
        var ta = m.acts[m.steps[i].ai];
        if (m.steps[i].t) { ti = i; break; }
        if (ta && ta.act === 'code' && ta.state === 'run') { ti = i; break; }
      }
      if (ti < 0) {
        m.acts.push({ act: 'code', state: 'run', label: '', t0: Date.now() });
        m.steps.push({ ai: m.acts.length - 1, t: [] });
        ti = m.steps.length - 1;
      }
      if (!m.steps[ti].t) m.steps[ti].t = [];
      m.steps[ti].t.push(ln);
      while (m.steps[ti].t.length > 80) m.steps[ti].t.shift();
    }
    renderExtras(st.el, m);
    scrollToEnd(false);
    return;
  }

  if (ev.kind === 'genimg') {
    if (!m.gens) m.gens = [];
    var gi = -1;
    for (i = m.steps.length - 1; i >= 0; i--) {
      if (m.steps[i].gi !== undefined) {
        var gg = m.gens[m.steps[i].gi];
        if (gg && gg.state === 'run') { gi = m.steps[i].gi; break; }
      }
    }
    if (ev.state === 'run' || gi < 0) {
      m.gens.push({ state: ev.state || 'run', w: ev.w, h: ev.h,
        url: ev.url || '', prompt: ev.prompt || '' });
      gi = m.gens.length - 1;
      var gh = -1;
      for (i = m.steps.length - 1; i >= 0; i--) {
        var ga = m.acts[m.steps[i].ai];
        if (m.steps[i].gi === undefined && ga && ga.act === 'imagegen') { gh = i; break; }
      }
      if (gh < 0) {
        m.acts.push({ act: 'imagegen', state: 'run', label: ev.prompt || '',
          t0: Date.now() });
        m.steps.push({ ai: m.acts.length - 1 });
        gh = m.steps.length - 1;
      }
      m.steps[gh].gi = gi;
    } else {
      m.gens[gi].state = ev.state;
      if (ev.url) m.gens[gi].url = ev.url;
      if (ev.w) m.gens[gi].w = ev.w;
      if (ev.h) m.gens[gi].h = ev.h;
    }
    renderExtras(st.el, m);
    scrollToEnd(false);
    return;
  }

  if (ev.kind === 'media') {
    if (!m.media) m.media = [];
    m.media.push({ mediaType: ev.mediaType, items: ev.items || [] });
    var mi = m.media.length - 1;
    var mh = -1;
    for (i = m.steps.length - 1; i >= 0; i--) {
      var ma = m.acts[m.steps[i].ai];
      if (m.steps[i].mi === undefined && ma &&
          (ma.act === 'image' || ma.act === 'video' || ma.act === 'shot')) {
        mh = i; break;
      }
    }
    if (mh < 0) {
      m.acts.push({ act: ev.mediaType === 'video' ? 'video' : 'image',
        state: 'done', label: '' });
      m.steps.push({ ai: m.acts.length - 1 });
      mh = m.steps.length - 1;
    }
    m.steps[mh].mi = mi;
  } else if (ev.kind === 'file') {
    if (ev.file && ev.file.ok !== false) {
      if (!m.files) m.files = [];
      m.files.push(ev.file);
      var fi = m.files.length - 1;
      var fh = -1;
      for (i = m.steps.length - 1; i >= 0; i--) {
        var fa = m.acts[m.steps[i].ai];
        if (m.steps[i].fi === undefined && fa && fa.act === 'file' &&
            fa.state !== 'fail') { fh = i; break; }
      }
      if (fh < 0) {
        m.acts.push({ act: 'file', state: 'done', label: ev.file.name || '',
          ext: ev.file.ext || '' });
        m.steps.push({ ai: m.acts.length - 1 });
        fh = m.steps.length - 1;
      }
      m.steps[fh].fi = fi;
    }
  } else {
    if (ev.state === 'run') {
      // صفّ الكتابة ظهر منذ أول حرف دفّقه النموذج: إعلان التنفيذ يندمج فيه
      // بدل أن يفتح صفّاً ثانياً للملف نفسه.
      var pre = null;
      for (i = 0; i < m.acts.length; i++) {
        var pa = m.acts[i];
        if (pa.live && pa.state === 'run' && pa.act === ev.act) { pre = pa; break; }
      }
      if (pre) {
        pre.live = 0;
        if (ev.label) pre.label = ev.label;
        if (ev.op) pre.op = ev.op;
        if (ev.ext) pre.ext = ev.ext;
        else if (pre.op === 'write') pre.ext = extOf(pre.label);
        st.lvKey = '';
        renderExtras(st.el, m);
        scrollToEnd(false);
        return;
      }
      // الإجراء الجاري يظهر في مكانه داخل المحادثة وهو يلمع، فلا يحتاج
      // المستخدم نافذة منفصلة ليعرف ما يجري الآن.
      m.acts.push({ act: ev.act, state: 'run', label: ev.label || '',
        ext: ev.ext || '', op: ev.op || '', app: ev.app || '',
        logo: ev.logo || '', cid: ev.cid || '', t0: Date.now() });
      m.steps.push({ ai: m.acts.length - 1 });
    } else {
      var found = null;
      /* معرّف النداء أدقّ من أي تخمين: الأدوات المتوازية تتداخل، فيصيب
         إعلانُ الانتهاء صاحبَه تماماً بدل أن يُغلق صفّاً آخر. */
      if (ev.cid) {
        for (i = 0; i < m.acts.length; i++) {
          if (m.acts[i].cid === ev.cid && m.acts[i].state === 'run') {
            found = m.acts[i];
            break;
          }
        }
      }
      /* ثلاثة ملفات تُكتب في دورة واحدة: إعلان الانتهاء يخصّ صاحب المسار
         نفسه، وإلا تبادلت الصفوف أسماءها أمام المستخدم */
      if (!found && ev.label) {
        for (i = 0; i < m.steps.length; i++) {
          var la = m.acts[m.steps[i].ai];
          if (la && la.state === 'run' && la.act === ev.act &&
              la.label === ev.label) { found = la; break; }
        }
      }
      for (i = m.steps.length - 1; !found && !ev.cid && i >= 0; i--) {
        var ca = m.acts[m.steps[i].ai];
        if (ca && ca.state === 'run' && ca.act === ev.act) { found = ca; break; }
      }
      if (!found) {
        /* انتهاءٌ لا يخصّ أي صفّ قائم: تجاهله بدل أن يولد صفّاً فارغاً
           يتكرر بلا اسم ولا معنى. */
        if (ev.cid) return;
        found = { act: ev.act, label: '', ext: '', op: '', app: '', logo: '' };
        m.acts.push(found);
        m.steps.push({ ai: m.acts.length - 1 });
      }
      found.state = ev.state || 'done';
      found.pend = false;
      found.t0 = 0;
      found.live = 0;
      if (ev.label) found.label = ev.label;
      if (ev.ext) found.ext = ev.ext;
      else if (found.op === 'write') found.ext = extOf(found.label);
      if (ev.op) found.op = ev.op;
      if (ev.app) found.app = ev.app;
      if (ev.logo) found.logo = ev.logo;
      if (ev.count) found.count = ev.count;
      if (ev.sources) found.sources = ev.sources;
    }
  }
  renderExtras(st.el, m);
  scrollToEnd(false);
}

/* نبضة حيّة من الجانب الأصلي: ما يكتبه النموذج الآن، لحظة بلحظة */
function rcLive(st, ev) {
  var m = st.m, i;
  if (!m) return;
  toSteps(m);
  if (!m.acts) m.acts = [];
  if (!m.steps) m.steps = [];
  var view = ev.view || 'tool';

  if (view === 'code') {
    /* كتابة ملف: صفّ حقيقي يولد مع أول حرف ويبقى حتى ينتهي التنفيذ */
    var path = String(ev.name || '');
    var bytes = ev.bytes || 0;
    var row = liveAct(m);
    if (row && (row.act !== 'build' || row.op !== 'write')) row = null;
    /* المحتوى عاد إلى الصفر: هذا ملف جديد بدأ، لا امتداد للأول */
    if (row && bytes + 64 < (row.bytes || 0)) row = null;
    if (!row) {
      row = { act: 'build', state: 'run', op: 'write', label: path,
        ext: extOf(path), bytes: bytes, live: 1, t0: Date.now() };
      m.acts.push(row);
      m.steps.push({ ai: m.acts.length - 1 });
      m.live = null;
      liveRefresh(st, true);
      return;
    }
    if (path) { row.label = path; row.ext = extOf(path); }
    row.bytes = bytes;
    m.live = null;
    liveRefresh(st, false);
    return;
  }

  var k = 'tool', label = '', tool = ev.tool || '';
  if (view === 'think') {
    k = 'think';
  } else if (view === 'wait') {
    k = 'wait';
  } else if (view === 'web') {
    k = 'web';
    label = hostOf(ev.page) || String(ev.title || '');
  } else {
    label = String(ev.name || '');
  }
  /* صفّ إجراء حقيقي يلمع الآن يكفي وحده: لا نضع فوقه صفّاً عابراً */
  if (k !== 'wait') {
    for (i = m.acts.length - 1; i >= 0; i--) {
      if (m.acts[i].state === 'run' && !m.acts[i].live) { m.live = null; return; }
    }
  }
  var same = m.live && m.live.k === k && (m.live.tool || '') === tool;
  m.live = { k: k, tool: tool, label: label,
    t0: same ? m.live.t0 : Date.now() };
  liveRefresh(st, !same);
}

/* ----------------------------------------- أزرار الصورة المولّدة */

document.addEventListener('click', function (e) {
  var t = e.target;
  if (!t || !t.closest) return;
  var save = t.closest('[data-gsave]');
  if (save) {
    e.preventDefault();
    Bridge.imgSave(save.getAttribute('data-gsave'));
    Bridge.haptic(8);
    return;
  }
  var sh = t.closest('[data-gshare]');
  if (sh) {
    e.preventDefault();
    Bridge.imgShare(sh.getAttribute('data-gshare'));
    Bridge.haptic(8);
    return;
  }
  var im = t.closest('[data-gen]');
  if (im) {
    e.preventDefault();
    var u = im.getAttribute('data-gen');
    openWebImage({ url: u, thumb: u }, [{ url: u, thumb: u }]);
  }
}, false);

/* ------------------------------- محتوى وارد من تطبيق آخر عبر المشاركة */

window.__shared = function (text) {
  try {
    if (!text) return;
    var box = $('#input');
    if (!box) return;
    var cur = box.value || '';
    box.value = cur ? (cur + '\n' + text) : text;
    autoGrow();
    box.focus();
    closeSheet && closeSheet();
    scrollToEnd(false);
  } catch (err) { /* لا شيء */ }
};

window.__attached = function (att) {
  try {
    if (att) window.__attach(JSON.stringify([att]));
  } catch (err) { /* لا شيء */ }
};

/* ------------------------------------------------------- معاينة الملفات */

var fvSeq = 0, fvWant = '', fvFile = null;
var filePage = $('#filePage');

var fileHideTimer = null;

function openFilePage(f) {
  fvFile = f;
  $('#filePageTitle').textContent = f.name || T('fileWord');
  $('#fileBody').innerHTML = '<div class="fp-load"><span class="spinner"></span>' + esc(T('loadingPreview')) + '</div>';
  $('#fileBody').scrollTop = 0;
  if (fileHideTimer) { clearTimeout(fileHideTimer); fileHideTimer = null; }
  filePage.style.display = 'flex';
  void filePage.offsetWidth;
  filePage.classList.add('show');
  fvWant = 'v' + (fvSeq++);
  Bridge.filePreview(f.id, fvWant);
}
function closeFilePage() {
  filePage.classList.remove('show');
  fvWant = '';
  if (fileHideTimer) clearTimeout(fileHideTimer);
  fileHideTimer = setTimeout(function () {
    if (!filePage.classList.contains('show')) {
      filePage.style.display = 'none';
      $('#fileBody').innerHTML = '';
    }
    fileHideTimer = null;
    app.scrollLeft = 0;
  }, 300);
}

window.__filePreview = function (reqId, json) {
  if (reqId !== fvWant) return;
  var d;
  try { d = JSON.parse(json); } catch (e) { d = null; }
  var box = $('#fileBody');
  if (!d || d.error) {
    box.innerHTML = '<div class="fp-load">' + esc((d && d.error) || T('noPreview')) + '</div>';
    return;
  }
  var h = '';
  if (d.type === 'pages' && d.pages && d.pages.length) {
    h = '<div class="fp-wrap">';
    for (var i = 0; i < d.pages.length; i++) h += '<img class="fp-page" src="' + d.pages[i] + '" alt="">';
    h += '</div>';
  } else if (d.type === 'table' && d.rows && d.rows.length) {
    h = '<div class="fp-tbl"><table>';
    for (var r = 0; r < d.rows.length; r++) {
      var row = d.rows[r];
      h += '<tr>';
      for (var c = 0; c < row.length; c++) {
        h += r === 0 ? '<th>' + esc(row[c]) + '</th>' : '<td>' + esc(row[c]) + '</td>';
      }
      h += '</tr>';
    }
    h += '</table></div>';
  } else if (d.type === 'text') {
    h = '<div class="fp-text' + (d.mono ? ' mono' : '') + '" dir="auto">' + esc(d.text || '') + '</div>';
  } else {
    h = '<div class="fp-load">' + esc(T('noPreview')) + '</div>';
  }
  box.innerHTML = h;
};

$('#fileBack').addEventListener('click', closeFilePage);
$('#fileDl').addEventListener('click', function () {
  if (fvFile) { Bridge.fileSave(fvFile.id); Bridge.haptic(10); }
});

/* ==========================================================================
   أزرار الأدوات في الكبسولة (البحث / التفكير) والرقائق الترحيبية
   ========================================================================== */

function syncTools() {
  var any = !!(S.settings.web || S.settings.think || S.settings.browse);
  var p = $('#btnPlus');
  if (p) p.classList.remove('dot');
}

/* الرقائق الترحيبية */
function renderChips() {
  var box = $('#chips');
  if (!box) return;
  var list = [
    { t: T('chipWrite'), p: T('chipWriteP') },
    { t: T('chipExplain'), p: T('chipExplainP') },
    { t: T('chipCode'), p: T('chipCodeP') },
    { t: T('chipSum'), p: T('chipSumP') }
  ];
  var h = '';
  for (var i = 0; i < list.length; i++) {
    h += '<button class="chip" data-p="' + esc(list[i].p) + '">' + esc(list[i].t) + '</button>';
  }
  box.innerHTML = h;
}

(function () {
  var box = $('#chips');
  if (!box) return;
  box.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    input.value = b.getAttribute('data-p') || '';
    autoGrow();
    input.focus();
    Bridge.haptic(8);
  });
})();

/* ------------------------------- نقرات بطاقات الإجراءات والوسائط والملفات */

thread.addEventListener('click', function (e) {
  var src = e.target.closest('.act-src');
  if (src) {
    var u = src.getAttribute('data-url');
    if (u) { Bridge.openUrl(u); Bridge.haptic(8); }
    return;
  }

  var gi = e.target.closest('.gi') || e.target.closest('.shot');
  if (gi) {
    var mg = parseInt(gi.getAttribute('data-mgi'), 10);
    var mi = parseInt(gi.getAttribute('data-mi'), 10);
    var el = e.target.closest('.msg');
    var m = el ? msgById(el.getAttribute('data-id')) : null;
    if (m && m.media && m.media[mg]) {
      var grp = m.media[mg];
      if (grp.mediaType === 'shot') {
        if (grp.items[mi]) { openWebImage(grp.items[mi], grp.items); }
        return;
      }
      var it = grp.items[mi];
      if (!it) return;
      if (grp.mediaType === 'video' && it.page) { Bridge.openUrl(it.page); Bridge.haptic(8); return; }
      openWebImage(it, grp.items);
    }
    return;
  }

  var fb = e.target.closest('.fc-btn');
  if (fb) {
    var card = fb.closest('.filecard');
    var fid = card ? card.getAttribute('data-fid') : '';
    var a = fb.getAttribute('data-fa');
    if (!fid) return;
    Bridge.haptic(10);
    if (a === 'save') { Bridge.fileSave(fid); }
    else if (a === 'share') { Bridge.fileShare(fid); }
    else if (a === 'preview') {
      var el2 = fb.closest('.msg');
      var m2 = el2 ? msgById(el2.getAttribute('data-id')) : null;
      var f = null;
      if (m2 && m2.files) {
        for (var i = 0; i < m2.files.length; i++) if (m2.files[i].id === fid) f = m2.files[i];
      }
      openFilePage(f || { id: fid, name: '' });
    }
  }
}, true);

function msgById(id) {
  for (var i = 0; i < S.chats.length; i++) {
    var ms = S.chats[i].messages || [];
    for (var j = 0; j < ms.length; j++) if (ms[j].id === id) return ms[j];
  }
  return null;
}

/* عارض صور الويب */
function openWebImage(it, all) {
  lbImg.src = it.full || it.url || it.thumb || '';
  lbCap.textContent = it.title || '';
  if (it.w && it.h && (it.h / it.w) > 1.9) {
    lightbox.classList.add('tall');
  } else {
    lightbox.classList.remove('tall');
  }
  lightbox.classList.add('show');
  lbWant = '';
  Bridge.haptic(8);
}

/* ==========================================================================
   rev — الموصّلات والمهام المجدولة والتيرمينال والمحادثة الصوتية
   ========================================================================== */

/* ------------------------------------------------------------ نصوص جديدة */
(function () {
  var add = {
    ar: {
      autoSection: 'الموصّلات والأتمتة',
      connectors: 'الموصّلات',
      connectorsSub: 'اربط تطبيقاتك ليعمل rev بداخلها',
      mcp: 'خوادم MCP',
      mcpSub: 'اربط rev بخوادم أدواتك فيستعملها مباشرة في المحادثة',
      mcpAdd: 'إضافة خادم',
      mcpEditTitle: 'تعديل الخادم',
      mcpEmpty: 'لا خوادم بعد. أضف خادماً ليكتشف rev أدواته ويستعملها.',
      mcpHint: 'الخوادم المفعّلة تصبح أدواتها متاحة للنموذج فوراً، وتظهر بطاقة إجراء عند كل نداء.',
      mcpName: 'الاسم',
      mcpUrl: 'رابط الخادم',
      mcpHeader: 'ترويسة المصادقة (اختيارية)',
      mcpHeaderHint: 'اسم الترويسة وقيمتها كما يطلبهما خادمك، مثل Authorization و‎Bearer sk-…‎. تُحفظ على جهازك فقط.',
      mcpFormSub: 'أدخل رابط خادم MCP. يُدعم Streamable HTTP والنمط القديم SSE.',
      mcpNeedUrl: 'أدخل رابطاً صحيحاً يبدأ بـ https',
      mcpProbe: 'فحص',
      mcpSeeTools: 'الأدوات',
      mcpTools: 'أداة',
      mcpNoTools: 'لم يُعلن هذا الخادم أي أداة',
      mcpTry: 'جرّب',
      mcpArgsText: 'وسائط الأداة بصيغة JSON. اتركها {} إن كانت بلا وسائط.',
      mcpRun: 'تنفيذ',
      mcpRunning: 'جارٍ التنفيذ…',
      mcpResult: 'ناتج الأداة',
      mcpOk: 'متصل · %n أداة · %msمث',
      mcpFail: 'تعذّر الاتصال بالخادم',
      mcpDown: 'منقطع',
      mcpOff: 'موقوف',
      mcpUnknown: 'لم يُفحص',
      mcpAuthed: 'بمصادقة',
      mcpDelTitle: 'حذف الخادم',
      mcpDelText: 'ستختفي أدواته من المحادثة. يمكنك إضافته لاحقاً.',
      mcpDeleted: 'حُذف الخادم',
      mcpNoNative: 'حدّث التطبيق لتفعيل MCP',
      connect: 'ربط',
      connected: 'تم الربط',
      connecting: 'جارٍ الربط…',
      disconnect: 'فصل',
      connWait: 'أكمل الموافقة في المتصفح ثم عُد',
      connOk: 'تم ربط التطبيق',
      connFailed: 'تعذّر الربط',
      connKeyTitle: 'مفتاح Composio',
      connKeyText: 'الربط مفعّل بمفتاح مدمج. إن أردت استخدام حسابك الخاص، ألصق مفتاح Composio هنا.',
      connKeyPh: 'ck_xxxxxxxx',
      connKeySaved: 'حُفظ المفتاح',
      tasksTitle: 'المهام المجدولة',
      tasksSub: 'تعمل حتى والتطبيق مغلق',
      taskNew: 'مهمة جديدة',
      taskWhat: 'ماذا أفعل؟',
      taskWhatPh: 'مثال: أرسل لي أهم أخبار التقنية',
      taskTime: 'الوقت',
      taskRepeat: 'التكرار',
      repNone: 'مرة واحدة',
      repDaily: 'يومياً',
      repWeekly: 'أسبوعياً',
      taskSave: 'حفظ المهمة',
      taskSaved: 'حُفظت المهمة',
      taskEmpty: 'لا توجد مهام بعد',
      taskNext: 'التالي: ',
      taskRunNow: 'تشغيل الآن',
      taskDelete: 'حذف',
      taskRunning: 'بدأ التنفيذ في الخلفية',
      terminal: 'التيرمينال',
      planTitle: 'خطة العمل',
      actPlan: 'يضع خطة العمل',
      actPlanDone: 'وضع خطة العمل',
      toolsFew: 'أدوات مستخدمة',
      toolsMany: 'أداة مستخدمة',
      actWg: 'أجلب ',
      actWgDone: 'عرضتُ بطاقة ',
      qzNext: 'السؤال التالي',
      fcTap: 'المس لرؤية الجواب',
      fcNext: 'البطاقة التالية',
      fcAgain: 'من البداية',
      qzSee: 'اعرض النتيجة',
      qzResult: 'النتيجة',
      qzAgain: 'أعد الاختبار',
      qzGreat: 'ممتاز، إجابات دقيقة.',
      qzOk: 'جيد، وما زال هناك ما يُراجَع.',
      qzTry: 'راجع النقاط أعلاه وأعد المحاولة.',
      voiceNoMic: 'لا يوجد تعرّف على الكلام في هذا الجهاز',
      voiceSection: 'الصوت',
      voiceAr: 'الصوت العربي',
      voiceEn: 'الصوت الإنجليزي',
      voiceTest: 'اختبار الصوت',
      voiceTestSub: 'اضغط لتشغيل جملة بالصوت الطبيعي',
      voicePickSub: 'أصوات عصبية طبيعية. اضغط أي صوت لسماعه واعتماده فوراً.',
      voiceMale: 'أصوات رجال',
      voiceFemale: 'أصوات نساء',
      voiceTrying: 'جارٍ التجربة…',
      voiceOkNatural: 'الصوت الطبيعي يعمل',
      voiceFailed: 'تعذّر الصوت الطبيعي:',
      voiceFellBack: 'سقط إلى صوت النظام:',
      clockSkew: 'فرق الساعة',
      msUnit: ' مللي',
      secUnit: ' ث',
      voiceNoPerm: 'أذن بالميكروفون لبدء المحادثة',
      voiceErr: 'تعذّر سماع الصوت، حاول مجدداً',
      voiceTtsErr: 'تعذّر تشغيل الصوت',
      actCode: 'أشغّل ',
      actCodeDone: 'شغّلت ',
      actSsh: 'أنفّذ على الخادم ',
      actSshDone: 'نفّذت على الخادم ',
      actTask: 'أجدول ',
      actTaskDone: 'جدولت ',
      actApp: 'أعمل داخل ',
      actAppDone: 'أنجزت داخل ',
      sysVoice: 'المستخدم يتكلّم معك بصوته الآن، فأنت تتحدّث لا تكتب. '
        + 'النصّ يصلك من محوّل كلام قد يخطئ: قد يكتب كلمة إنجليزية بحروف '
        + 'عربية أو يبدّل كلمة بأخرى قريبة في النطق. استنتج المقصود من '
        + 'سياق الحديث وأجب عنه مباشرة بلا تصحيح معلن ولا طلب إعادة، '
        + 'وردّ باللغة التي قصدها المستخدم فعلاً لا بلغة حروف النصّ. '
        + 'تكلّم باللهجة العامية التي يستعملها هو نفسه، لا بالفصحى المكتوبة؛ '
        + 'إن حكى شامي فاردد شامي، وإن حكى خليجي أو مصري فجاريه. '
        + 'اجعل الردّ قصيراً جداً: جملة إلى ثلاث جمل، كما يردّ صديق في مكالمة. '
        + 'ابدأ بالجواب مباشرة بلا مقدّمات ولا تلخيص لسؤاله. '
        + 'استعمل كلام الناس العادي: «طيب»، «تمام»، «يعني»، «بصراحة»، «شوف»، «آه صح». '
        + 'ضع «…» في موضع التردّد الطبيعي قبل أن تبدأ بفكرة («طيب… خلّيني أفكّر»)، '
        + 'وفاصلة قبل أدوات الربط، فهذا ما يصنع الوقفة والنَّفَس في الصوت. '
        + 'إن كنت ستستغرق لحظة أو ستستعمل أداة فقل أولاً جملة قصيرة مثل '
        + '«ثانية بس… خلّيني أشوف لك» ثم أكمل. '
        + 'ممنوع تماماً: العناوين والقوائم والنقاط والجداول ورموز الماركداون '
        + 'والروابط والإيموجي وأسماء الملفات والأكواد. '
        + 'وممنوع منعاً باتّاً أن تكتب أصوات التردّد بالحروف مثل «إممم» أو «أمم» '
        + 'أو «آآآه» أو «همم»، لأن محرّك الصوت ينطقها حرفاً حرفاً فتخرج مشوّهة؛ '
        + 'التردّد يُصنع بعلامة «…» وبالفاصلة فقط لا بالحروف. '
        + 'الأرقام اكتبها كما تُنطق بالكلمات إن كانت قصيرة. '
        + 'لا تقل «كما ذكرت» ولا «بالطبع يسعدني مساعدتك»، ولا تعتذر بلا سبب. '
        + 'إن لم تفهم كلمة بسبب الصوت فاسأل عنها بجملة واحدة قصيرة.'
    },
    en: {
      autoSection: 'Connectors and automation',
      connectors: 'Connectors',
      connectorsSub: 'Connect your apps so rev can work inside them',
      mcp: 'MCP servers',
      mcpSub: 'Connect rev to your tool servers and it uses them in chat',
      mcpAdd: 'Add server',
      mcpEditTitle: 'Edit server',
      mcpEmpty: 'No servers yet. Add one and rev will discover its tools.',
      mcpHint: 'Tools from enabled servers become available to the model right away, with an action card on every call.',
      mcpName: 'Name',
      mcpUrl: 'Server URL',
      mcpHeader: 'Auth header (optional)',
      mcpHeaderHint: 'Header name and value exactly as your server expects, e.g. Authorization and Bearer sk-…. Stored on your device only.',
      mcpFormSub: 'Enter an MCP server URL. Streamable HTTP and legacy SSE are both supported.',
      mcpNeedUrl: 'Enter a valid URL starting with https',
      mcpProbe: 'Check',
      mcpSeeTools: 'Tools',
      mcpTools: 'tools',
      mcpNoTools: 'This server exposes no tools',
      mcpTry: 'Try',
      mcpArgsText: 'Tool arguments as JSON. Leave {} if it takes none.',
      mcpRun: 'Run',
      mcpRunning: 'Running…',
      mcpResult: 'Tool output',
      mcpOk: 'Connected · %n tools · %mems',
      mcpFail: 'Could not reach the server',
      mcpDown: 'Offline',
      mcpOff: 'Off',
      mcpUnknown: 'Not checked',
      mcpAuthed: 'authenticated',
      mcpDelTitle: 'Delete server',
      mcpDelText: 'Its tools will disappear from chat. You can add it again later.',
      mcpDeleted: 'Server deleted',
      mcpNoNative: 'Update the app to enable MCP',
      connect: 'Connect',
      connected: 'Connected',
      connecting: 'Connecting…',
      disconnect: 'Disconnect',
      connWait: 'Finish the approval in your browser, then come back',
      connOk: 'App connected',
      connFailed: 'Could not connect',
      connKeyTitle: 'Composio key',
      connKeyText: 'Connections work with a built-in key. To use your own account, paste a Composio key here.',
      connKeyPh: 'ck_xxxxxxxx',
      connKeySaved: 'Key saved',
      tasksTitle: 'Scheduled tasks',
      tasksSub: 'They run even when the app is closed',
      taskNew: 'New task',
      taskWhat: 'What should I do?',
      taskWhatPh: 'e.g. send me the top tech news',
      taskTime: 'Time',
      taskRepeat: 'Repeat',
      repNone: 'Once',
      repDaily: 'Daily',
      repWeekly: 'Weekly',
      taskSave: 'Save task',
      taskSaved: 'Task saved',
      taskEmpty: 'No tasks yet',
      taskNext: 'Next: ',
      taskRunNow: 'Run now',
      taskDelete: 'Delete',
      taskRunning: 'Started in the background',
      terminal: 'Terminal',
      actWg: 'Fetching ',
      actWgDone: 'Card: ',
      qzNext: 'Next question',
      fcTap: 'Tap to reveal',
      fcNext: 'Next card',
      fcAgain: 'Start over',
      qzSee: 'See result',
      qzResult: 'Result',
      qzAgain: 'Try again',
      qzGreat: 'Excellent, sharp answers.',
      qzOk: 'Good, a few points to revisit.',
      qzTry: 'Review the points above and try again.',
      planTitle: 'Work plan',
      actPlan: 'Planning the work',
      actPlanDone: 'Planned the work',
      toolsFew: 'tools used',
      toolsMany: 'tools used',
      voiceNoMic: 'Speech recognition is not available on this device',
      voiceSection: 'Voice',
      voiceAr: 'Arabic voice',
      voiceEn: 'English voice',
      voiceTest: 'Test voice',
      voiceTestSub: 'Tap to play a line with the natural voice',
      voicePickSub: 'Natural neural voices. Tap any voice to hear it and use it.',
      voiceMale: 'Male voices',
      voiceFemale: 'Female voices',
      voiceTrying: 'Testing…',
      voiceOkNatural: 'Natural voice works',
      voiceFailed: 'Natural voice failed:',
      voiceFellBack: 'Fell back to system voice:',
      clockSkew: 'clock drift',
      msUnit: ' ms',
      secUnit: ' s',
      voiceNoPerm: 'Allow the microphone to start talking',
      voiceErr: 'I could not hear you, try again',
      voiceTtsErr: 'Could not play the voice',
      actCode: 'Running ',
      actCodeDone: 'Ran ',
      actSsh: 'Running on the server ',
      actSshDone: 'Ran on the server ',
      actTask: 'Scheduling ',
      actTaskDone: 'Scheduled ',
      actApp: 'Working inside ',
      actAppDone: 'Done inside ',
      sysVoice: 'The user is speaking to you out loud, so you are talking, not writing. '
        + 'The text reaches you from a speech recognizer that makes mistakes: it may '
        + 'spell English words in Arabic letters or swap a word for a similar-sounding '
        + 'one. Infer the intent from context and answer it directly, without announcing '
        + 'a correction or asking the user to repeat, and reply in the language the user '
        + 'actually spoke rather than the script of the text. '
        + 'Keep it to one to three short sentences, the way a friend answers on a call. '
        + 'Answer first, no preamble and no restating the question. '
        + 'Use ordinary spoken words and natural fillers like "okay", "look", "honestly", '
        + '"right". Put "…" where a person would hesitate before a thought, and a comma '
        + 'before connectives — that is what creates the pause and breath in the voice. '
        + 'If you are about to take a moment or use a tool, first say something short like '
        + '"one sec… let me look that up", then continue. '
        + 'Never use headings, lists, bullets, tables, markdown, links, emoji, file names '
        + 'or code. Never spell hesitation sounds as letters such as "ummm", "uhhh" or '
        + '"hmmm", because the speech engine reads them letter by letter; create hesitation '
        + 'with "…" and commas only. '
        + 'Do not say "as I mentioned" or "of course, I would be happy to help", '
        + 'and do not apologise without a reason.'
    }
  };
  var k;
  for (k in add.ar) { if (add.ar.hasOwnProperty(k)) I18N.ar[k] = add.ar[k]; }
  for (k in add.en) { if (add.en.hasOwnProperty(k)) I18N.en[k] = add.en[k]; }
}());

/* -------------------------------------------- نداء الطبقة الأصلية مع ردّ */

var nreqSeq = 0;
var nreqCbs = {};

function nreqId(cb) {
  var id = 'n' + (nreqSeq++);
  nreqCbs[id] = cb;
  return id;
}

window.__reply = function (id, json) {
  var cb = nreqCbs[id];
  delete nreqCbs[id];
  if (!cb) return;
  var o = null;
  try { o = JSON.parse(json); } catch (e) { o = null; }
  cb(o);
};

function nativeHas(name) {
  return !!(NATIVE && typeof NATIVE[name] === 'function');
}

/* قائمة تجريبية تُستعمل في المعاينة خارج التطبيق فقط */
var DEMO_APPS = [
  { slug: 'youtube', name: 'YouTube', connected: true },
  { slug: 'gmail', name: 'Gmail', connected: true },
  { slug: 'microsoft_teams', name: 'Microsoft Teams', connected: false },
  { slug: 'googlecalendar', name: 'Google Calendar', connected: false },
  { slug: 'googledrive', name: 'Google Drive', connected: false },
  { slug: 'slack', name: 'Slack', connected: false },
  { slug: 'notion', name: 'Notion', connected: false },
  { slug: 'github', name: 'GitHub', connected: false },
  { slug: 'whatsapp', name: 'WhatsApp', connected: false },
  { slug: 'telegram', name: 'Telegram', connected: false },
  { slug: 'instagram', name: 'Instagram', connected: false },
  { slug: 'spotify', name: 'Spotify', connected: false }
];

/* الشعار المحلي المرفق داخل التطبيق (أسرع ويعمل بلا إنترنت) */
function appLogo(slug) {
  return 'logos/' + String(slug || '').toLowerCase() + '.svg';
}

/* سلسلة الاحتياط: ملف محلي ← خادم Composio ← حرف الاسم */
window.__logoOk = function (img) {
  var p = img.parentNode ? img.parentNode.firstChild : null;
  if (p && p.tagName === 'I') p.style.display = 'none';
};
window.__logoErr = function (img, slug) {
  if (!img.getAttribute('data-alt')) {
    img.setAttribute('data-alt', '1');
    img.src = 'https://logos.composio.dev/api/' + String(slug || '').toLowerCase();
    return;
  }
  img.style.display = 'none';
};

function appName(a) {
  if (!a) return '';
  if (LANG !== 'en' && a.nameAr) return a.nameAr;
  return a.name || a.slug || '';
}

function sheetOpen() {
  return !!(sheet && sheet.classList.contains('show'));
}

/* ------------------------------------------------------------ الموصّلات */

var connState = { apps: null, busy: false, warn: '' };

function connFetch(cb) {
  if (nativeHas('connApps')) {
    NATIVE.connApps(nreqId(function (o) {
      if (o && o.apps) {
        connState.apps = o.apps;
        connState.warn = o.warning || '';
      } else {
        connState.apps = [];
        connState.warn = (o && o.error) ? o.error : T('connFailed');
      }
      cb();
    }));
    return;
  }
  setTimeout(function () { connState.apps = DEMO_APPS; cb(); }, 100);
}

function connectorsSheet() {
  sheetTitle.textContent = T('connectors');
  paintConnectors();
  if (!connState.apps) {
    connFetch(function () { if (sheetOpen()) paintConnectors(); });
  }
}

function paintConnectors() {
  var list = connState.apps;
  var h = '<div class="sheet-note">' + T('connectorsSub') + '</div>';
  if (connState.warn) {
    h += '<div class="conn-warn"><span>' + esc(connState.warn) + '</span>' +
      '<button id="connKeyBtn">' + T('connKeyTitle') + '</button></div>';
  }
  if (!list) {
    h += '<div class="sheet-load"><span class="spinner"></span></div>';
    sheetBody.innerHTML = h;
    return;
  }
  h += '<div class="conn-list">';
  for (var i = 0; i < list.length; i++) {
    var a = list[i];
    var on = !!a.connected;
    var nm = appName(a);
    var ini = nm ? nm.charAt(0).toUpperCase() : '?';
    h += '<div class="conn-row" data-slug="' + esc(a.slug) + '">' +
      '<span class="conn-logo"><i class="conn-ini">' + esc(ini) + '</i>' +
        '<img src="' + esc(a.logo || appLogo(a.slug)) + '" alt="" ' +
        'onload="__logoOk(this)" ' +
        'onerror="__logoErr(this,\'' + esc(a.slug) + '\')"></span>' +
      '<span class="conn-name">' + esc(nm) + '</span>' +
      (on
        ? '<span class="conn-done">' + icon('check', 'ic-xs') + T('connected') + '</span>'
        : '<button class="conn-pill" data-cx="' + esc(a.slug) + '">' + T('connect') + '</button>') +
      '</div>';
  }
  h += '</div>';
  sheetBody.innerHTML = h;

  var kb = $('#connKeyBtn');
  if (kb) kb.addEventListener('click', askComposioKey);

  var pills = $$('[data-cx]', sheetBody);
  for (var j = 0; j < pills.length; j++) {
    pills[j].addEventListener('click', function (e) {
      e.stopPropagation();
      connectApp(this.getAttribute('data-cx'), this);
    });
  }
  var rows = $$('.conn-row', sheetBody);
  for (var r = 0; r < rows.length; r++) {
    rows[r].addEventListener('click', function () {
      var slug = this.getAttribute('data-slug');
      var app = null, z;
      for (z = 0; z < connState.apps.length; z++) {
        if (connState.apps[z].slug === slug) app = connState.apps[z];
      }
      if (app && app.connected && app.accountId) disconnectApp(app);
    });
  }
}

function askComposioKey() {
  showDialog({
    title: T('connKeyTitle'),
    text: T('connKeyText'),
    input: '',
    placeholder: T('connKeyPh'),
    onOk: function (v) {
      if (!v) return;
      if (nativeHas('connKey')) NATIVE.connKey(v.replace(/^\s+|\s+$/g, ''));
      connState.apps = null;
      connState.warn = '';
      toast(T('connKeySaved'));
      connFetch(function () { if (sheetOpen()) paintConnectors(); });
    }
  });
}

function connectApp(slug, btn) {
  if (connState.busy) return;
  connState.busy = true;
  btn.disabled = true;
  btn.textContent = T('connecting');
  Bridge.haptic(10);
  if (!nativeHas('connConnect')) {
    setTimeout(function () {
      connState.busy = false;
      for (var i = 0; i < connState.apps.length; i++) {
        if (connState.apps[i].slug === slug) connState.apps[i].connected = true;
      }
      paintConnectors();
      toast(T('connOk'));
    }, 500);
    return;
  }
  NATIVE.connConnect(slug, nreqId(function (o) {
    connState.busy = false;
    if (!o || !o.ok || !o.url) {
      connState.warn = (o && o.error) ? o.error : T('connFailed');
      paintConnectors();
      return;
    }
    Bridge.openUrl(o.url);
    toast(T('connWait'));
    pollConnection(slug, o.accountId, 0);
  }));
}

function pollConnection(slug, accountId, tries) {
  if (!accountId || tries > 40) return;
  setTimeout(function () {
    if (!nativeHas('connStatus')) return;
    NATIVE.connStatus(accountId, nreqId(function (o) {
      if (o && o.active) {
        var i;
        for (i = 0; connState.apps && i < connState.apps.length; i++) {
          if (connState.apps[i].slug === slug) {
            connState.apps[i].connected = true;
            connState.apps[i].accountId = accountId;
          }
        }
        if (sheetOpen()) paintConnectors();
        toast(T('connOk'));
        Bridge.haptic(16);
        return;
      }
      pollConnection(slug, accountId, tries + 1);
    }));
  }, 3000);
}

function disconnectApp(app) {
  showDialog({
    title: appName(app),
    text: T('disconnect') + ' ?',
    okText: T('disconnect'),
    danger: true,
    onOk: function () {
      if (nativeHas('connDisconnect')) {
        NATIVE.connDisconnect(app.accountId, nreqId(function () {
          app.connected = false;
          paintConnectors();
        }));
      } else {
        app.connected = false;
        paintConnectors();
      }
    }
  });
}

/* ------------------------------------------------------ المهام المجدولة */

var taskState = { list: null };

function tasksSheet() {
  sheetTitle.textContent = T('tasksTitle');
  paintTasks();
  if (nativeHas('tasks')) {
    NATIVE.tasks(nreqId(function (o) {
      if (o && o.tasks) taskState.list = o.tasks;
      else if (o && o.length !== undefined) taskState.list = o;
      else taskState.list = [];
      if (sheetOpen()) paintTasks();
    }));
  } else if (!taskState.list) {
    try { taskState.list = JSON.parse(localStorage.getItem('zakaa.tasks') || '[]'); }
    catch (e) { taskState.list = []; }
    paintTasks();
  }
}

function stampText(ms) {
  if (!ms) return '';
  var d = new Date(ms);
  var now = new Date();
  var same = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    && d.getDate() === now.getDate();
  var t = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  if (same) return t;
  return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + ' ' + t;
}

function pad2(n) { return (n < 10 ? '0' : '') + n; }

function repeatText(r) {
  if (r === 'daily') return T('repDaily');
  if (r === 'weekly') return T('repWeekly');
  return T('repNone');
}

function paintTasks() {
  var list = taskState.list;
  var h = '<div class="sheet-note">' + T('tasksSub') + '</div>';
  h += '<button class="task-add" id="taskAddBtn">' + icon('clock', 'ic-sm') +
    '<span>' + T('taskNew') + '</span></button>';
  if (!list) {
    h += '<div class="sheet-load"><span class="spinner"></span></div>';
  } else if (!list.length) {
    h += '<div class="task-empty">' + T('taskEmpty') + '</div>';
  } else {
    h += '<div class="task-list">';
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      h += '<div class="task-row" data-tid="' + esc(t.id) + '">' +
        '<div class="task-main">' +
          '<div class="task-title">' + esc(t.title || t.prompt || '') + '</div>' +
          '<div class="task-sub">' + T('taskNext') + stampText(t.when) + ' · ' +
            repeatText(t.repeat) + '</div>' +
        '</div>' +
        '<span class="switch small' + (t.enabled === false ? '' : ' on') +
          '" data-tt="' + esc(t.id) + '"><i></i></span>' +
        '</div>';
    }
    h += '</div>';
  }
  sheetBody.innerHTML = h;

  $('#taskAddBtn').addEventListener('click', function () { pushSheet(taskEditor); });

  var sw = $$('[data-tt]', sheetBody);
  for (var s = 0; s < sw.length; s++) {
    sw[s].addEventListener('click', function (e) {
      e.stopPropagation();
      var id = this.getAttribute('data-tt');
      var on = !this.classList.contains('on');
      this.classList.toggle('on', on);
      if (nativeHas('taskToggle')) NATIVE.taskToggle(id, on);
      for (var z = 0; z < taskState.list.length; z++) {
        if (taskState.list[z].id === id) taskState.list[z].enabled = on;
      }
      Bridge.haptic(8);
    });
  }
  var rows = $$('.task-row', sheetBody);
  for (var r = 0; r < rows.length; r++) {
    rows[r].addEventListener('click', function (e) {
      if (e.target.closest('.switch')) return;
      taskMenu(this.getAttribute('data-tid'), this);
    });
  }
}

function taskMenu(id, anchor) {
  showMenu(anchor, [
    { k: 'run', label: T('taskRunNow'), icon: 'play', run: function () {
      if (nativeHas('taskRun')) NATIVE.taskRun(id);
      toast(T('taskRunning'));
    } },
    { k: 'del', label: T('taskDelete'), icon: 'trash', danger: true, run: function () {
      if (nativeHas('taskRemove')) NATIVE.taskRemove(id);
      var out = [], i;
      for (i = 0; i < taskState.list.length; i++) {
        if (taskState.list[i].id !== id) out.push(taskState.list[i]);
      }
      taskState.list = out;
      if (!nativeHas('taskRemove')) localStorage.setItem('zakaa.tasks', JSON.stringify(out));
      paintTasks();
    } }
  ]);
}

function taskEditor() {
  sheetTitle.textContent = T('taskNew');
  var now = new Date();
  var hh = (now.getHours() + 1) % 24;
  var def = pad2(hh) + ':00';
  sheetBody.innerHTML = '<div class="tform">' +
    '<label class="tlab">' + T('taskWhat') + '</label>' +
    '<textarea id="tfPrompt" class="set-input" rows="3" placeholder="' +
      T('taskWhatPh') + '"></textarea>' +
    '<label class="tlab">' + T('taskTime') + '</label>' +
    '<input id="tfTime" class="set-input" type="time" value="' + def + '">' +
    '<label class="tlab">' + T('taskRepeat') + '</label>' +
    '<div class="seg" id="tfRep">' +
      '<button data-r="none" class="on">' + T('repNone') + '</button>' +
      '<button data-r="daily">' + T('repDaily') + '</button>' +
      '<button data-r="weekly">' + T('repWeekly') + '</button>' +
    '</div>' +
    '<button class="tsave" id="tfSave">' + T('taskSave') + '</button>' +
    '</div>';

  $('#tfRep').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var all = $$('button', this), i;
    for (i = 0; i < all.length; i++) all[i].classList.remove('on');
    b.classList.add('on');
  });

  $('#tfSave').addEventListener('click', function () {
    var box = $('#tfPrompt');
    var text = box.value.replace(/^\s+|\s+$/g, '');
    if (!text) { box.focus(); return; }
    var at = $('#tfTime').value || def;
    var rep = 'none';
    var sel = $('.on', $('#tfRep'));
    if (sel) rep = sel.getAttribute('data-r');
    var cm = S.settings.model;
    var payload = {
      title: text.length > 40 ? text.slice(0, 40) + '…' : text,
      prompt: text, at: at, repeat: rep,
      model: cm.provider + '|' + cm.id
    };
    Bridge.haptic(12);
    if (nativeHas('taskAdd')) {
      NATIVE.taskAdd(JSON.stringify(payload), nreqId(function () {
        taskState.list = null;
        popSheet();
        toast(T('taskSaved'));
      }));
      return;
    }
    var hm = at.split(':');
    var d = new Date();
    d.setHours(parseInt(hm[0], 10), parseInt(hm[1], 10), 0, 0);
    if (d.getTime() < Date.now()) d.setDate(d.getDate() + 1);
    payload.id = 't' + Date.now();
    payload.when = d.getTime();
    payload.enabled = true;
    if (!taskState.list) taskState.list = [];
    taskState.list.push(payload);
    localStorage.setItem('zakaa.tasks', JSON.stringify(taskState.list));
    popSheet();
    toast(T('taskSaved'));
  });
}

/* ------------------------------------------------- الآلة القوية (Kaggle) */

/* ---------------------------------------------------- المحادثة الصوتية */

var voice = { on: false, muted: false, speaking: false, streaming: false,
  said: '', filled: false };
var webRec = null;

/* لغة التحدّث مستقلة تماماً عن لغة الواجهة: المستخدم قد يضع الواجهة
   بالإنجليزية ويتحدث بالعربية، وكانت النسخة السابقة تخلط بينهما. */
function sttPref() {
  var v = S.settings.sttLang;
  if (v !== 'ar' && v !== 'en' && v !== 'auto') { v = 'auto'; }
  return v;
}

function voiceLang() {
  var p = sttPref();
  /* تلقائي: يمرَّر كما هو فيفتح جانب جافا التعرّف على العربية والإنجليزية
     معاً. النسخ المثبّتة قبل هذه الميزة لا تفهمه فنرجع بها إلى العربية. */
  if (p === 'auto') { return nativeHas('listenML') ? 'auto' : 'ar-SA'; }
  return p === 'en' ? 'en-US' : 'ar-SA';
}

/* إيقاظ خادم الصوت العربي مبكّراً: نداء خفيف لا ننتظر نتيجته، يبدأ تحميل
   النموذج أثناء كلام المستخدم فلا يصل الدور وقد نفدت المهلة */
function warmVoice() {
  try {
    var x = new XMLHttpRequest();
    x.open('GET', 'https://revtts-txjhnrhh.manus.space/health', true);
    x.timeout = 20000;
    x.onerror = function () {};
    x.ontimeout = function () {};
    x.send();
  } catch (e) {}
}

/* هل يحتوي النص على حروف عربية؟ */
function hasArabic(t) { return /[\u0600-\u06FF]/.test(String(t || '')); }

/* الصوت يتبع لغة النص المنطوق نفسه لا لغة الواجهة */
function voiceName(sample) {
  if (sample !== undefined && sample !== null && String(sample) !== '') {
    return hasArabic(sample) ? ARV() : ENV();
  }
  return sttPref() === 'en' ? ENV() : ARV();
}

/* الصوت العربي المختار. النسخ السابقة كانت تحفظ أسماء أصوات إيدج،
   فنرحّلها مرّة واحدة إلى صوتَي rev حتى يظهر الاختيار صحيحاً في القائمة. */
function ARV() {
  var v = S.settings.ttsVoiceAr || '';
  if (v.indexOf('ar-') === 0) {
    v = /Salma|Zariyah|Sana|Fatima|Layla|Noura|Mouna|Amany|Rana|Iman|Amina|Hala/i.test(v)
      ? 'rev-F4' : 'rev-M1';
    S.settings.ttsVoiceAr = v;
    try { save(); } catch (e) { /* التخزين ممتلئ: نكتفي بالقيمة في الذاكرة */ }
  }
  return v || 'rev-F4';
}
function ENV() { return S.settings.ttsVoiceEn || 'en-US-AvaMultilingualNeural'; }

/* ------------------------------------------------ كتالوج الأصوات الطبيعية */
/* أصوات عصبية حقيقية (لا صوت نظام روبوتي): رجال ونساء بلهجات مختلفة. */

var VOICE_CATALOG = {
  ar: [
    { id: 'rev-M1', ar: 'صوت رجل',   en: 'Male voice',   g: 'm',
      sub: 'صوت طبيعي — محرّك rev', subEn: 'Natural voice — rev engine' },
    { id: 'rev-F4', ar: 'صوت امرأة', en: 'Female voice', g: 'f',
      sub: 'صوت طبيعي — محرّك rev', subEn: 'Natural voice — rev engine' }
  ],
  en: [
    { id: 'en-US-AndrewMultilingualNeural', ar: 'أندرو — طبيعي',  en: 'Andrew — natural', g: 'm' },
    { id: 'en-US-AvaMultilingualNeural',    ar: 'أڤا — طبيعية',   en: 'Ava — natural',    g: 'f' },
    { id: 'en-US-BrianMultilingualNeural',  ar: 'بريان — دافئ',   en: 'Brian — warm',     g: 'm' },
    { id: 'en-US-EmmaMultilingualNeural',   ar: 'إيما — ودودة',   en: 'Emma — friendly',  g: 'f' },
    { id: 'en-US-GuyNeural',                ar: 'غاي — إخباري',   en: 'Guy — news',       g: 'm' },
    { id: 'en-US-JennyNeural',              ar: 'جيني — كلاسيكية', en: 'Jenny — classic', g: 'f' },
    { id: 'en-GB-RyanNeural',               ar: 'رايان — بريطاني', en: 'Ryan — British',  g: 'm' },
    { id: 'en-GB-SoniaNeural',              ar: 'سونيا — بريطانية', en: 'Sonia — British', g: 'f' }
  ]
};

/* اسم الصوت المعروض من معرّفه */
function voiceLabel(id) {
  var k, list, i;
  for (k in VOICE_CATALOG) {
    if (!Object.prototype.hasOwnProperty.call(VOICE_CATALOG, k)) { continue; }
    list = VOICE_CATALOG[k];
    for (i = 0; i < list.length; i++) {
      if (list[i].id === id) { return LANG === 'en' ? list[i].en : list[i].ar; }
    }
  }
  return id || '—';
}

/* ورقة اختيار الصوت: رجال ونساء مع معاينة فورية */
function voicesSheet(kind) {
  var list = VOICE_CATALOG[kind === 'en' ? 'en' : 'ar'];
  var cur = kind === 'en' ? ENV() : ARV();
  sheetTitle.textContent = kind === 'en' ? T('voiceEn') : T('voiceAr');

  function group(g) {
    var out = '', i, v;
    for (i = 0; i < list.length; i++) {
      v = list[i];
      if (v.g !== g) { continue; }
      /* وصف قصير حين يوفّره الكتالوج، وإلا معرّف الصوت التقني */
      var sub = v.sub ? (LANG === 'en' ? v.subEn : v.sub)
        : v.id.replace('Neural', '');
      var subDir = v.sub ? '' : ' dir="ltr"';
      out += '<div class="set-row tap vrow" data-v="' + esc(v.id) + '">' +
        '<span class="lic">' + icon(g === 'm' ? 'userM' : 'userF') + '</span>' +
        '<div class="txt"><span class="t1">' + esc(LANG === 'en' ? v.en : v.ar) + '</span>' +
        '<span class="t2"' + subDir + '>' + esc(sub) + '</span></div>' +
        (v.id === cur ? '<span class="vok">' + icon('check', 'ic-sm') + '</span>' : '') +
        '</div>';
    }
    return out;
  }

  sheetBody.innerHTML = '<div class="sheet-note">' + T('voicePickSub') + '</div>' +
    '<div class="set-label" style="margin:4px 0 6px">' + T('voiceMale') + '</div>' +
    '<div class="set-card">' + group('m') + '</div>' +
    '<div class="set-label" style="margin:14px 0 6px">' + T('voiceFemale') + '</div>' +
    '<div class="set-card">' + group('f') + '</div>' +
    '<div class="sheet-note" id="vpOut" style="margin-top:12px"></div>';

  // إسناد مباشر لا addEventListener: الورقة تُعاد بناؤها بعد كل اختيار
  sheetBody.onclick = function (e) {
    var row = e.target && e.target.closest ? e.target.closest('.vrow') : null;
    if (!row) { return; }
    var id = row.getAttribute('data-v');
    if (kind === 'en') { S.settings.ttsVoiceEn = id; } else { S.settings.ttsVoiceAr = id; }
    save();
    Bridge.haptic(10);
    voicesSheet(kind);
    var out = $('#vpOut');
    if (out) { out.textContent = T('voiceTrying'); }
    previewVoice(id, out);
  };
}

/* معاينة صوت واحد عبر المحرّك الطبيعي مباشرة */
function previewVoice(id, out) {
  var txt = /^ar-/.test(id)
    ? 'مرحباً، أنا صوتك الجديد في تطبيق rev.'
    : 'Hello, this is your new voice in rev.';
  if (!window.ZTTS || !ZTTS.speak) { return; }
  try {
    ZTTS.stop();
    ZTTS.speak(txt, { voice: id, force: true }, function (err) {
      if (out) {
        out.textContent = err ? (T('voiceFellBack') + ' ' + String(err)) : T('voiceOkNatural');
      }
    });
  } catch (e) {
    if (out) { out.textContent = String(e); }
  }
}

/* اختبار تشخيصي يعرض سبب الفشل الدقيق بدل السقوط الصامت لصوت النظام */
function runVoiceTest(out) {
  if (!out) { return; }
  out.textContent = T('voiceTrying');
  if (!nativeHas('ttsDiag')) {
    previewVoice(ARV(), out);
    return;
  }
  window.__ttsDiag = function (json) {
    var d = {};
    try { d = JSON.parse(json); } catch (e) { d = {}; }
    if (d.ok) {
      out.textContent = T('voiceOkNatural') + ' · ' + d.ms + T('msUnit');
      try {
        var a = new Audio(d.url);
        a.play();
      } catch (e2) { /* المعاينة اختيارية */ }
    } else {
      out.textContent = T('voiceFailed') + ' ' + (d.error || '') +
        (d.skew ? ' · ' + T('clockSkew') + ' ' + Math.round(d.skew / 1000) + T('secUnit') : '');
    }
  };
  try { NATIVE.ttsDiag(ARV()); } catch (e) { out.textContent = String(e); }
}

function openVoice() {
  if (!window.ZVOICE) { toast(T('voiceNoMic')); return; }
  if (nativeHas('askMic')) NATIVE.askMic();
  warmVoice();
  voice.on = true;
  voice.muted = false;
  voice.speaking = false;
  voice.streaming = false;
  voice.said = '';
  // مصافحة مبكرة مع خدمة النطق حتى لا يدفع المستخدم كلفتها عند أول جملة
  if (window.ZTTS && ZTTS.warmup) { try { ZTTS.warmup(voiceName()); } catch (e) {} }
  ZVOICE.init({
    lang: LANG,
    onClose: closeVoice,
    onMute: function (m) {
      voice.muted = m;
      if (m) stopListening();
      else if (!voice.speaking) beginListening();
    },
    onTapOrb: function () {
      if (voice.speaking) { stopSpeak(); beginListening(); }
    },
    sttLang: sttPref(),
    onSttLang: function (l) {
      S.settings.sttLang = (l === 'en' || l === 'ar') ? l : 'auto';
      save();
      if (!voice.speaking) { stopListening(); setTimeout(beginListening, 120); }
    }
  });
  ZVOICE.setLang(LANG);
  ZVOICE.clearCaptions();
  // مستوى صوت المساعد أثناء النطق يحرّك الشكل والضباب تماماً كصوت المستخدم
  if (window.ZTTS && ZTTS.onLevel) {
    try {
      ZTTS.onLevel(function (v) {
        if (voice.on && window.ZVOICE) ZVOICE.setLevel(v);
      });
    } catch (e) {}
  }
  if (ZVOICE.setDark) { try { ZVOICE.setDark(isDark()); } catch (e2) {} }
  ZVOICE.open();
  Bridge.haptic(12);
  beginListening();
}

function closeVoice() {
  voice.on = false;
  stopSpeak();
  stopListening();
  if (window.ZTTS && ZTTS.onLevel) { try { ZTTS.onLevel(null); } catch (e) {} }
  if (window.ZVOICE && ZVOICE.isOpen()) ZVOICE.close();
}

function beginListening() {
  if (!voice.on || voice.muted) return;
  ZVOICE.setState('listening');
  ZVOICE.setLevel(0);
  // سياق آخر ردّ: يساعد مصحّح النص على ترجيح الكلمة الصحيحة.
  if (nativeHas('sttContext')) {
    try { NATIVE.sttContext(speakClean(voice.said || '').slice(-240)); } catch (e0) {}
  }
  if (nativeHas('listen')) NATIVE.listen(voiceLang());
  else webListen();
}

function stopListening() {
  if (nativeHas('listenStop')) NATIVE.listenStop();
  if (webRec) { try { webRec.stop(); } catch (e) {} }
}

function stopSpeak() {
  voice.speaking = false;
  voice.streaming = false;
  if (window.ZTTS) ZTTS.stop();
}

/* مسار احتياطي للمعاينة في المتصفح فقط */
function webListen() {
  var C = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!C) return;
  try {
    webRec = new C();
    webRec.lang = voiceLang();
    webRec.interimResults = true;
    webRec.onresult = function (e) {
      var txt = '', i;
      for (i = e.resultIndex; i < e.results.length; i++) txt += e.results[i][0].transcript;
      if (e.results[e.results.length - 1].isFinal) window.__speech('final', txt);
      else window.__speech('partial', txt);
    };
    webRec.start();
  } catch (e2) { /* لا شيء */ }
}

window.__speechLevel = function (v) {
  if (voice.on && window.ZVOICE) ZVOICE.setLevel(v);
};

/* النص الخام وصل: نعرضه فوراً وننتقل إلى حالة التفكير، بينما يصحّحه
   النموذج في الخلفية. النص النهائي يصل بعدها عبر __speech('final').
   هكذا لا يرى المستخدم صمتاً، ولا يُرسل نصّ مغلوط إلى المحادثة.      */
window.__speechWait = function (text) {
  if (!voice.on || !window.ZVOICE) return;
  var t = String(text || '').replace(/^\s+|\s+$/g, '');
  if (!t) return;
  ZVOICE.setCaption(t, 'user');
  ZVOICE.setState('thinking');
  ZVOICE.setLevel(0);
};

window.__speech = function (type, text) {
  if (!voice.on || !window.ZVOICE) return;
  if (type === 'partial') { ZVOICE.setCaption(text, 'user'); return; }
  if (type === 'final') {
    var t = String(text || '').replace(/^\s+|\s+$/g, '');
    if (!t) { beginListening(); return; }
    ZVOICE.setCaption(t, 'user');
    ZVOICE.setState('thinking');
    ZVOICE.setLevel(0);
    voice.filled = false;   // دور جديد: يُسمح بعبارة انتظار واحدة
    voice.said = '';
    send(t);
    return;
  }
  if (type === 'error') {
    var code = String(text || '');
    if (code === 'no-permission') { ZVOICE.setError(T('voiceNoPerm')); return; }
    if (code === 'unavailable') { ZVOICE.setError(T('voiceNoMic')); return; }
    if (!voice.speaking) setTimeout(beginListening, 400);
  }
};

/* تنظيف النص قبل النطق */
function speakClean(txt) {
  return String(txt || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/[*_#>`|]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^\s+|\s+$/g, '');
}

/* يُنادى مع كل قطعة من رد النموذج: نبدأ النطق من أول جملة مكتملة
   بدل انتظار اكتمال الرد كله (سبب التأخير الطويل سابقاً). */
function voiceFeed(delta) {
  if (!voice.on || !window.ZTTS || !window.ZVOICE) return;
  var piece = speakClean(delta);
  if (!voice.streaming) {
    if (!piece) return;
    voice.streaming = true;
    voice.speaking = true;
    voice.said = '';
    ZVOICE.setState('speaking');
    stopListening();
    ZTTS.streamStart({ voice: voiceName(delta) }, function (err) {
      voice.streaming = false;
      voice.speaking = false;
      if (err && err !== 'stopped' && !voice.said) ZVOICE.setError(T('voiceTtsErr'));
      if (voice.on) setTimeout(beginListening, 200);
    });
  }
  voice.said += delta;
  ZVOICE.setCaption(speakClean(voice.said), 'ai');
  ZTTS.streamPush(delta);
}

/* ---------------------------------------------- عبارات الانتظار البشرية

   حين يبدأ المساعد أداةً (بحث، بطاقة، ملف…) يمرّ وقت صامت قبل أول كلمة،
   وهو أكثر ما يجعل المحادثة تبدو آليّة. هنا ينطق جملة قصيرة فوراً مثل
   «ثانية بس… خلّيني أشوف لك»، تماماً كما يفعل إنسان يبحث لك عن شيء.
   الجملة تدخل نفس طابور البثّ، فيكمل بعدها الردّ الحقيقي بلا قطع.      */

var FILLERS_AR = {
  search: ['ثانية بس… خلّيني أشوف لك.', 'طيب… لحظة أدوّر لك على الجواب.',
           'أوكي، خلّيني أبحث لك عن هالشي.'],
  read:   ['لحظة… عم أقرأ الصفحة.', 'ثانية، خلّيني أقرأ هاد المصدر.'],
  image:  ['ثانية… عم أدوّر لك على صور.', 'طيب، خلّيني أجيب لك صور.'],
  gen:    ['تمام… عم أرسمها لك هلّق.', 'ثواني، عم أجهّز لك الصورة.'],
  file:   ['لحظة… عم أجهّز لك الملف.', 'طيب، خلّيني أعمل لك الملف.'],
  code:   ['ثانية… خلّيني أشغّل هالكود.', 'لحظة، عم أجرّبه وأشوف.'],
  widget: ['ثانية… خلّيني أجيب لك الأرقام الصحيحة.'],
  app:    ['لحظة… عم أفتح التطبيق.'],
  def:    ['ثانية بس…', 'لحظة معي…', 'طيب… خلّيني أشوف.']
};
var FILLERS_EN = {
  search: ['One sec… let me look that up.', 'Alright, give me a second to check.'],
  read:   ['Hold on… reading that page now.'],
  image:  ['One moment… finding some images.'],
  gen:    ['Okay… drawing that for you now.'],
  file:   ['Give me a second… putting the file together.'],
  code:   ['One sec… running that code.'],
  widget: ['Hold on… pulling the real numbers.'],
  app:    ['One moment… opening the app.'],
  def:    ['One sec…', 'Hold on a moment…', 'Alright… let me see.']
};

/* يربط نوع الإجراء بمجموعة العبارات المناسبة له */
function fillerBucket(kind) {
  var k = String(kind || '');
  if (k === 'search' || k === 'browse' || k === 'docs') return 'search';
  if (k === 'read' || k === 'shot') return 'read';
  if (k === 'image' || k === 'video') return 'image';
  if (k === 'imagegen' || k === 'genimg') return 'gen';
  if (k === 'file' || k === 'build') return 'file';
  if (k === 'code' || k === 'term' || k === 'ssh') return 'code';
  if (k === 'widget') return 'widget';
  if (k === 'app') return 'app';
  return 'def';
}

function voiceFiller(ev) {
  var tbl, list, line;
  if (!voice.on || !window.ZTTS || !window.ZVOICE) return;
  if (!ev || ev.done) return;            // عند انتهاء الإجراء لا داعي
  if (voice.filled) return;              // مرة واحدة في الدور الواحد
  if (voice.said) return;                // بدأ الكلام فعلاً، لا نقاطعه
  voice.filled = true;
  tbl = (S.settings.lang === 'en') ? FILLERS_EN : FILLERS_AR;
  list = tbl[fillerBucket(ev.kind || ev.t || ev.type)] || tbl.def;
  line = list[Math.floor(Math.random() * list.length)];
  if (!voice.streaming) {
    voice.streaming = true;
    voice.speaking = true;
    voice.said = '';
    ZVOICE.setState('speaking');
    stopListening();
    ZTTS.streamStart({ voice: voiceName('') }, function (err) {
      voice.streaming = false;
      voice.speaking = false;
      if (err && err !== 'stopped' && !voice.said) ZVOICE.setError(T('voiceTtsErr'));
      if (voice.on) setTimeout(beginListening, 200);
    });
  }
  ZVOICE.setCaption(line, 'ai');
  ZTTS.streamPush(line + ' ');
}

/* يُنادى من finishStream عند انتهاء رد النموذج */
function voiceReply(txt) {
  if (!voice.on || !window.ZVOICE) return;
  if (voice.streaming && window.ZTTS) { ZTTS.streamEnd(); return; }
  var clean = speakClean(txt);
  if (!clean) { beginListening(); return; }
  ZVOICE.setCaption(clean, 'ai');
  ZVOICE.setState('speaking');
  voice.speaking = true;
  if (!window.ZTTS) {
    voice.speaking = false;
    setTimeout(beginListening, 300);
    return;
  }
  ZTTS.speak(clean, { voice: voiceName(clean) }, function (err) {
    voice.speaking = false;
    if (err && err !== 'stopped') ZVOICE.setError(T('voiceTtsErr'));
    if (voice.on) setTimeout(beginListening, 250);
  });
}

/* ------------------------------------------------------------- الروابط */

(function () {
  var pb = $('#btnPlug');
  if (pb) {
    pb.addEventListener('click', function () {
      Bridge.haptic(8);
      openSheet(connectorsSheet);
    });
  }
}());

/**
 * يستعيد مهمةً بدأت قبل إغلاق الشاشة.
 *
 * العمل نفسه يعيش في العملية لا في الواجهة، فعند العودة نطلب سجلّ ما جرى
 * ونعيد تشغيله حدثاً حدثاً: يعود النص والتفكير والإجراءات ولوح الخطة كما
 * كانت، ويستمر البث إن كان النموذج ما زال يعمل.
 */
function resumeRun(raw) {
  var snap = null;
  try { snap = JSON.parse((raw || Bridge.resume()) || '{}'); } catch (e) { return; }
  if (!snap) return;
  var evs = snap.events || [];
  if (!evs.length && !snap.running) return;

  var c = null, i;
  for (i = 0; i < S.chats.length; i++) if (S.chats[i].id === snap.chat) c = S.chats[i];
  if (!c) { try { Bridge.resumeDone(); } catch (e2) {} return; }

  openChat(c.id);

  /* الردّ الناقص محفوظ أصلاً في المحادثة بفضل الحفظ أثناء البثّ. نعيد
     استخدامه بدل إنشاء ردّ ثانٍ يكرّر الكلام، ثم نفرّغه ونعيد بناءه من
     سجلّ الأحداث كي يعود بترتيبه الصحيح بالضبط. */
  var am = null, el = null;
  var last = c.messages.length ? c.messages[c.messages.length - 1] : null;
  if (last && last.role === 'assistant' &&
      (last.open || (snap.id && last.sid === snap.id))) {
    am = last;
    el = $('.msg[data-id="' + am.id + '"]', thread);
  }
  if (!am) {
    am = { id: uid(), role: 'assistant', content: '', reasoning: '',
      ts: Date.now(), model: c.model };
    c.messages.push(am);
  }
  am.sid = snap.id || am.sid;
  am.open = snap.running ? 1 : 0;
  am.content = '';
  am.reasoning = '';
  am.acts = [];
  am.live = null;
  if (!el) {
    el = document.createElement('div');
    el.className = 'msg msg-ai';
    el.setAttribute('data-id', am.id);
    thread.appendChild(el);
  }
  el.innerHTML = '<div class="think-slot"></div><div class="body"><div class="pending">' +
    '<span class="dot"></span>' + T('typing') + '</div></div>' +
    '<div class="actions">' +
      '<button class="act-btn" data-act="copy">' + icon('copy') + '</button>' +
      '<button class="act-btn" data-act="speak">' + icon('speaker') + '</button>' +
      '<button class="act-btn" data-act="up">' + icon('up') + '</button>' +
      '<button class="act-btn" data-act="down">' + icon('down') + '</button>' +
      '<button class="act-btn" data-act="regen">' + icon('refresh') + '</button>' +
      '<button class="act-btn" data-act="share">' + icon('share') + '</button>' +
    '</div>';

  activeStream = { id: snap.id, chat: c.id, msg: am.id, el: el, m: am, started: false };
  composer.classList.add('busy');

  for (i = 0; i < evs.length; i++) {
    var ev = evs[i];
    try { window.__stream(snap.id, ev.type, ev.data); } catch (e3) {}
  }
  if (snap.running) {
    /* المهمة ما زالت تعمل على الخادم: نعاود الارتباط بها من رقم آخر حدث
       وصل، فيكمل البثّ من حيث انقطع بلا تكرار ولا ضياع. */
    liveBeat();
    liveWatch();
    var ok = false;
    try {
      if (Bridge.reattach) {
        Bridge.reattach(snap.id || '', snap.session || '', String(snap.seq || 0));
        ok = true;
      }
    } catch (e5) { ok = false; }
    if (!ok) finishStream(activeStream, null);
  } else {
    if (!am.content && !(am.acts && am.acts.length)) {
      // سجلّ فارغ لمهمة منتهية: لا تترك فقاعة شبح
      var ix = c.messages.indexOf(am);
      if (ix >= 0) c.messages.splice(ix, 1);
      if (el.parentNode) el.parentNode.removeChild(el);
      activeStream = null;
      composer.classList.remove('busy');
    } else {
      finishStream(activeStream, null);
    }
    try { Bridge.resumeDone(); } catch (e4) {}
  }
  save();
  scrollToEnd(true);
}
window.__resume = resumeRun;

/* ================= الحساب والرصيد والتوثيق والإشعارات ================= */

/* تقدير التوكنات من طول النص: العربية نحو 3.1 حرف للتوكن الواحد */
function estTokens(chars) {
  return Math.max(1, Math.round((chars || 0) / 3.1));
}

function revReady() {
  return !!(window.REV && REV.token());
}

function revNum(n) {
  return window.ACCOUNT ? ACCOUNT.fmt(n) : String(n || 0);
}

/* خصم عام لأي عملية. يتجاهل الصمت عند غياب الجلسة */
function revCharge(op, params) {
  if (!revReady()) return;
  REV.charge(op, params || {}, function (res, status) {
    if (status === 402 && window.NOTIFY) {
      NOTIFY.toast(T2('رصيدك انتهى لهذه الدورة', 'Your credits ran out'));
    }
  });
}

/* نصّ بلغتين دون المساس بجدول الترجمة الأصلي */
function T2(ar, en) { return LANG === 'en' ? en : ar; }

/* خصم المحادثة بعد اكتمال الردّ */
function revChargeChat(st, error) {
  if (!revReady() || !st) return;
  var model = (st.m && st.m.model) || {};
  var out = (st.m && st.m.content ? st.m.content.length : 0);
  var think = (st.m && st.m.reasoning ? st.m.reasoning.length : 0);
  if (error && !out) return;
  revCharge('chat', {
    model: model.id || '',
    provider: model.provider || '',
    tokens_in: estTokens(st.ctxChars || 0),
    tokens_out: estTokens(out),
    thinking_tokens: estTokens(think),
    attachments: st.atts || 0
  });
  REV.logMessage({
    chat_id: String(st.chat || ''),
    role: 'assistant',
    model: model.id || '',
    text: (st.m && st.m.content) || '',
    tokens: estTokens(out)
  });
}

/* خصم إجراءات الأدوات: تُستدعى من applyAct عند اكتمال الإجراء */
function revChargeAct(ev) {
  if (!revReady() || !ev) return;
  var kind = String(ev.kind || '');
  var act = String(ev.act || '');
  /* صورة مولّدة: تُخصم عند اكتمالها بأبعادها الحقيقية */
  if (kind === 'genimg' && ev.state === 'done') {
    revCharge('image', {
      width: ev.w || 1024,
      height: ev.h || 1024,
      count: 1,
      quality: ev.quality || 'high',
      edit: !!ev.edit
    });
    return;
  }
  if (kind === 'file' && ev.file && ev.file.ok !== false) {
    revCharge('file', {
      pages: ev.file.pages || 1,
      kind: ev.file.ext || 'txt',
      images: ev.file.images || 0
    });
    return;
  }
  if (kind || !act || ev.state === 'run') return;
  /* بقية الإجراءات تُخصم مرة واحدة عند انتهائها */
  if (act === 'search' || act === 'web') {
    revCharge('search', { queries: 1, pages: ev.count || 4,
      images: ev.images || 0 });
  } else if (act === 'image' || act === 'video' || act === 'shot') {
    revCharge('search', { queries: 1, pages: 1, images: ev.count || 4 });
  } else if (act === 'code' || act === 'term' || act === 'browse' ||
             act === 'tool' || act === 'conn' || act === 'build') {
    revCharge('tool', { calls: 1, seconds: ev.seconds || 0 });
  } else if (act === 'widget') {
    revCharge('widget', {});
  } else if (act === 'notebook') {
    revCharge('notebook', { sources: ev.sources || 1 });
  }
}

/* بوابة ما قبل الإرسال: تمنع عند نفاد الرصيد */
function revGuard() {
  if (!revReady()) return true;
  var c = REV.credits();
  if (!c) return true;
  var left = (c.total_remaining === undefined) ? c.remaining : c.total_remaining;
  if (left > 0) return true;
  revOutOfCredit(c);
  return false;
}

function revOutOfCredit(c) {
  if (!window.NOTIFY) { toast(T2('انتهى رصيدك', 'Out of credits')); return; }
  NOTIFY.queue([{
    id: 0,
    kind: 'popup',
    surface: 'any',
    theme: 'auto',
    title: T2('انتهى رصيد هذه الدورة', 'This cycle is used up'),
    body: T2('استهلكت ' + revNum(c.limit) + ' كريديت. يتجدّد رصيدك بعد ' +
      (c.days_left || 0) + ' يوماً. يمكنك طلب التوثيق للحصول على ' +
      '١٠ ملايين كريديت شهرياً.',
      'You used all ' + revNum(c.limit) + ' credits. Renews in ' +
      (c.days_left || 0) + ' days.'),
    cta_text: T2('اعرف عن التوثيق', 'About verification'),
    cta_url: '',
    style: { tag: 'rev', align: 'center' }
  }]);
  var node = null;
  setTimeout(function () {
    var cur = NOTIFY.current();
    node = cur && cur.node;
    if (!node) return;
    var btn = node.querySelector('.nt-cta');
    if (btn) {
      btn.addEventListener('click', function () {
        setTimeout(function () { openSettings(); setTimeout(verifySheet, 340); }, 260);
      });
    }
  }, 80);
}

/* ------------------------------ الإعدادات ------------------------------ */

function revAccountSection() {
  if (!window.REV || !REV.user()) return '';
  var u = REV.user();
  var c = u.credits || {};
  var left = (c.total_remaining === undefined) ? c.remaining : c.total_remaining;
  var badge = u.verified && window.ACCOUNT ? ACCOUNT.badgeHTML(15) : '';
  var pct = c.limit ? Math.max(0, Math.min(100, 100 * left / c.limit)) : 0;
  var cls = 'credit-fill' + (pct <= 8 ? ' out' : (pct <= 22 ? ' low' : ''));
  var h = '<div class="set-group"><div class="set-label">' +
    T2('حسابك في rev', 'Your rev account') + '</div><div class="set-card">' +
    '<div class="set-row">' +
      '<span class="lic">' + icon('user') + '</span>' +
      '<div class="txt"><span class="t1">' + esc(u.name) + badge + '</span>' +
      '<span class="t2">@' + esc(u.username) + ' · ' + esc(u.uid) +
      '</span></div>' +
    '</div>' +
    '<div class="set-row col">' +
      '<div class="credit-head"><span class="t">' +
        T2('الرصيد المتبقي', 'Credits left') + '</span><span class="v">' +
        revNum(left) + ' / ' + revNum(c.limit) + '</span></div>' +
      '<div class="credit-track"><div class="' + cls + '" style="width:' +
        pct.toFixed(1) + '%"></div></div>' +
      '<div class="credit-sub"><span class="r">' +
        T2('يتجدّد بعد ' + (c.days_left || 0) + ' يوماً',
           'Renews in ' + (c.days_left || 0) + ' days') + '</span>' +
        (c.bonus ? '<span>+' + revNum(c.bonus) + '</span>' : '') +
      '</div>' +
    '</div>' +
    '<div class="set-row tap" id="setUsage">' +
      '<span class="lic">' + icon('card') + '</span>' +
      '<div class="txt"><span class="t1">' +
        T2('سجلّ الاستهلاك', 'Usage history') + '</span><span class="t2">' +
        T2('آخر العمليات وكلفتها', 'Recent operations') + '</span></div>' +
      icon('chev', 'ic-sm') +
    '</div>' +
    '<div class="set-row tap" id="setVerify">' +
      '<span class="lic">' + (window.ACCOUNT ? ACCOUNT.badgeHTML(17) :
        icon('check')) + '</span>' +
      '<div class="txt"><span class="t1">' +
        (u.verified ? T2('حسابك موثّق', 'Verified account')
          : T2('التوثيق والشارة السوداء', 'Verification badge')) +
        '</span><span class="t2">' +
        (u.verified ? T2('كل الامتيازات مفعّلة', 'All perks active')
          : T2('١٠ ملايين كريديت وامتيازات أخرى',
               '10M credits and more')) + '</span></div>' +
      icon('chev', 'ic-sm') +
    '</div>' +
    '<div class="set-row tap danger" id="setLogout" style="border-bottom:0">' +
      '<span class="lic">' + icon('x') + '</span>' +
      '<div class="txt"><span class="t1">' +
        T2('تسجيل الخروج', 'Sign out') + '</span></div>' +
    '</div>' +
    '</div></div>';
  return h;
}

function revBindSettings() {
  var v = $('#setVerify');
  if (v) v.addEventListener('click', function () { verifySheet(); });
  var us = $('#setUsage');
  if (us) us.addEventListener('click', function () { usageSheet(); });
  var out = $('#setLogout');
  if (out) {
    out.addEventListener('click', function () {
      showDialog({
        title: T2('تسجيل الخروج', 'Sign out'),
        text: T2('ستحتاج إلى كلمة المرور للدخول مجدداً',
                 'You will need your password to sign in again'),
        okText: T2('خروج', 'Sign out'),
        danger: true,
        onOk: function () {
          closeSettings();
          if (window.ACCOUNT) ACCOUNT.logout();
        }
      });
    });
  }
}

/* ------------------------------ التوثيق ------------------------------ */

var verifyInfo = null;

function verifySheet() {
  sheetTitle.textContent = T2('التوثيق', 'Verification');
  sheet.classList.remove('has-back');
  var draw = function () {
    var u = (window.REV && REV.user()) || {};
    var perks = (verifyInfo && verifyInfo.perks) || [
      '١٠ ملايين كريديت شهرياً بدل ١٠٠ ألف',
      'شارة سوداء بجانب اسم النموذج في أعلى المحادثة',
      'خصم ١٥٪ على كلفة كل عملية',
      'أولوية في الطابور وقت الازدحام',
      'توليد صور بأقصى جودة وأحجام أكبر',
      'رفع ملفات أكبر ومهام أطول في الكمبيوتر',
      'مهام مجدولة أكثر وتشغيل أطول للمتصفح الآلي',
      'دعم مباشر من المالك'
    ];
    var h = '<div class="vf-hero"><div class="big">' +
      (window.ACCOUNT ? ACCOUNT.badgeHTML(54) : '') + '</div>' +
      '<h3>' + (u.verified ? T2('حسابك موثّق', 'You are verified')
        : T2('شارة rev السوداء', 'The black rev badge')) + '</h3>' +
      '<p>' + (u.verified
        ? T2('الشارة تظهر بجانب اسم النموذج، وكل الامتيازات مفعّلة في حسابك.',
             'Your badge shows next to the model name.')
        : T2('امتياز يُمنح للحسابات الجادّة. اكتب هدفك وسيراجعه المالك.',
             'Granted to serious accounts after review.')) + '</p></div>';

    var req = verifyInfo && verifyInfo.request;
    if (req && req.status === 'pending') {
      h += '<div class="vf-state pending">' +
        T2('طلبك قيد المراجعة. سنعلمك عند صدور القرار.',
           'Your request is under review.') + '</div>';
    } else if (req && req.status === 'rejected') {
      h += '<div class="vf-state rejected">' +
        T2('طلبك السابق لم يُقبل', 'Your last request was declined') +
        (req.note ? '<br>' + esc(req.note) : '') + '</div>';
    } else if (u.verified) {
      h += '<div class="vf-state approved">' +
        T2('تم التوثيق — استمتع بالوصول الموسّع',
           'Verified — enjoy the expanded access') + '</div>';
    }

    h += '<div class="set-card" style="padding:4px 12px">';
    for (var i = 0; i < perks.length; i++) {
      h += '<div class="vf-perk"><span class="ic">' +
        icon('check', 'ic-sm') + '</span><div class="tx"><b>' +
        esc(perks[i]) + '</b></div></div>';
    }
    h += '</div>';

    if (!u.verified && !(req && req.status === 'pending')) {
      h += '<div style="height:16px"></div>' +
        '<div class="set-label">' +
        T2('ما هدفك من التوثيق؟', 'Why do you want it?') + '</div>' +
        '<textarea class="vf-textarea" id="vfPurpose" placeholder="' +
        T2('اكتب من أنت وماذا ستفعل بـrev…',
           'Tell us who you are and what you will do…') + '"></textarea>' +
        '<div style="height:10px"></div>' +
        '<div class="set-label">' +
        T2('كيف ستستخدم الوصول الموسّع؟', 'How will you use it?') +
        '</div>' +
        '<textarea class="vf-textarea" id="vfPlan" placeholder="' +
        T2('مشاريعك أو عملك أو محتواك…', 'Your projects or work…') +
        '"></textarea>' +
        '<div style="height:14px"></div>' +
        '<button class="auth-btn" id="vfSend">' +
        T2('إرسال الطلب', 'Send request') + '</button>' +
        '<div style="height:12px"></div>';
    }
    sheetBody.innerHTML = h;
    sheetBody.scrollTop = 0;
    var send = $('#vfSend');
    if (send) {
      send.addEventListener('click', function () {
        var purpose = ($('#vfPurpose') || {}).value || '';
        var plan = ($('#vfPlan') || {}).value || '';
        if (purpose.trim().length < 10) {
          toast(T2('اكتب هدفك بوضوح', 'Describe your purpose'));
          return;
        }
        send.disabled = true;
        send.textContent = T2('جارٍ الإرسال…', 'Sending…');
        REV.verifyRequest({ purpose: purpose, usage_plan: plan },
          function (res) {
            send.disabled = false;
            send.textContent = T2('إرسال الطلب', 'Send request');
            if (res.ok) {
              verifyInfo = verifyInfo || {};
              verifyInfo.request = { status: 'pending' };
              Bridge.haptic(14);
              draw();
              toast(T2('وصل طلبك', 'Request sent'));
            } else {
              toast(res.error || T2('تعذّر الإرسال', 'Could not send'));
            }
          });
      });
    }
  };
  openSheet(draw);
  if (revReady()) {
    REV.verifyStatus(function (data) {
      if (data && data.ok) { verifyInfo = data; draw(); }
    });
  }
}

/* --------------------------- سجلّ الاستهلاك --------------------------- */

var OP_NAMES = {
  chat: ['محادثة', 'Chat'], image: ['توليد صورة', 'Image'],
  search: ['بحث في الويب', 'Web search'], tool: ['أدوات وكمبيوتر', 'Tools'],
  file: ['إنشاء ملف', 'File'], voice: ['صوت', 'Voice'],
  notebook: ['دفتر', 'Notebook'], widget: ['ويدجت', 'Widget'],
  signup: ['إنشاء الحساب', 'Signup'], bonus: ['مكافأة', 'Bonus'],
  gift: ['هدية من المالك', 'Gift'], other: ['أخرى', 'Other']
};

function usageSheet() {
  sheetTitle.textContent = T2('سجلّ الاستهلاك', 'Usage');
  sheet.classList.remove('has-back');
  var rows = null;
  var draw = function () {
    var u = (window.REV && REV.user()) || {};
    var c = u.credits || {};
    var left = (c.total_remaining === undefined) ? c.remaining : c.total_remaining;
    var h = '<div class="vf-hero"><h3>' + revNum(left) + '</h3><p>' +
      T2('كريديت متبقٍ من ' + revNum(c.limit) + ' هذه الدورة',
         'credits left of ' + revNum(c.limit)) + '</p></div>';
    if (!rows) {
      h += '<div class="sheet-note">' + T2('جارٍ التحميل…', 'Loading…') +
        '</div>';
    } else if (!rows.length) {
      h += '<div class="sheet-note">' +
        T2('لا توجد عمليات بعد', 'Nothing yet') + '</div>';
    } else {
      h += '<div class="set-card" style="padding:4px 12px">';
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var nm = OP_NAMES[r.op] || OP_NAMES.other;
        h += '<div class="vf-perk"><div class="tx"><b>' +
          esc(LANG === 'en' ? nm[1] : nm[0]) + '</b><span>' +
          esc(r.model || '') + ' · ' + esc(String(r.at || '').slice(0, 16)
            .replace('T', ' ')) + '</span></div>' +
          '<span class="ic" style="width:auto;font-variant-numeric:tabular-nums">' +
          (r.charged > 0 ? '−' + revNum(r.charged) : '+' +
            revNum(-r.charged)) + '</span></div>';
      }
      h += '</div>';
    }
    sheetBody.innerHTML = h;
  };
  openSheet(draw);
  if (revReady()) {
    REV.history(function (data) {
      rows = (data && data.items) || [];
      draw();
    });
  }
}

/* ---------------------------------------------------------------- التشغيل */

load();
LANG = (S.settings.lang === 'en') ? 'en' : 'ar';
applyLang();
renderChips();
syncTools();
applyFont();
applyTheme();
applyGlass();
$('#sbUserName').textContent = S.settings.userName;
$('#sbAvatar').textContent = (S.settings.userName || T('avatarLetter')).slice(0, 1);
updateModelLabel();
renderSidebar();
newChat(true);
loadMem();
setTimeout(resumeRun, 120);
/* قياس الضبابية بعد استقرار أول رسم: مرة واحدة ثم تُحفظ النتيجة */
setTimeout(probeBlur, 700);

/* الحساب والرصيد: شاشة الدخول تعلو كل شيء حتى تكتمل الجلسة */
if (window.ACCOUNT) {
  ACCOUNT.openUsage = usageSheet;
  ACCOUNT.boot(function () {
    var u = window.REV && REV.user();
    if (u && u.name) {
      S.settings.userName = u.name;
      $('#sbUserName').textContent = u.name;
      $('#sbAvatar').textContent = u.name.slice(0, 1);
      save();
      if (settingsOpen) renderSettings();
    }
  });
}

/* تحميل قوائم النماذج مسبقاً */
setTimeout(function () {
  var r1 = 'p' + (modelReqSeq++); modelReqs[r1] = 'anthropic'; Bridge.models('anthropic', r1);
  var r2 = 'p' + (modelReqSeq++); modelReqs[r2] = 'nvidia'; Bridge.models('nvidia', r2);
}, 400);

window.__seed = function (data) {
  S.chats = data.chats || S.chats;
  if (data.folders) S.folders = data.folders;
  if (data.mem) { MEM.on = data.mem.on !== false; MEM.items = data.mem.items || []; }
  if (data.settings) for (var k in data.settings) S.settings[k] = data.settings[k];
  save();
  LANG = (S.settings.lang === 'en') ? 'en' : 'ar';
  applyLang();
  renderChips();
  syncTools();
  $('#sbUserName').textContent = S.settings.userName;
  $('#sbAvatar').textContent = (S.settings.userName || T('avatarLetter')).slice(0, 1);
  applyFont();
  applyTheme();
  updateModelLabel();
  renderSidebar();
  if (data.open) openChat(data.open);
  if (data.tasks) taskState.list = data.tasks;
  if (data.apps) connState.apps = data.apps;
  if (data.sheet === 'conn') openSheet(connectorsSheet);
  else if (data.sheet === 'tasks') openSheet(tasksSheet);
  else if (data.sheet === 'taskNew') { openSheet(tasksSheet); pushSheet(taskEditor); }
  else if (data.sheet === 'voice') openVoice();
  else if (data.sheet === 'mem') openSheet(memSheet);
  else if (data.sheet === 'docs') openSheet(docsSheet);
  else if (data.sheet === 'settings') openSettings();
  if (data.folderOpen) { FVIEW = data.folderOpen; renderSidebar(); }
  if (data.sidebar) openDrawer();
};

/* وصل تحديث للواجهة من الخادم ونزل بالكامل؛ يُطبَّق عند الفتحة التالية
   حتى لا تتبدّل الصفحة تحت يد المستخدم أثناء استعماله لها. */
window.__otaReady = function (rev) {
  toast(T('otaReady'));
};

/* ============================================================================
   جسر الدفاتر (notebook.js)
   ============================================================================
   وحدة الدفاتر تعيش خارج هذا الملف ولا ترى ما بداخله، فنصدّر لها ما تحتاجه
   وحده: مساعدات العرض، وجسر النموذج، وقراءة نصّ المرفقات. بهذا تبقى الوحدة
   مستقلّة وتصل بتحديث هوائي بلا لمس الجانب الأصلي.
   ========================================================================== */

var attachHook = null;   /* مستقبل مؤقّت لنتيجة اختيار الملفات */

/* باب فحص الجودة. يُفتح فقط حين تعمل الواجهة من خادم المعاينة المحلي
   أثناء التطوير؛ داخل الحزمة الأصل هو appassets.androidplatform.net
   فلا يوجد هذا الكائن أصلاً، ولا سبيل لبلوغ داخليات الواجهة منه. */
if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
  window.__QA = {
    S: S,
    chat: currentChat,
    ensure: ensureChat,
    renderMessage: renderMessage,
    renderExtras: renderExtras,
    widgetHtml: widgetHtml,
    applyAct: applyAct,
    thread: function () { return thread; },
    steps: stepsHtml,
    tgroups: function () { return tgOpen; },
    live: function () { var c = currentChat(); return c ? c.messages : []; },
    silence: liveSilence,
    beat: liveBeat,
    stall: function () { return LIVE_STALL; },
    /* بثّ وهمي: رسالة ذكاء اصطناعي في وضع التدفّق بلا أي نداء شبكة، فيُعاد
       تشغيل خطّ زمني حقيقي مقيس داخل الواجهة كما جرى تماماً */
    mock: function (text) {
      var c = ensureChat();
      var um = { id: uid(), role: 'user', content: text || '', ts: Date.now() };
      c.messages.push(um);
      renderMessage(um);
      var am = { id: uid(), role: 'assistant', content: '', reasoning: '',
        ts: Date.now(), model: c.model };
      c.messages.push(am);
      var el = document.createElement('div');
      el.className = 'msg msg-ai';
      el.setAttribute('data-id', am.id);
      el.innerHTML = '<div class="think-slot"></div><div class="body">' +
        '<div class="pending"><span class="dot"></span>' + T('typing') +
        '</div></div><div class="actions"></div>';
      thread.appendChild(el);
      var sid = 'g' + uid();
      activeStream = { id: sid, chat: c.id, msg: am.id, el: el, m: am,
        started: false };
      composer.classList.add('busy');
      liveBeat();
      liveWatch();
      return sid;
    },
    md: md
  };
}

window.ZAPP = {
  esc: esc,
  md: md,
  toast: toast,
  icon: icon,
  T: T,
  lang: function () { return S.settings.lang || 'ar'; },
  isDark: isDark,
  model: function () { return S.settings.model; },
  haptic: function (ms) { try { Bridge.haptic(ms || 8); } catch (e) {} },
  nativeHas: nativeHas,
  Bridge: Bridge,
  dialog: showDialog,
  menu: showMenu,
  closeSheet: closeSheet,
  /* ورقة سفلية بعنوان: نغلّف openSheet لأنّها تتوقّع دالة عرض بلا وسائط */
  sheet: function (title, render) {
    openSheet(function () {
      $('#sheetTitle').textContent = title || '';
      render($('#sheetBody'));
    });
  },
  /* نصّ مرفق سبق أن استخرجه الجانب الأصلي (PDF، مستند، نصّ) */
  attText: function (id, cb) {
    if (!nativeHas('attText')) { cb(null); return; }
    NATIVE.attText(id, nreqId(cb));
  },
  /* يلتقط نتيجة اختيار الملفات مرّة واحدة بدل إضافتها إلى الدردشة */
  onAttach: function (cb) { attachHook = cb; }
};

/* عند التقاط ملفات بينما الدفاتر تنتظرها، تذهب إليها لا إلى حقل الدردشة */
(function () {
  var orig = window.__attach;
  window.__attach = function (json) {
    if (attachHook) {
      var cb = attachHook;
      attachHook = null;
      attBusy = 0;
      renderAtts();
      var arr = [];
      try { arr = JSON.parse(json) || []; } catch (e) { arr = []; }
      cb(arr);
      return;
    }
    orig(json);
  };
}());

if (window.ZNB) {
  ZNB.boot(window.ZAPP);
  $('#sbNotebooks').addEventListener('click', function () {
    closeDrawer();
    setTimeout(function () { ZNB.open(); }, 180);
  });
}

/* ============================================================
   بطاقة التسليم: تحويل رابط ملف من الإيجنت إلى بطاقة قابلة للتنزيل
   ============================================================
   كان الإيجنت يبني ملف APK على الآلة ثم يكتب مساره نصّاً، فيرى
   المستخدم سطراً لا يقود إلى شيء. وحتى حين صار يعطي رابطاً، كانت
   نقرة الرابط داخل WebView تذهب بلا أثر. هنا تُلتقط الروابط وتُعرض
   بطاقةً فيها اسم الملف وحجمه وشريط تقدّم حيّ، ثم زرّ تثبيت. */

var DL_RX = /(https?:\/\/[^\s"'<>\)]+?)(\/dl\?t=[A-Za-z0-9_\-\.=%]+|\.apk|\.aab|\.zip)(?=[\s"'<>\)]|$)/i;

/* أرقام شرقية لتتّسق مع بقية الواجهة العربية */
function arNum(n) {
  var d = '٠١٢٣٤٥٦٧٨٩';
  return String(n).replace(/[0-9]/g, function (c) { return d.charAt(+c); });
}

function dlHuman(n) {
  n = Number(n) || 0;
  if (n <= 0) return '';
  if (n < 1024) return n + ' بايت';
  if (n < 1048576) return (n / 1024).toFixed(0) + ' كيلوبايت';
  if (n < 1073741824) return (n / 1048576).toFixed(1) + ' ميغابايت';
  return (n / 1073741824).toFixed(2) + ' غيغابايت';
}

function dlGuessName(url, label) {
  var t = String(label || '').trim();
  if (/\.(apk|aab|zip|pdf|png|jpg|mp4|docx|xlsx)$/i.test(t) && t.length < 70) {
    return t.replace(/^[\s\u200f\u200e]+/, '');
  }
  var m = String(url || '').match(/\/([^\/\?]+\.(apk|aab|zip|pdf|png|jpg|mp4|docx|xlsx))(\?|$)/i);
  if (m) return m[1];
  return 'تطبيق.apk';
}

function dlIsApk(name) {
  return /\.(apk|aab)$/i.test(String(name || ''));
}

var dlSeq = 0;

function dlCardHtml(url, name, id) {
  var apk = dlIsApk(name);
  var sub = apk ? 'جاهز للتثبيت' : 'جاهز للتنزيل';
  return '<div class="dlcard' + (apk ? ' apk' : '') + '" data-dlid="' + esc(id) +
      '" data-dlurl="' + esc(url) + '" data-dlname="' + esc(name) + '">' +
    '<div class="dl-top">' +
      '<span class="dl-ico">' + (apk ? dlAndroidSvg() : icon('file')) + '</span>' +
      '<div class="dl-main">' +
        '<div class="dl-name" dir="auto">' + esc(name) + '</div>' +
        '<div class="dl-sub">' + esc(sub) + '</div>' +
      '</div>' +
      '<button class="dl-go" data-dla="get">' + esc(apk ? 'تثبيت' : 'تنزيل') + '</button>' +
    '</div>' +
    '<div class="dl-bar"><i style="width:0%"></i></div>' +
  '</div>';
}

/* رمز أندرويد مرسوم لا صورة: يبقى حادّاً على أي كثافة شاشة */
function dlAndroidSvg() {
  return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor"' +
    ' stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M6 10h12v7a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"></path>' +
    '<path d="M7.5 10a4.5 4.5 0 0 1 9 0"></path>' +
    '<path d="M9 7.2 7.8 5.4M15 7.2l1.2-1.8"></path>' +
    '<path d="M4 12v4M20 12v4M10 19v2M14 19v2"></path>' +
    '<circle cx="10" cy="8" r=".4" fill="currentColor"></circle>' +
    '<circle cx="14" cy="8" r=".4" fill="currentColor"></circle>' +
    '</svg>';
}

/* يحوّل روابط الملفات داخل رسالة معروضة إلى بطاقات */
function dlScan(el) {
  if (!el) return;
  try {
    var links = el.getElementsByTagName('a');
    var hits = [];
    var i;
    for (i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute('href') || '';
      if (DL_RX.test(href)) hits.push(a);
    }
    for (i = 0; i < hits.length; i++) {
      var node = hits[i];
      var url = node.getAttribute('href');
      var name = dlGuessName(url, node.textContent);
      var id = 'd' + (++dlSeq) + '_' + (Date.now() % 100000);
      var holder = document.createElement('div');
      holder.innerHTML = dlCardHtml(url, name, id);
      var card = holder.firstChild;
      var p = node.parentNode;
      if (!p) continue;
      /* الرابط وحده في فقرته؟ تُستبدل الفقرة كلها كي لا تبقى نقطة يتيمة */
      if (p.tagName === 'P' && p.textContent.trim() === node.textContent.trim()
          && p.parentNode) {
        p.parentNode.replaceChild(card, p);
      } else {
        p.replaceChild(card, node);
      }
      dlSyncCard(card);
    }
  } catch (e) {}
}

/* إن كان الملف منزَّلاً أصلاً، البطاقة تقول «فتح» لا «تنزيل» */
function dlSyncCard(card) {
  if (!card || !nativeHas('downloadedSize')) return;
  try {
    var name = card.getAttribute('data-dlname');
    var have = Number(NATIVE.downloadedSize(name)) || 0;
    if (have > 0) {
      var btn = $('.dl-go', card);
      var sub = $('.dl-sub', card);
      if (btn) btn.textContent = dlIsApk(name) ? 'تثبيت' : 'فتح';
      if (sub) sub.textContent = 'منزَّل · ' + dlHuman(have);
      card.setAttribute('data-dlhave', String(have));
    }
  } catch (e) {}
}

/* تقدّم التنزيل يصل من جافا */
window.__dl = function (id, phase, got, total, name) {
  try {
    var card = document.querySelector('[data-dlid="' + id + '"]');
    if (!card) {
      /* تنزيل بدأ من خارج بطاقة (نقرة رابط مباشرة): يكفي إشعار */
      if (phase === 'done') toast('تم تنزيل ' + (name || 'الملف'));
      if (phase === 'error') toast('تعذّر التنزيل');
      if (phase === 'perm') toast('فعّل إذن التثبيت ثم أعد المحاولة');
      return;
    }
    var bar = $('.dl-bar i', card);
    var sub = $('.dl-sub', card);
    var btn = $('.dl-go', card);
    if (phase === 'start') {
      card.classList.add('busy');
      if (btn) btn.textContent = '٠٪';
      if (sub) sub.textContent = 'يبدأ التنزيل…';
    } else if (phase === 'progress') {
      var pct = total > 0 ? Math.round(got * 100 / total) : 0;
      if (bar) bar.style.width = (total > 0 ? pct : 40) + '%';
      if (btn && total > 0) btn.textContent = arNum(pct) + '٪';
      if (sub) {
        sub.textContent = total > 0
          ? (pct + '٪ · ' + dlHuman(got) + ' من ' + dlHuman(total))
          : dlHuman(got);
      }
    } else if (phase === 'done') {
      card.classList.remove('busy');
      card.classList.add('ready');
      if (bar) bar.style.width = '100%';
      if (sub) sub.textContent = 'منزَّل · ' + dlHuman(got);
      if (btn) btn.textContent = dlIsApk(name) ? 'تثبيت' : 'فتح';
      card.setAttribute('data-dlhave', String(got));
      if (typeof Bridge !== 'undefined' && Bridge.haptic) Bridge.haptic(1);
    } else if (phase === 'error') {
      card.classList.remove('busy');
      if (sub) sub.textContent = 'تعذّر التنزيل — المس لإعادة المحاولة';
      if (btn) btn.textContent = 'إعادة';
    } else if (phase === 'perm') {
      card.classList.remove('busy');
      if (sub) sub.textContent = 'يحتاج إذن التثبيت من الإعدادات';
      if (btn) btn.textContent = 'تثبيت';
    }
  } catch (e) {}
};

/* نقرة البطاقة */
document.addEventListener('click', function (ev) {
  var btn = ev.target && ev.target.closest ? ev.target.closest('[data-dla="get"]') : null;
  if (!btn) return;
  var card = btn.closest('.dlcard');
  if (!card) return;
  ev.preventDefault();
  var url = card.getAttribute('data-dlurl');
  var name = card.getAttribute('data-dlname');
  var id = card.getAttribute('data-dlid');
  var have = Number(card.getAttribute('data-dlhave')) || 0;
  if (typeof Bridge !== 'undefined' && Bridge.haptic) Bridge.haptic(1);
  if (have > 0 && nativeHas('openDownload')) {
    NATIVE.openDownload(name);
    return;
  }
  if (nativeHas('download')) {
    NATIVE.download(url, name, id);
  } else {
    window.open(url, '_blank');
  }
}, false);

})();
