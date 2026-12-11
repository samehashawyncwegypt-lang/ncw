export type MembershipType = 'عامل' | 'منتسب' | 'اشتراك فقط';
export type PaymentStatus = 'منتظم' | 'متأخر' | 'يُستكمل من إدارة الجمعية';
export type PaymentMethod = 'خصم من الراتب' | 'دفع يدوي' | 'يُستكمل من إدارة الجمعية';
export type MemberSource = 'منتدب للمجلس' | 'باب رابع (متعاقد)' | 'منقول مستمر باشتراك فقط';

export interface Member {
  id: string;
  name: string;
  jobTitle: string;
  membershipType: MembershipType;
  source: MemberSource;
  nidMasked: string;
  nidLast4: string;
  nidHash: string;
  pinHash: string;
  customPinHash?: string;
  birthDate: string;
  joinDate: string;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  dueDayOfMonth: number;
  lastPaidMonth?: string;
  needsReview: boolean;
  reviewReason?: string;
  notes?: string;
  isSpecialTransferSlot?: boolean;
}

export interface PaymentRecord {
  id: string;
  receiptNumber: string;
  memberId: string;
  memberName: string;
  amount: number;
  month: string;
  method: PaymentMethod;
  paidAt: string;
  recordedBy: string;
  cancelled?: boolean;
  cancelReason?: string;
  cancelledAt?: string;
  cancelledBy?: string;
}

export interface BoardMember {
  id: string;
  name: string;
  role: string;
  department: string;
  electionDate: string;
  updatedAt?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  body: string;
  category: 'إعلان' | 'خبر' | 'تنبيه' | 'نشاط';
  date: string;
  pinned?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ContactMessage {
  id: string;
  senderName: string;
  message: string;
  createdAt: string;
  memberId?: string;
  read?: boolean;
}

export interface PlanItem {
  id: string;
  title: string;
  goal: string;
  owner: string;
  startDate: string;
  endDate: string;
  status: 'لم يبدأ' | 'جار' | 'مكتمل';
  progress: number;
  notes: string;
}

export interface FiscalYearRow {
  id: string;
  year: string;
  totalSubscriptions: string;
  totalExpenses: string;
  surplusOrDeficit: string;
  endingFundBalance: string;
  notes: string;
}

export interface FundBox {
  id: 'subscriptions' | 'solidarity' | 'emergency' | 'fellowship';
  name: string;
  balance: number;
  monthlyInflow: number;
  description: string;
}

export interface LoanRecord {
  id: string;
  memberName: string;
  amount: number;
  monthlyInstallment: number;
  paidInstallments: number;
  totalInstallments: number;
  status: 'ساري' | 'مسدد';
  date: string;
}

export interface SocialAidRecord {
  id: string;
  type: 'زواج' | 'إنجاب' | 'وفاة' | 'علاج' | 'إعانة اجتماعية' | 'توزيع موسمي';
  beneficiaryName: string;
  amount: number;
  date: string;
  notes: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface AppSettings {
  darkMode: boolean;
  fontScale: 'normal' | 'large' | 'xlarge';
  adminCode: string;
  monthlyFee: number;
  monthlyCollectionTarget: number;
  totalFundBalance: number;
  manualDueDay: number;
  lastUpdatedAt: string;
}

export type AuthRole = 'member' | 'admin';

export interface AuthSession {
  role: AuthRole;
  displayName: string;
  memberId?: string;
  authProvider: 'nid' | 'google';
  email?: string;
  loggedInAt: string;
}

export interface DataSeedReport {
  sheet1Count: number;
  sheet2Count: number;
  specialSlotCount: number;
  totalCount: number;
  duplicatesRemoved: number;
  removedAshrafCount: number;
  needsReviewCount: number;
  note: string;
}
