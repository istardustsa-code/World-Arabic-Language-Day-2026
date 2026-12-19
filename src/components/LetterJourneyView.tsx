import { useEffect, useState } from 'react';
import { Loader2, SquareStop, Volume2 } from 'lucide-react';
import { ARABIC_LETTERS } from '../data/arabicLetters';
import { speakArabic, stopArabicSpeech } from '../lib/audio';
import { OrnamentHeader } from './OrnamentHeader';

interface LetterJourneyViewProps {
  onBackHome: () => void;
}

export function LetterJourneyView({ onBackHome }: LetterJourneyViewProps) {
  const [selectedLetter, setSelectedLetter] = useState(ARABIC_LETTERS[14]); // ض default!
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioError, setAudioError] = useState('');

  useEffect(() => {
    return () => stopArabicSpeech();
  }, []);

  const handleToggleAudio = () => {
    setAudioError('');
    if (isSpeaking || loadingAudio) {
      stopArabicSpeech();
      setIsSpeaking(false);
      setLoadingAudio(false);
      return;
    }
    const text = `حرف ${selectedLetter.name}. من كلماته: ${selectedLetter.words.map((w) => `${w.word}: ${w.meaning}`).join(' .. ')}`;
    void speakArabic(text, {
      style: 'letter',
      voice: 'Kore',
      onLoading: (loading) => setLoadingAudio(loading),
      onStart: () => setIsSpeaking(true),
      onEnd: () => {
        setIsSpeaking(false);
        setLoadingAudio(false);
      },
      onError: (msg) => {
        setIsSpeaking(false);
        setLoadingAudio(false);
        setAudioError(msg);
      },
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <OrnamentHeader
        kicker="جماليات الأبجدية"
        title="رحلة الحرف العربي"
        subtitle="اختر أي حرف من حروف الأبجدية الثمانية والعشرين لتتعرف على أشكاله المتصلة والمنفصلة، ولمسته الفنية، وأمثلة استخدامه."
        onBackHome={onBackHome}
      />

      {/* Interactive 28 Letters Grid */}
      <div className="grid grid-cols-7 sm:grid-cols-14 gap-2 mb-10">
        {ARABIC_LETTERS.map((item) => {
          const active = selectedLetter.letter === item.letter;
          return (
            <button
              key={item.letter}
              type="button"
              onClick={() => {
                stopArabicSpeech();
                setIsSpeaking(false);
                setLoadingAudio(false);
                setAudioError('');
                setSelectedLetter(item);
              }}
              className={`aspect-square flex items-center justify-center font-display text-2xl font-bold border transition-all cursor-pointer ${
                active
                  ? 'bg-[#6E2133] text-[#FBF8F3] border-[#6E2133] shadow-sm -translate-y-0.5'
                  : 'bg-white text-[#231B16] border-[#EDE5D8] hover:border-[#B08A42] hover:text-[#6E2133]'
              }`}
              title={item.name}
            >
              {item.letter}
            </button>
          );
        })}
      </div>

      {/* Selected Letter Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch animate-fade-up" key={selectedLetter.letter}>
        <div className="lg:col-span-5 bg-[#FDFBF6] border-2 border-[#B08A42]/60 p-8 sm:p-10 flex flex-col items-center justify-center text-center lattice-pattern">
          <div className="text-xs font-medium text-[#4F5D3A] mb-3">
            حرف {selectedLetter.name}
          </div>
          <div className="w-40 h-40 border border-[#B08A42] bg-white/90 rotate-45 flex items-center justify-center my-6 shadow-sm">
            <span className="-rotate-45 font-display text-8xl font-bold text-[#6E2133]">
              {selectedLetter.letter}
            </span>
          </div>
          <button
            type="button"
            onClick={handleToggleAudio}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-xs font-medium hover:bg-[#541625] cursor-pointer"
          >
            {loadingAudio ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>جارٍ تجهيز النطق الفصيح...</span>
              </>
            ) : isSpeaking ? (
              <>
                <SquareStop className="w-3.5 h-3.5" />
                <span>إيقاف النطق</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>استمع إلى النطق الفصيح</span>
              </>
            )}
          </button>
          {audioError && (
            <p className="mt-2 text-xs text-[#6E2133]">{audioError}</p>
          )}
          <p className="mt-6 text-xs sm:text-sm text-[#5C4F43] leading-relaxed max-w-sm">
            {selectedLetter.artNote}
          </p>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Four Positional Shapes */}
          <div className="bg-white border border-[#EDE5D8] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#231B16] mb-5">
              أشكال حرف {selectedLetter.name} في الكلمة
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              {[
                { label: 'منفصل', shape: selectedLetter.isolated },
                { label: 'أول الكلمة', shape: selectedLetter.initial },
                { label: 'وسط الكلمة', shape: selectedLetter.medial },
                { label: 'آخر الكلمة', shape: selectedLetter.final },
              ].map((pos) => (
                <div
                  key={pos.label}
                  className="bg-[#FBF8F3] border border-[#EDE5D8] py-5 px-3"
                >
                  <div className="font-display text-5xl font-bold text-[#6E2133] mb-2">
                    {pos.shape}
                  </div>
                  <div className="text-xs text-[#5C4F43]">{pos.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Example Words */}
          <div className="bg-white border border-[#EDE5D8] p-6 sm:p-8 flex-1">
            <h3 className="font-display text-2xl font-bold text-[#231B16] mb-5">
              كلمات تبدأ بحرف {selectedLetter.name}
            </h3>
            <div className="space-y-4">
              {selectedLetter.words.map((w) => (
                <div
                  key={w.word}
                  className="pb-4 border-b border-[#EDE5D8] last:border-b-0 last:pb-0"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-3xl font-bold text-[#6E2133]">
                      {w.word}
                    </span>
                    <span className="text-sm text-[#5C4F43]">— {w.meaning}</span>
                  </div>
                  <div className="mt-1.5 font-display italic text-lg text-[#4F5D3A]">
                    «{w.sentence}»
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
