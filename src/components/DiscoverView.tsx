import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { FESTIVAL_IMAGES, RARE_WORDS } from '../data/festivalContent';
import { OrnamentHeader } from './OrnamentHeader';
import { SafeImage } from './SafeImage';
import type { FactRecord } from '../types';

interface DiscoverViewProps {
  facts: FactRecord[];
  onBackHome: () => void;
}

export function DiscoverView({ facts, onBackHome }: DiscoverViewProps) {
  const [selectedCat, setSelectedCat] = useState('الكل');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'encyclopedia' | 'rare'>('encyclopedia');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(facts.map((f) => f.category)));
    return ['الكل', ...unique];
  }, [facts]);

  const filteredFacts = useMemo(() => {
    return facts.filter((f) => {
      const catMatch = selectedCat === 'الكل' || f.category === selectedCat;
      const q = query.trim();
      const textMatch = !q || f.title.includes(q) || f.body.includes(q) || f.category.includes(q);
      return catMatch && textMatch;
    });
  }, [facts, selectedCat, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="الموسوعة التفاعلية"
        title="اكتشف جمال العربية"
        subtitle="رحلة معرفية عبر تاريخ اللغة العربية، خصائصها الفريدة، فنون الخط العربي، أسرار المفردات، وإسهاماتها في الأدب والعلوم والحوار الإنساني."
        onBackHome={onBackHome}
      />

      {/* Editorial Feature Pair */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12 items-stretch">
        <div className="relative overflow-hidden border border-[#EDE5D8] min-h-[240px]">
          <SafeImage
            src={FESTIVAL_IMAGES.calligraphy}
            alt="أدوات الخط العربي التقليدي"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#231B16]/80 via-[#231B16]/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-[#FBF8F3]">
            <div className="text-xs text-[#D7BE83]">تراث عالمي حي</div>
            <div className="font-display text-2xl font-bold mt-1">
              جمال الخط العربي وتنوع مدارسه
            </div>
          </div>
        </div>
        <div className="relative overflow-hidden border border-[#EDE5D8] min-h-[240px]">
          <SafeImage
            src={FESTIVAL_IMAGES.library}
            alt="مكتبة التراث اللغوي العربي"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#231B16]/80 via-[#231B16]/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-[#FBF8F3]">
            <div className="text-xs text-[#D7BE83]">كنوز المعاجم والأدب</div>
            <div className="font-display text-2xl font-bold mt-1">
              لغة العلوم والحضارة عبر القرون
            </div>
          </div>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EDE5D8] pb-4 mb-8">
        <div className="inline-flex bg-[#F5EFE6] p-1 border border-[#EDE5D8]">
          <button
            type="button"
            onClick={() => setTab('encyclopedia')}
            className={`px-5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              tab === 'encyclopedia'
                ? 'bg-[#6E2133] text-[#FBF8F3]'
                : 'text-[#5C4F43] hover:text-[#231B16]'
            }`}
          >
            الموسوعة ({facts.length} معلومة)
          </button>
          <button
            type="button"
            onClick={() => setTab('rare')}
            className={`px-5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              tab === 'rare'
                ? 'bg-[#6E2133] text-[#FBF8F3]'
                : 'text-[#5C4F43] hover:text-[#231B16]'
            }`}
          >
            كلمات نادرة ({RARE_WORDS.length})
          </button>
        </div>

        {tab === 'encyclopedia' && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#817264] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث في المعلومات اللغوية..."
              className="w-full pr-9 pl-3 py-2 text-sm bg-white border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none"
            />
          </div>
        )}
      </div>

      {tab === 'encyclopedia' ? (
        <>
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium transition-colors border cursor-pointer ${
                  selectedCat === cat
                    ? 'bg-[#4F5D3A] text-[#FBF8F3] border-[#4F5D3A]'
                    : 'bg-white text-[#5C4F43] border-[#EDE5D8] hover:border-[#B08A42]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredFacts.length === 0 ? (
            <div className="bg-white border border-[#EDE5D8] p-10 text-center text-sm text-[#5C4F43]">
              لا توجد معلومات مطابقة لعبارة البحث الحالية.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFacts.map((fact, idx) => (
                <article
                  key={fact.id}
                  className="bg-white border border-[#EDE5D8] p-6 hover:border-[#B08A42] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#817264] mb-3">
                      <span className="text-[#4F5D3A] font-medium">{fact.category}</span>
                      <span className="tabular-nums font-mono">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#231B16] mb-3 leading-snug">
                      {fact.title}
                    </h3>
                    <p className="text-sm text-[#5C4F43] leading-relaxed">
                      {fact.body}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {RARE_WORDS.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#EDE5D8] p-6 hover:border-[#B08A42] transition-colors"
            >
              <div className="text-xs text-[#817264] mb-2">الجذر: {item.root}</div>
              <div className="font-display text-4xl font-bold text-[#6E2133] mb-3">
                {item.word}
              </div>
              <p className="text-sm text-[#231B16] leading-relaxed mb-4">
                {item.meaning}
              </p>
              <div className="pt-3 border-t border-[#EDE5D8] font-display text-base italic text-[#4F5D3A]">
                «{item.example}»
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
