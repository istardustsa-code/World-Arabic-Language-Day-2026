import { Share2 } from 'lucide-react';
import { FESTIVAL_META } from '../data/festivalContent';
import type { SectionId } from '../types';

interface FooterProps {
  onNavigate: (id: SectionId) => void;
  onShare: () => void;
}

export function Footer({ onNavigate, onShare }: FooterProps) {
  return (
    <footer className="bg-[#231B16] text-[#EDE5D8] mt-20 border-t border-[#B08A42]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <h2 className="font-display text-3xl text-[#FBF8F3] font-bold">
              {FESTIVAL_META.title}
            </h2>
            <p className="mt-3 text-sm text-[#CFC2AF] leading-relaxed max-w-md">
              {FESTIVAL_META.theme}. منصة ثقافية احتفالية مفتوحة للجميع للاحتفاء بجمال اللغة العربية وإثراء الحوار والتفاهم الثقافي.
            </p>
            <div className="mt-5 text-xs text-[#D7BE83] space-y-1">
              <div>التاريخ: {FESTIVAL_META.date}</div>
              <div>معلمة اللغة العربية: {FESTIVAL_META.teacherName}</div>
              <div>مديرة المدرسة: {FESTIVAL_META.principalName}</div>
            </div>
          </div>

          <div className="md:col-span-4">
            <div className="text-xs font-semibold text-[#D7BE83] mb-4">
              أقسام المنصة
            </div>
            <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm text-[#CFC2AF]">
              {[
                { id: 'discover', label: 'اكتشف جمال العربية' },
                { id: 'diversity', label: 'لغتنا تجمعنا' },
                { id: 'poetry', label: 'ديوان الشعر' },
                { id: 'news', label: 'أخبار اللغة' },
                { id: 'challenges', label: 'تحديات العربية' },
                { id: 'memory', label: 'لعبة الذاكرة' },
                { id: 'letters', label: 'رحلة الحرف' },
                { id: 'wordofday', label: 'كلمة اليوم' },
                { id: 'submit', label: 'اترك أثرك بحروفك' },
                { id: 'certificates', label: 'الشهادات' },
                { id: 'gallery', label: 'المعرض' },
                { id: 'wordwall', label: 'جدار الكلمات' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id as SectionId)}
                  className="text-right hover:text-[#FBF8F3] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col justify-between gap-6">
            <div>
              <div className="text-xs font-semibold text-[#D7BE83] mb-4">
                المشاركة والإدارة
              </div>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onShare}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#D7BE83]/50 text-[#FBF8F3] text-xs font-medium hover:bg-[#B08A42]/20 transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>مشاركة رابط المنصة</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="w-full px-4 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-medium hover:bg-[#541625] transition-colors cursor-pointer"
                >
                  الدخول إلى لوحة الإدارة
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#FBF8F3]/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A89A89]">
          <span>
            منصة «{FESTIVAL_META.title}» · اليوم العالمي للغة العربية 2026
          </span>
          <span>
            تتنوع لهجاتنا وثقافاتنا، وتجمعنا لغة عربية واحدة.
          </span>
        </div>
      </div>
    </footer>
  );
}
