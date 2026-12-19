import { ArrowRight } from 'lucide-react';

interface OrnamentHeaderProps {
  kicker: string;
  title: string;
  subtitle?: string;
  onBackHome?: () => void;
}

export function OrnamentHeader({
  kicker,
  title,
  subtitle,
  onBackHome,
}: OrnamentHeaderProps) {
  return (
    <div className="mb-10 animate-fade-up">
      {onBackHome && (
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#5C4F43] hover:text-[#6E2133] transition-colors mb-5 cursor-pointer"
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span>العودة إلى الرئيسية</span>
        </button>
      )}
      <div className="text-xs font-medium text-[#4F5D3A] tracking-wide mb-2">
        {kicker}
      </div>
      <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#231B16] font-bold leading-tight [text-wrap:balance]">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-3 text-sm sm:text-base text-[#5C4F43] max-w-3xl leading-relaxed">
          {subtitle}
        </p>
      )}
      <div className="ornament-rule mt-6 max-w-md" aria-hidden="true">
        <span className="inline-block w-2 h-2 rotate-45 bg-[#B08A42]" />
      </div>
    </div>
  );
}
