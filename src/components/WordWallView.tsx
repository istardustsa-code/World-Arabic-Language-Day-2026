import { useMemo, useState } from 'react';
import { Heart, Loader2, Send } from 'lucide-react';
import { addWordWallEntry, likeWordWallEntry } from '../lib/festivalStore';
import { formatArabicDate, hasInappropriateContent } from '../lib/moderation';
import { OrnamentHeader } from './OrnamentHeader';
import type { WordWallRecord } from '../types';

interface WordWallViewProps {
  words: WordWallRecord[];
  onWordAdded: (entry: WordWallRecord) => void;
  onWordLiked: (id: string) => void;
  onBackHome: () => void;
}

const PALETTE = [
  'text-[#6E2133]',
  'text-[#4F5D3A]',
  'text-[#B08A42]',
  'text-[#231B16]',
  'text-[#8A3B4C]',
];

export function WordWallView({
  words,
  onWordAdded,
  onWordLiked,
  onBackHome,
}: WordWallViewProps) {
  const [word, setWord] = useState('');
  const [author, setAuthor] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<WordWallRecord | null>(words[0] || null);

  const sortedTop = useMemo(
    () => [...words].sort((a, b) => b.likes - a.likes),
    [words]
  );

  const maxLikes = Math.max(1, ...words.map((w) => w.likes));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleaned = word.trim();
    if (cleaned.length < 2 || cleaned.length > 40) {
      setError('يُرجى كتابة كلمة عربية بين حرفين و40 حرفاً.');
      return;
    }
    if (hasInappropriateContent(`${cleaned} ${reason} ${author}`)) {
      setError('يُرجى كتابة كلمة مناسبة خالية من الروابط أو العبارات غير اللائقة.');
      return;
    }
    setSubmitting(true);
    try {
      const added = await addWordWallEntry({
        word: cleaned,
        reason,
        author,
      });
      onWordAdded(added);
      setSelected(added);
      setWord('');
      setReason('');
      setAuthor('');
    } catch (err) {
      console.error(err);
      setError('تعذر إضافة الكلمة حالياً، حاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (entry: WordWallRecord) => {
    onWordLiked(entry.id);
    if (selected?.id === entry.id) {
      setSelected({ ...entry, likes: entry.likes + 1 });
    }
    if (entry.source === 'cloud') {
      await likeWordWallEntry(entry.id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="المساحة الجماعية التفاعلية"
        title="جدار الكلمات «كلمات تجمعنا»"
        subtitle="اكتب كلمة عربية تحبها وشارك سبب اختيارك لها لتزدان بها سحابة الكلمات الجماعية."
        onBackHome={onBackHome}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Word Cloud Canvas */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-[#FDFBF6] border border-[#DFD3C0] p-8 sm:p-12 min-h-[380px] flex flex-wrap items-center justify-center gap-x-8 gap-y-5 lattice-pattern">
            {words.map((entry, idx) => {
              const weight = entry.likes / maxLikes;
              const sizeCls =
                weight > 0.8
                  ? 'text-5xl sm:text-6xl font-bold'
                  : weight > 0.55
                  ? 'text-4xl sm:text-5xl font-bold'
                  : weight > 0.35
                  ? 'text-3xl font-bold'
                  : 'text-2xl font-medium';
              const colorCls = PALETTE[idx % PALETTE.length];
              const isSelected = selected?.id === entry.id;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelected(entry)}
                  className={`font-display transition-transform duration-200 hover:scale-110 cursor-pointer ${sizeCls} ${colorCls} ${
                    isSelected ? 'underline decoration-[#B08A42] decoration-2 underline-offset-8' : ''
                  }`}
                >
                  {entry.word}
                </button>
              );
            })}
          </div>

          {selected && (
            <div className="bg-white border border-[#EDE5D8] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#4F5D3A] mb-1">
                  اختارها: {selected.author || 'زائر محب للعربية'}
                </div>
                <div className="font-display text-4xl font-bold text-[#6E2133]">
                  {selected.word}
                </div>
                {selected.reason && (
                  <p className="text-sm text-[#5C4F43] mt-1">{selected.reason}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleLike(selected)}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#6E2133] text-[#6E2133] text-xs font-semibold hover:bg-[#6E2133] hover:text-[#FBF8F3] transition-colors shrink-0 cursor-pointer"
              >
                <Heart className="w-4 h-4" />
                <span className="tabular-nums">أعجبتني ({selected.likes})</span>
              </button>
            </div>
          )}

          {/* Most Chosen Ranking */}
          <div className="bg-white border border-[#EDE5D8] p-6">
            <h3 className="font-display text-2xl font-bold text-[#231B16] mb-4">
              الكلمات الأكثر اختياراً ومحبة
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {sortedTop.slice(0, 6).map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className="text-right p-4 bg-[#FBF8F3] border border-[#EDE5D8] hover:border-[#B08A42] transition-colors flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <div className="text-xs text-[#817264] font-mono">
                      #{idx + 1}
                    </div>
                    <div className="font-display text-2xl font-bold text-[#6E2133]">
                      {item.word}
                    </div>
                  </div>
                  <div className="text-xs text-[#4F5D3A] tabular-nums font-semibold">
                    {item.likes} إعجاب
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Add Word Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-white border border-[#DFD3C0] p-6 sm:p-8 space-y-5"
        >
          <h3 className="font-display text-2xl font-bold text-[#231B16]">
            أضف كلمتك المفضلة
          </h3>

          <div>
            <label className="block text-xs font-semibold text-[#231B16] mb-1.5">
              الكلمة العربية *
            </label>
            <input
              type="text"
              required
              maxLength={40}
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="مثال: طمأنينة، وئام، سنا..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF8F3] border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#231B16] mb-1.5">
              اسمك (اختياري)
            </label>
            <input
              type="text"
              maxLength={60}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="مثال: أمل"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF8F3] border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#231B16] mb-1.5">
              سبب اختيارك لها (اختياري)
            </label>
            <textarea
              rows={3}
              maxLength={200}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="ما الشعور أو المعنى الذي تبعثه هذه الكلمة في نفسك؟"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF8F3] border border-[#DFD3C0] focus:border-[#6E2133] focus:outline-none resize-none"
            />
          </div>

          {error && (
            <div className="p-3 bg-[#6E2133]/10 text-xs text-[#6E2133]">{error}</div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#6E2133] text-[#FBF8F3] text-sm font-semibold hover:bg-[#541625] transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>إضافة إلى جدار الكلمات</span>
          </button>
        </form>
      </div>

      {/* All Visitor Comments & Words */}
      <section className="mt-14 pt-10 border-t border-[#DFD3C0]">
        <h3 className="font-display text-3xl font-bold text-[#6E2133] mb-6">
          جميع التعليقات والكلمات المشاركة ({words.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {words.map((entry) => (
            <article
              key={entry.id}
              className="bg-white border border-[#EDE5D8] p-6 flex flex-col justify-between hover:border-[#B08A42] transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h4 className="font-display text-3xl font-bold text-[#6E2133]">
                    {entry.word}
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleLike(entry)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#EDE5D8] text-xs text-[#6E2133] hover:bg-[#6E2133] hover:text-[#FBF8F3] hover:border-[#6E2133] transition-colors shrink-0 cursor-pointer"
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span className="tabular-nums">{entry.likes}</span>
                  </button>
                </div>
                {entry.reason && (
                  <p className="text-sm text-[#231B16] leading-relaxed">
                    {entry.reason}
                  </p>
                )}
              </div>
              <div className="mt-4 pt-3 border-t border-[#EDE5D8] flex items-center justify-between text-xs text-[#817264]">
                <span>{entry.author || 'زائر محب للعربية'}</span>
                <span>{formatArabicDate(entry.createdAtMs)}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
