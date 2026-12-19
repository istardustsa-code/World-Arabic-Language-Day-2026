import { useState } from 'react';
import { Menu, Share2, X } from 'lucide-react';
import type { SectionId } from '../types';

export const ALL_SECTIONS: { id: SectionId; label: string; group: string; desc: string }[] = [
  { id: 'home', label: 'الرئيسية', group: 'البداية', desc: 'الواجهة الاحتفالية لمنصة بحروفنا نرتقي' },
  { id: 'discover', label: 'اكتشف جمال العربية', group: 'المعرفة', desc: 'موسوعة 30 معلومة ومفردات نادرة' },
  { id: 'diversity', label: 'لغتنا تجمعنا', group: 'الثقافة والأدب', desc: 'التنوع الثقافي واللهجات والأمثال' },
  { id: 'poetry', label: 'ديوان الشعر العربي', group: 'الثقافة والأدب', desc: 'قصائد مختارة ومسابقة أكمل البيت' },
  { id: 'news', label: 'أخبار اللغة العربية', group: 'الثقافة والأدب', desc: 'نشرة موثقة بالمصادر والروابط' },
  { id: 'challenges', label: 'تحديات اللغة العربية', group: 'التفاعل والألعاب', desc: 'مسابقات لغوية بثلاثة مستويات' },
  { id: 'memory', label: 'ذاكرة الحروف والكلمات', group: 'التفاعل والألعاب', desc: 'لعبة مطابقة تفاعلية حقيقية' },
  { id: 'letters', label: 'رحلة الحرف العربي', group: 'المعرفة', desc: 'أشكال الحروف الثمانية والعشرين' },
  { id: 'wordofday', label: 'كلمة اليوم', group: 'المعرفة', desc: 'كلمة متجددة بمعناها وأصلها' },
  { id: 'submit', label: 'اترك أثرك بحروفك', group: 'المشاركة والتوثيق', desc: 'شارك إبداعك واحصل على رقم مشاركة' },
  { id: 'certificates', label: 'الشهادات الإلكترونية', group: 'المشاركة والتوثيق', desc: 'إصدار وتحقق وتحميل شهادة PDF' },
  { id: 'gallery', label: 'معرض المشاركات والفعاليات', group: 'المشاركة والتوثيق', desc: 'صور الاحتفال والإبداعات المعتمدة' },
  { id: 'wordwall', label: 'جدار الكلمات', group: 'المشاركة والتوثيق', desc: 'سحابة الكلمات التي يحبها الزوار' },
  { id: 'admin', label: 'لوحة الإدارة', group: 'الإشراف', desc: 'خاصة بالمعلمة عبير ومديرة المدرسة فاطمة' },
];

interface HeaderProps {
  activeSection: SectionId;
  onNavigate: (id: SectionId) => void;
  onShare: () => void;
}

export function Header({ activeSection, onNavigate, onShare }: HeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const primaryLinks: { id: SectionId; label: string }[] = [
    { id: 'discover', label: 'الموسوعة' },
    { id: 'diversity', label: 'التنوع الثقافي' },
    { id: 'poetry', label: 'الديوان' },
    { id: 'challenges', label: 'التحديات' },
    { id: 'gallery', label: 'المعرض' },
  ];

  const handlePick = (id: SectionId) => {
    setDrawerOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FBF8F3]/95 backdrop-blur-md border-b border-[#EDE5D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handlePick('home')}
            className="font-display text-2xl sm:text-[26px] font-bold text-[#6E2133] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85 transition-opacity"
          >
            بحروفنا نرتقي
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#5C4F43]"
          >
            {primaryLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handlePick(link.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#6E2133] font-semibold'
                      : 'hover:text-[#231B16]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-[1.5px] bg-[#B08A42]" />
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 py-1 whitespace-nowrap shrink-0 hover:text-[#6E2133] transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" />
              <span>كل الأقسام</span>
            </button>
          </nav>

          {/* Zone 3: Primary CTA button (plus compact mobile menu trigger) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handlePick('submit')}
              className="px-4 py-2 text-xs sm:text-sm font-medium bg-[#6E2133] text-[#FBF8F3] hover:bg-[#541625] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              اترك أثرك
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="فتح قائمة الأقسام"
              className="lg:hidden p-2 text-[#231B16] hover:text-[#6E2133] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-over Directory Drawer for all 12 Sections + Admin */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-start"
          role="dialog"
          aria-modal="true"
          aria-label="دليل أقسام المنصة"
        >
          <div
            className="absolute inset-0 bg-[#231B16]/45 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-full max-w-md bg-[#FBF8F3] h-full overflow-y-auto shadow-2xl border-l border-[#EDE5D8] flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#EDE5D8]">
              <div>
                <div className="font-display text-2xl font-bold text-[#6E2133]">
                  فهرس المنصة
                </div>
                <div className="text-xs text-[#5C4F43]">
                  18 ديسمبر 2026 · اليوم العالمي للغة العربية
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="إغلاق القائمة"
                className="p-2 text-[#5C4F43] hover:text-[#231B16] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 px-4 py-5 space-y-1">
              {ALL_SECTIONS.map((sec) => {
                const active = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handlePick(sec.id)}
                    className={`w-full text-right px-4 py-3 transition-colors flex items-center justify-between cursor-pointer ${
                      active
                        ? 'bg-[#6E2133] text-[#FBF8F3]'
                        : 'hover:bg-[#F5EFE6] text-[#231B16]'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{sec.label}</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          active ? 'text-[#EDE5D8]' : 'text-[#817264]'
                        }`}
                      >
                        {sec.desc}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] whitespace-nowrap shrink-0 mr-2 ${
                        active ? 'text-[#D7BE83]' : 'text-[#817264]'
                      }`}
                    >
                      {sec.group}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="px-6 py-4 border-t border-[#EDE5D8] bg-[#F5EFE6] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onShare();
                }}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#6E2133] hover:underline cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>مشاركة رابط المنصة</span>
              </button>
              <span className="text-[11px] text-[#5C4F43]">
                بإشراف أ. عبير شراحيلي وأ. فاطمة شراحيلي
              </span>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
