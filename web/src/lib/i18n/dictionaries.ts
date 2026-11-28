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
    viewAllParts: string;
    fitsCar: string;
    fromPrice: string;
    egp: string;
    kmAway: string;
    add: string;
    added: string;
    photoSlotWorkshop: string;
    photoSlotPart: string;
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
      viewAllParts: "View all parts",
      fitsCar: "Fits Corolla 2021",
      fromPrice: "From",
      egp: "EGP",
      kmAway: "km",
      add: "Add",
      added: "Added",
      photoSlotWorkshop: "Workshop photo",
      photoSlotPart: "Product photo",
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
      viewAllParts: "عرض كل القطع",
      fitsCar: "مناسب لكورولا 2021",
      fromPrice: "تبدأ من",
      egp: "ج.م",
      kmAway: "كم",
      add: "أضف",
      added: "تمت الإضافة",
      photoSlotWorkshop: "صورة الورشة",
      photoSlotPart: "صورة المنتج",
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
