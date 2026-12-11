import React, { useMemo, useState } from 'react';
import { Bell, Copy, Send } from 'lucide-react';
import { Layout } from '../../components/Layout';
import { useApp } from '../../context/AppContext';
import type { Member } from '../../types';
import { formatCurrencyEGP } from '../../utils/arabic';

export const AdminRemindersPage: React.FC = () => {
  const { members, settings, updateSettings, updateMemberPaymentStatus, showToast } = useApp();
  const [referenceDay, setReferenceDay] = useState<number>(new Date().getDate());

  const reminderList = useMemo(() => {
    return members.filter((m) => {
      if (m.paymentStatus === 'متأخر') return true;
      if (m.paymentMethod === 'دفع يدوي' && m.paymentStatus !== 'منتظم') {
        const dueDay = m.dueDayOfMonth || settings.manualDueDay;
        const diff = dueDay - referenceDay;
        // Due within 3 days (including today or up to 3 days ahead, or already past due day)
        return diff <= 3;
      }
      return false;
    });
  }, [members, referenceDay, settings.manualDueDay]);

  const overdueMembers = reminderList.filter((m) => m.paymentStatus === 'متأخر');

  const buildReminderMessage = (m: Member) => {
    const dueDay = m.dueDayOfMonth || settings.manualDueDay;
    const dueLabel = `اليوم ${dueDay} من الشهر`;
    return `السيد/ة ${m.name} المحترم/ة، نرجو من سيادتكم سداد اشتراك جمعية رعاية العاملين بالمجلس القومي للمرأة بمبلغ ${settings.monthlyFee} جنيه، وميعاد السداد: ${dueLabel}.`;
  };

  const handleCopySingle = async (m: Member) => {
    try {
      await navigator.clipboard.writeText(buildReminderMessage(m));
      showToast('تم نسخ رسالة التذكير بنجاح ✅', 'success');
    } catch {
      showToast('حدث خطأ، حاول مرة أخرى', 'error');
    }
  };

  const handleBulkReminder = async () => {
    const targets = overdueMembers.length > 0 ? overdueMembers : reminderList;
    if (targets.length === 0) {
      showToast('لا يوجد متأخرون حاليًا لإرسال تذكير جماعي', 'info');
      return;
    }
    const batchText = targets.map((m, idx) => `${idx + 1}. ${buildReminderMessage(m)}`).join('\n\n');
    try {
      await navigator.clipboard.writeText(batchText);
      showToast(`تم تجهيز ونسخ رسائل التذكير الجماعي لـ ${targets.length} عضو (بدون الرقم القومي) ✅`, 'success');
    } catch {
      showToast('حدث خطأ، حاول مرة أخرى', 'error');
    }
  };

  return (
    <Layout title="تذكيرات السداد">
      <div className="space-y-6">
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-heading font-extrabold text-[22px] md:text-[28px] flex items-center gap-2">
                <Bell className="w-7 h-7 text-[#D97706]" />
                <span>تذكيرات السداد ({reminderList.length})</span>
              </h1>
              <p className="text-sm text-[#4B5C78] dark:text-white/75">
                أعضاء الدفع اليدوي المستحق سدادهم خلال 3 أيام + المتأخرون عن السداد (تُنسخ الرسائل بدون الرقم القومي).
              </p>
            </div>
            <button onClick={handleBulkReminder} className="btn-gold">
              <Send className="w-5 h-5" />
              <span>نسخ تذكير جماعي ({overdueMembers.length || reminderList.length})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#0D2240]/10 text-sm">
            <label className="font-bold flex items-center gap-2">
              <span>يوم الاستحقاق الشهري للدفع اليدوي:</span>
              <input
                type="number"
                min={1}
                max={28}
                value={settings.manualDueDay}
                onChange={(e) => updateSettings({ manualDueDay: Number(e.target.value) || 5 })}
                className="w-20 min-h-[44px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 text-center font-bold"
              />
            </label>
            <label className="font-bold flex items-center gap-2">
              <span>يوم المعاينة الحالي:</span>
              <input
                type="number"
                min={1}
                max={31}
                value={referenceDay}
                onChange={(e) => setReferenceDay(Number(e.target.value) || 1)}
                className="w-20 min-h-[44px] px-3 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 text-center font-bold"
              />
            </label>
          </div>
        </div>

        <div className="space-y-3">
          {reminderList.length === 0 ? (
            <div className="bg-white dark:bg-[#0D2240] rounded-2xl p-8 text-center font-bold">
              لا توجد تذكيرات مستحقة حاليًا ضمن نافذة 3 أيام لليوم المحدد.
            </div>
          ) : (
            reminderList.slice(0, 60).map((m) => (
              <div
                key={m.id}
                className="bg-white dark:bg-[#0D2240] rounded-2xl p-4 border border-[#0D2240]/10 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <strong className="text-base">{m.name}</strong>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        m.paymentStatus === 'متأخر'
                          ? 'bg-[#FEE2E2] text-[#DC2626]'
                          : 'bg-[#FEF3C7] text-[#D97706]'
                      }`}
                    >
                      {m.paymentStatus}
                    </span>
                  </div>
                  <p className="text-sm text-[#4B5C78] dark:text-white/75">
                    المبلغ: <strong>{formatCurrencyEGP(settings.monthlyFee)}</strong> • ميعاد السداد: اليوم{' '}
                    {m.dueDayOfMonth || settings.manualDueDay} من الشهر • {m.paymentMethod}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button onClick={() => handleCopySingle(m)} className="btn-gold">
                    <Copy className="w-4 h-4" />
                    <span>نسخ رسالة تذكير</span>
                  </button>
                  {m.paymentStatus !== 'متأخر' && (
                    <button
                      onClick={() => updateMemberPaymentStatus(m.id, 'متأخر')}
                      className="min-h-[56px] px-4 rounded-xl bg-[#FEE2E2] text-[#DC2626] font-bold text-sm"
                    >
                      تعليم كمتأخر
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};
