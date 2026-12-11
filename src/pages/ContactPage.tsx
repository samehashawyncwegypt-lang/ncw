import React, { useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';

export const ContactPage: React.FC = () => {
  const { currentMember, session, submitContactMessage } = useApp();
  const [senderName, setSenderName] = useState(currentMember?.name || session?.displayName || '');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    submitContactMessage(senderName, message);
    setMessage('');
  };

  return (
    <Layout title="تواصل معنا">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Official Association Channels */}
        <div className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 dark:border-[#D4AF37]/30 shadow-sm space-y-5">
          <div>
            <h1 className="font-heading font-extrabold text-[22px] md:text-[28px]">
              قنوات التواصل الرسمية للجمعية
            </h1>
            <p className="text-sm text-[#4B5C78] dark:text-white/75 mt-1">
              جمعية رعاية العاملين بالمجلس القومي للمرأة — مقيدة برقم 5042 لسنة 2002
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] flex items-start gap-3">
              <MapPin className="w-6 h-6 text-[#C99A2E] shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-[#4B5C78] dark:text-white/70 block">عنوان المقر</span>
                <strong>
                  11 شارع عبد الرازق السنهوري من مكرم عبيد (أمام حديقة الطفل)، مدينة نصر، القاهرة
                </strong>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] flex items-start gap-3">
              <Phone className="w-6 h-6 text-[#C99A2E] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="text-xs text-[#4B5C78] dark:text-white/70 block">أرقام الجمعية الرسمية</span>
                <div className="flex flex-wrap gap-3 font-mono font-bold text-base dir-ltr">
                  <a href="tel:01212605681" className="text-[#0D2240] dark:text-[#D4AF37] hover:underline">
                    01212605681
                  </a>
                  <span>•</span>
                  <a href="tel:01212605614" className="text-[#0D2240] dark:text-[#D4AF37] hover:underline">
                    01212605614
                  </a>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F6F8FC] dark:bg-[#071326] flex items-start gap-3">
              <Mail className="w-6 h-6 text-[#C99A2E] shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-[#4B5C78] dark:text-white/70 block">البريد الإلكتروني الرسمي</span>
                <a
                  href="mailto:Ncwcare4all@gmail.com"
                  className="font-mono font-bold text-base text-[#0D2240] dark:text-[#D4AF37] hover:underline dir-ltr inline-block"
                >
                  Ncwcare4all@gmail.com
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <a
              href="https://wa.me/201212605681"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[56px] px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold flex items-center justify-center gap-2 shadow"
            >
              <MessageCircle className="w-5 h-5" />
              <span>واتساب الجمعية مباشرة</span>
            </a>
            <a href="tel:01212605681" className="btn-primary">
              <Phone className="w-5 h-5 text-[#D4AF37]" />
              <span>اتصال هاتفي مباشر</span>
            </a>
          </div>
        </div>

        {/* Simple Message Form to Admin */}
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#0D2240] rounded-3xl p-6 border border-[#0D2240]/10 dark:border-[#D4AF37]/30 shadow-sm space-y-4"
        >
          <h2 className="font-heading font-extrabold text-[22px]">
            أرسل رسالة إلى إدارة الجمعية
          </h2>
          <p className="text-sm text-[#4B5C78] dark:text-white/75">
            تصل رسالتك مباشرة إلى لوحة الإدارة للمتابعة والرد.
          </p>

          <div>
            <label className="block font-bold text-sm mb-2">الاسم</label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="اكتب اسمك الكامل"
              className="w-full min-h-[56px] px-4 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 outline-none focus:border-[#C99A2E]"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-sm mb-2">الرسالة</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="اكتب استفسارك أو طلبك بوضوح..."
              className="w-full p-4 rounded-xl bg-[#F6F8FC] dark:bg-[#071326] border border-[#0D2240]/20 outline-none focus:border-[#C99A2E]"
              required
            />
          </div>

          <button type="submit" className="btn-gold w-full">
            <Send className="w-5 h-5" />
            <span>إرسال الرسالة للإدارة</span>
          </button>
        </form>
      </div>
    </Layout>
  );
};
