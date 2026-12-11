import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Edit3,
  KeyRound,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Layout } from '../../components/Layout';
import { useApp } from '../../context/AppContext';
import type {
  Member,
  MembershipType,
  MemberSource,
  PaymentMethod,
  PaymentStatus,
} from '../../types';
import { normalizeArabic } from '../../utils/arabic';

export const AdminMembersPage: React.FC = () => {
  const { members, upsertMember, deleteMember, resetMemberPin, showToast } = useApp();

  const [query, setQuery] = useState('');
  const [onlyNeedsReview, setOnlyNeedsReview] = useState(false);
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<Member | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [jobTitle, setJobTitle] = useState('يُستكمل من إدارة الجمعية');
  const [membershipType, setMembershipType] = useState<MembershipType>('عامل');
  const [source, setSource] = useState<MemberSource>('منتدب للمجلس');
  const [rawNid, setRawNid] = useState('');
  const [updateNidFlag, setUpdateNidFlag] = useState(false);
  const [birthDate, setBirthDate] = useState('يُستكمل من إدارة الجمعية');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('يُستكمل من إدارة الجمعية');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('خصم من الراتب');

  // Reset PIN modal
  const [pinTarget, setPinTarget] = useState<Member | null>(null);
  const [newPin, setNewPin] = useState('');

  const filtered = useMemo(() => {
    const q = normalizeArabic(query);
    return members.filter((m) => {
      if (onlyNeedsReview && !m.needsReview) return false;
      if (!q) return true;
      return (
        normalizeArabic(m.name).includes(q) ||
        normalizeArabic(m.jobTitle).includes(q) ||
        m.nidLast4.includes(query.trim())
      );
    });
  }, [members, query, onlyNeedsReview]);

  const PAGE_SIZE = 20;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openAdd = () => {
    setEditing(null);
    setIsAdding(true);
    setName('');
    setJobTitle('يُستكمل من إدارة الجمعية');
    setMembershipType('عامل');
    setSource('منتدب للمجلس');
    setRawNid('');
    setUpdateNidFlag(true);
    setBirthDate('يُستكمل من إدارة الجمعية');
    setPaymentStatus('يُستكمل من إدارة الجمعية');
    setPaymentMethod('خصم من الراتب');
  };

  const openEdit = (m: Member) => {
    setEditing(m);
    setIsAdding(false);
    setName(m.name);
    setJobTitle(m.jobTitle);
    setMembershipType(m.membershipType);
    setSource(m.source);
    setRawNid('');
    setUpdateNidFlag(false);
    setBirthDate(m.birthDate);
    setPaymentStatus(m.paymentStatus);
    setPaymentMethod(m.paymentMethod);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('يرجى إدخال اسم العضو', 'error');
      return;
    }

    const basePayload = {
      id: editing?.id,
      name: name.trim(),
      jobTitle: jobTitle.trim() || 'يُستكمل من إدارة الجمعية',
      membershipType,
      source,
      nidMasked: editing?.nidMasked || 'يُستكمل من إدارة الجمعية',
      nidLast4: editing?.nidLast4 || '',
      nidHash: editing?.nidHash || '',
      pinHash: editing?.pinHash || '',
      birthDate: birthDate.trim() || 'يُستكمل من إدارة الجمعية',
      joinDate: editing?.joinDate || 'يُستكمل من إدارة الجمعية',
      paymentStatus,
      paymentMethod,
      dueDayOfMonth: paymentMethod === 'دفع يدوي' ? 5 : 25,
      needsReview: editing?.needsReview ?? false,
      reviewReason: editing?.reviewReason,
    };

    upsertMember(basePayload, updateNidFlag ? rawNid : undefined);
    setEditing(null);
    setIsAdding(false);
  };

  // Export CSV WITHOUT full National ID column (Security Rule)
  const handleExportCsv = () => {
    const header = [
      'الاسم',
      'الوظيفة',
      'نوع_العضوية',
      'المصدر',
      'الرقم_القومي_محجوب',
      'تاريخ_الميلاد',
      'حالة_السداد',
      'طريقة_الدفع',
      'حالة_المراجعة',
    ];
    const rows = filtered.map((m) => [
      m.name,
      m.jobTitle,
      m.membershipType,
      m.source,
      m.nidMasked,
      m.birthDate,
      m.paymentStatus,
      m.paymentMethod,
      m.needsReview ? 'يحتاج مراجعة' : 'مكتمل',
    ]);
    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
        .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `members_safe_export_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير كشف الأعضاء بدون الرقم القومي الكامل ✅', 'success');
  };

  const specialSlot = members.find((m) => m.isSpecialTransferSlot || m.membershipType === 'اشتراك فقط');

  return (
    <Layout title="إدارة الأعضاء">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading font-extrabold text-[22px] md:text-[28px]">
              إدارة بيانات الأعضاء ({members.length})
            </h1>
            <p className="text-sm text-[#4B5C78] dark:text-white/75">
              إضافة، تعديل، حذف، مراجعة الأرقام القومية الناقصة، وإعادة تعيين كلمات السر
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={openAdd} className="btn-gold">
              <Plus className="w-5 h-5" />
              <span>إضافة عضو جديد</span>
            </button>
            <button onClick={handleExportCsv} className="btn-outline">
              <Download className="w-5 h-5" />
              <span>تصدير CSV آمن</span>
            </button>
          </div>
        </div>

        {/* Special Transfer Slot Quick Card */}
        {specialSlot && (
          <div className="bg-[#CCFBF1] text-[#0F766E] rounded-2xl p-4 border border-[#0F766E]/30 flex flex-wrap items-center justify-between gap-3">
            <div>
              <strong className="block text-base">
                خانة العضو المنقول المستمر «اشتراك فقط»: {specialSlot.name}
              </strong>
              <span className="text-xs font-bold">
                يمكنك استكمال اسمه ورقمه القومي وبياناته مباشرة من زر التعديل.
              </span>
            </div>
            <button
              onClick={() => openEdit(specialSlot)}
              className="min-h-[48px] px-4 rounded-xl bg-[#0F766E] text-white font-bold text-sm"
            >
              تعديل خانة اشتراك فقط
            </button>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white dark:bg-[#0D2240] rounded-2xl p-4 border border-[#0D2240]/10 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[240px] flex items-center bg-[#F6F8FC] dark:bg-[#071326] rounded-xl px-3 min-h-[52px] border border-[#0D2240]/15">
            <Search className="w-5 h-5 text-[#C99A2E] ml-2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="ابحث بالاسم أو الوظيفة أو آخر 4 أرقام..."
              className="w-full bg-transparent outline-none text-base"
            />
          </div>
          <button
            onClick={() => {
              setOnlyNeedsReview((v) => !v);
              setPage(1);
            }}
            className={`min-h-[52px] px-4 rounded-xl font-bold text-sm flex items-center gap-2 border-2 ${
              onlyNeedsReview
                ? 'bg-[#FEE2E2] text-[#DC2626] border-[#DC2626]'
                : 'bg-[#F6F8FC] dark:bg-[#071326] border-transparent'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            <span>يحتاج مراجعة فقط ({members.filter((m) => m.needsReview).length})</span>
          </button>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-[#0D2240] rounded-2xl border border-[#0D2240]/10 overflow-x-auto shadow-sm">
          <table className="w-full text-right border-collapse">
            <thead className="bg-[#071326] text-white text-sm">
              <tr>
                <th className="p-3.5">الاسم</th>
                <th className="p-3.5">الوظيفة</th>
                <th className="p-3.5">العضوية</th>
                <th className="p-3.5">الرقم القومي</th>
                <th className="p-3.5">حالة السداد</th>
                <th className="p-3.5">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0D2240]/10 text-sm">
              {pageItems.map((m) => (
                <tr key={m.id} className="hover:bg-[#F6F8FC] dark:hover:bg-[#153462]/40">
                  <td className="p-3.5 font-bold">
                    <div>{m.name}</div>
                    {m.needsReview && (
                      <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded bg-[#FEE2E2] text-[#DC2626] text-xs font-bold">
                        <AlertTriangle className="w-3 h-3" />
                        يحتاج مراجعة: {m.reviewReason}
                      </span>
                    )}
                  </td>
                  <td className="p-3.5">{m.jobTitle}</td>
                  <td className="p-3.5 font-bold">{m.membershipType}</td>
                  <td className="p-3.5 font-mono dir-ltr text-right">{m.nidMasked}</td>
                  <td className="p-3.5 font-bold">{m.paymentStatus}</td>
                  <td className="p-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => openEdit(m)}
                        className="px-3 py-2 rounded-lg bg-[#0D2240] text-white text-xs font-bold flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#D4AF37]" />
                        تعديل
                      </button>
                      <button
                        onClick={() => {
                          setPinTarget(m);
                          setNewPin('');
                        }}
                        className="px-3 py-2 rounded-lg bg-[#FEF3C7] text-[#9C7216] text-xs font-bold flex items-center gap-1"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        كلمة سر
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`هل أنت متأكد من حذف ${m.name}؟`)) {
                            deleteMember(m.id);
                          }
                        }}
                        className="px-3 py-2 rounded-lg bg-[#FEE2E2] text-[#DC2626] text-xs font-bold flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between bg-white dark:bg-[#0D2240] p-4 rounded-2xl border border-[#0D2240]/10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="btn-outline"
            >
              السابق
            </button>
            <span className="font-bold">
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
      </div>

      {/* Add / Edit Modal */}
      {(isAdding || editing) && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white dark:bg-[#0D2240] rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto border-2 border-[#D4AF37] shadow-2xl"
          >
            <div className="bg-[#071326] text-white px-5 py-4 flex items-center justify-between sticky top-0">
              <h2 className="font-heading font-bold text-lg text-[#D4AF37]">
                {editing ? 'تعديل بيانات العضو' : 'إضافة عضو جديد'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setIsAdding(false);
                }}
                className="p-2 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block font-bold text-sm mb-1">الاسم الكامل</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-sm mb-1">الوظيفة</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-sm mb-1">نوع العضوية</label>
                  <select
                    value={membershipType}
                    onChange={(e) => setMembershipType(e.target.value as MembershipType)}
                    className="w-full min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                  >
                    <option value="عامل">عامل</option>
                    <option value="منتسب">منتسب</option>
                    <option value="اشتراك فقط">اشتراك فقط</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-sm mb-1">المصدر</label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value as MemberSource)}
                    className="w-full min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                  >
                    <option value="منتدب للمجلس">منتدب للمجلس</option>
                    <option value="باب رابع (متعاقد)">باب رابع (متعاقد)</option>
                    <option value="منقول مستمر باشتراك فقط">منقول مستمر باشتراك فقط</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-sm mb-1">حالة السداد</label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                    className="w-full min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                  >
                    <option value="منتظم">منتظم</option>
                    <option value="متأخر">متأخر</option>
                    <option value="يُستكمل من إدارة الجمعية">يُستكمل من إدارة الجمعية</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-sm mb-1">طريقة الدفع</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                  >
                    <option value="خصم من الراتب">خصم من الراتب</option>
                    <option value="دفع يدوي">دفع يدوي</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-sm mb-1">تاريخ الميلاد (YYYY-MM-DD)</label>
                <input
                  type="text"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] space-y-2 border border-[#0D2240]/10">
                <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={updateNidFlag}
                    onChange={(e) => setUpdateNidFlag(e.target.checked)}
                  />
                  <span>تحديث / إدخال الرقم القومي (14 رقمًا — يُحجب تلقائيًا بعد الحفظ)</span>
                </label>
                {updateNidFlag && (
                  <input
                    type="text"
                    value={rawNid}
                    onChange={(e) => setRawNid(e.target.value)}
                    placeholder="أدخل 14 رقمًا أو اتركه فارغًا لوسمه كمحتاج مراجعة"
                    className="w-full min-h-[48px] px-3 rounded-xl bg-white dark:bg-[#0D2240] border border-[#0D2240]/20 font-mono"
                  />
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-gold flex-1">
                  حفظ البيانات
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setIsAdding(false);
                  }}
                  className="btn-outline"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Reset PIN Modal */}
      {pinTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0D2240] rounded-3xl max-w-md w-full p-6 border-2 border-[#D4AF37] space-y-4">
            <h2 className="font-heading font-bold text-lg">
              إعادة تعيين كلمة سر: {pinTarget.name}
            </h2>
            <input
              type="text"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="أدخل الرمز الجديد (4 أرقام على الأقل)"
              className="w-full min-h-[52px] px-4 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 font-mono"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  resetMemberPin(pinTarget.id, newPin);
                  setPinTarget(null);
                }}
                className="btn-gold flex-1"
              >
                حفظ الرمز
              </button>
              <button onClick={() => setPinTarget(null)} className="btn-outline">
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};
