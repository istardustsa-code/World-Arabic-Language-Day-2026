import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { sanitizeExternalUrl } from '../lib/moderation';
import { OrnamentHeader } from './OrnamentHeader';
import type { NewsRecord } from '../types';

interface NewsViewProps {
  news: NewsRecord[];
  onBackHome: () => void;
}

export function NewsView({ news, onBackHome }: NewsViewProps) {
  const [selectedCat, setSelectedCat] = useState('الكل');

  const categories = useMemo(
    () => ['الكل', ...Array.from(new Set(news.map((n) => n.category)))],
    [news]
  );

  const filtered = useMemo(
    () => news.filter((n) => selectedCat === 'الكل' || n.category === selectedCat),
    [news, selectedCat]
  );

  const lead = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="النشرة الرقمية الموثّقة"
        title="أخبار اللغة العربية"
        subtitle="أخبار ومبادرات حقيقية موثّقة بالمصدر والرابط وتاريخ النشر من اليونسكو والأمم المتحدة ومجمع الملك سلمان العالمي للغة العربية."
        onBackHome={onBackHome}
      />

      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`px-3.5 py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
              selectedCat === cat
                ? 'bg-[#6E2133] text-[#FBF8F3] border-[#6E2133]'
                : 'bg-white text-[#5C4F43] border-[#EDE5D8] hover:border-[#B08A42]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {lead && (
        <article className="bg-[#231B16] text-[#FBF8F3] p-8 sm:p-10 mb-8 border border-[#B08A42]/40">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#D7BE83] mb-3">
            <span>{lead.category}</span>
            <span aria-hidden="true">·</span>
            <span>{lead.publishedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{lead.sourceName}</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold leading-snug max-w-4xl">
            {lead.title}
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#CFC2AF] leading-relaxed max-w-3xl">
            {lead.summary}
          </p>
          {sanitizeExternalUrl(lead.sourceUrl) && (
            <a
              href={sanitizeExternalUrl(lead.sourceUrl)!}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#D7BE83] hover:text-[#FBF8F3] underline underline-offset-4"
            >
              <span>قراءة المصدر الأصلي</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </article>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rest.map((item) => {
          const safeUrl = sanitizeExternalUrl(item.sourceUrl);
          return (
            <article
              key={item.id}
              className="bg-white border border-[#EDE5D8] p-6 flex flex-col justify-between hover:border-[#B08A42] transition-colors"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#817264] mb-3">
                  <span className="text-[#4F5D3A] font-medium">{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.publishedDate}</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#231B16] leading-snug mb-3">
                  {item.title}
                </h3>
                <p className="text-sm text-[#5C4F43] leading-relaxed">
                  {item.summary}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#EDE5D8] flex items-center justify-between gap-2 text-xs">
                <span className="text-[#817264]">{item.sourceName}</span>
                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#6E2133] hover:underline shrink-0"
                  >
                    <span>المصدر</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
