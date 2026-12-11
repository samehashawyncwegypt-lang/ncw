import React from 'react';
import { BookOpen, Download, ExternalLink, Shield } from 'lucide-react';
import { Layout } from '../components/Layout';

const BYLAW_SECTIONS = [
  {
    chapter: 'الفصل الأول: اسم الجمعية ونطاق عملها (مواد 1–5)',
    points: [
      'الاسم: جمعية رعاية العاملين بالمجلس القومي للمرأة — المقيدة بمديرية التضامن الاجتماعي بالقاهرة برقم 5042 بتاريخ 30 / 3 / 2002 وفق القانون 149 لسنة 2019.',
      'المقر: 11 شارع عبد الرازق السنهوري من مكرم عبيد — مدينة نصر — القاهرة، ونطاق عملها على مستوى الجمهورية.',
      'ميدان العمل الرئيسي: المساعدات الاجتماعية (مادية وعينية في حالات الوفاة، الزواج، الإنجاب، العلاج، الكوارث، العجز، الترقي، الإحالة للمعاش، كفالة اليتيم، والأنشطة الثقافية والصحية والاجتماعية).',
    ],
  },
  {
    chapter: 'الفصل الثاني: النواحي المالية (مواد 6–14)',
    points: [
      'مادة (6): تتكون موارد الجمعية من رسوم واشتراكات الأعضاء، والتبرعات والهبات، والإعانات، وعائد استثمار أموالها في غير مضاربات مالية.',
      'مادة (7): تبدأ السنة المالية للجمعية من أول شهر يوليو وتنتهي في نهاية شهر يونيو من العام التالي.',
      'مادة (12): إذا جاوزت المصروفات أو الإيرادات السنوية 100,000 جنيه يُعرض الحساب الختامي على محاسب مقيد بجدول المراجعين الحسابيين.',
    ],
  },
  {
    chapter: 'الفصل الثالث: العضوية والاشتراكات (مواد 15–20)',
    points: [
      'مادة (15): يشترط في العضو حسن السيرة والسلوك وتقديم طلب الانضمام مصحوبًا برسم عضوية قدره 10 جنيهات.',
      'مادة (16): تنقسم العضوية إلى: عضو عامل (منتدب مستوفٍ للشروط وله حق حضور الجمعية العمومية والترشح)، وعضو منتسب (له جميع الحقوق والالتزامات عدا حضور الجمعية العمومية والترشح)، وعضو فخري.',
      'مادة (17): قيمة الاشتراك السنوي للعضو العامل والمنتسب 1,200 جنيه سنويًا بواقع 100 جنيه شهريًا.',
      'مادة (18): تزول العضوية بالانسحاب أو الوفاة أو العزل أو التأخر عن سداد الاشتراك 3 أشهر بعد الإخطار الرسمي.',
    ],
  },
  {
    chapter: 'الفصل الرابع: الجمعية العمومية ومجلس الإدارة (مواد 21–45)',
    points: [
      'مادة (21–30): تنعقد الجمعية العمومية العادية مرة كل سنة خلال 4 أشهر من انتهاء السنة المالية بحضور 40% (أو 5% في الجلسة الثانية بعد ساعة)، وتصدر القرارات بالأغلبية المطلقة (النصف + 1).',
      'مادة (31–39): يتكون مجلس الإدارة من (9) أعضاء تنتخبهم الجمعية العمومية لمدة 4 سنوات، وينتخب هيئة المكتب (الرئيس، نائبه، أمين الصندوق، الأمين العام/السكرتير)، وينعقد كل 3 أشهر على الأقل.',
      'مادة (42–45): تحدد اختصاصات رئيس المجلس والأمين العام وأمين الصندوق ومراقب الحسابات.',
    ],
  },
  {
    chapter: 'الفصل الخامس: حل الجمعية (مادة 46)',
    points: [
      'مادة (46): تختص الجمعية العمومية غير العادية وحدها بقرار حل الجمعية أو اندماجها وفق أحكام القانون 149 لسنة 2019 ولائحته التنفيذية.',
    ],
  },
];

export const BylawsPage: React.FC = () => {
  return (
    <Layout title="لائحة النظام الأساسي">
      <div className="space-y-6">
        <div className="bg-gradient-to-l from-[#071326] to-[#153462] text-white rounded-3xl p-6 border-2 border-[#D4AF37]/60 shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#D4AF37] text-sm font-bold">
              <Shield className="w-4 h-4" />
              <span>للقراءة فقط — معتمدة طبقًا للقانون 149 لسنة 2019</span>
            </div>
            <h1 className="font-heading font-extrabold text-[22px] md:text-[28px]">
              لائحة النظام الأساسي لجمعية رعاية العاملين
            </h1>
            <p className="text-sm text-white/80">
              المشهرة برقم 5042 لسنة 2002 — إدارة شرق مدينة نصر للتضامن الاجتماعي
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="./docs/bylaws.pdf"
              download="لائحة_النظام_الاساسى_الجديدة.pdf"
              className="btn-gold"
            >
              <Download className="w-5 h-5" />
              <span>تحميل ملف اللائحة PDF الأصلي</span>
            </a>
            <a
              href="./docs/bylaws.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[56px] px-5 py-3 rounded-xl border-2 border-[#D4AF37]/60 text-white font-bold hover:bg-white/10 flex items-center gap-2"
            >
              <ExternalLink className="w-5 h-5 text-[#D4AF37]" />
              <span>فتح PDF</span>
            </a>
          </div>
        </div>

        <div className="space-y-4">
          {BYLAW_SECTIONS.map((sec) => (
            <article
              key={sec.chapter}
              className="bg-white dark:bg-[#0D2240] rounded-2xl p-6 border border-[#0D2240]/10 dark:border-[#D4AF37]/30 shadow-sm space-y-3"
            >
              <h2 className="font-heading font-extrabold text-lg md:text-xl text-[#0D2240] dark:text-[#D4AF37] flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#C99A2E] shrink-0" />
                <span>{sec.chapter}</span>
              </h2>
              <ul className="space-y-2 pr-5 list-disc text-base leading-relaxed text-[#0B1B33] dark:text-white/90">
                {sec.points.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </Layout>
  );
};
