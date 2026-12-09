export type SupportedLanguage = "en" | "ar" | "ur" | "hi" | "id";

export interface LanguageOption {
  code: SupportedLanguage;
  label: string;
  nativeLabel: string;
  shortLabel: string;
  dir: "ltr" | "rtl";
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English", shortLabel: "EN", dir: "ltr" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية", shortLabel: "AR", dir: "rtl" },
  { code: "ur", label: "Urdu", nativeLabel: "اردو", shortLabel: "UR", dir: "rtl" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी", shortLabel: "HI", dir: "ltr" },
  { code: "id", label: "Indonesian", nativeLabel: "Bahasa Indonesia", shortLabel: "ID", dir: "ltr" },
];

export const RTL_LANGUAGES: ReadonlySet<SupportedLanguage> = new Set(["ar", "ur"]);

export function isRtlLanguage(lang: SupportedLanguage): boolean {
  return RTL_LANGUAGES.has(lang);
}

export function isSupportedLanguage(val: unknown): val is SupportedLanguage {
  return val === "en" || val === "ar" || val === "ur" || val === "hi" || val === "id";
}

export interface UIStrings {
  // Navigation
  navHome: string;
  navAbout: string;
  navTransport: string;
  navHotels: string;
  navZiyarat: string;
  navCityTours: string;
  navDesertSafari: string;
  navCarRental: string;
  navContact: string;
  navBlogs: string;
  signIn: string;
  signUp: string;
  searchPlaceholder: string;
  lightMode: string;
  darkMode: string;
  languageLabel: string;

  // Hero & Home Sections
  heroTag: string;
  heroTitle1: string;
  heroTitle2: string;
  heroDesc: string;
  heroExploreHotels: string;
  heroBookTransport: string;

  // Transport Section & Booking Widget
  fleetTag: string;
  fleetHeading: string;
  fleetSubtitle: string;
  pickupLocation: string;
  dropoffLocation: string;
  selectVehicle: string;
  travelDate: string;
  oneWay: string;
  roundTrip: string;
  bookNow: string;
  viewDetails: string;
  bookOnWhatsapp: string;
  startingFrom: string;
  perNight: string;

  // Hotels Showcase
  hotelsTag: string;
  hotelsHeading: string;
  hotelsSubtitle: string;
  viewAllHotels: string;

  // Service Pillars & Why Choose Us
  pillarsTag: string;
  pillarsHeading: string;
  whyTag: string;
  whyHeading: string;

  // Reviews
  reviewsTag: string;
  reviewsHeading: string;
  writeReview: string;
  submitReview: string;
  yourName: string;
  yourRating: string;
  yourComment: string;
  noReviewsYet: string;

  // Footer
  footerDivisionsHeading: string;
  footerBio: string;
  footerLicensed: string;
  footerQuickLinks: string;
  footerServices: string;
  footerContactHeading: string;
  footerRights: string;
  privacyPolicy: string;
  termsOfService: string;

  // Admin Portal Sidebar
  adminPortalBadge: string;
  adminDashboard: string;
  adminBookings: string;
  adminServicesGroup: string;
  adminContentGroup: string;
  adminLeadsGroup: string;
  adminAccountGroup: string;
  adminBlogs: string;
  adminReviews: string;
  adminClients: string;
  adminInquiries: string;
  adminSettings: string;
  adminLiveSite: string;
  adminLogout: string;

  // Our Services Section
  ourServicesHeading: string;
  ourServicesSubtitle: string;
  svcTransportTitle: string;
  svcTransportDesc: string;
  svcHotelsTitle: string;
  svcHotelsDesc: string;
  svcZiyaratTitle: string;
  svcZiyaratDesc: string;
  svcToursTitle: string;
  svcToursDesc: string;
  svcSafariTitle: string;
  svcSafariDesc: string;
  svcCarRentalTitle: string;
  svcCarRentalDesc: string;

  // Home CTA & About & Blogs
  ctaHeading: string;
  ctaDesc: string;
  ctaButton: string;
  aboutHeading: string;
  aboutSubtitle: string;
  aboutBodyTitle: string;
  aboutBodyP1: string;
  aboutBodyP2: string;
  aboutLearnMore: string;
  blogsTag: string;
  blogsHeading: string;
  blogsSubtitle: string;
  blogsViewAll: string;

  // Client Portal
  portalBookings: string;
  portalInvoices: string;
  portalTripDetails: string;
  portalInquiries: string;
  portalProfile: string;
  portalSupport: string;
  portalLogout: string;

  // Common UI & Filters
  filterByCity: string;
  filterByDistance: string;
  allCities: string;
  allDistances: string;
  resetFilters: string;
  checkIn: string;
  checkOut: string;
  searchLabel: string;
  loadingText: string;
  cancelText: string;
  saveText: string;
  closeText: string;
  contactForPrice: string;
  fullName: string;
  emailAddress: string;
  phoneNumber: string;
  notesLabel: string;
  submitBooking: string;
  bookingConfirmed: string;
}

export const UI_STRINGS: Record<SupportedLanguage, UIStrings> = {
  en: {
    navHome: "Home",
    navAbout: "About Us",
    navTransport: "Umrah Transport",
    navHotels: "Umrah Hotels",
    navZiyarat: "Umrah Ziyarat",
    navCityTours: "Travels & Tourism",
    navDesertSafari: "UAE Desert Safari",
    navCarRental: "Car Rental",
    navContact: "Contact",
    navBlogs: "Travel Guides",
    signIn: "Sign In",
    signUp: "Sign Up",
    searchPlaceholder: "Search hotels, transport, tours...",
    lightMode: "Light",
    darkMode: "Dark",
    languageLabel: "Language",

    heroTag: "VIP Pilgrimage & Executive Travel",
    heroTitle1: "Sacred Journeys,",
    heroTitle2: "Seamless Comfort",
    heroDesc: "Licensed private chauffeur transfers, verified Makkah & Madinah hotels, sacred Ziyarat tours, and luxury UAE experiences.",
    heroExploreHotels: "Explore Umrah Hotels",
    heroBookTransport: "Book Umrah Transport",

    fleetTag: "Executive Chauffeur Fleet",
    fleetHeading: "VIP Umrah Transport",
    fleetSubtitle: "Private door-to-door transfers across Jeddah Airport, Makkah, and Madinah with transparent fixed SAR rates.",
    pickupLocation: "Pickup Location",
    dropoffLocation: "Drop-off Location",
    selectVehicle: "Select Vehicle",
    travelDate: "Travel Date",
    oneWay: "One Way",
    roundTrip: "Round Trip",
    bookNow: "Book Now",
    viewDetails: "View Details",
    bookOnWhatsapp: "Book on WhatsApp",
    startingFrom: "Starting from",
    perNight: "Per Room / Night",

    hotelsTag: "Handpicked Haram Stays",
    hotelsHeading: "Umrah Hotels in Makkah & Madinah",
    hotelsSubtitle: "Verified seasonal & date-based room tariffs within walking distance or free 24/7 shuttle to the Haram.",
    viewAllHotels: "View All Hotels",

    pillarsTag: "Our Core Services",
    pillarsHeading: "Complete Pilgrimage & UAE Travel Solutions",
    whyTag: "Why Nexora Journeys",
    whyHeading: "Trusted by Pilgrims Worldwide",

    reviewsTag: "Verified Pilgrim Feedback",
    reviewsHeading: "Trusted Reviews from Our Guests",
    writeReview: "Write a Review",
    submitReview: "Submit Review",
    yourName: "Your Name",
    yourRating: "Rating",
    yourComment: "Your Experience",
    noReviewsYet: "No reviews yet. Be the first to share your experience!",

    footerDivisionsHeading: "Our Official Divisions & Group Network",
    footerBio: "Nexora Journeys is a licensed Umrah ground operator and executive travel concierge providing private chauffeur transfers, verified seasonal hotel tariffs, and guided holy excursions across Saudi Arabia and the UAE.",
    footerLicensed: "Licensed Pilgrimage Ground Operator",
    footerQuickLinks: "Quick Links",
    footerServices: "Our Services",
    footerContactHeading: "24/7 Concierge Desk",
    footerRights: "All rights reserved.",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms & Conditions",

    adminPortalBadge: "Official Admin Portal",
    adminDashboard: "Dashboard",
    adminBookings: "Bookings",
    adminServicesGroup: "SERVICES MANAGEMENT",
    adminContentGroup: "CONTENT MANAGEMENT",
    adminLeadsGroup: "LEADS & INQUIRIES",
    adminAccountGroup: "ACCOUNT & SECURITY",
    adminBlogs: "Blog Articles",
    adminReviews: "Customer Reviews",
    adminClients: "Registered Clients",
    adminInquiries: "Contact Inquiries",
    adminSettings: "Admin Settings",
    adminLiveSite: "Live Site",
    adminLogout: "Logout",

    ourServicesHeading: "OUR SERVICES",
    ourServicesSubtitle: "Executive Umrah & UAE Travel Divisions",
    svcTransportTitle: "NEXORA UMRAH TRANSPORT",
    svcTransportDesc: "Private VIP airport transfers, intercity express shuttles, and luxury chauffeur services across Jeddah, Makkah, and Madinah.",
    svcHotelsTitle: "NEXORA UMRAH HOTELS",
    svcHotelsDesc: "Verified seasonal hotel accommodations in Makkah & Madinah with official transparent tariffs.",
    svcZiyaratTitle: "NEXORA UMRAH ZIYARAT",
    svcZiyaratDesc: "Sacred historical excursions to Cave Hira, Mount Uhud, Masjid Quba with private multilingual chauffeurs.",
    svcToursTitle: "NEXORA TRAVEL & TOURISM",
    svcToursDesc: "Guided private sightseeing excursions across Dubai Marina, Burj Khalifa, and Abu Dhabi Grand Mosque.",
    svcSafariTitle: "NEXORA DESERT SAFARI",
    svcSafariDesc: "Luxury evening dune bashing, sunset camel rides, and royal Arabian BBQ camp dinners.",
    svcCarRentalTitle: "NEXORA CAR RENTAL",
    svcCarRentalDesc: "Executive self-drive and chauffeur-driven sedans, SUVs, and luxury vans delivered across Dubai & UAE.",

    ctaHeading: "Book Your Umrah Transport & Tour Services",
    ctaDesc: "Get in touch with us today for private airport transfers, hotel bookings, and holy Ziyarat tours across Makkah, Madinah & UAE.",
    ctaButton: "Contact Us Today",
    aboutHeading: "ABOUT US",
    aboutSubtitle: "Nexora Journeys Premier Umrah Ground Services & Executive Tourism",
    aboutBodyTitle: "Dedicated to Comfort, Reliability & Excellence",
    aboutBodyP1: "Nexora Journeys is a licensed Umrah ground operator and luxury tourism concierge dedicated to serving pilgrims and executive travelers across Saudi Arabia and the UAE.",
    aboutBodyP2: "With transparent fixed SAR rates, 24/7 dispatch support, and modern chauffeur-driven fleets, we ensure every journey from Jeddah Airport to the Haram and beyond is peaceful and punctual.",
    aboutLearnMore: "Learn More About Us",
    blogsTag: "Travel insights",
    blogsHeading: "Guides for your journey",
    blogsSubtitle: "Helpful Umrah, Saudi Arabia and UAE travel advice from the Nexora Journeys team.",
    blogsViewAll: "View all travel guides",

    portalBookings: "My Bookings",
    portalInvoices: "My Invoices",
    portalTripDetails: "Trip Details",
    portalInquiries: "My Inquiries",
    portalProfile: "My Profile",
    portalSupport: "Support",
    portalLogout: "Logout",

    filterByCity: "City",
    filterByDistance: "Distance to Haram",
    allCities: "All Cities",
    allDistances: "All Distances",
    resetFilters: "Reset Filters",
    checkIn: "Check-in",
    checkOut: "Check-out",
    searchLabel: "Search",
    loadingText: "Loading...",
    cancelText: "Cancel",
    saveText: "Save",
    closeText: "Close",
    contactForPrice: "Contact for Pricing",
    fullName: "Full Name",
    emailAddress: "Email Address",
    phoneNumber: "Phone / WhatsApp",
    notesLabel: "Special Requests / Notes",
    submitBooking: "Confirm Booking Request",
    bookingConfirmed: "Your booking request has been received!",
  },
  ar: {
    navHome: "الرئيسية",
    navAbout: "من نحن",
    navTransport: "نقل المعتمرين",
    navHotels: "فنادق العمرة",
    navZiyarat: "مزارات العمرة",
    navCityTours: "السياحة والسفر",
    navDesertSafari: "سفاري الإمارات",
    navCarRental: "تأجير السيارات",
    navContact: "تواصل معنا",
    navBlogs: "أدلة السفر",
    signIn: "تسجيل الدخول",
    signUp: "إنشاء حساب",
    searchPlaceholder: "ابحث عن الفنادق، النقل، الجولات...",
    lightMode: "نهاري",
    darkMode: "داكن",
    languageLabel: "اللغة",

    heroTag: "خدمات العمرة والسفر التنفيذي",
    heroTitle1: "رحلات مقدسة،",
    heroTitle2: "راحة لا مثيل لها",
    heroDesc: "نقل خاص مع سائق، فنادق موثوقة في مكة والمدينة، جولات مزارات مباركة، وتجارب سياحية فاخرة في الإمارات.",
    heroExploreHotels: "استكشف فنادق العمرة",
    heroBookTransport: "احجز نقل العمرة",

    fleetTag: "أسطول النقل التنفيذي",
    fleetHeading: "نقل المعتمرين VIP",
    fleetSubtitle: "توصيل خاص من الباب إلى الباب بين مطار جدة ومكة والمدينة بأسعار ثابتة وواضحة بالريال السعودي.",
    pickupLocation: "موقع الاستلام",
    dropoffLocation: "موقع التوصيل",
    selectVehicle: "اختر المركبة",
    travelDate: "تاريخ السفر",
    oneWay: "ذهاب فقط",
    roundTrip: "ذهاب وعودة",
    bookNow: "احجز الآن",
    viewDetails: "عرض التفاصيل",
    bookOnWhatsapp: "احجز عبر واتساب",
    startingFrom: "يبدأ من",
    perNight: "لكل غرفة / ليلة",

    hotelsTag: "إقامات مختارة قرب الحرم",
    hotelsHeading: "فنادق العمرة في مكة والمدينة",
    hotelsSubtitle: "أسعار موسمية محدثة على مسافة مشي أو مع خدمة توصيل مجانية للحرم على مدار الساعة.",
    viewAllHotels: "عرض جميع الفنادق",

    pillarsTag: "خدماتنا الأساسية",
    pillarsHeading: "حلول متكاملة للعمرة والسياحة في الإمارات",
    whyTag: "لماذا نيكسورا جورنيز",
    whyHeading: "موثوق من المعتمرين حول العالم",

    reviewsTag: "آراء ضيوفنا الكرام",
    reviewsHeading: "تقييمات موثوقة من المعتمرين",
    writeReview: "أضف تقييمك",
    submitReview: "إرسال التقييم",
    yourName: "الاسم الكامل",
    yourRating: "التقييم",
    yourComment: "تجربتك معنا",
    noReviewsYet: "لا توجد تقييمات بعد. كن أول من يشارك تجربته!",

    footerDivisionsHeading: "أقسامنا الرسمية وشبكة المجموعة",
    footerBio: "نيكسورا جورنيز مشغل أرضي مرخص لخدمات العمرة والسفر الفاخر، يقدم خدمات النقل الخاص، حجوزات فنادق مكة والمدينة، وجولات المزارات والسياحة في السعودية والإمارات.",
    footerLicensed: "مشغل عمرة أرضي مرخص",
    footerQuickLinks: "روابط سريعة",
    footerServices: "خدماتنا",
    footerContactHeading: "خدمة العملاء 24/7",
    footerRights: "جميع الحقوق محفوظة.",
    privacyPolicy: "سياسة الخصوصية",
    termsOfService: "الشروط والأحكام",

    adminPortalBadge: "لوحة التحكم الرسمية",
    adminDashboard: "لوحة القيادة",
    adminBookings: "الحجوزات",
    adminServicesGroup: "إدارة الخدمات",
    adminContentGroup: "إدارة المحتوى",
    adminLeadsGroup: "العملاء والاستفسارات",
    adminAccountGroup: "الحساب والأمان",
    adminBlogs: "المقالات والمدونة",
    adminReviews: "تقييمات العملاء",
    adminClients: "العملاء المسجلون",
    adminInquiries: "استفسارات التواصل",
    adminSettings: "إعدادات المسؤول",
    adminLiveSite: "الموقع المباشر",
    adminLogout: "تسجيل الخروج",

    ourServicesHeading: "خدماتنا",
    ourServicesSubtitle: "أقسام العمرة والسياحة التنفيذية في الإمارات",
    svcTransportTitle: "نيكسورا لنقل المعتمرين",
    svcTransportDesc: "توصيل خاص من المطار، تنقلات سريعة بين المدن، وخدمات سائق فاخر في جدة ومكة والمدينة.",
    svcHotelsTitle: "نيكسورا لفنادق العمرة",
    svcHotelsDesc: "إقامات فندقية موسمية موثوقة في مكة والمدينة بأسعار رسمية وشفافة.",
    svcZiyaratTitle: "نيكسورا لمزارات العمرة",
    svcZiyaratDesc: "جولات تاريخية مباركة إلى غار حراء وجبل أحد ومسجد قباء مع سائقين متعددي اللغات.",
    svcToursTitle: "نيكسورا للسياحة والسفر",
    svcToursDesc: "جولات سياحية خاصة في دبي مارينا وبرج خليفة وجامع الشيخ زايد في أبوظبي.",
    svcSafariTitle: "نيكسورا لسفاري الصحراء",
    svcSafariDesc: "مغامرات الكثبان الرملية المسائية، ركوب الجمال عند الغروب، وعشاء عربي فاخر.",
    svcCarRentalTitle: "نيكسورا لتأجير السيارات",
    svcCarRentalDesc: "سيارات سيدان ودفع رباعي وفانات فاخرة مع سائق أو بدون سائق في دبي والإمارات.",

    ctaHeading: "احجز خدمات نقل العمرة والجولات السياحية",
    ctaDesc: "تواصل معنا اليوم لحجز توصيل المطار الخاص، الفنادق، وجولات المزارات في مكة والمدينة والإمارات.",
    ctaButton: "تواصل معنا اليوم",
    aboutHeading: "من نحن",
    aboutSubtitle: "نيكسورا جورنيز لخدمات العمرة الأرضية والسياحة الفاخرة",
    aboutBodyTitle: "ملتزمون بالراحة والموثوقية والتميز",
    aboutBodyP1: "نيكسورا جورنيز مشغل أرضي مرخص لخدمات العمرة والسياحة الفاخرة لخدمة المعتمرين والمسافرين في السعودية والإمارات.",
    aboutBodyP2: "بأسعار ثابتة وشفافة بالريال السعودي ودعم على مدار الساعة وأسطول حديث، نضمن لك رحلة هادئة ومنضبطة من المطار إلى الحرم.",
    aboutLearnMore: "اعرف المزيد عنا",
    blogsTag: "نصائح السفر",
    blogsHeading: "أدلة إرشادية لرحلتك",
    blogsSubtitle: "نصائح وإرشادات مفيدة للعمرة والسفر في السعودية والإمارات من فريق نيكسورا جورنيز.",
    blogsViewAll: "عرض جميع أدلة السفر",

    portalBookings: "حجوزاتي",
    portalInvoices: "فواتيري",
    portalTripDetails: "تفاصيل الرحلة",
    portalInquiries: "استفساراتي",
    portalProfile: "ملفي الشخصي",
    portalSupport: "الدعم الفني",
    portalLogout: "تسجيل الخروج",

    filterByCity: "المدينة",
    filterByDistance: "المسافة عن الحرم",
    allCities: "جميع المدن",
    allDistances: "جميع المسافات",
    resetFilters: "إعادة ضبط الفلاتر",
    checkIn: "تاريخ الوصول",
    checkOut: "تاريخ المغادرة",
    searchLabel: "بحث",
    loadingText: "جاري التحميل...",
    cancelText: "إلغاء",
    saveText: "حفظ",
    closeText: "إغلاق",
    contactForPrice: "تواصل للسعر",
    fullName: "الاسم الكامل",
    emailAddress: "البريد الإلكتروني",
    phoneNumber: "رقم الهاتف / واتساب",
    notesLabel: "ملاحظات أو طلبات خاصة",
    submitBooking: "تأكيد طلب الحجز",
    bookingConfirmed: "تم استلام طلب الحجز الخاص بك بنجاح!",
  },
  ur: {
    navHome: "ہوم",
    navAbout: "ہمارے بارے میں",
    navTransport: "عمرہ ٹرانسپورٹ",
    navHotels: "عمرہ ہوٹلز",
    navZiyarat: "عمرہ زیارات",
    navCityTours: "ٹورز اور سیاحت",
    navDesertSafari: "یو اے ای ڈیزرٹ سفاری",
    navCarRental: "کار رینٹل",
    navContact: "رابطہ کریں",
    navBlogs: "ٹریول گائیڈز",
    signIn: "سائن ان",
    signUp: "سائن اپ",
    searchPlaceholder: "ہوٹلز، ٹرانسپورٹ، ٹورز تلاش کریں...",
    lightMode: "لائٹ",
    darkMode: "ڈارک",
    languageLabel: "زبان",

    heroTag: "وی آئی پی عمرہ اور ایگزیکٹو ٹریول",
    heroTitle1: "مقدس سفر،",
    heroTitle2: "مکمل آرام و سکون",
    heroDesc: "جدہ ایئرپورٹ، مکہ اور مدینہ کے لیے پرائیویٹ ڈرائیور ٹرانسفر، تصدیق شدہ ہوٹلز، زیارات اور یو اے ای ٹورز۔",
    heroExploreHotels: "عمرہ ہوٹلز دیکھیں",
    heroBookTransport: "عمرہ ٹرانسپورٹ بک کریں",

    fleetTag: "ایگزیکٹو گاڑیوں کا فلیٹ",
    fleetHeading: "وی آئی پی عمرہ ٹرانسپورٹ",
    fleetSubtitle: "جدہ ایئرپورٹ، مکہ اور مدینہ کے درمیان مقررہ ریال ریٹس کے ساتھ پرائیویٹ ڈور ٹو ڈور سروس۔",
    pickupLocation: "پک اپ لوکیشن",
    dropoffLocation: "ڈراپ آف لوکیشن",
    selectVehicle: "گاڑی منتخب کریں",
    travelDate: "سفر کی تاریخ",
    oneWay: "یک طرفہ",
    roundTrip: "دو طرفہ",
    bookNow: "ابھی بک کریں",
    viewDetails: "تفصیلات دیکھیں",
    bookOnWhatsapp: "واٹس ایپ پر بک کریں",
    startingFrom: "ابتدائی کرایہ",
    perNight: "فی کمرہ / رات",

    hotelsTag: "حرم کے قریب بہترین ہوٹلز",
    hotelsHeading: "مکہ اور مدینہ کے عمرہ ہوٹلز",
    hotelsSubtitle: "حرم سے پیدل فاصلے یا 24/7 مفت شٹل سروس کے ساتھ تصدیق شدہ سیزنل ریٹس۔",
    viewAllHotels: "تمام ہوٹلز دیکھیں",

    pillarsTag: "ہماری بنیادی خدمات",
    pillarsHeading: "مکمل عمرہ اور یو اے ای ٹریول سہولیات",
    whyTag: "نیکسوراً جرنیز کیوں؟",
    whyHeading: "دنیا بھر کے زائرین کا اعتماد",

    reviewsTag: "زائرین کے تاثرات",
    reviewsHeading: "ہمارے مہمانوں کے مستند ریویوز",
    writeReview: "ریویو لکھیں",
    submitReview: "ریویو جمع کریں",
    yourName: "آپ کا نام",
    yourRating: "درجہ بندی",
    yourComment: "آپ کا تجربہ",
    noReviewsYet: "ابھی کوئی ریویو نہیں۔ اپنا تجربہ سب سے پہلے شیئر کریں!",

    footerDivisionsHeading: "ہمارے آفیشل ڈویژنز اور گروپ نیٹ ورک",
    footerBio: "نیکسوراً جرنیز ایک لائسنس یافتہ عمرہ گراؤنڈ آپریٹر ہے جو سعودی عرب اور یو اے ای میں پرائیویٹ ٹرانسفر، مکہ و مدینہ ہوٹل بکنگ اور زیارات کی خدمات فراہم کرتا ہے۔",
    footerLicensed: "لائسنس یافتہ عمرہ گراؤنڈ آپریٹر",
    footerQuickLinks: "اہم لنکس",
    footerServices: "ہماری خدمات",
    footerContactHeading: "24/7 کنسیئرج ڈیسک",
    footerRights: "جملہ حقوق محفوظ ہیں۔",
    privacyPolicy: "پرائیویسی پالیسی",
    termsOfService: "شرائط و ضوابط",

    adminPortalBadge: "آفیشل ایڈمن پورٹل",
    adminDashboard: "ڈیش بورڈ",
    adminBookings: "بکنگز",
    adminServicesGroup: "سروسز مینجمنٹ",
    adminContentGroup: "کنٹینٹ مینجمنٹ",
    adminLeadsGroup: "کلائنٹس اور انکوائریز",
    adminAccountGroup: "اکاؤنٹ اور سیکیورٹی",
    adminBlogs: "بلاگ مضامین",
    adminReviews: "کسٹمر ریویوز",
    adminClients: "رجسٹرڈ کلائنٹس",
    adminInquiries: "رابطہ انکوائریز",
    adminSettings: "ایڈمن سیٹنگز",
    adminLiveSite: "لائیو ویب سائٹ",
    adminLogout: "لاگ آؤٹ",

    ourServicesHeading: "ہماری خدمات",
    ourServicesSubtitle: "ایگزیکٹو عمرہ اور یو اے ای ٹریول ڈویژنز",
    svcTransportTitle: "نیکسوراً عمرہ ٹرانسپورٹ",
    svcTransportDesc: "جدہ، مکہ اور مدینہ میں پرائیویٹ وی آئی پی ایئرپورٹ ٹرانسفر اور لگژری ڈرائیور سروسز۔",
    svcHotelsTitle: "نیکسوراً عمرہ ہوٹلز",
    svcHotelsDesc: "مکہ اور مدینہ میں شفاف اور تصدیق شدہ سیزنل ریٹس کے ساتھ بہترین ہوٹلز۔",
    svcZiyaratTitle: "نیکسوراً عمرہ زیارات",
    svcZiyaratDesc: "غارِ حرا، جبلِ احد اور مسجدِ قباء کے مقدس تاریخی مقامات کی پرائیویٹ زیارات۔",
    svcToursTitle: "نیکسوراً ٹریول اینڈ ٹورزم",
    svcToursDesc: "دبئی مرینا، برج خلیفہ اور ابوظہبی گرینڈ مسجد کے گائیڈڈ پرائیویٹ ٹورز۔",
    svcSafariTitle: "نیکسوراً ڈیزرٹ سفاری",
    svcSafariDesc: "لگژری ڈیون بیشنگ، غروبِ آفتاب کیمل رائیڈ اور شاہی عربی بی بی کیو ڈنر۔",
    svcCarRentalTitle: "نیکسوراً کار رینٹل",
    svcCarRentalDesc: "دبئی اور یو اے ای بھر میں ڈرائیور کے ساتھ یا سیلف ڈرائیو لگژری گاڑیاں۔",

    ctaHeading: "اپنی عمرہ ٹرانسپورٹ اور ٹور سروسز بک کریں",
    ctaDesc: "مکہ، مدینہ اور یو اے ای میں پرائیویٹ ایئرپورٹ ٹرانسفر، ہوٹل بکنگ اور زیارات کے لیے آج ہی رابطہ کریں۔",
    ctaButton: "آج ہی رابطہ کریں",
    aboutHeading: "ہمارے بارے میں",
    aboutSubtitle: "نیکسوراً جرنیز پریمیم عمرہ گراؤنڈ سروسز اور ایگزیکٹو ٹورزم",
    aboutBodyTitle: "آرام، اعتماد اور معیار کے لیے وقف",
    aboutBodyP1: "نیکسوراً جرنیز ایک لائسنس یافتہ عمرہ گراؤنڈ آپریٹر ہے جو سعودی عرب اور یو اے ای میں زائرین اور مسافروں کی خدمت کے لیے کوشاں ہے۔",
    aboutBodyP2: "مقررہ شفاف ریال ریٹس، 24/7 ڈسپیچ سپورٹ اور جدید گاڑیوں کے ساتھ ہم ایئرپورٹ سے حرم تک آپ کے سفر کو پرسکون بناتے ہیں۔",
    aboutLearnMore: "ہمارے بارے میں مزید جانیں",
    blogsTag: "سفری معلومات",
    blogsHeading: "آپ کے سفر کے لیے رہنما مضامین",
    blogsSubtitle: "نیکسوراً جرنیز ٹیم کی جانب سے عمرہ، سعودی عرب اور یو اے ای کے مفید سفری مشورے۔",
    blogsViewAll: "تمام ٹریول گائیڈز دیکھیں",

    portalBookings: "میری بکنگز",
    portalInvoices: "میرے انوائسز",
    portalTripDetails: "سفر کی تفصیلات",
    portalInquiries: "میری انکوائریز",
    portalProfile: "میرا پروفائل",
    portalSupport: "سپورٹ",
    portalLogout: "لاگ آؤٹ",

    filterByCity: "شہر",
    filterByDistance: "حرم سے فاصلہ",
    allCities: "تمام شہر",
    allDistances: "تمام فاصلے",
    resetFilters: "فلٹرز ری سیٹ کریں",
    checkIn: "چیک ان",
    checkOut: "چیک آؤٹ",
    searchLabel: "تلاش کریں",
    loadingText: "لوڈ ہو رہا ہے...",
    cancelText: "منسوخ کریں",
    saveText: "محفوظ کریں",
    closeText: "بند کریں",
    contactForPrice: "قیمت کے لیے رابطہ کریں",
    fullName: "پورا نام",
    emailAddress: "ای میل ایڈریس",
    phoneNumber: "فون / واٹس ایپ",
    notesLabel: "خصوصی درخواست / نوٹس",
    submitBooking: "بکنگ کی درخواست جمع کریں",
    bookingConfirmed: "آپ کی بکنگ کی درخواست موصول ہو گئی ہے!",
  },
  hi: {
    navHome: "होम",
    navAbout: "हमारे बारे में",
    navTransport: "उमराह ट्रांसपोर्ट",
    navHotels: "उमराह होटल्स",
    navZiyarat: "उमराह ज़ियारत",
    navCityTours: "टूर्स और पर्यटन",
    navDesertSafari: "यूएई डेजर्ट सफारी",
    navCarRental: "कार रेंटल",
    navContact: "संपर्क करें",
    navBlogs: "ट्रैवल गाइड्स",
    signIn: "साइन इन",
    signUp: "साइन अप",
    searchPlaceholder: "होटल, ट्रांसपोर्ट, टूर खोजें...",
    lightMode: "लाइट",
    darkMode: "डार्क",
    languageLabel: "भाषा",

    heroTag: "वीआईपी तीर्थयात्रा और एग्जीक्यूटिव ट्रैवल",
    heroTitle1: "पवित्र यात्रा,",
    heroTitle2: "अतुलनीय आराम",
    heroDesc: "जेद्दा एयरपोर्ट, मक्का और मदीना के लिए प्राइवेट ड्राइवर ट्रांसफर, सत्यापित होटल, ज़ियारत टूर और लग्ज़री यूएई अनुभव।",
    heroExploreHotels: "उमराह होटल देखें",
    heroBookTransport: "उमराह ट्रांसपोर्ट बुक करें",

    fleetTag: "एग्जीक्यूटिव शॉफर फ्लीट",
    fleetHeading: "वीआईपी उमराह ट्रांसपोर्ट",
    fleetSubtitle: "जेद्दा एयरपोर्ट, मक्का और मदीना के बीच तय SAR दरों के साथ प्राइवेट डोर-टू-डोर सेवा।",
    pickupLocation: "पिकअप स्थान",
    dropoffLocation: "ड्रॉप-ऑफ स्थान",
    selectVehicle: "वाहन चुनें",
    travelDate: "यात्रा तिथि",
    oneWay: "एक तरफ़ा",
    roundTrip: "आना-जाना",
    bookNow: "अभी बुक करें",
    viewDetails: "विवरण देखें",
    bookOnWhatsapp: "व्हाट्सएप पर बुक करें",
    startingFrom: "शुरुआती कीमत",
    perNight: "प्रति कमरा / रात",

    hotelsTag: "हरम के पास चुनिंदा होटल",
    hotelsHeading: "मक्का और मदीना में उमराह होटल",
    hotelsSubtitle: "पैदल दूरी या 24/7 मुफ्त शटल सेवा के साथ सत्यापित सीज़नल होटल दरें।",
    viewAllHotels: "सभी होटल देखें",

    pillarsTag: "हमारी प्रमुख सेवाएँ",
    pillarsHeading: "संपूर्ण उमराह और यूएई यात्रा समाधान",
    whyTag: "नेक्सोरा जर्नीज़ क्यों",
    whyHeading: "दुनिया भर के यात्रियों का भरोसा",

    reviewsTag: "सत्यापित यात्री समीक्षाएँ",
    reviewsHeading: "हमारे मेहमानों के विश्वसनीय रिव्यू",
    writeReview: "रिव्यू लिखें",
    submitReview: "रिव्यू सबमिट करें",
    yourName: "आपका नाम",
    yourRating: "रेटिंग",
    yourComment: "आपका अनुभव",
    noReviewsYet: "अभी तक कोई रिव्यू नहीं है। सबसे पहले अपना अनुभव साझा करें!",

    footerDivisionsHeading: "हमारे आधिकारिक विभाग और ग्रुप नेटवर्क",
    footerBio: "नेक्सोरा जर्नीज़ एक लाइसेंस प्राप्त उमराह ग्राउंड ऑपरेटर है जो सऊदी अरब और यूएई में प्राइवेट ट्रांसफर, मक्का और मदीना होटल बुकिंग और ज़ियारत टूर प्रदान करता है।",
    footerLicensed: "लाइसेंस प्राप्त तीर्थयात्रा ग्राउंड ऑपरेटर",
    footerQuickLinks: "त्वरित लिंक",
    footerServices: "हमारी सेवाएँ",
    footerContactHeading: "24/7 सहायता डेस्क",
    footerRights: "सर्वाधिकार सुरक्षित।",
    privacyPolicy: "गोपनीयता नीति",
    termsOfService: "नियम और शर्तें",

    adminPortalBadge: "आधिकारिक एडमिन पोर्टल",
    adminDashboard: "डैशबोर्ड",
    adminBookings: "बुकिंग्स",
    adminServicesGroup: "सेवा प्रबंधन",
    adminContentGroup: "सामग्री प्रबंधन",
    adminLeadsGroup: "ग्राहक और पूछताछ",
    adminAccountGroup: "खाता और सुरक्षा",
    adminBlogs: "ब्लॉग लेख",
    adminReviews: "ग्राहक रिव्यू",
    adminClients: "पंजीकृत ग्राहक",
    adminInquiries: "संपर्क पूछताछ",
    adminSettings: "एडमिन सेटिंग्स",
    adminLiveSite: "लाइव साइट",
    adminLogout: "लॉग आउट",

    ourServicesHeading: "हमारी सेवाएँ",
    ourServicesSubtitle: "एग्जीक्यूटिव उमराह और यूएई ट्रैवल डिवीज़न",
    svcTransportTitle: "नेक्सोरा उमराह ट्रांसपोर्ट",
    svcTransportDesc: "जेद्दा, मक्का और मदीना में प्राइवेट वीआईपी एयरपोर्ट ट्रांसफर और लग्ज़री शॉफर सेवाएँ।",
    svcHotelsTitle: "नेक्सोरा उमराह होटल्स",
    svcHotelsDesc: "मक्का और मदीना में आधिकारिक पारदर्शी दरों के साथ सत्यापित होटल आवास।",
    svcZiyaratTitle: "नेक्सोरा उमराह ज़ियारत",
    svcZiyaratDesc: "ग़ार-ए-हिरा, उहुद पर्वत और मस्जिद-ए-क़ुबा के लिए बहुभाषी ड्राइवर के साथ पवित्र यात्रा।",
    svcToursTitle: "नेक्सोरा ट्रैवल एंड टूरिज़्म",
    svcToursDesc: "दुबई मरीना, बुर्ज खलीफा और अबू धाबी ग्रैंड मस्जिद के गाइडेड प्राइवेट टूर।",
    svcSafariTitle: "नेक्सोरा डेजर्ट सफारी",
    svcSafariDesc: "लग्ज़री शाम की ड्यून बैशिंग, सनसेट ऊँट की सवारी और शाही अरबी डिनर।",
    svcCarRentalTitle: "नेक्सोरा कार रेंटल",
    svcCarRentalDesc: "दुबई और यूएई में सेल्फ-ड्राइव या शॉफर के साथ सेडान, एसयूवी और लग्ज़री वैन।",

    ctaHeading: "अपनी उमराह ट्रांसपोर्ट और टूर सेवाएँ बुक करें",
    ctaDesc: "मक्का, मदीना और यूएई में प्राइवेट एयरपोर्ट ट्रांसफर, होटल बुकिंग और ज़ियारत टूर के लिए आज ही संपर्क करें।",
    ctaButton: "आज ही संपर्क करें",
    aboutHeading: "हमारे बारे में",
    aboutSubtitle: "नेक्सोरा जर्नीज़ प्रीमियम उमराह ग्राउंड सर्विसेज और एग्जीक्यूटिव टूरिज़्म",
    aboutBodyTitle: "आराम, विश्वसनीयता और उत्कृष्टता के लिए समर्पित",
    aboutBodyP1: "नेक्सोरा जर्नीज़ एक लाइसेंस प्राप्त उमराह ग्राउंड ऑपरेटर है जो सऊदी अरब और यूएई में यात्रियों की सेवा के लिए समर्पित है।",
    aboutBodyP2: "निश्चित पारदर्शी SAR दरों, 24/7 सहायता और आधुनिक वाहनों के साथ हम एयरपोर्ट से हरम तक आपकी यात्रा को सुखद बनाते हैं।",
    aboutLearnMore: "हमारे बारे में अधिक जानें",
    blogsTag: "यात्रा जानकारी",
    blogsHeading: "आपकी यात्रा के लिए गाइड्स",
    blogsSubtitle: "नेक्सोरा जर्नीज़ टीम की ओर से उमराह, सऊदी अरब और यूएई यात्रा के उपयोगी सुझाव।",
    blogsViewAll: "सभी ट्रैवल गाइड्स देखें",

    portalBookings: "मेरी बुकिंग्स",
    portalInvoices: "मेरे चालान",
    portalTripDetails: "यात्रा विवरण",
    portalInquiries: "मेरी पूछताछ",
    portalProfile: "मेरी प्रोफ़ाइल",
    portalSupport: "सहायता",
    portalLogout: "लॉग आउट",

    filterByCity: "शहर",
    filterByDistance: "हरम से दूरी",
    allCities: "सभी शहर",
    allDistances: "सभी दूरियाँ",
    resetFilters: "फ़िल्टर रीसेट करें",
    checkIn: "चेक-इन",
    checkOut: "चेक-आउट",
    searchLabel: "खोजें",
    loadingText: "लोड हो रहा है...",
    cancelText: "रद्द करें",
    saveText: "सहेजें",
    closeText: "बंद करें",
    contactForPrice: "मूल्य के लिए संपर्क करें",
    fullName: "पूरा नाम",
    emailAddress: "ईमेल पता",
    phoneNumber: "फ़ोन / व्हाट्सएप",
    notesLabel: "विशेष अनुरोध / नोट्स",
    submitBooking: "बुकिंग अनुरोध सबमिट करें",
    bookingConfirmed: "आपका बुकिंग अनुरोध प्राप्त हो गया है!",
  },
  id: {
    navHome: "Beranda",
    navAbout: "Tentang Kami",
    navTransport: "Transportasi Umrah",
    navHotels: "Hotel Umrah",
    navZiyarat: "Ziarah Umrah",
    navCityTours: "Tur & Wisata",
    navDesertSafari: "Safari Gurun UEA",
    navCarRental: "Sewa Mobil",
    navContact: "Kontak",
    navBlogs: "Panduan Perjalanan",
    signIn: "Masuk",
    signUp: "Daftar",
    searchPlaceholder: "Cari hotel, transportasi, tur...",
    lightMode: "Terang",
    darkMode: "Gelap",
    languageLabel: "Bahasa",

    heroTag: "Perjalanan Ibadah VIP & Eksekutif",
    heroTitle1: "Perjalanan Suci,",
    heroTitle2: "Kenyamanan Sempurna",
    heroDesc: "Layanan antar-jemput sopir pribadi berlisensi, hotel terverifikasi di Makkah & Madinah, tur Ziarah suci, serta wisata mewah UEA.",
    heroExploreHotels: "Lihat Hotel Umrah",
    heroBookTransport: "Pesan Transportasi",

    fleetTag: "Armada Sopir Eksekutif",
    fleetHeading: "Transportasi Umrah VIP",
    fleetSubtitle: "Transfer pribadi pintu ke pintu antara Bandara Jeddah, Makkah, dan Madinah dengan tarif SAR tetap dan transparan.",
    pickupLocation: "Lokasi Penjemputan",
    dropoffLocation: "Lokasi Tujuan",
    selectVehicle: "Pilih Kendaraan",
    travelDate: "Tanggal Perjalanan",
    oneWay: "Sekali Jalan",
    roundTrip: "Pulang Pergi",
    bookNow: "Pesan Sekarang",
    viewDetails: "Lihat Detail",
    bookOnWhatsapp: "Pesan via WhatsApp",
    startingFrom: "Mulai dari",
    perNight: "Per Kamar / Malam",

    hotelsTag: "Akomodasi Pilihan Dekat Haram",
    hotelsHeading: "Hotel Umrah di Makkah & Madinah",
    hotelsSubtitle: "Tarif kamar musiman terverifikasi dalam jarak jalan kaki atau layanan antar-jemput gratis 24/7 ke Haram.",
    viewAllHotels: "Lihat Semua Hotel",

    pillarsTag: "Layanan Utama Kami",
    pillarsHeading: "Solusi Lengkap Umrah & Wisata UEA",
    whyTag: "Mengapa Nexora Journeys",
    whyHeading: "Dipercaya Jamaah dari Seluruh Dunia",

    reviewsTag: "Ulasan Terverifikasi",
    reviewsHeading: "Testimoni Terpercaya Tamu Kami",
    writeReview: "Tulis Ulasan",
    submitReview: "Kirim Ulasan",
    yourName: "Nama Anda",
    yourRating: "Penilaian",
    yourComment: "Pengalaman Anda",
    noReviewsYet: "Belum ada ulasan. Jadilah yang pertama membagikan pengalaman Anda!",

    footerDivisionsHeading: "Divisi Resmi & Jaringan Grup Kami",
    footerBio: "Nexora Journeys adalah operator darat Umrah berlisensi dan layanan perjalanan eksekutif yang menyediakan transfer pribadi, tarif hotel Makkah & Madinah terverifikasi, serta tur suci di Arab Saudi dan UEA.",
    footerLicensed: "Operator Darat Umrah Berlisensi",
    footerQuickLinks: "Tautan Cepat",
    footerServices: "Layanan Kami",
    footerContactHeading: "Layanan Concierge 24/7",
    footerRights: "Hak cipta dilindungi.",
    privacyPolicy: "Kebijakan Privasi",
    termsOfService: "Syarat & Ketentuan",

    adminPortalBadge: "Portal Admin Resmi",
    adminDashboard: "Dasbor",
    adminBookings: "Pemesanan",
    adminServicesGroup: "MANAJEMEN LAYANAN",
    adminContentGroup: "MANAJEMEN KONTEN",
    adminLeadsGroup: "KLIEN & PERTANYAAN",
    adminAccountGroup: "AKUN & KEAMANAN",
    adminBlogs: "Artikel Blog",
    adminReviews: "Ulasan Pelanggan",
    adminClients: "Klien Terdaftar",
    adminInquiries: "Pertanyaan Kontak",
    adminSettings: "Pengaturan Admin",
    adminLiveSite: "Situs Langsung",
    adminLogout: "Keluar",

    ourServicesHeading: "LAYANAN KAMI",
    ourServicesSubtitle: "Divisi Resmi Perjalanan Umrah & Wisata UEA",
    svcTransportTitle: "NEXORA TRANSPORTASI UMRAH",
    svcTransportDesc: "Transfer bandara VIP pribadi, antar-jemput antarkota, dan layanan sopir mewah di Jeddah, Makkah, dan Madinah.",
    svcHotelsTitle: "NEXORA HOTEL UMRAH",
    svcHotelsDesc: "Akomodasi hotel terverifikasi di Makkah & Madinah dengan tarif resmi yang transparan.",
    svcZiyaratTitle: "NEXORA ZIARAH UMRAH",
    svcZiyaratDesc: "Perjalanan sejarah suci ke Gua Hira, Jabal Uhud, dan Masjid Quba dengan sopir multibahasa.",
    svcToursTitle: "NEXORA WISATA & TUR",
    svcToursDesc: "Tur pribadi berpemandu di Dubai Marina, Burj Khalifa, dan Masjid Agung Abu Dhabi.",
    svcSafariTitle: "NEXORA SAFARI GURUN",
    svcSafariDesc: "Petualangan bukit pasir sore hari, naik unta saat matahari terbenam, dan makan malam BBQ Arab.",
    svcCarRentalTitle: "NEXORA SEWA MOBIL",
    svcCarRentalDesc: "Sedan, SUV, dan van mewah lepas kunci atau dengan sopir di seluruh Dubai & UEA.",

    ctaHeading: "Pesan Transportasi & Layanan Tur Umrah Anda",
    ctaDesc: "Hubungi kami hari ini untuk transfer bandara pribadi, pemesanan hotel, dan tur Ziarah suci di Makkah, Madinah & UEA.",
    ctaButton: "Hubungi Kami Hari Ini",
    aboutHeading: "TENTANG KAMI",
    aboutSubtitle: "Nexora Journeys Layanan Darat Umrah & Wisata Eksekutif",
    aboutBodyTitle: "Berdedikasi pada Kenyamanan, Keandalan & Keunggulan",
    aboutBodyP1: "Nexora Journeys adalah operator darat Umrah berlisensi yang melayani jamaah dan wisatawan eksekutif di Arab Saudi dan UEA.",
    aboutBodyP2: "Dengan tarif SAR tetap yang transparan, dukungan 24/7, dan armada modern, kami memastikan perjalanan Anda tenang dan tepat waktu.",
    aboutLearnMore: "Pelajari Lebih Lanjut",
    blogsTag: "Wawasan Perjalanan",
    blogsHeading: "Panduan untuk Perjalanan Anda",
    blogsSubtitle: "Tips bermanfaat seputar Umrah, Arab Saudi, dan wisata UEA dari tim Nexora Journeys.",
    blogsViewAll: "Lihat semua panduan",

    portalBookings: "Pemesanan Saya",
    portalInvoices: "Faktur Saya",
    portalTripDetails: "Detail Perjalanan",
    portalInquiries: "Pertanyaan Saya",
    portalProfile: "Profil Saya",
    portalSupport: "Bantuan",
    portalLogout: "Keluar",

    filterByCity: "Kota",
    filterByDistance: "Jarak ke Haram",
    allCities: "Semua Kota",
    allDistances: "Semua Jarak",
    resetFilters: "Reset Filter",
    checkIn: "Check-in",
    checkOut: "Check-out",
    searchLabel: "Cari",
    loadingText: "Memuat...",
    cancelText: "Batal",
    saveText: "Simpan",
    closeText: "Tutup",
    contactForPrice: "Hubungi untuk Harga",
    fullName: "Nama Lengkap",
    emailAddress: "Alamat Email",
    phoneNumber: "Telepon / WhatsApp",
    notesLabel: "Permintaan Khusus / Catatan",
    submitBooking: "Konfirmasi Pemesanan",
    bookingConfirmed: "Permintaan pemesanan Anda telah diterima!",
  },
};
