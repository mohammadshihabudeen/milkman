import type { Language } from '../types';

type TranslationKey =
  | 'appName'
  | 'login'
  | 'logout'
  | 'username'
  | 'password'
  | 'loginButton'
  | 'loginError'
  | 'invalidCredentials'
  | 'home'
  | 'customers'
  | 'entry'
  | 'payments'
  | 'reports'
  | 'settings'
  | 'borrowedMilk'
  | 'todayDate'
  | 'totalCustomers'
  | 'todayMilk'
  | 'todayCollection'
  | 'pendingAmount'
  | 'litres'
  | 'amount'
  | 'rate'
  | 'morning'
  | 'evening'
  | 'total'
  | 'save'
  | 'cancel'
  | 'edit'
  | 'delete'
  | 'add'
  | 'search'
  | 'searchPlaceholder'
  | 'noCustomers'
  | 'addCustomer'
  | 'customerName'
  | 'houseNumber'
  | 'phone'
  | 'milkRate'
  | 'morningQty'
  | 'eveningQty'
  | 'openingBalance'
  | 'active'
  | 'inactive'
  | 'customerDetails'
  | 'totalDue'
  | 'lastPayment'
  | 'paymentHistory'
  | 'milkHistory'
  | 'noEntries'
  | 'noPayments'
  | 'dailyEntry'
  | 'morningLitres'
  | 'eveningLitres'
  | 'selectDate'
  | 'autoFillDefaults'
  | 'entryFor'
  | 'alreadyEntered'
  | 'collectPayment'
  | 'paymentAmount'
  | 'paymentType'
  | 'paymentNotes'
  | 'paymentTypeDaily'
  | 'paymentTypeWeekly'
  | 'paymentTypeMonthly'
  | 'paymentTypePartial'
  | 'paymentTypeAdvance'
  | 'ownerName'
  | 'borrowedDate'
  | 'borrowedLitres'
  | 'borrowedRate'
  | 'borrowedNotes'
  | 'totalBorrowed'
  | 'borrowedHistory'
  | 'addBorrowedMilk'
  | 'noBorrowedMilk'
  | 'todayReport'
  | 'monthReport'
  | 'ledger'
  | 'totalMilk'
  | 'totalIncome'
  | 'selectCustomer'
  | 'milkSupplied'
  | 'paymentsReceived'
  | 'balance'
  | 'language'
  | 'tamil'
  | 'english'
  | 'defaultSellingRate'
  | 'defaultBuyingRate'
  | 'sellingRateHint'
  | 'buyingRateHint'
  | 'saveSettings'
  | 'settingsSaved'
  | 'required'
  | 'invalidPhone'
  | 'invalidAmount'
  | 'confirmDelete'
  | 'deleteConfirmMsg'
  | 'yes'
  | 'no'
  | 'loading'
  | 'error'
  | 'retry'
  | 'noData'
  | 'perLitre'
  | 'version'
  | 'allCustomers'
  | 'activeOnly'
  | 'inactiveOnly'
  | 'balance_label'
  | 'showMore';

type Translations = Record<TranslationKey, string>;

const ta: Translations = {
  appName: 'பால்கணக்கு',
  login: 'உள்நுழைவு',
  logout: 'வெளியேறு',
  username: 'பயனர் பெயர்',
  password: 'கடவுச்சொல்',
  loginButton: 'உள்நுழை',
  loginError: 'உள்நுழைவு பிழை',
  invalidCredentials: 'தவறான பயனர் பெயர் அல்லது கடவுச்சொல்',
  home: 'முகப்பு',
  customers: 'வாடிக்கையாளர்கள்',
  entry: 'பதிவு',
  payments: 'பணம்',
  reports: 'அறிக்கை',
  settings: 'அமைப்புகள்',
  borrowedMilk: 'கொள்முதல் பால்',
  todayDate: 'இன்றைய தேதி',
  totalCustomers: 'மொத்த வாடிக்கையாளர்கள்',
  todayMilk: 'இன்றைய பால்',
  todayCollection: 'இன்றைய வசூல்',
  pendingAmount: 'நிலுவை தொகை',
  litres: 'லிட்டர்',
  amount: 'தொகை',
  rate: 'விலை',
  morning: 'காலை',
  evening: 'மாலை',
  total: 'மொத்தம்',
  save: 'சேமி',
  cancel: 'ரத்து',
  edit: 'திருத்து',
  delete: 'நீக்கு',
  add: 'சேர்',
  search: 'தேடு',
  searchPlaceholder: 'பெயர் அல்லது வீட்டு எண் தேடு',
  noCustomers: 'வாடிக்கையாளர்கள் இல்லை',
  addCustomer: 'வாடிக்கையாளர் சேர்',
  customerName: 'வாடிக்கையாளர் பெயர்',
  houseNumber: 'வீட்டு எண்',
  phone: 'தொலைபேசி',
  milkRate: 'பால் விலை (₹/லி)',
  morningQty: 'காலை அளவு (லி)',
  eveningQty: 'மாலை அளவு (லி)',
  openingBalance: 'தொடக்க நிலுவை (₹)',
  active: 'செயலில்',
  inactive: 'செயலில் இல்லை',
  customerDetails: 'வாடிக்கையாளர் விவரம்',
  totalDue: 'மொத்த நிலுவை',
  lastPayment: 'கடைசி பணம்',
  paymentHistory: 'பணம் வரலாறு',
  milkHistory: 'பால் வரலாறு',
  noEntries: 'பதிவுகள் இல்லை',
  noPayments: 'பணம் வரலாறு இல்லை',
  dailyEntry: 'தினசரி பதிவு',
  morningLitres: 'காலை லிட்டர்',
  eveningLitres: 'மாலை லிட்டர்',
  selectDate: 'தேதி தேர்வு',
  autoFillDefaults: 'தானாக நிரப்பு',
  entryFor: 'பதிவு — ',
  alreadyEntered: 'பதிவு செய்யப்பட்டது',
  collectPayment: 'பணம் வசூல்',
  paymentAmount: 'தொகை (₹)',
  paymentType: 'பணம் வகை',
  paymentNotes: 'குறிப்புகள்',
  paymentTypeDaily: 'தினசரி',
  paymentTypeWeekly: 'வாராந்திர',
  paymentTypeMonthly: 'மாதாந்திர',
  paymentTypePartial: 'பகுதி',
  paymentTypeAdvance: 'முன்பணம்',
  ownerName: 'உரிமையாளர் பெயர்',
  borrowedDate: 'கொள்முதல் தேதி',
  borrowedLitres: 'கொள்முதல் லிட்டர்',
  borrowedRate: 'விலை (₹/லி)',
  borrowedNotes: 'குறிப்புகள்',
  totalBorrowed: 'மொத்த கொள்முதல்',
  borrowedHistory: 'கொள்முதல் வரலாறு',
  addBorrowedMilk: 'கொள்முதல் பால் சேர்',
  noBorrowedMilk: 'கொள்முதல் பால் இல்லை',
  todayReport: 'இன்றைய அறிக்கை',
  monthReport: 'மாத அறிக்கை',
  ledger: 'கணக்கு',
  totalMilk: 'மொத்த பால்',
  totalIncome: 'மொத்த வருமானம்',
  selectCustomer: 'வாடிக்கையாளர் தேர்வு',
  milkSupplied: 'வழங்கிய பால்',
  paymentsReceived: 'பெற்ற பணம்',
  balance: 'நிலுவை',
  language: 'மொழி',
  tamil: 'தமிழ்',
  english: 'ஆங்கிலம்',
  defaultSellingRate: 'விற்பனை விலை (₹/லி)',
  defaultBuyingRate: 'கொள்முதல் விலை (₹/லி)',
  sellingRateHint: 'வாடிக்கையாளர் சேர்க்கும்போது பயன்படும்',
  buyingRateHint: 'கொள்முதல் பால் சேர்க்கும்போது பயன்படும்',
  saveSettings: 'அமைப்புகள் சேமி',
  settingsSaved: 'அமைப்புகள் சேமிக்கப்பட்டன',
  required: 'தேவையான புலம்',
  invalidPhone: 'தவறான தொலைபேசி எண்',
  invalidAmount: 'தவறான தொகை',
  confirmDelete: 'நீக்க உறுதிப்படுத்து',
  deleteConfirmMsg: 'நீக்க விரும்புகிறீர்களா?',
  yes: 'ஆம்',
  no: 'இல்லை',
  loading: 'ஏற்றுகிறது...',
  error: 'பிழை',
  retry: 'மீண்டும் முயற்சி',
  noData: 'தரவு இல்லை',
  perLitre: '₹/லி',
  version: 'பதிப்பு',
  allCustomers: 'அனைவரும்',
  activeOnly: 'செயலில் உள்ளவர்கள்',
  inactiveOnly: 'செயலில் இல்லாதவர்கள்',
  balance_label: 'நிலுவை',
  showMore: 'மேலும் காட்டு',
};

const en: Translations = {
  appName: 'Milkman',
  login: 'Login',
  logout: 'Logout',
  username: 'Username',
  password: 'Password',
  loginButton: 'Login',
  loginError: 'Login Error',
  invalidCredentials: 'Invalid username or password',
  home: 'Home',
  customers: 'Customers',
  entry: 'Entry',
  payments: 'Payments',
  reports: 'Reports',
  settings: 'Settings',
  borrowedMilk: 'Borrowed Milk',
  todayDate: "Today's Date",
  totalCustomers: 'Total Customers',
  todayMilk: "Today's Milk",
  todayCollection: "Today's Collection",
  pendingAmount: 'Pending Amount',
  litres: 'Litres',
  amount: 'Amount',
  rate: 'Rate',
  morning: 'Morning',
  evening: 'Evening',
  total: 'Total',
  save: 'Save',
  cancel: 'Cancel',
  edit: 'Edit',
  delete: 'Delete',
  add: 'Add',
  search: 'Search',
  searchPlaceholder: 'Search by name or house number',
  noCustomers: 'No customers found',
  addCustomer: 'Add Customer',
  customerName: 'Customer Name',
  houseNumber: 'House Number',
  phone: 'Phone',
  milkRate: 'Milk Rate (₹/L)',
  morningQty: 'Morning Qty (L)',
  eveningQty: 'Evening Qty (L)',
  openingBalance: 'Opening Balance (₹)',
  active: 'Active',
  inactive: 'Inactive',
  customerDetails: 'Customer Details',
  totalDue: 'Total Due',
  lastPayment: 'Last Payment',
  paymentHistory: 'Payment History',
  milkHistory: 'Milk History',
  noEntries: 'No entries found',
  noPayments: 'No payment history',
  dailyEntry: 'Daily Entry',
  morningLitres: 'Morning Litres',
  eveningLitres: 'Evening Litres',
  selectDate: 'Select Date',
  autoFillDefaults: 'Auto Fill Defaults',
  entryFor: 'Entry — ',
  alreadyEntered: 'Already Entered',
  collectPayment: 'Collect Payment',
  paymentAmount: 'Amount (₹)',
  paymentType: 'Payment Type',
  paymentNotes: 'Notes',
  paymentTypeDaily: 'Daily',
  paymentTypeWeekly: 'Weekly',
  paymentTypeMonthly: 'Monthly',
  paymentTypePartial: 'Partial',
  paymentTypeAdvance: 'Advance',
  ownerName: 'Owner Name',
  borrowedDate: 'Date',
  borrowedLitres: 'Litres',
  borrowedRate: 'Rate (₹/L)',
  borrowedNotes: 'Notes',
  totalBorrowed: 'Total Borrowed',
  borrowedHistory: 'Borrow History',
  addBorrowedMilk: 'Add Borrowed Milk',
  noBorrowedMilk: 'No borrowed milk records',
  todayReport: "Today's Report",
  monthReport: 'Monthly Report',
  ledger: 'Ledger',
  totalMilk: 'Total Milk',
  totalIncome: 'Total Income',
  selectCustomer: 'Select Customer',
  milkSupplied: 'Milk Supplied',
  paymentsReceived: 'Payments Received',
  balance: 'Balance',
  language: 'Language',
  tamil: 'Tamil',
  english: 'English',
  defaultSellingRate: 'Selling Price (₹/L)',
  defaultBuyingRate: 'Buying Price (₹/L)',
  sellingRateHint: 'Used when adding customers',
  buyingRateHint: 'Used when adding borrowed milk',
  saveSettings: 'Save Settings',
  settingsSaved: 'Settings saved',
  required: 'This field is required',
  invalidPhone: 'Invalid phone number',
  invalidAmount: 'Invalid amount',
  confirmDelete: 'Confirm Delete',
  deleteConfirmMsg: 'Are you sure you want to delete?',
  yes: 'Yes',
  no: 'No',
  loading: 'Loading...',
  error: 'Error',
  retry: 'Retry',
  noData: 'No data',
  perLitre: '₹/L',
  version: 'Version',
  allCustomers: 'All',
  activeOnly: 'Active',
  inactiveOnly: 'Inactive',
  balance_label: 'Balance',
  showMore: 'Show More',
};

export const translations: Record<Language, Translations> = { ta, en };
export type { TranslationKey };
