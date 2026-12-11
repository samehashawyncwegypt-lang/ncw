import React, { useMemo, useState } from 'react';
import {
  Ban,
  CheckSquare,
  CreditCard,
  Eye,
  HandCoins,
  HeartHandshake,
  Plus,
} from 'lucide-react';
import { Layout } from '../../components/Layout';
import { ReceiptModal } from '../../components/ReceiptModal';
import { useApp } from '../../context/AppContext';
import type { PaymentMethod, PaymentRecord, SocialAidRecord } from '../../types';
import { formatArabicDateTime, formatCurrencyEGP, normalizeArabic } from '../../utils/arabic';

export const AdminPaymentsPage: React.FC = () => {
  const {
    members,
    payments,
    loans,
    socialAids,
    settings,
    recordPayment,
    cancelPayment,
    saveLoan,
    saveSocialAid,
  } = useApp();

  const [tab, setTab] = useState<'payments' | 'loans' | 'aids'>('payments');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [amount, setAmount] = useState(settings.monthlyFee);
  const [method, setMethod] = useState<PaymentMethod>('دفع يدوي');
  const [viewReceipt, setViewReceipt] = useState<PaymentRecord | null>(null);
  const [cancelTarget, setCancelTarget] = useState<PaymentRecord | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  // Loans form
  const [loanMember, setLoanMember] = useState('');
  const [loanAmount, setLoanAmount] = useState(5000);
  const [loanInstallments, setLoanInstallments] = useState(12);

  // Social Aid form
  const [aidType, setAidType] = useState<SocialAidRecord['type']>('زواج');
  const [aidBeneficiary, setAidBeneficiary] = useState('');
  const [aidAmount, setAidAmount] = useState(1000);
  const [aidNotes, setAidNotes] = useState('');

  const filteredMembers = useMemo(() => {
    const q = normalizeArabic(search);
    if (!q) return members.slice(0, 30);
    return members.filter((m) => normalizeArabic(m.name).includes(q)).slice(0, 40);
  }, [members, search]);

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleRecordPayments = () => {
    if (selectedIds.length === 0) return;
    const created = recordPayment({ memberIds: selectedIds, month, amount, method });
    if (created.length === 1) setViewReceipt(created[0]);
    setSelectedIds([]);
  };

  const handleAddLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loanMember.trim() || loanAmount <= 0) return;
    saveLoan({
      memberName: loanMember.trim(),
      amount: loanAmount,
      monthlyInstallment: Math.round(loanAmount / Math.max(1, loanInstallments)),
      paidInstallments: 0,
      totalInstallments: loanInstallments,
      status: 'ساري',
      date: new Date().toISOString().slice(0, 10),
    });
    setLoanMember('');
  };

  const handleAddAid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aidBeneficiary.trim()) return;
    saveSocialAid({
      type: aidType,
      beneficiaryName: aidBeneficiary.trim(),
      amount: aidAmount,
      date: new Date().toISOString().slice(0, 10),
      notes: aidNotes.trim(),
    });
    setAidBeneficiary('');
    setAidNotes('');
  };

  return (
    <Layout title="السداد والإيصالات والقروض والإعانات">
      <div className="space-y-6">
        {/* Section Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            onClick={() => setTab('payments')}
            className={`min-h-[56px] rounded-2xl font-bold flex items-center justify-center gap-2 ${
              tab === 'payments'
                ? 'bg-[#0D2240] text-[#D4AF37]'
                : 'bg-white dark:bg-[#0D2240] border border-[#0D2240]/15'
            }`}
          >
            <CreditCard className="w-5 h-5" />
            <span>السداد والإيصالات ({payments.length})</span>
          </button>
          <button
            onClick={() => setTab('loans')}
            className={`min-h-[56px] rounded-2xl font-bold flex items-center justify-center gap-2 ${
              tab === 'loans'
                ? 'bg-[#0D2240] text-[#D4AF37]'
                : 'bg-white dark:bg-[#0D2240] border border-[#0D2240]/15'
            }`}
          >
            <HandCoins className="w-5 h-5" />
            <span>القروض الحسنة ({loans.length})</span>
          </button>
          <button
            onClick={() => setTab('aids')}
            className={`min-h-[56px] rounded-2xl font-bold flex items-center justify-center gap-2 ${
              tab === 'aids'
                ? 'bg-[#0D2240] text-[#D4AF37]'
                : 'bg-white dark:bg-[#0D2240] border border-[#0D2240]/15'
            }`}
          >
            <HeartHandshake className="w-5 h-5" />
            <span>الإعانات والتوزيعات الموسمية ({socialAids.length})</span>
          </button>
        </div>

        {tab === 'payments' && (
          <div className="space-y-6">
            {/* Record Individual or Group Payment */}
            <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
              <h2 className="font-heading font-extrabold text-xl">
                تسجيل سداد فردي أو جماعي
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث عن عضو لتحديد السداد..."
                  className="sm:col-span-2 min-h-[52px] px-4 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                />
                <input
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                />
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  min={1}
                  className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 font-bold"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                  className="min-h-[52px] px-4 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 font-bold"
                >
                  <option value="دفع يدوي">دفع يدوي</option>
                  <option value="خصم من الراتب">خصم من الراتب</option>
                </select>

                <button
                  onClick={() => setSelectedIds(filteredMembers.map((m) => m.id))}
                  className="btn-outline"
                >
                  <CheckSquare className="w-4 h-4" />
                  <span>تحديد المعروضين ({filteredMembers.length})</span>
                </button>

                {selectedIds.length > 0 && (
                  <button onClick={() => setSelectedIds([])} className="btn-outline">
                    إلغاء التحديد
                  </button>
                )}

                <button
                  onClick={handleRecordPayments}
                  disabled={selectedIds.length === 0}
                  className="btn-gold mr-auto"
                >
                  <span>تسجيل السداد للمحددين ({selectedIds.length})</span>
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2 pt-2">
                {filteredMembers.map((m) => {
                  const checked = selectedIds.includes(m.id);
                  return (
                    <label
                      key={m.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-2 cursor-pointer ${
                        checked
                          ? 'bg-[#FEF3C7] text-[#071326] border-[#D4AF37]'
                          : 'bg-[#F6F8FC] dark:bg-[#071326] border-[#0D2240]/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleId(m.id)}
                          className="w-5 h-5"
                        />
                        <div>
                          <strong className="block text-sm">{m.name}</strong>
                          <span className="text-xs opacity-75">
                            {m.membershipType} • {m.paymentStatus}
                          </span>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Payments History & Cancel Option */}
            <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
              <h2 className="font-heading font-extrabold text-xl">
                سجل الإيصالات والمدفوعات ({payments.length})
              </h2>
              {payments.length === 0 ? (
                <p className="text-[#4B5C78] dark:text-white/75">لا توجد عمليات سداد مسجلة بعد.</p>
              ) : (
                <div className="space-y-3">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/10 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <strong>{p.memberName}</strong>
                          <span className="font-mono text-xs text-[#9C7216] dark:text-[#D4AF37]">
                            {p.receiptNumber}
                          </span>
                          {p.cancelled && (
                            <span className="px-2 py-0.5 rounded bg-[#FEE2E2] text-[#DC2626] text-xs font-bold">
                              ملغي: {p.cancelReason}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#4B5C78] dark:text-white/75">
                          {p.month} • {formatCurrencyEGP(p.amount)} • {p.method} •{' '}
                          {formatArabicDateTime(p.paidAt)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => setViewReceipt(p)} className="btn-primary">
                          <Eye className="w-4 h-4 text-[#D4AF37]" />
                          <span>إيصال / طباعة</span>
                        </button>
                        {!p.cancelled && (
                          <button
                            onClick={() => {
                              setCancelTarget(p);
                              setCancelReason('');
                            }}
                            className="min-h-[56px] px-4 rounded-xl bg-[#FEE2E2] text-[#DC2626] font-bold flex items-center gap-1.5"
                          >
                            <Ban className="w-4 h-4" />
                            <span>إلغاء بالخطأ</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'loans' && (
          <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-5">
            <h2 className="font-heading font-extrabold text-xl">
              القروض الحسنة (بدون فوائد) بأقساط شهرية
            </h2>
            <form onSubmit={handleAddLoan} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={loanMember}
                onChange={(e) => setLoanMember(e.target.value)}
                placeholder="اسم العضو المستفيد"
                className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                required
              />
              <input
                type="number"
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                placeholder="قيمة القرض"
                className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                required
              />
              <input
                type="number"
                value={loanInstallments}
                onChange={(e) => setLoanInstallments(Number(e.target.value))}
                placeholder="عدد الأقساط"
                className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                required
              />
              <button type="submit" className="btn-gold">
                <Plus className="w-4 h-4" />
                <span>تسجيل قرض حسن</span>
              </button>
            </form>

            <div className="space-y-3">
              {loans.map((l) => (
                <div
                  key={l.id}
                  className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <strong>{l.memberName}</strong>
                    <p className="text-sm text-[#4B5C78] dark:text-white/75">
                      المبلغ: {formatCurrencyEGP(l.amount)} • القسط الشهري:{' '}
                      {formatCurrencyEGP(l.monthlyInstallment)} • الأقساط: {l.paidInstallments}/
                      {l.totalInstallments}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        saveLoan({
                          ...l,
                          paidInstallments: Math.min(l.totalInstallments, l.paidInstallments + 1),
                          status:
                            l.paidInstallments + 1 >= l.totalInstallments ? 'مسدد' : 'ساري',
                        })
                      }
                      className="btn-primary"
                    >
                      تحصيل قسط
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'aids' && (
          <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-5">
            <h2 className="font-heading font-extrabold text-xl">
              الإعانات الاجتماعية والتوزيعات الموسمية (حلاوة المولد / كعك العيد / شنط رمضان)
            </h2>
            <form onSubmit={handleAddAid} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <select
                value={aidType}
                onChange={(e) => setAidType(e.target.value as SocialAidRecord['type'])}
                className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
              >
                <option value="زواج">زواج</option>
                <option value="إنجاب">إنجاب</option>
                <option value="وفاة">وفاة</option>
                <option value="علاج">علاج</option>
                <option value="إعانة اجتماعية">إعانة اجتماعية</option>
                <option value="توزيع موسمي">توزيع موسمي</option>
              </select>
              <input
                type="text"
                value={aidBeneficiary}
                onChange={(e) => setAidBeneficiary(e.target.value)}
                placeholder="اسم المستفيد / المناسبة"
                className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                required
              />
              <input
                type="number"
                value={aidAmount}
                onChange={(e) => setAidAmount(Number(e.target.value))}
                placeholder="المبلغ"
                className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
              />
              <input
                type="text"
                value={aidNotes}
                onChange={(e) => setAidNotes(e.target.value)}
                placeholder="ملاحظات"
                className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
              />
              <button type="submit" className="btn-gold">
                <Plus className="w-4 h-4" />
                <span>تسجيل</span>
              </button>
            </form>

            <div className="space-y-2">
              {socialAids.map((a) => (
                <div
                  key={a.id}
                  className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] flex flex-wrap justify-between gap-2"
                >
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#9C7216] text-xs font-bold ml-2">
                      {a.type}
                    </span>
                    <strong>{a.beneficiaryName}</strong>
                    {a.notes && <p className="text-xs text-[#4B5C78] dark:text-white/75 mt-1">{a.notes}</p>}
                  </div>
                  <div className="text-left font-bold">
                    <span>{formatCurrencyEGP(a.amount)}</span>
                    <span className="text-xs block opacity-75">{a.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ReceiptModal receipt={viewReceipt} onClose={() => setViewReceipt(null)} />

      {cancelTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0D2240] rounded-3xl max-w-md w-full p-6 border-2 border-[#DC2626] space-y-4">
            <h2 className="font-heading font-bold text-lg text-[#DC2626]">
              إلغاء سداد مسجل بالخطأ: {cancelTarget.memberName}
            </h2>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="اكتب سبب الإلغاء (إلزامي)..."
              className="w-full min-h-[52px] px-4 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#DC2626]/40"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  cancelPayment(cancelTarget.id, cancelReason);
                  setCancelTarget(null);
                }}
                className="min-h-[56px] px-5 rounded-xl bg-[#DC2626] text-white font-bold flex-1"
              >
                تأكيد الإلغاء
              </button>
              <button onClick={() => setCancelTarget(null)} className="btn-outline">
                تراجع
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};
