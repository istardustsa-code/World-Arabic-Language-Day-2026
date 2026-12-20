import { useMemo, useState } from 'react';
import { ExternalLink, PlayCircle, X } from 'lucide-react';
import { sanitizeExternalUrl } from '../lib/moderation';
import { OrnamentHeader } from './OrnamentHeader';
import { SafeImage } from './SafeImage';
import type { GalleryItemRecord, SubmissionRecord } from '../types';

interface GalleryViewProps {
  items: GalleryItemRecord[];
  approvedSubmissions: SubmissionRecord[];
  onBackHome: () => void;
}

export function GalleryView({
  items,
  approvedSubmissions,
  onBackHome,
}: GalleryViewProps) {
  const [tab, setTab] = useState<'media' | 'writings'>('media');
  const [cat, setCat] = useState('الكل');
  const [lightbox, setLightbox] = useState<GalleryItemRecord | null>(null);

  const categories = useMemo(
    () => ['الكل', ...Array.from(new Set(items.map((i) => i.category)))],
    [items]
  );

  const filteredMedia = useMemo(
    () => items.filter((i) => cat === 'الكل' || i.category === cat),
    [items, cat]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="التوثيق البصري والأدبي"
        title="معرض المشاركات والفعاليات"
        subtitle="صور الاحتفال والخط العربي والأركان الثقافية وإبداعات الطالبات المعتمدة في اليوم العالمي للغة العربية 2026."
        onBackHome={onBackHome}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EDE5D8] pb-4 mb-8">
        <div className="inline-flex bg-[#F5EFE6] p-1 border border-[#EDE5D8]">
          <button
            type="button"
            onClick={() => setTab('media')}
            className={`px-5 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
              tab === 'media'
                ? 'bg-[#6E2133] text-[#FBF8F3]'
                : 'text-[#5C4F43] hover:text-[#231B16]'
            }`}
          >
            الصور والفيديوهات ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('writings')}
            className={`px-5 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
              tab === 'writings'
                ? 'bg-[#6E2133] text-[#FBF8F3]'
                : 'text-[#5C4F43] hover:text-[#231B16]'
            }`}
          >
            المشاركات الكتابية ({approvedSubmissions.length})
          </button>
        </div>

        {tab === 'media' && (
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-3.5 py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
                  cat === c
                    ? 'bg-[#4F5D3A] text-[#FBF8F3] border-[#4F5D3A]'
                    : 'bg-white text-[#5C4F43] border-[#EDE5D8] hover:border-[#B08A42]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'media' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMedia.map((item) => {
            const safeUrl = sanitizeExternalUrl(item.mediaUrl);
            return (
              <figure
                key={item.id}
                className="bg-white border border-[#EDE5D8] overflow-hidden group hover:border-[#B08A42] transition-colors flex flex-col"
              >
                {item.mediaType === 'image' ? (
                  <button
                    type="button"
                    onClick={() => setLightbox(item)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDE5D8] cursor-zoom-in block"
                  >
                    <SafeImage
                      src={safeUrl || ''}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>
                ) : (
                  <div className="aspect-[4/3] bg-[#231B16] flex flex-col items-center justify-center p-6 text-center text-[#FBF8F3]">
                    <PlayCircle className="w-12 h-12 text-[#D7BE83] mb-3 stroke-[1.4]" />
                    <div className="text-sm font-medium mb-3">مقطع فيديو توثيقي</div>
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-[#D7BE83] hover:underline"
                      >
                        <span>مشاهدة الفيديو</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}

                <figcaption className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-[#4F5D3A] mb-1">{item.category}</div>
                    <h3 className="font-display text-2xl font-bold text-[#231B16] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5C4F43] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#EDE5D8] text-xs text-[#817264]">
                    {item.author}
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {approvedSubmissions.map((sub) => (
            <article
              key={sub.id}
              className="bg-white border border-[#EDE5D8] p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#817264] mb-3">
                  <span className="text-[#4F5D3A] font-medium">{sub.category}</span>
                  <span
                    className={
                      sub.status === 'approved'
                        ? 'text-[#4F5D3A] font-medium'
                        : 'text-[#B08A42] font-medium'
                    }
                  >
                    {sub.status === 'approved' ? 'معتمدة' : 'مشاركة جديدة'}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#6E2133] mb-3">
                  {sub.title}
                </h3>
                <p className="font-display text-lg text-[#231B16] leading-loose whitespace-pre-line">
                  {sub.content}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#EDE5D8] flex items-center justify-between text-xs text-[#5C4F43]">
                <span>بقلم: <strong className="text-[#231B16]">{sub.fullName}</strong></span>
                <span className="tabular-nums">{sub.wordCount} كلمة</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-[#231B16]/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#FBF8F3] border border-[#B08A42]/50 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#EDE5D8]">
              <div className="text-sm font-semibold text-[#231B16]">
                {lightbox.title}
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="إغلاق الصورة"
                className="p-1 text-[#5C4F43] hover:text-[#6E2133] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-hidden bg-[#231B16]">
              <SafeImage
                src={sanitizeExternalUrl(lightbox.mediaUrl) || ''}
                alt={lightbox.title}
                className="w-full h-full max-h-[70vh] object-contain mx-auto"
              />
            </div>
            <div className="p-5 text-sm text-[#5C4F43] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>{lightbox.description}</span>
              <span className="text-xs text-[#4F5D3A] shrink-0">{lightbox.author}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
