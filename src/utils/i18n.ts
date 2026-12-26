export type AppLanguage = 'en' | 'rw';

export interface Translations {
  nav: {
    celebrate: string;
    sendWish: string;
    toast2027: string;
    ctaSendFriends: string;
  };
  hero: {
    brandSubtitle: string;
    personalWishKicker: string;
    greetingLine1: string;
    greetingLine2: string;
    withLoveFrom: string;
    wantsToWishSuffix: string;
    headlineTop: string;
    subtitle: string;
    replayFireworks: string;
    sendYourFriends: string;
  };
  wish: {
    kicker: string;
    title: string;
    description: string;
    nameLabel: string;
    namePlaceholder: string;
    sendBtn: string;
    savingBtn: string;
    generatedHeader: string;
    copyLink: string;
    copied: string;
    shareHeading: string;
    copiedForIg: string;
    copyInvite: string;
    inviteCopied: string;
    shareNow: string;
    igGuideTitle: string;
    igStep1: string;
    igStep2: string;
    igStep3: string;
    launchBurst: string;
    createAnother: string;
    statusLinkCopied: string;
    statusInviteCopied: string;
    statusCopyFailed: string;
    statusWhatsApp: string;
    statusFacebook: string;
    statusInstagram: string;
    statusNativeSuccess: string;
    statusNativeFailed: string;
    errorSaveFailed: string;
    errorEmptyName: string;
    errorShortName: string;
    errorLongName: string;
    errorInvalidName: string;
  };
  toast: {
    kicker: string;
    heading: string;
    subtitle: string;
    pillars: Array<{ number: string; title: string; description: string }>;
  };
  footer: {
    tagline: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  en: {
    nav: {
      celebrate: 'Celebrate',
      sendWish: 'Send Wish',
      toast2027: '2027 Toast',
      ctaSendFriends: 'Send Your Friends',
    },
    hero: {
      brandSubtitle: 'Happy New Year 2027 – Emmi Wee',
      personalWishKicker: 'Personal New Year Wish',
      greetingLine1: 'Happy New Year 2027! 🎆✨',
      greetingLine2: 'Wishing you happiness, success, love and endless blessings.',
      withLoveFrom: 'With love from',
      wantsToWishSuffix: 'wants to wish you a Happy New Year 2027',
      headlineTop: 'HAPPY NEW YEAR',
      subtitle:
        'Tap anywhere in the sky to fire extra rockets, or send your own personalized 2027 wish link right below.',
      replayFireworks: 'Replay Fireworks',
      sendYourFriends: 'Send Your Friends',
    },
    wish: {
      kicker: 'Personalized Greeting Studio',
      title: 'SEND YOUR NEW YEAR WISH',
      description:
        'Enter your name below to create a personal 2027 wish and shareable link. Your link tells friends you want to wish them a Happy New Year and invites them to click to check their gift.',
      nameLabel: 'Your Name',
      namePlaceholder: 'Enter your name',
      sendBtn: 'SEND',
      savingBtn: 'SAVING',
      generatedHeader: 'Your Personalized 2027 Wish & Share Message',
      copyLink: 'Copy Link',
      copied: 'Copied',
      shareHeading: 'Share Your Invitation Message & Link',
      copiedForIg: 'Copied for IG',
      copyInvite: 'Copy Invite',
      inviteCopied: 'Invite Copied',
      shareNow: 'Share Now',
      igGuideTitle: 'How to share on Instagram Stories or DM:',
      igStep1: 'Your invitation message and link are copied to your clipboard.',
      igStep2:
        'For Stories: Add a Story photo or video, tap the Sticker icon, choose Link, and paste your personalized URL.',
      igStep3:
        'For Direct Messages: Paste the copied invitation message into any chat and send!',
      launchBurst: 'Launch Celebration Fireworks',
      createAnother: 'Create Another Greeting',
      statusLinkCopied: 'Invitation message & link copied to your clipboard.',
      statusInviteCopied: 'Shareable invitation message & link copied to your clipboard.',
      statusCopyFailed: 'Unable to copy automatically. Please select and copy manually.',
      statusWhatsApp: 'Opening WhatsApp with your invitation message & link.',
      statusFacebook:
        'Opening Facebook — invitation message & link also copied if you wish to paste it.',
      statusInstagram: 'Invitation message and link copied for Instagram Stories or DM.',
      statusNativeSuccess: 'Invitation message & link shared successfully!',
      statusNativeFailed:
        'Could not open device share sheet. Try Copy Invite or WhatsApp.',
      errorSaveFailed: 'Unable to save your wish right now. Please try again.',
      errorEmptyName: 'Please enter your name before generating a New Year wish.',
      errorShortName: 'Please enter at least 2 characters for your name.',
      errorLongName: 'Please keep your name under 40 characters.',
      errorInvalidName: 'Please enter a valid name using letters or numbers.',
    },
    toast: {
      kicker: 'A Midnight Toast',
      heading: 'Welcoming 2027 Around the World',
      subtitle:
        'Crafted by Emmi Wee for friends, families, and communities ringing in the new year together across every time zone.',
      pillars: [
        {
          number: '01.',
          title: 'Radiant Joy',
          description:
            'May every sunrise in 2027 bring calm clarity, heartfelt laughter, and reasons to celebrate with the people you cherish.',
        },
        {
          number: '02.',
          title: 'Bold Prosperity',
          description:
            'Step into the new year with courage to build what matters, turn quiet ambitions into milestones, and thrive in every endeavor.',
        },
        {
          number: '03.',
          title: 'Shared Moments',
          description:
            'Distance disappears when a thoughtful wish arrives. Light up someone else’s screen with a personalized 2027 greeting.',
        },
      ],
    },
    footer: {
      tagline: 'Happy New Year 2027 Celebration',
    },
  },
  rw: {
    nav: {
      celebrate: 'Ibirori',
      sendWish: 'Ohereza Icyifuzo',
      toast2027: 'Ubutumwa',
      ctaSendFriends: 'Ohereza Inshuti',
    },
    hero: {
      brandSubtitle: 'Umwaka Mushya Muhire 2027 – Emmi Wee',
      personalWishKicker: "Icyifuzo Cyihariye cy'Umwaka Mushya",
      greetingLine1: 'Umwaka Mushya Muhire 2027! 🎆✨',
      greetingLine2:
        "Nkwifurije ibyishimo, intsinzi, urukundo n'imigisha itagira akagero.",
      withLoveFrom: "N'urukundo ruvuye kwa",
      wantsToWishSuffix: 'arashaka kukwifuriza Umwaka Mushya Muhire 2027',
      headlineTop: 'UMWAKA MUSHYA MUHIRE',
      subtitle:
        "Kanda ahariho hose mu kirere utere ibishashi by'umuriro, cyangwa wohereze ubutumwa bwawe bwite bwa 2027 hasi aha.",
      replayFireworks: 'Ongera Utere Ibishashi',
      sendYourFriends: 'Ohereza Inshuti Zawe',
    },
    wish: {
      kicker: "Istudio y'Ibyifuzo Bwite",
      title: "OHEREZA ICYIFUZO CY'UMWAKA MUSHYA",
      description:
        "Andika izina ryawe hasi aha kugira ngo ukore ubutumwa bwawe bwa 2027 na link yo gusangiza abandi. Link yawe ibwira inshuti ko uzifuriza Umwaka Mushya Muhire kandi ikazisaba gukanda hasi ngo zirebe impano yazo.",
      nameLabel: 'Izina Ryawe',
      namePlaceholder: 'Andika izina ryawe',
      sendBtn: 'OHEREZA',
      savingBtn: 'BIRABIKWA',
      generatedHeader: 'Icyifuzo Cyawe Bwite cya 2027',
      copyLink: 'Koporora Link',
      copied: 'Byakoporowe',
      shareHeading: "Sangiza Ubutumwa bw'Ubutumire na Link",
      copiedForIg: 'Byakoporowe kuri IG',
      copyInvite: 'Koporora Ubutumwa',
      inviteCopied: 'Byakoporowe',
      shareNow: 'Sangiza Nonaha',
      igGuideTitle: 'Uko wasangiza kuri Instagram Stories cyangwa DM:',
      igStep1: 'Ubutumwa bwawe na link byamaze gukopororwa.',
      igStep2:
        'Kuri Stories: Shyiraho ifoto cyangwa videwo, kanda kuri Sticker, uhitemo Link, hanyuma ushyiremo link yawe.',
      igStep3:
        'Kuri DM (Ubutumwa): Fungura ikiganiro icyo ari cyo cyose, ushyiremo ubutumwa wakoporoye maze wohereze!',
      launchBurst: "Tera Ibishashi by'Ibirori",
      createAnother: 'Kora Undi Mutako',
      statusLinkCopied: 'Ubutumwa na link byakoporowe neza.',
      statusInviteCopied: 'Ubutumwa bwuzuye na link byakoporowe neza.',
      statusCopyFailed: 'Ntibishobotse gukoporora ako kanya. Hitamo wikorere copy.',
      statusWhatsApp: 'Hafunguwe WhatsApp hamwe n’ubutumwa bwawe na link.',
      statusFacebook:
        'Hafunguwe Facebook — ubutumwa na link na byo byakoporowe niba ushaka kubishyiramo.',
      statusInstagram: 'Ubutumwa na link byakoporowe kuri Instagram Stories cyangwa DM.',
      statusNativeSuccess: 'Ubutumwa na link bisangijwe neza!',
      statusNativeFailed:
        'Ntibishobotse gufungura uburyo bwo gusangiza. Gerageza Koporora Ubutumwa cyangwa WhatsApp.',
      errorSaveFailed: 'Ntibishobotse kubika icyifuzo cyawe nonaha. Ongera ugerageze.',
      errorEmptyName: 'Nyamuneka andika izina ryawe mbere yo gukora icyifuzo.',
      errorShortName: 'Nyamuneka andika nibura inyuguti 2 mu izina ryawe.',
      errorLongName: 'Nyamuneka koresha izina ritarengeje inyuguti 40.',
      errorInvalidName: 'Nyamuneka andika izina ryemewe ukoresheje inyuguti cyangwa imibare.',
    },
    toast: {
      kicker: 'Ikirahure cy’Ibirori',
      heading: 'Twakira 2027 ku Isi Yose',
      subtitle:
        "Byateguwe na Emmi Wee ku bw'inshuti, imiryango, n'abantu bose bizihiza umwaka mushya hamwe mu bice byose by'isi.",
      pillars: [
        {
          number: '01.',
          title: 'Ibyishimo Bihoraho',
          description:
            "Buri gitondo cyo muri 2027 kizakuzanire amahoro yo mu mutima, ibitwenge, n'impamvu zo kwishimana n'abawe.",
        },
        {
          number: '02.',
          title: "Uburumbuke n'Ubutwari",
          description:
            'Injira mu mwaka mushya ufite ubutwari bwo kubaka ibifite agaciro, ugera ku ntego zawe kandi ugatera imbere muri byose.',
        },
        {
          number: '03.',
          title: 'Ibihe Bisangiwe',
          description:
            "Intera ndende irabura iyo ubutumwa bwiza bugeze ku mutima. Murikira ecran y'inshuti yawe ukoresheje icyifuzo cya 2027.",
        },
      ],
    },
    footer: {
      tagline: "Ibirori by'Umwaka Mushya Muhire 2027",
    },
  },
};

export function readInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get('lang')?.toLowerCase();
    if (paramLang === 'rw' || paramLang === 'kin') return 'rw';
    if (paramLang === 'en') return 'en';

    const stored = window.localStorage.getItem('emmiwee_lang');
    if (stored === 'rw') return 'rw';
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}
