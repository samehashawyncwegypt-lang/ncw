import React, { useMemo, useState } from 'react';
import { Calendar, Download, Plus, Target, TrendingUp } from 'lucide-react';
import { Layout } from '../../components/Layout';
import { useApp } from '../../context/AppContext';
import type { PlanItem } from '../../types';
import { AgeBracket, calculateAge, formatCurrencyEGP, getAgeBracket } from '../../utils/arabic';

export const AdminPlanFiscalPage: React.FC = () => {
  const {
    planItems,
    fiscalYears,
    funds,
    members,
    savePlanItem,
    deletePlanItem,
    saveFiscalYear,
    saveFunds,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'plan' | 'fiscal' | 'ages'>('plan');

  // New plan item form
  const [planTitle, setPlanTitle] = useState('');
  const [planGoal, setPlanGoal] = useState('');
  const [planOwner, setPlanOwner] = useState('مجلس الإدارة');

  // New fiscal row
  const [fyYear, setFyYear] = useState('2027');
  const [fySubs, setFySubs] = useState('');
  const [fyExp, setFyExp] = useState('');
  const [fyBalance, setFyBalance] = useState('');
  const [fyNotes, setFyNotes] = useState('');

  // Ages bracket summary
  const ageBrackets = useMemo(() => {
    const order: AgeBracket[] = [
      'أقل من 30',
      '30-40',
      '40-50',
      '50-60',
      '60 فأكثر',
      'غير محدد',
    ];
    const counts = new Map<AgeBracket, number>();
    order.forEach((b) => counts.set(b, 0));

    for (const m of members) {
      const age = calculateAge(m.birthDate);
      const b = getAgeBracket(age);
      counts.set(b, (counts.get(b) || 0) + 1);
    }
    return order.map((b) => ({ bracket: b, count: counts.get(b) || 0 }));
  }, [members]);

  const handleAddPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planTitle.trim()) return;
    savePlanItem({
      title: planTitle.trim(),
      goal: planGoal.trim() || 'يُستكمل من إدارة الجمعية',
      owner: planOwner.trim(),
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      status: 'لم يبدأ',
      progress: 0,
      notes: '',
    });
    setPlanTitle('');
    setPlanGoal('');
  };

  const handleAddFiscal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fyYear.trim()) return;
    saveFiscalYear({
      year: fyYear.trim(),
      totalSubscriptions: fySubs.trim(),
      totalExpenses: fyExp.trim(),
      surplusOrDeficit: '',
      endingFundBalance: fyBalance.trim(),
      notes: fyNotes.trim(),
    });
    setFySubs('');
    setFyExp('');
    setFyBalance('');
    setFyNotes('');
  };

  const handleExportAgesCsv = () => {
    const header = ['الاسم', 'تاريخ_الميلاد', 'العمر', 'الفئة_العمرية', 'سنوات_حتى_60', 'المصدر'];
    const rows = members.map((m) => {
      const age = calculateAge(m.birthDate);
      return [
        m.name,
        m.birthDate,
        age ?? 'غير محدد',
        getAgeBracket(age),
        age !== null ? 60 - age : 'غير محدد',
        m.source,
      ];
    });
    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((r) => r.map((v) => `"${String(v)}"`).join(','))
        .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ages_registry_safe.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير سجل الأعمار بدون الرقم القومي ✅', 'success');
  };

  return (
    <Layout title="الخطة الجديدة والسنوات المالية وسجل الأعمار">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            onClick={() => setTab('plan')}
            className={`min-h-[56px] rounded-2xl font-bold flex items-center justify-center gap-2 ${
              tab === 'plan'
                ? 'bg-[#0D2240] text-[#D4AF37]'
                : 'bg-white dark:bg-[#0D2240] border border-[#0D2240]/15'
            }`}
          >
            <Target className="w-5 h-5" />
            <span>الخطة الجديدة ({planItems.length})</span>
          </button>
          <button
            onClick={() => setTab('fiscal')}
            className={`min-h-[56px] rounded-2xl font-bold flex items-center justify-center gap-2 ${
              tab === 'fiscal'
                ? 'bg-[#0D2240] text-[#D4AF37]'
                : 'bg-white dark:bg-[#0D2240] border border-[#0D2240]/15'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            <span>السنوات المالية والصناديق</span>
          </button>
          <button
            onClick={() => setTab('ages')}
            className={`min-h-[56px] rounded-2xl font-bold flex items-center justify-center gap-2 ${
              tab === 'ages'
                ? 'bg-[#0D2240] text-[#D4AF37]'
                : 'bg-white dark:bg-[#0D2240] border border-[#0D2240]/15'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span>سجل الأعمار ({members.length})</span>
          </button>
        </div>

        {tab === 'plan' && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddPlan}
              className="bg-white dark:bg-[#0D2240] rounded-3xl p-5 border border-[#0D2240]/10 grid grid-cols-1 sm:grid-cols-4 gap-3"
            >
              <input
                type="text"
                value={planTitle}
                onChange={(e) => setPlanTitle(e.target.value)}
                placeholder="بند الخطة الجديد"
                className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                required
              />
              <input
                type="text"
                value={planGoal}
                onChange={(e) => setPlanGoal(e.target.value)}
                placeholder="الهدف"
                className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
              />
              <input
                type="text"
                value={planOwner}
                onChange={(e) => setPlanOwner(e.target.value)}
                placeholder="المسؤول"
                className="min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
              />
              <button type="submit" className="btn-gold">
                <Plus className="w-4 h-4" />
                <span>إضافة بند</span>
              </button>
            </form>

            <div className="space-y-3">
              {planItems.map((p) => (
                <div
                  key={p.id}
                  className="bg-white dark:bg-[#0D2240] rounded-2xl p-5 border border-[#0D2240]/10 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-heading font-extrabold text-lg">{p.title}</h3>
                      <p className="text-sm text-[#4B5C78] dark:text-white/80">
                        الهدف: {p.goal} • المسؤول: <strong>{p.owner}</strong> ({p.startDate} ←{' '}
                        {p.endDate})
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={p.status}
                        onChange={(e) =>
                          savePlanItem({ ...p, status: e.target.value as PlanItem['status'] })
                        }
                        className="min-h-[44px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 text-sm font-bold"
                      >
                        <option value="لم يبدأ">لم يبدأ</option>
                        <option value="جار">جار</option>
                        <option value="مكتمل">مكتمل</option>
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={p.progress}
                        onChange={(e) =>
                          savePlanItem({ ...p, progress: Math.min(100, Math.max(0, Number(e.target.value))) })
                        }
                        className="w-20 min-h-[44px] px-2 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 text-center font-bold"
                      />
                      <button
                        onClick={() => deletePlanItem(p.id)}
                        className="px-3 py-2 rounded-xl bg-[#FEE2E2] text-[#DC2626] text-xs font-bold"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                  <div className="w-full h-3 rounded-full bg-[#F6F8FC] dark:bg-[#071326] overflow-hidden">
                    <div
                      className="h-full bg-[#D4AF37] transition-all"
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                  {p.notes && <p className="text-xs text-[#9C7216] dark:text-[#D4AF37] font-bold">{p.notes}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'fiscal' && (
          <div className="space-y-6">
            {/* Fiscal Years */}
            <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
              <h2 className="font-heading font-extrabold text-xl">
                السنوات المالية (1 يوليو — 30 يونيو)
              </h2>

              <form onSubmit={handleAddFiscal} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                <input
                  type="text"
                  value={fyYear}
                  onChange={(e) => setFyYear(e.target.value)}
                  placeholder="السنة المالية"
                  className="min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                  required
                />
                <input
                  type="text"
                  value={fySubs}
                  onChange={(e) => setFySubs(e.target.value)}
                  placeholder="إجمالي الاشتراكات"
                  className="min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                />
                <input
                  type="text"
                  value={fyExp}
                  onChange={(e) => setFyExp(e.target.value)}
                  placeholder="إجمالي المصروفات"
                  className="min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                />
                <input
                  type="text"
                  value={fyBalance}
                  onChange={(e) => setFyBalance(e.target.value)}
                  placeholder="رصيد الصندوق آخر السنة"
                  className="min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
                />
                <button type="submit" className="btn-gold">
                  إضافة / تحديث
                </button>
              </form>

              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-sm">
                  <thead className="bg-[#071326] text-white">
                    <tr>
                      <th className="p-3">السنة</th>
                      <th className="p-3">إجمالي الاشتراكات</th>
                      <th className="p-3">إجمالي المصروفات</th>
                      <th className="p-3">الفائض/العجز</th>
                      <th className="p-3">رصيد الصندوق</th>
                      <th className="p-3">ملاحظات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0D2240]/10">
                    {fiscalYears.map((fy) => (
                      <tr key={fy.id}>
                        <td className="p-3 font-bold">{fy.year}</td>
                        <td className="p-3">{fy.totalSubscriptions || '—'}</td>
                        <td className="p-3">{fy.totalExpenses || '—'}</td>
                        <td className="p-3">{fy.surplusOrDeficit || '—'}</td>
                        <td className="p-3 font-bold text-[#15803D] dark:text-[#4ADE80]">
                          {fy.endingFundBalance ? `${Number(fy.endingFundBalance).toLocaleString('ar-EG')} جنيه` : '—'}
                        </td>
                        <td className="p-3 text-xs">{fy.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Editable 4 Funds */}
            <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
              <h2 className="font-heading font-extrabold text-xl">تعديل أرصدة الصناديق الأربعة</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {funds.map((f, idx) => (
                  <div key={f.id} className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] space-y-2">
                    <strong className="block text-base">{f.name}</strong>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs block">الرصيد (جنيه)</label>
                        <input
                          type="number"
                          value={f.balance}
                          onChange={(e) => {
                            const copy = [...funds];
                            copy[idx] = { ...f, balance: Number(e.target.value) || 0 };
                            saveFunds(copy);
                          }}
                          className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0D2240] border border-[#0D2240]/20 font-bold"
                        />
                      </div>
                      <div>
                        <label className="text-xs block">التدفق الشهري (جنيه)</label>
                        <input
                          type="number"
                          value={f.monthlyInflow}
                          onChange={(e) => {
                            const copy = [...funds];
                            copy[idx] = { ...f, monthlyInflow: Number(e.target.value) || 0 };
                            saveFunds(copy);
                          }}
                          className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#0D2240] border border-[#0D2240]/20 font-bold"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-[#4B5C78] dark:text-white/75">{f.description}</p>
                  </div>
                ))}
              </div>
              <p className="text-sm font-bold text-[#15803D] dark:text-[#4ADE80]">
                الإجمالي الحالي للصناديق: {formatCurrencyEGP(funds.reduce((s, f) => s + f.balance, 0))}
              </p>
            </div>
          </div>
        )}

        {tab === 'ages' && (
          <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading font-extrabold text-xl">سجل الأعمار والتوزيع العمري</h2>
                <p className="text-sm text-[#4B5C78] dark:text-white/75">
                  محسوب تلقائيًا من تواريخ الميلاد الفعلية في قاعدة البيانات
                </p>
              </div>
              <button onClick={handleExportAgesCsv} className="btn-gold">
                <Download className="w-5 h-5" />
                <span>تصدير سجل الأعمار CSV</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {ageBrackets.map((b) => (
                <div
                  key={b.bracket}
                  className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/10 text-center"
                >
                  <span className="text-xs font-bold text-[#4B5C78] dark:text-white/75 block">
                    {b.bracket}
                  </span>
                  <strong className="font-heading text-2xl text-[#0D2240] dark:text-[#D4AF37]">
                    {b.count}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
