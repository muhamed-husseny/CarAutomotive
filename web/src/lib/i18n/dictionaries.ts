import type { Locale } from "@/types/api";

export interface Dictionary {
  brand: {
    name: string;
  };
  nav: {
    workshops: string;
    parts: string;
    garage: string;
    loginSignup: string;
    switchLang: string;
    cart: string;
    menu: string;
    logout: string;
    workshopPortal: string;
    merchantPortal: string;
    adminPortal: string;
    roleUser: string;
    roleMechanic: string;
    roleMerchant: string;
    roleAdmin: string;
  };
  hero: {
    headlineLine1: string;
    headlineLine2: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    searchCarPlaceholder: string;
    searchQueryPlaceholder: string;
    searchButton: string;
  };
  categories: {
    all: string;
    brakes: string;
    oil: string;
    diagnostics: string;
    suspension: string;
    electrical: string;
    ac: string;
  };
  sections: {
    workshopsTitle: string;
    viewMap: string;
    partsTitle: string;
    partsForCarPrefix: string;
    viewAllParts: string;
    fitsCar: string;
    fitsPrefix: string;
    fromPrice: string;
    egp: string;
    kmAway: string;
    add: string;
    added: string;
    photoSlotWorkshop: string;
    photoSlotPart: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    signupTitle: string;
    signupSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    firstNameLabel: string;
    lastNameLabel: string;
    phoneLabel: string;
    accountTypeLabel: string;
    roleCustomer: string;
    roleMechanic: string;
    roleMerchant: string;
    businessNameLabel: string;
    businessNamePlaceholder: string;
    commercialRegisterLabel: string;
    commercialRegisterOptional: string;
    loginSubmit: string;
    loggingIn: string;
    signupSubmit: string;
    creatingAccount: string;
    noAccountPrompt: string;
    createAccountLink: string;
    haveAccountPrompt: string;
    signInLink: string;
    registeredSuccess: string;
    resetSuccessBanner: string;
    forgotPasswordLink: string;
    forgotTitle: string;
    forgotSubtitle: string;
    forgotSubmit: string;
    forgotSending: string;
    forgotSuccess: string;
    forgotContinueReset: string;
    resetTitle: string;
    resetSubtitle: string;
    resetTokenLabel: string;
    newPasswordLabel: string;
    confirmPasswordLabel: string;
    passwordsMismatch: string;
    resetSubmit: string;
    resetting: string;
    backToLogin: string;
    demoToggle: string;
    demoHint: string;
    sideTitle: string;
    sideSubtitle: string;
  };
  garage: {
    title: string;
    subtitle: string;
    addVehicleBtn: string;
    cancelBtn: string;
    activeBadge: string;
    setActiveBtn: string;
    emptyTitle: string;
    emptySubtitle: string;
    guestTitle: string;
    guestSubtitle: string;
    guestLoginCta: string;
    guestSignupCta: string;
    formTitle: string;
    makeLabel: string;
    modelLabel: string;
    yearLabel: string;
    mileageLabel: string;
    plateCodeLabel: string;
    plateNumberLabel: string;
    fuelTypeLabel: string;
    colorLabel: string;
    vinLabel: string;
    saveVehicleBtn: string;
    savingVehicle: string;
    kmUnit: string;
    vehicleAddedToast: string;
    activeChangedToast: string;
    retryBtn: string;
  };
  footer: {
    tagline: string;
    explore: string;
    areas: string;
    rights: string;
    coverage: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    brand: {
      name: "Karkit",
    },
    nav: {
      workshops: "Workshops",
      parts: "Spare Parts",
      garage: "My Garage",
      loginSignup: "Log in / Sign up",
      switchLang: "عربي",
      cart: "Cart",
      menu: "Menu",
      logout: "Log out",
      workshopPortal: "Workshop Portal",
      merchantPortal: "Merchant Portal",
      adminPortal: "Admin Console",
      roleUser: "Car Owner",
      roleMechanic: "Workshop",
      roleMerchant: "Parts Merchant",
      roleAdmin: "Admin",
    },
    hero: {
      headlineLine1: "The care",
      headlineLine2: "your car deserves",
      subtitle:
        "Certified workshops and guaranteed-fit spare parts across 6th of October and Sheikh Zayed.",
      primaryCta: "Explore Workshops",
      secondaryCta: "Shop Spare Parts",
      searchCarPlaceholder: "Search workshops or spare parts...",
      searchQueryPlaceholder: "Search workshops or spare parts...",
      searchButton: "Search",
    },
    categories: {
      all: "All",
      brakes: "Brakes",
      oil: "Oil & Filters",
      diagnostics: "Diagnostics",
      suspension: "Suspension",
      electrical: "Electrical",
      ac: "AC Service",
    },
    sections: {
      workshopsTitle: "Workshops in October & Sheikh Zayed",
      viewMap: "Open map",
      partsTitle: "Spare parts for your car",
      partsForCarPrefix: "Parts for your",
      viewAllParts: "View all parts",
      fitsCar: "Fits Corolla 2021",
      fitsPrefix: "Fits",
      fromPrice: "From",
      egp: "EGP",
      kmAway: "km",
      add: "Add",
      added: "Added",
      photoSlotWorkshop: "Workshop photo",
      photoSlotPart: "Product photo",
    },
    auth: {
      loginTitle: "Sign in",
      loginSubtitle: "Access your garage, bookings, and spare parts.",
      signupTitle: "Create account",
      signupSubtitle: "Join Karkit in 6th of October & Sheikh Zayed.",
      emailLabel: "Email",
      passwordLabel: "Password",
      firstNameLabel: "First name",
      lastNameLabel: "Last name",
      phoneLabel: "Phone number",
      accountTypeLabel: "Account type",
      roleCustomer: "Car Owner",
      roleMechanic: "Workshop",
      roleMerchant: "Parts Store",
      businessNameLabel: "Workshop / Store name",
      businessNamePlaceholder: "e.g. Zayed Elite Motorworks",
      commercialRegisterLabel: "Commercial register",
      commercialRegisterOptional: "Optional",
      loginSubmit: "Sign in",
      loggingIn: "Signing in...",
      signupSubmit: "Create account",
      creatingAccount: "Creating account...",
      noAccountPrompt: "Don't have an account?",
      createAccountLink: "Sign up",
      haveAccountPrompt: "Already have an account?",
      signInLink: "Sign in",
      registeredSuccess: "Account created. Sign in to continue.",
      resetSuccessBanner: "Password updated. Sign in with your new password.",
      forgotPasswordLink: "Forgot password?",
      forgotTitle: "Reset password",
      forgotSubtitle: "Enter your email to get a password reset link.",
      forgotSubmit: "Continue",
      forgotSending: "Sending...",
      forgotSuccess: "If an account exists for this email, your reset link is ready.",
      forgotContinueReset: "Set new password",
      resetTitle: "New password",
      resetSubtitle: "Choose a strong password for your account.",
      resetTokenLabel: "Reset token",
      newPasswordLabel: "New password",
      confirmPasswordLabel: "Confirm password",
      passwordsMismatch: "Passwords do not match.",
      resetSubmit: "Save new password",
      resetting: "Saving...",
      backToLogin: "Back to sign in",
      demoToggle: "Demo accounts",
      demoHint: "Quick sign-in with seeded backend accounts (localhost:5050).",
      sideTitle: "Built for October & Sheikh Zayed drivers.",
      sideSubtitle: "Save your vehicles once. Book verified workshops and shop exact-fit parts in seconds.",
    },
    garage: {
      title: "My Garage",
      subtitle: "Manage your vehicles to automatically match compatible spare parts and services.",
      addVehicleBtn: "Add vehicle",
      cancelBtn: "Cancel",
      activeBadge: "Active vehicle",
      setActiveBtn: "Set as active",
      emptyTitle: "Your garage is empty",
      emptySubtitle: "Add your first car to see guaranteed-fit spare parts across Karkit.",
      guestTitle: "Sign in to access your garage",
      guestSubtitle: "Save your cars once to unlock automatic part fitment and faster workshop booking.",
      guestLoginCta: "Sign in",
      guestSignupCta: "Create account",
      formTitle: "Add a vehicle",
      makeLabel: "Make",
      modelLabel: "Model",
      yearLabel: "Year",
      mileageLabel: "Mileage (km)",
      plateCodeLabel: "Plate letters",
      plateNumberLabel: "Plate numbers",
      fuelTypeLabel: "Fuel type",
      colorLabel: "Color",
      vinLabel: "VIN (optional)",
      saveVehicleBtn: "Save vehicle",
      savingVehicle: "Saving...",
      kmUnit: "km",
      vehicleAddedToast: "Vehicle added to your garage",
      activeChangedToast: "Active vehicle updated",
      retryBtn: "Try again",
    },
    footer: {
      tagline:
        "Certified automotive workshops and genuine spare parts built for 6th of October and Sheikh Zayed.",
      explore: "Explore",
      areas: "Service Areas",
      rights: "All rights reserved.",
      coverage: "6th of October · Sheikh Zayed",
    },
  },
  ar: {
    brand: {
      name: "كاركيت",
    },
    nav: {
      workshops: "الورش",
      parts: "قطع الغيار",
      garage: "جراجي",
      loginSignup: "تسجيل الدخول",
      switchLang: "EN",
      cart: "السلة",
      menu: "القائمة",
      logout: "تسجيل الخروج",
      workshopPortal: "لوحة الورشة",
      merchantPortal: "طلبات التاجر",
      adminPortal: "لوحة الإدارة",
      roleUser: "صاحب سيارة",
      roleMechanic: "ورشة صيانة",
      roleMerchant: "تاجر قطع غيار",
      roleAdmin: "إدارة المنصة",
    },
    hero: {
      headlineLine1: "صيانة تليق",
      headlineLine2: "بعربيتك",
      subtitle:
        "أفضل الورش المعتمدة وقطع الغيار الأصلية المتوافقة مع عربيتك في مدينة 6 أكتوبر والشيخ زايد.",
      primaryCta: "استكشف الورش",
      secondaryCta: "تصفح قطع الغيار",
      searchCarPlaceholder: "ابحث عن ورشة أو قطعة غيار...",
      searchQueryPlaceholder: "ابحث عن ورشة أو قطعة غيار...",
      searchButton: "بحث",
    },
    categories: {
      all: "الكل",
      brakes: "فرامل",
      oil: "زيوت وفلاتر",
      diagnostics: "كشف كمبيوتر",
      suspension: "عفشة ومساعدين",
      electrical: "بطارية وكهرباء",
      ac: "تكييف",
    },
    sections: {
      workshopsTitle: "ورش 6 أكتوبر والشيخ زايد",
      viewMap: "افتح الخريطة",
      partsTitle: "قطع غيار أصلية لعربيتك",
      partsForCarPrefix: "قطع غيار متوافقة مع",
      viewAllParts: "عرض كل القطع",
      fitsCar: "مناسب لكورولا 2021",
      fitsPrefix: "مناسب لـ",
      fromPrice: "تبدأ من",
      egp: "ج.م",
      kmAway: "كم",
      add: "أضف",
      added: "تمت الإضافة",
      photoSlotWorkshop: "صورة الورشة",
      photoSlotPart: "صورة المنتج",
    },
    auth: {
      loginTitle: "تسجيل الدخول",
      loginSubtitle: "ادخل على جراجك، حجوزات الورش، وقطع الغيار.",
      signupTitle: "إنشاء حساب",
      signupSubtitle: "انضم لكاركيت في 6 أكتوبر والشيخ زايد.",
      emailLabel: "البريد الإلكتروني",
      passwordLabel: "كلمة المرور",
      firstNameLabel: "الاسم الأول",
      lastNameLabel: "اسم العائلة",
      phoneLabel: "رقم الموبايل",
      accountTypeLabel: "نوع الحساب",
      roleCustomer: "صاحب سيارة",
      roleMechanic: "ورشة صيانة",
      roleMerchant: "متجر قطع غيار",
      businessNameLabel: "اسم الورشة أو المتجر",
      businessNamePlaceholder: "مثلاً: زايد إيليت لصيانة السيارات",
      commercialRegisterLabel: "السجل التجاري",
      commercialRegisterOptional: "اختياري",
      loginSubmit: "تسجيل الدخول",
      loggingIn: "جاري الدخول...",
      signupSubmit: "إنشاء الحساب",
      creatingAccount: "جاري إنشاء الحساب...",
      noAccountPrompt: "معندكش حساب؟",
      createAccountLink: "أنشئ حساب",
      haveAccountPrompt: "عندك حساب بالفعل؟",
      signInLink: "تسجيل الدخول",
      registeredSuccess: "تم إنشاء حسابك بنجاح. سجّل دخولك الآن.",
      resetSuccessBanner: "تم تغيير كلمة المرور بنجاح. سجّل دخولك بكلمة المرور الجديدة.",
      forgotPasswordLink: "نسيت كلمة المرور؟",
      forgotTitle: "استعادة كلمة المرور",
      forgotSubtitle: "اكتب بريدك الإلكتروني لاستعادة كلمة المرور.",
      forgotSubmit: "متابعة",
      forgotSending: "جاري الإرسال...",
      forgotSuccess: "لو الحساب مسجل بالبريد ده، رابط التعيين جاهز الآن.",
      forgotContinueReset: "تعيين كلمة مرور جديدة",
      resetTitle: "كلمة مرور جديدة",
      resetSubtitle: "اختر كلمة مرور جديدة قوية لحسابك.",
      resetTokenLabel: "رمز الاستعادة",
      newPasswordLabel: "كلمة المرور الجديدة",
      confirmPasswordLabel: "تأكيد كلمة المرور",
      passwordsMismatch: "كلمتا المرور غير متطابقتين.",
      resetSubmit: "حفظ كلمة المرور",
      resetting: "جاري الحفظ...",
      backToLogin: "الرجوع لتسجيل الدخول",
      demoToggle: "حسابات تجريبية (Demo)",
      demoHint: "دخول سريع بالحسابات التجريبية المربوطة بـ localhost:5050.",
      sideTitle: "مصممة لملاك السيارات في أكتوبر والشيخ زايد.",
      sideSubtitle: "سجّل عربيتك مرة واحدة، واحجز ورشة مضمونة أو اشتري قطع غيار متوافقة في ثواني.",
    },
    garage: {
      title: "جراجي",
      subtitle: "أضف عربياتك عشان الموقع يفلترلك قطع الغيار والخدمات المتوافقة أوتوماتيك.",
      addVehicleBtn: "إضافة عربية",
      cancelBtn: "إلغاء",
      activeBadge: "العربية النشطة",
      setActiveBtn: "تحديد كنشطة",
      emptyTitle: "جراجك لسه فاضي",
      emptySubtitle: "أضف أول عربية ليك عشان تشوف قطع الغيار المتوافقة معاها بالملّي.",
      guestTitle: "سجّل دخولك عشان تفتح جراجك",
      guestSubtitle: "احفظ بيانات عربيتك مرة واحدة واستمتع بتوافق تلقائي لقطع الغيار وحجز أسرع للورش.",
      guestLoginCta: "تسجيل الدخول",
      guestSignupCta: "إنشاء حساب جديد",
      formTitle: "إضافة سيارة جديدة",
      makeLabel: "الماركة",
      modelLabel: "الموديل",
      yearLabel: "سنة الصنع",
      mileageLabel: "العداد (كم)",
      plateCodeLabel: "حروف اللوحة",
      plateNumberLabel: "أرقام اللوحة",
      fuelTypeLabel: "نوع الوقود",
      colorLabel: "اللون",
      vinLabel: "رقم الشاسيه VIN (اختياري)",
      saveVehicleBtn: "حفظ السيارة",
      savingVehicle: "جاري الحفظ...",
      kmUnit: "كم",
      vehicleAddedToast: "تمت إضافة السيارة إلى جراجك",
      activeChangedToast: "تم تحديث العربية النشطة",
      retryBtn: "إعادة المحاولة",
    },
    footer: {
      tagline:
        "منصة الصيانة المعتمدة وقطع الغيار الأصلية في مدينة 6 أكتوبر والشيخ زايد.",
      explore: "استكشف",
      areas: "مناطق الخدمة",
      rights: "جميع الحقوق محفوظة.",
      coverage: "مدينة 6 أكتوبر · الشيخ زايد",
    },
  },
};

export const SERVICE_AREAS = [
  { id: "all", en: "All Areas", ar: "كل المناطق", lat: 29.995, lng: 30.962 },
  { id: "october", en: "6th of October", ar: "مدينة 6 أكتوبر", lat: 29.9697, lng: 30.942 },
  { id: "sheikh-zayed", en: "Sheikh Zayed", ar: "الشيخ زايد", lat: 30.0218, lng: 30.983 },
] as const;
