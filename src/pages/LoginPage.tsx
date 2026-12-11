import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { ShieldLogo } from '../components/ShieldLogo';
import { useApp } from '../context/AppContext';

export const LoginPage: React.FC = () => {
  const {
    session,
    loginMemberWithNid,
    loginWithGoogleAdmin,
    activateAdminWithCode,
    adminLockout,
  } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'member' | 'admin'>('member');
  const [nid, setNid] = useState('');
  const [pin, setPin] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [googleEmail, setGoogleEmail] = useState('Ncwcare4all@gmail.com');
  const [errorMsg, setErrorMsg] = useState('');
  const [nowTs, setNowTs] = useState(Date.now());

  useEffect(() => {
    if (session) navigate('/', { replace: true });
  }, [session, navigate]);

  useEffect(() => {
    if (!adminLockout.lockedUntil) return;
    const t = setInterval(() => setNowTs(Date.now()), 1000);
    return () => clearInterval(t);
  }, [adminLockout.lockedUntil]);

  const lockRemainingSec =
    adminLockout.lockedUntil && adminLockout.lockedUntil > nowTs
      ? Math.ceil((adminLockout.lockedUntil - nowTs) / 1000)
      : 0;

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const res = loginMemberWithNid(nid, pin);
    if (!res.ok) {
      setErrorMsg(res.message);
    } else {
      navigate('/');
    }
  };

  const handleAdminCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const res = activateAdminWithCode(adminCode);
    if (!res.ok) {
      setErrorMsg(res.message);
    } else {
      navigate('/');
    }
  };

  const handleGoogleLogin = () => {
    setErrorMsg('');
    loginWithGoogleAdmin(googleEmail, 'مدير الجمعية (حساب Google)');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#071326] via-[#0D2240] to-[#153462] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-[#0D2240] rounded-3xl shadow-2xl border-2 border-[#D4AF37]/70 overflow-hidden">
        {/* Top Royal Header with Centered Large Shield */}
        <div className="bg-[#071326] text-white px-6 pt-8 pb-6 text-center border-b-2 border-[#D4AF37]/50">
          <div className="flex justify-center mb-4">
            <ShieldLogo size="lg" />
          </div>
          <h1 className="font-heading font-extrabold text-[22px] md:text-[26px] text-white leading-snug">
            جمعية رعاية العاملين بالمجلس القومي للمرأة
          </h1>
          <p className="text-sm text-[#D4AF37] font-bold mt-1">
            المشهرة برقم 5042 لسنة 2002 • 11 شارع عبد الرازق السنهوري، مدينة نصر
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 bg-[#F6F8FC] dark:bg-[#071326] p-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('member');
              setErrorMsg('');
            }}
            className={`min-h-[56px] rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all ${
              tab === 'member'
                ? 'bg-[#0D2240] text-[#D4AF37] shadow'
                : 'text-[#4B5C78] dark:text-white/75 hover:bg-white/60'
            }`}
          >
            <UserCheck className="w-5 h-5" />
            <span>دخول الأعضاء</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('admin');
              setErrorMsg('');
            }}
            className={`min-h-[56px] rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all ${
              tab === 'admin'
                ? 'bg-[#0D2240] text-[#D4AF37] shadow'
                : 'text-[#4B5C78] dark:text-white/75 hover:bg-white/60'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
            <span>دخول الإدارة</span>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FEE2E2] text-[#DC2626] font-bold text-sm border border-[#DC2626]/30"
            >
              {errorMsg}
            </div>
          )}

          {tab === 'member' ? (
            <form onSubmit={handleMemberSubmit} className="space-y-4">
              <div>
                <label className="block font-bold text-sm mb-2">
                  الرقم القومي (14 رقمًا)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={nid}
                  onChange={(e) => setNid(e.target.value)}
                  placeholder="أدخل 14 رقمًا للرقم القومي"
                  className="w-full min-h-[56px] px-4 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border-2 border-[#0D2240]/20 focus:border-[#C99A2E] outline-none text-lg font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-sm mb-2">
                  رمز PIN (آخر 6 أرقام من الرقم القومي)
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••••"
                  className="w-full min-h-[56px] px-4 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border-2 border-[#0D2240]/20 focus:border-[#C99A2E] outline-none text-lg font-mono"
                  required
                />
              </div>

              <button type="submit" className="btn-gold w-full text-lg">
                <KeyRound className="w-5 h-5" />
                <span>تسجيل الدخول لبوابة العضو</span>
              </button>

              <p className="text-xs text-center text-[#4B5C78] dark:text-white/70">
                يدعم الإدخال بالأرقام العربية أو الإنجليزية تلقائيًا — بياناتك محفوظة بأمان على جهازك.
              </p>
            </form>
          ) : (
            <div className="space-y-5">
              {/* Google Admin Login */}
              <div className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/15 space-y-3">
                <p className="font-bold text-sm">
                  1) تسجيل الدخول بحساب Google (صلاحية مدير مباشرة بدون كود دعوة)
                </p>
                <input
                  type="email"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="البريد الإلكتروني لحساب Google"
                  className="w-full min-h-[48px] px-3 rounded-xl bg-white dark:bg-[#0D2240] border border-[#0D2240]/20 text-sm dir-ltr"
                />
                <button type="button" onClick={handleGoogleLogin} className="btn-primary w-full">
                  <span>تسجيل الدخول بحساب Google</span>
                </button>
              </div>

              {/* Admin Activation Code */}
              <form onSubmit={handleAdminCodeSubmit} className="space-y-3 pt-2 border-t border-[#0D2240]/10">
                <label className="block font-bold text-sm">
                  2) أو تفعيل صلاحية الإدارة بكود الإدارة
                </label>
                {lockRemainingSec > 0 ? (
                  <div className="p-4 rounded-xl bg-[#FEE2E2] text-[#DC2626] text-center font-bold space-y-1">
                    <div className="flex items-center justify-center gap-2">
                      <Lock className="w-5 h-5" />
                      <span>تم قفل التفعيل مؤقتًا</span>
                    </div>
                    <p className="text-2xl font-mono">{formatCountdown(lockRemainingSec)}</p>
                  </div>
                ) : (
                  <>
                    <input
                      type="text"
                      value={adminCode}
                      onChange={(e) => setAdminCode(e.target.value)}
                      placeholder="أدخل كود الإدارة"
                      className="w-full min-h-[56px] px-4 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border-2 border-[#0D2240]/20 focus:border-[#C99A2E] outline-none text-lg font-mono"
                    />
                    <button type="submit" className="btn-gold w-full">
                      <ShieldCheck className="w-5 h-5" />
                      <span>تفعيل لوحة الإدارة</span>
                    </button>
                  </>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
