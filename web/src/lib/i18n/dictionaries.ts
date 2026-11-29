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
    tabVehicles: string;
    tabBookings: string;
    bookingsEmptyTitle: string;
    bookingsEmptySubtitle: string;
    exploreWorkshopsCta: string;
    bookingStatusPending: string;
    bookingStatusConfirmed: string;
    bookingStatusCompleted: string;
    bookingStatusCancelled: string;
    tabOrders: string;
    ordersEmptyTitle: string;
    ordersEmptySubtitle: string;
    browsePartsCta: string;
    cancelOrderBtn: string;
    cancellingOrder: string;
    orderCancelledToast: string;
    orderStatusProcessing: string;
    orderStatusPending: string;
    orderStatusDelivered: string;
    orderStatusCancelled: string;
  };
  parts: {
    pageTitle: string;
    pageSubtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    allBrands: string;
    sortNewest: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    inStock: string;
    outOfStock: string;
    addToCart: string;
    addedToCartToast: string;
    viewDetails: string;
    resultsCount: string;
    emptyTitle: string;
    emptySubtitle: string;
    resetFilters: string;
    backToParts: string;
    compatibleVehiclesTitle: string;
    fitmentCheckerTitle: string;
    fitmentCheckerSubtitle: string;
    fitmentMakeLabel: string;
    fitmentModelLabel: string;
    fitmentYearLabel: string;
    fitmentVinLabel: string;
    fitmentCheckBtn: string;
    fitmentChecking: string;
    fitmentCompatibleBadge: string;
    fitmentIncompatibleBadge: string;
    fitmentConfidenceLabel: string;
    fitmentMatchedByLabel: string;
    fitmentActiveCarAuto: string;
    quantityLabel: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptySubtitle: string;
    browsePartsCta: string;
    subtotal: string;
    clearCart: string;
    remove: string;
    checkoutCta: string;
  };
  checkout: {
    pageTitle: string;
    pageSubtitle: string;
    guestTitle: string;
    guestSubtitle: string;
    guestLoginCta: string;
    emptyCartTitle: string;
    emptyCartCta: string;
    deliveryMethodTitle: string;
    directDeliveryTitle: string;
    directDeliveryDesc: string;
    workshopInstallTitle: string;
    workshopInstallDesc: string;
    shippingAddressTitle: string;
    fullNameLabel: string;
    phoneLabel: string;
    streetLabel: string;
    areaLabel: string;
    workshopSelectTitle: string;
    workshopSelectLabel: string;
    installDateLabel: string;
    installTimeLabel: string;
    paymentTitle: string;
    testCardNotice: string;
    cardHolderLabel: string;
    cardNumberLabel: string;
    expiryLabel: string;
    cvcLabel: string;
    fillTestCardBtn: string;
    orderSummaryTitle: string;
    subtotalLabel: string;
    deliveryFeeLabel: string;
    totalLabel: string;
    payNowBtn: string;
    processingPayment: string;
    successTitle: string;
    successSubtitle: string;
    orderNumberLabel: string;
    paymentStatusPaid: string;
    viewMyOrdersBtn: string;
    continueShoppingBtn: string;
  };
  workshops: {
    pageTitle: string;
    pageSubtitle: string;
    searchPlaceholder: string;
    nearMeBtn: string;
    locating: string;
    nearMeActive: string;
    clearNearMe: string;
    viewList: string;
    viewMap: string;
    resultsCount: string;
    availableNow: string;
    busyNow: string;
    yearsExp: string;
    reviewsWord: string;
    viewDetails: string;
    emptyTitle: string;
    emptySubtitle: string;
    resetFilters: string;
    backToWorkshops: string;
    servicesTitle: string;
    noServices: string;
    locationTitle: string;
    bookingTitle: string;
    bookingDateLabel: string;
    bookingTimeLabel: string;
    bookingServiceLabel: string;
    bookingServicePlaceholder: string;
    bookingNotesLabel: string;
    bookingNotesPlaceholder: string;
    bookingActiveCarHint: string;
    bookingSubmit: string;
    bookingSubmitting: string;
    bookingSuccessTitle: string;
    bookingSuccessSubtitle: string;
    viewMyBookings: string;
    loginToBookTitle: string;
    loginToBookSubtitle: string;
    loginToBookCta: string;
    reviewsTitle: string;
    noReviewsYet: string;
    addReviewTitle: string;
    ratingLabel: string;
    commentLabel: string;
    commentPlaceholder: string;
    submitReview: string;
    submittingReview: string;
    reviewSuccessToast: string;
    loginToReview: string;
    showcaseNotice: string;
    coverageBadge: string;
    resetMapView: string;
    outsideZoneNotice: string;
    locationDeniedNotice: string;
    roadsideCta: string;
    dropPinHint: string;
    radiusLabel: string;
    withinKm: string;
    etaApprox: string;
    minsWord: string;
    callNow: string;
    clearPinBtn: string;
    apiOfflineTitle: string;
    apiOfflineSubtitle: string;
    retryLoad: string;
    noNearbyInRadius: string;
    expandRadiusHint: string;
  };
  portals: {
    authRequiredTitle: string;
    authRequiredSubtitle: string;
    signInCta: string;
    accessRestrictedTitle: string;
    accessRestrictedSubtitle: string;
    goToMyPortal: string;
    backHome: string;
    refreshBtn: string;
    mechanic: {
      title: string;
      subtitle: string;
      kpiTotal: string;
      kpiPending: string;
      kpiInProgress: string;
      kpiInvoiced: string;
      filterAll: string;
      emptyTitle: string;
      emptySubtitle: string;
      statusLabel: string;
      updateStatusToast: string;
      invoiceBtn: string;
      editInvoiceBtn: string;
      invoiceModalTitle: string;
      laborLabel: string;
      partsSectionLabel: string;
      addPartRowBtn: string;
      partNamePlaceholder: string;
      partPricePlaceholder: string;
      markPaidLabel: string;
      invoiceTotalLabel: string;
      saveInvoiceBtn: string;
      savingInvoice: string;
      invoiceSavedToast: string;
      paidBadge: string;
      unpaidBadge: string;
    };
    merchant: {
      title: string;
      subtitle: string;
      kpiTotal: string;
      kpiProcessing: string;
      kpiDelivered: string;
      kpiNetPayout: string;
      payoutNote: string;
      filterAll: string;
      emptyTitle: string;
      emptySubtitle: string;
      deliveryDirect: string;
      deliveryWorkshop: string;
      shipToLabel: string;
      installAtLabel: string;
      netPayoutLabel: string;
      updateStatusLabel: string;
      statusUpdatedToast: string;
    };
    admin: {
      title: string;
      subtitle: string;
      tabUsers: string;
      tabCatalog: string;
      tabAdmins: string;
      searchUsersPlaceholder: string;
      allRoles: string;
      colUser: string;
      colContact: string;
      colRole: string;
      colBusiness: string;
      colStatus: string;
      prevPage: string;
      nextPage: string;
      pageLabel: string;
      emptyUsers: string;
      addProductBtn: string;
      editProductBtn: string;
      deleteProductBtn: string;
      productNameLabel: string;
      productDescLabel: string;
      productPriceLabel: string;
      productStockLabel: string;
      productCategoryLabel: string;
      productBrandLabel: string;
      productImageUrlLabel: string;
      saveProductBtn: string;
      cancelBtn: string;
      productSavedToast: string;
      productDeletedToast: string;
      quickCategoryTitle: string;
      quickBrandTitle: string;
      addCategoryBtn: string;
      addBrandBtn: string;
      registerAdminTitle: string;
      registerAdminSubtitle: string;
      registerAdminBtn: string;
      adminCreatedToast: string;
    };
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
      tabVehicles: "My Vehicles",
      tabBookings: "My Bookings",
      bookingsEmptyTitle: "No workshop bookings yet",
      bookingsEmptySubtitle:
        "Book a certified workshop in 6th of October or Sheikh Zayed to track your appointments here.",
      exploreWorkshopsCta: "Explore workshops",
      bookingStatusPending: "Pending",
      bookingStatusConfirmed: "Confirmed",
      bookingStatusCompleted: "Completed",
      bookingStatusCancelled: "Cancelled",
      tabOrders: "My Orders",
      ordersEmptyTitle: "No spare parts orders yet",
      ordersEmptySubtitle:
        "Order genuine compatible spare parts for home delivery or direct workshop installation.",
      browsePartsCta: "Browse spare parts",
      cancelOrderBtn: "Cancel order",
      cancellingOrder: "Cancelling...",
      orderCancelledToast: "Order cancelled",
      orderStatusProcessing: "Paid · Processing",
      orderStatusPending: "Pending payment",
      orderStatusDelivered: "Delivered",
      orderStatusCancelled: "Cancelled",
    },
    parts: {
      pageTitle: "Genuine Spare Parts",
      pageSubtitle: "Guaranteed-fit OEM parts with direct home delivery or workshop installation",
      searchPlaceholder: "Search part name, brand, or category...",
      allCategories: "All Categories",
      allBrands: "All Brands",
      sortNewest: "Featured",
      sortPriceAsc: "Price: Low to High",
      sortPriceDesc: "Price: High to Low",
      inStock: "In stock",
      outOfStock: "Out of stock",
      addToCart: "Add to cart",
      addedToCartToast: "Added to cart",
      viewDetails: "Check fitment & details",
      resultsCount: "parts",
      emptyTitle: "No spare parts match your filters",
      emptySubtitle: "Try clearing the search or choosing another category or brand.",
      resetFilters: "Reset filters",
      backToParts: "All spare parts",
      compatibleVehiclesTitle: "Verified Compatible Vehicles",
      fitmentCheckerTitle: "Live Vehicle Fitment Check",
      fitmentCheckerSubtitle:
        "Verify exact compatibility against our backend fitment engine before you buy.",
      fitmentMakeLabel: "Make",
      fitmentModelLabel: "Model",
      fitmentYearLabel: "Year",
      fitmentVinLabel: "VIN (optional)",
      fitmentCheckBtn: "Check fitment",
      fitmentChecking: "Checking...",
      fitmentCompatibleBadge: "Guaranteed fit for your vehicle",
      fitmentIncompatibleBadge: "Not compatible with this vehicle",
      fitmentConfidenceLabel: "Confidence",
      fitmentMatchedByLabel: "Matched by",
      fitmentActiveCarAuto: "Auto-checked with your active garage car:",
      quantityLabel: "Quantity",
    },
    cart: {
      title: "Shopping Cart",
      emptyTitle: "Your cart is empty",
      emptySubtitle: "Add genuine spare parts to check out for delivery or workshop installation.",
      browsePartsCta: "Shop spare parts",
      subtotal: "Subtotal",
      clearCart: "Clear cart",
      remove: "Remove",
      checkoutCta: "Proceed to checkout",
    },
    checkout: {
      pageTitle: "Checkout",
      pageSubtitle: "6th of October & Sheikh Zayed delivery or partner workshop installation",
      guestTitle: "Sign in to complete your order",
      guestSubtitle: "Your order, invoice, and payment receipt are saved to your account.",
      guestLoginCta: "Sign in to checkout",
      emptyCartTitle: "Your cart is currently empty",
      emptyCartCta: "Browse spare parts",
      deliveryMethodTitle: "1. Delivery & Installation",
      directDeliveryTitle: "Direct Home Delivery",
      directDeliveryDesc: "Delivered to your address in 6th of October or Sheikh Zayed",
      workshopInstallTitle: "Ship to Workshop + Installation",
      workshopInstallDesc: "We ship the part straight to a certified partner workshop",
      shippingAddressTitle: "Delivery Address",
      fullNameLabel: "Recipient name",
      phoneLabel: "Phone number",
      streetLabel: "Street & building",
      areaLabel: "Area",
      workshopSelectTitle: "Choose Partner Workshop",
      workshopSelectLabel: "Certified workshop",
      installDateLabel: "Installation date",
      installTimeLabel: "Preferred time",
      paymentTitle: "2. Card Payment",
      testCardNotice: "Encrypted card checkout powered by Stripe.",
      cardHolderLabel: "Cardholder name",
      cardNumberLabel: "Card number",
      expiryLabel: "Expiry (MM/YY)",
      cvcLabel: "CVC",
      fillTestCardBtn: "Use saved card",
      orderSummaryTitle: "Order Summary",
      subtotalLabel: "Subtotal",
      deliveryFeeLabel: "Delivery fee",
      totalLabel: "Total",
      payNowBtn: "Pay & place order",
      processingPayment: "Processing payment...",
      successTitle: "Payment confirmed & order placed",
      successSubtitle:
        "Your order is now processing and you can track fulfillment anytime from My Garage.",
      orderNumberLabel: "Order #",
      paymentStatusPaid: "Paid by card",
      viewMyOrdersBtn: "View my orders",
      continueShoppingBtn: "Continue shopping",
    },
    workshops: {
      pageTitle: "Certified Workshops",
      pageSubtitle: "6th of October & Sheikh Zayed",
      searchPlaceholder: "Search workshop name or service...",
      nearMeBtn: "Near me",
      locating: "Locating...",
      nearMeActive: "Sorted by distance",
      clearNearMe: "Reset",
      viewList: "List",
      viewMap: "Map",
      resultsCount: "workshops",
      availableNow: "Available",
      busyNow: "Busy",
      yearsExp: "yrs exp",
      reviewsWord: "reviews",
      viewDetails: "Book & details",
      emptyTitle: "No workshops match your filters",
      emptySubtitle: "Try clearing the search or switching between 6th of October and Sheikh Zayed.",
      resetFilters: "Reset filters",
      backToWorkshops: "All workshops",
      servicesTitle: "Services & Estimated Pricing",
      noServices: "Contact the workshop for detailed service pricing.",
      locationTitle: "Workshop Location",
      bookingTitle: "Book an appointment",
      bookingDateLabel: "Date",
      bookingTimeLabel: "Time",
      bookingServiceLabel: "Service (optional)",
      bookingServicePlaceholder: "General inspection or select a service",
      bookingNotesLabel: "Notes for the mechanic",
      bookingNotesPlaceholder: "Describe the issue, noise, or periodic mileage check...",
      bookingActiveCarHint: "Booking for your active car:",
      bookingSubmit: "Confirm booking",
      bookingSubmitting: "Booking...",
      bookingSuccessTitle: "Appointment requested",
      bookingSuccessSubtitle: "You can track confirmation and updates in My Garage.",
      viewMyBookings: "View my bookings",
      loginToBookTitle: "Sign in to book this workshop",
      loginToBookSubtitle: "Your booking will be linked to your account and active car.",
      loginToBookCta: "Sign in to book",
      reviewsTitle: "Customer Reviews",
      noReviewsYet: "No reviews yet. Be the first to share your experience.",
      addReviewTitle: "Leave a review",
      ratingLabel: "Rating",
      commentLabel: "Your review",
      commentPlaceholder: "Share how the service, pricing, and turnaround time were...",
      submitReview: "Post review",
      submittingReview: "Posting...",
      reviewSuccessToast: "Review posted — thank you!",
      loginToReview: "Sign in to write a review.",
      showcaseNotice: "Preview listing — start the local API to submit live bookings.",
      coverageBadge: "Coverage: 6th of October · Sheikh Zayed",
      resetMapView: "Reset view",
      outsideZoneNotice:
        "Your current location is outside our 6th of October & Sheikh Zayed service zone — showing all certified workshops in the area.",
      locationDeniedNotice:
        "Location access was declined — click anywhere on the map to pin your location in October or Sheikh Zayed.",
      roadsideCta: "Car broke down? Locate nearest",
      dropPinHint: "Or click anywhere on the map to pin your breakdown spot",
      radiusLabel: "Radius",
      withinKm: "Within",
      etaApprox: "~",
      minsWord: "min",
      callNow: "Call",
      clearPinBtn: "Show all",
      apiOfflineTitle: "Unable to connect to Karkit API",
      apiOfflineSubtitle:
        "Make sure the .NET backend server is running on http://localhost:5050 and try again.",
      retryLoad: "Retry",
      noNearbyInRadius: "No available mechanics within this radius",
      expandRadiusHint: "Try expanding the search radius to 10 km or 20 km.",
    },
    portals: {
      authRequiredTitle: "Sign in to access this portal",
      authRequiredSubtitle: "Use your authorized Karkit partner or admin account to continue.",
      signInCta: "Sign in",
      accessRestrictedTitle: "Access restricted to authorized accounts",
      accessRestrictedSubtitle: "Your current account role does not have access to this dashboard.",
      goToMyPortal: "Open my dashboard",
      backHome: "Back to home",
      refreshBtn: "Refresh",
      mechanic: {
        title: "Workshop Portal",
        subtitle: "Manage incoming appointments, repair progress, and digital invoices",
        kpiTotal: "Total bookings",
        kpiPending: "Awaiting confirmation",
        kpiInProgress: "Active repairs",
        kpiInvoiced: "Invoiced total",
        filterAll: "All",
        emptyTitle: "No workshop bookings yet",
        emptySubtitle: "New customer appointments for your workshop will appear here live.",
        statusLabel: "Status",
        updateStatusToast: "Booking status updated",
        invoiceBtn: "Create invoice",
        editInvoiceBtn: "Edit invoice",
        invoiceModalTitle: "Digital repair invoice",
        laborLabel: "Labor total (EGP)",
        partsSectionLabel: "Parts used",
        addPartRowBtn: "Add part",
        partNamePlaceholder: "Part name (e.g. Front brake pads)",
        partPricePlaceholder: "Price",
        markPaidLabel: "Mark invoice as paid",
        invoiceTotalLabel: "Invoice total",
        saveInvoiceBtn: "Save invoice",
        savingInvoice: "Saving...",
        invoiceSavedToast: "Repair invoice saved",
        paidBadge: "Paid",
        unpaidBadge: "Unpaid",
      },
      merchant: {
        title: "Merchant Portal",
        subtitle: "Track spare parts orders, dispatch shipments, and view net 85% payouts",
        kpiTotal: "Total orders",
        kpiProcessing: "In progress",
        kpiDelivered: "Delivered",
        kpiNetPayout: "Net payout (85%)",
        payoutNote: "Net payout after 15% Karkit platform commission",
        filterAll: "All",
        emptyTitle: "No merchant orders yet",
        emptySubtitle: "Customer spare parts orders containing your catalog items appear here.",
        deliveryDirect: "Direct delivery",
        deliveryWorkshop: "Workshop installation",
        shipToLabel: "Ship to",
        installAtLabel: "Partner workshop",
        netPayoutLabel: "Your net payout (85%)",
        updateStatusLabel: "Fulfillment status",
        statusUpdatedToast: "Order fulfillment status updated",
      },
      admin: {
        title: "Admin Dashboard",
        subtitle: "Manage platform accounts, spare parts catalog, and system administrators",
        tabUsers: "Users Directory",
        tabCatalog: "Catalog Management",
        tabAdmins: "Add Administrator",
        searchUsersPlaceholder: "Search by name, email, or business...",
        allRoles: "All roles",
        colUser: "Account",
        colContact: "Contact",
        colRole: "Role",
        colBusiness: "Business",
        colStatus: "Status",
        prevPage: "Previous",
        nextPage: "Next",
        pageLabel: "Page",
        emptyUsers: "No accounts match the current filter.",
        addProductBtn: "Add spare part",
        editProductBtn: "Edit",
        deleteProductBtn: "Delete",
        productNameLabel: "Part name",
        productDescLabel: "Description",
        productPriceLabel: "Price (EGP)",
        productStockLabel: "Stock quantity",
        productCategoryLabel: "Category",
        productBrandLabel: "Brand",
        productImageUrlLabel: "Image path or URL (optional)",
        saveProductBtn: "Save part",
        cancelBtn: "Cancel",
        productSavedToast: "Catalog updated successfully",
        productDeletedToast: "Part removed from catalog",
        quickCategoryTitle: "Add category",
        quickBrandTitle: "Add brand",
        addCategoryBtn: "Add",
        addBrandBtn: "Add",
        registerAdminTitle: "Register new administrator",
        registerAdminSubtitle: "Create an authorized Admin account with full catalog and directory access.",
        registerAdminBtn: "Create admin account",
        adminCreatedToast: "Administrator account created",
      },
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
      guestTitle: "سجّل دخولك لفتح جراجك",
      guestSubtitle: "احفظ عربيتك لمتابعة الصيانة وقطع الغيار المتوافقة.",
      guestLoginCta: "تسجيل الدخول",
      guestSignupCta: "حساب جديد",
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
      tabVehicles: "عربياتي",
      tabBookings: "حجوزاتي",
      bookingsEmptyTitle: "مفيش حجوزات ورش لسه",
      bookingsEmptySubtitle:
        "احجز معاد في ورشة معتمدة في 6 أكتوبر أو الشيخ زايد وتابع حالة حجزك من هنا.",
      exploreWorkshopsCta: "استكشف الورش",
      bookingStatusPending: "قيد التأكيد",
      bookingStatusConfirmed: "مؤكد",
      bookingStatusCompleted: "مكتمل",
      bookingStatusCancelled: "ملغي",
      tabOrders: "طلباتي",
      ordersEmptyTitle: "مفيش طلبات قطع غيار لسه",
      ordersEmptySubtitle:
        "اطلب قطع غيار أصلية متوافقة مع عربيتك مع توصيل للبيت أو تركيب مباشر في ورشة معتمدة.",
      browsePartsCta: "تصفح قطع الغيار",
      cancelOrderBtn: "إلغاء الطلب",
      cancellingOrder: "جاري الإلغاء...",
      orderCancelledToast: "تم إلغاء الطلب",
      orderStatusProcessing: "مدفوع · جاري التجهيز",
      orderStatusPending: "بانتظار الدفع",
      orderStatusDelivered: "تم التسليم",
      orderStatusCancelled: "ملغي",
    },
    parts: {
      pageTitle: "قطع غيار أصلية",
      pageSubtitle: "قطع معتمدة مضمونة التوافق مع توصيل مباشر أو تركيب في ورشة",
      searchPlaceholder: "ابحث باسم القطعة أو الماركة...",
      allCategories: "كل الأقسام",
      allBrands: "كل الماركات",
      sortNewest: "المميزة",
      sortPriceAsc: "السعر: من الأقل للأعلى",
      sortPriceDesc: "السعر: من الأعلى للأقل",
      inStock: "متوفر",
      outOfStock: "غير متوفر",
      addToCart: "أضف للسلة",
      addedToCartToast: "تمت الإضافة للسلة",
      viewDetails: "فحص التوافق والتفاصيل",
      resultsCount: "قطعة",
      emptyTitle: "مفيش قطع مطابقة للبحث ده",
      emptySubtitle: "جرب تمسح البحث أو تختار قسم أو ماركة تانية.",
      resetFilters: "إعادة ضبط الفلاتر",
      backToParts: "كل قطع الغيار",
      compatibleVehiclesTitle: "السيارات المتوافقة المعتمدة",
      fitmentCheckerTitle: "فحص التوافق الفوري لعربيتك",
      fitmentCheckerSubtitle:
        "اتأكد من توافق القطعة مع عربيتك عبر محرك التوافق قبل الشراء.",
      fitmentMakeLabel: "الماركة",
      fitmentModelLabel: "الموديل",
      fitmentYearLabel: "سنة الصنع",
      fitmentVinLabel: "رقم الشاسيه VIN (اختياري)",
      fitmentCheckBtn: "افحص التوافق",
      fitmentChecking: "جاري الفحص...",
      fitmentCompatibleBadge: "متوافقة 100% مع عربيتك",
      fitmentIncompatibleBadge: "غير متوافقة مع السيارة المحددة",
      fitmentConfidenceLabel: "نسبة الثقة",
      fitmentMatchedByLabel: "طريقة المطابقة",
      fitmentActiveCarAuto: "تم الفحص تلقائيًا بعربيتك النشطة في الجراج:",
      quantityLabel: "الكمية",
    },
    cart: {
      title: "سلة المشتريات",
      emptyTitle: "سلتك فاضية حالياً",
      emptySubtitle: "أضف قطع الغيار المناسبة لعربيتك واطلبها للبيت أو للورشة مباشرة.",
      browsePartsCta: "تصفح قطع الغيار",
      subtotal: "المجموع الفرعي",
      clearCart: "تفريغ السلة",
      remove: "حذف",
      checkoutCta: "إتمام الطلب والدفع",
    },
    checkout: {
      pageTitle: "إتمام الطلب والدفع",
      pageSubtitle: "توصيل داخل 6 أكتوبر والشيخ زايد أو شحن وتركيب في ورشة معتمدة",
      guestTitle: "سجّل دخولك لإتمام الطلب",
      guestSubtitle: "يتم ربط طلبك وفاتورتك بحسابك لمتابعة الشحن والتركيب.",
      guestLoginCta: "تسجيل الدخول للمتابعة",
      emptyCartTitle: "سلتك فاضية حالياً",
      emptyCartCta: "تصفح قطع الغيار",
      deliveryMethodTitle: "1. طريقة الاستلام والتركيب",
      directDeliveryTitle: "توصيل مباشر للمنزل",
      directDeliveryDesc: "توصيل سريع لعنوانك في مدينة 6 أكتوبر أو الشيخ زايد",
      workshopInstallTitle: "شحن لورشة معتمدة + تركيب",
      workshopInstallDesc: "بنبعت القطعة مباشرة للورشة اللي تختارها في ميعادك",
      shippingAddressTitle: "عنوان التوصيل",
      fullNameLabel: "اسم المستلم",
      phoneLabel: "رقم الموبايل",
      streetLabel: "الشارع ورقم العمارة",
      areaLabel: "المنطقة",
      workshopSelectTitle: "اختر الورشة المعتمدة",
      workshopSelectLabel: "الورشة",
      installDateLabel: "تاريخ التركيب",
      installTimeLabel: "الميعاد المفضل",
      paymentTitle: "2. الدفع بالكارت",
      testCardNotice: "دفع إلكتروني مشفّر وآمن عبر Stripe.",
      cardHolderLabel: "الاسم على الكارت",
      cardNumberLabel: "رقم الكارت",
      expiryLabel: "تاريخ الانتهاء (MM/YY)",
      cvcLabel: "CVC",
      fillTestCardBtn: "كارت محفوظ",
      orderSummaryTitle: "ملخص الطلب",
      subtotalLabel: "المجموع الفرعي",
      deliveryFeeLabel: "مصاريف التوصيل",
      totalLabel: "الإجمالي",
      payNowBtn: "ادفع وأكّد الطلب",
      processingPayment: "جاري تأكيد الدفع...",
      successTitle: "تم تأكيد الدفع وتسجيل طلبك",
      successSubtitle: "طلبك الآن قيد التجهيز وتقدر تتابعه في أي وقت من جراجي.",
      orderNumberLabel: "رقم الطلب",
      paymentStatusPaid: "مدفوع بالكارت",
      viewMyOrdersBtn: "عرض طلباتي",
      continueShoppingBtn: "متابعة التسوق",
    },
    workshops: {
      pageTitle: "الورش المعتمدة",
      pageSubtitle: "مدينة 6 أكتوبر والشيخ زايد",
      searchPlaceholder: "ابحث باسم الورشة أو الخدمة...",
      nearMeBtn: "الأقرب ليّ",
      locating: "جاري تحديد موقعك...",
      nearMeActive: "مرتبة حسب الأقرب",
      clearNearMe: "إلغاء",
      viewList: "القائمة",
      viewMap: "الخريطة",
      resultsCount: "ورشة",
      availableNow: "متاح الآن",
      busyNow: "مشغول حالياً",
      yearsExp: "سنوات خبرة",
      reviewsWord: "تقييم",
      viewDetails: "التفاصيل والحجز",
      emptyTitle: "مفيش ورش مطابقة للبحث ده",
      emptySubtitle: "جرب تمسح البحث أو تبدّل بين مدينة 6 أكتوبر والشيخ زايد.",
      resetFilters: "إعادة ضبط الفلاتر",
      backToWorkshops: "كل الورش",
      servicesTitle: "الخدمات والأسعار التقديرية",
      noServices: "تواصل مع الورشة لمعرفة تفاصيل الأسعار.",
      locationTitle: "موقع الورشة",
      bookingTitle: "احجز موعد صيانة",
      bookingDateLabel: "التاريخ",
      bookingTimeLabel: "الوقت",
      bookingServiceLabel: "الخدمة المطلوبة (اختياري)",
      bookingServicePlaceholder: "كشف عام أو اختر خدمة",
      bookingNotesLabel: "ملاحظات للفني",
      bookingNotesPlaceholder: "اوصف المشكلة أو الصيانة الدورية المطلوبة...",
      bookingActiveCarHint: "الحجز باسم عربيتك النشطة:",
      bookingSubmit: "تأكيد الحجز",
      bookingSubmitting: "جاري الحجز...",
      bookingSuccessTitle: "تم تسجيل حجزك بنجاح",
      bookingSuccessSubtitle: "تقدر تتابع تأكيد الورشة وحالة الميعاد من جراجي.",
      viewMyBookings: "عرض حجوزاتي",
      loginToBookTitle: "سجّل دخولك عشان تحجز معاد",
      loginToBookSubtitle: "الحجز بيتسجّل باسم حسابك وعربيتك النشطة لمتابعة أسرع.",
      loginToBookCta: "تسجيل الدخول للحجز",
      reviewsTitle: "تقييمات العملاء",
      noReviewsYet: "مفيش تقييمات لسه. كن أول من يشارك تجربته مع الورشة.",
      addReviewTitle: "أضف تقييمك",
      ratingLabel: "التقييم",
      commentLabel: "تعليقك",
      commentPlaceholder: "احكيلنا عن جودة الشغل، الالتزام بالمواعيد، والأسعار...",
      submitReview: "نشر التقييم",
      submittingReview: "جاري النشر...",
      reviewSuccessToast: "تم نشر تقييمك بنجاح",
      loginToReview: "سجّل دخولك لإضافة تقييم للورشة.",
      showcaseNotice: "بيانات عرض — شغّل الباك إند المحلي لإرسال حجوزات حقيقية.",
      coverageBadge: "نطاق التغطية: 6 أكتوبر · الشيخ زايد",
      resetMapView: "إعادة العرض",
      outsideZoneNotice:
        "موقعك الحالي خارج نطاق التغطية (6 أكتوبر والشيخ زايد) — نعرض لك كل الورش المعتمدة داخل المنطقة.",
      locationDeniedNotice:
        "لم يتم السماح بالـ GPS — يمكنك الضغط في أي مكان على الخريطة لتحديد مكان العطل في أكتوبر أو زايد.",
      roadsideCta: "عربيتك عطلت؟ حدد موقعي الآن",
      dropPinHint: "أو اضغط في أي نقطة على الخريطة لتحديد مكان العطل",
      radiusLabel: "نطاق البحث",
      withinKm: "خلال",
      etaApprox: "حوالي",
      minsWord: "دقيقة",
      callNow: "اتصال",
      clearPinBtn: "عرض الكل",
      apiOfflineTitle: "تعذّر الاتصال بخادم كاركيت (API)",
      apiOfflineSubtitle:
        "تأكد من تشغيل الباك إند على http://localhost:5050 ثم أعد المحاولة.",
      retryLoad: "إعادة المحاولة",
      noNearbyInRadius: "لا يوجد ميكانيكي متاح داخل هذا النطاق",
      expandRadiusHint: "جرب توسّع نطاق البحث لـ 10 كم أو 20 كم.",
    },
    portals: {
      authRequiredTitle: "سجّل دخولك لفتح لوحة التحكم",
      authRequiredSubtitle: "استخدم حسابك المصرح به للمتابعة.",
      signInCta: "تسجيل الدخول",
      accessRestrictedTitle: "الصلاحية غير متاحة لهذا الحساب",
      accessRestrictedSubtitle: "حسابك الحالي لا يملك صلاحية الدخول إلى هذه البوابة.",
      goToMyPortal: "الانتقال لبوابتي",
      backHome: "الرئيسية",
      refreshBtn: "تحديث",
      mechanic: {
        title: "بوابة الورشة",
        subtitle: "إدارة حجوزات الصيانة وحالات الإصلاح والفواتير الرقمية",
        kpiTotal: "إجمالي الحجوزات",
        kpiPending: "بانتظار التأكيد",
        kpiInProgress: "قيد الإصلاح",
        kpiInvoiced: "إجمالي الفواتير",
        filterAll: "الكل",
        emptyTitle: "لا توجد حجوزات للورشة حالياً",
        emptySubtitle: "أي حجز جديد يطلبه عميل لورشتك هيظهر هنا فورًا.",
        statusLabel: "حالة الحجز",
        updateStatusToast: "تم تحديث حالة الحجز",
        invoiceBtn: "إصدار فاتورة",
        editInvoiceBtn: "تعديل الفاتورة",
        invoiceModalTitle: "فاتورة الصيانة الرقمية",
        laborLabel: "أجر المصنعية (ج.م)",
        partsSectionLabel: "قطع الغيار المستخدمة",
        addPartRowBtn: "إضافة بند",
        partNamePlaceholder: "اسم القطعة (مثال: تيل فرامل أمامي)",
        partPricePlaceholder: "السعر",
        markPaidLabel: "تم تحصيل الفاتورة بالكامل",
        invoiceTotalLabel: "إجمالي الفاتورة",
        saveInvoiceBtn: "حفظ الفاتورة",
        savingInvoice: "جاري الحفظ...",
        invoiceSavedToast: "تم حفظ فاتورة الصيانة",
        paidBadge: "مدفوعة",
        unpaidBadge: "غير مدفوعة",
      },
      merchant: {
        title: "بوابة التاجر",
        subtitle: "متابعة طلبات قطع الغيار وحالات الشحن وصافي مستحقاتك (85%)",
        kpiTotal: "إجمالي الطلبات",
        kpiProcessing: "قيد التنفيذ والشحن",
        kpiDelivered: "تم التسليم",
        kpiNetPayout: "صافي المستحقات (85%)",
        payoutNote: "صافي المستحقات بعد خصم عمولة منصة كاركيت 15%",
        filterAll: "الكل",
        emptyTitle: "لا توجد طلبات لمنتجاتك حالياً",
        emptySubtitle: "أي طلب يحتوي على قطع غيار من متجرك هيظهر هنا تلقائيًا.",
        deliveryDirect: "توصيل مباشر للعميل",
        deliveryWorkshop: "شحن لورشة معتمدة + تركيب",
        shipToLabel: "عنوان التوصيل",
        installAtLabel: "الورشة المستلمة",
        netPayoutLabel: "صافي مستحقاتك (85%)",
        updateStatusLabel: "حالة التجهيز والشحن",
        statusUpdatedToast: "تم تحديث حالة شحن الطلب",
      },
      admin: {
        title: "لوحة الإدارة",
        subtitle: "إدارة حسابات المنصة وكتالوج قطع الغيار وصلاحيات المسؤولين",
        tabUsers: "دليل المستخدمين",
        tabCatalog: "إدارة الكتالوج",
        tabAdmins: "إضافة مسؤول",
        searchUsersPlaceholder: "ابحث بالاسم أو الإيميل أو اسم النشاط...",
        allRoles: "كل الأدوار",
        colUser: "الحساب",
        colContact: "التواصل",
        colRole: "الدور",
        colBusiness: "النشاط التجاري",
        colStatus: "الحالة",
        prevPage: "السابق",
        nextPage: "التالي",
        pageLabel: "صفحة",
        emptyUsers: "لا توجد حسابات مطابقة للبحث.",
        addProductBtn: "إضافة قطعة جديدة",
        editProductBtn: "تعديل",
        deleteProductBtn: "حذف",
        productNameLabel: "اسم القطعة",
        productDescLabel: "الوصف",
        productPriceLabel: "السعر (ج.م)",
        productStockLabel: "الكمية المتاحة",
        productCategoryLabel: "القسم",
        productBrandLabel: "الماركة",
        productImageUrlLabel: "رابط أو مسار الصورة (اختياري)",
        saveProductBtn: "حفظ القطعة",
        cancelBtn: "إلغاء",
        productSavedToast: "تم تحديث الكتالوج بنجاح",
        productDeletedToast: "تم حذف القطعة من الكتالوج",
        quickCategoryTitle: "إضافة قسم جديد",
        quickBrandTitle: "إضافة ماركة جديدة",
        addCategoryBtn: "إضافة",
        addBrandBtn: "إضافة",
        registerAdminTitle: "إنشاء حساب مسؤول جديد",
        registerAdminSubtitle: "أضف مسؤولاً جديدًا بصلاحيات كاملة لإدارة الدليل والكتالوج.",
        registerAdminBtn: "إنشاء حساب مسؤول",
        adminCreatedToast: "تم إنشاء حساب المسؤول بنجاح",
      },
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
