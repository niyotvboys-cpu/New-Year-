import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Instagram,
  Loader2,
  MessageCircle,
  PlusCircle,
  Send,
  Share2,
  Sparkles,
} from 'lucide-react';
import { createWishInFirestore } from '../services/wishService';
import {
  buildInviteShareText,
  buildPersonalizedMessage,
  buildShareableUrl,
  copyToClipboard,
  validateSenderName,
} from '../utils/greetingUtils';
import { TRANSLATIONS, type AppLanguage } from '../utils/i18n';
import { LiquidNeonButton, LiquidNeonLink } from './LiquidNeonButton';

interface WishGeneratorProps {
  lang: AppLanguage;
  visibleAfterLaunch: boolean;
  onWishGenerated: (senderName: string) => void;
  onCelebrateBurst: () => void;
}

export function WishGenerator({
  lang,
  visibleAfterLaunch,
  onWishGenerated,
  onCelebrateBurst,
}: WishGeneratorProps) {
  const [nameInput, setNameInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedSender, setGeneratedSender] = useState<string | null>(null);
  const [generatedWishId, setGeneratedWishId] = useState<string | undefined>(undefined);
  const [copiedType, setCopiedType] = useState<'link' | 'instagram' | null>(null);
  const [showInstagramGuide, setShowInstagramGuide] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[lang].wish;
  const heroT = TRANSLATIONS[lang].hero;

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== 'undefined' && typeof navigator.share === 'function'
    );
  }, []);

  const shareUrl = generatedSender
    ? buildShareableUrl(generatedSender, generatedWishId, lang)
    : '';

  const inviteTextWithLink =
    generatedSender && shareUrl
      ? buildInviteShareText(generatedSender, shareUrl, lang)
      : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const validation = validateSenderName(nameInput, lang);
    if (!validation.valid) {
      setErrorMsg(validation.error);
      inputRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);
    setShareStatus(null);

    const personalizedMsg = buildPersonalizedMessage(validation.sanitized, lang);

    try {
      const created = await createWishInFirestore(
        validation.sanitized,
        personalizedMsg
      );

      setGeneratedSender(validation.sanitized);
      setGeneratedWishId(created.wishId);
      setCopiedType(null);
      setShowInstagramGuide(false);
      onWishGenerated(validation.sanitized);

      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 80);
    } catch {
      setErrorMsg(t.errorSaveFailed);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyInvite = async () => {
    if (!inviteTextWithLink) return;
    const ok = await copyToClipboard(inviteTextWithLink);
    if (ok) {
      setCopiedType('link');
      setShareStatus(t.statusInviteCopied);
      window.setTimeout(() => setCopiedType(null), 2600);
    } else {
      setShareStatus(t.statusCopyFailed);
    }
  };

  const handleCopyUrlOnly = async () => {
    if (!inviteTextWithLink) return;
    const ok = await copyToClipboard(inviteTextWithLink);
    if (ok) {
      setCopiedType('link');
      setShareStatus(t.statusLinkCopied);
      window.setTimeout(() => setCopiedType(null), 2600);
    } else {
      setShareStatus(t.statusCopyFailed);
    }
  };

  const handleWhatsAppClick = () => {
    if (!inviteTextWithLink) return;
    void copyToClipboard(inviteTextWithLink);
    setShareStatus(t.statusWhatsApp);
  };

  const handleFacebookClick = () => {
    if (!inviteTextWithLink) return;
    void copyToClipboard(inviteTextWithLink);
    setShareStatus(t.statusFacebook);
  };

  const handleInstagramShare = async () => {
    if (!inviteTextWithLink || !shareUrl) return;
    const ok = await copyToClipboard(inviteTextWithLink);
    setShowInstagramGuide(true);
    if (ok) {
      setCopiedType('instagram');
      setShareStatus(t.statusInstagram);
      window.setTimeout(() => setCopiedType(null), 2800);
    }
  };

  const handleNativeShare = async () => {
    if (!generatedSender || !inviteTextWithLink || !navigator.share) return;
    try {
      await navigator.share({
        title: `${generatedSender} — ${heroT.greetingLine1}`,
        text: inviteTextWithLink,
      });
      setShareStatus(t.statusNativeSuccess);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      setShareStatus(t.statusNativeFailed);
    }
  };

  const handleCreateAnother = () => {
    setGeneratedSender(null);
    setGeneratedWishId(undefined);
    setNameInput('');
    setErrorMsg(null);
    setCopiedType(null);
    setShowInstagramGuide(false);
    setShareStatus(null);
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  };

  const whatsappHref =
    generatedSender && shareUrl
      ? `https://wa.me/?text=${encodeURIComponent(inviteTextWithLink)}`
      : '#';

  const facebookHref =
    generatedSender && shareUrl
      ? `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(inviteTextWithLink)}`
      : '#';

  return (
    <section
      id="send-wish"
      className={`relative z-20 mx-auto w-full max-w-4xl px-4 pt-4 pb-14 transition-all duration-700 sm:px-6 lg:px-8 ${
        visibleAfterLaunch
          ? 'translate-y-0 opacity-100'
          : 'translate-y-6 opacity-0'
      }`}
    >
      <div className="glass-panel rounded-3xl p-6 sm:p-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-amber-300/90">
            {t.kicker}
          </p>
          <h2
            className="font-display gold-metallic-text mt-2 text-2xl font-extrabold tracking-wide sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            {t.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            {t.description}
          </p>
        </div>

        {/* Name Entry Send Box */}
        <form onSubmit={handleSubmit} noValidate className="mx-auto mt-8 max-w-xl">
          <label
            htmlFor="sender-name-input"
            className="mb-2 block text-left text-xs font-medium tracking-wider text-amber-200/90 sm:text-sm"
          >
            {t.nameLabel}
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <input
              ref={inputRef}
              id="sender-name-input"
              type="text"
              maxLength={40}
              disabled={isSubmitting}
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={t.namePlaceholder}
              aria-invalid={Boolean(errorMsg)}
              aria-describedby={errorMsg ? 'sender-name-error' : undefined}
              className="min-h-12 w-full flex-1 rounded-xl border border-amber-300/25 bg-[#040814]/85 px-4 py-3 text-base text-slate-100 placeholder:text-slate-400 transition-colors focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-300/30 disabled:opacity-60"
            />
            <LiquidNeonButton
              type="submit"
              variant="gold"
              particles
              disabled={isSubmitting}
              className="min-h-12 px-7 py-3 font-display text-sm font-extrabold tracking-widest"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {t.savingBtn}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {t.sendBtn}
                </>
              )}
            </LiquidNeonButton>
          </div>

          {errorMsg && (
            <p
              id="sender-name-error"
              role="alert"
              className="mt-2.5 text-left text-sm font-medium text-rose-300"
            >
              {errorMsg}
            </p>
          )}
        </form>

        {/* Generated Greeting & Share Suite */}
        {generatedSender && (
          <div
            ref={resultRef}
            className="mt-10 border-t border-amber-200/15 pt-8"
          >
            <div className="mx-auto max-w-2xl rounded-2xl border border-amber-300/30 bg-[#050a18]/85 p-6 text-center shadow-lg">
              <div className="mb-3 flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.18em] text-amber-300">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {t.generatedHeader}
              </div>

              {/* Displayed Personalized Greeting */}
              <div className="space-y-2 text-base leading-relaxed text-slate-100 sm:text-lg">
                <p className="font-semibold text-amber-100">
                  {heroT.greetingLine1}
                </p>
                <p>{heroT.greetingLine2}</p>
                <p className="font-display text-xl font-bold text-amber-100 sm:text-2xl">
                  {heroT.withLoveFrom}{' '}
                  <strong className="font-black text-amber-300 drop-shadow-[0_2px_12px_rgba(250,204,21,0.45)]">
                    {generatedSender}
                  </strong>
                  .
                </p>
              </div>

              {/* Shareable URL display */}
              <div className="mt-6 flex flex-col gap-2 rounded-xl border border-slate-700/80 bg-[#03050c]/90 p-3 sm:flex-row sm:items-center">
                <span className="truncate px-1 text-left font-mono text-xs text-slate-300 sm:flex-1 sm:text-sm">
                  {shareUrl}
                </span>
                <LiquidNeonButton
                  type="button"
                  variant="neon"
                  onClick={handleCopyUrlOnly}
                  className="min-h-10 px-4 py-2 text-xs font-semibold"
                >
                  {copiedType === 'link' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                      {t.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      {t.copyLink}
                    </>
                  )}
                </LiquidNeonButton>
              </div>

              {/* Social Sharing Buttons */}
              <div id="share" className="mt-6">
                <p className="mb-3 text-xs font-medium tracking-wider text-slate-400">
                  {t.shareHeading}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <LiquidNeonLink
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="emerald"
                    onClick={handleWhatsAppClick}
                    className="min-h-11 px-4 py-2.5 text-sm font-semibold"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                    WhatsApp
                  </LiquidNeonLink>

                  <LiquidNeonLink
                    href={facebookHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="blue"
                    onClick={handleFacebookClick}
                    className="min-h-11 px-4 py-2.5 text-sm font-semibold"
                  >
                    <Share2 className="h-4 w-4 text-blue-300" aria-hidden="true" />
                    Facebook
                  </LiquidNeonLink>

                  <LiquidNeonButton
                    type="button"
                    variant="instagram"
                    onClick={handleInstagramShare}
                    className="min-h-11 px-4 py-2.5 text-sm font-semibold"
                  >
                    <Instagram className="h-4 w-4 text-pink-300" aria-hidden="true" />
                    {copiedType === 'instagram' ? t.copiedForIg : 'Instagram'}
                  </LiquidNeonButton>

                  <LiquidNeonButton
                    type="button"
                    variant="neon"
                    onClick={handleCopyInvite}
                    className="min-h-11 px-4 py-2.5 text-sm font-semibold"
                  >
                    {copiedType === 'link' ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                        {t.inviteCopied}
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-amber-300" aria-hidden="true" />
                        {t.copyInvite}
                      </>
                    )}
                  </LiquidNeonButton>

                  {canNativeShare && (
                    <LiquidNeonButton
                      type="button"
                      variant="gold"
                      particles
                      onClick={handleNativeShare}
                      className="min-h-11 px-4 py-2.5 text-sm font-bold"
                    >
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                      {t.shareNow}
                    </LiquidNeonButton>
                  )}
                </div>

                {shareStatus && (
                  <p role="status" className="mt-3 text-xs font-medium text-amber-200 sm:text-sm">
                    {shareStatus}
                  </p>
                )}

                {showInstagramGuide && (
                  <div className="mt-4 rounded-xl border border-pink-300/25 bg-[#0b1024]/90 p-4 text-left text-xs leading-relaxed text-slate-200 sm:text-sm">
                    <p className="font-semibold text-pink-200">{t.igGuideTitle}</p>
                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-300">
                      <li>{t.igStep1}</li>
                      <li>{t.igStep2}</li>
                      <li>{t.igStep3}</li>
                    </ol>
                  </div>
                )}
              </div>

              {/* Secondary Actions */}
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3 border-t border-slate-800/80 pt-5">
                <LiquidNeonButton
                  type="button"
                  variant="neon"
                  particles
                  onClick={onCelebrateBurst}
                  className="min-h-11 px-4 py-2.5 text-sm font-semibold text-amber-100"
                >
                  <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  {t.launchBurst}
                </LiquidNeonButton>

                <LiquidNeonButton
                  type="button"
                  variant="ghost"
                  onClick={handleCreateAnother}
                  className="min-h-11 px-4 py-2.5 text-sm font-semibold"
                >
                  <PlusCircle className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  {t.createAnother}
                </LiquidNeonButton>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
