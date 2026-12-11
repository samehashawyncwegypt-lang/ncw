import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  CreditCard,
  Eye,
  History,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Member, MembershipType, PaymentMethod, PaymentStatus } from '../types';
import {
  AgeBracket,
  calculateAge,
  cleanNationalId,
  findArabicHighlightRange,
  getAgeBracket,
  hashIdentifier,
  normalizeArabic,
} from '../utils/arabic';

type SearchMode = 'all' | 'name' | 'job' | 'nid';
type SortField = 'name' | 'job' | 'payment' | 'age';

interface MemberSearchSectionProps {
  onSelectMember?: (member: Member) => void;
  onQuickPay?: (member: Member) => void;
  onAddNewMember?: () => void;
}

const PAGE_SIZE = 20;

const HighlightedText: React.FC<{ text: string; query: string; active: boolean }> = ({
  text,
  query,
  active,
}) => {
  if (!active || !query.trim()) return <>{text}</>;
  const range = findArabicHighlightRange(text, query);
  if (!range) return <>{text}</>;
  return (
    <>
      {text.slice(0, range.start)}
      <mark className="bg-[#FEF3C7] text-[#9C7216] px-1 rounded font-extrabold">
        {text.slice(range.start, range.end)}
      </mark>
      {text.slice(range.end)}
    </>
  );
};

export const MemberSearchSection: React.FC<MemberSearchSectionProps> = ({
  onSelectMember,
  onQuickPay,
  onAddNewMember,
}) => {
  const {
    members,
    isAdmin,
    currentMember,
    settings,
    searchHistory,
    addSearchHistory,
    clearSearchHistory,
    showToast,
  } = useApp();

  const [rawQuery, setRawQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('all');
  const [showHistory, setShowHistory] = useState(false);

  // Filters
  const [typeFilter, setTypeFilter] = useState<'الكل' | MembershipType>('الكل');
  const [paymentFilter, setPaymentFilter] = useState<'الكل' | PaymentStatus>('الكل');
  const [methodFilter, setMethodFilter] = useState<'الكل' | PaymentMethod>('الكل');
  const [sourceFilter, setSourceFilter] = useState<
    'الكل' | 'منتدب للمجلس' | 'باب رابع (متعاقد)'
  >('الكل');
  const [ageFilter, setAgeFilter] = useState<AgeBracket>('الكل');
  const [selectedJobDropdown, setSelectedJobDropdown] = useState('الكل');
  const [sortBy, setSortBy] = useState<SortField>('name');
  const [page, setPage] = useState(1);

  // 300ms debounce
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(rawQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [rawQuery]);

  // Regular member sees ONLY their own record (privacy enforcement)
  const visibleBaseMembers = useMemo(() => {
    if (isAdmin) return members;
    if (currentMember) return [currentMember];
    return [];
  }, [isAdmin, members, currentMember]);

  // Alphabetical list of all jobs with counts + top 6 frequent jobs
  const jobStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of visibleBaseMembers) {
      const j = m.jobTitle || 'يُستكمل من إدارة الجمعية';
      map.set(j, (map.get(j) || 0) + 1);
    }
    const allSorted = Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], 'ar'));
    const topFrequent = Array.from(map.entries())
      .filter(([j]) => j !== 'يُستكمل من إدارة الجمعية')
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    return { allSorted, topFrequent };
  }, [visibleBaseMembers]);

  // Filter + rank results
  const filteredResults = useMemo(() => {
    const q = debouncedQuery.trim();
    const normQ = normalizeArabic(q);
    const cleanedDigits = cleanNationalId(q);
    const isDigitQuery = /^\d+$/.test(cleanedDigits) && cleanedDigits.length > 0;
    const full14Hash = cleanedDigits.length === 14 ? hashIdentifier(cleanedDigits) : '';
    const pin6Hash = cleanedDigits.length === 6 ? hashIdentifier(cleanedDigits) : '';

    const scored: Array<{ member: Member; score: number }> = [];

    for (const m of visibleBaseMembers) {
      // Dropdown / attribute filters
      if (typeFilter !== 'الكل' && m.membershipType !== typeFilter) continue;
      if (paymentFilter !== 'الكل' && m.paymentStatus !== paymentFilter) continue;
      if (methodFilter !== 'الكل' && m.paymentMethod !== methodFilter) continue;
      if (sourceFilter !== 'الكل' && m.source !== sourceFilter) continue;
      if (selectedJobDropdown !== 'الكل' && m.jobTitle !== selectedJobDropdown) continue;

      const age = calculateAge(m.birthDate);
      if (ageFilter !== 'الكل' && getAgeBracket(age) !== ageFilter) continue;

      // Query matching
      if (!q) {
        scored.push({ member: m, score: 100 });
        continue;
      }

      let bestScore = -1;

      const matchName = () => {
        const normName = normalizeArabic(m.name);
        if (normName === normQ) return 0; // exact match first
        if (normName.startsWith(normQ)) return 1; // startsWith second
        if (normName.includes(normQ)) return 2; // contains third
        return -1;
      };

      const matchJob = () => {
        const normJob = normalizeArabic(m.jobTitle);
        const normSource = normalizeArabic(m.source);
        if (normJob === normQ) return 3;
        if (normJob.startsWith(normQ)) return 4;
        if (normJob.includes(normQ) || normSource.includes(normQ)) return 5;
        return -1;
      };

      const matchNid = () => {
        if (!isDigitQuery) return -1;
        if (full14Hash && m.nidHash && m.nidHash === full14Hash) return 0; // exact 14-digit match first
        if (pin6Hash && m.pinHash && m.pinHash === pin6Hash) return 1; // last 6 digits exact
        if (m.nidLast4 && m.nidLast4 === cleanedDigits) return 1; // last 4 digits exact
        if (m.nidLast4 && m.nidLast4.includes(cleanedDigits)) return 2;
        return -1;
      };

      if (mode === 'name') {
        bestScore = matchName();
      } else if (mode === 'job') {
        bestScore = matchJob();
      } else if (mode === 'nid') {
        bestScore = matchNid();
      } else {
        const sNid = matchNid();
        const sName = matchName();
        const sJob = matchJob();
        const candidates = [sNid, sName, sJob].filter((s) => s >= 0);
        if (candidates.length > 0) bestScore = Math.min(...candidates);
      }

      if (bestScore >= 0) {
        scored.push({ member: m, score: bestScore });
      }
    }

    // Sort: score first when searching, then selected sort field
    scored.sort((a, b) => {
      if (q && a.score !== b.score) return a.score - b.score;
      if (sortBy === 'name') return a.member.name.localeCompare(b.member.name, 'ar');
      if (sortBy === 'job') return a.member.jobTitle.localeCompare(b.member.jobTitle, 'ar');
      if (sortBy === 'payment')
        return a.member.paymentStatus.localeCompare(b.member.paymentStatus, 'ar');
      const ageA = calculateAge(a.member.birthDate) ?? -1;
      const ageB = calculateAge(b.member.birthDate) ?? -1;
      return ageB - ageA;
    });

    return scored.map((s) => s.member);
  }, [
    visibleBaseMembers,
    debouncedQuery,
    mode,
    typeFilter,
    paymentFilter,
    methodFilter,
    sourceFilter,
    ageFilter,
    selectedJobDropdown,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredResults.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const commitHistory = (q: string) => {
    if (q.trim()) addSearchHistory(q.trim());
    setShowHistory(false);
  };

  const handleCopyReminder = async (m: Member) => {
    const dueText = `اليوم ${m.dueDayOfMonth || settings.manualDueDay} من الشهر`;
    const msg = `السيد/ة ${m.name} المحترم/ة، تحية طيبة من جمعية رعاية العاملين بالمجلس القومي للمرأة. نذكّركم بسداد الاشتراك الشهري وقدره ${settings.monthlyFee} جنيه، وميعاد السداد: ${dueText}.`;
    try {
      await navigator.clipboard.writeText(msg);
      showToast('تم نسخ رسالة التذكير (بدون الرقم القومي) ✅', 'success');
    } catch {
      showToast('تعذر النسخ التلقائي — تأكد من صلاحية الحافظة', 'error');
    }
  };

  const membershipChip = (type: MembershipType) => {
    if (type === 'عامل') return 'bg-[#DCFCE7] text-[#15803D]';
    if (type === 'منتسب') return 'bg-[#FEF3C7] text-[#D97706]';
    return 'bg-[#CCFBF1] text-[#0F766E]';
  };

  const paymentChip = (status: PaymentStatus) => {
    if (status === 'منتظم') return 'bg-[#DCFCE7] text-[#15803D]';
    if (status === 'متأخر') return 'bg-[#FEE2E2] text-[#DC2626]';
    return 'bg-[#FEF3C7] text-[#9C7216]';
  };

  return (
    <section className="space-y-4">
      {/* Search Bar & Mode Selector */}
      <div className="bg-white dark:bg-[#0D2240] rounded-2xl p-4 md:p-5 border border-[#0D2240]/10 dark:border-[#D4AF37]/30 shadow-sm space-y-4">
        <div className="relative">
          <div className="flex items-center bg-[#F6F8FC] dark:bg-[#071326] border-2 border-[#0D2240]/20 dark:border-[#D4AF37]/40 focus-within:border-[#C99A2E] rounded-2xl px-4 min-h-[56px]">
            <Search className="w-6 h-6 text-[#9C7216] dark:text-[#D4AF37] shrink-0 ml-3" />
            <input
              type="text"
              value={rawQuery}
              onFocus={() => {
                if (!rawQuery.trim() && searchHistory.length > 0) setShowHistory(true);
              }}
              onChange={(e) => {
                setRawQuery(e.target.value);
                if (!e.target.value.trim() && searchHistory.length > 0) setShowHistory(true);
                else setShowHistory(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitHistory(rawQuery);
              }}
              placeholder="ابحث بالاسم أو الوظيفة أو الرقم القومي..."
              className="w-full bg-transparent py-3 text-[18px] font-medium outline-none placeholder:text-[#4B5C78]/70 dark:placeholder:text-white/50"
            />
            {rawQuery && (
              <button
                onClick={() => {
                  setRawQuery('');
                  setDebouncedQuery('');
                }}
                aria-label="مسح البحث"
                className="p-2 rounded-xl hover:bg-black/5"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Search History Dropdown */}
          {showHistory && !rawQuery.trim() && searchHistory.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 z-30 bg-white dark:bg-[#0D2240] rounded-2xl border border-[#D4AF37]/50 shadow-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#4B5C78] dark:text-[#F6F8FC]/70 px-2">
                <span className="flex items-center gap-1.5">
                  <History className="w-4 h-4 text-[#D4AF37]" />
                  آخر عمليات البحث
                </span>
                <button
                  onClick={() => {
                    clearSearchHistory();
                    setShowHistory(false);
                  }}
                  className="text-[#DC2626] hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  مسح سجل البحث
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {searchHistory.map((h) => (
                  <button
                    key={h}
                    onClick={() => {
                      setRawQuery(h);
                      setDebouncedQuery(h);
                      setShowHistory(false);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] hover:bg-[#FEF3C7] text-sm font-bold border border-[#0D2240]/10"
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 4 Search Mode Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              { id: 'all', label: 'الكل' },
              { id: 'name', label: 'بالاسم' },
              { id: 'job', label: 'بالوظيفة' },
              { id: 'nid', label: 'بالرقم القومي' },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              onClick={() => setMode(btn.id)}
              className={`min-h-[56px] rounded-xl font-bold text-base transition-all border-2 ${
                mode === btn.id
                  ? 'bg-[#0D2240] text-[#D4AF37] border-[#D4AF37] shadow-sm'
                  : 'bg-[#F6F8FC] dark:bg-[#071326] text-[#0B1B33] dark:text-[#F6F8FC] border-transparent hover:border-[#C99A2E]/50'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Job Dropdown & Quick Job Chips (when in Job or All mode) */}
        {(mode === 'job' || mode === 'all') && isAdmin && (
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-sm font-bold text-[#4B5C78] dark:text-[#F6F8FC]/80">
                اختر الوظيفة:
              </label>
              <select
                value={selectedJobDropdown}
                onChange={(e) => {
                  setSelectedJobDropdown(e.target.value);
                  setPage(1);
                }}
                className="min-h-[48px] px-3 py-2 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 text-sm font-bold"
              >
                <option value="الكل">كل الوظائف ({visibleBaseMembers.length})</option>
                {jobStats.allSorted.map(([job, count]) => (
                  <option key={job} value={job}>
                    {job} ({count})
                  </option>
                ))}
              </select>
            </div>
            {jobStats.topFrequent.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {jobStats.topFrequent.map(([job, count]) => (
                  <button
                    key={job}
                    onClick={() => {
                      setSelectedJobDropdown((prev) => (prev === job ? 'الكل' : job));
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                      selectedJobDropdown === job
                        ? 'bg-[#D4AF37] text-[#071326] border-[#9C7216]'
                        : 'bg-[#F6F8FC] dark:bg-[#071326] border-[#0D2240]/15 hover:border-[#D4AF37]'
                    }`}
                  >
                    {job} ({count})
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Combined Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 pt-2 border-t border-[#0D2240]/10">
          <select
            aria-label="فلتر نوع العضوية"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as 'الكل' | MembershipType);
              setPage(1);
            }}
            className="min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/15 text-sm font-bold"
          >
            <option value="الكل">نوع العضوية: الكل</option>
            <option value="عامل">عامل</option>
            <option value="منتسب">منتسب</option>
            <option value="اشتراك فقط">اشتراك فقط</option>
          </select>

          <select
            aria-label="فلتر حالة السداد"
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value as 'الكل' | PaymentStatus);
              setPage(1);
            }}
            className="min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/15 text-sm font-bold"
          >
            <option value="الكل">حالة السداد: الكل</option>
            <option value="منتظم">منتظم</option>
            <option value="متأخر">متأخر</option>
            <option value="يُستكمل من إدارة الجمعية">يُستكمل من الإدارة</option>
          </select>

          <select
            aria-label="فلتر طريقة الدفع"
            value={methodFilter}
            onChange={(e) => {
              setMethodFilter(e.target.value as 'الكل' | PaymentMethod);
              setPage(1);
            }}
            className="min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/15 text-sm font-bold"
          >
            <option value="الكل">طريقة الدفع: الكل</option>
            <option value="خصم من الراتب">خصم من الراتب</option>
            <option value="دفع يدوي">دفع يدوي</option>
          </select>

          <select
            aria-label="فلتر المصدر"
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(
                e.target.value as 'الكل' | 'منتدب للمجلس' | 'باب رابع (متعاقد)'
              );
              setPage(1);
            }}
            className="min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/15 text-sm font-bold"
          >
            <option value="الكل">المصدر: الكل</option>
            <option value="منتدب للمجلس">منتدب</option>
            <option value="باب رابع (متعاقد)">باب رابع</option>
          </select>

          <select
            aria-label="فلتر الفئة العمرية"
            value={ageFilter}
            onChange={(e) => {
              setAgeFilter(e.target.value as AgeBracket);
              setPage(1);
            }}
            className="min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/15 text-sm font-bold"
          >
            <option value="الكل">العمر: الكل</option>
            <option value="أقل من 30">أقل من 30</option>
            <option value="30-40">30-40</option>
            <option value="40-50">40-50</option>
            <option value="50-60">50-60</option>
            <option value="60 فأكثر">60 فأكثر</option>
          </select>

          <select
            aria-label="ترتيب النتائج"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortField)}
            className="min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/15 text-sm font-bold"
          >
            <option value="name">ترتيب: الاسم</option>
            <option value="job">ترتيب: الوظيفة</option>
            <option value="payment">ترتيب: حالة السداد</option>
            <option value="age">ترتيب: العمر</option>
          </select>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="font-bold text-base">
          إجمالي الأعضاء: <span className="text-[#0D2240] dark:text-[#D4AF37]">{visibleBaseMembers.length}</span>{' '}
          — النتائج المعروضة: <span className="text-[#15803D] dark:text-[#4ADE80]">{filteredResults.length}</span>
        </p>
        {!isAdmin && (
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FEF3C7] text-[#9C7216]">
            يعرض العضو سجله الشخصي فقط حفاظًا على الخصوصية
          </span>
        )}
      </div>

      {/* Results List or Empty State */}
      {pageItems.length === 0 ? (
        <div className="bg-white dark:bg-[#0D2240] rounded-2xl p-8 text-center border border-[#0D2240]/10 space-y-4">
          <p className="text-xl font-bold">
            لا توجد نتائج مطابقة لـ «{rawQuery || 'الفلاتر المحددة'}»
          </p>
          <p className="text-[#4B5C78] dark:text-[#F6F8FC]/75">
            جرّب الاسم الأول فقط، أو امسح الفلاتر لعرض جميع الأعضاء.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => {
                setRawQuery('');
                setDebouncedQuery('');
                setTypeFilter('الكل');
                setPaymentFilter('الكل');
                setMethodFilter('الكل');
                setSourceFilter('الكل');
                setAgeFilter('الكل');
                setSelectedJobDropdown('الكل');
              }}
              className="btn-outline"
            >
              إعادة ضبط البحث
            </button>
            {isAdmin && onAddNewMember && (
              <button onClick={onAddNewMember} className="btn-gold">
                <Plus className="w-5 h-5" />
                <span>إضافة عضو جديد</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pageItems.map((m) => (
            <div
              key={m.id}
              className="bg-white dark:bg-[#0D2240] rounded-2xl p-5 border border-[#0D2240]/10 dark:border-[#D4AF37]/30 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading font-extrabold text-lg leading-snug">
                    <HighlightedText
                      text={m.name}
                      query={debouncedQuery}
                      active={mode === 'all' || mode === 'name'}
                    />
                  </h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold shrink-0 ${membershipChip(
                      m.membershipType
                    )}`}
                  >
                    {m.membershipType}
                  </span>
                </div>

                <p className="text-sm font-medium text-[#4B5C78] dark:text-[#F6F8FC]/80">
                  الوظيفة: <strong className="text-[#0B1B33] dark:text-white">{m.jobTitle}</strong>
                </p>

                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-mono bg-[#F6F8FC] dark:bg-[#071326] px-2.5 py-1 rounded-lg border border-[#0D2240]/10 dir-ltr">
                    {m.nidMasked}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold ${paymentChip(
                      m.paymentStatus
                    )}`}
                  >
                    {m.paymentStatus}
                  </span>
                  {isAdmin && m.needsReview && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#FEE2E2] text-[#DC2626]">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      يحتاج مراجعة
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-[#0D2240]/10">
                <button
                  onClick={() => {
                    commitHistory(rawQuery);
                    onSelectMember?.(m);
                  }}
                  className="min-h-[56px] px-3 rounded-xl bg-[#0D2240] text-white font-bold text-sm hover:bg-[#153462] flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-4 h-4 text-[#D4AF37]" />
                  <span>عرض الملف</span>
                </button>
                <button
                  onClick={() => onQuickPay?.(m)}
                  disabled={!isAdmin}
                  className="min-h-[56px] px-3 rounded-xl bg-[#D4AF37] text-[#071326] font-bold text-sm hover:bg-[#C99A2E] disabled:opacity-40 flex items-center justify-center gap-1.5"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>تسجيل سداد</span>
                </button>
                <button
                  onClick={() => handleCopyReminder(m)}
                  className="min-h-[56px] px-3 rounded-xl border-2 border-[#0D2240]/20 dark:border-[#D4AF37]/40 font-bold text-sm hover:bg-[#FEF3C7]/40 flex items-center justify-center gap-1.5"
                >
                  <Copy className="w-4 h-4" />
                  <span>نسخ رسالة تذكير</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredResults.length > PAGE_SIZE && (
        <div className="flex items-center justify-between bg-white dark:bg-[#0D2240] p-4 rounded-2xl border border-[#0D2240]/10">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
            className="btn-outline"
          >
            السابق
          </button>
          <span className="font-bold text-base">
            صفحة {safePage} من {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
            className="btn-outline"
          >
            التالي
          </button>
        </div>
      )}
    </section>
  );
};
