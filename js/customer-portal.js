const customerToken = Api.token || localStorage.getItem('loan_tracker_token')
  || localStorage.getItem('token')
  || localStorage.getItem('authToken')
  || localStorage.getItem('accessToken');

if (!customerToken) {
  location.href = 'customer-login.html';
}

if (customerToken && !Api.token) {
  Api.token = customerToken;
}

let profile = {};
try {
  profile = JSON.parse(localStorage.getItem('lt_user') || localStorage.getItem('user') || '{}');
} catch (_) {
  profile = {};
}

let allLoans = [];
const disbursementReceiptCache = new Map();
let payoffRequests = [];
let activePayoffPaymentRequest = null;
let loanRequests = [];
let borrowingEligibility = null;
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
let payoffMode = 'early';
let selectedInterestMonths = '1';

const cambodianProvinces = window.CAMBODIA_PROVINCES;

const copy = {
  km: {
    customerPortalTitle: 'គណនីអតិថិជន',
    closeLabel: 'បិទ',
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
    markAllRead: 'អានទាំងអស់',
    noNotifications: 'មិនមានការជូនដំណឹងទេ',
    notificationError: 'មិនអាចផ្ទុកការជូនដំណឹងបានទេ',
    justNow: 'ឥឡូវនេះ',
    minutesAgo: 'នាទីមុន',
    hoursAgo: 'ម៉ោងមុន',
    daysAgo: 'ថ្ងៃមុន',
    reminderPayNow: 'បង់ប្រាក់ឥឡូវនេះ',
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
    customerRole: 'អតិថិជន',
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
    autoAssign: 'ចាត់តាំងដោយស្វ័យប្រវត្តិ',
    customerProvince: 'ជ្រើសរើសខេត្ត-រាជធានី',
    customerDistrict: 'អាសយដ្ឋាន (ស្រុក/ខណ្ឌ)',
    allProvinces: 'គ្រប់ខេត្តទាំងអស់',
    nearbyCOs: 'មន្ត្រីឥណទាននៅជិតអ្នក',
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
    payoffCalculator: 'គណនាការបង់ផ្ដាច់',
    payoffCalculatorSubtitle: 'គណនាតម្លៃបង់ផ្ដាច់មុនកាលកំណត់ និងផែនការបង់តែការប្រាក់',
    payoffSelectLoan: 'ជ្រើសរើសកម្ចីសកម្ម',
    payoffEarly: 'បង់ផ្ដាច់មុនកាលកំណត់',
    payoffInterestOnly: 'បង់តែការប្រាក់',
    payoffDate: 'ថ្ងៃបង់ផ្ដាច់',
    payoffFee: 'ថ្លៃសេវាបង់ផ្ដាច់មុន (%)',
    payoffRemainingTerm: 'រយៈពេលនៅសល់',
    payoffRate: 'អត្រាការប្រាក់',
    payoffPaymentMethod: 'វិធីទូទាត់ប្រាក់',
    payoffKhqr: 'ABA KHQR',
    payoffCash: 'ប្រគល់សាច់ប្រាក់ផ្ទាល់ / Cash',
    payoffNotes: 'ចំណាំបន្ថែម (ជាជម្រើស)',
    payoffSummary: 'សង្ខេបការបង់ផ្ដាច់',
    payoffAsOf: 'គណនាគិតត្រឹមថ្ងៃទី',
    payoffEarlyFee: 'ថ្លៃសេវាបង់ផ្តាច់មុន',
    payoffMonthsSelected: 'ចំនួនខែដែលបានជ្រើស',
    payoffInterestRemaining: 'ការប្រាក់តាមកាលវិភាគនៅសល់',
    payoffInterestTotal: 'ការប្រាក់សរុបត្រូវបង់',
    payoffSubmit: 'ស្នើសុំបង់ផ្តាច់',
    payoffSubmitting: 'កំពុងបញ្ជូន...',
    remainingPrincipal: 'ប្រាក់ដើមនៅសល់',
    accruedInterest: 'ការប្រាក់ដល់ថ្ងៃផ្ដាច់',
    totalPayoff: 'សរុបត្រូវបង់ផ្ដាច់',
    monthlyInterestOnly: 'ការប្រាក់ប្រចាំខែ',
    finalMonthPayoff: 'បង់ផ្ដាច់ខែចុងក្រោយ',
    totalCost: 'សរុបត្រូវបង់ទាំងអស់',
    youSave: 'អ្នកចំណេញបាន',
    requestEarlyPayoff: 'ស្នើសុំបង់ផ្ដាច់',
    requestInterestOnly: 'ស្នើសុំបង់តែការប្រាក់',
    payoffComparison: 'ប្រៀបធៀបផែនការបង់',
    currentSchedule: 'តារាងបង់ប្រាក់បច្ចុប្បន្ន',
    interestOnlySchedule: 'ផែនការបង់តែការប្រាក់',
    payoffMonth: 'ខែ',
    payoffDifference: 'ភាពខុសគ្នា',
    noActiveLoan: 'អ្នកមិនទាន់មានកម្ចីសកម្មនៅឡើយទេ',
    noActiveLoanDesc: 'សូមស្នើសុំកម្ចីថ្មី ដើម្បីប្រើឧបករណ៍គណនាការបង់ផ្ដាច់។',
    payoffConfirm: 'បញ្ជូនសំណើនេះទៅ CO / អ្នកគណនេយ្យ ដើម្បីពិនិត្យ?',
    payoffSubmitted: 'បានបញ្ជូនសំណើការបង់ផ្ដាច់រួចរាល់',
    payoffRequestFailed: 'មិនអាចបញ្ជូនសំណើបានទេ',
    payoffApprovedBannerTitle: 'សំណើ{type}ត្រូវបានអនុម័ត',
    payoffApprovedBannerDesc: 'កម្ចី {loan} — ចំនួនត្រូវបង់៖ {amount}។ សូមទូទាត់ប្រាក់ និងបង្ហោះបង្កាន់ដៃ។',
    payoffPendingVerifyTitle: 'កំពុងរង់ចាំការផ្ទៀងផ្ទាត់បង្កាន់ដៃបង់ប្រាក់',
    payoffPendingVerifyDesc: 'កម្ចី {loan} ({type}) — {amount}។ CO / Accountant កំពុងពិនិត្យបង្កាន់ដៃរបស់អ្នក។',
    payoffConfirmedTitle: 'ការបង់ប្រាក់ត្រូវបានបញ្ជាក់រួចរាល់',
    payoffConfirmedDesc: 'កម្ចី {loan} ({type}) — {amount} ត្រូវបានទទួលស្គាល់។',
    payNowBtn: 'បង់ប្រាក់ឥឡូវនេះ',
    payoffPayModalTitle: 'ចំនួនប្រាក់ត្រូវបង់',
    payoffBankInfoTitle: 'គណនីធនាគារ និង KHQR សម្រាប់ទូទាត់',
    payoffSlipLabel: 'បង្ហោះបង្កាន់ដៃ / រូបថតការផ្ទេរប្រាក់',
    payoffTxnRefLabel: 'លេខយោងប្រតិបត្តិការ (ជាជម្រើស)',
    payoffPayNoteLabel: 'កំណត់ចំណាំ (ជាជម្រើស)',
    payoffSubmitPaymentBtn: 'បញ្ជាក់ការបង់ប្រាក់',
    payoffPaymentSubmitted: 'បានបញ្ជូនបង្កាន់ដៃបង់ប្រាក់រួចរាល់ — កំពុងរង់ចាំការផ្ទៀងផ្ទាត់!',
    payoffSlipRequired: 'សូមបង្ហោះរូបថតបង្កាន់ដៃបង់ប្រាក់',
    payoffKhqrScan: 'ស្កេន KHQR ដើម្បីទូទាត់',
    paidOffLabel: 'បានបង់ផ្ដាច់',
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
    waitingOwnerApproval: 'រង់ចាំម្ចាស់ប្រព័ន្ធអនុម័ត',
    ownerApprovedWaitingDisbursement: 'ម្ចាស់ប្រព័ន្ធបានអនុម័ត - រង់ចាំ CO ទម្លាក់ប្រាក់',
    disbursed: 'បានបញ្ចេញប្រាក់',
    pendingOwnerVerification: 'រង់ចាំម្ចាស់ប្រព័ន្ធពិនិត្យការទទួលប្រាក់',
    ownerVerifiedWaitingCo: 'ម្ចាស់ប្រព័ន្ធបានផ្ទៀងផ្ទាត់ - រង់ចាំ CO អនុម័ត',
    submitted: 'បានបញ្ជូន',
    requestTitle: 'ស្នើសុំកម្ចីថ្មី',
    requestIntro: 'បំពេញព័ត៌មានខាងក្រោម។ សំណើរបស់អ្នកនឹងត្រូវបានបញ្ជូនទៅគណនេយ្យករនៃខេត្ត/សាខាដែលអ្នកបានជ្រើសរើស។',
    borrowingEligibility: 'កម្ចីសកម្ម៖ {active} / {max} • ឥណទាននៅសល់៖ ${available} • អប្បបរមា៖ $10',
    activeLoansPill: 'កម្ចីសកម្ម',
    remainingLimitPill: 'ឥណទាននៅសល់',
    minimumAmountPill: 'ចំនួនអប្បបរមា',
    pendingRequestNotice: 'សំណើកម្ចីរបស់អ្នកកំពុងរង់ចាំការអនុម័ត',
    officerAvailable: 'អាចជ្រើសរើសបាន',
    digitalCardTitle: 'ឌីជីថល / ផ្ទេរតាម QR',
    digitalCardDesc: 'ទទួលប្រាក់តាម KHQR ឬធនាគារ',
    cashCardTitle: 'ប្រគល់សាច់ប្រាក់ផ្ទាល់',
    cashCardDesc: 'ជួបមន្ត្រី CO ដើម្បីទទួលសាច់ប្រាក់',
    methodRequired: 'សូមជ្រើសរើសវិធីទទួលប្រាក់កម្ចី។',
    minimumLoanError: 'ចំនួនប្រាក់កម្ចីអប្បបរមាគឺ $10 ។',
    activeLoansError: 'អ្នកបានឈានដល់ចំនួនកម្ចីសកម្មអតិបរមា ៥។ សូមសងកម្ចីដែលមានស្រាប់មួយជាមុនសិន។',
    creditLimitError: 'សំណើនេះលើសកម្រិតឥណទានអតិបរមា ${limit} ។',
    overdueLoanError: 'អ្នកមានកម្ចីហួសកាលកំណត់។ សូមទូទាត់ប្រាក់ហួសកាលកំណត់មុនពេលខ្ចីប្រាក់ម្ដងទៀត។',
    pendingLoanError: 'អ្នកមានសំណើកម្ចីមួយកំពុងរង់ចាំការអនុម័តរួចហើយ។',
    amount: 'ចំនួនទឹកប្រាក់ស្នើសុំ',
    fullName: 'ឈ្មោះពេញ',
    requestDetailsTitle: 'ព័ត៌មានស្នើសុំកម្ចី',
    requestDocumentsTitle: 'ឯកសារ និងវិធីទទួលប្រាក់',
    borrowDate: 'ថ្ងៃខែដែលខ្ចី',
    repaymentDate: 'ថ្ងៃខែត្រូវសង',
    repaymentDateInvalid: 'ថ្ងៃសងត្រូវតែនៅក្រោយថ្ងៃខ្ចី។',
    loanReason: 'មូលហេតុនៃការខ្ចី',
    borrowerIdCard: 'អត្តសញ្ញាណប័ណ្ណអ្នកខ្ចី',
    uploadIdCard: 'អត្តសញ្ញាណប័ណ្ណ',
    borrowerPhoto: 'រូបថតអ្នកខ្ចី',
    borrowerPhotoTypes: 'JPG, PNG, WebP (អតិបរមា 1.5 MB)',
    borrowerPhotoRequired: 'សូមបង្ហោះរូបថតអ្នកខ្ចី។',
    unsupportedBorrowerPhoto: 'សូមប្រើរូបភាព JPG, PNG ឬ WebP។',
    borrowerPhotoTooLarge: 'រូបថតអ្នកខ្ចីមិនអាចធំជាង 1.5 MB បានទេ។',
    removeBorrowerPhoto: 'លុបរូបថតអ្នកខ្ចី',
    removeIdCardDocument: 'លុបឯកសារអត្តសញ្ញាណប័ណ្ណ',
    uploadPrompt: 'ចុចដើម្បីបង្ហោះ ឬអូសឯកសារមកទីនេះ',
    uploadTypes: 'JPG, PNG ឬ PDF',
    idCardHint: 'ចាំបាច់ • ទំហំឯកសារអតិបរមា ១០ MB',
    unsupportedDocument: 'សូមប្រើឯកសារ PNG, JPEG, WebP ឬ PDF។',
    unsupportedIdCardDocument: 'សូមប្រើឯកសារ JPG, PNG ឬ PDF។',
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
    currencyUsd: 'USD',
    currencyKhr: 'រៀលខ្មែរ (KHR)',
    birthCertificateHint: 'បង្ហោះសំបុត្របញ្ជាក់កំណើតជារូបភាព ឬ PDF។',
    collateralDocumentHint: 'បង្ហោះប្លង់ផ្ទះ ឬដីជារូបភាព ឬ PDF។',
    guarantorIdHint: 'ត្រូវបង្ហោះរូបភាព ឬ PDF នៃអត្តសញ្ញាណប័ណ្ណអ្នកធានា។',
    currency: 'រូបិយប័ណ្ណ',
    term: 'រយៈពេលខ្ចី (ខែ)',
    purpose: 'គោលបំណងប្រើប្រាស់',
    cancel: 'បោះបង់',
    submitRequest: 'បញ្ជូនសំណើ',
    paymentTitle: 'បង់ប្រាក់សងឥឡូវនេះ',
    paymentAmount: 'ចំនួនទឹកប្រាក់',
    paymentMethod: 'វិធីទូទាត់',
    paymentRef: 'លេខយោងប្រតិបត្តិការ',
    paymentProof: 'រូបភាពវិក្កយបត្រវេរប្រាក់',
    paymentInstructionsTitle: 'ព័ត៌មានគណនីធនាគារផ្លូវការរបស់ម្ចាស់ប្រព័ន្ធ',
    paymentInstructionsMissing: 'ម្ចាស់ប្រព័ន្ធមិនទាន់បានកំណត់ព័ត៌មានធនាគារផ្លូវការទេ។ សូមទាក់ទងអ្នកគ្រប់គ្រងមុនពេលផ្ទេរប្រាក់។',
    bankName: 'ធនាគារ',
    bankAccountName: 'ឈ្មោះគណនី',
    bankAccountNumber: 'លេខគណនី',
    bankQr: 'ស្កេន QR ផ្លូវការរបស់ម្ចាស់ប្រព័ន្ធ ដើម្បីទូទាត់ប្រាក់',
    khqrBankTransfer: 'KHQR / ផ្ទេរតាមធនាគារ',
    customerLabel: 'អតិថិជន',
    receiptFooter: 'Loan Tracker • គណនីអតិថិជន',
    receiptTitle: 'បង្កាន់ដៃទូទាត់ប្រាក់',
    disbursementReceiptTitle: 'វិក្កយបត្របញ្ចេញប្រាក់ផ្លូវការ',
    viewDisbursementReceipt: 'មើលវិក្កយបត្របញ្ចេញប្រាក់',
    printDisbursementReceipt: 'បោះពុម្ពវិក្កយបត្រ',
    disbursementStatus: 'បានបញ្ចេញប្រាក់',
    receiptNumber: 'លេខវិក្កយបត្រ',
    receiptLoanId: 'លេខកម្ចី',
    amountDisbursed: 'ចំនួនប្រាក់បានបញ្ចេញ',
    interestRate: 'អត្រាការប្រាក់',
    closeReceipt: 'បិទ',
    receiveMethod: 'វិធីទទួលប្រាក់',
    verifiedBy: 'បានផ្ទៀងផ្ទាត់ដោយ',
    loanTier: 'កម្រិតកម្ចី',
    borrowerPhoto: 'រូបថតអ្នកខ្ចី',
    nationalId: 'អត្តសញ្ញាណប័ណ្ណអ្នកខ្ចី',
    transferProof: 'ភស្តុតាងផ្ទេរប្រាក់',
    noDocument: 'មិនមានឯកសារ',
    openDocument: 'បើកមើលឯកសារ',
    emailLabel: 'អ៊ីមែល',
    disbursementReceiptError: 'មិនអាចផ្ទុកវិក្កយបត្របញ្ចេញប្រាក់បានទេ។',
    dateLabel: 'កាលបរិច្ឆេទ',
    cashLabel: 'សាច់ប្រាក់',
    amountPaidLabel: 'ចំនួនប្រាក់បានបង់',
    digitalDisbursement: 'ឌីជីថល / ផ្ទេរតាម QR ឬធនាគារ',
    inPersonDisbursement: 'ជួបផ្ទាល់ / ប្រគល់សាច់ប្រាក់',
    disbursementMethod: 'វិធីទទួលប្រាក់កម្ចី',
    borrowerBankQr: 'QR ធនាគារ',
    borrowerBankQrPrompt: 'ចុចដើម្បីបង្ហោះរូបភាព QR ធនាគាររបស់អ្នក',
    borrowerBankQrTypes: 'JPG, PNG (Max 5MB)',
    borrowerBankQrRequired: 'សូមបង្ហោះរូបភាព QR ធនាគាររបស់អ្នក។',
    unsupportedBorrowerBankQr: 'សូមប្រើរូបភាព JPG ឬ PNG។',
    borrowerBankQrTooLarge: 'រូបភាព QR មិនអាចធំជាង 5 MB បានទេ។',
    removeBorrowerBankQr: '✕ លុប',
    meetingLocation: 'ទីតាំងជួបប្រគល់សាច់ប្រាក់',
    googleMapsLink: 'តំណភ្ជាប់ Google Maps (ជាជម្រើស)',
    googleMapsLinkPlaceholder: 'https://maps.app.goo.gl/... ឬ https://www.google.com/maps?q=...',
    googleMapsLinkHint: 'បិទភ្ជាប់តំណភ្ជាប់ទីតាំងពី Google Maps ដើម្បីឱ្យបុគ្គលិក CO ងាយស្រួលស្វែងរកអ្នក',
    previewMap: 'មើលទីតាំងលើផែនទី ↗',
    invalidGoogleMapsLink: 'សូមបញ្ចូលតំណភ្ជាប់ HTTP ឬ HTTPS ដែលត្រឹមត្រូវ។',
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
    customerPortalTitle: 'Customer Portal',
    closeLabel: 'Close',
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
    noNotifications: 'No notifications',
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
    customerRole: 'Customer',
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
    autoAssign: 'Auto-assign',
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
    payoffCalculator: 'Payoff Calculator',
    payoffCalculatorSubtitle: 'Calculate an early payoff or an interest-only plan',
    payoffSelectLoan: 'Select Active Loan',
    payoffEarly: 'Full Early Payoff',
    payoffInterestOnly: 'Interest-Only',
    payoffDate: 'Payoff Date',
    payoffFee: 'Early Payoff Fee (%)',
    payoffRemainingTerm: 'Remaining term',
    payoffRate: 'Interest rate',
    payoffPaymentMethod: 'Payment method',
    payoffKhqr: 'ABA KHQR',
    payoffCash: 'Cash',
    payoffNotes: 'Additional notes (optional)',
    payoffSummary: 'Payoff Summary',
    payoffAsOf: 'Calculated as of',
    payoffEarlyFee: 'Early payoff fee',
    payoffMonthsSelected: 'Selected months',
    payoffInterestRemaining: 'Scheduled interest remaining',
    payoffInterestTotal: 'Total interest due',
    payoffSubmit: 'Request Early Payoff',
    payoffSubmitting: 'Submitting...',
    remainingPrincipal: 'Remaining Principal',
    accruedInterest: 'Accrued Interest',
    totalPayoff: 'Total Payoff Amount',
    monthlyInterestOnly: 'Monthly Interest Only',
    finalMonthPayoff: 'Final Month Payoff',
    totalCost: 'Total Cost',
    youSave: 'You Save',
    requestEarlyPayoff: 'Request Early Payoff',
    requestInterestOnly: 'Request Interest-Only',
    payoffComparison: 'Payment Plan Comparison',
    currentSchedule: 'Current Installment Schedule',
    interestOnlySchedule: 'Interest-Only Schedule',
    payoffMonth: 'Month',
    payoffDifference: 'Difference',
    noActiveLoan: 'No active loan yet',
    noActiveLoanDesc: 'Request a new loan to use the payoff calculator.',
    payoffConfirm: 'Submit this request to the CO / Accountant for review?',
    payoffSubmitted: 'Payoff request submitted successfully',
    payoffRequestFailed: 'Unable to submit payoff request',
    payoffApprovedBannerTitle: '{type} Request Approved',
    payoffApprovedBannerDesc: 'Loan {loan} — Approved amount: {amount}. Please transfer and upload your payment slip.',
    payoffPendingVerifyTitle: 'Payment Verification Pending',
    payoffPendingVerifyDesc: 'Loan {loan} ({type}) — {amount}. CO / Accountant is reviewing your payment slip.',
    payoffConfirmedTitle: 'Payment Confirmed',
    payoffConfirmedDesc: 'Loan {loan} ({type}) — {amount} has been confirmed.',
    payNowBtn: 'Pay Now',
    payoffPayModalTitle: 'Amount Due',
    payoffBankInfoTitle: 'Branch / Company Bank Account & KHQR',
    payoffSlipLabel: 'Upload Payment Slip / Screenshot',
    payoffTxnRefLabel: 'Transaction ID / Ref (Optional)',
    payoffPayNoteLabel: 'Note (Optional)',
    payoffSubmitPaymentBtn: 'Submit Payment',
    payoffPaymentSubmitted: 'Payment proof submitted — pending CO / Accountant verification!',
    payoffSlipRequired: 'Please upload a payment slip image',
    payoffKhqrScan: 'Scan KHQR to pay',
    paidOffLabel: 'Paid Off',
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
    borrowingEligibility: 'Active Loans: {active} / {max} • Available Credit: ${available} • Min: $10',
    activeLoansPill: 'Active Loans',
    remainingLimitPill: 'Remaining Limit',
    minimumAmountPill: 'Minimum Amount',
    pendingRequestNotice: 'Your loan request is pending approval',
    officerAvailable: 'Available',
    digitalCardTitle: 'Digital / QR Transfer',
    digitalCardDesc: 'Receive funds by KHQR or bank transfer',
    cashCardTitle: 'Direct Cash Handover',
    cashCardDesc: 'Meet a CO officer to receive cash',
    methodRequired: 'Please select a loan disbursement method.',
    minimumLoanError: 'Minimum loan amount is $10.',
    activeLoansError: 'You have reached the maximum limit of 5 active loans. Please pay off an existing loan first.',
    creditLimitError: 'This request exceeds your maximum credit limit of ${limit}.',
    overdueLoanError: 'You have an overdue loan. Please settle your overdue payment before borrowing again.',
    pendingLoanError: 'You already have a pending loan request waiting for approval.',
    amount: 'Requested Loan Amount',
    fullName: 'Full Name',
    requestDetailsTitle: 'Loan Details',
    requestDocumentsTitle: 'Documents & Receive Method',
    borrowDate: 'Borrow Date',
    repaymentDate: 'Repayment Due Date',
    repaymentDateInvalid: 'Repayment due date must be after the borrow date.',
    loanReason: 'Loan Reason / Purpose',
    borrowerIdCard: 'Borrower National ID Card',
    uploadIdCard: 'National ID Front/Document',
    borrowerPhoto: 'Borrower Photo',
    borrowerPhotoTypes: 'JPG, PNG, WebP (Max 1.5 MB)',
    borrowerPhotoRequired: 'Upload a borrower photo.',
    unsupportedBorrowerPhoto: 'Choose a JPG, PNG, or WebP image.',
    borrowerPhotoTooLarge: 'The borrower photo must be 1.5 MB or smaller.',
    removeBorrowerPhoto: 'Remove borrower photo',
    removeIdCardDocument: 'Remove ID document',
    uploadPrompt: 'Click to upload or drag & drop',
    uploadTypes: 'JPG, PNG, or PDF',
    idCardHint: 'Required • Maximum file size 10 MB',
    unsupportedDocument: 'Choose a PNG, JPEG, WebP, or PDF document.',
    unsupportedIdCardDocument: 'Choose a JPG, PNG, or PDF document.',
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
    currencyUsd: 'USD',
    currencyKhr: 'Cambodian Riel (KHR)',
    birthCertificateHint: 'Upload a birth certificate image or PDF.',
    collateralDocumentHint: 'Upload a land or house title image or PDF.',
    guarantorIdHint: 'Upload an image or PDF of the guarantor ID card.',
    currency: 'Currency',
    term: 'Loan Term (months)',
    purpose: 'Purpose of Loan',
    cancel: 'Cancel',
    submitRequest: 'Submit Request',
    paymentTitle: 'Pay Now',
    khqrBankTransfer: 'KHQR / Bank Transfer',
    customerLabel: 'Customer',
    receiptFooter: 'Loan Tracker • Customer Portal',
    receiptTitle: 'Payment Receipt',
    disbursementReceiptTitle: 'Official Disbursement Receipt',
    viewDisbursementReceipt: 'View Disbursement Receipt',
    printDisbursementReceipt: 'Print Receipt',
    disbursementStatus: 'DISBURSED',
    receiptNumber: 'Receipt #',
    receiptLoanId: 'Loan ID',
    amountDisbursed: 'Amount Disbursed',
    interestRate: 'Interest Rate',
    closeReceipt: 'Close',
    receiveMethod: 'Receive Method',
    verifiedBy: 'Verified By',
    loanTier: 'Loan Tier',
    borrowerPhoto: 'Borrower Photo',
    nationalId: 'Borrower National ID',
    transferProof: 'Transfer Proof',
    noDocument: 'No document uploaded',
    openDocument: 'Open document',
    emailLabel: 'Email',
    disbursementReceiptError: 'Unable to load the disbursement receipt.',
    dateLabel: 'Date',
    cashLabel: 'Cash',
    amountPaidLabel: 'Amount Paid',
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
    borrowerBankQr: 'Bank / Payment QR',
    borrowerBankQrPrompt: 'Click to upload your bank QR',
    borrowerBankQrTypes: 'JPG, PNG (Max 5MB)',
    borrowerBankQrRequired: 'Upload an image of your bank QR code.',
    unsupportedBorrowerBankQr: 'Choose a JPG or PNG image.',
    borrowerBankQrTooLarge: 'The QR image must be 5 MB or smaller.',
    removeBorrowerBankQr: '✕ Remove',
    meetingLocation: 'Cash handover meeting location',
    googleMapsLink: 'Google Maps Link (Optional)',
    googleMapsLinkPlaceholder: 'https://maps.app.goo.gl/... or https://www.google.com/maps?q=...',
    googleMapsLinkHint: 'Paste a Google Maps location link so the CO can find you easily.',
    previewMap: 'Preview on Map ↗',
    invalidGoogleMapsLink: 'Enter a valid HTTP or HTTPS link.',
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

function getBorrowingReason(eligibility) {
  if (!eligibility?.reasonCode) return '';
  const reasonKeys = {
    minimum_amount: 'minimumLoanError',
    maximum_active_loans: 'activeLoansError',
    credit_limit: 'creditLimitError',
    overdue: 'overdueLoanError',
    pending_request: 'pendingLoanError'
  };
  const key = reasonKeys[eligibility.reasonCode];
  if (!key) return eligibility.reason || '';
  return text(key).replace('{limit}', Number(eligibility.maxCreditLimit || 500).toFixed(0));
}

function renderBorrowingEligibility() {
  const badge = document.getElementById('borrowingEligibilityBadge');
  const reasonBox = document.getElementById('borrowingEligibilityReason');
  const submitButton = document.getElementById('submitLoanRequest');
  if (!badge || !borrowingEligibility) return;

  const active = Number(borrowingEligibility.activeLoansCount) || 0;
  const max = Number(borrowingEligibility.maxActiveLoans) || 5;
  const available = money(borrowingEligibility.availableCredit || 0, 'USD');
  badge.innerHTML = `
    <div class="loan-request-kpis">
      <div class="loan-request-kpi"><span>${esc(text('activeLoansPill'))}</span><strong>${active} <i>/ ${max}</i></strong></div>
      <div class="loan-request-kpi"><span>${esc(text('remainingLimitPill'))}</span><strong>${esc(available)}</strong></div>
      <div class="loan-request-kpi"><span>${esc(text('minimumAmountPill'))}</span><strong>$10</strong></div>
    </div>
    <div class="loan-request-status-side">
      ${borrowingEligibility.hasPendingRequest ? `<span class="loan-pending-pill">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9v4m0 4h.01M10.3 3.9 1.9 18.4A1.8 1.8 0 0 0 3.5 21h17a1.8 1.8 0 0 0 1.6-2.6L13.7 3.9a2 2 0 0 0-3.4 0Z"/></svg>
        <span>${esc(text('pendingRequestNotice'))}</span>
      </span>` : ''}
    </div>`;
  const reason = borrowingEligibility.hasPendingRequest ? '' : getBorrowingReason(borrowingEligibility);
  reasonBox.textContent = reason;
  reasonBox.hidden = !reason;
  if (submitButton) submitButton.disabled = !borrowingEligibility.canBorrow;
}
const roundMoney = (value, currency) => {
  const amount = Number(value || 0);
  return currency === 'KHR' ? Math.round(amount) : Math.round(amount * 100) / 100;
};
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
      <div class="welcome-hero hero-banner customer-welcome-hero" role="img" aria-label="${esc(text('welcomeBack'))}">
        <div class="welcome-hero-copy welcome-hero-banner-copy">
          <span class="welcome-accent"></span>
          <div>
            <span class="welcome-hero-badge">LOAN TRACKER</span>
            <h1 id="portalWelcome"></h1>
            <p id="portalSubtitle"></p>
          </div>
        </div>
      </div>
      <section class="customer-payment-reminders" id="paymentReminderBanner" aria-labelledby="paymentReminderHeading" hidden>
        <h2 id="paymentReminderHeading"></h2>
        <div class="customer-payment-reminder-list" id="paymentReminderList"></div>
      </section>
      <div class="payoff-approved-banner-list" id="overviewPayoffBanner"></div>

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
          <div class="promo-mark"><img src="assets/loan-tracker-logo.png" alt="Loan Tracker" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';"><span class="promo-mark-fallback" aria-hidden="true">$</span><span>LOAN TRACKER</span></div>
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
            <div class="loan-heading-actions">
              <span id="loanStatus"></span>
              <button class="btn btn-success btn-sm" type="button" id="loanDisbursementReceiptBtn" hidden></button>
            </div>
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

    <section class="customer-tab" id="calculatorView" data-view="calculator" hidden>
      <div class="portal-hero">
        <div><h1 id="payoffPageTitle"></h1><p id="payoffPageSubtitle"></p></div>
      </div>
      <div class="payoff-approved-banner-list" id="payoffApprovedBanner"></div>
      <section class="payoff-calculator-card">
        <div class="payoff-empty" id="payoffEmptyState" hidden>
          <div class="payoff-empty-icon">📭</div>
          <h2 id="payoffNoActiveLoan"></h2>
          <p id="payoffNoActiveLoanDesc"></p>
          <button class="btn" type="button" id="payoffRequestLoanBtn"></button>
        </div>
        <div id="payoffCalculatorContent" hidden>
          <div class="payoff-layout">
            <section class="card payoff-input-card">
              <div class="payoff-tabs" role="tablist" aria-label="Payoff calculator modes">
                <button type="button" class="active" data-payoff-tab="early" id="payoffEarlyTab"></button>
                <button type="button" data-payoff-tab="interest" id="payoffInterestTab"></button>
              </div>
              <div class="form-group payoff-loan-field">
                <label id="payoffSelectLoanLabel" for="payoffLoanSelect"></label>
                <select class="form-control" id="payoffLoanSelect"></select>
              </div>
              <div class="payoff-loan-info" aria-live="polite">
                <div><span id="payoffRemainingTermLabel"></span><strong id="payoffRemainingTermValue">—</strong></div>
                <div><span id="payoffRateLabel"></span><strong id="payoffRateValue">—</strong></div>
                <div><span id="payoffPrincipalInfoLabel"></span><strong id="payoffPrincipalInfoValue">—</strong></div>
              </div>

              <section class="payoff-mode" data-payoff-mode="early">
                <div class="payoff-controls">
                  <div class="form-group">
                    <label id="payoffDateLabel" for="payoffDate"></label>
                    <input class="form-control" id="payoffDate" type="date">
                  </div>
                  <div class="form-group">
                    <label id="payoffFeeLabel" for="payoffFee"></label>
                    <input class="form-control" id="payoffFee" type="number" min="0" max="100" step="0.01" value="0">
                  </div>
                </div>
                <div class="form-group payoff-method-field">
                  <label id="payoffPaymentMethodLabel"></label>
                  <div class="payoff-method-cards" role="group" aria-labelledby="payoffPaymentMethodLabel">
                    <button class="payoff-method-card active" type="button" data-payment-method="ABA KHQR" aria-pressed="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/></svg>
                      <span id="payoffKhqrLabel"></span>
                    </button>
                    <button class="payoff-method-card" type="button" data-payment-method="Cash" aria-pressed="false">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M7 9h.01M17 15h.01"/></svg>
                      <span id="payoffCashLabel"></span>
                    </button>
                  </div>
                  <select id="payoffPaymentMethod" class="payoff-method-value" aria-hidden="true" tabindex="-1">
                    <option value="ABA KHQR">ABA KHQR</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
                <div class="form-group payoff-notes-field">
                  <label id="payoffNotesLabel" for="payoffNotes"></label>
                  <textarea class="form-control" id="payoffNotes" rows="2" maxlength="500"></textarea>
                </div>
              </section>

              <section class="payoff-mode payoff-interest-mode" data-payoff-mode="interest" hidden>
                <div class="interest-months-bar">
                  <div class="interest-months-left">
                    <span class="interest-months-label" id="interestMonthsLabel">ជ្រើសរើសចំនួនខែបង់ការប្រាក់</span>
                    <div class="interest-months-pills" role="group" aria-label="Interest months selector">
                      <button type="button" class="interest-month-pill active" data-interest-months="1" id="interestOpt1">1 ខែ</button>
                      <button type="button" class="interest-month-pill" data-interest-months="2" id="interestOpt2">2 ខែ</button>
                      <button type="button" class="interest-month-pill" data-interest-months="3" id="interestOpt3">3 ខែ</button>
                      <button type="button" class="interest-month-pill" data-interest-months="all" id="interestOptAll">ទាំងអស់</button>
                    </div>
                  </div>
                  <div class="interest-selected-summary" id="interestSelectedSummary">
                    <span id="interestSelectedTotalLabel">សរុបត្រូវបង់:</span>
                    <strong id="interestSelectedTotalValue">$0.00</strong>
                  </div>
                </div>
                <div class="payoff-summary-grid">
                  <article class="payoff-summary-card"><span id="monthlyInterestLabel"></span><strong id="monthlyInterestValue">$0.00</strong></article>
                  <article class="payoff-summary-card"><span id="finalMonthPayoffLabel"></span><strong id="finalMonthPayoffValue">$0.00</strong></article>
                  <article class="payoff-summary-card payoff-highlight"><span id="totalCostLabel"></span><strong id="totalCostValue">$0.00</strong></article>
                </div>
                <section class="payoff-comparison">
                  <h2 id="payoffComparisonTitle"></h2>
                  <div class="table-wrap">
                    <table>
                      <thead><tr>
                        <th id="payoffMonthHeader"></th>
                        <th id="currentScheduleHeader"></th>
                        <th id="interestOnlyScheduleHeader"></th>
                        <th id="payoffDifferenceHeader"></th>
                      </tr></thead>
                      <tbody id="payoffComparisonBody"></tbody>
                    </table>
                  </div>
                </section>
              </section>
            </section>

            <aside class="card payoff-live-summary" aria-live="polite">
              <header class="payoff-summary-header">
                <h2 id="payoffSummaryTitle"></h2>
                <p><span id="payoffAsOfLabel"></span> <strong id="payoffAsOfValue"></strong></p>
              </header>
              <div class="payoff-summary-body">
                <div class="payoff-breakdown-row"><span id="remainingPrincipalLabel"></span><strong id="remainingPrincipalValue">$0.00</strong></div>
                <div class="payoff-breakdown-row"><span id="accruedInterestLabel"></span><strong id="accruedInterestValue">$0.00</strong></div>
                <div class="payoff-breakdown-row"><span id="payoffEarlyFeeLabel"></span><strong id="payoffFeeValue">$0.00</strong></div>
                <div class="payoff-total-box">
                  <span id="totalPayoffLabel"></span>
                  <strong id="totalPayoffValue">$0.00</strong>
                </div>
                <div class="payoff-save-badge" id="payoffSaveBadge"></div>
                <button class="btn btn-primary payoff-submit-button" type="button" id="requestEarlyPayoffBtn"></button>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </section>

    <section class="customer-tab" id="receiptsView" data-view="receipts" hidden>
      <div class="portal-hero">
        <div><h1 id="receiptsPageTitle"></h1><p id="receiptsPageSubtitle"></p></div>
      </div>
      <section class="card portal-panel">
        <h2 id="receiptsTitle"></h2>
        <div id="disbursementReceiptsContainer"></div>
        <div id="receiptsContainer"></div>
        <div class="table-empty" id="receiptsEmpty" hidden></div>
      </section>
    </section>

    <section class="customer-tab" id="applyView" data-view="apply" hidden>
      <div class="portal-hero">
        <div><h1 id="loanRequestTitle"></h1><p id="loanRequestIntro"></p></div>
      </div>
      <section class="card application-card">
        <div id="borrowingEligibilityBadge" class="loan-request-summary" role="status" aria-live="polite"></div>
        <div id="borrowingEligibilityReason" class="nearby-co-card" role="alert" hidden></div>
        <form id="loanRequestForm" class="loan-request-form" novalidate>
          <div class="loan-request-grid">
            <section class="loan-request-panel loan-details-panel">
              <h2 id="requestDetailsTitle"></h2>
              <div class="form-group loan-field-full">
                <label id="requestFullNameLabel" for="requestFullName"></label>
                <div class="loan-input-wrap">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
                  <input class="form-control" id="requestFullName" name="full_name" type="text" maxlength="255" required>
                </div>
              </div>
              <div class="loan-field-grid">
                <div class="form-group loan-field-full loan-amount-field">
                  <label id="requestAmountLabel" for="requestAmount">ចំនួនទឹកប្រាក់ស្នើសុំ <span class="req">*</span></label>
                  <div class="loan-amount-group">
                    <div class="loan-input-wrap loan-amount-input-wrap">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20m5-16H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H6"/></svg>
                      <input class="form-control" id="requestAmount" name="amount" type="number" min="10" step="0.01" required>
                    </div>
                    <label class="sr-only" id="requestCurrencyLabel" for="requestCurrency">រូបិយប័ណ្ណ</label>
                    <select class="form-control loan-currency-select" id="requestCurrency" name="currency">
                      <option id="requestCurrencyUsdOption" value="USD">USD</option>
                      <option id="requestCurrencyKhrOption" value="KHR">KHR</option>
                    </select>
                  </div>
                </div>
                <div class="form-group">
                  <label id="requestTermLabel" for="requestTerm">រយៈពេលខ្ចី <span class="req">*</span></label>
                  <div class="loan-input-wrap">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
                    <input class="form-control" id="requestTerm" name="term_months" type="number" min="1" max="120" required>
                  </div>
                </div>
                <div class="form-group">
                  <label id="requestPhoneLabel" for="requestPhone">លេខទូរស័ព្ទ <span class="req">*</span></label>
                  <div class="loan-input-wrap">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-2l-5-2-2 3a14 14 0 0 1-8-8l3-2-2-5Z"/></svg>
                    <input class="form-control" id="requestPhone" name="phone" type="tel" required>
                  </div>
                </div>
                <div class="form-group">
                  <label id="requestBorrowDateLabel" for="requestBorrowDate"></label>
                  <div class="loan-input-wrap">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m4 5h.01"/></svg>
                    <input class="form-control" id="requestBorrowDate" name="borrow_date" type="date" required>
                  </div>
                </div>
                <div class="form-group">
                  <label id="requestRepaymentDateLabel" for="requestRepaymentDate"></label>
                  <div class="loan-input-wrap">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M12 14v4m-2-2h4"/></svg>
                    <input class="form-control" id="requestRepaymentDate" name="repayment_date" type="date" required>
                  </div>
                </div>
                <div class="form-group">
                  <label id="requestProvinceLabel" for="requestProvince"></label>
                  <div class="loan-input-wrap">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1Z"/></svg>
                    <select class="form-control" id="requestProvince" name="province"></select>
                  </div>
                </div>
                <div class="form-group">
                  <label id="requestDistrictLabel" for="requestDistrict"></label>
                  <div class="loan-input-wrap">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
                    <input class="form-control" id="requestDistrict" name="address" list="districtSuggestions" maxlength="100">
                  </div>
                  <datalist id="districtSuggestions"></datalist>
                </div>
              </div>
              <div class="form-group loan-field-full">
                <label id="requestCoLabel" for="requestCo">ជ្រើសរើសបុគ្គលិក CO (Preferred Credit Officer)</label>
                <select class="form-control" id="requestCo" name="co_id">
                  <option id="requestCoOption" value="">Auto-assign / ក្រុមហ៊ុនចាត់ចែង</option>
                </select>
              </div>
              <div class="form-group loan-field-full">
                <label id="requestPurposeLabel" for="requestPurpose"></label>
                <textarea class="form-control" id="requestPurpose" name="reason" rows="2" maxlength="2000" required></textarea>
              </div>
            </section>

            <section class="loan-request-panel loan-documents-panel">
              <h2 id="requestDocumentsTitle"></h2>
              <div class="nearby-co-card" id="nearbyCoPreview" aria-live="polite"></div>
              <div class="customer-loan-tier-notice" id="requestTierNotice" role="status" aria-live="polite">
                <strong id="requestTierBadge"></strong>
                <span id="requestTierCommon"></span>
              </div>
              <div class="form-group" id="requestIdCardFields">
                <div class="doc-upload-grid">
                  <div class="doc-upload-item">
                    <input class="doc-upload-input loan-id-upload-input" id="requestIdCardFile" name="id_card_doc" type="file" accept="image/png,image/jpeg,application/pdf" required aria-describedby="requestIdCardHint">
                    <label class="doc-upload-card loan-id-dropzone" id="requestIdCardDropzone" for="requestIdCardFile">
                      <span class="doc-upload-placeholder" id="requestIdCardPlaceholder">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7 9m5-5 5 5M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/></svg>
                        <strong id="requestIdCardLabel"></strong>
                        <small id="requestUploadPrompt"></small>
                        <small id="requestUploadTypes"></small>
                      </span>
                      <div class="loan-upload-preview doc-upload-preview" id="requestIdCardPreview" aria-live="polite" hidden>
                        <span class="loan-upload-file-icon" id="requestIdCardFileIcon" aria-hidden="true">PDF</span>
                        <img id="requestIdCardPreviewImage" class="preview-img" alt="" hidden>
                        <span class="loan-upload-meta">
                          <strong id="requestIdCardFileName"></strong>
                          <span id="requestIdCardFileSize"></span>
                        </span>
                      </div>
                    </label>
                    <button class="doc-upload-remove" type="button" id="removeRequestIdCard" aria-label="Remove ID document" hidden>✕</button>
                    <small class="loan-id-hint" id="requestIdCardHint"></small>
                  </div>
                  <div class="doc-upload-item">
                    <input class="doc-upload-input" id="borrowerPhotoFile" name="borrower_photo_doc" type="file" accept="image/png,image/jpeg,image/webp" required aria-describedby="borrowerPhotoTypes">
                    <label class="doc-upload-card" id="borrowerPhotoDropzone" for="borrowerPhotoFile">
                      <span class="doc-upload-placeholder" id="borrowerPhotoPlaceholder">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2ZM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM3 17l5-5 3 3 3-4 7 7"/></svg>
                        <strong id="borrowerPhotoLabel"></strong>
                        <small id="borrowerPhotoTypes"></small>
                      </span>
                      <div class="doc-upload-preview" id="borrowerPhotoPreview" aria-live="polite" hidden>
                        <img id="borrowerPhotoPreviewImage" class="preview-img" alt="">
                        <span class="doc-upload-file-name" id="borrowerPhotoFileName"></span>
                      </div>
                    </label>
                    <button class="doc-upload-remove" type="button" id="removeBorrowerPhoto" aria-label="Remove borrower photo" hidden>✕</button>
                  </div>
                  <div class="doc-upload-item">
                    <input class="doc-upload-input loan-qr-upload-input" id="borrowerBankQr" name="borrower_bank_qr" type="file" accept="image/png,image/jpeg" aria-describedby="borrowerBankQrTypes">
                    <label class="doc-upload-card loan-qr-dropzone" id="borrowerBankQrDropzone" for="borrowerBankQr">
                      <span class="doc-upload-placeholder" id="borrowerBankQrPlaceholder">
                        <span class="loan-qr-upload-icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24"><path d="M4 5h16v14H4z"/><path d="M8 9h.01M4 16l5-5 4 4 3-3 4 4M12 3v7m-3-3 3-3 3 3"/></svg>
                        </span>
                        <strong id="borrowerBankQrPrompt"></strong>
                        <small id="borrowerBankQrLabel"></small>
                        <small id="borrowerBankQrTypes"></small>
                      </span>
                      <div class="doc-upload-preview" id="borrowerBankQrPreview" aria-live="polite" hidden>
                        <img id="borrowerBankQrPreviewImage" class="preview-img" alt="">
                        <span class="doc-upload-file-name" id="borrowerBankQrFileName"></span>
                      </div>
                    </label>
                    <button class="doc-upload-remove" type="button" id="removeBorrowerBankQr" aria-label="Remove bank QR" hidden></button>
                  </div>
                </div>
              </div>
              <section class="customer-tier-fields" id="requestTier2Fields" hidden>
                <h3 id="requestTier2Title"></h3>
                <p id="requestTier2Hint"></p>
                <div class="form-group">
                  <label id="requestBirthCertificateLabel" for="requestBirthCertificate"></label>
                  <input class="form-control tier-required" id="requestBirthCertificate" name="birth_certificate_doc" type="file" accept="image/png,image/jpeg,image/webp,application/pdf">
                  <small id="requestBirthCertificateHint"></small>
                </div>
                <div class="loan-field-grid">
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
                <div class="loan-field-grid">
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
              <section class="customer-tier-fields loan-disbursement-panel">
                <h3 id="requestDisbursementTitle"></h3>
                <div class="form-group loan-method-group">
                  <label class="sr-only" id="requestDisbursementMethodLabel" for="requestDisbursementMethod"></label>
                  <select class="loan-disbursement-native" id="requestDisbursementMethod" name="disbursement_method" required tabindex="-1" aria-hidden="true">
                    <option value="">—</option>
                    <option value="digital_qr" id="digitalDisbursementOption"></option>
                    <option value="in_person" id="inPersonDisbursementOption"></option>
                  </select>
                  <div class="loan-method-cards" role="radiogroup" aria-labelledby="requestDisbursementTitle">
                    <button class="loan-method-card" type="button" role="radio" aria-checked="false" data-disbursement-method="digital_qr">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zm4 4h3v3h-3zm0-4h3"/></svg>
                      <span><strong id="digitalDisbursementCardTitle"></strong><small id="digitalDisbursementCardDesc"></small></span>
                      <i aria-hidden="true"></i>
                    </button>
                    <button class="loan-method-card" type="button" role="radio" aria-checked="false" data-disbursement-method="in_person">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h18M5 10V6l7-3 7 3v4M5 21v-8m14 8v-8M3 21h18M9 14h6v4H9z"/></svg>
                      <span><strong id="inPersonDisbursementCardTitle"></strong><small id="inPersonDisbursementCardDesc"></small></span>
                      <i aria-hidden="true"></i>
                    </button>
                  </div>
                  <small class="loan-field-error" data-field-error="requestDisbursementMethod" hidden></small>
                </div>
                <div id="inPersonDisbursementFields" hidden>
                  <div class="form-group">
                    <label id="meetingLocationLabel" for="meetingLocation"></label>
                    <input class="form-control disbursement-required" id="meetingLocation" name="meeting_location" maxlength="500">
                  </div>
                  <div class="form-group">
                    <label id="googleMapsLinkLabel" for="googleMapsLink"></label>
                    <input class="form-control" id="googleMapsLink" name="google_maps_link" type="url" placeholder="">
                    <small id="googleMapsLinkHint" class="google-maps-link-hint"></small>
                    <a id="googleMapsPreview" class="google-maps-preview" target="_blank" rel="noopener noreferrer" hidden></a>
                  </div>
                  <div class="form-group">
                    <label id="meetingNoteLabel" for="meetingNote"></label>
                    <textarea class="form-control" id="meetingNote" name="meeting_note" maxlength="2000" rows="2"></textarea>
                  </div>
                </div>
              </section>
              <div id="loanRequestError" class="loan-request-error" role="alert" aria-live="assertive" hidden></div>
              <div class="application-actions loan-request-actions">
                <button class="btn btn-primary" type="submit" id="submitLoanRequest"></button>
              </div>
            </section>
          </div>
        </form>
      </section>
    </section>

    <section class="customer-tab" id="customerProfileView" data-view="profile" hidden>
      <section class="card portal-panel">
        <h2 id="customerProfileViewTitle"></h2>
        <div id="customerProfileViewContent" aria-live="polite"></div>
      </section>
    </section>

    <div class="modal-backdrop payoff-payment-backdrop" id="payoffPaymentModal" role="dialog" aria-modal="true" aria-labelledby="payoffPayModalTitle" hidden>
      <div class="modal-card payoff-payment-dialog">
        <form id="payoffPaymentForm" class="payoff-payment-form">
          <div class="payoff-payment-header">
            <div class="payoff-payment-heading">
              <h3 id="payoffPayModalTitle"></h3>
              <div id="payoffPayLoanMeta"></div>
            </div>
            <div class="payoff-payment-amount">
              <strong id="payoffPayAmountValue">$0.00</strong>
              <button type="button" class="modal-close" id="closePayoffPayModal" aria-label="Close">&times;</button>
            </div>
          </div>
          <div class="payoff-payment-body">
            <div class="payoff-bank-box">
              <h4 id="payoffBankInfoTitle"></h4>
              <div class="payoff-bank-grid">
                <div id="payoffBankDetails" style="display:grid;gap:.28rem;font-size:.9rem;"></div>
                <div class="payoff-khqr-box" id="payoffKhqrBox"></div>
              </div>
            </div>
            <div class="form-group">
              <label id="payoffSlipLabel" for="payoffSlipFile"></label>
              <input class="form-control" id="payoffSlipFile" type="file" accept="image/png,image/jpeg,image/webp" required>
              <img id="payoffSlipPreview" class="payoff-slip-preview" alt="Payment slip preview" hidden>
            </div>
            <div class="form-group">
              <label id="payoffTxnRefLabel" for="payoffTxnRef"></label>
              <input class="form-control" id="payoffTxnRef" type="text" maxlength="120" placeholder="e.g. ABA123456789">
            </div>
            <div class="form-group">
              <label id="payoffPayNoteLabel" for="payoffPayNote"></label>
              <textarea class="form-control" id="payoffPayNote" rows="2" maxlength="500"></textarea>
            </div>
          </div>
          <div class="payoff-payment-footer">
            <button type="button" class="btn btn-secondary" id="cancelPayoffPayModal">Cancel</button>
            <button type="submit" class="payoff-pay-btn" id="submitPayoffPaymentBtn"></button>
          </div>
        </form>
      </div>
    </div>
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
  ['requestBirthCertificate', 'requestCollateralType', 'requestCollateralDoc']
    .forEach(id => { document.getElementById(id).required = isTier2; });
  ['requestGuarantorName', 'requestGuarantorPhone', 'requestGuarantorId']
    .forEach(id => { document.getElementById(id).required = isTier3; });

  const fileInput = document.getElementById('requestIdCardFile');
  fileInput.required = true;

  const guarantorNumberInput = document.getElementById('requestGuarantorIdNumber');
  guarantorNumberInput.required = false;
}

function updateDisbursementFields() {
  const method = document.getElementById('requestDisbursementMethod')?.value || '';
  const inPersonFields = document.getElementById('inPersonDisbursementFields');
  const isInPerson = method === 'in_person';
  if (inPersonFields) {
    inPersonFields.hidden = !isInPerson;
    inPersonFields.style.display = isInPerson ? '' : 'none';
  }
  const meetingLocation = document.getElementById('meetingLocation');
  meetingLocation.required = isInPerson;
  document.querySelectorAll('.loan-method-card').forEach(card => {
    const selected = card.dataset.disbursementMethod === method;
    card.classList.toggle('is-selected', selected);
    card.setAttribute('aria-checked', String(selected));
  });
}

function setUploadSelected(inputId, selected) {
  const input = document.getElementById(inputId);
  const card = input?.closest('.doc-upload-item')?.querySelector('.doc-upload-card');
  if (card) {
    card.classList.toggle('has-file', Boolean(selected));
    card.setAttribute('aria-label', selected
      ? `${card.querySelector('strong')?.textContent || ''} ✓`
      : card.querySelector('strong')?.textContent || '');
  }
}

function googleMapsPreviewUrl(value) {
  const raw = String(value || '').trim();
  if (!/^https?:\/\//i.test(raw)) return '';
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    const host = url.hostname.toLowerCase();
    const isShortMapsUrl = host === 'maps.app.goo.gl'
      || (host === 'goo.gl' && /^\/maps(?:\/|$)/i.test(url.pathname));
    const isGoogleMapsUrl = host === 'maps.google.com'
      || ((host === 'google.com' || host === 'www.google.com') && /^\/maps(?:\/|$)/i.test(url.pathname));
    return isShortMapsUrl || isGoogleMapsUrl ? url.href : '';
  } catch {
    return '';
  }
}

function updateGoogleMapsPreview() {
  const input = document.getElementById('googleMapsLink');
  const preview = document.getElementById('googleMapsPreview');
  if (!input || !preview) return;
  const href = googleMapsPreviewUrl(input.value);
  preview.hidden = !href;
  if (href) {
    preview.href = href;
    preview.textContent = text('previewMap');
  } else {
    preview.removeAttribute('href');
    preview.textContent = '';
  }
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
  const supportedTypes = inputId === 'requestIdCardFile'
    ? ['image/png', 'image/jpeg', 'application/pdf']
    : ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
  if (!supportedTypes.includes(file.type)) {
    throw new Error(text(inputId === 'requestIdCardFile' ? 'unsupportedIdCardDocument' : 'unsupportedDocument'));
  }
  if (file.size > 10 * 1024 * 1024) throw new Error(text('documentTooLarge'));
  return readFileAsDataUrl(file);
}

function clearLoanIdCardPreview() {
  const preview = document.getElementById('requestIdCardPreview');
  const image = document.getElementById('requestIdCardPreviewImage');
  if (image.dataset.objectUrl) {
    URL.revokeObjectURL(image.dataset.objectUrl);
    delete image.dataset.objectUrl;
  }
  image.removeAttribute('src');
  image.hidden = true;
  document.getElementById('requestIdCardFileIcon').hidden = false;
  preview.hidden = true;
  document.getElementById('requestIdCardPlaceholder').hidden = false;
  document.getElementById('removeRequestIdCard').hidden = true;
  setUploadSelected('requestIdCardFile', false);
}

function updateLoanIdCardPreview(file) {
  const input = document.getElementById('requestIdCardFile');
  if (!file) {
    clearLoanIdCardPreview();
    return;
  }
  if (!['image/png', 'image/jpeg', 'application/pdf'].includes(file.type)) {
    input.value = '';
    clearLoanIdCardPreview();
    toast(text('unsupportedIdCardDocument'), 'warning');
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    input.value = '';
    clearLoanIdCardPreview();
    toast(text('documentTooLarge'), 'warning');
    return;
  }

  const preview = document.getElementById('requestIdCardPreview');
  const image = document.getElementById('requestIdCardPreviewImage');
  const fileIcon = document.getElementById('requestIdCardFileIcon');
  if (image.dataset.objectUrl) URL.revokeObjectURL(image.dataset.objectUrl);
  image.hidden = !file.type.startsWith('image/');
  fileIcon.hidden = !image.hidden;
  if (!image.hidden) {
    image.dataset.objectUrl = URL.createObjectURL(file);
    image.src = image.dataset.objectUrl;
  } else {
    image.removeAttribute('src');
    delete image.dataset.objectUrl;
  }
  document.getElementById('requestIdCardFileName').textContent = file.name;
  document.getElementById('requestIdCardFileSize').textContent =
    `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
  preview.hidden = false;
  document.getElementById('requestIdCardPlaceholder').hidden = true;
  document.getElementById('removeRequestIdCard').hidden = false;
  setUploadSelected('requestIdCardFile', true);
}

async function readOptionalImageUpload(inputId) {
  const file = document.getElementById(inputId).files[0];
  if (!file) return null;
  const isBorrowerQr = inputId === 'borrowerBankQr';
  const isBorrowerPhoto = inputId === 'borrowerPhotoFile';
  const supportedTypes = isBorrowerQr
    ? ['image/png', 'image/jpeg']
    : ['image/png', 'image/jpeg', 'image/webp'];
  if (!supportedTypes.includes(file.type)) {
    throw new Error(text(isBorrowerQr
      ? 'unsupportedBorrowerBankQr'
      : isBorrowerPhoto ? 'unsupportedBorrowerPhoto' : 'unsupportedDocument'));
  }
  const maxSize = isBorrowerQr ? 5 * 1024 * 1024
    : isBorrowerPhoto ? 1.5 * 1024 * 1024 : 10 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error(text(isBorrowerQr
      ? 'borrowerBankQrTooLarge'
      : isBorrowerPhoto ? 'borrowerPhotoTooLarge' : 'documentTooLarge'));
  }
  return readFileAsDataUrl(file);
}

function clearBorrowerPhotoPreview() {
  const image = document.getElementById('borrowerPhotoPreviewImage');
  if (image.dataset.objectUrl) {
    URL.revokeObjectURL(image.dataset.objectUrl);
    delete image.dataset.objectUrl;
  }
  image.removeAttribute('src');
  document.getElementById('borrowerPhotoPreview').hidden = true;
  document.getElementById('borrowerPhotoPlaceholder').hidden = false;
  document.getElementById('removeBorrowerPhoto').hidden = true;
  setUploadSelected('borrowerPhotoFile', false);
}

function updateBorrowerPhotoPreview(file) {
  const input = document.getElementById('borrowerPhotoFile');
  if (!file) {
    clearBorrowerPhotoPreview();
    return;
  }
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    input.value = '';
    clearBorrowerPhotoPreview();
    toast(text('unsupportedBorrowerPhoto'), 'warning');
    return;
  }
  if (file.size > 1.5 * 1024 * 1024) {
    input.value = '';
    clearBorrowerPhotoPreview();
    toast(text('borrowerPhotoTooLarge'), 'warning');
    return;
  }

  const image = document.getElementById('borrowerPhotoPreviewImage');
  if (image.dataset.objectUrl) URL.revokeObjectURL(image.dataset.objectUrl);
  image.dataset.objectUrl = URL.createObjectURL(file);
  image.src = image.dataset.objectUrl;
  document.getElementById('borrowerPhotoFileName').textContent = file.name;
  document.getElementById('borrowerPhotoPreview').hidden = false;
  document.getElementById('borrowerPhotoPlaceholder').hidden = true;
  document.getElementById('removeBorrowerPhoto').hidden = false;
  setUploadSelected('borrowerPhotoFile', true);
}

function clearBorrowerBankQrPreview() {
  const preview = document.getElementById('borrowerBankQrPreview');
  const image = document.getElementById('borrowerBankQrPreviewImage');
  if (image.dataset.objectUrl) {
    URL.revokeObjectURL(image.dataset.objectUrl);
    delete image.dataset.objectUrl;
  }
  image.removeAttribute('src');
  preview.hidden = true;
  document.getElementById('borrowerBankQrPlaceholder').hidden = false;
  document.getElementById('removeBorrowerBankQr').hidden = true;
  setUploadSelected('borrowerBankQr', false);
}

function updateBorrowerBankQrPreview(file) {
  const input = document.getElementById('borrowerBankQr');
  if (!file) {
    clearBorrowerBankQrPreview();
    return;
  }
  if (!['image/png', 'image/jpeg'].includes(file.type)) {
    input.value = '';
    clearBorrowerBankQrPreview();
    toast(text('unsupportedBorrowerBankQr'), 'warning');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    input.value = '';
    clearBorrowerBankQrPreview();
    toast(text('borrowerBankQrTooLarge'), 'warning');
    return;
  }

  const image = document.getElementById('borrowerBankQrPreviewImage');
  if (image.dataset.objectUrl) URL.revokeObjectURL(image.dataset.objectUrl);
  image.dataset.objectUrl = URL.createObjectURL(file);
  image.src = image.dataset.objectUrl;
  document.getElementById('borrowerBankQrFileName').textContent = file.name;
  document.getElementById('borrowerBankQrPreview').hidden = false;
  document.getElementById('borrowerBankQrPlaceholder').hidden = true;
  document.getElementById('removeBorrowerBankQr').hidden = false;
  setUploadSelected('borrowerBankQr', true);
}

async function apiRequest(path, options = {}) {
  return Api.request(path, options);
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
    document.getElementById('customerMyProfileIdentity').innerHTML = `
      <h2>${esc(profile.full_name || profile.name || profile.email || 'Customer')}</h2>
      <div class="my-profile-badges">
        <span>${esc(window.formatShortDisplayId ? window.formatShortDisplayId(profile) : ((profile.customer_code && !/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(profile.customer_code)) ? profile.customer_code : ((profile.username && !profile.username.includes('@') && !/^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(profile.username)) ? profile.username : (profile.id ? 'CUS-' + String(profile.id).replace(/-/g, '').slice(0, 6).toUpperCase() : '-'))))}</span>
        <span>${esc(text('customerRole'))}</span>
      </div>`;
    updateCustomerLayoutProfile(profile);
    populateCustomerProfileForm();
    applyProfileText();
    renderQrProfileCard(document.getElementById('customerProfileQrCard'), profile);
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
  document.title = text('customerPortalTitle');
  ['paymentModalClose', 'customerProfileClose'].forEach(id => {
    const button = document.getElementById(id);
    if (button) button.setAttribute('aria-label', text('closeLabel'));
  });
  applyProfileText();
  const tabTitles = {
    overview: text('overview'),
    schedule: text('schedule'),
    calculator: text('payoffCalculator'),
    receipts: text('receipts'),
    apply: text('requestTitle'),
    profile: text('profileTitle')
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
  (() => { const el = document.getElementById('payoffPageTitle'); if (el) el.textContent = text('payoffCalculator'); })();
  (() => { const el = document.getElementById('payoffPageSubtitle'); if (el) el.textContent = text('payoffCalculatorSubtitle'); })();
  (() => { const el = document.getElementById('payoffSelectLoanLabel'); if (el) el.textContent = text('payoffSelectLoan'); })();
  (() => { const el = document.getElementById('payoffEarlyTab'); if (el) el.textContent = text('payoffEarly'); })();
  (() => { const el = document.getElementById('payoffInterestTab'); if (el) el.textContent = text('payoffInterestOnly'); })();
  (() => { const el = document.getElementById('payoffDateLabel'); if (el) el.textContent = text('payoffDate'); })();
  (() => { const el = document.getElementById('payoffFeeLabel'); if (el) el.textContent = text('payoffFee'); })();
  (() => { const el = document.getElementById('payoffRemainingTermLabel'); if (el) el.textContent = text('payoffRemainingTerm'); })();
  (() => { const el = document.getElementById('payoffRateLabel'); if (el) el.textContent = text('payoffRate'); })();
  (() => { const el = document.getElementById('payoffPrincipalInfoLabel'); if (el) el.textContent = text('remainingPrincipal'); })();
  (() => { const el = document.getElementById('payoffPaymentMethodLabel'); if (el) el.textContent = text('payoffPaymentMethod'); })();
  (() => { const el = document.getElementById('payoffKhqrLabel'); if (el) el.textContent = text('payoffKhqr'); })();
  (() => { const el = document.getElementById('payoffCashLabel'); if (el) el.textContent = text('payoffCash'); })();
  (() => { const el = document.getElementById('payoffNotesLabel'); if (el) el.textContent = text('payoffNotes'); })();
  (() => { const el = document.getElementById('payoffSummaryTitle'); if (el) el.textContent = text('payoffSummary'); })();
  (() => { const el = document.getElementById('payoffAsOfLabel'); if (el) el.textContent = text('payoffAsOf'); })();
  (() => { const el = document.getElementById('remainingPrincipalLabel'); if (el) el.textContent = text('remainingPrincipal'); })();
  (() => { const el = document.getElementById('accruedInterestLabel'); if (el) el.textContent = text('accruedInterest'); })();
  (() => { const el = document.getElementById('payoffEarlyFeeLabel'); if (el) el.textContent = text('payoffEarlyFee'); })();
  (() => { const el = document.getElementById('totalPayoffLabel'); if (el) el.textContent = text('totalPayoff'); })();
  (() => { const el = document.getElementById('monthlyInterestLabel'); if (el) el.textContent = text('monthlyInterestOnly'); })();
  (() => { const el = document.getElementById('finalMonthPayoffLabel'); if (el) el.textContent = text('finalMonthPayoff'); })();
  (() => { const el = document.getElementById('totalCostLabel'); if (el) el.textContent = text('totalCost'); })();
  (() => { const el = document.getElementById('requestEarlyPayoffBtn'); if (el) el.textContent = text('requestEarlyPayoff'); })();
  (() => { const el = document.getElementById('payoffComparisonTitle'); if (el) el.textContent = text('payoffComparison'); })();
  (() => { const el = document.getElementById('payoffMonthHeader'); if (el) el.textContent = text('payoffMonth'); })();
  (() => { const el = document.getElementById('currentScheduleHeader'); if (el) el.textContent = text('currentSchedule'); })();
  (() => { const el = document.getElementById('interestOnlyScheduleHeader'); if (el) el.textContent = text('interestOnlySchedule'); })();
  (() => { const el = document.getElementById('payoffDifferenceHeader'); if (el) el.textContent = text('payoffDifference'); })();
  (() => { const el = document.getElementById('payoffNoActiveLoan'); if (el) el.textContent = text('noActiveLoan'); })();
  (() => { const el = document.getElementById('payoffNoActiveLoanDesc'); if (el) el.textContent = text('noActiveLoanDesc'); })();
  (() => { const el = document.getElementById('payoffRequestLoanBtn'); if (el) el.textContent = text('requestLoan'); })();
  (() => { const el = document.getElementById('customerProfileViewTitle'); if (el) el.textContent = text('profileTitle'); })();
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
  renderBorrowingEligibility();
  (() => { const el = document.getElementById('requestDetailsTitle'); if (el) el.textContent = text('requestDetailsTitle'); })();
  (() => { const el = document.getElementById('requestDocumentsTitle'); if (el) el.textContent = text('requestDocumentsTitle'); })();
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
  (() => { const el = document.getElementById('requestIdCardLabel'); if (el) el.textContent = `${text('uploadIdCard')} *`; })();
  (() => { const el = document.getElementById('requestUploadPrompt'); if (el) el.textContent = text('uploadPrompt'); })();
  (() => { const el = document.getElementById('requestUploadTypes'); if (el) el.textContent = text('uploadTypes'); })();
  document.getElementById('requestIdCardFile').required = true;
  document.getElementById('requestIdCardFile').setAttribute('aria-label', text('uploadIdCard'));
  (() => { const el = document.getElementById('requestIdCardHint'); if (el) el.textContent = text('idCardHint'); })();
  (() => { const el = document.getElementById('borrowerPhotoLabel'); if (el) el.textContent = `${text('borrowerPhoto')} *`; })();
  (() => { const el = document.getElementById('borrowerPhotoTypes'); if (el) el.textContent = text('borrowerPhotoTypes'); })();
  document.getElementById('borrowerPhotoFile').setAttribute('aria-label', text('borrowerPhoto'));
  document.getElementById('removeBorrowerPhoto').setAttribute('aria-label', text('removeBorrowerPhoto'));
  document.getElementById('removeRequestIdCard').setAttribute('aria-label', text('removeIdCardDocument'));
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
    `<option value="${esc(km)}">${esc(lang() === 'km' ? km : en)}</option>`
    ).join('');
  provinceSelect.value = selectedProvince;
  renderCreditOfficers();
  (() => { const el = document.getElementById('submitLoanRequest'); if (el) el.textContent = text('submitRequest'); })();
  (() => { const el = document.getElementById('requestDisbursementTitle'); if (el) el.textContent = text('disbursementMethod'); })();
  (() => { const el = document.getElementById('requestDisbursementMethodLabel'); if (el) el.textContent = text('disbursementMethod'); })();
  (() => { const el = document.getElementById('digitalDisbursementOption'); if (el) el.textContent = text('digitalDisbursement'); })();
  (() => { const el = document.getElementById('inPersonDisbursementOption'); if (el) el.textContent = text('inPersonDisbursement'); })();
  (() => { const el = document.getElementById('digitalDisbursementCardTitle'); if (el) el.textContent = text('digitalCardTitle'); })();
  (() => { const el = document.getElementById('digitalDisbursementCardDesc'); if (el) el.textContent = text('digitalCardDesc'); })();
  (() => { const el = document.getElementById('inPersonDisbursementCardTitle'); if (el) el.textContent = text('cashCardTitle'); })();
  (() => { const el = document.getElementById('inPersonDisbursementCardDesc'); if (el) el.textContent = text('cashCardDesc'); })();
  (() => { const el = document.getElementById('borrowerBankQrLabel'); if (el) el.textContent = text('borrowerBankQr'); })();
  (() => { const el = document.getElementById('borrowerBankQrTypes'); if (el) el.textContent = text('borrowerBankQrTypes'); })();
  (() => { const el = document.getElementById('removeBorrowerBankQr'); if (el) el.textContent = '✕'; })();
  document.getElementById('borrowerBankQr').setAttribute('aria-label', text('borrowerBankQr'));
  document.getElementById('removeBorrowerBankQr').setAttribute('aria-label', text('removeBorrowerBankQr'));
  (() => { const el = document.getElementById('meetingLocationLabel'); if (el) el.textContent = `${text('meetingLocation')} *`; })();
  (() => { const el = document.getElementById('googleMapsLinkLabel'); if (el) el.textContent = text('googleMapsLink'); })();
  (() => { const el = document.getElementById('googleMapsLink'); if (el) el.placeholder = text('googleMapsLinkPlaceholder'); })();
  (() => { const el = document.getElementById('googleMapsLinkHint'); if (el) el.textContent = text('googleMapsLinkHint'); })();
  (() => { const el = document.getElementById('meetingNoteLabel'); if (el) el.textContent = text('meetingNote'); })();
  updateGoogleMapsPreview();
  updateDisbursementFields();
  updateLoanTierNotice();
  (() => { const el = document.getElementById('paymentModalTitle'); if (el) el.textContent = text('paymentTitle'); })();
  (() => { const el = document.getElementById('paymentAmountLabel'); if (!el) return; if (el.childNodes[0] && el.childNodes[0].nodeType === 3) { el.childNodes[0].nodeValue = `${text('paymentAmount')} `; } else { el.insertBefore(document.createTextNode(`${text('paymentAmount')} `), el.firstChild); } })();
  (() => { const el = document.getElementById('paymentMethodLabel'); if (el) el.textContent = text('paymentMethod'); })();
  const paymentMethodOption = document.querySelector('#paymentMethod option[value="KHQR / Bank Transfer"]');
  if (paymentMethodOption) paymentMethodOption.textContent = text('khqrBankTransfer');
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
  renderPayoffCalculator();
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
    ['pending_co', 'pending_accountant', 'accountant_approved'].includes(request.status)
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
    ['active', 'disbursed'].includes(String(loan.status || '').toLowerCase())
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
  heading.innerHTML = `<strong>${esc(text('notificationHeading'))} (${unreadNotificationCount})</strong>
    <button type="button" id="customerMarkAllRead" ${unreadNotificationCount ? '' : 'hidden'}>${icon('doubleCheck')}${esc(text('markAllRead'))}</button>`;
  if (!customerNotifications.length) {
    list.innerHTML = `<p class="customer-notification-empty">${esc(text('noNotifications'))}</p>`;
  } else {
    list.innerHTML = customerNotifications.map(notification => {
      const title = lang() === 'km' ? notification.title_km : notification.title_en;
      const message = lang() === 'km' ? notification.message_km : notification.message_en;
      const iconName = notification.category === 'payment' ? 'card'
        : notification.category === 'reminder' ? 'calendar'
          : notification.category === 'loan_request' ? 'users' : 'money';
      const tone = notificationTone(notification, title, message);
      return `<article class="customer-notification-item-wrap">
        <button type="button" class="customer-notification-item${notification.is_read ? '' : ' unread'}" data-open-customer-notification="${esc(notification.id)}" ${notification.opening ? 'disabled' : ''}>
          <span class="customer-notification-icon ${tone}">${icon(iconName)}</span>
          <span class="customer-notification-copy">
            <strong>${esc(title)}</strong>
            <span>${esc(message)}</span>
            <time datetime="${esc(notification.created_at)}">${esc(customerNotificationTimeAgo(notification.created_at))}</time>
          </span>
          ${notification.is_read ? '' : '<span class="customer-notification-unread-dot" aria-label="Unread"></span>'}
        </button>
      </article>`;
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
  const notification = customerNotifications.find(item => String(item.id) === String(id));
  if (!notification) return;
  button.disabled = true;
  notification.opening = true;
  const wasUnread = !notification.is_read;
  notification.is_read = true;
  if (wasUnread) unreadNotificationCount = Math.max(0, unreadNotificationCount - 1);
  updateCustomerNotificationBadge();
  renderCustomerNotifications();
  try {
    await apiRequest(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' });
    const dropdown = document.getElementById('customerNotificationDropdown');
    const toggle = document.getElementById('notificationBtn');
    if (dropdown) dropdown.hidden = true;
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    if (notification.entity_type === 'disbursement_receipt' && notification.loan_id) {
      notification.opening = false;
      renderCustomerNotifications();
      await openCustomerDisbursementReceipt(notification.loan_id);
      return;
    }
    const targetPath = notification.target_path;
    if (targetPath && !targetPath.startsWith('//') && !/^[a-z][a-z\d+.-]*:/i.test(targetPath)) {
      location.href = targetPath;
      return;
    }
    notification.opening = false;
    renderCustomerNotifications();
  } catch (error) {
    notification.opening = false;
    notification.is_read = !wasUnread;
    if (wasUnread) unreadNotificationCount += 1;
    updateCustomerNotificationBadge();
    renderCustomerNotifications();
    toast(error.message, 'error');
  }
}

async function markAllCustomerNotificationsRead() {
  const button = document.getElementById('customerMarkAllRead');
  const previousNotifications = customerNotifications;
  const previousUnreadCount = unreadNotificationCount;
  if (button) button.disabled = true;
  customerNotifications = customerNotifications.map(notification => ({ ...notification, is_read: true }));
  unreadNotificationCount = 0;
  updateCustomerNotificationBadge();
  renderCustomerNotifications();
  try {
    await apiRequest('/api/notifications/read-all', { method: 'POST' });
  } catch (error) {
    customerNotifications = previousNotifications;
    unreadNotificationCount = previousUnreadCount;
    updateCustomerNotificationBadge();
    renderCustomerNotifications();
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
    renderPayoffCalculator();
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
  const disbursementReceiptButton = document.getElementById('loanDisbursementReceiptBtn');
  disbursementReceiptButton.hidden = !loan.disbursement_receipt_number;
  disbursementReceiptButton.textContent = text('viewDisbursementReceipt');
  disbursementReceiptButton.onclick = () => openCustomerDisbursementReceipt(loan.id);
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
  renderPayoffCalculator();
}

function selectedLoan() {
  return allLoans[Number(document.getElementById('loanSelect').value || 0)] || allLoans[0] || null;
}

function activePayoffLoans() {
  return allLoans.filter(loan => ['active', 'disbursed'].includes(String(loan.status || '').toLowerCase()));
}

function parseDateOnly(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ''));
  if (!match) return null;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return Number.isNaN(date.getTime()) ? null : date;
}

function dayDiff(from, to) {
  return Math.round((to - from) / 86400000);
}

function payoffMetrics(loan, payoffDateValue) {
  const currency = loan.currency || 'USD';
  const schedule = Array.isArray(loan.schedule) ? loan.schedule : [];
  const unpaidRows = schedule.filter(row => Number(row.unpaid_amount || 0) > 0);
  const principalPaid = schedule.reduce((sum, row) =>
    sum + Math.min(Number(row.principal_due || 0), Number(row.paid_amount || 0)), 0);
  const remainingPrincipal = Math.max(0, roundMoney(Number(loan.principal || 0) - principalPaid, currency));
  const monthlyRate = Number(loan.interest_rate || 0) / (loan.rate_period === 'year' ? 12 : 1);
  const monthlyInterest = roundMoney(Number(loan.principal || 0) * monthlyRate / 100, currency);
  const remainingMonths = unpaidRows.length;
  const remainingScheduledInterest = roundMoney(
    unpaidRows.reduce((sum, row) => sum + Number(row.interest_due || 0), 0),
    currency
  );
  const nextDue = unpaidRows[0]?.due_date || loan.due_date;
  const nextDueIndex = schedule.findIndex(row => row.due_date === nextDue);
  const periodStart = nextDueIndex > 0
    ? schedule[nextDueIndex - 1]?.due_date
    : (loan.start_date || loan.loan_start_date);
  const periodStartDate = parseDateOnly(periodStart);
  const periodEndDate = parseDateOnly(nextDue);
  const payoffDate = parseDateOnly(payoffDateValue) || new Date();
  const payoffUtc = Date.UTC(payoffDate.getUTCFullYear(), payoffDate.getUTCMonth(), payoffDate.getUTCDate());
  const payoffDateUtc = new Date(payoffUtc);
  let accruedInterest = 0;
  if (periodStartDate && periodEndDate) {
    const periodDays = Math.max(1, dayDiff(periodStartDate, periodEndDate));
    const elapsed = Math.max(0, Math.min(periodDays, dayDiff(periodStartDate, payoffDateUtc)));
    accruedInterest = roundMoney(monthlyInterest * elapsed / periodDays, currency);
  } else {
    accruedInterest = monthlyInterest;
  }
  const feePercent = Number(document.getElementById('payoffFee')?.value || 0);
  const fee = roundMoney(remainingPrincipal * Math.max(0, feePercent) / 100, currency);
  const totalPayoff = roundMoney(remainingPrincipal + accruedInterest + fee, currency);
  const save = Math.max(0, roundMoney(remainingScheduledInterest - accruedInterest - fee, currency));
  const finalMonthPayoff = roundMoney(remainingPrincipal + monthlyInterest, currency);
  const totalCost = roundMoney(remainingPrincipal + monthlyInterest * remainingMonths, currency);

  return {
    currency,
    remainingPrincipal,
    monthlyInterest,
    remainingMonths,
    remainingScheduledInterest,
    accruedInterest,
    fee,
    totalPayoff,
    save,
    finalMonthPayoff,
    totalCost,
    unpaidRows
  };
}

function renderPayoffCalculator() {
  renderPayoffBanners();
  const empty = document.getElementById('payoffEmptyState');
  const content = document.getElementById('payoffCalculatorContent');
  if (!empty || !content) return;
  const activeLoans = activePayoffLoans();
  if (!activeLoans.length) {
    empty.hidden = false;
    content.hidden = true;
    return;
  }
  empty.hidden = true;
  content.hidden = false;

  const select = document.getElementById('payoffLoanSelect');
  const currentId = select.value;
  select.innerHTML = activeLoans.map(loan =>
    `<option value="${esc(loan.id)}">${esc(loan.loan_code)} — ${money(loan.principal, loan.currency)}</option>`
  ).join('');
  if (activeLoans.some(loan => String(loan.id) === currentId)) select.value = currentId;

  const loan = activeLoans.find(item => String(item.id) === select.value) || activeLoans[0];
  if (!loan) return;
  select.value = loan.id;
  const metrics = payoffMetrics(loan, document.getElementById('payoffDate').value);
  const isKmLang = (window.I18n && I18n.lang === 'km') || !window.I18n;

  const dateValue = document.getElementById('payoffDate').value;
  document.getElementById('payoffAsOfValue').textContent = formatDate(dateValue);
  document.getElementById('payoffRemainingTermValue').textContent = isKmLang
    ? `${metrics.remainingMonths} ខែ`
    : `${metrics.remainingMonths} ${metrics.remainingMonths === 1 ? 'month' : 'months'}`;
  document.getElementById('payoffRateValue').textContent =
    `${Number(loan.interest_rate || 0)}% ${loan.rate_period === 'year' ? (isKmLang ? 'ក្នុងមួយឆ្នាំ' : 'per year') : (isKmLang ? 'ក្នុងមួយខែ' : 'per month')}`;
  document.getElementById('payoffPrincipalInfoValue').textContent = money(metrics.remainingPrincipal, metrics.currency);

  document.getElementById('monthlyInterestValue').textContent = money(metrics.monthlyInterest, metrics.currency);
  document.getElementById('finalMonthPayoffValue').textContent = money(metrics.finalMonthPayoff, metrics.currency);
  document.getElementById('totalCostValue').textContent = money(metrics.totalCost, metrics.currency);

  // Dynamically enable/disable Interest-Only month options based on remaining unpaid months
  const remMonths = metrics.remainingMonths;
  if (selectedInterestMonths !== 'all' && Number(selectedInterestMonths) > remMonths) {
    selectedInterestMonths = 'all';
  }
  const lblEl = document.getElementById('interestMonthsLabel');
  if (lblEl) lblEl.textContent = isKmLang ? 'ជ្រើសរើសចំនួនខែបង់ការប្រាក់' : 'Select Interest Period';
  const totLblEl = document.getElementById('interestSelectedTotalLabel');
  if (totLblEl) totLblEl.textContent = isKmLang ? 'ការប្រាក់ត្រូវបង់:' : 'Interest Total:';

  document.querySelectorAll('[data-interest-months]').forEach(btn => {
    const val = btn.dataset.interestMonths;
    if (val === 'all') {
      btn.textContent = isKmLang ? `ទាំងអស់ (${remMonths} ខែ)` : `All (${remMonths} mo)`;
      btn.disabled = remMonths <= 0;
    } else {
      const m = Number(val);
      btn.textContent = isKmLang ? `${m} ខែ` : `${m} ${m === 1 ? 'Month' : 'Months'}`;
      btn.disabled = m > remMonths;
    }
    btn.classList.toggle('active', val === String(selectedInterestMonths));
  });

  const resolvedMonths = selectedInterestMonths === 'all'
    ? remMonths
    : Math.min(Number(selectedInterestMonths), remMonths);
  const selectedInterestTotal = roundMoney(metrics.monthlyInterest * resolvedMonths, metrics.currency);
  const selTotalEl = document.getElementById('interestSelectedTotalValue');
  if (selTotalEl) selTotalEl.textContent = money(selectedInterestTotal, metrics.currency);
  const summaryTotal = payoffMode === 'interest' ? selectedInterestTotal : metrics.totalPayoff;
  document.getElementById('remainingPrincipalLabel').textContent =
    text(payoffMode === 'interest' ? 'monthlyInterestOnly' : 'remainingPrincipal');
  document.getElementById('accruedInterestLabel').textContent =
    text(payoffMode === 'interest' ? 'payoffMonthsSelected' : 'accruedInterest');
  document.getElementById('payoffEarlyFeeLabel').textContent =
    text(payoffMode === 'interest' ? 'payoffInterestRemaining' : 'payoffEarlyFee');
  document.getElementById('totalPayoffLabel').textContent =
    text(payoffMode === 'interest' ? 'payoffInterestTotal' : 'totalPayoff');
  document.getElementById('remainingPrincipalValue').textContent = money(
    payoffMode === 'interest' ? metrics.monthlyInterest : metrics.remainingPrincipal,
    metrics.currency
  );
  document.getElementById('accruedInterestValue').textContent = payoffMode === 'interest'
    ? (isKmLang ? `${resolvedMonths} ខែ` : `${resolvedMonths} ${resolvedMonths === 1 ? 'month' : 'months'}`)
    : money(metrics.accruedInterest, metrics.currency);
  document.getElementById('payoffFeeValue').textContent = money(
    payoffMode === 'interest' ? metrics.remainingScheduledInterest : metrics.fee,
    metrics.currency
  );
  document.getElementById('totalPayoffValue').textContent = money(summaryTotal, metrics.currency);
  const savings = payoffMode === 'interest'
    ? Math.max(0, roundMoney(metrics.remainingScheduledInterest - selectedInterestTotal, metrics.currency))
    : metrics.save;
  document.getElementById('payoffSaveBadge').textContent =
    `✓ ${text('youSave')}: ${money(savings, metrics.currency)}`;
  const submitButton = document.getElementById('requestEarlyPayoffBtn');
  if (submitButton && !submitButton.disabled) {
    submitButton.textContent = payoffMode === 'interest' ? text('requestInterestOnly') : text('payoffSubmit');
  }

  document.getElementById('payoffComparisonBody').innerHTML = metrics.unpaidRows.length
    ? metrics.unpaidRows.map((row, index) => {
      const interestOnlyAmount = index === metrics.unpaidRows.length - 1
        ? metrics.finalMonthPayoff
        : metrics.monthlyInterest;
      const currentAmount = Number(row.unpaid_amount || 0);
      const difference = roundMoney(interestOnlyAmount - currentAmount, metrics.currency);
      return `<tr>
        <td>${index + 1}</td>
        <td>${money(currentAmount, metrics.currency)}</td>
        <td>${money(interestOnlyAmount, metrics.currency)}</td>
        <td>${money(difference, metrics.currency)}</td>
      </tr>`;
    }).join('')
    : `<tr><td colspan="4" class="table-empty">${text('noLoanHistory')}</td></tr>`;
}

async function submitPayoffRequest(requestType) {
  const activeLoans = activePayoffLoans();
  const select = document.getElementById('payoffLoanSelect');
  const loan = activeLoans.find(item => String(item.id) === select.value) || activeLoans[0];
  if (!loan) return;
  const metrics = payoffMetrics(loan, document.getElementById('payoffDate').value);
  const selectedDate = document.getElementById('payoffDate').value;
  const isKmLang = (window.I18n && I18n.lang === 'km') || !window.I18n;

  let calculatedAmount = metrics.totalPayoff;
  let payload = {
    loan_id: loan.id,
    request_type: requestType,
    selected_date: selectedDate,
    calculated_amount: calculatedAmount
  };
  let summaryLine = '';

  if (requestType === 'interest_only') {
    const remMonths = metrics.remainingMonths;
    if (remMonths <= 0) {
      toast(isKmLang ? 'មិនមានខែការប្រាក់នៅសល់ទេ' : 'No unpaid interest months remaining', 'warning');
      return;
    }
    const chosenPeriod = (selectedInterestMonths !== 'all' && Number(selectedInterestMonths) > remMonths)
      ? 'all'
      : selectedInterestMonths;
    const resolvedMonths = chosenPeriod === 'all' ? remMonths : Number(chosenPeriod);
    calculatedAmount = roundMoney(metrics.monthlyInterest * resolvedMonths, metrics.currency);
    const periodLabel = chosenPeriod === 'all'
      ? (isKmLang ? `ទាំងអស់ (${resolvedMonths} ខែ)` : `All (${resolvedMonths} months)`)
      : (isKmLang ? `${resolvedMonths} ខែ` : `${resolvedMonths} ${resolvedMonths === 1 ? 'month' : 'months'}`);

    summaryLine = isKmLang
      ? `ចំនួនខែ: ${periodLabel} | ទឹកប្រាក់សរុប: ${money(calculatedAmount, metrics.currency)}`
      : `Period: ${periodLabel} | Total Amount: ${money(calculatedAmount, metrics.currency)}`;

    payload = {
      loan_id: loan.id,
      request_type: requestType,
      selected_date: selectedDate,
      calculated_amount: calculatedAmount,
      months: chosenPeriod === 'all' ? 'all' : resolvedMonths
    };
  }

  const confirmed = await confirmDialog(text('payoffConfirm'), false, summaryLine);
  if (!confirmed) return;
  const submitButton = document.getElementById('requestEarlyPayoffBtn');
  const submitLabel = requestType === 'interest_only' ? text('requestInterestOnly') : text('payoffSubmit');
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = text('payoffSubmitting');
    submitButton.setAttribute('aria-busy', 'true');
  }
  try {
    await apiRequest('/api/customer/payoff-requests', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    toast(text('payoffSubmitted'), 'success');
    await refreshCustomerPayments();
  } catch (error) {
    toast(error.message || text('payoffRequestFailed'), 'error');
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = submitLabel;
      submitButton.removeAttribute('aria-busy');
    }
  }
}

function payoffTypeLabel(type) {
  return type === 'early_payoff' ? text('payoffEarly') : text('payoffInterestOnly');
}

function renderPayoffBanners() {
  const overviewEl = document.getElementById('overviewPayoffBanner');
  const calcEl = document.getElementById('payoffApprovedBanner');
  if (!overviewEl && !calcEl) return;

  const paidOffLoanIds = new Set();
  (allLoans || []).forEach(l => {
    if (['paid', 'paid_off', 'closed'].includes(String(l.status || '').toLowerCase())) {
      paidOffLoanIds.add(String(l.id));
    }
  });
  (payoffRequests || []).forEach(req => {
    if (req.request_type === 'early_payoff' && req.payment_status === 'confirmed') {
      paidOffLoanIds.add(String(req.loan_id));
    }
  });

  // Never show active "Pay Now" or pending_verification banners for loans that are already paid off
  const relevant = (payoffRequests || []).filter(req => {
    if (req.status !== 'approved') return false;
    const isPaidOff = paidOffLoanIds.has(String(req.loan_id));
    if (isPaidOff && req.payment_status !== 'confirmed') return false;
    if (isPaidOff && req.request_type !== 'early_payoff') return false;
    return true;
  });
  const buildHtml = list => list.map(req => {
    const loan = allLoans.find(l => String(l.id) === String(req.loan_id));
    const loanCode = loan ? loan.loan_code : (req.loan_code || '');
    const currency = loan ? (loan.currency || 'USD') : 'USD';
    const amountStr = money(req.calculated_amount, currency);
    const typeLabel = payoffTypeLabel(req.request_type);
    const payStatus = req.payment_status || '';

    if (payStatus === 'confirmed') {
      const title = text('payoffConfirmedTitle');
      const desc = text('payoffConfirmedDesc')
        .replace('{loan}', loanCode)
        .replace('{type}', typeLabel)
        .replace('{amount}', amountStr);
      return `<div class="payoff-approved-banner confirmed">
        <div class="payoff-approved-info">
          <span class="payoff-banner-pill">✓ ${esc(req.request_type === 'early_payoff' ? text('paidOffLabel') : text('paidStatus'))}</span>
          <strong>${esc(title)}</strong>
          <p>${esc(desc)}</p>
        </div>
      </div>`;
    }

    if (payStatus === 'pending_verification') {
      const title = text('payoffPendingVerifyTitle');
      const desc = text('payoffPendingVerifyDesc')
        .replace('{loan}', loanCode)
        .replace('{type}', typeLabel)
        .replace('{amount}', amountStr);
      return `<div class="payoff-approved-banner pending-verification">
        <div class="payoff-approved-info">
          <span class="payoff-banner-pill">⏳ ${esc(typeLabel)}</span>
          <strong>${esc(title)}</strong>
          <p>${esc(desc)}</p>
        </div>
      </div>`;
    }

    const title = text('payoffApprovedBannerTitle').replace('{type}', typeLabel);
    const desc = text('payoffApprovedBannerDesc')
      .replace('{loan}', loanCode)
      .replace('{amount}', amountStr);
    return `<div class="payoff-approved-banner">
      <div class="payoff-approved-info">
        <span class="payoff-banner-pill">✓ ${esc(typeLabel)} • ${esc(amountStr)}</span>
        <strong>${esc(title)}</strong>
        <p>${esc(desc)}</p>
      </div>
      <button type="button" class="payoff-pay-btn" data-payoff-pay-id="${esc(req.id)}">
        💳 ${esc(text('payNowBtn'))}
      </button>
    </div>`;
  }).join('');

  if (overviewEl) {
    overviewEl.innerHTML = buildHtml(relevant);
    overviewEl.querySelectorAll('[data-payoff-pay-id]').forEach(btn => {
      btn.onclick = () => openPayoffPaymentModal(btn.dataset.payoffPayId);
    });
  }
  if (calcEl) {
    const selectedId = document.getElementById('payoffLoanSelect')?.value;
    const calcList = selectedId
      ? relevant.filter(r => String(r.loan_id) === String(selectedId))
      : relevant;
    calcEl.innerHTML = buildHtml(calcList.length ? calcList : relevant);
    calcEl.querySelectorAll('[data-payoff-pay-id]').forEach(btn => {
      btn.onclick = () => openPayoffPaymentModal(btn.dataset.payoffPayId);
    });
  }
}

function openPayoffPaymentModal(requestId) {
  const req = (payoffRequests || []).find(item => String(item.id) === String(requestId));
  if (!req) return;
  activePayoffPaymentRequest = req;

  const loan = allLoans.find(l => String(l.id) === String(req.loan_id));
  const loanCode = loan ? loan.loan_code : (req.loan_code || '');
  const currency = loan ? (loan.currency || 'USD') : 'USD';

  const modal = document.getElementById('payoffPaymentModal');
  if (!modal) return;
  document.getElementById('payoffPayModalTitle').textContent = text('payoffPayModalTitle');
  document.getElementById('payoffPayLoanMeta').textContent = `${loanCode} • ${payoffTypeLabel(req.request_type)}`;
  document.getElementById('payoffPayAmountValue').textContent = money(req.calculated_amount, currency);
  document.getElementById('payoffBankInfoTitle').textContent = text('payoffBankInfoTitle');
  document.getElementById('payoffSlipLabel').textContent = text('payoffSlipLabel');
  document.getElementById('payoffTxnRefLabel').textContent = text('payoffTxnRefLabel');
  document.getElementById('payoffPayNoteLabel').textContent = text('payoffPayNoteLabel');
  document.getElementById('submitPayoffPaymentBtn').textContent = text('payoffSubmitPaymentBtn');
  document.getElementById('cancelPayoffPayModal').textContent = I18n?.lang === 'en' ? 'Cancel' : 'បោះបង់';

  const bankName = String(paymentInstructions.owner_bank_name || '').trim() || 'ABA Bank / ACLEDA';
  const accountName = String(paymentInstructions.owner_bank_account_name || '').trim() || 'Loan Tracker Co., Ltd';
  const accountNumber = String(paymentInstructions.owner_bank_account_number || '').trim() || '000 123 456';
  const qr = String(paymentInstructions.owner_bank_qr || '').trim();

  document.getElementById('payoffBankDetails').innerHTML = `
    <div><b>${esc(text('bankName'))}:</b> ${esc(bankName)}</div>
    <div><b>${esc(text('bankAccountName'))}:</b> ${esc(accountName)}</div>
    <div><b>${esc(text('bankAccountNumber'))}:</b> <span style="font-family:monospace;">${esc(accountNumber)}</span></div>
  `;
  const qrBox = document.getElementById('payoffKhqrBox');
  if (/^data:image\/(?:png|jpe?g|webp);base64,/i.test(qr)) {
    qrBox.innerHTML = `<img src="${esc(qr)}" alt="KHQR"><small style="font-size:.7rem;font-weight:700;">${esc(text('payoffKhqrScan'))}</small>`;
  } else {
    qrBox.innerHTML = `<div class="payoff-khqr-placeholder">KHQR<br>SCAN</div><small style="font-size:.7rem;font-weight:700;">${esc(text('payoffKhqrScan'))}</small>`;
  }

  document.getElementById('payoffPaymentForm').reset();
  const preview = document.getElementById('payoffSlipPreview');
  preview.hidden = true;
  preview.removeAttribute('src');
  modal.hidden = false;
  modal.style.display = 'flex';
}

function closePayoffPaymentModal() {
  const modal = document.getElementById('payoffPaymentModal');
  if (!modal) return;
  modal.hidden = true;
  modal.style.display = 'none';
  activePayoffPaymentRequest = null;
}

window.openPayoffPaymentModal = openPayoffPaymentModal;
window.closePayoffPaymentModal = closePayoffPaymentModal;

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
  const disbursementContainer = document.getElementById('disbursementReceiptsContainer');
  const targetPaymentId = new URLSearchParams(window.location.hash.split('&').slice(1).join('&')).get('payment');
  if (loan?.disbursement_receipt_number) {
    disbursementContainer.innerHTML =
      `<article class="customer-disbursement-receipt-available"><div><strong>${esc(text('disbursementReceiptTitle'))}</strong><span>${esc(loan.disbursement_receipt_number)}</span></div><button class="btn btn-success btn-sm" type="button" data-load-disbursement-receipt>${esc(text('viewDisbursementReceipt'))}</button></article>`;
    const openButton = disbursementContainer.querySelector('[data-load-disbursement-receipt]');
    if (openButton) openButton.onclick = () => openCustomerDisbursementReceipt(loan.id);
  } else {
    disbursementContainer.innerHTML = '';
  }

  const payments = loan && Array.isArray(loan.payments) ? loan.payments : [];
  if (!payments.length) {
    container.innerHTML = '';
    empty.hidden = Boolean(loan?.disbursement_receipt_number);
    empty.textContent = text('emptyReceipts');
    return;
  }

  empty.hidden = true;
  container.innerHTML = payments.map(payment => {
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
      <div class="payment-row${String(payment.id) === String(targetPaymentId) ? ' notification-target-highlight' : ''}" data-payment-id="${esc(payment.id)}">
        <div class="payment-row-main">
          <div class="payment-row-title">
            <span>#${payment.payment_id || String(payment.id).slice(0, 8)}</span>
            <span class="badge-status ${receiptStatusClass}">${text(receiptStatus)}</span>
          </div>
          <div class="payment-row-meta">${formatDate(payment.payment_date)} • ${payment.payment_method || text('cashLabel')}</div>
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

function customerReceiptDocument(label, value) {
  const raw = String(value || '').trim();
  const validImage = /^data:image\/(?:png|jpe?g|webp);base64,/i.test(raw)
    || (/^(https?:\/\/|\/uploads\/)[^\s]*$/i.test(raw) && /\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.test(raw));
  const validPdf = /^data:application\/pdf;base64,/i.test(raw)
    || (/^(https?:\/\/|\/uploads\/)[^\s]*$/i.test(raw) && /\.pdf(?:[?#].*)?$/i.test(raw));
  return `<article class="customer-disbursement-document">
    <strong>${esc(label)}</strong>
    ${validImage
      ? `<a href="${esc(raw)}" target="_blank" rel="noopener noreferrer"><img src="${esc(raw)}" alt="${esc(label)}"></a>`
      : validPdf
        ? `<a class="customer-disbursement-document-file" href="${esc(raw)}" target="_blank" rel="noopener noreferrer">${esc(text('openDocument'))}</a>`
        : `<span>${esc(text('noDocument'))}</span>`}
  </article>`;
}

function customerDisbursementReceiptMarkup(receipt) {
  const isKhmer = lang() === 'km';
  const tier = Number(receipt.tier_level) || 0;
  const tierLabel = tier >= 1 && tier <= 3 ? text(`tier${tier}`) : '—';
  const method = receipt.receive_method === 'cash_handover'
    ? (isKhmer ? 'ជួបផ្ទាល់ / ប្រគល់សាច់ប្រាក់' : 'Cash Handover')
    : (isKhmer ? 'ឌីជីថល / QR' : 'Digital / QR');
  const phone = receipt.customer_phone || receipt.borrower_phone || '—';
  const location = [receipt.customer_province, receipt.customer_district].filter(Boolean).join(' / ') || '—';
  const term = Number(receipt.term_months);
  const termLabel = Number.isFinite(term) && term > 0
    ? `${term} ${isKhmer ? 'ខែ' : term === 1 ? 'Month' : 'Months'}`
    : '—';
  const amount = `${receipt.currency || 'USD'} ${Number(receipt.amount_disbursed || 0).toFixed(2)}`;
  const verified = [receipt.disbursed_by_name, receipt.branch_name].filter(Boolean).join(' • ') || '—';
  const disbursedAt = new Date(receipt.disbursed_at);
  const receiptDate = Number.isNaN(disbursedAt.getTime())
    ? '—'
    : disbursedAt.toLocaleString(isKhmer ? 'km-KH' : 'en-US');
  return `
    <article class="customer-disbursement-receipt">
      <header class="customer-disbursement-receipt-header">
        <div>
          <span class="customer-receipt-brand">LOAN TRACKER</span>
          <h3>${esc(text('disbursementReceiptTitle'))}</h3>
        </div>
        <span class="customer-receipt-disbursed">${esc(text('disbursementStatus'))}</span>
      </header>
      <div class="customer-disbursement-receipt-meta">
        <span>${esc(text('receiptNumber'))} <strong>${esc(receipt.receipt_number)}</strong></span>
        <span>${esc(receiptDate)}</span>
      </div>
      <section class="customer-receipt-details">
        <div><strong>${esc(text('fullName'))}</strong><span>${esc(receipt.borrower_name || '—')}</span></div>
        <div><strong>${esc(text('requestPhone'))}</strong><span>${esc(phone)}</span></div>
        <div><strong>${esc(text('emailLabel'))}</strong><span>${esc(receipt.customer_email || '—')}</span></div>
        <div><strong>${esc(text('customerProvince'))} / ${esc(text('customerDistrict'))}</strong><span>${esc(location)}</span></div>
        <div><strong>${esc(text('loanTier'))}</strong><span>${esc(tierLabel)}</span></div>
        <div><strong>${esc(text('receiptLoanId'))}</strong><span>${esc(receipt.loan_code || '—')}</span></div>
        <div><strong>${esc(text('amountDisbursed'))}</strong><span>${esc(amount)}</span></div>
        <div><strong>${esc(text('interestRate'))}</strong><span>${esc(`${Number(receipt.interest_rate || 0)}%`)}</span></div>
        <div><strong>${esc(text('term'))}</strong><span>${esc(termLabel)}</span></div>
        <div><strong>${esc(text('borrowDate'))}</strong><span>${esc(formatDate(receipt.loan_start_date))}</span></div>
        <div><strong>${esc(text('repaymentDate'))}</strong><span>${esc(formatDate(receipt.due_date))}</span></div>
        <div><strong>${esc(text('receiveMethod'))}</strong><span>${esc(method)}</span></div>
        <div><strong>${esc(text('loanReason'))}</strong><span>${esc(receipt.loan_reason || '—')}</span></div>
        <div><strong>${esc(text('verifiedBy'))}</strong><span>${esc(verified)}</span></div>
      </section>
      <section class="customer-disbursement-documents">
        ${customerReceiptDocument(text('borrowerPhoto'), receipt.borrower_photo_doc)}
        ${customerReceiptDocument(text('nationalId'), receipt.id_card_doc)}
        ${customerReceiptDocument(text('borrowerBankQr'), receipt.borrower_bank_qr)}
        ${customerReceiptDocument(text('transferProof'), receipt.transfer_proof_url)}
      </section>
    </article>`;
}

async function openCustomerDisbursementReceipt(loanId) {
  try {
    const key = String(loanId);
    if (!disbursementReceiptCache.has(key)) {
      const result = await apiRequest(`/api/loans/${encodeURIComponent(key)}/disbursement-receipt`);
      disbursementReceiptCache.set(key, result.data);
    }
    const receipt = disbursementReceiptCache.get(key);
    document.getElementById('customerDisbursementReceiptTitle').textContent = text('disbursementReceiptTitle');
    document.getElementById('customerDisbursementReceiptContent').innerHTML = customerDisbursementReceiptMarkup(receipt);
    document.getElementById('printCustomerDisbursementReceipt').textContent = text('printDisbursementReceipt');
    document.getElementById('closeCustomerDisbursementReceipt').textContent = text('closeReceipt');
    openModal('customerDisbursementReceiptModal');
  } catch (error) {
    toast(error.message || text('disbursementReceiptError'), 'error');
  }
}

function printCustomerDisbursementReceipt() {
  document.body.classList.add('printing-disbursement-receipt');
  window.print();
  window.setTimeout(() => document.body.classList.remove('printing-disbursement-receipt'), 1000);
}

function printReceiptFromData(receipt) {
  printReceipt(`
    <div class="head"><div><h1>${text('receiptTitle')}</h1></div><strong>${receipt.payment_id}</strong></div>
    <table>
      <tr><td>${text('customerLabel')}</td><td>${esc(receipt.borrower_name)}</td></tr>
      <tr><td>${text('loanCode')}</td><td>${esc(receipt.loan_code)}</td></tr>
      <tr><td>${text('dateLabel')}</td><td>${formatDate(receipt.payment_date)}</td></tr>
      <tr><td>${text('paymentMethod')}</td><td>${esc(receipt.payment_method || text('cashLabel'))}</td></tr>
      ${receipt.transaction_ref ? `<tr><td>${text('paymentRef')}</td><td>${esc(receipt.transaction_ref)}</td></tr>` : ''}
      <tr><td>${text('status')}</td><td>${text(receiptStatusKey(receipt.status))}</td></tr>
      <tr><td>${text('amountPaidLabel')}</td><td class="amt">${receipt.amount}</td></tr>
    </table>
    <div class="foot">${text('receiptFooter')}</div>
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
    pending_co: text('waitingCoReview'),
    pending_accountant: text('waitingAccountantReview'),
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
    pending_co: 'st-due_soon',
    pending_accountant: 'st-due_soon',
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
  const targetRequest = new URLSearchParams(window.location.hash.split('&').slice(1).join('&')).get('request');
  if (!loanRequests.length) {
    body.innerHTML = `<tr><td colspan="5" class="table-empty">${text('noRequests')}</td></tr>`;
    return;
  }
  body.innerHTML = loanRequests.map(request => `
    <tr${String(request.id) === String(targetRequest) ? ' class="notification-target-highlight"' : ''} data-customer-loan-request-id="${esc(request.id)}">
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
  const expandProvinceAliases = value => String(value || '').split(/\s*[\/\-–—]\s*/).map(normalizeLocation).filter(Boolean)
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
  const province = co.province
    ? localizedLocation(co.province)
    : (lang() === 'km' ? 'មិនបានកំណត់ខេត្ត' : 'Province not set');
  const district = co.district
    ? localizedLocation(co.district)
    : (lang() === 'km' ? 'មិនបានកំណត់ស្រុក' : 'District not set');
  const phone = formatOfficerPhone(co.phone || co.phone_number);
  return `${province} (${district}) • ${phone}`;
}

function localizedLocation(value) {
  const raw = String(value || '').trim();
  const parts = raw.split(/\s*[\/\-–—]\s*/).filter(Boolean);
  const province = cambodianProvinces.find(item =>
    parts.includes(item.km) || parts.includes(item.en) || raw === item.km || raw === item.en
  );
  if (province) return lang() === 'km' ? province.km : province.en;
  const khmerPart = parts.find(part => /[\u1780-\u17ff]/.test(part));
  const latinPart = parts.find(part => !/[\u1780-\u17ff]/.test(part));
  if (parts.length > 1) return lang() === 'km' ? khmerPart || raw : latinPart || raw;
  return raw;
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
        <span class="nearby-co-avatar" aria-hidden="true">${esc(String(co.full_name || '?').trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase())}</span>
        <span class="nearby-co-copy">
          <strong>${esc(co.full_name)}</strong>
          <small>📍 ${esc(officerLocation(co))}</small>
        </span>
        <span class="nearby-co-availability">${esc(text('officerAvailable'))}</span>
      </button>
    `).join('');
  preview.querySelectorAll('[data-nearby-co]').forEach(button => {
    button.onclick = () => {
      select.value = button.dataset.nearbyCo;
      select.dispatchEvent(new Event('change'));
    };
  });
}

async function loadCustomerProfileView() {
  const target = document.getElementById('customerProfileViewContent');
  if (!target) return;
  const isKm = lang() === 'km';
  target.innerHTML = `<p>${isKm ? 'កំពុងផ្ទុកប្រវត្តិរូប...' : 'Loading profile…'}</p>`;
  try {
    const result = await Api.getCustomerProfile();
    const data = result.data || {};
    const customer = data.profile || data;
    const loans = Array.isArray(data.loans) ? data.loans : [];
    const repayments = Array.isArray(data.repayments) ? data.repayments : [];
    const summary = data.summary || {};
    profile = { ...profile, ...customer };
    localStorage.setItem('lt_user', JSON.stringify(profile));
    localStorage.setItem('user', JSON.stringify(profile));
    updateCustomerLayoutProfile(profile);
    const noLoans = isKm ? 'មិនមានកម្ចី' : 'No loans';
    const noRepayments = isKm ? 'មិនមានប្រវត្តិសងប្រាក់' : 'No repayment history';
    const statusText = value => {
      const v = String(value || '').toLowerCase();
      if (v === 'active' || v === 'disbursed') return isKm ? 'សកម្ម' : 'Active';
      if (v === 'overdue') return isKm ? 'ហួសកាលកំណត់' : 'Overdue';
      if (v === 'paid') return isKm ? 'បានបង់រួច' : 'Paid';
      return value || '—';
    };
    target.innerHTML = `<div class="customer-summary-grid">
      <article class="customer-summary-card"><div class="customer-summary-copy"><span>${isKm ? 'កម្ចីសរុប' : 'Total loans'}</span><strong>${Number(summary.total_loans || 0)}</strong></div></article>
      <article class="customer-summary-card"><div class="customer-summary-copy"><span>${isKm ? 'កម្ចីសកម្ម' : 'Active loans'}</span><strong>${Number(summary.active_loans || 0)}</strong></div></article>
      <article class="customer-summary-card"><div class="customer-summary-copy"><span>${isKm ? 'ការសងប្រាក់' : 'Repayments'}</span><strong>${Number(summary.total_repayments || 0)}</strong></div></article>
    </div>
    <div class="card" style="padding:1rem;margin:1rem 0"><h3>${esc(customer.full_name || profile.full_name || '')}</h3>
      <p>${isKm ? 'អ៊ីមែល' : 'Email'}: ${esc(customer.email || '—')} · ${isKm ? 'ទូរស័ព្ទ' : 'Phone'}: ${esc(customer.phone_number || '—')}</p>
      <p>${isKm ? 'ខេត្ត' : 'Province'}: ${esc(customer.province || '—')} · ${isKm ? 'អាសយដ្ឋាន' : 'Address'}: ${esc(customer.address || '—')}</p>
    </div>
    <section class="card" style="padding:1rem;margin:1rem 0"><h3>${isKm ? 'កម្ចី' : 'Loans'}</h3><div class="table-wrap"><table><thead><tr><th>${isKm ? 'លេខកម្ចី' : 'Loan'}</th><th>${isKm ? 'ប្រាក់ដើម' : 'Principal'}</th><th>${isKm ? 'ស្ថានភាព' : 'Status'}</th><th>${isKm ? 'កាលកំណត់' : 'Due date'}</th></tr></thead><tbody>${loans.length ? loans.map(loan => `<tr><td>${esc(loan.loan_code || '—')}</td><td>${esc(money(loan.principal_amount, loan.currency_code || 'USD'))}</td><td>${esc(statusText(loan.status))}</td><td>${esc(formatDate(loan.due_date))}</td></tr>`).join('') : `<tr><td colspan="4">${noLoans}</td></tr>`}</tbody></table></div></section>
    <section class="card" style="padding:1rem;margin:1rem 0"><h3>${isKm ? 'ប្រវត្តិសងប្រាក់' : 'Repayment history'}</h3><div class="table-wrap"><table><thead><tr><th>${isKm ? 'ថ្ងៃបង់' : 'Date'}</th><th>${isKm ? 'លេខកម្ចី' : 'Loan'}</th><th>${isKm ? 'ចំនួនទឹកប្រាក់' : 'Amount'}</th><th>${isKm ? 'វិធីបង់' : 'Method'}</th></tr></thead><tbody>${repayments.length ? repayments.map(payment => `<tr><td>${esc(formatDate(payment.payment_date))}</td><td>${esc(payment.loan_code || '—')}</td><td>${esc(money(payment.amount, payment.currency_code || 'USD'))}</td><td>${esc(payment.payment_method || '—')}</td></tr>`).join('') : `<tr><td colspan="4">${noRepayments}</td></tr>`}</tbody></table></div></section>`;
  } catch (error) {
    target.innerHTML = `<div class="nearby-co-card" role="alert">${esc(error.message || (isKm ? 'មិនអាចផ្ទុកប្រវត្តិរូបបានទេ' : 'Unable to load profile'))}</div>`;
  }
}

function switchCustomerTab(tab) {
  if (!['overview', 'schedule', 'calculator', 'receipts', 'apply', 'profile'].includes(tab)) return;
  activeCustomerTab = tab;
  document.querySelectorAll('[data-view]').forEach(view => {
    view.hidden = view.dataset.view !== tab;
  });
  document.querySelectorAll('[data-customer-tab]').forEach(link => {
    link.classList.toggle('active', link.dataset.customerTab === tab);
  });
  applyText();
  if (tab === 'profile') loadCustomerProfileView();
  else {
    renderLoan();
    renderPayoffCalculator();
  }
  const params = window.location.hash.split('&').slice(1).join('&');
  const hash = `#${tab === 'apply' ? 'apply-loan' : tab === 'schedule' ? 'repayment-schedule' : tab === 'calculator' ? 'payoff-calculator' : tab === 'receipts' ? 'payment-receipts' : tab === 'profile' ? 'customer-profile' : 'overview'}`;
  window.history.replaceState(null, '', `${hash}${params ? `&${params}` : ''}`);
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
    borrowingEligibility = portal.eligibility || null;
    renderBorrowingEligibility();
    const requestFullName = document.getElementById('requestFullName');
    if (requestFullName && !requestFullName.value) {
      requestFullName.value = profile.full_name || profile.name || '';
    }
    allLoans = Array.isArray(portal.loans) ? portal.loans : [];
    payoffRequests = Array.isArray(portal.payoff_requests) ? portal.payoff_requests : [];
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
    renderPayoffBanners();
    const hashParams = new URLSearchParams(window.location.hash.split('&').slice(1).join('&'));
    const linkedLoanId = hashParams.get('loan') || new URLSearchParams(window.location.search).get('loan_id');
    if (linkedLoanId) {
      const loanIndex = allLoans.findIndex(loan => String(loan.id) === String(linkedLoanId));
      if (loanIndex >= 0) {
        document.getElementById('loanSelect').value = String(loanIndex);
        renderLoan();
      }
    }
    const targetPaymentId = hashParams.get('payment');
    if (targetPaymentId) {
      window.setTimeout(() => {
        document.querySelector(`[data-payment-id="${targetPaymentId}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 0);
    }
    await loadCustomerNotifications();
    const receiptLoanId = new URLSearchParams(window.location.search).get('receipt_loan');
    if (receiptLoanId) await openCustomerDisbursementReceipt(receiptLoanId);
    const targetRequest = hashParams.get('request');
    if (targetRequest) {
      window.setTimeout(() => {
        const row = document.querySelector(`[data-customer-loan-request-id="${targetRequest}"]`);
        row?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 0);
    }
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
    const refreshedPayoff = Array.isArray(portal.payoff_requests) ? portal.payoff_requests : [];
    unreadNotificationCount = Number(portal.unread_notifications_count) || 0;
    const snapshot = (loans, payoffs) => JSON.stringify([
      loans.map(loan => [
        loan.id,
        loan.remaining,
        loan.status,
        (loan.payments || []).map(payment => [payment.id, payment.status, payment.amount]),
        (loan.reminder_schedule || []).map(payment => [payment.due_date, payment.unpaid_amount, payment.status])
      ]),
      payoffs.map(p => [p.id, p.status, p.payment_status])
    ]);
    renderPaymentReminders();
    updateCustomerNotificationBadge();
    if (snapshot(refreshedLoans, refreshedPayoff) === snapshot(allLoans, payoffRequests)) return;

    const selectedLoanId = selectedLoan()?.id;
    allLoans = refreshedLoans;
    payoffRequests = refreshedPayoff;
    populateLoanSelect();
    const selectedIndex = allLoans.findIndex(loan => String(loan.id) === String(selectedLoanId));
    if (selectedIndex >= 0) document.getElementById('loanSelect').value = String(selectedIndex);
    renderLoan();
    renderPayoffBanners();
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
  document.getElementById('printCustomerDisbursementReceipt').onclick = printCustomerDisbursementReceipt;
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
  document.getElementById('payoffRequestLoanBtn').onclick = () => switchCustomerTab('apply');
  document.getElementById('upcomingViewAll').onclick = () => switchCustomerTab('schedule');
  document.getElementById('recentViewAll').onclick = () => switchCustomerTab('receipts');
  document.getElementById('payNowBtn').onclick = openPaymentModal;
  document.getElementById('loanSelect').onchange = renderLoan;
  document.getElementById('payoffLoanSelect').onchange = renderPayoffCalculator;
  document.getElementById('payoffDate').value = new Date().toISOString().slice(0, 10);
  document.getElementById('payoffDate').oninput = renderPayoffCalculator;
  document.getElementById('payoffFee').oninput = renderPayoffCalculator;
  document.querySelectorAll('[data-payoff-tab]').forEach(button => {
    button.onclick = () => {
      payoffMode = button.dataset.payoffTab;
      document.querySelectorAll('[data-payoff-tab]').forEach(tab =>
        tab.classList.toggle('active', tab.dataset.payoffTab === payoffMode));
      document.querySelectorAll('[data-payoff-mode]').forEach(mode =>
        mode.hidden = mode.dataset.payoffMode !== payoffMode);
      renderPayoffCalculator();
    };
  });
  document.getElementById('requestEarlyPayoffBtn').onclick = () =>
    submitPayoffRequest(payoffMode === 'interest' ? 'interest_only' : 'early_payoff');
  document.querySelectorAll('[data-payment-method]').forEach(button => {
    button.addEventListener('click', () => {
      const method = button.dataset.paymentMethod;
      document.getElementById('payoffPaymentMethod').value = method;
      document.querySelectorAll('[data-payment-method]').forEach(card => {
        const selected = card === button;
        card.classList.toggle('active', selected);
        card.setAttribute('aria-pressed', String(selected));
      });
    });
  });
  document.querySelectorAll('[data-interest-months]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      selectedInterestMonths = btn.dataset.interestMonths;
      renderPayoffCalculator();
    });
  });

  const closePayBtn = document.getElementById('closePayoffPayModal');
  const cancelPayBtn = document.getElementById('cancelPayoffPayModal');
  const payoffModalEl = document.getElementById('payoffPaymentModal');
  const payoffSlipInput = document.getElementById('payoffSlipFile');
  const payoffPayForm = document.getElementById('payoffPaymentForm');
  if (closePayBtn) closePayBtn.onclick = closePayoffPaymentModal;
  if (cancelPayBtn) cancelPayBtn.onclick = closePayoffPaymentModal;
  if (payoffModalEl) {
    payoffModalEl.addEventListener('click', e => {
      if (e.target === payoffModalEl) closePayoffPaymentModal();
    });
  }
  if (payoffSlipInput) {
    payoffSlipInput.addEventListener('change', async event => {
      const file = event.target.files[0];
      const preview = document.getElementById('payoffSlipPreview');
      if (!file) { preview.hidden = true; return; }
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
      const dataUrl = await readFileAsDataUrl(file);
      preview.src = dataUrl;
      preview.hidden = false;
    });
  }
  if (payoffPayForm) {
    payoffPayForm.onsubmit = async event => {
      event.preventDefault();
      if (!activePayoffPaymentRequest) return;
      const file = document.getElementById('payoffSlipFile').files[0];
      if (!file) {
        toast(text('payoffSlipRequired'), 'warning');
        return;
      }
      const btn = document.getElementById('submitPayoffPaymentBtn');
      const originalLabel = btn.textContent;
      btn.disabled = true;
      btn.textContent = text('loading');
      try {
        const paymentProof = await readFileAsDataUrl(file);
        await apiRequest(`/api/customer/payoff-requests/${encodeURIComponent(activePayoffPaymentRequest.id)}/submit-payment`, {
          method: 'POST',
          body: JSON.stringify({
            payment_proof: paymentProof,
            transaction_ref: document.getElementById('payoffTxnRef').value.trim() || null,
            note: document.getElementById('payoffPayNote').value.trim() || null
          })
        });
        toast(text('payoffPaymentSubmitted'), 'success');
        closePayoffPaymentModal();
        await refreshCustomerPayments();
      } catch (error) {
        toast(error.message || text('error'), 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = originalLabel;
      }
    };
  }
  document.getElementById('requestAmount').addEventListener('input', updateLoanTierNotice);
  document.getElementById('requestCurrency').addEventListener('change', updateLoanTierNotice);
  const requestIdCardFile = document.getElementById('requestIdCardFile');
  requestIdCardFile.addEventListener('change', () => {
    updateLoanIdCardPreview(requestIdCardFile.files[0]);
    updateLoanTierNotice();
  });
  const borrowerBankQrInput = document.getElementById('borrowerBankQr');
  borrowerBankQrInput.addEventListener('change', () =>
    updateBorrowerBankQrPreview(borrowerBankQrInput.files[0]));
  const borrowerPhotoInput = document.getElementById('borrowerPhotoFile');
  borrowerPhotoInput.addEventListener('change', () =>
    updateBorrowerPhotoPreview(borrowerPhotoInput.files[0]));
  const borrowerBankQrDropzone = document.getElementById('borrowerBankQrDropzone');
  const borrowerPhotoDropzone = document.getElementById('borrowerPhotoDropzone');
  document.getElementById('removeBorrowerBankQr').addEventListener('click', () => {
    borrowerBankQrInput.value = '';
    clearBorrowerBankQrPreview();
  });
  document.getElementById('removeBorrowerPhoto').addEventListener('click', () => {
    borrowerPhotoInput.value = '';
    clearBorrowerPhotoPreview();
  });
  const requestIdCardDropzone = document.querySelector('.loan-id-dropzone');
  document.getElementById('removeRequestIdCard').addEventListener('click', () => {
    requestIdCardFile.value = '';
    clearLoanIdCardPreview();
  });
  [
    [borrowerBankQrDropzone, borrowerBankQrInput],
    [borrowerPhotoDropzone, borrowerPhotoInput],
    [requestIdCardDropzone, requestIdCardFile]
  ].forEach(([dropzone, input]) => {
    dropzone.addEventListener('dragover', event => {
      event.preventDefault();
      dropzone.classList.add('is-dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
    dropzone.addEventListener('drop', event => {
      event.preventDefault();
      dropzone.classList.remove('is-dragover');
      if (!event.dataTransfer.files.length) return;
      input.files = event.dataTransfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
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
  document.querySelectorAll('.loan-method-card').forEach(card => {
    card.addEventListener('click', () => {
      const method = document.getElementById('requestDisbursementMethod');
      method.value = card.dataset.disbursementMethod;
      method.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
  document.getElementById('googleMapsLink').addEventListener('input', updateGoogleMapsPreview);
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
    const requestError = document.getElementById('loanRequestError');
    requestError.hidden = true;
    requestError.textContent = '';
    button.disabled = true;
    button.textContent = text('loading');
    button.setAttribute('aria-busy', 'true');
    try {
      const form = event.currentTarget;
      updateLoanTierNotice();
      updateDisbursementFields();
      const borrowDate = borrowDateInput.value;
      const repaymentDate = repaymentDateInput.value;
      const disbursementMethod = document.getElementById('requestDisbursementMethod').value;
      const googleMapsLink = document.getElementById('googleMapsLink').value.trim();

      const reportInvalidField = (input, detail = '') => {
        const fieldLabel = Array.from(form.querySelectorAll('label[for]'))
          .find(item => item.htmlFor === input.id);
        const label = input.getAttribute('aria-label') || fieldLabel?.textContent
          .replace(/\s*\*/g, '')
          .trim() || input.name || input.id;
        const message = input.id === 'requestDisbursementMethod' && !input.value
          ? text('methodRequired')
          : lang() === 'km'
            ? `សូមបំពេញ ឬពិនិត្យ «${label}»${detail ? `៖ ${detail}` : '។'}`
            : `Please complete or check "${label}"${detail ? `: ${detail}` : '.'}`;
        input.classList.add('is-invalid');
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-errormessage', 'loanRequestError');
        if (fieldLabel) fieldLabel.classList.add('is-invalid');
        const methodGroup = input.id === 'requestDisbursementMethod'
          ? input.closest('.loan-method-group')
          : null;
        const visualField = input.type === 'file'
          ? input.closest('.doc-upload-item')
          : methodGroup || input.closest('.form-group');
        const inlineError = Array.from(form.querySelectorAll('[data-field-error]'))
          .find(item => item.dataset.fieldError === input.id);
        if (inlineError) {
          if (!inlineError.id) inlineError.id = `loanFieldError-${input.id}`;
          inlineError.textContent = message;
          inlineError.hidden = false;
          if (input.type !== 'file' && !methodGroup) {
            const descriptions = new Set((input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
            descriptions.add(inlineError.id);
            input.setAttribute('aria-describedby', [...descriptions].join(' '));
          }
        } else if (visualField) {
          const error = document.createElement('small');
          error.className = 'loan-field-error';
          error.dataset.fieldError = input.id;
          error.id = `loanFieldError-${input.id}`;
          error.setAttribute('role', 'status');
          error.textContent = message;
          visualField.appendChild(error);
          if (input.type !== 'file' && !methodGroup) {
            const descriptions = new Set((input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
            descriptions.add(error.id);
            input.setAttribute('aria-describedby', [...descriptions].join(' '));
          }
        }
        if (methodGroup) {
          methodGroup.classList.add('is-invalid');
          methodGroup.querySelectorAll('.loan-method-card').forEach(card => card.classList.add('is-invalid'));
        }
        if (input.type === 'file') {
          input.closest('.doc-upload-item')?.querySelector('.doc-upload-card')?.classList.add('is-invalid');
        }
        requestError.textContent = message;
        requestError.hidden = false;
        toast(message, 'error');
        (visualField || input).scrollIntoView({ behavior: 'smooth', block: 'center' });
        const focusTarget = methodGroup?.querySelector('.loan-method-card') || input;
        focusTarget?.focus({ preventScroll: true });
        return false;
      };

      validateRequestDates();
      for (const input of form.querySelectorAll(':required')) {
        if (!input.checkValidity()) {
          reportInvalidField(input);
          return;
        }
      }
      if (repaymentDate <= borrowDate) {
        reportInvalidField(repaymentDateInput, text('repaymentDateInvalid'));
        return;
      }
      if (googleMapsLink && !/^https?:\/\/.+/i.test(googleMapsLink)) {
        reportInvalidField(document.getElementById('googleMapsLink'), text('invalidGoogleMapsLink'));
        return;
      }

      // The API contract is JSON/base64; FormData is used only to confirm selected blobs remain attached.
      const formData = new FormData(form);
      const tierAmount = Number(document.getElementById('requestAmount').value);
      const currency = document.getElementById('requestCurrency').value;
      const tierUsdAmount = currency === 'KHR' ? tierAmount / tierUsdToKhrRate : tierAmount;
      const tier = tierUsdAmount < 500 ? 1 : tierUsdAmount < 5000 ? 2 : 3;
      const uploadRequirements = [
        {
          id: 'requestIdCardFile',
          required: true,
          types: ['image/png', 'image/jpeg', 'application/pdf'],
          maxBytes: 10 * 1024 * 1024,
          unsupportedKey: 'unsupportedIdCardDocument',
          tooLargeKey: 'documentTooLarge'
        },
        {
          id: 'borrowerPhotoFile',
          required: true,
          types: ['image/png', 'image/jpeg', 'image/webp'],
          maxBytes: 1.5 * 1024 * 1024,
          unsupportedKey: 'unsupportedBorrowerPhoto',
          tooLargeKey: 'borrowerPhotoTooLarge'
        },
        {
          id: 'borrowerBankQr',
          required: disbursementMethod === 'digital_qr',
          types: ['image/png', 'image/jpeg'],
          maxBytes: 5 * 1024 * 1024,
          unsupportedKey: 'unsupportedBorrowerBankQr',
          tooLargeKey: 'borrowerBankQrTooLarge'
        },
        {
          id: 'requestBirthCertificate',
          required: tier >= 2,
          types: ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'],
          maxBytes: 10 * 1024 * 1024,
          unsupportedKey: 'unsupportedDocument',
          tooLargeKey: 'documentTooLarge'
        },
        {
          id: 'requestCollateralDoc',
          required: tier >= 2,
          types: ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'],
          maxBytes: 10 * 1024 * 1024,
          unsupportedKey: 'unsupportedDocument',
          tooLargeKey: 'documentTooLarge'
        },
        {
          id: 'requestGuarantorId',
          required: tier >= 3,
          types: ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'],
          maxBytes: 10 * 1024 * 1024,
          unsupportedKey: 'unsupportedDocument',
          tooLargeKey: 'documentTooLarge'
        }
      ];
      for (const requirement of uploadRequirements) {
        const input = document.getElementById(requirement.id);
        const file = input.files[0];
        if (requirement.required && !file) {
          reportInvalidField(input);
          return;
        }
        if (!file) continue;
        const formDataFile = formData.get(input.name);
        if (!formDataFile || formDataFile.size !== file.size || formDataFile.name !== file.name) {
          reportInvalidField(input);
          return;
        }
        if (file.size === 0) {
          reportInvalidField(input, lang() === 'km' ? 'ឯកសារមិនអាចទទេបានទេ' : 'File must not be empty');
          return;
        }
        if (!requirement.types.includes(file.type)) {
          reportInvalidField(input, text(requirement.unsupportedKey));
          return;
        }
        if (file.size > requirement.maxBytes) {
          reportInvalidField(input, text(requirement.tooLargeKey));
          return;
        }
      }

      const borrowerBankQr = await readOptionalImageUpload('borrowerBankQr');
      const borrowerPhotoDoc = await readOptionalImageUpload('borrowerPhotoFile');
      const [idCardDoc, birthCertificateDoc, collateralDoc, guarantorIdDoc] = await Promise.all([
        readOptionalUpload('requestIdCardFile'),
        readOptionalUpload('requestBirthCertificate'),
        readOptionalUpload('requestCollateralDoc'),
        readOptionalUpload('requestGuarantorId')
      ]);
      if (!idCardDoc) {
        reportInvalidField(document.getElementById('requestIdCardFile'));
        return;
      }
      if (!borrowerPhotoDoc) {
        reportInvalidField(document.getElementById('borrowerPhotoFile'));
        return;
      }
      if (disbursementMethod === 'digital_qr' && !borrowerBankQr) {
        reportInvalidField(document.getElementById('borrowerBankQr'));
        return;
      }
      if (tier >= 2 && !birthCertificateDoc) {
        reportInvalidField(document.getElementById('requestBirthCertificate'));
        return;
      }
      if (tier >= 2 && !collateralDoc) {
        reportInvalidField(document.getElementById('requestCollateralDoc'));
        return;
      }
      if (tier >= 3 && !guarantorIdDoc) {
        reportInvalidField(document.getElementById('requestGuarantorId'));
        return;
      }
      const result = await apiRequest('/api/customer/loan-requests', {
        method: 'POST',
        body: JSON.stringify({
          full_name: document.getElementById('requestFullName').value.trim(),
          amount: document.getElementById('requestAmount').value,
          currency: form.currency.value,
          term_months: form.term_months.value,
          reason: form.reason.value.trim(),
          notes: '',
          phone_number: document.getElementById('requestPhone').value,
          borrow_date: borrowDate,
          repayment_date: repaymentDate,
          id_card_number: '',
          id_card_doc: idCardDoc,
          borrower_photo_doc: borrowerPhotoDoc,
          birth_certificate_doc: birthCertificateDoc,
          collateral_type: document.getElementById('requestCollateralType').value.trim(),
          collateral_doc: collateralDoc,
          guarantor_name: document.getElementById('requestGuarantorName').value.trim(),
          guarantor_phone: document.getElementById('requestGuarantorPhone').value.trim(),
          guarantor_id_card_number: document.getElementById('requestGuarantorIdNumber').value.trim(),
          guarantor_id_card_doc: guarantorIdDoc,
          assigned_co_id: document.getElementById('requestCo').value || null,
          customer_province: document.getElementById('requestProvince').value,
          customer_district: document.getElementById('requestDistrict').value.trim(),
          disbursement_method: disbursementMethod,
          borrower_bank_account: '',
          borrower_bank_qr: borrowerBankQr,
          meeting_location: document.getElementById('meetingLocation').value.trim(),
          google_maps_link: disbursementMethod === 'in_person' ? googleMapsLink : '',
          meeting_note: document.getElementById('meetingNote').value.trim()
        })
      });
      loanRequests.unshift(result.data);
      borrowingEligibility = {
        ...borrowingEligibility,
        hasPendingRequest: true,
        canBorrow: false,
        reasonCode: 'pending_request',
        reason: 'You already have a pending loan request waiting for approval.'
      };
      form.reset();
      clearLoanIdCardPreview();
      clearBorrowerPhotoPreview();
      clearBorrowerBankQrPreview();
      updateGoogleMapsPreview();
      const requestFullName = document.getElementById('requestFullName');
      requestFullName.value = profile.full_name || profile.name || '';
      updateLoanTierNotice();
      updateDisbursementFields();
      validateRequestDates();
      renderCreditOfficers();
      renderRequestTable();
      renderBorrowingEligibility();
      toast(text('requestSuccess'), 'success');
    } catch (error) {
      console.error('LOAN SUBMIT ERROR:', error);
      const eligibilityError = error?.data?.code
        ? { reasonCode: error.data.code, maxCreditLimit: borrowingEligibility?.maxCreditLimit, reason: error?.message }
        : null;
      const backendMessage = lang() === 'km'
        ? error?.data?.message_km || error?.data?.message
        : error?.data?.message;
      requestError.textContent = backendMessage || getBorrowingReason(eligibilityError) || error?.message || text('error');
      requestError.hidden = false;
      toast(requestError.textContent, 'error');
    } finally {
      button.disabled = Boolean(borrowingEligibility && !borrowingEligibility.canBorrow);
      button.textContent = text('submitRequest');
      button.removeAttribute('aria-busy');
    }
  };

  const loanRequestForm = document.getElementById('loanRequestForm');
  const clearLoanRequestFieldError = event => {
    const input = event.target;
    if (!input.matches('input, select, textarea')
      || !input.classList.contains('is-invalid')
      || !input.checkValidity()) return;

    const requestError = document.getElementById('loanRequestError');
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-errormessage');
    const fieldLabel = Array.from(loanRequestForm.querySelectorAll('label[for]'))
      .find(item => item.htmlFor === input.id);
    if (fieldLabel) fieldLabel.classList.remove('is-invalid');
    const inlineError = Array.from(loanRequestForm.querySelectorAll('[data-field-error]'))
      .find(item => item.dataset.fieldError === input.id);
    if (inlineError) {
      inlineError.hidden = true;
      inlineError.textContent = '';
      if (input.type !== 'file' && input.id !== 'requestDisbursementMethod') {
        const descriptions = (input.getAttribute('aria-describedby') || '')
          .split(/\s+/).filter(id => id && id !== inlineError.id);
        if (descriptions.length) input.setAttribute('aria-describedby', descriptions.join(' '));
        else input.removeAttribute('aria-describedby');
      }
    }
    if (input.id === 'requestDisbursementMethod') {
      input.closest('.loan-method-group')?.classList.remove('is-invalid');
      input.closest('.loan-method-group')?.querySelectorAll('.loan-method-card')
        .forEach(card => card.classList.remove('is-invalid'));
    }
    if (input.type === 'file') {
      input.closest('.doc-upload-item')?.querySelector('.doc-upload-card')?.classList.remove('is-invalid');
    }
    if (!loanRequestForm.querySelector('.is-invalid')) {
      requestError.hidden = true;
      requestError.textContent = '';
    }
  };
  loanRequestForm.addEventListener('input', clearLoanRequestFieldError);
  loanRequestForm.addEventListener('change', clearLoanRequestFieldError);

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
  '#customer-profile': 'profile',
  '#repayment-schedule': 'schedule',
  '#payoff-calculator': 'calculator',
  '#payment-receipts': 'receipts',
  '#apply-loan': 'apply'
}[window.location.hash.split('&')[0]] || 'overview';
switchCustomerTab(initialTab);
loadPortal();
window.addEventListener('focus', refreshCustomerPayments);
window.addEventListener('focus', loadCustomerNotifications);
window.setInterval(refreshCustomerPayments, 30000);
window.setInterval(() => {
  if (!document.hidden) loadCustomerNotifications();
}, 30000);

