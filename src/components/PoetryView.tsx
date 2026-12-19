import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Loader2, RotateCcw, SquareStop, Volume2, XCircle } from 'lucide-react';
import { FESTIVAL_IMAGES } from '../data/festivalContent';
import { speakArabic, stopArabicSpeech, type ArabicVoiceName } from '../lib/audio';
import { OrnamentHeader } from './OrnamentHeader';
import { SafeImage } from './SafeImage';
import type { PoemRecord } from '../types';

interface PoetryViewProps {
  poems: PoemRecord[];
  onBackHome: () => void;
}

export function PoetryView({ poems, onBackHome }: PoetryViewProps) {
  const [category, setCategory] = useState('الكل');
  const [selectedId, setSelectedId] = useState<string>(poems[0]?.id || '');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [voice, setVoice] = useState<ArabicVoiceName>('Charon');
  const [audioError, setAudioError] = useState('');
  const [mode, setMode] = useState<'diwan' | 'complete'>('diwan');

  // Complete the verse game state
  const [gameIdx, setGameIdx] = useState(0);
  const [pickedAjuz, setPickedAjuz] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const categories = useMemo(
    () => ['الكل', ...Array.from(new Set(poems.map((p) => p.category)))],
    [poems]
  );

  const filtered = useMemo(
    () => poems.filter((p) => category === 'الكل' || p.category === category),
    [poems, category]
  );

  const activePoem =
    poems.find((p) => p.id === selectedId) || filtered[0] || poems[0];

  const gamePoem = poems[gameIdx] || poems[0];
  const ajuzOptions = useMemo(() => {
    if (!gamePoem) return [];
    const distractors = poems
      .filter((p) => p.id !== gamePoem.id && p.ajuz !== gamePoem.ajuz)
      .slice(0, 3)
      .map((p) => p.ajuz);
    const list = [gamePoem.ajuz, ...distractors];
    // Deterministic shuffle based on gameIdx so choices don't flicker
    return list.sort((a, b) => ((a.length + gameIdx) % 7) - ((b.length + gameIdx) % 7));
  }, [gamePoem, poems, gameIdx]);

  useEffect(() => {
    return () => stopArabicSpeech();
  }, []);

  const handleToggleRecite = (poem: PoemRecord) => {
    setAudioError('');
    if (speakingId === poem.id || loadingId === poem.id) {
      stopArabicSpeech();
      setSpeakingId(null);
      setLoadingId(null);
      return;
    }
    const text = `${poem.title}، للشاعر ${poem.poet}. ${poem.verses.replace(/\n+/g, ' .. ')}`;
    void speakArabic(text, {
      style: 'poem',
      voice,
      onLoading: (loading) => setLoadingId(loading ? poem.id : null),
      onStart: () => setSpeakingId(poem.id),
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="المختارات الأدبية الموثّقة"
        title="ديوان الشعر العربي"
        subtitle="صفحات أدبية مستوحاة من الدواوين والمخطوطات العربية، تحتفي بالقصائد الموثّقة في حب العربية والوطن والحكمة والجمال."
        onBackHome={onBackHome}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EDE5D8] pb-4 mb-8">
        <div className="inline-flex bg-[#F5EFE6] p-1 border border-[#EDE5D8]">
          <button
            type="button"
            onClick={() => setMode('diwan')}
            className={`px-5 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
              mode === 'diwan'
                ? 'bg-[#6E2133] text-[#FBF8F3]'
                : 'text-[#5C4F43] hover:text-[#231B16]'
            }`}
          >
            صفحات الديوان ({poems.length})
          </button>
          <button
            type="button"
            onClick={() => {
              stopArabicSpeech();
              setSpeakingId(null);
              setMode('complete');
            }}
            className={`px-5 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors ${
              mode === 'complete'
                ? 'bg-[#6E2133] text-[#FBF8F3]'
                : 'text-[#5C4F43] hover:text-[#231B16]'
            }`}
          >
            أكمل البيت الشعري
          </button>
        </div>

        {mode === 'diwan' && (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
                  category === cat
                    ? 'bg-[#4F5D3A] text-[#FBF8F3] border-[#4F5D3A]'
                    : 'bg-white text-[#5C4F43] border-[#EDE5D8] hover:border-[#B08A42]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === 'diwan' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Index of Poems */}
          <div className="lg:col-span-4 space-y-2 max-h-[680px] overflow-y-auto pl-1">
            {filtered.map((p) => {
              const active = activePoem?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    stopArabicSpeech();
                    setSpeakingId(null);
                    setSelectedId(p.id);
                  }}
                  className={`w-full text-right p-4 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#231B16] text-[#FBF8F3] border-[#231B16]'
                      : 'bg-white text-[#231B16] border-[#EDE5D8] hover:border-[#B08A42]'
                  }`}
                >
                  <div
                    className={`text-xs mb-1 ${
                      active ? 'text-[#D7BE83]' : 'text-[#4F5D3A]'
                    }`}
                  >
                    {p.poet} · {p.era}
                  </div>
                  <div className="font-display text-xl font-bold leading-snug">
                    {p.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Manuscript Reading Page */}
          {activePoem && (
            <div className="lg:col-span-8 bg-[#FDFBF6] border-2 border-[#B08A42]/60 p-8 sm:p-12 shadow-sm relative">
              <div className="border border-[#EDE5D8] p-6 sm:p-10 bg-white/80">
                <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#5C4F43] mb-6">
                  <span>
                    {activePoem.category} · {activePoem.era}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex border border-[#DFD3C0] text-[11px]">
                      <button
                        type="button"
                        onClick={() => {
                          stopArabicSpeech();
                          setSpeakingId(null);
                          setLoadingId(null);
                          setVoice('Charon');
                        }}
                        className={`px-2.5 py-1.5 cursor-pointer transition-colors ${
                          voice === 'Charon'
                            ? 'bg-[#231B16] text-[#FBF8F3] font-semibold'
                            : 'text-[#5C4F43] hover:text-[#231B16]'
                        }`}
                      >
                        جهوري
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          stopArabicSpeech();
                          setSpeakingId(null);
                          setLoadingId(null);
                          setVoice('Kore');
                        }}
                        className={`px-2.5 py-1.5 cursor-pointer transition-colors ${
                          voice === 'Kore'
                            ? 'bg-[#231B16] text-[#FBF8F3] font-semibold'
                            : 'text-[#5C4F43] hover:text-[#231B16]'
                        }`}
                      >
                        دافئ
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleRecite(activePoem)}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#6E2133] text-[#FBF8F3] text-xs font-medium hover:bg-[#541625] transition-colors cursor-pointer"
                    >
                      {loadingId === activePoem.id ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>جارٍ تجهيز الإلقاء...</span>
                        </>
                      ) : speakingId === activePoem.id ? (
                        <>
                          <SquareStop className="w-3.5 h-3.5" />
                          <span>إيقاف الإلقاء</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>استمع بإلقاء فصيح</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                {audioError && (
                  <p className="mb-4 text-xs text-[#6E2133] text-center">{audioError}</p>
                )}

                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#6E2133] text-center">
                  {activePoem.title}
                </h2>
                <div className="text-center text-sm text-[#4F5D3A] font-medium mt-2">
                  {activePoem.poet}
                </div>

                <div className="ornament-rule my-7 max-w-sm mx-auto" aria-hidden="true">
                  <span className="inline-block w-2 h-2 rotate-45 bg-[#B08A42]" />
                </div>

                <div className="font-display text-2xl sm:text-[28px] leading-[2.1] text-[#231B16] text-center whitespace-pre-line py-2">
                  {activePoem.verses}
                </div>

                <div className="mt-10 pt-6 border-t border-[#EDE5D8] grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  <div className="sm:col-span-3 h-24 overflow-hidden border border-[#EDE5D8]">
                    <SafeImage
                      src={FESTIVAL_IMAGES.poetry}
                      alt={activePoem.poet}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="sm:col-span-9">
                    <div className="text-xs font-semibold text-[#6E2133] mb-1">
                      نبذة عن الشاعر: {activePoem.poet}
                    </div>
                    <p className="text-xs sm:text-sm text-[#5C4F43] leading-relaxed">
                      {activePoem.poetBio}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="max-w-2xl mx-auto bg-white border border-[#DFD3C0] p-8 sm:p-10">
          <div className="flex items-center justify-between text-xs text-[#5C4F43] mb-6">
            <span>مسابقة: أكمل البيت الشعري</span>
            <span className="tabular-nums font-semibold text-[#6E2133]">
              البيت {gameIdx + 1} / {poems.length} · النقاط: {score}
            </span>
          </div>

          <div className="text-center py-4 bg-[#FDFBF6] border border-[#EDE5D8] px-5 mb-6">
            <div className="text-xs text-[#4F5D3A] mb-3">
              للشاعر: {gamePoem.poet}
            </div>
            <div className="font-display text-2xl sm:text-3xl font-bold text-[#231B16]">
              {gamePoem.sadr}
            </div>
            <div className="font-display text-xl text-[#B08A42] mt-2">
              .........................
            </div>
          </div>

          <div className="space-y-3">
            {ajuzOptions.map((opt, idx) => {
              const isCorrect = opt === gamePoem.ajuz;
              const isPicked = pickedAjuz === opt;
              let cls = 'bg-[#FBF8F3] border-[#EDE5D8] hover:border-[#B08A42] text-[#231B16]';
              if (pickedAjuz !== null) {
                if (isCorrect) cls = 'bg-[#4F5D3A]/10 border-[#4F5D3A] text-[#231B16] font-bold';
                else if (isPicked) cls = 'bg-[#6E2133]/10 border-[#6E2133] text-[#6E2133]';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={pickedAjuz !== null}
                  onClick={() => {
                    setPickedAjuz(opt);
                    if (opt === gamePoem.ajuz) setScore((s) => s + 1);
                  }}
                  className={`w-full text-right font-display text-xl px-5 py-3.5 border transition-colors flex items-center justify-between cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span>{opt}</span>
                  {pickedAjuz !== null && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-[#4F5D3A] shrink-0" />
                  )}
                  {pickedAjuz !== null && isPicked && !isCorrect && (
                    <XCircle className="w-4 h-4 text-[#6E2133] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {pickedAjuz !== null && (
            <div className="mt-6 pt-5 border-t border-[#EDE5D8] flex items-center justify-between gap-4">
              <span className="text-xs text-[#5C4F43]">
                {pickedAjuz === gamePoem.ajuz
                  ? 'أحسنت! إجابة دقيقة ومطابقة لأصل القصيدة.'
                  : `الصواب: ${gamePoem.ajuz}`}
              </span>
              {gameIdx < poems.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setGameIdx((i) => i + 1);
                    setPickedAjuz(null);
                  }}
                  className="px-5 py-2 bg-[#6E2133] text-[#FBF8F3] text-xs font-semibold cursor-pointer"
                >
                  البيت التالي
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setGameIdx(0);
                    setPickedAjuz(null);
                    setScore(0);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#4F5D3A] text-[#FBF8F3] text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة اللعبة</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
