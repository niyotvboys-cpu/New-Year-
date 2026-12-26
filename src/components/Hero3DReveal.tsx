import { useState } from 'react';
import { Globe, RotateCcw, Send } from 'lucide-react';
import { TRANSLATIONS, type AppLanguage } from '../utils/i18n';
import { LiquidNeonButton } from './LiquidNeonButton';

interface Hero3DRevealProps {
  lang: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  revealReady: boolean;
  incomingSender: string | null;
  incomingMessage: string | null;
  onReplay: () => void;
  onScrollToWish: () => void;
}

export function Hero3DReveal({
  lang,
  onChangeLanguage,
  revealReady,
  incomingSender,
  incomingMessage,
  onReplay,
  onScrollToWish,
}: Hero3DRevealProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const t = TRANSLATIONS[lang].hero;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 12).toFixed(2)),
      ry: Number((px * 14).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <section
      id="celebrate"
      className="relative z-20 mx-auto flex w-full max-w-5xl flex-col items-center justify-center px-4 pt-8 pb-8 text-center sm:px-6 sm:pt-12 lg:px-8"
    >
      {/* Language Switcher: English | Ikinyarwanda */}
      <div
        role="group"
        aria-label="Language selector"
        className="mb-6 inline-flex items-center gap-2 rounded-2xl border border-amber-200/20 bg-[#050a18]/75 p-1.5 backdrop-blur-md"
      >
        <Globe className="ml-2 h-4 w-4 text-amber-300" aria-hidden="true" />
        <LiquidNeonButton
          type="button"
          variant={lang === 'en' ? 'gold' : 'ghost'}
          onClick={() => onChangeLanguage('en')}
          aria-pressed={lang === 'en'}
          className="min-h-9 rounded-xl px-4 py-1.5 text-xs font-bold"
        >
          English
        </LiquidNeonButton>
        <LiquidNeonButton
          type="button"
          variant={lang === 'rw' ? 'gold' : 'ghost'}
          onClick={() => onChangeLanguage('rw')}
          aria-pressed={lang === 'rw'}
          className="min-h-9 rounded-xl px-4 py-1.5 text-xs font-bold"
        >
          Ikinyarwanda
        </LiquidNeonButton>
      </div>

      {/* Incoming Personalized Sender Banner when visited via shared link */}
      {incomingSender && (
        <div className="glass-panel mb-6 w-full max-w-2xl rounded-2xl px-6 py-5 text-center transition-all duration-300">
          <p className="text-xs font-medium tracking-[0.18em] text-amber-300/90">
            {t.personalWishKicker}
          </p>
          {incomingMessage && lang === 'en' ? (
            <div className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-100 sm:text-base">
              <p className="font-semibold text-amber-100">{t.greetingLine1}</p>
              <p>{t.greetingLine2}</p>
              <p className="pt-1 font-display text-xl font-bold text-amber-100 sm:text-2xl">
                {t.withLoveFrom}{' '}
                <strong className="font-black text-amber-300 drop-shadow-[0_2px_12px_rgba(250,204,21,0.45)]">
                  {incomingSender}
                </strong>
                .
              </p>
            </div>
          ) : (
            <div className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-100 sm:text-base">
              <p className="text-base font-semibold text-amber-100 sm:text-lg">
                {t.greetingLine1}
              </p>
              <p className="text-slate-200">{t.greetingLine2}</p>
              <p className="pt-1 font-display text-xl font-bold text-amber-100 sm:text-2xl">
                {t.withLoveFrom}{' '}
                <strong className="font-black text-amber-300 drop-shadow-[0_2px_12px_rgba(250,204,21,0.45)]">
                  {incomingSender}
                </strong>
                .
              </p>
            </div>
          )}
        </div>
      )}

      {/* Synchronized 3D Golden Reveal Stage (launches automatically on page load) */}
      <div className="flex w-full flex-col items-center">
        <div
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="year-3d-stage w-full py-2 sm:py-4"
        >
          <div
            className={`year-3d-card mx-auto flex max-w-4xl flex-col items-center ${
              revealReady ? 'reveal-3d-enter opacity-100' : 'opacity-0'
            }`}
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <p className="mb-3 text-xs font-semibold tracking-[0.28em] text-amber-200/90 sm:text-sm">
              {t.brandSubtitle}
            </p>

            <h1
              className="text-3d-gold text-center text-3xl leading-[1.08] font-black tracking-wide sm:text-5xl md:text-6xl lg:text-[4.5rem]"
              style={{ textWrap: 'balance' }}
            >
              {t.headlineTop}
              <span className="mt-2 block text-6xl tracking-[0.12em] sm:text-8xl md:text-9xl">
                2027
              </span>
            </h1>

            {incomingSender && (
              <p className="mt-4 font-display text-lg font-semibold text-amber-100 sm:text-2xl">
                <strong className="font-black text-amber-300 drop-shadow-[0_2px_12px_rgba(250,204,21,0.45)]">
                  {incomingSender}
                </strong>{' '}
                {t.wantsToWishSuffix}
              </p>
            )}

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Interactive Celebration Controls (Liquid Glass & Neon upgraded) */}
        <div
          className={`mt-6 flex flex-wrap items-center justify-center gap-3 transition-all duration-700 sm:gap-4 ${
            revealReady ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
        >
          <LiquidNeonButton
            type="button"
            variant="gold"
            particles
            onClick={onReplay}
            className="min-h-11 px-6 py-3 text-sm font-bold"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t.replayFireworks}
          </LiquidNeonButton>

          <LiquidNeonButton
            type="button"
            variant="neon"
            onClick={onScrollToWish}
            className="min-h-11 px-6 py-3 text-sm font-semibold"
          >
            <Send className="h-4 w-4 text-amber-300" aria-hidden="true" />
            {t.sendYourFriends}
          </LiquidNeonButton>
        </div>
      </div>
    </section>
  );
}
