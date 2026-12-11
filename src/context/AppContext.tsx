import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BOARD_MEMBERS,
  INITIAL_FAQS,
  INITIAL_FISCAL_YEARS,
  INITIAL_FUNDS,
  INITIAL_LOANS,
  INITIAL_MEMBERS,
  INITIAL_NEWS,
  INITIAL_PLAN_ITEMS,
  INITIAL_SOCIAL_AIDS,
} from '../data/seedData';
import type {
  AppSettings,
  AuditLogEntry,
  AuthSession,
  BoardMember,
  ContactMessage,
  FaqItem,
  FiscalYearRow,
  FundBox,
  LoanRecord,
  Member,
  NewsItem,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  PlanItem,
  SocialAidRecord,
} from '../types';
import {
  cleanNationalId,
  hashIdentifier,
  isValidNationalId,
  maskNationalId,
  normalizeAdminCode,
  normalizeDigits,
} from '../utils/arabic';

const STORAGE_KEYS = {
  members: 'ncw_v1_members',
  payments: 'ncw_v1_payments',
  board: 'ncw_v1_board',
  news: 'ncw_v1_news',
  faqs: 'ncw_v1_faqs',
  messages: 'ncw_v1_messages',
  plan: 'ncw_v1_plan',
  fiscal: 'ncw_v1_fiscal',
  funds: 'ncw_v1_funds',
  loans: 'ncw_v1_loans',
  aids: 'ncw_v1_aids',
  audit: 'ncw_v1_audit',
  settings: 'ncw_v1_settings',
  session: 'ncw_v1_session',
  searchHistory: 'ncw_v1_search_history',
  adminLockout: 'ncw_v1_admin_lockout',
};

const REVOKED_ADMIN_CODES = new Set([
  normalizeAdminCode('NCW-2026'),
  normalizeAdminCode('BOARD-2026'),
  normalizeAdminCode('مجلس-2026'),
]);

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  fontScale: 'normal',
  adminCode: 'NCW-2027',
  monthlyFee: 100,
  monthlyCollectionTarget: 217050,
  totalFundBalance: 9900000,
  manualDueDay: 5,
  lastUpdatedAt: new Date().toISOString(),
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues safely
  }
}

export interface ToastState {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AdminLockoutState {
  failedAttempts: number;
  lockedUntil: number | null;
}

interface AppContextValue {
  session: AuthSession | null;
  currentMember: Member | null;
  isAdmin: boolean;
  members: Member[];
  payments: PaymentRecord[];
  boardMembers: BoardMember[];
  news: NewsItem[];
  faqs: FaqItem[];
  contactMessages: ContactMessage[];
  planItems: PlanItem[];
  fiscalYears: FiscalYearRow[];
  funds: FundBox[];
  loans: LoanRecord[];
  socialAids: SocialAidRecord[];
  auditLog: AuditLogEntry[];
  settings: AppSettings;
  searchHistory: string[];
  isOnline: boolean;
  toast: ToastState | null;
  adminLockout: AdminLockoutState;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
  loginMemberWithNid: (nidInput: string, pinInput: string) => { ok: boolean; message: string };
  loginWithGoogleAdmin: (emailInput?: string, displayNameInput?: string) => void;
  activateAdminWithCode: (codeInput: string) => { ok: boolean; message: string };
  logout: () => void;
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  // Member & Contact Actions
  submitContactMessage: (senderName: string, message: string) => void;
  markMessageRead: (id: string) => void;
  // Admin Member Actions
  upsertMember: (member: Omit<Member, 'id'> & { id?: string }, rawNid?: string) => void;
  deleteMember: (id: string) => void;
  resetMemberPin: (id: string, newPin: string) => void;
  importMembersBatch: (newMembers: Member[]) => void;
  // Admin Payment Actions
  recordPayment: (params: {
    memberIds: string[];
    month: string;
    amount: number;
    method: PaymentMethod;
  }) => PaymentRecord[];
  cancelPayment: (paymentId: string, reason: string) => void;
  updateMemberPaymentStatus: (memberId: string, status: PaymentStatus) => void;
  // Admin Content & Financial Actions
  saveBoardMembers: (list: BoardMember[]) => void;
  saveNewsItem: (item: Omit<NewsItem, 'id'> & { id?: string }) => void;
  deleteNewsItem: (id: string) => void;
  saveFaqItem: (item: Omit<FaqItem, 'id'> & { id?: string }) => void;
  deleteFaqItem: (id: string) => void;
  savePlanItem: (item: Omit<PlanItem, 'id'> & { id?: string }) => void;
  deletePlanItem: (id: string) => void;
  saveFiscalYear: (row: Omit<FiscalYearRow, 'id'> & { id?: string }) => void;
  saveFunds: (funds: FundBox[]) => void;
  saveLoan: (loan: Omit<LoanRecord, 'id'> & { id?: string }) => void;
  saveSocialAid: (aid: Omit<SocialAidRecord, 'id'> & { id?: string }) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  changeAdminCode: (oldCode: string, newCode: string) => { ok: boolean; message: string };
  exportBackupJson: () => string;
  restoreBackupJson: (jsonText: string) => { ok: boolean; message: string };
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [members, setMembers] = useState<Member[]>(() => readStorage(STORAGE_KEYS.members, INITIAL_MEMBERS));
  const [payments, setPayments] = useState<PaymentRecord[]>(() => readStorage(STORAGE_KEYS.payments, []));
  const [boardMembers, setBoardMembers] = useState<BoardMember[]>(() =>
    readStorage(STORAGE_KEYS.board, INITIAL_BOARD_MEMBERS)
  );
  const [news, setNews] = useState<NewsItem[]>(() => readStorage(STORAGE_KEYS.news, INITIAL_NEWS));
  const [faqs, setFaqs] = useState<FaqItem[]>(() => readStorage(STORAGE_KEYS.faqs, INITIAL_FAQS));
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() =>
    readStorage(STORAGE_KEYS.messages, [])
  );
  const [planItems, setPlanItems] = useState<PlanItem[]>(() =>
    readStorage(STORAGE_KEYS.plan, INITIAL_PLAN_ITEMS)
  );
  const [fiscalYears, setFiscalYears] = useState<FiscalYearRow[]>(() =>
    readStorage(STORAGE_KEYS.fiscal, INITIAL_FISCAL_YEARS)
  );
  const [funds, setFunds] = useState<FundBox[]>(() => readStorage(STORAGE_KEYS.funds, INITIAL_FUNDS));
  const [loans, setLoans] = useState<LoanRecord[]>(() => readStorage(STORAGE_KEYS.loans, INITIAL_LOANS));
  const [socialAids, setSocialAids] = useState<SocialAidRecord[]>(() =>
    readStorage(STORAGE_KEYS.aids, INITIAL_SOCIAL_AIDS)
  );
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(() => readStorage(STORAGE_KEYS.audit, []));
  const [settings, setSettings] = useState<AppSettings>(() =>
    readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [session, setSession] = useState<AuthSession | null>(() =>
    readStorage(STORAGE_KEYS.session, null)
  );
  const [searchHistory, setSearchHistory] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.searchHistory, [])
  );
  const [adminLockout, setAdminLockout] = useState<AdminLockoutState>(() =>
    readStorage(STORAGE_KEYS.adminLockout, { failedAttempts: 0, lockedUntil: null })
  );
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [toast, setToast] = useState<ToastState | null>(null);

  // Persist changes
  useEffect(() => writeStorage(STORAGE_KEYS.members, members), [members]);
  useEffect(() => writeStorage(STORAGE_KEYS.payments, payments), [payments]);
  useEffect(() => writeStorage(STORAGE_KEYS.board, boardMembers), [boardMembers]);
  useEffect(() => writeStorage(STORAGE_KEYS.news, news), [news]);
  useEffect(() => writeStorage(STORAGE_KEYS.faqs, faqs), [faqs]);
  useEffect(() => writeStorage(STORAGE_KEYS.messages, contactMessages), [contactMessages]);
  useEffect(() => writeStorage(STORAGE_KEYS.plan, planItems), [planItems]);
  useEffect(() => writeStorage(STORAGE_KEYS.fiscal, fiscalYears), [fiscalYears]);
  useEffect(() => writeStorage(STORAGE_KEYS.funds, funds), [funds]);
  useEffect(() => writeStorage(STORAGE_KEYS.loans, loans), [loans]);
  useEffect(() => writeStorage(STORAGE_KEYS.aids, socialAids), [socialAids]);
  useEffect(() => writeStorage(STORAGE_KEYS.audit, auditLog), [auditLog]);
  useEffect(() => writeStorage(STORAGE_KEYS.settings, settings), [settings]);
  useEffect(() => writeStorage(STORAGE_KEYS.session, session), [session]);
  useEffect(() => writeStorage(STORAGE_KEYS.searchHistory, searchHistory), [searchHistory]);
  useEffect(() => writeStorage(STORAGE_KEYS.adminLockout, adminLockout), [adminLockout]);

  // Apply Dark Mode and Font Scale on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', settings.darkMode);
    root.classList.remove('font-large', 'font-xlarge');
    if (settings.fontScale === 'large') root.classList.add('font-large');
    if (settings.fontScale === 'xlarge') root.classList.add('font-xlarge');
  }, [settings.darkMode, settings.fontScale]);

  // Online/offline listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setToast({ id, type, message });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 4000);
  };

  const clearToast = () => setToast(null);

  const touchLastUpdated = () => {
    setSettings((prev) => ({ ...prev, lastUpdatedAt: new Date().toISOString() }));
  };

  const appendAudit = (action: string, target: string, actorOverride?: string) => {
    const actor = actorOverride || session?.displayName || 'إدارة الجمعية';
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor,
      action,
      target,
      timestamp: new Date().toISOString(),
    };
    setAuditLog((prev) => [entry, ...prev].slice(0, 500));
    touchLastUpdated();
  };

  const isAdmin = session?.role === 'admin';

  const currentMember = useMemo(() => {
    if (!session?.memberId) return null;
    return members.find((m) => m.id === session.memberId) || null;
  }, [members, session]);

  const loginMemberWithNid = (nidInput: string, pinInput: string) => {
    const nid = cleanNationalId(nidInput);
    const pin = normalizeDigits(pinInput).replace(/\s+/g, '').trim();
    if (!isValidNationalId(nid)) {
      return { ok: false, message: 'يرجى إدخال الرقم القومي صحيحًا (14 رقمًا).' };
    }
    if (!pin || pin.length < 4) {
      return { ok: false, message: 'يرجى إدخال رمز PIN (آخر 6 أرقام من الرقم القومي).' };
    }

    const nidHash = hashIdentifier(nid);
    const matched = members.find((m) => m.nidHash && m.nidHash === nidHash);
    if (!matched) {
      return {
        ok: false,
        message: 'الرقم القومي غير مسجل أو يحتاج إلى مراجعة من إدارة الجمعية.',
      };
    }

    const pinHash = hashIdentifier(pin);
    const validPin = matched.customPinHash
      ? matched.customPinHash === pinHash
      : matched.pinHash === pinHash;

    if (!validPin) {
      return { ok: false, message: 'رمز PIN غير صحيح (الافتراضي: آخر 6 أرقام من الرقم القومي).' };
    }

    setSession({
      role: 'member',
      displayName: matched.name,
      memberId: matched.id,
      authProvider: 'nid',
      loggedInAt: new Date().toISOString(),
    });
    showToast(`مرحبًا ${matched.name} — تم بنجاح ✅`, 'success');
    return { ok: true, message: 'تم تسجيل الدخول بنجاح ✅' };
  };

  const loginWithGoogleAdmin = (emailInput?: string, displayNameInput?: string) => {
    const email = (emailInput || 'Ncwcare4all@gmail.com').trim();
    const displayName = (displayNameInput || 'مدير الجمعية (Google)').trim();
    setSession({
      role: 'admin',
      displayName,
      authProvider: 'google',
      email,
      loggedInAt: new Date().toISOString(),
    });
    appendAudit('تسجيل دخول مدير بحساب Google', email, displayName);
    showToast('تم تسجيل الدخول بحساب Google كمدير للجمعية ✅', 'success');
  };

  const activateAdminWithCode = (codeInput: string) => {
    const now = Date.now();
    if (adminLockout.lockedUntil && now < adminLockout.lockedUntil) {
      return { ok: false, message: 'تم قفل التفعيل مؤقتًا لمدة 5 دقائق بعد 3 محاولات خاطئة.' };
    }

    const normalized = normalizeAdminCode(codeInput);
    if (!normalized) {
      return { ok: false, message: 'يرجى إدخال كود الإدارة.' };
    }

    if (REVOKED_ADMIN_CODES.has(normalized)) {
      const nextAttempts = adminLockout.failedAttempts + 1;
      const lockedUntil = nextAttempts >= 3 ? now + 5 * 60 * 1000 : null;
      setAdminLockout({ failedAttempts: lockedUntil ? 0 : nextAttempts, lockedUntil });
      return { ok: false, message: 'هذا الكود ملغي' };
    }

    const expected = normalizeAdminCode(settings.adminCode || 'NCW-2027');
    if (normalized !== expected) {
      const nextAttempts = adminLockout.failedAttempts + 1;
      const lockedUntil = nextAttempts >= 3 ? now + 5 * 60 * 1000 : null;
      setAdminLockout({ failedAttempts: lockedUntil ? 0 : nextAttempts, lockedUntil });
      if (lockedUntil) {
        return {
          ok: false,
          message: 'تم إدخال كود خاطئ 3 مرات متتالية. تم قفل الشاشة لمدة 5 دقائق.',
        };
      }
      return {
        ok: false,
        message: `كود الإدارة غير صحيح (المحاولة ${nextAttempts} من 3).`,
      };
    }

    setAdminLockout({ failedAttempts: 0, lockedUntil: null });
    setSession((prev) => ({
      role: 'admin',
      displayName: prev?.displayName || 'مسؤول إدارة الجمعية',
      memberId: prev?.memberId,
      authProvider: prev?.authProvider || 'nid',
      email: prev?.email,
      loggedInAt: new Date().toISOString(),
    }));
    appendAudit('تفعيل صلاحية الإدارة بالكود', 'بوابة الإدارة');
    showToast('تم تفعيل صلاحية الإدارة بنجاح ✅', 'success');
    return { ok: true, message: 'تم بنجاح ✅' };
  };

  const logout = () => {
    setSession(null);
    showToast('تم تسجيل الخروج بنجاح ✅', 'info');
  };

  const addSearchHistory = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchHistory((prev) => {
      const filtered = prev.filter((item) => item !== trimmed);
      return [trimmed, ...filtered].slice(0, 10);
    });
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    showToast('تم مسح سجل البحث ✅', 'success');
  };

  const submitContactMessage = (senderName: string, message: string) => {
    const entry: ContactMessage = {
      id: `msg-${Date.now()}`,
      senderName: senderName.trim() || 'عضو بالجمعية',
      message: message.trim(),
      createdAt: new Date().toISOString(),
      memberId: session?.memberId,
      read: false,
    };
    setContactMessages((prev) => [entry, ...prev]);
    showToast('تم إرسال رسالتك إلى إدارة الجمعية بنجاح ✅', 'success');
  };

  const markMessageRead = (id: string) => {
    setContactMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
  };

  const upsertMember = (memberData: Omit<Member, 'id'> & { id?: string }, rawNid?: string) => {
    let nidMasked = memberData.nidMasked;
    let nidLast4 = memberData.nidLast4;
    let nidHash = memberData.nidHash;
    let pinHash = memberData.pinHash;
    let needsReview = memberData.needsReview;
    let reviewReason = memberData.reviewReason;

    if (rawNid !== undefined) {
      const cleaned = cleanNationalId(rawNid);
      if (!cleaned) {
        nidMasked = 'يُستكمل من إدارة الجمعية';
        nidLast4 = '';
        nidHash = '';
        pinHash = '';
        needsReview = true;
        reviewReason = 'الرقم القومي غير مسجل';
      } else if (!isValidNationalId(cleaned)) {
        nidMasked = 'يُستكمل من إدارة الجمعية';
        nidLast4 = '';
        nidHash = '';
        pinHash = '';
        needsReview = true;
        reviewReason = 'الرقم القومي غير مكتمل أو غير صحيح (يحتاج مراجعة)';
      } else {
        nidLast4 = cleaned.slice(-4);
        nidMasked = maskNationalId(nidLast4);
        nidHash = hashIdentifier(cleaned);
        pinHash = hashIdentifier(cleaned.slice(-6));
        needsReview = false;
        reviewReason = undefined;
      }
    }

    if (memberData.id) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === memberData.id
            ? {
                ...m,
                ...memberData,
                nidMasked,
                nidLast4,
                nidHash,
                pinHash,
                needsReview,
                reviewReason,
                isSpecialTransferSlot:
                  memberData.membershipType === 'اشتراك فقط' ? m.isSpecialTransferSlot : false,
              }
            : m
        )
      );
      appendAudit('تعديل بيانات عضو', memberData.name);
      showToast('تم تعديل بيانات العضو بنجاح ✅', 'success');
    } else {
      const newMember: Member = {
        ...memberData,
        id: `m-${Date.now()}`,
        nidMasked,
        nidLast4,
        nidHash,
        pinHash,
        needsReview,
        reviewReason,
      };
      setMembers((prev) => [newMember, ...prev]);
      appendAudit('إضافة عضو جديد', memberData.name);
      showToast('تمت إضافة العضو بنجاح ✅', 'success');
    }
  };

  const deleteMember = (id: string) => {
    const target = members.find((m) => m.id === id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
    appendAudit('حذف عضو', target?.name || id);
    showToast('تم حذف العضو بنجاح ✅', 'success');
  };

  const resetMemberPin = (id: string, newPin: string) => {
    const cleaned = normalizeDigits(newPin).replace(/\s+/g, '').trim();
    if (cleaned.length < 4) {
      showToast('كلمة السر الجديدة يجب أن تكون 4 أرقام/أحرف على الأقل', 'error');
      return;
    }
    const target = members.find((m) => m.id === id);
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, customPinHash: hashIdentifier(cleaned) } : m))
    );
    appendAudit('إعادة تعيين كلمة سر عضو', target?.name || id);
    showToast('تمت إعادة تعيين كلمة السر بنجاح ✅', 'success');
  };

  const importMembersBatch = (newMembers: Member[]) => {
    setMembers((prev) => {
      const byHash = new Map(prev.filter((m) => m.nidHash).map((m) => [m.nidHash, m]));
      const merged = [...prev];
      for (const nm of newMembers) {
        if (nm.nidHash && byHash.has(nm.nidHash)) {
          const existing = byHash.get(nm.nidHash)!;
          const idx = merged.findIndex((m) => m.id === existing.id);
          if (idx !== -1) merged[idx] = { ...existing, ...nm, id: existing.id };
        } else {
          merged.push(nm);
        }
      }
      return merged;
    });
    appendAudit('استيراد دفعة أعضاء', `${newMembers.length} عضو`);
    showToast(`تم استيراد ${newMembers.length} عضو بنجاح ✅`, 'success');
  };

  const recordPayment = ({
    memberIds,
    month,
    amount,
    method,
  }: {
    memberIds: string[];
    month: string;
    amount: number;
    method: PaymentMethod;
  }) => {
    const nowIso = new Date().toISOString();
    const created: PaymentRecord[] = [];
    memberIds.forEach((id, idx) => {
      const member = members.find((m) => m.id === id);
      if (!member) return;
      created.push({
        id: `pay-${Date.now()}-${idx}`,
        receiptNumber: `NCW-${new Date().getFullYear()}-${String(payments.length + idx + 101)}`,
        memberId: member.id,
        memberName: member.name,
        amount,
        month,
        method,
        paidAt: nowIso,
        recordedBy: session?.displayName || 'إدارة الجمعية',
      });
    });

    if (created.length === 0) {
      showToast('حدث خطأ، حاول مرة أخرى', 'error');
      return [];
    }

    setPayments((prev) => [...created, ...prev]);
    const idSet = new Set(memberIds);
    setMembers((prev) =>
      prev.map((m) =>
        idSet.has(m.id)
          ? { ...m, paymentStatus: 'منتظم', paymentMethod: method, lastPaidMonth: month }
          : m
      )
    );
    appendAudit(
      memberIds.length > 1 ? 'تسجيل سداد جماعي' : 'تسجيل سداد فردي',
      `${memberIds.length} عضو — شهر ${month} (${amount} ج.م)`
    );
    showToast('تم تسجيل السداد بنجاح ✅', 'success');
    return created;
  };

  const cancelPayment = (paymentId: string, reason: string) => {
    if (!reason.trim()) {
      showToast('يرجى كتابة سبب الإلغاء', 'error');
      return;
    }
    const target = payments.find((p) => p.id === paymentId);
    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              cancelled: true,
              cancelReason: reason.trim(),
              cancelledAt: new Date().toISOString(),
              cancelledBy: session?.displayName || 'إدارة الجمعية',
            }
          : p
      )
    );
    appendAudit('إلغاء سداد مسجل بالخطأ', `${target?.memberName || paymentId} (${reason.trim()})`);
    showToast('تم إلغاء السداد وتسجيل السبب بنجاح ✅', 'success');
  };

  const updateMemberPaymentStatus = (memberId: string, status: PaymentStatus) => {
    const target = members.find((m) => m.id === memberId);
    setMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, paymentStatus: status } : m)));
    appendAudit('تحديث حالة السداد', `${target?.name || memberId} ← ${status}`);
    showToast('تم تحديث حالة السداد بنجاح ✅', 'success');
  };

  const saveBoardMembers = (list: BoardMember[]) => {
    const stamped = list.map((b) => ({ ...b, updatedAt: new Date().toISOString() }));
    setBoardMembers(stamped);
    appendAudit('تحديث تشكيل مجلس الإدارة', `${list.length} أعضاء`);
    showToast('تم حفظ بيانات مجلس الإدارة بنجاح ✅', 'success');
  };

  const saveNewsItem = (item: Omit<NewsItem, 'id'> & { id?: string }) => {
    if (item.id) {
      setNews((prev) => prev.map((n) => (n.id === item.id ? { ...n, ...item } : n)));
      appendAudit('تعديل خبر/إعلان', item.title);
    } else {
      setNews((prev) => [{ ...item, id: `news-${Date.now()}` }, ...prev]);
      appendAudit('إضافة خبر/إعلان', item.title);
    }
    showToast('تم حفظ الخبر بنجاح ✅', 'success');
  };

  const deleteNewsItem = (id: string) => {
    const target = news.find((n) => n.id === id);
    setNews((prev) => prev.filter((n) => n.id !== id));
    appendAudit('حذف خبر/إعلان', target?.title || id);
    showToast('تم الحذف بنجاح ✅', 'success');
  };

  const saveFaqItem = (item: Omit<FaqItem, 'id'> & { id?: string }) => {
    if (item.id) {
      setFaqs((prev) => prev.map((f) => (f.id === item.id ? { ...f, ...item } : f)));
      appendAudit('تعديل سؤال شائع', item.question);
    } else {
      setFaqs((prev) => [...prev, { ...item, id: `faq-${Date.now()}` }]);
      appendAudit('إضافة سؤال شائع', item.question);
    }
    showToast('تم حفظ السؤال بنجاح ✅', 'success');
  };

  const deleteFaqItem = (id: string) => {
    setFaqs((prev) => prev.filter((f) => f.id !== id));
    appendAudit('حذف سؤال شائع', id);
    showToast('تم الحذف بنجاح ✅', 'success');
  };

  const savePlanItem = (item: Omit<PlanItem, 'id'> & { id?: string }) => {
    if (item.id) {
      setPlanItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, ...item } : p)));
      appendAudit('تحديث بند خطة', item.title);
    } else {
      setPlanItems((prev) => [...prev, { ...item, id: `plan-${Date.now()}` }]);
      appendAudit('إضافة بند خطة', item.title);
    }
    showToast('تم حفظ بند الخطة بنجاح ✅', 'success');
  };

  const deletePlanItem = (id: string) => {
    setPlanItems((prev) => prev.filter((p) => p.id !== id));
    appendAudit('حذف بند خطة', id);
    showToast('تم الحذف بنجاح ✅', 'success');
  };

  const saveFiscalYear = (row: Omit<FiscalYearRow, 'id'> & { id?: string }) => {
    if (row.id) {
      setFiscalYears((prev) => prev.map((f) => (f.id === row.id ? { ...f, ...row } : f)));
      appendAudit('تحديث سنة مالية', row.year);
    } else {
      setFiscalYears((prev) => [{ ...row, id: `fy-${Date.now()}` }, ...prev]);
      appendAudit('إضافة سنة مالية', row.year);
    }
    showToast('تم حفظ بيانات السنة المالية بنجاح ✅', 'success');
  };

  const saveFunds = (updated: FundBox[]) => {
    setFunds(updated);
    const total = updated.reduce((acc, f) => acc + f.balance, 0);
    setSettings((prev) => ({ ...prev, totalFundBalance: total, lastUpdatedAt: new Date().toISOString() }));
    appendAudit('تحديث أرصدة الصناديق الأربعة', `${total.toLocaleString('ar-EG')} جنيه`);
    showToast('تم تحديث الصناديق بنجاح ✅', 'success');
  };

  const saveLoan = (loan: Omit<LoanRecord, 'id'> & { id?: string }) => {
    if (loan.id) {
      setLoans((prev) => prev.map((l) => (l.id === loan.id ? { ...l, ...loan } : l)));
    } else {
      setLoans((prev) => [{ ...loan, id: `loan-${Date.now()}` }, ...prev]);
    }
    appendAudit('تسجيل/تحديث قرض حسن', loan.memberName);
    showToast('تم حفظ القرض الحسن بنجاح ✅', 'success');
  };

  const saveSocialAid = (aid: Omit<SocialAidRecord, 'id'> & { id?: string }) => {
    if (aid.id) {
      setSocialAids((prev) => prev.map((a) => (a.id === aid.id ? { ...a, ...aid } : a)));
    } else {
      setSocialAids((prev) => [{ ...aid, id: `aid-${Date.now()}` }, ...prev]);
    }
    appendAudit('تسجيل إعانة/توزيع موسمي', `${aid.type} — ${aid.beneficiaryName}`);
    showToast('تم حفظ السجل بنجاح ✅', 'success');
  };

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial, lastUpdatedAt: new Date().toISOString() }));
    showToast('تم حفظ الإعدادات بنجاح ✅', 'success');
  };

  const changeAdminCode = (oldCode: string, newCode: string) => {
    const normOld = normalizeAdminCode(oldCode);
    const normNew = normalizeAdminCode(newCode);
    if (normOld !== normalizeAdminCode(settings.adminCode)) {
      return { ok: false, message: 'كود الإدارة القديم غير صحيح.' };
    }
    if (!normNew || normNew.length < 6) {
      return { ok: false, message: 'الكود الجديد يجب أن لا يقل عن 6 أحرف/أرقام.' };
    }
    if (REVOKED_ADMIN_CODES.has(normNew)) {
      return { ok: false, message: 'هذا الكود ملغي ولا يمكن استخدامه.' };
    }
    setSettings((prev) => ({ ...prev, adminCode: normNew, lastUpdatedAt: new Date().toISOString() }));
    appendAudit('تغيير كود الإدارة', 'تحديث أمني');
    showToast('تم تغيير كود الإدارة بنجاح ✅', 'success');
    return { ok: true, message: 'تم تغيير كود الإدارة بنجاح ✅' };
  };

  const exportBackupJson = () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      association: 'جمعية رعاية العاملين بالمجلس القومي للمرأة (5042 لسنة 2002)',
      // Note: members store only masked NID & hashes (never plaintext full NIDs)
      members,
      payments,
      boardMembers,
      news,
      faqs,
      contactMessages,
      planItems,
      fiscalYears,
      funds,
      loans,
      socialAids,
      auditLog,
      settings,
    };
    appendAudit('تصدير نسخة احتياطية JSON', `${members.length} عضو`);
    return JSON.stringify(payload, null, 2);
  };

  const restoreBackupJson = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || !Array.isArray(parsed.members)) {
        return { ok: false, message: 'ملف النسخة الاحتياطية غير صالح.' };
      }
      setMembers(parsed.members);
      if (Array.isArray(parsed.payments)) setPayments(parsed.payments);
      if (Array.isArray(parsed.boardMembers)) setBoardMembers(parsed.boardMembers);
      if (Array.isArray(parsed.news)) setNews(parsed.news);
      if (Array.isArray(parsed.faqs)) setFaqs(parsed.faqs);
      if (Array.isArray(parsed.contactMessages)) setContactMessages(parsed.contactMessages);
      if (Array.isArray(parsed.planItems)) setPlanItems(parsed.planItems);
      if (Array.isArray(parsed.fiscalYears)) setFiscalYears(parsed.fiscalYears);
      if (Array.isArray(parsed.funds)) setFunds(parsed.funds);
      if (Array.isArray(parsed.loans)) setLoans(parsed.loans);
      if (Array.isArray(parsed.socialAids)) setSocialAids(parsed.socialAids);
      if (Array.isArray(parsed.auditLog)) setAuditLog(parsed.auditLog);
      if (parsed.settings) setSettings(parsed.settings);
      appendAudit('استعادة نسخة احتياطية JSON', `${parsed.members.length} عضو`);
      showToast('تمت استعادة النسخة الاحتياطية بنجاح ✅', 'success');
      return { ok: true, message: 'تمت استعادة البيانات بنجاح ✅' };
    } catch {
      return { ok: false, message: 'حدث خطأ أثناء قراءة ملف JSON.' };
    }
  };

  return (
    <AppContext.Provider
      value={{
        session,
        currentMember,
        isAdmin,
        members,
        payments,
        boardMembers,
        news,
        faqs,
        contactMessages,
        planItems,
        fiscalYears,
        funds,
        loans,
        socialAids,
        auditLog,
        settings,
        searchHistory,
        isOnline,
        toast,
        adminLockout,
        showToast,
        clearToast,
        loginMemberWithNid,
        loginWithGoogleAdmin,
        activateAdminWithCode,
        logout,
        addSearchHistory,
        clearSearchHistory,
        submitContactMessage,
        markMessageRead,
        upsertMember,
        deleteMember,
        resetMemberPin,
        importMembersBatch,
        recordPayment,
        cancelPayment,
        updateMemberPaymentStatus,
        saveBoardMembers,
        saveNewsItem,
        deleteNewsItem,
        saveFaqItem,
        deleteFaqItem,
        savePlanItem,
        deletePlanItem,
        saveFiscalYear,
        saveFunds,
        saveLoan,
        saveSocialAid,
        updateSettings,
        changeAdminCode,
        exportBackupJson,
        restoreBackupJson,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
