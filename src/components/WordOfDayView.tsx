import { useEffect, useState } from 'react';
import { Loader2, SquareStop, Volume2 } from 'lucide-react';
import { speakArabic, stopArabicSpeech } from '../lib/audio';
import { OrnamentHeader } from './OrnamentHeader';
import type { WordOfDayRecord } from '../types';

interface WordOfDayViewProps {
  words: WordOfDayRecord[];
  onBackHome: () => void;
}

export function WordOfDayView({ words, onBackHome }: WordOfDayViewProps) {
  const todayKey = new Date().toISOString().slice(0, 10);
  const featured = words.find((w) => w.dateKey === todayKey) || words[0];
  const archive = words.filter((w) => w.id !== featured?.id);

  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState('');

  useEffect(() => {
    return () => stopArabicSpeech();
  }, []);

  if (!featured) return null;

  const handleToggleWord = (item: WordOfDayRecord) => {
    setAudioError('');
    if (speakingId === item.id || loadingId === item.id) {
      stopArabicSpeech();
      setSpeakingId(null);
      setLoadingId(null);
      return;
    }
    const text = `${item.word}. معناها: ${item.meaning}. مثال في جملة: ${item.example}`;
    void speakArabic(text, {
      style: 'word',
      voice: 'Kore',
      onLoading: (loading) => setLoadingId(loading ? item.id : null),
      onStart: () => setSpeakingId(item.id),
      onEnd: () => {
        setSpeakingId(null);
        setLoadingId(null);
      },
      onError: (msg) => {
        setSpeakingId(null);
        setLoadingId(null);
        setAudioError(msg);
      },
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="إشراقة لغوية متجددة"
        title="كلمة اليوم"
        subtitle="كل يوم نحتفي بكلمة عربية أصيلة بمعناها ومرادفها وضدها وأصلها المعجمي ومثالها التطبيقي."
        onBackHome={onBackHome}
      />

      <div className="bg-[#FDFBF6] border-2 border-[#B08A42]/70 p-8 sm:p-12 text-center mb-12 lattice-pattern">
        <div className="text-xs font-medium text-[#4F5D3A] mb-3">
          {featured.dateKey || 'اليوم العالمي للغة العربية 2026'}
        </div>
        <h2 className="font-display text-6xl sm:text-7xl font-bold text-[#6E2133] mb-4">
          {featured.word}
        </h2>
        <p className="text-base sm:text-lg text-[#231B16] max-w-2xl mx-auto leading-relaxed mb-6">
          {featured.meaning}
        </p>

        <button
          type="button"
          onClick={() => handleToggleWord(featured)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold hover:bg-[#541625] mb-3 cursor-pointer"
        >
          {loadingId === featured.id ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>جارٍ تجهيز النطق الفصيح...</span>
            </>
          ) : speakingId === featured.id ? (
            <>
              <SquareStop className="w-4 h-4" />
              <span>إيقاف الصوت</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" />
              <span>استمع إلى الكلمة بصوت فصيح</span>
            </>
          )}
        </button>

        {audioError && (
          <p className="mb-4 text-xs text-[#6E2133]">{audioError}</p>
        )}

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-right bg-white border border-[#EDE5D8] p-6">
          <div>
            <div className="text-xs text-[#817264] mb-1">المرادف</div>
            <div className="text-sm font-semibold text-[#231B16]">{featured.synonym}</div>
          </div>
          <div>
            <div className="text-xs text-[#817264] mb-1">الضد</div>
            <div className="text-sm font-semibold text-[#231B16]">{featured.antonym}</div>
          </div>
          <div>
            <div className="text-xs text-[#817264] mb-1">الأصل اللغوي</div>
            <div className="text-sm text-[#5C4F43]">{featured.origin}</div>
          </div>
        </div>

        <div className="mt-6 font-display italic text-2xl text-[#4F5D3A]">
          «{featured.example}»
        </div>
      </div>

      {archive.length > 0 && (
        <div>
          <h3 className="font-display text-2xl font-bold text-[#231B16] mb-5">
            أرشيف الكلمات المختارة
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {archive.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#EDE5D8] p-6"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-display text-3xl font-bold text-[#6E2133]">
                    {item.word}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-[#817264]">
                      {item.dateKey}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleWord(item)}
                      aria-label={`استمع إلى كلمة ${item.word}`}
                      className="p-1.5 text-[#6E2133] hover:bg-[#F5EFE6] transition-colors cursor-pointer"
                    >
                      {loadingId === item.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : speakingId === item.id ? (
                        <SquareStop className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[#231B16] leading-relaxed mb-3">
                  {item.meaning}
                </p>
                <div className="text-xs text-[#5C4F43] space-y-1">
                  <div>
                    <strong>المرادف:</strong> {item.synonym} · <strong>الضد:</strong> {item.antonym}
                  </div>
                  <div className="text-[#4F5D3A] font-display italic text-base pt-1">
                    «{item.example}»
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
