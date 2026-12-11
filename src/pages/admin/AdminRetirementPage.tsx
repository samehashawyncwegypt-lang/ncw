import React, { useMemo, useState } from 'react';
import { Calculator, Download, Printer } from 'lucide-react';
import { Layout } from '../../components/Layout';
import { useApp } from '../../context/AppContext';
import { RETIREMENT_REFERENCE_DATA } from '../../data/seedData';
import { formatCurrencyEGP } from '../../utils/arabic';

function getFiscalYearStart(dateStr: string, retireAge: number): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m] = dateStr.split('-').map(Number);
  const retireCalYear = y + retireAge;
  // Fiscal year runs 1 July to 30 June: if retired Jul-Dec -> FY starts retireCalYear; Jan-Jun -> FY starts retireCalYear - 1
  return m >= 7 ? retireCalYear : retireCalYear - 1;
}

function getStagedCeiling(fyStart: number): number {
  if (fyStart <= 2033) return 150000;
  if (fyStart <= 2040) return 200000;
  return 300000;
}

export const AdminRetirementPage: React.FC = () => {
  const { members, settings, showToast } = useApp();
  const [retireAge, setRetireAge] = useState<number>(60);
  const [calcDob, setCalcDob] = useState('1975-05-15');
  const [calcTargetAge, setCalcTargetAge] = useState(60);

  const calcResult = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(calcDob)) return null;
    const [y, m, d] = calcDob.split('-').map(Number);
    const retireYear = y + calcTargetAge;
    const fyStart = m >= 7 ? retireYear : retireYear - 1;
    const ceiling = getStagedCeiling(fyStart);
    const monthsRemaining = Math.max(
      0,
      (retireYear - new Date().getFullYear()) * 12 + (m - (new Date().getMonth() + 1))
    );
    return {
      retireDate: `${retireYear}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      fiscalYearLabel: `${fyStart}/${fyStart + 1}`,
      ceiling,
      monthsRemaining,
    };
  }, [calcDob, calcTargetAge]);

  const actuarialRows = useMemo(() => {
    const years: number[] = [];
    for (let fy = 2027; fy <= 2046; fy++) years.push(fy);

    let cumulative = 0;
    return years.map((fy) => {
      const retiringMembers = members.filter((m) => getFiscalYearStart(m.birthDate, retireAge) === fy);
      cumulative += retiringMembers.length;
      const ceiling = getStagedCeiling(fy);
      const remainingActive = Math.max(0, members.length - cumulative);
      const expectedAnnualSubs = remainingActive * settings.monthlyFee * 12;
      const estimatedPensionOutflow = retiringMembers.length * ceiling;
      return {
        fyLabel: `${fy}/${fy + 1}`,
        period: `${fy}-07-01 إلى ${fy + 1}-06-30`,
        retiringCount: retiringMembers.length,
        cumulative,
        remainingActive,
        ceiling,
        expectedAnnualSubs,
        estimatedPensionOutflow,
      };
    });
  }, [members, retireAge, settings.monthlyFee]);

  const handleExportCsv = () => {
    const header = [
      'السنة_المالية',
      'الفترة',
      'المحالون_للتقاعد',
      'الإجمالي_التراكمي',
      'النشطون_المتبقون',
      'سقف_المعاش_المرحلي',
      'الاشتراكات_السنوية_المتوقعة',
      'الالتزام_التقاعدي_التقديري',
    ];
    const rows = actuarialRows.map((r) => [
      r.fyLabel,
      r.period,
      r.retiringCount,
      r.cumulative,
      r.remainingActive,
      r.ceiling,
      r.expectedAnnualSubs,
      r.estimatedPensionOutflow,
    ]);
    const csv =
      '\uFEFF' +
      [header, ...rows]
        .map((r) => r.map((v) => `"${String(v)}"`).join(','))
        .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `actuarial_2027_2047_age${retireAge}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير الجدول الاكتواري CSV بنجاح ✅', 'success');
  };

  return (
    <Layout title="التقاعد والجدول الاكتواري 2027–2047">
      <div className="space-y-6">
        {/* Reference Cards (12 transfers & 4 post-retirement contracts & ceilings) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
          <div className="bg-white dark:bg-[#0D2240] rounded-2xl p-5 border border-[#0D2240]/10">
            <span className="text-xs font-bold text-[#9C7216] dark:text-[#D4AF37]">بيان مرجعي</span>
            <h2 className="font-heading font-extrabold text-xl mt-1">
              {RETIREMENT_REFERENCE_DATA.externalTransfersCount} منقولًا للخارج
            </h2>
            <p className="text-sm text-[#4B5C78] dark:text-white/75 mt-1">
              سجل المنقولين للخارج المرجعي ضمن خطة التقاعد.
            </p>
          </div>

          <div className="bg-white dark:bg-[#0D2240] rounded-2xl p-5 border border-[#0D2240]/10">
            <span className="text-xs font-bold text-[#9C7216] dark:text-[#D4AF37]">مجموعة العقود الأربعة بعد التقاعد</span>
            <h2 className="font-heading font-extrabold text-xl mt-1 font-mono">
              {RETIREMENT_REFERENCE_DATA.postRetirementContracts.join(' • ')}
            </h2>
            <p className="text-sm text-[#4B5C78] dark:text-white/75 mt-1">
              السنة المالية: 1 يوليو إلى 30 يونيو (2027–2047).
            </p>
          </div>

          <div className="bg-white dark:bg-[#0D2240] rounded-2xl p-5 border border-[#0D2240]/10">
            <span className="text-xs font-bold text-[#9C7216] dark:text-[#D4AF37]">السقوف المرحلية للمعاش</span>
            <p className="font-heading font-extrabold text-lg mt-1">
              150 ألف / 200 ألف / 300 ألف جنيه
            </p>
            <p className="text-xs text-[#4B5C78] dark:text-white/75 mt-1">
              2027–2033: 150k • 2034–2040: 200k • 2041–2047: 300k
            </p>
          </div>
        </div>

        {/* Retirement Calculator */}
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4 no-print">
          <h2 className="font-heading font-extrabold text-xl flex items-center gap-2">
            <Calculator className="w-6 h-6 text-[#C99A2E]" />
            <span>حاسبة سن التقاعد (60–65 سنة)</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-bold mb-1">تاريخ الميلاد</label>
              <input
                type="date"
                value={calcDob}
                onChange={(e) => setCalcDob(e.target.value)}
                className="w-full min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">سن التقاعد المستهدف</label>
              <select
                value={calcTargetAge}
                onChange={(e) => setCalcTargetAge(Number(e.target.value))}
                className="w-full min-h-[52px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 font-bold"
              >
                {[60, 61, 62, 63, 64, 65].map((a) => (
                  <option key={a} value={a}>
                    {a} سنة
                  </option>
                ))}
              </select>
            </div>
            {calcResult && (
              <div className="p-4 rounded-2xl bg-[#FEF3C7] text-[#071326] space-y-1">
                <span className="text-xs font-bold block">تاريخ التقاعد والسنة المالية</span>
                <strong className="block text-base">
                  {calcResult.retireDate} (السنة المالية {calcResult.fiscalYearLabel})
                </strong>
                <span className="text-xs font-bold block">
                  السقف المرحلي: {formatCurrencyEGP(calcResult.ceiling)} • متبقٍ {calcResult.monthsRemaining} شهرًا
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Actuarial Table Controls & Export */}
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-3">
              <h2 className="font-heading font-extrabold text-xl">
                الجدول الاكتواري (2027–2047)
              </h2>
              <select
                value={retireAge}
                onChange={(e) => setRetireAge(Number(e.target.value))}
                className="min-h-[48px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 font-bold"
              >
                {[60, 61, 62, 63, 64, 65].map((a) => (
                  <option key={a} value={a}>
                    بافتراض سن {a} سنة
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              <button onClick={() => window.print()} className="btn-gold">
                <Printer className="w-5 h-5" />
                <span>تصدير PDF (عربي RTL)</span>
              </button>
              <button onClick={handleExportCsv} className="btn-primary">
                <Download className="w-5 h-5 text-[#D4AF37]" />
                <span>تصدير CSV</span>
              </button>
            </div>
          </div>

          <div className="hidden print:block text-center pb-4 border-b border-black">
            <h1 className="text-xl font-bold">
              جمعية رعاية العاملين بالمجلس القومي للمرأة — الجدول الاكتواري للتقاعد (2027–2047)
            </h1>
            <p className="text-sm">
              المشهرة برقم 5042 لسنة 2002 • افتراض سن التقاعد: {retireAge} سنة • السقوف: 150 / 200 / 300 ألف جنيه
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse text-sm">
              <thead className="bg-[#071326] text-white">
                <tr>
                  <th className="p-3">السنة المالية</th>
                  <th className="p-3">الفترة</th>
                  <th className="p-3">المحالون للتقاعد</th>
                  <th className="p-3">التراكمي</th>
                  <th className="p-3">الأعضاء النشطون</th>
                  <th className="p-3">السقف المرحلي</th>
                  <th className="p-3">اشتراكات سنوية متوقعة</th>
                  <th className="p-3">الالتزام التقاعدي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0D2240]/10">
                {actuarialRows.map((r) => (
                  <tr key={r.fyLabel} className="hover:bg-[#F6F8FC] dark:hover:bg-[#153462]/40">
                    <td className="p-3 font-bold">{r.fyLabel}</td>
                    <td className="p-3 text-xs">{r.period}</td>
                    <td className="p-3 font-extrabold text-[#D97706]">{r.retiringCount}</td>
                    <td className="p-3">{r.cumulative}</td>
                    <td className="p-3">{r.remainingActive}</td>
                    <td className="p-3 font-bold">{formatCurrencyEGP(r.ceiling)}</td>
                    <td className="p-3 text-[#15803D] dark:text-[#4ADE80] font-bold">
                      {formatCurrencyEGP(r.expectedAnnualSubs)}
                    </td>
                    <td className="p-3 font-bold">{formatCurrencyEGP(r.estimatedPensionOutflow)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};
