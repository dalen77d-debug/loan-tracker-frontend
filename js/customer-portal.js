const customerToken = localStorage.getItem('lt_token')
  || localStorage.getItem('token')
  || localStorage.getItem('authToken')
  || localStorage.getItem('accessToken');

if (!customerToken) {
  location.href = 'login.html';
}

if (customerToken && !localStorage.getItem('lt_token')) {
  localStorage.setItem('lt_token', customerToken);
}

let profile = {};
try {
  profile = JSON.parse(localStorage.getItem('lt_user') || localStorage.getItem('user') || '{}');
} catch (_) {
  profile = {};
}

let allLoans = [];
let loanRequests = [];
let creditOfficers = [];
let paymentInstructions = {};
let showContractSchedule = false;
let activeCustomerTab = 'overview';
let tierUsdToKhrRate = 4100;
let customerNotifications = [];
let unreadNotificationCount = 0;
let customerNotificationIds = null;
let customerNotificationErrorLogged = false;
let profileAvatarDraft;

const cambodianProvinces = window.CAMBODIA_PROVINCES;

const copy = {
  km: {
    overview: 'ទិដ្ឋភាពទូទៅ',
    welcome: 'សួស្តី',
    subtitle: 'មើលសមតុល្យ កាលបរិច្ឆេទបង់ប្រាក់ និងប្រវត្តិទូទាត់របស់អ្នក',
    welcomeBack: 'សូមស្វាគមន៍ត្រឡប់មកវិញ, {name}!',
    welcomeSubtitle: 'គ្រប់គ្រងកម្ចីរបស់អ្នកបានយ៉ាងងាយស្រួលជាមួយ LOAN TRACKER',
    totalLoans: 'កម្ចីសរុប',
    paidAmount: 'ប្រាក់បានបង់',
    pendingApplications: 'កំពុងរង់ចាំ',
    overduePayments: 'ហួសកំណត់',
    paymentReminderHeading: 'ការរំលឹកការទូទាត់ជិតដល់',
    amountDue: 'ចំនួនត្រូវបង់ (ដើម + ការប្រាក់)',
    daysRemaining: 'នៅសល់',
    notificationHeading: 'ការជូនដំណឹង',
    markRead: 'សម្គាល់ថាបានអាន',
    markAllRead: 'សម្គាល់ទាំងអស់ថាបានអាន',
    noNotifications: 'មិនមានការជូនដំណឹងថ្មីទេ',
    notificationError: 'មិនអាចផ្ទុកការជូនដំណឹងបានទេ',
    justNow: 'ឥឡូវនេះ',
    minutesAgo: 'នាទីមុន',
    hoursAgo: 'ម៉ោងមុន',
    daysAgo: 'ថ្ងៃមុន',
    reminderPayNow: 'បង់ប្រាក់ឥឡូវនេះ (Pay Now)',
    profileTitle: 'ការកំណត់ប្រវត្តិរូប',
    profilePhotoChoose: 'ប្តូររូបថត',
    profilePhotoRemove: 'លុបរូបថត',
    profilePhotoHint: 'JPG, PNG ឬ WebP — មិនលើស 5 MB',
    profilePhotoRegion: 'រូបថតប្រវត្តិរូប',
    profileFullName: 'ឈ្មោះពេញ',
    profileFullNamePlaceholder: 'បញ្ចូលឈ្មោះពេញ',
    profilePhone: 'លេខទូរសព្ទ',
    profilePhonePlaceholder: 'បញ្ចូលលេខទូរសព្ទ',
    profileEmail: 'អ៊ីមែល (មិនអាចកែបាន)',
    profileProvince: 'ខេត្ត / រាជធានី',
    profileProvincePlaceholder: 'បញ្ចូលខេត្ត-រាជធានី',
    profileAddress: 'អាសយដ្ឋាន',
    profileAddressPlaceholder: 'បញ្ចូលអាសយដ្ឋាន',
    profileRole: 'តួនាទី',
    customerRole: 'អតិថិជន / Customer',
    profileSave: 'រក្សាទុកប្រវត្តិរូប',
    profileCancel: 'បោះបង់',
    passwordSection: 'ផ្លាស់ប្តូរពាក្យសម្ងាត់',
    currentPassword: 'ពាក្យសម្ងាត់បច្ចុប្បន្ន',
    currentPasswordPlaceholder: 'បញ្ចូលពាក្យសម្ងាត់បច្ចុប្បន្ន',
    newPassword: 'ពាក្យសម្ងាត់ថ្មី',
    newPasswordPlaceholder: 'អក្សរធំ អក្សរតូច និងលេខ',
    confirmNewPassword: 'បញ្ជាក់ពាក្យសម្ងាត់ថ្មី',
    confirmPasswordPlaceholder: 'បញ្ចូលពាក្យសម្ងាត់ថ្មីម្តងទៀត',
    updatePassword: 'ធ្វើបច្ចុប្បន្នភាពពាក្យសម្ងាត់',
    profileUpdated: 'បានធ្វើបច្ចុប្បន្នភាពប្រវត្តិរូប',
    passwordChanged: 'បានផ្លាស់ប្តូរពាក្យសម្ងាត់',
    profileLoadFailed: 'មិនអាចផ្ទុកប្រវត្តិរូបបានទេ',
    avatarUnsupported: 'សូមប្រើរូបភាព JPG, PNG ឬ WebP',
    avatarTooLarge: 'រូបថតត្រូវមានទំហំ 5 MB ឬតិចជាងនេះ',
    passwordRequirements: 'យ៉ាងតិច ៦ តួអក្សរ និងមានអក្សរធំ អក្សរតូច និងលេខ។',
    profileInvalid: 'សូមពិនិត្យឈ្មោះ លេខទូរសព្ទ ខេត្ត និងអាសយដ្ឋាន។',
    passwordMismatch: 'ពាក្យសម្ងាត់ថ្មីមិនត្រូវគ្នាទេ',
    currentPasswordInvalid: 'ពាក្យសម្ងាត់បច្ចុប្បន្នមិនត្រឹមត្រូវទេ',
    profileSaveFailed: 'មិនអាចរក្សាទុកប្រវត្តិរូបបានទេ',
    passwordSaveFailed: 'មិនអាចផ្លាស់ប្តូរពាក្យសម្ងាត់បានទេ',
    currentSnapshot: 'ស្ថានភាពបច្ចុប្បន្ន',
    loanOverview: 'ទិដ្ឋភាពកម្ចី',
    totalVsPaid: 'ប្រៀបធៀបប្រាក់ត្រូវសង និងប្រាក់បានបង់',
    allTime: 'ទាំងអស់',
    total: 'សរុប',
    upcomingPayments: 'ការទូទាត់ជិតដល់',
    recentTransactions: 'ប្រតិបត្តិការថ្មីៗ',
    loanStatus: 'ស្ថានភាពកម្ចី',
    paidLabel: 'បានបង់',
    pendingLabel: 'រង់ចាំ',
    overdueLabel: 'ហួសកំណត់',
    paymentReceived: 'បានទទួលការទូទាត់',
    newLoanApproved: 'បានអនុម័តកម្ចីថ្មី',
    paymentOverdue: 'ការទូទាត់ហួសកំណត់',
    noTransactions: 'មិនទាន់មានប្រតិបត្តិការនៅឡើយទេ',
    noUpcomingPayments: 'មិនមានការទូទាត់ជិតដល់ទេ',
    noLoanHistory: 'មិនទាន់មានទិន្នន័យតារាងបង់ប្រាក់ទេ',
    monthlyPayment: 'ការទូទាត់ប្រចាំខែ',
    applyPromoTitle: 'ពង្រីកអនាគតរបស់អ្នកជាមួយ LOAN TRACKER',
    applyPromoText: 'កម្ចីឆ្លាតវៃ។ លក្ខខណ្ឌបត់បែន។ ជីវិតកាន់តែប្រសើរ។',
    applyPromoButton: 'ស្នើសុំកម្ចីថ្មី',
    detailsTitle: 'ព័ត៌មានលម្អិតកម្ចីរបស់អ្នក',
    viewAll: 'មើលទាំងអស់',
    statusBreakdown: 'សមាមាត្រស្ថានភាព',
    selectLoan: 'ជ្រើសរើសកម្ចី',
    showFull: 'បង្ហាញតាមកិច្ចសន្យា',
    show12: 'បង្ហាញ ១-១២ ខែ',
    payNow: 'បង់ប្រាក់សងឥឡូវនេះ',
    requestLoan: 'ស្នើសុំកម្ចី',
    noLoansTitle: 'អ្នកមិនទាន់មានកម្ចីសកម្មនៅឡើយទេ',
    noLoansDesc: 'ស្នើសុំកម្ចីថ្មីដើម្បីឲ្យគណនេយ្យករនៃខេត្ត/សាខារបស់អ្នកពិនិត្យ និងទាក់ទងអ្នក។',
    emptySchedule: 'មិនទាន់មានតារាងបង់ប្រាក់ទេ',
    emptyReceipts: 'មិនទាន់មានប្រវត្តិទូទាត់ប្រាក់ទេ',
    submittedRequests: 'សំណើកម្ចីដែលបានបញ្ជូន',
    requestNumber: 'លេខសំណើ',
    requestAmount: 'ចំនួនទឹកប្រាក់',
    requestTerm: 'រយៈពេល',
    requestStatus: 'ស្ថានភាព',
    requestDate: 'ថ្ងៃបញ្ជូន',
    noRequests: 'មិនទាន់មានសំណើកម្ចី',
    requestPhone: 'លេខទូរសព្ទ',
    preferredCo: 'ជ្រើសរើសបុគ្គលិក CO',
    autoAssign: 'Auto-assign / ក្រុមហ៊ុនចាត់ចែង',
    customerProvince: 'ជ្រើសរើសខេត្ត-រាជធានី',
    customerDistrict: 'អាសយដ្ឋាន (ស្រុក/ខណ្ឌ)',
    allProvinces: 'គ្រប់ខេត្តទាំងអស់',
    nearbyCOs: 'CO នៅជិតទីតាំងរបស់អ្នក (Nearby COs)',
    noNearbyCOs: 'សូមជ្រើសរើសខេត្ត ឬស្រុក ដើម្បីស្វែងរក CO នៅជិតអ្នក។',
    selectCO: 'ជ្រើសរើស CO',
    principal: 'ប្រាក់ដើម',
    paid: 'បានសងសរុប',
    remaining: 'សមតុល្យនៅសល់',
    nextDue: 'ថ្ងៃត្រូវបង់បន្ទាប់',
    noDue: 'គ្មានការទូទាត់ជិតដល់',
    loanCode: 'លេខកូដកម្ចី',
    assignedOfficer: 'បុគ្គលិកឥណទានទទួលបន្ទុក',
    schedule: 'តារាងបង់ប្រាក់ប្រចាំខែ',
    scheduleHint: 'ការប្រាក់ថេរ',
    month: 'ខែទី',
    dueDate: 'ថ្ងៃត្រូវបង់',
    interest: 'ការប្រាក់',
    totalDue: 'ត្រូវបង់សរុប',
    balance: 'សមតុល្យ',
    status: 'ស្ថានភាព',
    paidStatus: 'បានបង់',
    dueSoon: 'ជិតដល់',
    overdue: 'ហួសកំណត់',
    upcoming: 'មិនទាន់ដល់',
    receipts: 'បង្កាន់ដៃទូទាត់ប្រាក់',
    noReceipts: 'មិនទាន់មានប្រវត្តិទូទាត់នៅឡើយទេ',
    pending: 'រង់ចាំបញ្ជាក់',
    approved: 'បានអនុម័ត',
    rejected: 'បានបដិសេធ',
    print: 'បោះពុម្ព',
    viewProof: 'មើលរូបភាពបញ្ជាក់ការទូទាត់',
    requestPending: 'សំណើកម្ចីដែលកំពុងរង់ចាំ',
    requestApproved: 'សំណើកម្ចីបានអនុម័ត',
    requestRejected: 'សំណើកម្ចីត្រូវបានបដិសេធ',
    requestCancelled: 'សំណើកម្ចីបានបោះបង់',
    waitingCoReview: 'រង់ចាំ CO ពិនិត្យ',
    waitingAccountantReview: 'រង់ចាំអ្នកគណនេយ្យពិនិត្យ',
    accountantApprovedWaitingDisbursement: 'អ្នកគណនេយ្យបានអនុម័ត - រង់ចាំ CO ទម្លាក់ប្រាក់',
    waitingOwnerApproval: 'រង់ចាំ Owner អនុម័ត',
    ownerApprovedWaitingDisbursement: 'Owner បានអនុម័ត - រង់ចាំ CO ទម្លាក់ប្រាក់',
    disbursed: 'បានបញ្ចេញប្រាក់',
    pendingOwnerVerification: 'រង់ចាំ Owner ពិនិត្យលុយចូលកុង',
    ownerVerifiedWaitingCo: 'Owner បានផ្ទៀងផ្ទាត់ - រង់ចាំ CO អនុម័ត',
    submitted: 'បានបញ្ជូន',
    requestTitle: 'ស្នើសុំកម្ចីថ្មី',
    requestIntro: 'បំពេញព័ត៌មានខាងក្រោម។ សំណើរបស់អ្នកនឹងត្រូវបានបញ្ជូនទៅគណនេយ្យករនៃខេត្ត/សាខាដែលអ្នកបានជ្រើសរើស។',
    amount: 'ចំនួនទឹកប្រាក់ស្នើសុំ',
    fullName: 'ឈ្មោះពេញ',
    borrowDate: 'ថ្ងៃខែដែលខ្ចី',
    repaymentDate: 'ថ្ងៃខែត្រូវសង',
    repaymentDateInvalid: 'ថ្ងៃសងត្រូវតែនៅក្រោយថ្ងៃខ្ចី។',
    loanReason: 'មូលហេតុនៃការខ្ចី',
    borrowerIdCard: 'អត្តសញ្ញាណប័ណ្ណអ្នកខ្ចី',
    borrowerIdNumberLabel: 'លេខអត្តសញ្ញាណប័ណ្ណ (ជាជម្រើស)',
    borrowerIdNumberPlaceholder: 'បញ្ចូលលេខអត្តសញ្ញាណប័ណ្ណ',
    uploadIdCard: 'បង្ហោះរូបភាព/ឯកសារអត្តសញ្ញាណប័ណ្ណ',
    idCardHint: 'ត្រូវបង្ហោះរូបភាព ឬ PDF នៃអត្តសញ្ញាណប័ណ្ណ។ អាចបញ្ចូលលេខបន្ថែមបាន។',
    unsupportedDocument: 'សូមប្រើឯកសារ PNG, JPEG, WebP ឬ PDF។',
    documentTooLarge: 'ឯកសារនីមួយៗមិនអាចធំជាង 10 MB បានទេ។',
    tier1: 'កម្រិតទី ១៖ ក្រោម $500',
    tier2: 'កម្រិតទី ២៖ ចាប់ពី $500 ដល់ក្រោម $5,000',
    tier3: 'កម្រិតទី ៣៖ ចាប់ពី $5,000 ឡើងទៅ',
    tierRequiredCommon: 'ត្រូវបង្ហោះអត្តសញ្ញាណប័ណ្ណអ្នកខ្ចី។',
    tierRequiredDocuments: 'ត្រូវការ៖ សំបុត្រកំណើត និងឯកសារបញ្ចាំ (ប្លង់ផ្ទះ/ដី)',
    tierRequiredGuarantor: 'ត្រូវការ៖ ព័ត៌មានអ្នកធានា និងអត្តសញ្ញាណប័ណ្ណអ្នកធានា',
    birthCertificate: 'សំបុត្របញ្ជាក់កំណើត',
    collateralType: 'ប្រភេទទ្រព្យបញ្ចាំ (ផ្ទះ/ដី)',
    collateralDocument: 'ប្លង់ផ្ទះ ឬប្លង់ដី',
    guarantorName: 'ឈ្មោះអ្នកធានា',
    guarantorPhone: 'លេខទូរស័ព្ទអ្នកធានា',
    guarantorId: 'អត្តសញ្ញាណប័ណ្ណអ្នកធានា',
    guarantorIdNumber: 'លេខអត្តសញ្ញាណប័ណ្ណអ្នកធានា',
    amountPlaceholder: 'បញ្ចូលចំនួនទឹកប្រាក់',
    fullNamePlaceholder: 'បញ្ចូលឈ្មោះពេញ',
    termPlaceholder: 'ឧ. ១២',
    phonePlaceholder: 'បញ្ចូលលេខទូរស័ព្ទ',
    districtPlaceholder: 'បញ្ចូលស្រុក/ខណ្ឌ',
    loanReasonPlaceholder: 'សូមពន្យល់ពីមូលហេតុខ្ចីប្រាក់',
    collateralTypePlaceholder: 'ឧ. ប្លង់ដី ឬប្លង់ផ្ទះ',
    guarantorNamePlaceholder: 'បញ្ចូលឈ្មោះអ្នកធានា',
    guarantorPhonePlaceholder: 'បញ្ចូលលេខទូរស័ព្ទអ្នកធានា',
    currencyUsd: 'ដុល្លារអាមេរិក (USD)',
    currencyKhr: 'រៀលខ្មែរ (KHR)',
    birthCertificateHint: 'បង្ហោះសំបុត្របញ្ជាក់កំណើតជារូបភាព ឬ PDF។',
    collateralDocumentHint: 'បង្ហោះប្លង់ផ្ទះ ឬដីជារូបភាព ឬ PDF។',
    guarantorIdHint: 'ត្រូវបង្ហោះរូបភាព ឬ PDF នៃអត្តសញ្ញាណប័ណ្ណអ្នកធានា។',
    currency: 'រូបិយប័ណ្ណ',
    term: 'រយៈពេលខ្ចី (ខែ)',
    purpose: 'គោលបំណងប្រើប្រាស់',
    notes: 'កំណត់ចំណាំបន្ថែម',
    cancel: 'បោះបង់',
    submitRequest: 'បញ្ជូនសំណើ',
    paymentTitle: 'បង់ប្រាក់សងឥឡូវនេះ',
    paymentAmount: 'ចំនួនទឹកប្រាក់',
    paymentMethod: 'វិធីទូទាត់',
    paymentRef: 'លេខយោងប្រតិបត្តិការ',
    paymentProof: 'រូបភាពវិក្កយបត្រវេរប្រាក់',
    paymentInstructionsTitle: 'ព័ត៌មានគណនីធនាគារផ្លូវការរបស់ Owner',
    paymentInstructionsMissing: 'Owner មិនទាន់បានកំណត់ព័ត៌មានធនាគារផ្លូវការទេ។ សូមទាក់ទង Admin មុនពេលផ្ទេរប្រាក់។',
    bankName: 'ធនាគារ',
    bankAccountName: 'ឈ្មោះគណនី',
    bankAccountNumber: 'លេខគណនី',
    bankQr: 'ស្កេន QR ផ្លូវការរបស់ Owner ដើម្បីទូទាត់ប្រាក់',
    digitalDisbursement: 'ឌីជីថល / ផ្ទេរតាម QR ឬធនាគារ',
    inPersonDisbursement: 'ជួបផ្ទាល់ / ប្រគល់សាច់ប្រាក់',
    disbursementMethod: 'វិធីទទួលប្រាក់កម្ចី',
    borrowerBankAccount: 'ឈ្មោះធនាគារ និងលេខគណនីរបស់អ្នក',
    borrowerBankQr: 'បង្ហោះ QR ធនាគាររបស់អ្នក (ជាជម្រើស)',
    meetingLocation: 'ទីតាំងជួបប្រគល់សាច់ប្រាក់',
    meetingNote: 'កំណត់ចំណាំទីតាំង/ពេលវេលា',
    receiptRequired: 'សូមបង្ហោះរូបភាពបង្កាន់ដៃទូទាត់ប្រាក់',
    submitPayment: 'បញ្ជូនការទូទាត់',
    loading: 'កំពុងផ្ទុក...',
    error: 'មានកំហុសកើតឡើង',
    requestSuccess: 'សំណើកម្ចីបានបញ្ជូនដោយជោគជ័យ',
    paymentSuccess: 'ការទូទាត់បានបញ្ជូនរង់ចាំការបញ្ជាក់',
    overdueNotice: 'ការបង់ប្រាក់ហួសកំណត់',
    dueSoonNotice: 'ការបង់ប្រាក់នឹងដល់កំណត់'
  },
  en: {
    overview: 'My Loan Overview',
    welcome: 'Hello',
    subtitle: 'Review your balances, upcoming payments, and repayment history',
    welcomeBack: 'Welcome Back, {name}!',
    welcomeSubtitle: 'Manage your loans easily with LOAN TRACKER',
    totalLoans: 'Total Loans',
    paidAmount: 'Paid Amount',
    pendingApplications: 'Pending',
    overduePayments: 'Overdue',
    paymentReminderHeading: 'Upcoming payment reminder',
    amountDue: 'Amount due (principal + interest)',
    daysRemaining: 'days remaining',
    notificationHeading: 'Notifications',
    markRead: 'Mark as read',
    markAllRead: 'Mark all as read',
    noNotifications: 'No new notifications',
    notificationError: 'Could not load notifications',
    justNow: 'just now',
    minutesAgo: 'mins ago',
    hoursAgo: 'hrs ago',
    daysAgo: 'days ago',
    reminderPayNow: 'Pay Now',
    profileTitle: 'Profile Settings',
    profilePhotoChoose: 'Change Photo',
    profilePhotoRemove: 'Remove Photo',
    profilePhotoHint: 'JPG, PNG, or WebP — up to 5 MB',
    profilePhotoRegion: 'Profile photo',
    profileFullName: 'Full Name',
    profileFullNamePlaceholder: 'Enter your full name',
    profilePhone: 'Phone Number',
    profilePhonePlaceholder: 'Enter your phone number',
    profileEmail: 'Email (read-only)',
    profileProvince: 'Province',
    profileProvincePlaceholder: 'Enter your province',
    profileAddress: 'Address',
    profileAddressPlaceholder: 'Enter your address',
    profileRole: 'Role',
    customerRole: 'អតិថិជន / Customer',
    profileSave: 'Save Profile',
    profileCancel: 'Cancel',
    passwordSection: 'Change Password',
    currentPassword: 'Current Password',
    currentPasswordPlaceholder: 'Enter your current password',
    newPassword: 'New Password',
    newPasswordPlaceholder: 'Use uppercase, lowercase, and a number',
    confirmNewPassword: 'Confirm New Password',
    confirmPasswordPlaceholder: 'Enter the new password again',
    updatePassword: 'Update Password',
    profileUpdated: 'Profile updated successfully',
    passwordChanged: 'Password changed successfully',
    profileLoadFailed: 'Unable to load your profile',
    avatarUnsupported: 'Choose a JPG, PNG, or WebP image',
    avatarTooLarge: 'Profile photos must be 5 MB or smaller',
    passwordRequirements: 'Use at least 6 characters, including uppercase and lowercase letters and a number.',
    profileInvalid: 'Check the name, phone number, province, and address.',
    passwordMismatch: 'The new passwords do not match',
    currentPasswordInvalid: 'Your current password is incorrect',
    profileSaveFailed: 'Unable to save your profile',
    passwordSaveFailed: 'Unable to change your password',
    currentSnapshot: 'Current snapshot',
    loanOverview: 'Loan Overview',
    totalVsPaid: 'Scheduled amount vs paid',
    allTime: 'All',
    total: 'Total',
    upcomingPayments: 'Upcoming Payments',
    recentTransactions: 'Recent Transactions',
    loanStatus: 'Loan Status',
    paidLabel: 'Paid',
    pendingLabel: 'Pending',
    overdueLabel: 'Overdue',
    paymentReceived: 'Payment Received',
    newLoanApproved: 'New Loan Approved',
    paymentOverdue: 'Payment Overdue',
    noTransactions: 'No recent transactions yet',
    noUpcomingPayments: 'No upcoming payments',
    noLoanHistory: 'No repayment schedule data yet',
    monthlyPayment: 'Monthly Payment',
    applyPromoTitle: 'Grow Your Future with LOAN TRACKER',
    applyPromoText: 'Smart Loan. Flexible Terms. Better Life.',
    applyPromoButton: 'Apply New Loan',
    detailsTitle: 'Your Loan Details',
    viewAll: 'View All',
    statusBreakdown: 'Status breakdown',
    selectLoan: 'Select Loan',
    showFull: 'Contract Schedule',
    show12: 'Show 1-12 Months',
    payNow: 'Pay Now',
    requestLoan: 'Request a Loan',
    noLoansTitle: "You don't have any active loans yet",
    noLoansDesc: 'Submit a new loan request for the Accountant assigned to your province/branch to review and contact you.',
    emptySchedule: 'No repayment schedule is available yet',
    emptyReceipts: 'No payment history is available yet',
    submittedRequests: 'My Submitted Loan Requests',
    requestNumber: 'Request No.',
    requestAmount: 'Amount',
    requestTerm: 'Term',
    requestStatus: 'Status',
    requestDate: 'Submitted',
    noRequests: 'No loan requests submitted',
    requestPhone: 'Phone Number',
    preferredCo: 'Preferred Credit Officer',
    autoAssign: 'Auto-assign / ក្រុមហ៊ុនចាត់ចែង',
    customerProvince: 'Select Province / Capital',
    customerDistrict: 'Address (District / Khan)',
    allProvinces: 'All Provinces',
    nearbyCOs: 'Nearby Credit Officers',
    noNearbyCOs: 'Choose a province or district to find nearby Credit Officers.',
    selectCO: 'Select CO',
    principal: 'Principal',
    paid: 'Total Paid',
    remaining: 'Remaining Balance',
    nextDue: 'Next Due Date',
    noDue: 'No upcoming payment',
    loanCode: 'Loan Code',
    assignedOfficer: 'Assigned Credit Officer',
    schedule: 'Monthly Repayment Schedule',
    scheduleHint: 'Flat interest',
    month: 'Month',
    dueDate: 'Due Date',
    interest: 'Interest',
    totalDue: 'Total Due',
    balance: 'Balance',
    status: 'Status',
    paidStatus: 'Paid',
    dueSoon: 'Due Soon',
    overdue: 'Overdue',
    upcoming: 'Upcoming',
    receipts: 'Payment Receipts',
    noReceipts: 'No payment history yet',
    pending: 'Pending confirmation',
    approved: 'Approved',
    rejected: 'Rejected',
    print: 'Print',
    viewProof: 'View transfer proof',
    requestPending: 'Pending loan request',
    requestApproved: 'Approved loan request',
    requestRejected: 'Rejected loan request',
    requestCancelled: 'Cancelled loan request',
    waitingCoReview: 'Waiting for CO review',
    waitingAccountantReview: 'Waiting for Accountant review',
    accountantApprovedWaitingDisbursement: 'Accountant approved - waiting for CO disbursement',
    waitingOwnerApproval: 'Waiting for Owner approval',
    ownerApprovedWaitingDisbursement: 'Owner approved - waiting for CO disbursement',
    disbursed: 'Funds disbursed',
    pendingOwnerVerification: 'Waiting for Owner to verify funds received',
    ownerVerifiedWaitingCo: 'Owner verified - waiting for CO approval',
    submitted: 'Submitted',
    requestTitle: 'Apply for New Loan',
    requestIntro: 'Complete the form below. Your request will be sent to the Accountant assigned to your selected province/branch.',
    amount: 'Requested Loan Amount',
    fullName: 'Full Name',
    borrowDate: 'Borrow Date',
    repaymentDate: 'Repayment Due Date',
    repaymentDateInvalid: 'Repayment due date must be after the borrow date.',
    loanReason: 'Loan Reason / Purpose',
    borrowerIdCard: 'Borrower National ID Card',
    borrowerIdNumberLabel: 'National ID card number (optional)',
    borrowerIdNumberPlaceholder: 'Enter the national ID card number',
    uploadIdCard: 'Upload ID card image/PDF',
    idCardHint: 'Upload an image or PDF of the borrower ID card. The ID number is optional.',
    unsupportedDocument: 'Choose a PNG, JPEG, WebP, or PDF document.',
    documentTooLarge: 'Each document must be 10 MB or smaller.',
    tier1: 'Tier 1: Below $500',
    tier2: 'Tier 2: $500 to under $5,000',
    tier3: 'Tier 3: $5,000 and above',
    tierRequiredCommon: 'Upload the borrower national ID card.',
    tierRequiredDocuments: 'Required: birth certificate and collateral document (house/land title)',
    tierRequiredGuarantor: 'Required: guarantor details and guarantor ID card',
    birthCertificate: 'Birth Certificate',
    collateralType: 'Collateral Type (House/Land)',
    collateralDocument: 'House or Land Title Document',
    guarantorName: 'Guarantor Name',
    guarantorPhone: 'Guarantor Phone',
    guarantorId: 'Guarantor National ID Card',
    guarantorIdNumber: 'Guarantor National ID Card Number',
    amountPlaceholder: 'Enter the requested amount',
    fullNamePlaceholder: 'Enter your full name',
    termPlaceholder: 'e.g. 12',
    phonePlaceholder: 'Enter your phone number',
    districtPlaceholder: 'Enter your district',
    loanReasonPlaceholder: 'Explain why you need the loan',
    collateralTypePlaceholder: 'e.g. Land title or house title',
    guarantorNamePlaceholder: 'Enter the guarantor name',
    guarantorPhonePlaceholder: 'Enter the guarantor phone number',
    currencyUsd: 'US Dollar (USD)',
    currencyKhr: 'Cambodian Riel (KHR)',
    birthCertificateHint: 'Upload a birth certificate image or PDF.',
    collateralDocumentHint: 'Upload a land or house title image or PDF.',
    guarantorIdHint: 'Upload an image or PDF of the guarantor ID card.',
    currency: 'Currency',
    term: 'Loan Term (months)',
    purpose: 'Purpose of Loan',
    notes: 'Additional Notes',
    cancel: 'Cancel',
    submitRequest: 'Submit Request',
    paymentTitle: 'Pay Now',
    paymentAmount: 'Payment Amount',
    paymentMethod: 'Payment Method',
    paymentRef: 'Transaction Reference',
    paymentProof: 'Transfer Receipt Image',
    paymentInstructionsTitle: 'Official Owner bank account',
    paymentInstructionsMissing: 'Official bank details have not been configured by the Owner. Contact the administrator before sending money.',
    bankName: 'Bank',
    bankAccountName: 'Account name',
    bankAccountNumber: 'Account number',
    bankQr: 'Scan the Owner’s official QR code to pay',
    digitalDisbursement: 'Digital / Bank QR Transfer',
    inPersonDisbursement: 'In-Person / Direct Cash Handover',
    disbursementMethod: 'Loan disbursement method',
    borrowerBankAccount: 'Your bank name and account number',
    borrowerBankQr: 'Upload your bank QR code (optional)',
    meetingLocation: 'Cash handover meeting location',
    meetingNote: 'Location/time notes',
    receiptRequired: 'Upload your payment receipt image',
    submitPayment: 'Submit Payment',
    loading: 'Loading...',
    error: 'Something went wrong',
    requestSuccess: 'Loan request submitted successfully',
    paymentSuccess: 'Payment submitted and awaiting confirmation',
    overdueNotice: 'Payment is overdue',
    dueSoonNotice: 'Payment is due soon'
  }
};

const lang = () => I18n.lang;
const text = key => copy[lang()]?.[key] || copy.en[key] || key;
const money = (value, currency) => {
  const amount = Number(value || 0);
  const options = currency === 'KHR'
    ? { minimumFractionDigits: 0, maximumFractionDigits: 0 }
    : { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  return `${currency === 'KHR' ? '៛' : '$'}${amount.toLocaleString('en-US', options)}`;
};
const formatDate = value => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString(lang() === 'km' ? 'km-KH' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};
let customerChartRange = '6';

function mountPortalContent() {
  document.getElementById('pageContent').innerHTML = `
    <section class="customer-tab" id="overviewView" data-view="overview">
      <section class="customer-payment-reminders" id="paymentReminderBanner" aria-labelledby="paymentReminderHeading" hidden>
        <h2 id="paymentReminderHeading"></h2>
        <div class="customer-payment-reminder-list" id="paymentReminderList"></div>
      </section>
      <div class="welcome-hero hero-banner customer-welcome-hero" role="img" aria-label="${esc(text('welcomeBack'))}">
        <div class="welcome-hero-copy welcome-hero-banner-copy">
          <span class="welcome-accent"></span>
          <div><h1 id="portalWelcome"></h1><p id="portalSubtitle"></p></div>
        </div>
      </div>

      <section class="customer-summary-grid" aria-label="Loan summary">
        <article class="customer-summary-card">
          <span class="customer-summary-icon navy">${icon('wallet')}</span>
          <div class="customer-summary-copy"><span id="summaryLoansLabel"></span><strong id="summaryLoansValue">0</strong><small id="summaryLoansTrend"></small></div>
        </article>
        <article class="customer-summary-card">
          <span class="customer-summary-icon teal">${icon('check')}</span>
          <div class="customer-summary-copy"><span id="summaryPaidLabel"></span><strong id="summaryPaidValue">$0.00</strong><small id="summaryPaidTrend"></small></div>
        </article>
        <article class="customer-summary-card">
          <span class="customer-summary-icon amber">${icon('clock')}</span>
          <div class="customer-summary-copy"><span id="summaryPendingLabel"></span><strong id="summaryPendingValue">0</strong><small id="summaryPendingTrend"></small></div>
        </article>
        <article class="customer-summary-card">
          <span class="customer-summary-icon crimson">${icon('alert')}</span>
          <div class="customer-summary-copy"><span id="summaryOverdueLabel"></span><strong id="summaryOverdueValue">0</strong><small id="summaryOverdueTrend"></small></div>
        </article>
      </section>

      <section class="customer-overview-grid">
        <article class="card customer-chart-card">
          <div class="customer-card-heading">
            <div><h2 id="loanOverviewTitle"></h2><p id="loanOverviewSubtitle"></p></div>
            <div class="chart-range-switch" role="group" aria-label="Chart range">
              <button type="button" class="active" data-chart-range="6">6M</button>
              <button type="button" data-chart-range="12">1Y</button>
              <button type="button" data-chart-range="all" id="chartRangeAll"></button>
            </div>
          </div>
          <div class="customer-chart-frame">
            <div class="chart-floating-tooltip"><span id="chartTotalLabel"></span><strong id="chartTotalValue">$0.00</strong></div>
            <div class="customer-chart" id="loanOverviewChart" role="img"></div>
          </div>
          <div class="customer-chart-legend"><span><i class="legend-total"></i><span id="chartLegendTotal"></span></span><span><i class="legend-paid"></i><span id="chartLegendPaid"></span></span></div>
        </article>
        <article class="card upcoming-card">
          <div class="customer-card-heading"><h2 id="upcomingPaymentsTitle"></h2><button class="text-link" type="button" id="upcomingViewAll"></button></div>
          <div class="upcoming-payment-list" id="upcomingPayments"></div>
        </article>
      </section>

      <section class="customer-lower-grid">
        <article class="card recent-card">
          <div class="customer-card-heading"><h2 id="recentTransactionsTitle"></h2><button class="text-link" type="button" id="recentViewAll"></button></div>
          <div class="recent-transaction-list" id="recentTransactions"></div>
        </article>
        <article class="card status-card">
          <div class="customer-card-heading"><h2 id="loanStatusTitle"></h2></div>
          <div class="status-chart-layout">
            <div class="status-donut" id="statusDonut"><div><strong id="statusPaidPercent">0%</strong><span id="statusPaidLabel"></span></div></div>
            <div class="status-legend" id="statusLegend"></div>
          </div>
        </article>
        <article class="customer-promo-card">
          <div class="promo-mark">${icon('wallet')}<span>LOAN TRACKER</span></div>
          <h2 id="applyPromoTitle"></h2><p id="applyPromoText"></p>
          <button type="button" class="promo-cta" id="promoApplyLoanBtn"></button>
        </article>
      </section>

      <h2 class="customer-details-heading" id="loanDetailsTitle"></h2>
      <div class="portal-toolbar card" id="portalToolbar" hidden>
        <div class="form-group">
          <label id="selectLoanLabel" for="loanSelect"></label>
          <select class="form-control" id="loanSelect"></select>
        </div>
        <div class="portal-actions">
          <button class="btn btn-secondary" type="button" id="toggleScheduleBtn"></button>
          <button class="btn btn-success" type="button" id="payNowBtn"></button>
        </div>
      </div>

      <div class="card portal-empty" id="noLoansState" hidden>
        <div class="portal-empty-icon">📭</div>
        <h2 id="noLoansTitle"></h2>
        <p id="noLoansDescription"></p>
        <button class="btn" type="button" id="emptyRequestBtn"></button>
      </div>

      <div id="loanContent" hidden>
        <div class="reminder" id="reminderBanner" hidden></div>
        <section class="card portal-panel" aria-labelledby="loanCode">
          <div class="loan-heading">
            <div>
              <div class="loan-code" id="loanCode"></div>
              <div class="loan-meta" id="loanMeta"></div>
            </div>
            <span id="loanStatus"></span>
          </div>
          <div class="portal-kpis">
            <div class="card portal-kpi">
              <div class="portal-kpi-label" id="principalLabel"></div>
              <div class="portal-kpi-value" id="principalValue"></div>
            </div>
            <div class="card portal-kpi">
              <div class="portal-kpi-label" id="paidLabel"></div>
              <div class="portal-kpi-value" id="paidValue"></div>
            </div>
            <div class="card portal-kpi">
              <div class="portal-kpi-label" id="remainingLabel"></div>
              <div class="portal-kpi-value" id="remainingValue"></div>
            </div>
            <div class="card portal-kpi">
              <div class="portal-kpi-label" id="nextDueLabel"></div>
              <div class="portal-kpi-value" id="nextDueValue"></div>
              <div class="portal-kpi-sub" id="nextDueSub"></div>
            </div>
          </div>
          <div class="flex-gap" style="justify-content:space-between">
            <span class="text-muted" id="loanProgressLabel"></span>
            <div class="progress" style="flex:1;max-width:520px">
              <div class="progress-bar green" id="loanProgress"></div>
            </div>
          </div>
        </section>
        <div class="portal-grid">
          <section class="card portal-panel">
            <h2 id="scheduleTitle"></h2>
            <p class="text-muted" id="scheduleHint"></p>
          </section>
          <section class="card portal-panel">
            <h2 id="assignedOfficerTitle"></h2>
            <div class="cell-name" id="officerName"></div>
            <div class="cell-sub" id="officerPhone"></div>
            <a class="btn btn-secondary btn-sm mt" id="officerCall" href="#"></a>
          </section>
        </div>
      </div>

      <section class="card request-table-card" id="submittedRequestsCard">
        <div class="card-header"><h3 id="submittedRequestsTitle"></h3></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th id="requestNumberHeader"></th>
                <th id="requestAmountHeader"></th>
                <th id="requestTermHeader"></th>
                <th id="requestStatusHeader"></th>
                <th id="requestDateHeader"></th>
              </tr>
            </thead>
            <tbody id="requestTableBody"></tbody>
          </table>
        </div>
      </section>
    </section>

    <section class="customer-tab" id="scheduleView" data-view="schedule" hidden>
      <div class="portal-hero">
        <div><h1 id="schedulePageTitle"></h1><p id="schedulePageSubtitle"></p></div>
      </div>
      <section class="card schedule-card">
        <div class="card-header"><h3 id="scheduleCardTitle"></h3></div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th id="scheduleMonth"></th>
                <th id="scheduleDueDate"></th>
                <th id="schedulePrincipal"></th>
                <th id="scheduleInterest"></th>
                <th id="scheduleTotal"></th>
                <th id="schedulePaid"></th>
                <th id="scheduleBalance"></th>
                <th id="scheduleStatus"></th>
              </tr>
            </thead>
            <tbody id="scheduleBody"></tbody>
          </table>
        </div>
        <div class="table-empty" id="scheduleEmpty" hidden></div>
      </section>
    </section>

    <section class="customer-tab" id="receiptsView" data-view="receipts" hidden>
      <div class="portal-hero">
        <div><h1 id="receiptsPageTitle"></h1><p id="receiptsPageSubtitle"></p></div>
      </div>
      <section class="card portal-panel">
        <h2 id="receiptsTitle"></h2>
        <div id="receiptsContainer"></div>
        <div class="table-empty" id="receiptsEmpty" hidden></div>
      </section>
    </section>

    <section class="customer-tab" id="applyView" data-view="apply" hidden>
      <div class="portal-hero">
        <div><h1 id="loanRequestTitle"></h1><p id="loanRequestIntro"></p></div>
      </div>
      <section class="card application-card">
        <form id="loanRequestForm">
          <div class="form-group">
            <label id="requestFullNameLabel" for="requestFullName"></label>
            <input class="form-control" id="requestFullName" name="full_name" type="text" maxlength="255" required>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label id="requestAmountLabel" for="requestAmount">ចំនួនទឹកប្រាក់ស្នើសុំ <span class="req">*</span></label>
              <input class="form-control" id="requestAmount" name="amount" type="number" min="1" step="0.01" required>
            </div>
            <div class="form-group">
              <label id="requestCurrencyLabel" for="requestCurrency">រូបិយប័ណ្ណ</label>
              <select class="form-control" id="requestCurrency" name="currency">
                <option id="requestCurrencyUsdOption" value="USD">USD</option>
                <option id="requestCurrencyKhrOption" value="KHR">KHR</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label id="requestTermLabel" for="requestTerm">រយៈពេលខ្ចី <span class="req">*</span></label>
              <input class="form-control" id="requestTerm" name="term_months" type="number" min="1" max="120" required>
            </div>
            <div class="form-group">
              <label id="requestPhoneLabel" for="requestPhone">លេខទូរស័ព្ទ <span class="req">*</span></label>
              <input class="form-control" id="requestPhone" name="phone" type="tel" required>
            </div>
            <div class="form-group">
              <label id="requestBorrowDateLabel" for="requestBorrowDate"></label>
              <input class="form-control" id="requestBorrowDate" name="borrow_date" type="date" required>
            </div>
            <div class="form-group">
              <label id="requestRepaymentDateLabel" for="requestRepaymentDate"></label>
              <input class="form-control" id="requestRepaymentDate" name="repayment_date" type="date" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label id="requestProvinceLabel" for="requestProvince"></label>
              <select class="form-control" id="requestProvince" name="province"></select>
            </div>
            <div class="form-group">
              <label id="requestDistrictLabel" for="requestDistrict"></label>
              <input class="form-control" id="requestDistrict" name="address" list="districtSuggestions" maxlength="100">
              <datalist id="districtSuggestions"></datalist>
            </div>
          </div>
          <div class="form-group">
            <label id="requestCoLabel" for="requestCo">ជ្រើសរើសបុគ្គលិក CO (Preferred Credit Officer)</label>
            <select class="form-control" id="requestCo" name="co_id">
              <option id="requestCoOption" value="">Auto-assign / ក្រុមហ៊ុនចាត់ចែង</option>
            </select>
          </div>
          <div class="nearby-co-card" id="nearbyCoPreview" aria-live="polite"></div>
          <div class="form-group">
            <label id="requestPurposeLabel" for="requestPurpose"></label>
            <textarea class="form-control" id="requestPurpose" name="reason" rows="3" maxlength="2000" required></textarea>
          </div>
          <div class="form-group">
            <label id="requestNotesLabel" for="requestNotes">កំណត់ចំណាំបន្ថែម</label>
            <textarea class="form-control" id="requestNotes" name="notes" rows="2"></textarea>
          </div>
          <div class="customer-loan-tier-notice" id="requestTierNotice" role="status" aria-live="polite">
            <strong id="requestTierBadge"></strong>
            <span id="requestTierCommon"></span>
          </div>
          <div class="form-group" id="requestIdCardFields">
            <label id="requestIdCardLabel" for="requestIdCardFile"></label>
            <input class="form-control" id="requestIdCardFile" name="id_card_doc" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" required>
            <small id="requestIdCardHint"></small>
            <label id="requestIdCardNumberLabel" for="requestIdCardNumber"></label>
            <input class="form-control" id="requestIdCardNumber" name="id_card_number" maxlength="100">
          </div>
          <section class="customer-tier-fields" id="requestTier2Fields" hidden>
            <h3 id="requestTier2Title"></h3>
            <p id="requestTier2Hint"></p>
            <div class="form-group">
              <label id="requestBirthCertificateLabel" for="requestBirthCertificate"></label>
              <input class="form-control tier-required" id="requestBirthCertificate" name="birth_certificate_doc" type="file" accept="image/png,image/jpeg,image/webp,application/pdf">
              <small id="requestBirthCertificateHint"></small>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label id="requestCollateralTypeLabel" for="requestCollateralType"></label>
                <input class="form-control tier-required" id="requestCollateralType" name="collateral_type" type="text" maxlength="120">
              </div>
              <div class="form-group">
                <label id="requestCollateralDocLabel" for="requestCollateralDoc"></label>
                <input class="form-control tier-required" id="requestCollateralDoc" name="collateral_doc" type="file" accept="image/png,image/jpeg,image/webp,application/pdf">
                <small id="requestCollateralDocumentHint"></small>
              </div>
            </div>
          </section>
          <section class="customer-tier-fields" id="requestTier3Fields" hidden>
            <h3 id="requestTier3Title"></h3>
            <p id="requestTier3Hint"></p>
            <div class="form-row">
              <div class="form-group">
                <label id="requestGuarantorNameLabel" for="requestGuarantorName"></label>
                <input class="form-control tier-required" id="requestGuarantorName" name="guarantor_name" type="text" maxlength="255">
              </div>
              <div class="form-group">
                <label id="requestGuarantorPhoneLabel" for="requestGuarantorPhone"></label>
                <input class="form-control tier-required" id="requestGuarantorPhone" name="guarantor_phone" type="tel" maxlength="50">
              </div>
            </div>
            <div class="form-group">
              <label id="requestGuarantorIdNumberLabel" for="requestGuarantorIdNumber"></label>
              <input class="form-control" id="requestGuarantorIdNumber" name="guarantor_id_card_number" type="text" maxlength="100">
              <label id="requestGuarantorIdLabel" for="requestGuarantorId"></label>
              <input class="form-control" id="requestGuarantorId" name="guarantor_id_card_doc" type="file" accept="image/png,image/jpeg,image/webp,application/pdf">
              <small id="requestGuarantorIdHint"></small>
            </div>
          </section>
          <section class="customer-tier-fields" style="margin-top:1rem;">
            <h3 id="requestDisbursementTitle"></h3>
            <div class="form-group">
              <label id="requestDisbursementMethodLabel" for="requestDisbursementMethod"></label>
              <select class="form-control" id="requestDisbursementMethod" name="disbursement_method" required>
                <option value="">—</option>
                <option value="digital_qr" id="digitalDisbursementOption"></option>
                <option value="in_person" id="inPersonDisbursementOption"></option>
              </select>
            </div>
            <div id="digitalDisbursementFields" hidden>
              <div class="form-group">
                <label id="borrowerBankAccountLabel" for="borrowerBankAccount"></label>
                <input class="form-control" id="borrowerBankAccount" name="borrower_bank_account" maxlength="500">
              </div>
              <div class="form-group">
                <label id="borrowerBankQrLabel" for="borrowerBankQr"></label>
                <input class="form-control" id="borrowerBankQr" name="borrower_bank_qr" type="file" accept="image/png,image/jpeg,image/webp">
              </div>
            </div>
            <div id="inPersonDisbursementFields" hidden>
              <div class="form-group">
                <label id="meetingLocationLabel" for="meetingLocation"></label>
                <input class="form-control disbursement-required" id="meetingLocation" name="meeting_location" maxlength="500">
              </div>
              <div class="form-group">
                <label id="meetingNoteLabel" for="meetingNote"></label>
                <textarea class="form-control" id="meetingNote" name="meeting_note" maxlength="2000" rows="2"></textarea>
              </div>
            </div>
          </section>
          <div class="application-actions">
            <button class="btn" type="submit" id="submitLoanRequest"></button>
          </div>
        </form>
      </section>
    </section>
  `;
}

function updateLoanTierNotice() {
  const enteredAmount = Number(document.getElementById('requestAmount')?.value || 0);
  const amount = Number.isFinite(enteredAmount) && enteredAmount > 0 ? enteredAmount : 0;
  const currency = document.getElementById('requestCurrency')?.value || 'USD';
  const usdAmount = currency === 'KHR' ? amount / tierUsdToKhrRate : amount;
  const tier = usdAmount < 500 ? 1 : usdAmount < 5000 ? 2 : 3;
  const tier2 = document.getElementById('requestTier2Fields');
  const tier3 = document.getElementById('requestTier3Fields');
  const isTier2 = tier >= 2;
  const isTier3 = tier >= 3;

  (() => { const el = document.getElementById('requestTierBadge'); if (el) el.textContent = text(`tier${tier}`); })();
  tier2.hidden = !isTier2;
  tier2.style.display = isTier2 ? '' : 'none';
  tier2.setAttribute('aria-hidden', String(!isTier2));
  tier3.hidden = !isTier3;
  tier3.style.display = isTier3 ? '' : 'none';
  tier3.setAttribute('aria-hidden', String(!isTier3));
  tier2.querySelectorAll('.tier-required').forEach(input => { input.required = isTier2; });
  tier3.querySelectorAll('.tier-required').forEach(input => { input.required = isTier3; });

  const numberInput = document.getElementById('requestIdCardNumber');
  const fileInput = document.getElementById('requestIdCardFile');
  numberInput.required = false;
  fileInput.required = true;

  const guarantorNumberInput = document.getElementById('requestGuarantorIdNumber');
  const guarantorFileInput = document.getElementById('requestGuarantorId');
  guarantorNumberInput.required = false;
  guarantorFileInput.required = isTier3;
}

function updateDisbursementFields() {
  const method = document.getElementById('requestDisbursementMethod')?.value || '';
  const digitalFields = document.getElementById('digitalDisbursementFields');
  const inPersonFields = document.getElementById('inPersonDisbursementFields');
  const isDigital = method === 'digital_qr';
  const isInPerson = method === 'in_person';
  if (digitalFields) {
    digitalFields.hidden = !isDigital;
    digitalFields.style.display = isDigital ? '' : 'none';
  }
  if (inPersonFields) {
    inPersonFields.hidden = !isInPerson;
    inPersonFields.style.display = isInPerson ? '' : 'none';
  }
  document.getElementById('meetingLocation').required = isInPerson;
}

function renderPaymentInstructions() {
  const container = document.getElementById('ownerPaymentInstructions');
  if (!container) return;
  const bankName = String(paymentInstructions.owner_bank_name || '').trim();
  const accountName = String(paymentInstructions.owner_bank_account_name || '').trim();
  const accountNumber = String(paymentInstructions.owner_bank_account_number || '').trim();
  const qr = String(paymentInstructions.owner_bank_qr || '').trim();
  const configured = bankName || accountName || accountNumber || qr;
  container.innerHTML = `
    <strong>${esc(text('paymentInstructionsTitle'))}</strong>
    ${configured ? `
      <div style="display:grid;gap:.25rem;margin-top:.5rem;">
        ${bankName ? `<div><b>${esc(text('bankName'))}:</b> ${esc(bankName)}</div>` : ''}
        ${accountName ? `<div><b>${esc(text('bankAccountName'))}:</b> ${esc(accountName)}</div>` : ''}
        ${accountNumber ? `<div><b>${esc(text('bankAccountNumber'))}:</b> ${esc(accountNumber)}</div>` : ''}
      </div>
      ${/^data:image\/(?:png|jpe?g|webp);base64,/i.test(qr) ? `<div style="margin-top:.75rem;"><span>${esc(text('bankQr'))}</span><img src="${esc(qr)}" alt="${esc(text('bankQr'))}" style="display:block;max-width:180px;max-height:180px;object-fit:contain;margin-top:.4rem;border-radius:8px;"></div>` : ''}
    ` : `<p style="margin:.5rem 0 0;color:#b45309;">${esc(text('paymentInstructionsMissing'))}</p>`}`;
}

async function loadTierExchangeRate() {
  try {
    const result = await apiRequest('/api/settings/currencies/exchange-rates');
    const rate = (result.data || []).find(item => item.from_currency === 'USD' && item.to_currency === 'KHR');
    if (rate && Number(rate.rate) > 0) {
      tierUsdToKhrRate = Number(rate.rate);
      updateLoanTierNotice();
    }
  } catch (error) {
    console.error('Unable to load exchange rate for loan tier preview:', error);
  }
}

async function readOptionalUpload(inputId) {
  const file = document.getElementById(inputId).files[0];
  if (!file) return null;
  const supportedTypes = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
  if (!supportedTypes.includes(file.type)) throw new Error(text('unsupportedDocument'));
  if (file.size > 10 * 1024 * 1024) throw new Error(text('documentTooLarge'));
  return readFileAsDataUrl(file);
}

async function readOptionalImageUpload(inputId) {
  const file = document.getElementById(inputId).files[0];
  if (!file) return null;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    throw new Error(text('unsupportedDocument'));
  }
  if (file.size > 10 * 1024 * 1024) throw new Error(text('documentTooLarge'));
  return readFileAsDataUrl(file);
}

async function apiRequest(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (customerToken) headers.Authorization = `Bearer ${customerToken}`;
  const response = await fetch(path, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    if (response.status === 401) location.href = 'login.html';
    throw new Error(data.message || text('error'));
  }
  return data;
}

function applyProfileText() {
  const labels = {
    customerProfileTitle: 'profileTitle',
    profilePhotoChoose: 'profilePhotoChoose',
    removeProfilePhoto: 'profilePhotoRemove',
    profilePhotoHint: 'profilePhotoHint',
    profileFullNameLabel: 'profileFullName',
    profilePhoneLabel: 'profilePhone',
    profileEmailLabel: 'profileEmail',
    profileProvinceLabel: 'profileProvince',
    profileAddressLabel: 'profileAddress',
    profileRoleLabel: 'profileRole',
    profileRoleValue: 'customerRole',
    saveCustomerProfile: 'profileSave',
    profileCancelButton: 'profileCancel',
    profilePasswordTitle: 'passwordSection',
    profileCurrentPasswordLabel: 'currentPassword',
    profileNewPasswordLabel: 'newPassword',
    profileConfirmPasswordLabel: 'confirmNewPassword',
    profilePasswordHint: 'passwordRequirements',
    changeCustomerPassword: 'updatePassword'
  };
  Object.entries(labels).forEach(([id, key]) => {
    const element = document.getElementById(id);
    if (element) element.textContent = text(key);
  });
  const placeholders = {
    profileFullName: 'profileFullNamePlaceholder',
    profilePhone: 'profilePhonePlaceholder',
    profileProvince: 'profileProvincePlaceholder',
    profileAddress: 'profileAddressPlaceholder',
    profileCurrentPassword: 'currentPasswordPlaceholder',
    profileNewPassword: 'newPasswordPlaceholder',
    profileConfirmPassword: 'confirmPasswordPlaceholder'
  };
  Object.entries(placeholders).forEach(([id, key]) => {
    const element = document.getElementById(id);
    if (element) element.placeholder = text(key);
  });
  const closeButton = document.querySelector('#customerProfileModal [data-close-modal]');
  if (closeButton) closeButton.setAttribute('aria-label', text('profileCancel'));
  const photoEditor = document.querySelector('.profile-avatar-editor');
  if (photoEditor) photoEditor.setAttribute('aria-label', text('profilePhotoRegion'));
}

function renderProfileAvatarPreview(avatarUrl) {
  const image = document.getElementById('profileAvatarImage');
  const initial = document.getElementById('profileAvatarInitial');
  if (!image || !initial) return;
  if (avatarUrl) {
    image.src = avatarUrl;
    image.hidden = false;
    initial.hidden = true;
  } else {
    image.removeAttribute('src');
    image.hidden = true;
    initial.textContent = Array.from(String(profile.full_name || profile.name || profile.email || 'User').trim())[0]?.toLocaleUpperCase() || '?';
    initial.hidden = false;
  }
}

function populateCustomerProfileForm() {
  document.getElementById('profileFullName').value = profile.full_name || '';
  document.getElementById('profilePhone').value = profile.phone_number || '';
  document.getElementById('profileEmail').value = profile.email || '';
  document.getElementById('profileProvince').value = profile.province || '';
  document.getElementById('profileAddress').value = profile.address || '';
  document.getElementById('customerPasswordForm').reset();
  document.getElementById('profileAvatarFile').value = '';
  profileAvatarDraft = undefined;
  renderProfileAvatarPreview(profile.avatar_url || null);
}

async function openCustomerProfileSettings() {
  try {
    const result = await Api.get('/api/customer/profile');
    profile = { ...profile, ...(result.data || {}) };
    localStorage.setItem('lt_user', JSON.stringify(profile));
    localStorage.setItem('user', JSON.stringify(profile));
    updateCustomerLayoutProfile(profile);
    populateCustomerProfileForm();
    applyProfileText();
    openModal('customerProfileModal');
    document.getElementById('profileFullName').focus();
  } catch (error) {
    toast(text('profileLoadFailed'), 'error');
  }
}

window.openCustomerProfileSettings = openCustomerProfileSettings;

function profileErrorMessage(error, fallback) {
  if (error.code === 'INVALID_AVATAR') return text('avatarUnsupported');
  if (error.code === 'AVATAR_TOO_LARGE') return text('avatarTooLarge');
  if (error.code === 'INVALID_PASSWORD') return text('currentPasswordInvalid');
  if (error.code === 'INVALID_PROFILE') return text('profileInvalid');
  if (error.code === 'VALIDATION_ERROR') return text('passwordRequirements');
  return fallback;
}

function applyText() {
  applyProfileText();
  const tabTitles = {
    overview: text('overview'),
    schedule: text('schedule'),
    receipts: text('receipts'),
    apply: text('requestTitle')
  };
  (() => { const el = document.getElementById('pageTitle'); if (el) el.textContent = tabTitles[activeCustomerTab]; })();
  const displayName = profile.full_name || profile.fullName || profile.name || profile.username || profile.email || 'User';
  const portalWelcome = document.getElementById('portalWelcome');
  const portalSubtitle = document.getElementById('portalSubtitle');
  if (portalWelcome) portalWelcome.textContent = text('welcomeBack').replace('{name}', displayName);
  if (portalSubtitle) portalSubtitle.textContent = text('welcomeSubtitle');
  (() => { const el = document.getElementById('summaryLoansLabel'); if (el) el.textContent = text('totalLoans'); })();
  (() => { const el = document.getElementById('summaryPaidLabel'); if (el) el.textContent = text('paidAmount'); })();
  (() => { const el = document.getElementById('summaryPendingLabel'); if (el) el.textContent = text('pendingApplications'); })();
  (() => { const el = document.getElementById('summaryOverdueLabel'); if (el) el.textContent = text('overduePayments'); })();
  ['summaryLoansTrend', 'summaryPaidTrend', 'summaryPendingTrend', 'summaryOverdueTrend']
    .forEach(id => { document.getElementById(id).textContent = text('currentSnapshot'); });
  (() => { const el = document.getElementById('loanOverviewTitle'); if (el) el.textContent = text('loanOverview'); })();
  (() => { const el = document.getElementById('loanOverviewSubtitle'); if (el) el.textContent = text('totalVsPaid'); })();
  (() => { const el = document.getElementById('chartTotalLabel'); if (el) el.textContent = text('total'); })();
  (() => { const el = document.getElementById('chartLegendTotal'); if (el) el.textContent = text('total'); })();
  (() => { const el = document.getElementById('chartLegendPaid'); if (el) el.textContent = text('paidLabel'); })();
  (() => { const el = document.getElementById('chartRangeAll'); if (el) el.textContent = text('allTime'); })();
  (() => { const el = document.getElementById('upcomingPaymentsTitle'); if (el) el.textContent = text('upcomingPayments'); })();
  (() => { const el = document.getElementById('upcomingViewAll'); if (el) el.textContent = text('viewAll'); })();
  (() => { const el = document.getElementById('recentTransactionsTitle'); if (el) el.textContent = text('recentTransactions'); })();
  (() => { const el = document.getElementById('recentViewAll'); if (el) el.textContent = text('viewAll'); })();
  (() => { const el = document.getElementById('loanStatusTitle'); if (el) el.textContent = text('loanStatus'); })();
  (() => { const el = document.getElementById('statusPaidLabel'); if (el) el.textContent = text('paidLabel'); })();
  (() => { const el = document.getElementById('applyPromoTitle'); if (el) el.textContent = text('applyPromoTitle'); })();
  (() => { const el = document.getElementById('applyPromoText'); if (el) el.textContent = text('applyPromoText'); })();
  (() => { const el = document.getElementById('promoApplyLoanBtn'); if (el) el.textContent = `${text('applyPromoButton')} →`; })();
  (() => { const el = document.getElementById('loanDetailsTitle'); if (el) el.textContent = text('detailsTitle'); })();
  (() => { const el = document.getElementById('selectLoanLabel'); if (el) el.textContent = text('selectLoan'); })();
  (() => { const el = document.getElementById('toggleScheduleBtn'); if (el) el.textContent = showContractSchedule ? text('show12') : text('showFull'); })();
  (() => { const el = document.getElementById('payNowBtn'); if (el) el.textContent = text('payNow'); })();
  (() => { const el = document.getElementById('emptyRequestBtn'); if (el) el.textContent = text('requestLoan'); })();
  (() => { const el = document.getElementById('noLoansTitle'); if (el) el.textContent = text('noLoansTitle'); })();
  (() => { const el = document.getElementById('noLoansDescription'); if (el) el.textContent = text('noLoansDesc'); })();
  (() => { const el = document.getElementById('principalLabel'); if (el) el.textContent = text('principal'); })();
  (() => { const el = document.getElementById('paidLabel'); if (el) el.textContent = text('paid'); })();
  (() => { const el = document.getElementById('remainingLabel'); if (el) el.textContent = text('remaining'); })();
  (() => { const el = document.getElementById('nextDueLabel'); if (el) el.textContent = text('nextDue'); })();
  (() => { const el = document.getElementById('scheduleTitle'); if (el) el.textContent = text('schedule'); })();
  (() => { const el = document.getElementById('schedulePageTitle'); if (el) el.textContent = text('schedule'); })();
  (() => { const el = document.getElementById('schedulePageSubtitle'); if (el) el.textContent = text('scheduleHint'); })();
  (() => { const el = document.getElementById('scheduleCardTitle'); if (el) el.textContent = text('schedule'); })();
  (() => { const el = document.getElementById('assignedOfficerTitle'); if (el) el.textContent = text('assignedOfficer'); })();
  (() => { const el = document.getElementById('scheduleHint'); if (el) el.textContent = text('scheduleHint'); })();
  (() => { const el = document.getElementById('scheduleMonth'); if (el) el.textContent = text('month'); })();
  (() => { const el = document.getElementById('scheduleDueDate'); if (el) el.textContent = text('dueDate'); })();
  (() => { const el = document.getElementById('schedulePrincipal'); if (el) el.textContent = text('principal'); })();
  (() => { const el = document.getElementById('scheduleInterest'); if (el) el.textContent = text('interest'); })();
  (() => { const el = document.getElementById('scheduleTotal'); if (el) el.textContent = text('totalDue'); })();
  (() => { const el = document.getElementById('schedulePaid'); if (el) el.textContent = text('paid'); })();
  (() => { const el = document.getElementById('scheduleBalance'); if (el) el.textContent = text('balance'); })();
  (() => { const el = document.getElementById('scheduleStatus'); if (el) el.textContent = text('status'); })();
  (() => { const el = document.getElementById('receiptsTitle'); if (el) el.textContent = text('receipts'); })();
  (() => { const el = document.getElementById('receiptsPageTitle'); if (el) el.textContent = text('receipts'); })();
  (() => { const el = document.getElementById('receiptsPageSubtitle'); if (el) el.textContent = text('noReceipts'); })();
  (() => { const el = document.getElementById('loanRequestTitle'); if (el) el.textContent = text('requestTitle'); })();
  (() => { const el = document.getElementById('loanRequestIntro'); if (el) el.textContent = text('requestIntro'); })();
  (() => { const el = document.getElementById('requestFullNameLabel'); if (el) el.textContent = `${text('fullName')} *`; })();
  (() => { const el = document.getElementById('requestFullName'); if (el) el.placeholder = text('fullNamePlaceholder'); })();
  (() => { const el = document.getElementById('requestAmountLabel'); if (!el) return; if (el.childNodes[0] && el.childNodes[0].nodeType === 3) { el.childNodes[0].nodeValue = `${text('amount')} `; } else { el.insertBefore(document.createTextNode(`${text('amount')} `), el.firstChild); } })();
  (() => { const el = document.getElementById('requestAmount'); if (el) el.placeholder = text('amountPlaceholder'); })();
  (() => { const el = document.getElementById('requestCurrencyLabel'); if (el) el.textContent = text('currency'); })();
  (() => { const el = document.getElementById('requestCurrencyUsdOption'); if (el) el.textContent = text('currencyUsd'); })();
  (() => { const el = document.getElementById('requestCurrencyKhrOption'); if (el) el.textContent = text('currencyKhr'); })();
  (() => { const el = document.getElementById('requestTermLabel'); if (!el) return; if (el.childNodes[0] && el.childNodes[0].nodeType === 3) { el.childNodes[0].nodeValue = `${text('term')} `; } else { el.insertBefore(document.createTextNode(`${text('term')} `), el.firstChild); } })();
  (() => { const el = document.getElementById('requestTerm'); if (el) el.placeholder = text('termPlaceholder'); })();
  (() => { const el = document.getElementById('requestPurposeLabel'); if (!el) return; if (el.childNodes[0] && el.childNodes[0].nodeType === 3) { el.childNodes[0].nodeValue = `${text('loanReason')} `; } else { el.insertBefore(document.createTextNode(`${text('loanReason')} `), el.firstChild); } })();
  (() => { const el = document.getElementById('requestPurpose'); if (el) el.placeholder = text('loanReasonPlaceholder'); })();
  (() => { const el = document.getElementById('requestPhone'); if (el) el.placeholder = text('phonePlaceholder'); })();
  (() => { const el = document.getElementById('requestBorrowDateLabel'); if (el) el.textContent = `${text('borrowDate')} *`; })();
  (() => { const el = document.getElementById('requestRepaymentDateLabel'); if (el) el.textContent = `${text('repaymentDate')} *`; })();
  (() => { const el = document.getElementById('requestIdCardLabel'); if (el) el.textContent = text('uploadIdCard'); })();
  document.getElementById('requestIdCardFile').required = true;
  document.getElementById('requestIdCardFile').setAttribute('aria-label', text('uploadIdCard'));
  (() => { const el = document.getElementById('requestIdCardHint'); if (el) el.textContent = text('idCardHint'); })();
  (() => { const el = document.getElementById('requestIdCardNumberLabel'); if (el) el.textContent = text('borrowerIdNumberLabel'); })();
  (() => { const el = document.getElementById('requestIdCardNumber'); if (el) el.placeholder = text('borrowerIdNumberPlaceholder'); })();
  (() => { const el = document.getElementById('requestTierCommon'); if (el) el.textContent = text('tierRequiredCommon'); })();
  (() => { const el = document.getElementById('requestTier2Title'); if (el) el.textContent = text('tier2'); })();
  (() => { const el = document.getElementById('requestTier2Hint'); if (el) el.textContent = text('tierRequiredDocuments'); })();
  (() => { const el = document.getElementById('requestBirthCertificateLabel'); if (el) el.textContent = `${text('birthCertificate')} *`; })();
  (() => { const el = document.getElementById('requestBirthCertificateHint'); if (el) el.textContent = text('birthCertificateHint'); })();
  document.getElementById('requestBirthCertificate').setAttribute('aria-label', text('birthCertificate'));
  (() => { const el = document.getElementById('requestCollateralTypeLabel'); if (el) el.textContent = `${text('collateralType')} *`; })();
  (() => { const el = document.getElementById('requestCollateralType'); if (el) el.placeholder = text('collateralTypePlaceholder'); })();
  (() => { const el = document.getElementById('requestCollateralDocLabel'); if (el) el.textContent = `${text('collateralDocument')} *`; })();
  (() => { const el = document.getElementById('requestCollateralDocumentHint'); if (el) el.textContent = text('collateralDocumentHint'); })();
  document.getElementById('requestCollateralDoc').setAttribute('aria-label', text('collateralDocument'));
  (() => { const el = document.getElementById('requestTier3Title'); if (el) el.textContent = text('tier3'); })();
  (() => { const el = document.getElementById('requestTier3Hint'); if (el) el.textContent = text('tierRequiredGuarantor'); })();
  (() => { const el = document.getElementById('requestGuarantorNameLabel'); if (el) el.textContent = `${text('guarantorName')} *`; })();
  (() => { const el = document.getElementById('requestGuarantorName'); if (el) el.placeholder = text('guarantorNamePlaceholder'); })();
  (() => { const el = document.getElementById('requestGuarantorPhoneLabel'); if (el) el.textContent = `${text('guarantorPhone')} *`; })();
  (() => { const el = document.getElementById('requestGuarantorPhone'); if (el) el.placeholder = text('guarantorPhonePlaceholder'); })();
  (() => { const el = document.getElementById('requestGuarantorIdLabel'); if (el) el.textContent = `${text('guarantorId')} *`; })();
  document.getElementById('requestGuarantorId').setAttribute('aria-label', text('guarantorId'));
  (() => { const el = document.getElementById('requestGuarantorIdHint'); if (el) el.textContent = text('guarantorIdHint'); })();
  (() => { const el = document.getElementById('requestGuarantorIdNumberLabel'); if (el) el.textContent = text('guarantorIdNumber'); })();
  (() => { const el = document.getElementById('requestGuarantorIdNumber'); if (el) el.placeholder = text('guarantorIdNumber'); })();
  (() => { const el = document.getElementById('requestNotesLabel'); if (el) el.textContent = text('notes'); })();
  (() => { const el = document.getElementById('requestNotes'); if (el) el.placeholder = text('notes'); })();
  (() => { const el = document.getElementById('requestPhoneLabel'); if (!el) return; if (el.childNodes[0] && el.childNodes[0].nodeType === 3) { el.childNodes[0].nodeValue = `${text('requestPhone')} `; } else { el.insertBefore(document.createTextNode(`${text('requestPhone')} `), el.firstChild); } })();
  (() => { const el = document.getElementById('requestCoLabel'); if (el) el.textContent = text('preferredCo'); })();
  (() => { const el = document.getElementById('requestProvinceLabel'); if (el) el.textContent = text('customerProvince'); })();
  (() => { const el = document.getElementById('requestDistrictLabel'); if (el) el.textContent = text('customerDistrict'); })();
  (() => { const el = document.getElementById('requestDistrict'); if (el) el.placeholder = text('districtPlaceholder'); })();
  (() => { const el = document.getElementById('requestCoOption'); if (el) el.textContent = text('autoAssign'); })();
  const provinceSelect = document.getElementById('requestProvince');
  const selectedProvince = provinceSelect.value;
  provinceSelect.innerHTML = `<option value="">${esc(text('allProvinces'))}</option>` +
    cambodianProvinces.map(({ km, en }) =>
      `<option value="${esc(km)}">${esc(lang() === 'km' ? `${km} / ${en}` : `${en} / ${km}`)}</option>`
    ).join('');
  provinceSelect.value = selectedProvince;
  renderCreditOfficers();
  (() => { const el = document.getElementById('submitLoanRequest'); if (el) el.textContent = text('submitRequest'); })();
  (() => { const el = document.getElementById('requestDisbursementTitle'); if (el) el.textContent = text('disbursementMethod'); })();
  (() => { const el = document.getElementById('requestDisbursementMethodLabel'); if (el) el.textContent = text('disbursementMethod'); })();
  (() => { const el = document.getElementById('digitalDisbursementOption'); if (el) el.textContent = text('digitalDisbursement'); })();
  (() => { const el = document.getElementById('inPersonDisbursementOption'); if (el) el.textContent = text('inPersonDisbursement'); })();
  (() => { const el = document.getElementById('borrowerBankAccountLabel'); if (el) el.textContent = text('borrowerBankAccount'); })();
  (() => { const el = document.getElementById('borrowerBankQrLabel'); if (el) el.textContent = text('borrowerBankQr'); })();
  (() => { const el = document.getElementById('meetingLocationLabel'); if (el) el.textContent = `${text('meetingLocation')} *`; })();
  (() => { const el = document.getElementById('meetingNoteLabel'); if (el) el.textContent = text('meetingNote'); })();
  updateDisbursementFields();
  updateLoanTierNotice();
  (() => { const el = document.getElementById('paymentModalTitle'); if (el) el.textContent = text('paymentTitle'); })();
  (() => { const el = document.getElementById('paymentAmountLabel'); if (!el) return; if (el.childNodes[0] && el.childNodes[0].nodeType === 3) { el.childNodes[0].nodeValue = `${text('paymentAmount')} `; } else { el.insertBefore(document.createTextNode(`${text('paymentAmount')} `), el.firstChild); } })();
  (() => { const el = document.getElementById('paymentMethodLabel'); if (el) el.textContent = text('paymentMethod'); })();
  (() => { const el = document.getElementById('paymentRefLabel'); if (el) el.textContent = text('paymentRef'); })();
  (() => { const el = document.getElementById('paymentProofLabel'); if (el) el.innerHTML = `${esc(text('paymentProof'))} <span class="req">*</span>`; })();
  document.getElementById('paymentProof').required = true;
  renderPaymentInstructions();
  (() => { const el = document.getElementById('cancelPayment'); if (el) el.textContent = text('cancel'); })();
  (() => { const el = document.getElementById('submitPayment'); if (el) el.textContent = text('submitPayment'); })();
  (() => { const el = document.getElementById('officerCall'); if (el) el.textContent = text('assignedOfficer'); })();
  (() => { const el = document.getElementById('submittedRequestsTitle'); if (el) el.textContent = text('submittedRequests'); })();
  (() => { const el = document.getElementById('requestNumberHeader'); if (el) el.textContent = text('requestNumber'); })();
  (() => { const el = document.getElementById('requestAmountHeader'); if (el) el.textContent = text('requestAmount'); })();
  (() => { const el = document.getElementById('requestTermHeader'); if (el) el.textContent = text('requestTerm'); })();
  (() => { const el = document.getElementById('requestStatusHeader'); if (el) el.textContent = text('requestStatus'); })();
  (() => { const el = document.getElementById('requestDateHeader'); if (el) el.textContent = text('requestDate'); })();
  (() => { const el = document.getElementById('scheduleEmpty'); if (el) el.textContent = text('emptySchedule'); })();
  (() => { const el = document.getElementById('receiptsEmpty'); if (el) el.textContent = text('emptyReceipts'); })();
  renderCustomerDashboard();
}

function statusLabel(status) {
  const labels = {
    paid: text('paidStatus'),
    due_soon: text('dueSoon'),
    overdue: text('overdue'),
    upcoming: text('upcoming')
  };
  return labels[status] || status;
}

function statusClass(status) {
  return {
    paid: 'st-paid',
    due_soon: 'st-due_soon',
    overdue: 'st-overdue',
    upcoming: 'st-pending'
  }[status] || 'st-pending';
}

function getCustomerScheduleEntries() {
  return allLoans.flatMap((loan, loanIndex) => (Array.isArray(loan.schedule) ? loan.schedule : [])
    .map(row => ({ loan, loanIndex, row })));
}

function renderCustomerDashboard() {
  if (!document.getElementById('summaryLoansValue')) return;
  const entries = getCustomerScheduleEntries();
  const paidByCurrency = allLoans.reduce((totals, loan) => {
    const currency = loan.currency || 'USD';
    totals[currency] = (totals[currency] || 0) + Number(loan.total_paid || 0);
    return totals;
  }, {});
  const paidSummary = Object.entries(paidByCurrency)
    .map(([currency, amount]) => money(amount, currency)).join(' · ') || money(0, 'USD');
  const pendingCount = loanRequests.filter(request =>
    ['pending_accountant_review', 'accountant_approved', 'pending_co_review', 'pending_owner_approval', 'owner_approved'].includes(request.status)
  ).length;
  const overdueLoans = new Set(entries.filter(entry => entry.row.status === 'overdue')
    .map(entry => entry.loan.id || entry.loan.loan_code));
  (() => { const el = document.getElementById('summaryLoansValue'); if (el) el.textContent = String(allLoans.length); })();
  (() => { const el = document.getElementById('summaryPaidValue'); if (el) el.textContent = paidSummary; })();
  (() => { const el = document.getElementById('summaryPendingValue'); if (el) el.textContent = String(pendingCount); })();
  (() => { const el = document.getElementById('summaryOverdueValue'); if (el) el.textContent = String(overdueLoans.size); })();
  renderCustomerLoanChart(entries);
  renderUpcomingPayments(entries);
  renderCustomerTransactions(entries);
  renderCustomerStatus();
  renderPaymentReminders();
  renderCustomerNotifications();
  updateCustomerNotificationBadge();
}

function updateCustomerNotificationBadge() {
  const notificationBadge = document.getElementById('headerNotificationBadge');
  if (notificationBadge) {
    notificationBadge.textContent = unreadNotificationCount > 9 ? '9+' : String(unreadNotificationCount);
    notificationBadge.hidden = unreadNotificationCount === 0;
  }
}

function dateOnlyDaysFromToday(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ''));
  if (!match) return null;
  const due = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const today = new Date();
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((due - todayUtc) / 86400000);
}

function renderPaymentReminders() {
  const banner = document.getElementById('paymentReminderBanner');
  const list = document.getElementById('paymentReminderList');
  if (!banner || !list) return;
  const reminders = allLoans.flatMap((loan, loanIndex) => {
    const schedule = Array.isArray(loan.reminder_schedule)
      ? loan.reminder_schedule
      : (Array.isArray(loan.schedule) ? loan.schedule : []);
    return schedule.map(row => ({
      loan,
      loanIndex,
      row,
      daysRemaining: dateOnlyDaysFromToday(row.due_date)
    }));
  }).filter(({ loan, row, daysRemaining }) =>
    loan.status === 'active'
    && Number(row.unpaid_amount ?? row.total_due) > 0
    && daysRemaining !== null
    && daysRemaining >= 0
    && daysRemaining <= 3
  ).sort((a, b) => a.daysRemaining - b.daysRemaining);

  if (!reminders.length) {
    banner.hidden = true;
    list.innerHTML = '';
    const announcements = document.getElementById('customerPortalAnnouncements');
    if (announcements) announcements.textContent = '';
    return;
  }
  banner.hidden = false;
  document.getElementById('paymentReminderHeading').textContent = text('paymentReminderHeading');
  const daysLabel = days => lang() === 'km'
    ? `នៅសល់ ${['០', '១', '២', '៣'][days]} ថ្ងៃ`
    : `${days} ${text('daysRemaining')}`;
  list.innerHTML = reminders.map(({ loan, loanIndex, row, daysRemaining }, index) => {
    return `<article class="customer-payment-reminder">
      <div class="customer-payment-reminder-details">
        <strong>${esc(loan.loan_code || text('loanCode'))}</strong>
        <span>${esc(text('amountDue'))}: ${esc(money(row.unpaid_amount ?? row.total_due, loan.currency))}</span>
        <span>${esc(text('dueDate'))}: ${esc(formatDate(row.due_date))}</span>
        <span class="customer-payment-days">${esc(daysLabel(daysRemaining))}</span>
      </div>
      <button class="btn btn-success" type="button" data-reminder-loan="${loanIndex}" data-reminder-row="${index}">${esc(text('reminderPayNow'))}</button>
    </article>`;
  }).join('');
  list.querySelectorAll('[data-reminder-loan]').forEach(button => {
    button.onclick = () => {
      const { loanIndex, row: scheduleRow } = reminders[Number(button.dataset.reminderRow)];
      document.getElementById('loanSelect').value = String(loanIndex);
      renderLoan();
      openPaymentModal(scheduleRow.unpaid_amount ?? scheduleRow.total_due);
    };
  });

  const announcements = document.getElementById('customerPortalAnnouncements');
  if (announcements) {
    announcements.textContent = reminders.map(({ loan, row, daysRemaining }) =>
      `${loan.loan_code || text('loanCode')}, ${money(row.unpaid_amount ?? row.total_due, loan.currency)}, ${formatDate(row.due_date)}, ${daysLabel(daysRemaining)}`
    ).join('. ');
  }
}

function renderCustomerNotifications() {
  const heading = document.getElementById('customerNotificationHeading');
  const list = document.getElementById('customerNotificationList');
  if (!heading || !list) return;
  heading.innerHTML = `<strong>${esc(text('notificationHeading'))}</strong>
    <button type="button" id="customerMarkAllRead" ${unreadNotificationCount ? '' : 'hidden'}>${esc(text('markAllRead'))}</button>`;
  if (!customerNotifications.length) {
    list.innerHTML = `<p class="customer-notification-empty">${esc(text('noNotifications'))}</p>`;
  } else {
    list.innerHTML = customerNotifications.map(notification => {
      const title = lang() === 'km' ? notification.title_km : notification.title_en;
      const message = lang() === 'km' ? notification.message_km : notification.message_en;
      const iconName = notification.category === 'payment' ? 'card'
        : notification.category === 'reminder' ? 'calendar'
          : notification.category === 'loan_request' ? 'users' : 'money';
      return `<button type="button" class="customer-notification-item${notification.is_read ? '' : ' unread'}" data-open-customer-notification="${esc(notification.id)}">
        <span class="customer-notification-icon">${icon(iconName)}</span>
        <span class="customer-notification-copy">
          <strong>${esc(title)}</strong>
          <span>${esc(message)}</span>
          <time datetime="${esc(notification.created_at)}">${esc(customerNotificationTimeAgo(notification.created_at))}</time>
        </span>
      </button>`;
    }).join('');
  }
  list.querySelectorAll('[data-open-customer-notification]').forEach(button => {
    button.onclick = () => openCustomerNotification(button.dataset.openCustomerNotification, button);
  });
  const markAllButton = document.getElementById('customerMarkAllRead');
  if (markAllButton) markAllButton.onclick = markAllCustomerNotificationsRead;
}

function customerNotificationTimeAgo(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return text('justNow');
  if (seconds < 3600) return `${Math.floor(seconds / 60)} ${text('minutesAgo')}`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} ${text('hoursAgo')}`;
  return `${Math.floor(seconds / 86400)} ${text('daysAgo')}`;
}

async function openCustomerNotification(id, button) {
  const notification = customerNotifications.find(item => item.id === id);
  if (!notification) return;
  button.disabled = true;
  try {
    await apiRequest(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' });
    const wasUnread = !notification.is_read;
    notification.is_read = true;
    if (wasUnread) unreadNotificationCount = Math.max(0, unreadNotificationCount - 1);
    updateCustomerNotificationBadge();
    const targetPath = notification.target_path;
    if (targetPath && !targetPath.startsWith('//') && !/^[a-z][a-z\d+.-]*:/i.test(targetPath)) {
      location.href = targetPath;
    }
    renderCustomerNotifications();
  } catch (error) {
    button.disabled = false;
    toast(error.message, 'error');
  }
}

async function markAllCustomerNotificationsRead() {
  const button = document.getElementById('customerMarkAllRead');
  if (button) button.disabled = true;
  try {
    await apiRequest('/api/notifications/read-all', { method: 'POST' });
    customerNotifications = customerNotifications.map(notification => ({ ...notification, is_read: true }));
    unreadNotificationCount = 0;
    updateCustomerNotificationBadge();
    renderCustomerNotifications();
  } catch (error) {
    toast(error.message, 'error');
  } finally {
    if (button) button.disabled = false;
  }
}

async function loadCustomerNotifications() {
  try {
    const result = await apiRequest('/api/notifications');
    customerNotifications = Array.isArray(result.notifications) ? result.notifications : [];
    unreadNotificationCount = Number(result.unread_count) || 0;
    const currentIds = new Set(customerNotifications.map(notification => notification.id));
    if (customerNotificationIds) {
      customerNotifications.filter(notification => !notification.is_read && !customerNotificationIds.has(notification.id))
        .forEach(notification => {
          const title = lang() === 'km' ? notification.title_km : notification.title_en;
          toast(title, 'info');
        });
    }
    customerNotificationIds = currentIds;
    customerNotificationErrorLogged = false;
    renderCustomerNotifications();
    renderCustomerDashboard();
  } catch (error) {
    if (!customerNotificationErrorLogged) {
      console.warn('Unable to refresh customer notifications:', error.message);
      customerNotificationErrorLogged = true;
    }
    const list = document.getElementById('customerNotificationList');
    if (list) list.innerHTML = `<p class="customer-notification-empty">${esc(text('notificationError'))}</p>`;
  }
}

window.loadCustomerNotifications = loadCustomerNotifications;

function renderCustomerLoanChart(entries) {
  const container = document.getElementById('loanOverviewChart');
  if (!container) return;
  const selected = allLoans[Number(document.getElementById('loanSelect')?.value || 0)] || allLoans[0];
  const currency = selected?.currency || allLoans[0]?.currency || 'USD';
  const monthly = new Map();
  entries.filter(entry => (entry.loan.currency || 'USD') === currency).forEach(({ row }) => {
    const dueDate = new Date(row.due_date);
    if (Number.isNaN(dueDate.getTime())) return;
    const key = `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, '0')}`;
    const values = monthly.get(key) || { total: 0, paid: 0 };
    values.total += Number(row.total_due || 0);
    values.paid += Number(row.paid_amount || 0);
    monthly.set(key, values);
  });
  let months = [...monthly.keys()].sort();
  if (customerChartRange !== 'all') {
    months = months.slice(-Number(customerChartRange));
  }
  const values = months.map(month => monthly.get(month));
  const maxValue = Math.max(0, ...values.map(value => value.total), ...values.map(value => value.paid));
  const rangeTotal = values.reduce((sum, value) => sum + value.total, 0);
  (() => { const el = document.getElementById('chartTotalValue'); if (el) el.textContent = money(rangeTotal, currency); })();
  (() => { const el = document.getElementById('chartLegendTotal'); if (el) el.textContent = `${text('total')} (${currency})`; })();
  (() => { const el = document.getElementById('chartLegendPaid'); if (el) el.textContent = `${text('paidLabel')} (${currency})`; })();

  if (!months.length) {
    container.innerHTML = `<div class="chart-empty">${esc(text('noLoanHistory'))}</div>`;
  } else {
    const width = 640, height = 220, left = 44, right = 12, top = 14, bottom = 36;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const y = value => top + plotHeight - (maxValue ? (value / maxValue) * plotHeight : 0);
    const x = index => months.length === 1 ? left + plotWidth / 2 : left + (index * plotWidth) / (months.length - 1);
    const totalPoints = values.map((value, index) => `${x(index)},${y(value.total)}`);
    const paidPoints = values.map((value, index) => `${x(index)},${y(value.paid)}`);
    const totalPath = totalPoints.map((point, index) => `${index ? 'L' : 'M'}${point}`).join(' ');
    const paidPath = paidPoints.map((point, index) => `${index ? 'L' : 'M'}${point}`).join(' ');
    const areaPath = `${totalPath} L${x(months.length - 1)},${height - bottom} L${x(0)},${height - bottom} Z`;
    const paidAreaPath = `${paidPath} L${x(months.length - 1)},${height - bottom} L${x(0)},${height - bottom} Z`;
    const gridLines = [0, 1, 2, 3].map(step => {
      const lineY = top + (plotHeight * step) / 3;
      return `<line x1="${left}" y1="${lineY}" x2="${width - right}" y2="${lineY}" class="chart-grid-line"/>`;
    }).join('');
    const labels = months.map((month, index) => {
      const [year, monthNumber] = month.split('-').map(Number);
      const label = new Date(year, monthNumber - 1, 15).toLocaleDateString(lang() === 'km' ? 'km-KH' : 'en-US', { month: 'short' });
      return `<text x="${x(index)}" y="${height - 10}" class="chart-axis-label" text-anchor="middle">${esc(label)}</text>`;
    }).join('');
    const totalDots = values.map((value, index) => `<circle cx="${x(index)}" cy="${y(value.total)}" r="3.5" class="chart-total-dot"><title>${esc(months[index])}: ${esc(money(value.total, currency))}</title></circle>`).join('');
    const paidDots = values.map((value, index) => `<circle cx="${x(index)}" cy="${y(value.paid)}" r="3.5" class="chart-paid-dot"><title>${esc(months[index])}: ${esc(money(value.paid, currency))}</title></circle>`).join('');
    container.innerHTML = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-label="${esc(text('totalVsPaid'))}">
      <defs>
        <linearGradient id="totalAreaGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#1D63B8" stop-opacity=".24"/><stop offset="100%" stop-color="#1D63B8" stop-opacity=".01"/></linearGradient>
        <linearGradient id="paidAreaGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#14B8A6" stop-opacity=".18"/><stop offset="100%" stop-color="#14B8A6" stop-opacity=".01"/></linearGradient>
      </defs>
      ${gridLines}<path d="${areaPath}" class="chart-total-area"/><path d="${paidAreaPath}" class="chart-paid-area"/>
      <path d="${totalPath}" class="chart-total-line"/><path d="${paidPath}" class="chart-paid-line"/>
      ${totalDots}${paidDots}${labels}
    </svg>`;
  }

  document.querySelectorAll('[data-chart-range]').forEach(button => {
    button.classList.toggle('active', button.dataset.chartRange === customerChartRange);
    button.onclick = () => {
      customerChartRange = button.dataset.chartRange;
      renderCustomerLoanChart(getCustomerScheduleEntries());
    };
  });
}

function renderUpcomingPayments(entries) {
  const container = document.getElementById('upcomingPayments');
  if (!container) return;
  const upcoming = entries.filter(({ row }) => row.status !== 'paid')
    .sort((a, b) => {
      const overdueOrder = Number(b.row.status === 'overdue') - Number(a.row.status === 'overdue');
      return overdueOrder || new Date(a.row.due_date) - new Date(b.row.due_date);
    }).slice(0, 4);
  if (!upcoming.length) {
    container.innerHTML = `<div class="customer-panel-empty">${esc(text('noUpcomingPayments'))}</div>`;
    return;
  }
  container.innerHTML = upcoming.map(({ loan, loanIndex, row }) => {
    const dueDate = new Date(row.due_date);
    const month = Number.isNaN(dueDate.getTime()) ? '-' : dueDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
    const day = Number.isNaN(dueDate.getTime()) ? '-' : String(dueDate.getDate()).padStart(2, '0');
    const status = row.status === 'overdue' ? 'overdue' : row.status === 'due_soon' ? 'pending' : 'upcoming';
    const actionLabel = row.status === 'overdue' ? text('overduePayments')
      : row.status === 'due_soon' ? text('pendingLabel')
        : text('payNow');
    const title = `${loan.loan_code || text('loanCode')} — ${text('monthlyPayment')}`;
    return `<div class="upcoming-payment-row">
      <div class="payment-date-badge ${status}"><span>${esc(month)}</span><strong>${esc(day)}</strong></div>
      <div class="upcoming-payment-copy"><strong>${esc(title)}</strong><span>${esc(formatDate(row.due_date))}</span></div>
      <div class="upcoming-payment-action"><strong>${esc(money(row.unpaid_amount ?? row.total_due, loan.currency))}</strong>
        <button type="button" class="payment-action-pill ${status}" data-upcoming-loan="${loanIndex}">${esc(actionLabel)}</button>
      </div>
    </div>`;
  }).join('');
  container.querySelectorAll('[data-upcoming-loan]').forEach(button => {
    button.onclick = () => {
      document.getElementById('loanSelect').value = button.dataset.upcomingLoan;
      renderLoan();
      openPaymentModal();
    };
  });
}

function renderCustomerTransactions(entries) {
  const container = document.getElementById('recentTransactions');
  if (!container) return;
  const transactions = [];
  allLoans.forEach(loan => (loan.payments || []).forEach(payment => {
    transactions.push({
      type: 'payment',
      date: payment.payment_date,
      title: text('paymentReceived'),
      amount: Number(payment.amount || 0),
      currency: loan.currency,
      status: payment.status
    });
  }));
  loanRequests.filter(request => request.status === 'approved').forEach(request => {
    transactions.push({
      type: 'approved',
      date: request.updated_at || request.created_at,
      title: text('newLoanApproved'),
      amount: Number(request.amount ?? request.requested_amount ?? 0),
      currency: request.currency
    });
  });
  entries.filter(entry => entry.row.status === 'overdue').forEach(({ loan, row }) => {
    transactions.push({
      type: 'overdue',
      date: row.due_date,
      title: text('paymentOverdue'),
      amount: Number(row.unpaid_amount ?? row.total_due ?? 0),
      currency: loan.currency
    });
  });
  transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
  const recent = transactions.slice(0, 4);
  if (!recent.length) {
    container.innerHTML = `<div class="customer-panel-empty">${esc(text('noTransactions'))}</div>`;
    return;
  }
  const icons = { payment: '↓', approved: '+', overdue: '!' };
  container.innerHTML = recent.map(item => `<div class="recent-transaction-row">
    <span class="transaction-icon ${item.type}">${icons[item.type]}</span>
    <div class="transaction-copy"><strong>${esc(item.title)}</strong><span>${esc(formatDate(item.date))}</span></div>
    <strong class="transaction-amount ${item.type}">${item.type === 'approved' ? '+' : '−'}${esc(money(item.amount, item.currency))}</strong>
  </div>`).join('');
}

function renderCustomerStatus() {
  const total = allLoans.length;
  const categories = { paid: 0, pending: 0, overdue: 0 };
  allLoans.forEach(loan => {
    const remaining = loan.remaining == null
      ? Number(loan.total_to_repay || 0) - Number(loan.total_paid || 0)
      : Number(loan.remaining);
    if (loan.status === 'paid' || (Number(loan.total_to_repay || 0) > 0 && remaining <= 0)) categories.paid++;
    else if ((loan.schedule || []).some(row => row.status === 'overdue') || loan.status === 'overdue') categories.overdue++;
    else categories.pending++;
  });
  const percent = key => total ? Math.round((categories[key] / total) * 100) : 0;
  const paid = percent('paid'), pending = percent('pending'), overdue = percent('overdue');
  (() => { const el = document.getElementById('statusPaidPercent'); if (el) el.textContent = `${paid}%`; })();
  const donut = document.getElementById('statusDonut');
  donut.style.setProperty('--paid-share', `${paid}%`);
  donut.style.setProperty('--pending-share', `${paid + pending}%`);
  donut.classList.toggle('empty', total === 0);
  document.getElementById('statusLegend').innerHTML = [
    ['paid', text('paidLabel'), paid],
    ['pending', text('pendingLabel'), pending],
    ['overdue', text('overdueLabel'), overdue]
  ].map(([key, label, value]) => `<div class="status-legend-row"><i class="${key}"></i><span>${esc(label)}</span><strong>${value}%</strong></div>`).join('');
}

function renderLoan() {
  const noLoans = document.getElementById('noLoansState');
  const content = document.getElementById('loanContent');
  const toolbar = document.getElementById('portalToolbar');
  if (!allLoans.length) {
    noLoans.hidden = false;
    content.hidden = true;
    toolbar.hidden = true;
    renderRequestTable();
    renderSchedule();
    renderReceipts();
    renderCustomerDashboard();
    return;
  }

  noLoans.hidden = true;
  content.hidden = false;
  toolbar.hidden = false;

  const selectedIndex = Number(document.getElementById('loanSelect').value || 0);
  const loan = allLoans[selectedIndex] || allLoans[0];
  const schedule = activeCustomerTab === 'schedule' || showContractSchedule
    ? loan.schedule
    : loan.schedule_12m;
  const nextRow = schedule.find(row => row.status !== 'paid');
  const percent = loan.total_to_repay > 0
    ? Math.min(100, Math.round((loan.total_paid / loan.total_to_repay) * 100))
    : 0;

  (() => { const el = document.getElementById('loanCode'); if (el) el.textContent = `${text('loanCode')}: ${loan.loan_code}`; })();
  (() => { const el = document.getElementById('loanMeta'); if (el) el.textContent = `${loan.status} • ${loan.interest_rate}% / ${loan.rate_period}`; })();
  (() => { const el = document.getElementById('loanStatus'); if (el) el.textContent = loan.status; })();
  document.getElementById('loanStatus').className = `badge-status st-${loan.status}`;
  (() => { const el = document.getElementById('principalValue'); if (el) el.textContent = money(loan.principal, loan.currency); })();
  (() => { const el = document.getElementById('paidValue'); if (el) el.textContent = money(loan.total_paid, loan.currency); })();
  (() => { const el = document.getElementById('remainingValue'); if (el) el.textContent = money(loan.remaining, loan.currency); })();
  (() => { const el = document.getElementById('nextDueValue'); if (el) el.textContent = nextRow ? formatDate(nextRow.due_date) : text('noDue'); })();
  (() => { const el = document.getElementById('nextDueSub'); if (el) el.textContent = nextRow
    ? `${money(nextRow.unpaid_amount, loan.currency)} • ${statusLabel(nextRow.status)}`
    : text('noDue'); })();
  document.getElementById('loanProgress').style.width = `${percent}%`;
  (() => { const el = document.getElementById('loanProgressLabel'); if (el) el.textContent = `${percent}%`; })();

  const reminder = document.getElementById('reminderBanner');
  if (nextRow && nextRow.status === 'overdue') {
    reminder.hidden = false;
    reminder.className = 'reminder overdue';
    reminder.textContent = `⚠ ${text('overdueNotice')}: ${formatDate(nextRow.due_date)}`;
  } else if (nextRow && nextRow.status === 'due_soon') {
    reminder.hidden = false;
    reminder.className = 'reminder';
    reminder.textContent = `⏰ ${text('dueSoonNotice')}: ${formatDate(nextRow.due_date)}`;
  } else {
    reminder.hidden = true;
  }

  (() => { const el = document.getElementById('officerName'); if (el) el.textContent = loan.co_name || '-'; })();
  (() => { const el = document.getElementById('officerPhone'); if (el) el.textContent = loan.co_phone || ''; })();
  document.getElementById('officerCall').href = `tel:${String(loan.co_phone || '').replace(/\s+/g, '')}`;

  renderSchedule();
  renderReceipts();
  renderRequestTable();
  renderCustomerDashboard();
}

function selectedLoan() {
  return allLoans[Number(document.getElementById('loanSelect').value || 0)] || allLoans[0] || null;
}

function renderSchedule() {
  const loan = selectedLoan();
  const body = document.getElementById('scheduleBody');
  const empty = document.getElementById('scheduleEmpty');
  if (!loan) {
    body.innerHTML = '';
    empty.hidden = false;
    return;
  }

  const schedule = activeCustomerTab === 'schedule' || showContractSchedule
    ? loan.schedule
    : loan.schedule_12m;
  const nextRow = schedule.find(row => row.status !== 'paid');
  empty.hidden = true;
  body.innerHTML = schedule.map(row => `
    <tr class="${nextRow && row.month_no === nextRow.month_no ? 'current-row' : ''}">
      <td>${row.month_no}</td>
      <td>${formatDate(row.due_date)}</td>
      <td>${money(row.principal_due, loan.currency)}</td>
      <td>${money(row.interest_due, loan.currency)}</td>
      <td><strong>${money(row.total_due, loan.currency)}</strong></td>
      <td>${money(row.paid_amount, loan.currency)}</td>
      <td>${money(row.balance_after, loan.currency)}</td>
      <td><span class="badge-status ${statusClass(row.status)}">${statusLabel(row.status)}</span></td>
    </tr>
  `).join('');
}

function renderReceipts() {
  const loan = selectedLoan();
  const container = document.getElementById('receiptsContainer');
  const empty = document.getElementById('receiptsEmpty');
  if (!loan || !loan.payments || !loan.payments.length) {
    container.innerHTML = '';
    empty.hidden = false;
    empty.textContent = text('emptyReceipts');
    return;
  }

  empty.hidden = true;
  container.innerHTML = loan.payments.map(payment => {
    const status = String(payment.status || 'approved').toLowerCase();
    const pending = ['pending', 'pending_owner_verification', 'owner_verified'].includes(status);
    const rejected = status === 'rejected';
    const receiptStatus = receiptStatusKey(status);
    const receiptStatusClass = status === 'owner_verified'
      ? 'st-pending'
      : pending ? 'st-due_soon' : rejected ? 'st-overdue' : 'st-paid';
    const proofImage = typeof payment.receipt_image === 'string'
      && /^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(payment.receipt_image)
      ? `<a href="${esc(payment.receipt_image)}" target="_blank" rel="noopener noreferrer">${text('viewProof')}</a>`
      : '';
    const reference = payment.transaction_ref
      ? `<span>${text('paymentRef')}: ${esc(payment.transaction_ref)}</span>`
      : '';
    return `
      <div class="payment-row">
        <div class="payment-row-main">
          <div class="payment-row-title">
            <span>#${payment.payment_id || String(payment.id).slice(0, 8)}</span>
            <span class="badge-status ${receiptStatusClass}">${text(receiptStatus)}</span>
          </div>
          <div class="payment-row-meta">${formatDate(payment.payment_date)} • ${payment.payment_method || 'Cash'}</div>
          ${reference || proofImage ? `<div class="payment-row-meta">${[reference, proofImage].filter(Boolean).join(' • ')}</div>` : ''}
        </div>
        <div class="payment-row-amount">${money(payment.amount, loan.currency)}</div>
        <button class="btn btn-secondary btn-sm" type="button" data-receipt="${encodeURIComponent(JSON.stringify({
          payment_id: payment.payment_id || String(payment.id).slice(0, 8),
          borrower_name: loan.borrower_name,
          loan_code: loan.loan_code,
          payment_date: payment.payment_date,
          payment_method: payment.payment_method,
          transaction_ref: payment.transaction_ref,
          status: payment.status,
          amount: money(payment.amount, loan.currency)
        }))}">${text('print')}</button>
      </div>
    `;
  }).join('');

  container.querySelectorAll('[data-receipt]').forEach(button => {
    button.onclick = () => printReceiptFromData(JSON.parse(decodeURIComponent(button.dataset.receipt)));
  });
}

function printReceiptFromData(receipt) {
  printReceipt(`
    <div class="head"><div><h1>PAYMENT RECEIPT</h1><div class="sub">បង្កាន់ដៃទូទាត់ប្រាក់</div></div><strong>${receipt.payment_id}</strong></div>
    <table>
      <tr><td>Customer</td><td>${esc(receipt.borrower_name)}</td></tr>
      <tr><td>Loan Code</td><td>${esc(receipt.loan_code)}</td></tr>
      <tr><td>Date</td><td>${formatDate(receipt.payment_date)}</td></tr>
      <tr><td>Method</td><td>${esc(receipt.payment_method || 'Cash')}</td></tr>
      ${receipt.transaction_ref ? `<tr><td>${text('paymentRef')}</td><td>${esc(receipt.transaction_ref)}</td></tr>` : ''}
      <tr><td>Status</td><td>${text(receiptStatusKey(receipt.status))}</td></tr>
      <tr><td>Amount Paid</td><td class="amt">${receipt.amount}</td></tr>
    </table>
    <div class="foot">Loan Tracker • Customer Portal</div>
  `);
}

function receiptStatusKey(status) {
  const normalized = String(status || 'approved').toLowerCase();
  if (normalized === 'pending_owner_verification') return 'pendingOwnerVerification';
  if (normalized === 'owner_verified') return 'ownerVerifiedWaitingCo';
  if (normalized === 'pending' || normalized === 'rejected') return normalized;
  return 'approved';
}

function requestStatusLabel(status) {
  const labels = {
    pending_accountant_review: text('waitingAccountantReview'),
    accountant_approved: text('accountantApprovedWaitingDisbursement'),
    pending_co_review: text('waitingCoReview'),
    pending_owner_approval: text('waitingOwnerApproval'),
    owner_approved: text('ownerApprovedWaitingDisbursement'),
    disbursed: text('disbursed'),
    rejected: text('rejected'),
    cancelled: text('requestCancelled'),
    pending: text('waitingCoReview'),
    approved: text('disbursed')
  };
  return labels[status] || status;
}

function requestStatusClass(status) {
  return {
    pending_accountant_review: 'st-due_soon',
    accountant_approved: 'st-pending',
    pending_co_review: 'st-due_soon',
    pending_owner_approval: 'st-due_soon',
    owner_approved: 'st-pending',
    disbursed: 'st-paid',
    pending: 'st-due_soon',
    approved: 'st-paid',
    rejected: 'st-overdue',
    cancelled: 'st-pending'
  }[status] || 'st-pending';
}

function renderRequestTable() {
  const body = document.getElementById('requestTableBody');
  if (!loanRequests.length) {
    body.innerHTML = `<tr><td colspan="5" class="table-empty">${text('noRequests')}</td></tr>`;
    return;
  }
  body.innerHTML = loanRequests.map(request => `
    <tr>
      <td><strong>${esc(request.request_id)}</strong></td>
      <td>${money(request.amount ?? request.requested_amount, request.currency)}</td>
      <td>${request.term_months} ${lang() === 'km' ? 'ខែ' : 'months'}</td>
      <td><span class="badge-status ${requestStatusClass(request.status)}">${requestStatusLabel(request.status)}</span></td>
      <td>${formatDate(request.created_at)}</td>
    </tr>
  `).join('');
}

function normalizeLocation(value) {
  return String(value || '').trim().toLocaleLowerCase();
}

function locationMatches(candidate, selected) {
  const candidateParts = String(candidate || '').split('/').map(normalizeLocation).filter(Boolean);
  const selectedParts = String(selected || '').split('/').map(normalizeLocation).filter(Boolean);
  return selectedParts.some(selectedPart => candidateParts.some(candidatePart =>
    candidatePart === selectedPart || candidatePart.includes(selectedPart) || selectedPart.includes(candidatePart)
  ));
}

function provinceLocationMatches(candidate, selected) {
  const expandProvinceAliases = value => String(value || '').split('/').map(normalizeLocation).filter(Boolean)
    .flatMap(part => {
      const province = cambodianProvinces.find(item =>
        normalizeLocation(item.km) === part || normalizeLocation(item.en) === part
      );
      return province ? [normalizeLocation(province.km), normalizeLocation(province.en)] : [part];
    });
  const candidateParts = expandProvinceAliases(candidate);
  const selectedParts = expandProvinceAliases(selected);
  return selectedParts.some(selectedPart => candidateParts.some(candidatePart =>
    candidatePart === selectedPart || candidatePart.includes(selectedPart) || selectedPart.includes(candidatePart)
  ));
}

function formatOfficerPhone(value) {
  const phone = String(value || '').trim();
  if (/^\d{9}$/.test(phone)) return `${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6)}`;
  if (/^\d{10}$/.test(phone)) return `${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6)}`;
  return phone || (lang() === 'km' ? 'គ្មានលេខទូរស័ព្ទ' : 'No phone');
}

function officerLocation(co) {
  const province = co.province || (lang() === 'km' ? 'មិនបានកំណត់ខេត្ត' : 'Province not set');
  const district = co.district || (lang() === 'km' ? 'មិនបានកំណត់ស្រុក' : 'District not set');
  const phone = formatOfficerPhone(co.phone || co.phone_number);
  return `${province} (${district}) • ${phone}`;
}

function renderCreditOfficers() {
  const select = document.getElementById('requestCo');
  const province = document.getElementById('requestProvince').value;
  const district = document.getElementById('requestDistrict').value;
  const selected = select.value;
  const rank = co => {
    const sameProvince = province && provinceLocationMatches(co.province, province);
    const sameDistrict = district && locationMatches(co.district, district);
    if (sameProvince && sameDistrict) return 0;
    if (sameProvince) return 1;
    if (sameDistrict) return 2;
    return 3;
  };
  const sorted = [...creditOfficers].sort((a, b) =>
    rank(a) - rank(b) || String(a.full_name).localeCompare(String(b.full_name))
  );
  const provinceOfficers = province
    ? sorted.filter(co => provinceLocationMatches(co.province, province))
    : sorted;
  select.innerHTML = `<option value="">${esc(text('autoAssign'))}</option>` + provinceOfficers.map(co =>
    `<option value="${esc(co.id)}">${esc(co.full_name)} — 📍 ${esc(officerLocation(co))}</option>`
  ).join('');
  select.value = provinceOfficers.some(co => co.id === selected) ? selected : '';

  const districtOptions = [...new Set(creditOfficers
    .filter(co => !province || provinceLocationMatches(co.province, province))
    .map(co => co.district).filter(Boolean))].sort();
  document.getElementById('districtSuggestions').innerHTML = districtOptions
    .map(value => `<option value="${esc(value)}"></option>`).join('');

  const nearby = province || district
    ? sorted.filter(co =>
      (province && provinceLocationMatches(co.province, province))
      || (district && locationMatches(co.district, district)))
    : [];
  const preview = document.getElementById('nearbyCoPreview');
  if (!nearby.length) {
    preview.innerHTML = `<div class="nearby-co-heading">${esc(text('nearbyCOs'))}</div><p>${esc(text('noNearbyCOs'))}</p>`;
    return;
  }
  preview.innerHTML = `<div class="nearby-co-heading">${esc(text('nearbyCOs'))}</div>` +
    nearby.slice(0, 5).map(co => `
      <button class="nearby-co-item" type="button" data-nearby-co="${esc(co.id)}">
        <strong>${esc(co.full_name)}</strong>
        <span>📍 ${esc(officerLocation(co))}</span>
        <span class="nearby-co-action">${esc(text('selectCO'))}</span>
      </button>
    `).join('');
  preview.querySelectorAll('[data-nearby-co]').forEach(button => {
    button.onclick = () => {
      select.value = button.dataset.nearbyCo;
      select.dispatchEvent(new Event('change'));
    };
  });
}

function switchCustomerTab(tab) {
  if (!['overview', 'schedule', 'receipts', 'apply'].includes(tab)) return;
  activeCustomerTab = tab;
  document.querySelectorAll('[data-view]').forEach(view => {
    view.hidden = view.dataset.view !== tab;
  });
  document.querySelectorAll('[data-customer-tab]').forEach(link => {
    link.classList.toggle('active', link.dataset.customerTab === tab);
  });
  applyText();
  renderLoan();
  window.history.replaceState(null, '', `#${tab === 'apply' ? 'apply-loan' : tab === 'schedule' ? 'repayment-schedule' : tab === 'receipts' ? 'payment-receipts' : 'overview'}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.switchCustomerTab = switchCustomerTab;

function populateLoanSelect() {
  const select = document.getElementById('loanSelect');
  select.innerHTML = allLoans.map((loan, index) =>
    `<option value="${index}">${loan.loan_code} — ${money(loan.principal, loan.currency)} (${loan.status})</option>`
  ).join('');
}

function openPaymentModal(amountDue = null) {
  const loan = allLoans[Number(document.getElementById('loanSelect').value || 0)];
  if (!loan) return;
  const paymentDestinationConfigured = [
    paymentInstructions.owner_bank_name,
    paymentInstructions.owner_bank_account_name,
    paymentInstructions.owner_bank_account_number,
    paymentInstructions.owner_bank_qr
  ].some(value => String(value || '').trim());
  if (!paymentDestinationConfigured) {
    toast(text('paymentInstructionsMissing'), 'warning');
    return;
  }
  const nextRow = loan.schedule.find(row => row.status !== 'paid');
  document.getElementById('paymentAmount').value = amountDue ?? (nextRow ? nextRow.unpaid_amount : loan.remaining);
  openModal('paymentModal');
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(text('error')));
    reader.readAsDataURL(file);
  });
}

async function loadPortal() {
  try {
    const [portal] = await Promise.all([
      apiRequest('/api/customer/me'),
      loadNearbyCos(),
      loadTierExchangeRate()
    ]);
    let requestResult = { data: [] };
    try {
      requestResult = await apiRequest('/api/customer/loan-requests');
    } catch (error) {
      toast(error.message, 'warning');
    }
    profile = portal.profile || profile;
    const requestFullName = document.getElementById('requestFullName');
    if (requestFullName && !requestFullName.value) {
      requestFullName.value = profile.full_name || profile.name || '';
    }
    allLoans = Array.isArray(portal.loans) ? portal.loans : [];
    loanRequests = requestResult.data || [];
    paymentInstructions = portal.payment_instructions || {};
    localStorage.setItem('lt_user', JSON.stringify(profile));
    localStorage.setItem('user', JSON.stringify(profile));
    updateCustomerLayoutProfile(profile);
    document.getElementById('requestPhone').value = profile.phone_number || '';
    renderCreditOfficers();
    populateLoanSelect();
    applyText();
    renderLoan();
    await loadCustomerNotifications();
  } catch (error) {
    toast(error.message, 'error');
  }

  async function loadNearbyCos() {
    const result = await apiRequest('/api/customer/cos');
    creditOfficers = Array.isArray(result.data) ? result.data : [];
    renderCreditOfficers();
  }
}

async function refreshCustomerPayments() {
  if (document.hidden) return;
  try {
    const portal = await apiRequest('/api/customer/me');
    const refreshedLoans = Array.isArray(portal.loans) ? portal.loans : [];
    unreadNotificationCount = Number(portal.unread_notifications_count) || 0;
    const snapshot = loans => JSON.stringify(loans.map(loan => [
      loan.id,
      loan.remaining,
      (loan.payments || []).map(payment => [payment.id, payment.status, payment.amount]),
      (loan.reminder_schedule || []).map(payment => [payment.due_date, payment.unpaid_amount, payment.status])
    ]));
    renderPaymentReminders();
    updateCustomerNotificationBadge();
    if (snapshot(refreshedLoans) === snapshot(allLoans)) return;

    const selectedLoanId = selectedLoan()?.id;
    allLoans = refreshedLoans;
    populateLoanSelect();
    const selectedIndex = allLoans.findIndex(loan => String(loan.id) === String(selectedLoanId));
    if (selectedIndex >= 0) document.getElementById('loanSelect').value = String(selectedIndex);
    renderLoan();
    renderPaymentReminders();
    updateCustomerNotificationBadge();
  } catch (error) {
    console.error('Unable to refresh customer payment status:', error);
  }
}

function bindEvents() {
  document.querySelectorAll('[data-close-modal]').forEach(button => {
    button.onclick = () => closeModal(button.dataset.closeModal);
  });
  document.getElementById('profileAvatarFile').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      event.target.value = '';
      toast(text('avatarUnsupported'), 'warning');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      event.target.value = '';
      toast(text('avatarTooLarge'), 'warning');
      return;
    }
    try {
      profileAvatarDraft = await readFileAsDataUrl(file);
      renderProfileAvatarPreview(profileAvatarDraft);
    } catch (error) {
      event.target.value = '';
      toast(text('error'), 'error');
    }
  });
  document.getElementById('removeProfilePhoto').onclick = () => {
    profileAvatarDraft = null;
    document.getElementById('profileAvatarFile').value = '';
    renderProfileAvatarPreview(null);
  };
  document.getElementById('customerProfileForm').addEventListener('submit', async event => {
    event.preventDefault();
    const button = document.getElementById('saveCustomerProfile');
    button.disabled = true;
    try {
      const payload = {
        full_name: document.getElementById('profileFullName').value.trim(),
        phone_number: document.getElementById('profilePhone').value.trim(),
        province: document.getElementById('profileProvince').value.trim(),
        address: document.getElementById('profileAddress').value.trim()
      };
      if (profileAvatarDraft !== undefined) payload.avatar_url = profileAvatarDraft;
      const result = await Api.put('/api/customer/profile', payload);
      profile = { ...profile, ...(result.data || {}) };
      localStorage.setItem('lt_user', JSON.stringify(profile));
      localStorage.setItem('user', JSON.stringify(profile));
      if (Api.user) Api.user = { ...Api.user, ...profile };
      updateCustomerLayoutProfile(profile);
      const requestName = document.getElementById('requestFullName');
      const requestPhone = document.getElementById('requestPhone');
      if (requestName) requestName.value = profile.full_name || '';
      if (requestPhone) requestPhone.value = profile.phone_number || '';
      profileAvatarDraft = undefined;
      applyText();
      toast(text('profileUpdated'), 'success');
      closeModal('customerProfileModal');
    } catch (error) {
      toast(profileErrorMessage(error, text('profileSaveFailed')), 'error');
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById('customerPasswordForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const currentPassword = document.getElementById('profileCurrentPassword').value;
    const newPassword = document.getElementById('profileNewPassword').value;
    const confirmPassword = document.getElementById('profileConfirmPassword').value;
    if (newPassword !== confirmPassword) {
      toast(text('passwordMismatch'), 'warning');
      return;
    }
    const button = document.getElementById('changeCustomerPassword');
    button.disabled = true;
    try {
      await Api.put('/api/customer/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword
      });
      form.reset();
      toast(text('passwordChanged'), 'success');
    } catch (error) {
      toast(profileErrorMessage(error, text('passwordSaveFailed')), 'error');
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById('emptyRequestBtn').onclick = () => switchCustomerTab('apply');
  document.getElementById('promoApplyLoanBtn').onclick = () => switchCustomerTab('apply');
  document.getElementById('upcomingViewAll').onclick = () => switchCustomerTab('schedule');
  document.getElementById('recentViewAll').onclick = () => switchCustomerTab('receipts');
  document.getElementById('payNowBtn').onclick = openPaymentModal;
  document.getElementById('loanSelect').onchange = renderLoan;
  document.getElementById('requestAmount').addEventListener('input', updateLoanTierNotice);
  document.getElementById('requestCurrency').addEventListener('change', updateLoanTierNotice);
  document.getElementById('requestIdCardNumber').addEventListener('input', updateLoanTierNotice);
  document.getElementById('requestIdCardFile').addEventListener('change', updateLoanTierNotice);
  document.getElementById('requestGuarantorIdNumber').addEventListener('input', updateLoanTierNotice);
  document.getElementById('requestGuarantorId').addEventListener('change', updateLoanTierNotice);
  const borrowDateInput = document.getElementById('requestBorrowDate');
  const repaymentDateInput = document.getElementById('requestRepaymentDate');
  const validateRequestDates = () => {
    repaymentDateInput.min = borrowDateInput.value;
    repaymentDateInput.setCustomValidity(
      borrowDateInput.value && repaymentDateInput.value && repaymentDateInput.value <= borrowDateInput.value
        ? text('repaymentDateInvalid')
        : ''
    );
  };
  borrowDateInput.addEventListener('change', validateRequestDates);
  repaymentDateInput.addEventListener('change', validateRequestDates);
  document.getElementById('requestDisbursementMethod').addEventListener('change', updateDisbursementFields);
  document.getElementById('requestProvince').onchange = renderCreditOfficers;
  document.getElementById('requestDistrict').oninput = renderCreditOfficers;
  document.getElementById('toggleScheduleBtn').onclick = () => {
    showContractSchedule = !showContractSchedule;
    applyText();
    renderLoan();
  };

  document.getElementById('loanRequestForm').onsubmit = async event => {
    event.preventDefault();
    const button = document.getElementById('submitLoanRequest');
    button.disabled = true;
    button.textContent = text('loading');
    try {
      const form = event.target;
      const borrowDate = borrowDateInput.value;
      const repaymentDate = repaymentDateInput.value;
      if (!borrowDate || !repaymentDate || repaymentDate <= borrowDate) {
        throw new Error(text('repaymentDateInvalid'));
      }
      const disbursementMethod = document.getElementById('requestDisbursementMethod').value;
      const borrowerBankAccount = document.getElementById('borrowerBankAccount').value.trim();
      const borrowerBankQr = await readOptionalImageUpload('borrowerBankQr');
      if (disbursementMethod === 'digital_qr' && !borrowerBankAccount && !borrowerBankQr) {
        throw new Error(text('borrowerBankAccount'));
      }
      if (disbursementMethod === 'in_person' && !document.getElementById('meetingLocation').value.trim()) {
        throw new Error(text('meetingLocation'));
      }
      const [idCardDoc, birthCertificateDoc, collateralDoc, guarantorIdDoc] = await Promise.all([
        readOptionalUpload('requestIdCardFile'),
        readOptionalUpload('requestBirthCertificate'),
        readOptionalUpload('requestCollateralDoc'),
        readOptionalUpload('requestGuarantorId')
      ]);
      const result = await apiRequest('/api/customer/loan-requests', {
        method: 'POST',
        body: JSON.stringify({
          full_name: document.getElementById('requestFullName').value.trim(),
          amount: document.getElementById('requestAmount').value,
          requested_amount: document.getElementById('requestAmount').value,
          duration: form.term_months.value,
          currency: form.currency.value,
          term_months: form.term_months.value,
          reason: form.reason.value.trim(),
          purpose: form.reason.value.trim(),
          notes: form.notes.value,
          phone: document.getElementById('requestPhone').value,
          phone_number: document.getElementById('requestPhone').value,
          borrow_date: borrowDate,
          repayment_date: repaymentDate,
          id_card_number: document.getElementById('requestIdCardNumber').value.trim(),
          id_card_doc: idCardDoc,
          birth_certificate_doc: birthCertificateDoc,
          collateral_type: document.getElementById('requestCollateralType').value.trim(),
          collateral_doc: collateralDoc,
          guarantor_name: document.getElementById('requestGuarantorName').value.trim(),
          guarantor_phone: document.getElementById('requestGuarantorPhone').value.trim(),
          guarantor_id_card_number: document.getElementById('requestGuarantorIdNumber').value.trim(),
          guarantor_id_card_doc: guarantorIdDoc,
          co_id: document.getElementById('requestCo').value || null,
          assigned_co_id: document.getElementById('requestCo').value || null,
          province: document.getElementById('requestProvince').value,
          customer_province: document.getElementById('requestProvince').value,
          address: document.getElementById('requestDistrict').value.trim(),
          customer_district: document.getElementById('requestDistrict').value.trim(),
          disbursement_method: disbursementMethod,
          borrower_bank_account: borrowerBankAccount,
          borrower_bank_qr: borrowerBankQr,
          meeting_location: document.getElementById('meetingLocation').value.trim(),
          meeting_note: document.getElementById('meetingNote').value.trim()
        })
      });
      loanRequests.unshift(result.data);
      form.reset();
      const requestFullName = document.getElementById('requestFullName');
      requestFullName.value = profile.full_name || profile.name || '';
      updateLoanTierNotice();
      updateDisbursementFields();
      validateRequestDates();
      renderCreditOfficers();
      renderRequestTable();
      toast(text('requestSuccess'), 'success');
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      button.disabled = false;
      button.textContent = text('submitRequest');
    }
  };

  document.getElementById('paymentForm').onsubmit = async event => {
    event.preventDefault();
    const button = document.getElementById('submitPayment');
    button.disabled = true;
    button.textContent = text('loading');
    try {
      const loan = allLoans[Number(document.getElementById('loanSelect').value || 0)];
      const proofImage = await readOptionalImageUpload('paymentProof');
      if (!proofImage) throw new Error(text('receiptRequired'));
      await apiRequest('/api/customer/repay', {
        method: 'POST',
        body: JSON.stringify({
          loan_id: loan.id,
          amount: document.getElementById('paymentAmount').value,
          payment_method: document.getElementById('paymentMethod').value,
          transaction_ref: document.getElementById('paymentReference').value.trim(),
          proof_image: proofImage,
          receipt_url: proofImage
        })
      });
      closeModal('paymentModal');
      event.target.reset();
      toast(text('paymentSuccess'), 'success');
      await loadPortal();
    } catch (error) {
      toast(error.message, 'error');
    } finally {
      button.disabled = false;
      button.textContent = text('submitPayment');
    }
  };
}

window.onLanguageChanged = () => {
  applyText();
  renderLoan();
  renderPaymentReminders();
  renderCustomerNotifications();
};

initTheme();
renderCustomerLayout(profile);
mountPortalContent();
mountGlobals();
bindEvents();
I18n.setLang(I18n.lang);
applyText();
const initialTab = {
  '#repayment-schedule': 'schedule',
  '#payment-receipts': 'receipts',
  '#apply-loan': 'apply'
}[window.location.hash] || 'overview';
switchCustomerTab(initialTab);
loadPortal();
window.addEventListener('focus', refreshCustomerPayments);
window.addEventListener('focus', loadCustomerNotifications);
window.setInterval(refreshCustomerPayments, 30000);
window.setInterval(() => {
  if (!document.hidden) loadCustomerNotifications();
}, 30000);
