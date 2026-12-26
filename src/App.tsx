import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import {
  FireworksCanvas,
  type FireworksCanvasHandle,
} from './components/FireworksCanvas';
import { FloatingEmojis } from './components/FloatingEmojis';
import { Hero3DReveal } from './components/Hero3DReveal';
import { LiquidNeonButton } from './components/LiquidNeonButton';
import { WishGenerator } from './components/WishGenerator';
import {
  fetchWishById,
  incrementWishViews,
} from './services/wishService';
import { celebrationAudio } from './utils/celebrationAudio';
import {
  readIncomingSenderFromUrl,
  readIncomingWishIdFromUrl,
} from './utils/greetingUtils';
import {
  readInitialLanguage,
  TRANSLATIONS,
  type AppLanguage,
} from './utils/i18n';

export default function App() {
  const fireworksRef = useRef<FireworksCanvasHandle | null>(null);
  const [revealReady, setRevealReady] = useState(false);
  const [lang, setLang] = useState<AppLanguage>(() => readInitialLanguage());
  const langRef = useRef(lang);
  langRef.current = lang;

  const [incomingSender, setIncomingSender] = useState<string | null>(() =>
    readIncomingSenderFromUrl()
  );
  const [incomingMessage, setIncomingMessage] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  const handleLanguageChange = (nextLang: AppLanguage) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem('emmiwee_lang', nextLang);
    } catch {
      // Ignore storage errors
    }
    celebrationAudio.unlockAudio(false, nextLang);
    celebrationAudio.playKidsHappyNewYear(nextLang);
  };

  // Load persisted Firestore wish when opened via ?w=<wishId>
  useEffect(() => {
    const wishId = readIncomingWishIdFromUrl();
    if (!wishId) return;

    let cancelled = false;
    fetchWishById(wishId)
      .then((wish) => {
        if (!cancelled && wish) {
          setIncomingSender(wish.senderName);
          setIncomingMessage(wish.message);
          void incrementWishViews(wishId);
        }
      })
      .catch(() => {
        // Fallback smoothly to ?from= param if Firestore read fails
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Automatically launch 2027 fireworks + 3D reveal + Happy New Year songs & kids' voices on entry
  useEffect(() => {
    const startTimer = window.setTimeout(() => {
      celebrationAudio.startCelebrationMusic();
      fireworksRef.current?.launchGrandFinale(() => {
        setRevealReady(true);
        celebrationAudio.playKidsHappyNewYear(langRef.current);
      });
    }, 120);

    // Unlock Web Audio & kids' voices on first gesture if browser paused initial autoplay
    const handleFirstGesture = () => {
      celebrationAudio.unlockAudio(true, langRef.current);
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    return () => {
      window.clearTimeout(startTimer);
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
      celebrationAudio.dispose();
    };
  }, []);

  const handleReplay = () => {
    setRevealReady(false);
    celebrationAudio.unlockAudio(false, lang);
    window.setTimeout(() => {
      fireworksRef.current?.launchGrandFinale(() => {
        setRevealReady(true);
        celebrationAudio.playKidsHappyNewYear(lang);
      });
    }, 60);
  };

  const handleScrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCelebrateBurst = () => {
    celebrationAudio.unlockAudio(false, lang);
    fireworksRef.current?.launchGiftBurst();
  };

  return (
    <div className="relative min-h-screen w-full text-slate-100">
      {/* Interactive Starfield, Fireworks & Confetti Canvas (always active on entry) */}
      <FireworksCanvas
        ref={fireworksRef}
        celebrationActive
        onSkyTap={() => {
          celebrationAudio.unlockAudio(true, langRef.current);
        }}
      />

      {/* Floating Celebration Emojis */}
      <FloatingEmojis active />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-amber-200/10 bg-[#03050c]/75 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#celebrate"
            onClick={(e) => {
              e.preventDefault();
              handleScrollToSection('celebrate');
            }}
            className="font-display gold-metallic-text text-lg font-extrabold tracking-wider whitespace-nowrap shrink-0 sm:text-xl"
          >
            Emmi Wee
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex"
          >
            <a
              href="#celebrate"
              onClick={(e) => {
                e.preventDefault();
                handleScrollToSection('celebrate');
              }}
              className="transition-colors hover:text-amber-200 whitespace-nowrap shrink-0"
            >
              {t.nav.celebrate}
            </a>
            <a
              href="#send-wish"
              onClick={(e) => {
                e.preventDefault();
                handleScrollToSection('send-wish');
              }}
              className="transition-colors hover:text-amber-200 whitespace-nowrap shrink-0"
            >
              {t.nav.sendWish}
            </a>
            <a
              href="#toast"
              onClick={(e) => {
                e.preventDefault();
                handleScrollToSection('toast');
              }}
              className="transition-colors hover:text-amber-200 whitespace-nowrap shrink-0"
            >
              {t.nav.toast2027}
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <LiquidNeonButton
            type="button"
            variant="neon"
            onClick={() => handleScrollToSection('send-wish')}
            className="min-h-9 px-3.5 py-1.5 text-xs font-semibold"
          >
            <Send className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span>{t.nav.ctaSendFriends}</span>
          </LiquidNeonButton>
        </div>
      </header>

      {/* Main Content Wrapper (pointer-events-none lets empty sky clicks launch fireworks) */}
      <main className="pointer-events-none relative z-20">
        <div className="[&_.glass-panel]:pointer-events-auto [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto [&_form]:pointer-events-auto">
          <Hero3DReveal
            lang={lang}
            onChangeLanguage={handleLanguageChange}
            revealReady={revealReady}
            incomingSender={incomingSender}
            incomingMessage={incomingMessage}
            onReplay={handleReplay}
            onScrollToWish={() => handleScrollToSection('send-wish')}
          />

          {/* Send Box appears smoothly right after New Year launch */}
          <WishGenerator
            lang={lang}
            visibleAfterLaunch={revealReady}
            onWishGenerated={handleCelebrateBurst}
            onCelebrateBurst={handleCelebrateBurst}
          />

          {/* 2027 Editorial Toast Section */}
          <section
            id="toast"
            className="mx-auto w-full max-w-5xl px-4 pt-6 pb-20 sm:px-6 lg:px-8"
          >
            <div className="glass-panel rounded-3xl p-6 sm:p-10">
              <div className="flex flex-col justify-between gap-4 border-b border-amber-200/15 pb-6 md:flex-row md:items-end">
                <div>
                  <p className="text-xs font-semibold tracking-[0.22em] text-amber-300/90">
                    {t.toast.kicker}
                  </p>
                  <h2
                    className="font-display gold-metallic-text mt-2 text-2xl font-bold sm:text-3xl"
                    style={{ textWrap: 'balance' }}
                  >
                    {t.toast.heading}
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-slate-300">
                  {t.toast.subtitle}
                </p>
              </div>

              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {t.toast.pillars.map((pillar) => (
                  <div
                    key={pillar.number}
                    className="rounded-2xl border border-amber-200/15 bg-[#050a18]/65 p-6 transition-colors hover:border-amber-300/35"
                  >
                    <p className="font-mono-nums text-xs font-semibold tracking-wider text-amber-300">
                      {pillar.number}
                    </p>
                    <h3 className="font-display mt-2 text-lg font-bold text-amber-100">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer with exact required Emmi Wee copyright */}
      <footer className="relative z-20 border-t border-amber-200/10 bg-[#03050c]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div className="flex items-center gap-3 text-xs text-slate-400 sm:text-sm">
            <span className="font-display font-bold text-amber-200">Emmi Wee</span>
            <span aria-hidden="true">·</span>
            <span>{t.footer.tagline}</span>
          </div>
          <p className="text-sm font-medium tracking-wide text-amber-200/90">
            © Emmi Wee
          </p>
        </div>
      </footer>
    </div>
  );
}
