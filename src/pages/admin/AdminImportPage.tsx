import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { CheckCircle2, FileSpreadsheet, Upload, XCircle } from 'lucide-react';
import { Layout } from '../../components/Layout';
import { useApp } from '../../context/AppContext';
import type { Member, MembershipType, MemberSource } from '../../types';
import {
  cleanNationalId,
  hashIdentifier,
  isValidNationalId,
  maskNationalId,
  normalizeArabic,
} from '../../utils/arabic';

interface RejectedRow {
  rowIndex: number;
  name: string;
  reason: string;
}

interface PreviewSummary {
  totalParsed: number;
  accepted: Member[];
  activeCount: number;
  affiliateCount: number;
  subOnlyCount: number;
  needsReviewCount: number;
  rejected: RejectedRow[];
}

export const AdminImportPage: React.FC = () => {
  const { importMembersBatch, showToast } = useApp();
  const [preview, setPreview] = useState<PreviewSummary | null>(null);
  const [fileName, setFileName] = useState('');

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });

      const accepted: Member[] = [];
      const rejected: RejectedRow[] = [];
      const seenKeys = new Set<string>();
      let totalParsed = 0;

      for (const sheetName of wb.SheetNames) {
        const ws = wb.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });

        rows.forEach((r, idx) => {
          const nameVal = String(
            r['الاسم'] || r['إسم الموظف'] || r['اسم الموظف'] || r['الاسم الرباعي'] || ''
          )
            .replace(/\s+/g, ' ')
            .trim();
          const nidVal = cleanNationalId(String(r['الرقم_القومي'] || r['الرقم القومي'] || ''));
          const jobVal = String(r['الوظيفة'] || '').trim() || 'يُستكمل من إدارة الجمعية';
          const dobVal = String(r['تاريخ_الميلاد'] || r['تاريخ الميلاد'] || '').trim() || 'يُستكمل من إدارة الجمعية';
          const rawSource = String(r['المصدر'] || sheetName || '');
          const rawType = String(r['نوع_العضوية'] || '');

          if (!nameVal && !nidVal) return;
          totalParsed++;

          if (!nameVal) {
            rejected.push({ rowIndex: idx + 2, name: '(بدون اسم)', reason: 'الاسم فارغ' });
            return;
          }

          if (normalizeArabic(nameVal).includes(normalizeArabic('أشرف عبد السميع'))) {
            rejected.push({
              rowIndex: idx + 2,
              name: nameVal,
              reason: 'مستبعد طبقًا لتعليمات إدارة الجمعية',
            });
            return;
          }

          const dedupKey = `${normalizeArabic(nameVal)}::${nidVal}`;
          if (seenKeys.has(dedupKey)) {
            rejected.push({
              rowIndex: idx + 2,
              name: nameVal,
              reason: 'صف مكرر (نفس الاسم ونفس الرقم القومي)',
            });
            return;
          }
          seenKeys.add(dedupKey);

          // Classification rule
          let membershipType: MembershipType = 'عامل';
          let source: MemberSource = 'منتدب للمجلس';
          if (rawType.includes('اشتراك فقط') || rawSource.includes('منقول مستمر')) {
            membershipType = 'اشتراك فقط';
            source = 'منقول مستمر باشتراك فقط';
          } else if (
            rawSource.includes('باب رابع') ||
            rawSource.includes('المتعاقدين') ||
            rawSource.includes('متعاقد') ||
            rawType.includes('منتسب')
          ) {
            membershipType = 'منتسب';
            source = 'باب رابع (متعاقد)';
          }

          const validNid = isValidNationalId(nidVal);
          const nidLast4 = validNid ? nidVal.slice(-4) : '';

          accepted.push({
            id: `imp-${Date.now()}-${accepted.length + 1}`,
            name: nameVal,
            jobTitle: jobVal,
            membershipType,
            source,
            nidMasked: validNid ? maskNationalId(nidLast4) : 'يُستكمل من إدارة الجمعية',
            nidLast4,
            nidHash: validNid ? hashIdentifier(nidVal) : '',
            pinHash: validNid ? hashIdentifier(nidVal.slice(-6)) : '',
            birthDate: dobVal,
            joinDate: 'يُستكمل من إدارة الجمعية',
            paymentStatus: 'يُستكمل من إدارة الجمعية',
            paymentMethod: membershipType === 'منتسب' ? 'دفع يدوي' : 'خصم من الراتب',
            dueDayOfMonth: membershipType === 'منتسب' ? 5 : 25,
            needsReview: !validNid,
            reviewReason: validNid ? undefined : 'الرقم القومي ناقص أو غير صحيح',
          });
        });
      }

      setPreview({
        totalParsed,
        accepted,
        activeCount: accepted.filter((m) => m.membershipType === 'عامل').length,
        affiliateCount: accepted.filter((m) => m.membershipType === 'منتسب').length,
        subOnlyCount: accepted.filter((m) => m.membershipType === 'اشتراك فقط').length,
        needsReviewCount: accepted.filter((m) => m.needsReview).length,
        rejected,
      });
    } catch {
      showToast('تعذر قراءة الملف — تأكد من أنه ملف Excel أو CSV صحيح', 'error');
    }
  };

  const handleConfirm = () => {
    if (!preview || preview.accepted.length === 0) return;
    importMembersBatch(preview.accepted);
    setPreview(null);
    setFileName('');
  };

  return (
    <Layout title="استيراد الأعضاء من CSV / Excel">
      <div className="space-y-6">
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-[#C99A2E]" />
            <h1 className="font-heading font-extrabold text-[22px] md:text-[26px]">
              استيراد أعضاء من ملف CSV أو Excel
            </h1>
          </div>
          <p className="text-sm text-[#4B5C78] dark:text-white/80">
            يُعالج الملف محليًا داخل المتصفح فقط (دون رفع الرقم القومي لأي خادم خارجي)، ويعرض شاشة معاينة كاملة قبل الحفظ.
          </p>

          <label className="min-h-[120px] rounded-2xl border-2 border-dashed border-[#C99A2E] bg-[#F6F8FC] dark:bg-[#071326] flex flex-col items-center justify-center gap-2 p-6 cursor-pointer hover:bg-[#FEF3C7]/30 transition-all">
            <Upload className="w-8 h-8 text-[#C99A2E]" />
            <span className="font-bold text-base">
              {fileName ? `الملف المختار: ${fileName}` : 'اضغط لاختيار ملف Excel (.xlsx / .xls) أو CSV'}
            </span>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFile}
              className="hidden"
            />
          </label>
        </div>

        {preview && (
          <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border-2 border-[#D4AF37] space-y-5 shadow-lg">
            <h2 className="font-heading font-extrabold text-xl">معاينة نتائج الفحص قبل الحفظ</h2>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326]">
                <span className="text-xs block">الإجمالي المقبول</span>
                <strong className="text-2xl">{preview.accepted.length}</strong>
              </div>
              <div className="p-4 rounded-2xl bg-[#DCFCE7] text-[#15803D]">
                <span className="text-xs block font-bold">عامل</span>
                <strong className="text-2xl">{preview.activeCount}</strong>
              </div>
              <div className="p-4 rounded-2xl bg-[#FEF3C7] text-[#D97706]">
                <span className="text-xs block font-bold">منتسب</span>
                <strong className="text-2xl">{preview.affiliateCount}</strong>
              </div>
              <div className="p-4 rounded-2xl bg-[#CCFBF1] text-[#0F766E]">
                <span className="text-xs block font-bold">اشتراك فقط</span>
                <strong className="text-2xl">{preview.subOnlyCount}</strong>
              </div>
              <div className="p-4 rounded-2xl bg-[#FEE2E2] text-[#DC2626]">
                <span className="text-xs block font-bold">المرفوضون</span>
                <strong className="text-2xl">{preview.rejected.length}</strong>
              </div>
            </div>

            {preview.needsReviewCount > 0 && (
              <p className="p-3 rounded-xl bg-[#FEF3C7] text-[#9C7216] font-bold text-sm">
                ملاحظة: يوجد {preview.needsReviewCount} سجلًا برقمه القومي ناقص أو غير صحيح، وسيُعلّم بوسم «يحتاج مراجعة» للإدارة فقط.
              </p>
            )}

            {preview.rejected.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-bold text-[#DC2626] flex items-center gap-1.5">
                  <XCircle className="w-5 h-5" />
                  السجلات المرفوضة ({preview.rejected.length})
                </h3>
                <div className="max-h-48 overflow-y-auto space-y-1.5">
                  {preview.rejected.map((r, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-[#FEE2E2]/60 text-[#DC2626] text-sm flex justify-between"
                    >
                      <strong>
                        صف {r.rowIndex}: {r.name}
                      </strong>
                      <span>{r.reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleConfirm}
                disabled={preview.accepted.length === 0}
                className="btn-gold flex-1"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>تأكيد وحفظ ({preview.accepted.length} عضو)</span>
              </button>
              <button onClick={() => setPreview(null)} className="btn-outline">
                إلغاء المعاينة
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
