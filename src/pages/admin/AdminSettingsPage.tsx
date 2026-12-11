import React, { useState } from 'react';
import {
  Download,
  FileJson,
  History,
  KeyRound,
  Moon,
  Sun,
  Type,
  Upload,
} from 'lucide-react';
import { Layout } from '../../components/Layout';
import { useApp } from '../../context/AppContext';
import { formatArabicDateTime } from '../../utils/arabic';

export const AdminSettingsPage: React.FC = () => {
  const {
    settings,
    auditLog,
    updateSettings,
    changeAdminCode,
    exportBackupJson,
    restoreBackupJson,
    showToast,
  } = useApp();

  const [oldCode, setOldCode] = useState('');
  const [newCode, setNewCode] = useState('');
  const [codeMessage, setCodeMessage] = useState('');

  const handleChangeCode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = changeAdminCode(oldCode, newCode);
    setCodeMessage(res.message);
    if (res.ok) {
      setOldCode('');
      setNewCode('');
    }
  };

  const handleExportBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ncw_welfare_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تنزيل النسخة الاحتياطية JSON بنجاح ✅', 'success');
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = restoreBackupJson(text);
    if (!res.ok) showToast(res.message, 'error');
  };

  return (
    <Layout title="الإعدادات وسجل التعديلات">
      <div className="space-y-6">
        {/* Display Preferences */}
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
          <h1 className="font-heading font-extrabold text-[22px]">إعدادات العرض والواجهة</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {settings.darkMode ? (
                  <Moon className="w-6 h-6 text-[#D4AF37]" />
                ) : (
                  <Sun className="w-6 h-6 text-[#C99A2E]" />
                )}
                <div>
                  <strong className="block">الوضع الداكن</strong>
                  <span className="text-xs opacity-75">مريح للعين في الإضاءة المنخفضة</span>
                </div>
              </div>
              <button
                onClick={() => updateSettings({ darkMode: !settings.darkMode })}
                className="btn-primary"
              >
                {settings.darkMode ? 'تفعيل الفاتح' : 'تفعيل الداكن'}
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <Type className="w-5 h-5 text-[#C99A2E]" />
                <span>حجم الخط</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'normal', label: 'عادي (16px)' },
                    { id: 'large', label: 'كبير (18px)' },
                    { id: 'xlarge', label: 'أكبر (20px)' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => updateSettings({ fontScale: opt.id })}
                    className={`min-h-[48px] rounded-xl text-sm font-bold border-2 ${
                      settings.fontScale === opt.id
                        ? 'bg-[#0D2240] text-[#D4AF37] border-[#D4AF37]'
                        : 'bg-white dark:bg-[#0D2240] border-transparent'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Admin Code Management */}
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading font-extrabold text-xl flex items-center gap-2">
              <KeyRound className="w-6 h-6 text-[#C99A2E]" />
              <span>إدارة كود الإدارة</span>
            </h2>
            <span className="px-4 py-1.5 rounded-xl bg-[#071326] text-[#D4AF37] font-mono font-bold text-sm">
              الكود الحالي: {settings.adminCode}
            </span>
          </div>

          {codeMessage && (
            <div className="p-3 rounded-xl bg-[#FEF3C7] text-[#9C7216] font-bold text-sm">
              {codeMessage}
            </div>
          )}

          <form onSubmit={handleChangeCode} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={oldCode}
              onChange={(e) => setOldCode(e.target.value)}
              placeholder="تأكيد الكود القديم"
              className="min-h-[52px] px-4 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 font-mono"
              required
            />
            <input
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="الكود الجديد"
              className="min-h-[52px] px-4 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 font-mono"
              required
            />
            <button type="submit" className="btn-gold">
              تغيير كود الإدارة
            </button>
          </form>
        </div>

        {/* JSON Backup Export / Restore */}
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
          <h2 className="font-heading font-extrabold text-xl flex items-center gap-2">
            <FileJson className="w-6 h-6 text-[#C99A2E]" />
            <span>النسخ الاحتياطي والاستعادة (JSON)</span>
          </h2>
          <p className="text-sm text-[#4B5C78] dark:text-white/75">
            تُحفظ النسخة الاحتياطية كاملة بدون أرقام قومية مكشوفة، ويمكن استعادتها في أي وقت.
          </p>
          <div className="flex flex-wrap gap-3">
            <button onClick={handleExportBackup} className="btn-gold">
              <Download className="w-5 h-5" />
              <span>تصدير نسخة احتياطية JSON</span>
            </button>
            <label className="btn-primary cursor-pointer">
              <Upload className="w-5 h-5 text-[#D4AF37]" />
              <span>استعادة من ملف JSON</span>
              <input type="file" accept=".json" onChange={handleRestoreBackup} className="hidden" />
            </label>
          </div>
        </div>

        {/* Audit Log */}
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 space-y-4">
          <h2 className="font-heading font-extrabold text-xl flex items-center gap-2">
            <History className="w-6 h-6 text-[#C99A2E]" />
            <span>سجل التعديلات ({auditLog.length})</span>
          </h2>
          {auditLog.length === 0 ? (
            <p className="text-[#4B5C78] dark:text-white/75">لا توجد تعديلات مسجلة بعد.</p>
          ) : (
            <div className="max-h-96 overflow-y-auto space-y-2">
              {auditLog.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3.5 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/10 flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <strong className="text-[#0D2240] dark:text-[#D4AF37]">{entry.action}</strong>{' '}
                    — <span>{entry.target}</span>
                    <span className="text-xs block opacity-75">بواسطة: {entry.actor}</span>
                  </div>
                  <span className="text-xs font-bold opacity-75">
                    {formatArabicDateTime(entry.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
