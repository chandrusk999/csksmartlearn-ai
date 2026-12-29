import type { FiveEStageId } from '../data/twoLittleHands5EPlanData';

export interface DualStageScripts {
  interactText: string;
  explainText: string;
  interactTextKn: string;
  explainTextKn: string;
}

export type WarmUpFormat =
  | 'simon_says'
  | 'rhythm_clap'
  | 'breathing_wave'
  | 'quick_poll'
  | 'sky_trace';

export type ExploreActivityMode =
  | 'mystery_clues'
  | 'magic_curtain'
  | 'quick_riddle'
  | 'yes_no_spotter'
  | 'odd_one_out'
  | 'memory_flip'
  | 'picture_sort'
  | 'word_scramble';

export interface ExploreMemoryPair {
  id: string;
  label: string;
  emoji: string;
}

export interface ExploreSortItem {
  label: string;
  emoji?: string;
  bucket: 'left' | 'right';
}

export interface ExploreSortConfig {
  promptEn: string;
  leftTitle: string;
  rightTitle: string;
  leftEmoji?: string;
  rightEmoji?: string;
  items: ExploreSortItem[];
}

export interface ExploreScrambleConfig {
  word: string;
  hintEn: string;
  emoji: string;
}

export interface WarmUpPollOption {
  label: string;
  emoji: string;
  replyEn: string;
}

export interface WarmUpMindsetPlan {
  id: string;
  format: WarmUpFormat;
  title: string;
  badge: string;
  topicTag: string;
  duration: string;
  goal: string;
  steps: string[];
  actionCue: string;
  beatWords?: [string, string, string, string];
  pollQuestion?: string;
  pollOptions?: WarmUpPollOption[];
  readyCheckPrompt: string;
  readyCheckPraise: string;
  interactScriptEn: string;
  explainScriptEn: string;
  interactScriptKn: string;
  explainScriptKn: string;
}

export const WARM_UP_FORMAT_LABELS: Record<WarmUpFormat, string> = {
  simon_says: 'Action Game',
  rhythm_clap: 'Rhythm Beat',
  breathing_wave: 'Calm Breath',
  quick_poll: 'Quick Poll',
  sky_trace: 'Air Challenge',
};

export const EXPLORE_MODE_LABELS: Record<
  ExploreActivityMode,
  { badge: string; headingS1: string; headingS2: string }
> = {
  mystery_clues: {
    badge: 'Clue Cards',
    headingS1: "Tap the Clues: Discover Today's Lesson",
    headingS2: "Tap the Clues: Today's Main Theme",
  },
  magic_curtain: {
    badge: 'Picture Reveal',
    headingS1: "Open the Curtain: Guess Today's Lesson",
    headingS2: "Open the Curtain: Today's Main Theme",
  },
  quick_riddle: {
    badge: 'Mini Riddle',
    headingS1: "Solve the Riddle: Today's Lesson",
    headingS2: "Solve the Riddle: Today's Main Theme",
  },
  yes_no_spotter: {
    badge: 'Yes / No Deck',
    headingS1: "Rapid Yes or No: Today's Lesson",
    headingS2: "Rapid Yes or No: Today's Main Theme",
  },
  odd_one_out: {
    badge: 'Odd One Out',
    headingS1: "Odd One Out: Find Today's Lesson",
    headingS2: "Odd One Out: Find Today's Main Theme",
  },
  memory_flip: {
    badge: 'Memory Match',
    headingS1: "Memory Match Game: Today's Lesson",
    headingS2: "Memory Match Game: Today's Main Theme",
  },
  picture_sort: {
    badge: 'Basket Sort',
    headingS1: "Sort into Baskets: Today's Lesson",
    headingS2: "Sort into Baskets: Today's Main Theme",
  },
  word_scramble: {
    badge: 'Word Scramble',
    headingS1: "Unscramble the Word: Today's Lesson",
    headingS2: "Unscramble the Word: Today's Main Theme",
  },
};

const WARM_UP_FORMAT_CYCLE: WarmUpFormat[] = [
  'simon_says',
  'rhythm_clap',
  'quick_poll',
  'breathing_wave',
  'sky_trace',
];

function makeWarmUp(
  id: string,
  format: WarmUpFormat,
  title: string,
  topicTag: string,
  goal: string,
  steps: string[],
  actionCue: string,
  readyCheckPrompt: string,
  readyCheckPraise: string,
  interactScriptEn: string,
  explainScriptEn: string,
  interactScriptKn: string,
  explainScriptKn: string,
  extras?: {
    beatWords?: [string, string, string, string];
    pollQuestion?: string;
    pollOptions?: WarmUpPollOption[];
  }
): WarmUpMindsetPlan {
  return {
    id,
    format,
    title,
    badge: WARM_UP_FORMAT_LABELS[format],
    topicTag,
    duration: '2–3 min',
    goal,
    steps,
    actionCue,
    beatWords: extras?.beatWords,
    pollQuestion: extras?.pollQuestion,
    pollOptions: extras?.pollOptions,
    readyCheckPrompt,
    readyCheckPraise,
    interactScriptEn,
    explainScriptEn,
    interactScriptKn,
    explainScriptKn,
  };
}

/* ── CHAPTER 1 (TWO LITTLE HANDS) TOPIC-BASED WARM-UPS ────────────────────── */
const TLH_WARMUPS: Record<number, WarmUpMindsetPlan> = {
  1: makeWarmUp(
    'tlh-wu-1',
    'simon_says',
    'Teacher Says: Wake Up Two Little Hands!',
    'Hands & Body',
    'Wake up hands and energy before our first body-parts lesson.',
    [
      'Clap your two little hands 3 soft times!',
      'Wave both hands high like saying Hello!',
      'Freeze with hands gently resting on your lap!',
    ],
    'Clap, clap, clap — wave high — freeze and smile!',
    'Are your two little hands awake and ready to learn?',
    'Hooray! Your two little hands are ready for our new lesson!',
    'Good morning, children! Let us play a quick Teacher Says game with our hands. Follow each action on screen, smile big, and freeze when I say Stop!',
    'This joyful game gets our hands moving and our minds excited because today’s lesson is all about our wonderful body!',
    'ಶುಭೋದಯ ಮಕ್ಕಳೇ! ಬನ್ನಿ ನಮ್ಮ ಕೈಗಳ ಜೊತೆ ಚಿಕ್ಕ "ಟೀಚರ್ ಸೇಸ್" ಆಟ ಆಡೋಣ. ಪರದೆಯ ಮೇಲಿನ ಪ್ರತಿಯೊಂದು ಅಭಿನಯವನ್ನು ನಗುತ್ತಾ ಮಾಡಿ!',
    'ಈ ಸಂತೋಷದ ಆಟವು ನಮ್ಮ ಕೈಗಳನ್ನು ಮತ್ತು ಮನಸ್ಸನ್ನು ಚುರುಕುಗೊಳಿಸುತ್ತದೆ, ಏಕೆಂದರೆ ಇವತ್ತಿನ ಪಾಠ ನಮ್ಮ ದೇಹದ ಬಗ್ಗೆ ಇದೆ!'
  ),
  2: makeWarmUp(
    'tlh-wu-2',
    'rhythm_clap',
    'Head–Shoulders–Knees–Toes Beat!',
    'Body Rhythm',
    'Tune body awareness with a 4-beat movement rhythm.',
    [
      'Tap your head softly on Beat 1.',
      'Tap your shoulders softly on Beat 2.',
      'Tap your knees on Beat 3 and stretch down on Beat 4!',
    ],
    'Head! Shoulders! Knees! Toes! — try it slowly together!',
    'Did your whole body wake up with the beat?',
    'Super rhythm! Everyone’s body and brain are synced!',
    'Eyes on me, everyone! Let us tap a 4-beat body rhythm together: Head, Shoulders, Knees, Toes! Tap each beat card and do the action!',
    'Moving in rhythm helps young learners remember body part names faster before we play our matching game in E2!',
    'ಎಲ್ಲರೂ ನನ್ನ ಕಡೆ ನೋಡಿ! ಒಟ್ಟಿಗೆ 4-ಬೀಟ್ ಲಯದಲ್ಲಿ ದೇಹದ ಭಾಗಗಳನ್ನು ಮುಟ್ಟೋಣ: ತಲೆ, ಭುಜ, ಮಂಡಿ, ಕಾಲ್ಬೆರಳು!',
    'ಲಯದೊಂದಿಗೆ ಚಲಿಸುವುದರಿಂದ ಮಕ್ಕಳು ದೇಹದ ಭಾಗಗಳ ಹೆಸರುಗಳನ್ನು ಬೇಗನೆ ನೆನಪಿಟ್ಟುಕೊಳ್ಳುತ್ತಾರೆ!',
    { beatWords: ['Head', 'Shoulders', 'Knees', 'Toes'] }
  ),
  3: makeWarmUp(
    'tlh-wu-3',
    'quick_poll',
    'One Finger or Many Fingers?',
    'One vs Many',
    'Warm up the brain to notice ONE versus MANY objects around class.',
    [
      'Hold up ONE finger for your nose!',
      'Hold up TWO fingers for your two eyes!',
      'Wave ALL TEN fingers for many!',
    ],
    'Show 1 finger! Now show many fingers!',
    'Can you spot one thing and many things around you?',
    'Awesome spotting! You are ready for This is and These are!',
    'Let us do a speedy finger vote! When I name something, hold up one finger if you have one, or wave both hands if you have more than one!',
    'Noticing "one" and "many" with our fingers warms up our minds for "This is" and "These are" today!',
    'ವೇಗವಾದ ಬೆರಳಿನ ಆಟ ಆಡೋಣ! ನಾನು ಹೇಳುವ ದೇಹದ ಭಾಗ ಒಂದಿದ್ದರೆ ಒಂದು ಬೆರಳು ತೋರಿಸಿ, ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚಿದ್ದರೆ ಎರಡೂ ಕೈಗಳನ್ನು ಬೀಸಿ!',
    'ಒಂದು ಮತ್ತು ಅನೇಕ ಎಂಬ ವ್ಯತ್ಯಾಸವನ್ನು ಬೆರಳುಗಳಿಂದ ಗುರುತಿಸುವುದರಿಂದ "This is / These are" ಕಲಿಯಲು ಸುಲಭವಾಗುತ್ತದೆ!',
    {
      pollQuestion: 'Look around our class right now — which one makes you smile?',
      pollOptions: [
        { label: '1 Nose (One)', emoji: '👃', replyEn: 'Yes! One nose — we will say This is!' },
        { label: '2 Eyes (Many)', emoji: '👀', replyEn: 'Great! Two eyes — we will say These are!' },
        { label: '10 Fingers (Many)', emoji: '🙌', replyEn: 'Super! Ten fingers — many!' },
      ],
    }
  ),
  4: makeWarmUp(
    'tlh-wu-4',
    'breathing_wave',
    'Friendly Hello Breath & Smile',
    'Polite Talk',
    'Feel calm, warm, and brave to greet and speak politely in English.',
    [
      'Breathe in slowly and picture a happy friend smiling at you.',
      'Hold gently and put your hands together like Namaste.',
      'Breathe out softly and whisper: "Hello, friend!"',
    ],
    'Breathe in calm... hands together... whisper "Hello!"',
    'Do you feel happy and brave to talk with friends?',
    'Wonderful smiles! You are ready to talk politely!',
    'Children, let us take three calm, happy breaths before we talk together. Breathe in smoothly, smile at the breathing circle, and breathe out with a soft "Hello!"',
    'When we feel calm and safe, speaking English greetings with classmates becomes easy and joyful.',
    'ಮಕ್ಕಳೇ, ಒಟ್ಟಿಗೆ ಮಾತನಾಡುವ ಮೊದಲು ಮೂರು ಶಾಂತ ಉಸಿರಾಟ ಮಾಡೋಣ. ವೃತ್ತ ದೊಡ್ಡದಾದಾಗ ಉಸಿರು ಒಳಗೆ ತೆಗೆದುಕೊಂಡು, ಚಿಕ್ಕದಾದಾಗ "Hello!" ಎಂದು ಮೆತ್ತಗೆ ಹೇಳಿ.',
    'ಮನಸ್ಸು ಶಾಂತ ಮತ್ತು ಖುಷಿಯಾಗಿದ್ದಾಗ ಸ್ನೇಹಿತರೊಂದಿಗೆ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತನಾಡುವುದು ತುಂಬಾ ಸುಲಭವಾಗುತ್ತದೆ.'
  ),
  5: makeWarmUp(
    'tlh-wu-5',
    'sky_trace',
    '5-Helper Magic Wake-Up!',
    'Sense Organs',
    'Activate all 5 senses gently before exploring sense organs.',
    [
      'Blink both eyes softly 3 times (Wake up Sight!).',
      'Cup your ears and listen for 3 quiet seconds (Wake up Hearing!).',
      'Pretend to smell a sweet flower and smile (Wake up Smell!).',
    ],
    'Blink, listen, smell a flower — all senses awake!',
    'Are your five magic body helpers awake?',
    'Fantastic! Your five sense helpers are switched ON!',
    'Time for our 5-helper wake-up challenge! Tap each mini-challenge card and do the action gently with your face and hands!',
    'Waking up our eyes, ears, and nose first gets children super curious about the sense organs we are learning today!',
    'ಬನ್ನಿ ನಮ್ಮ 5 ಮ್ಯಾಜಿಕ್ ಸಹಾಯಕರನ್ನು ಎಚ್ಚರಗೊಳಿಸೋಣ! ಪ್ರತಿಯೊಂದು ಕಾರ್ಡ್ ಒತ್ತಿ ಅದರಂತೆ ಮೆತ್ತಗೆ ಅಭಿನಯಿಸಿ!',
    'ಮೊದಲು ಕಣ್ಣು, ಕಿವಿ, ಮೂಗುಗಳನ್ನು ಚುರುಕುಗೊಳಿಸಿದರೆ ಜ್ಞಾನೇಂದ್ರಿಯಗಳ ಪಾಠದಲ್ಲಿ ಮಕ್ಕಳಿಗೆ ತುಂಬಾ ಕುತೂಹಲ ಮೂಡುತ್ತದೆ!'
  ),
  6: makeWarmUp(
    'tlh-wu-6',
    'breathing_wave',
    'Calm Artist Fingers & Breath',
    'Hand Tracing',
    'Relax wrists and focus eyes for neat hand tracing and colouring.',
    [
      'Spread all five fingers wide as you breathe in slowly.',
      'Hold your open hand flat like a quiet painter.',
      'Breathe out softly and wiggle fingers loose like soft feathers.',
    ],
    'Spread fingers wide — breathe in! Soft wiggle — breathe out!',
    'Are your painting hands calm and steady?',
    'Steady hands and happy eyes — ready to trace!',
    'Little artists, let us calm our hands before tracing and colouring. Spread your five fingers wide when the circle grows, and soften your hands when it shrinks!',
    'Steady breathing relaxes small fingers so children trace neatly and enjoy colouring creatively.',
    'ಪುಟ್ಟ ಕಲಾವಿದರೇ, ಚಿತ್ರ ಬಿಡಿಸುವ ಮೊದಲು ಕೈಗಳನ್ನು ಸಿದ್ಧಪಡಿಸೋಣ. ವೃತ್ತ ದೊಡ್ಡದಾದಾಗ ಬೆರಳುಗಳನ್ನು ಅಗಲಿಸಿ, ಚಿಕ್ಕದಾದಾಗ ಸಡಿಲಗೊಳಿಸಿ!',
    'ಶಾಂತ ಉಸಿರಾಟವು ಬೆರಳುಗಳನ್ನು ಸ್ಥಿರವಾಗಿಸಿ ನೀಟಾಗಿ ಚಿತ್ರ ಬಿಡಿಸಲು ಮತ್ತು ಬಣ್ಣ ತುಂಬಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.'
  ),
  7: makeWarmUp(
    'tlh-wu-7',
    'rhythm_clap',
    'Wet–Soap–Scrub–Dry Beat!',
    'Hand Washing',
    'Build cheerful muscle memory for clean hand-washing steps.',
    [
      'Tap Beat 1 — pretend to WET hands!',
      'Tap Beat 2 — rub pretend SOAP!',
      'Tap Beat 3 — SCRUB bubbles! Beat 4 — DRY clean!',
    ],
    'Wet! Soap! Scrub! Dry! — sparkle clean!',
    'Did you scrub every invisible germ away?',
    'Sparkly clean hands! Healthy habit rockstars!',
    'Stand up tall and let us do the Hand-Wash Rhythm Beat! Tap each beat card and act out Wet, Soap, Scrub, Dry in order!',
    'Turning a daily healthy habit into a fun beat helps children remember the exact clean-hands steps effortlessly.',
    'ನಿಂತುಕೊಂಡು ಕೈ ತೊಳೆಯುವ ಲಯದ ಆಟ ಆಡೋಣ! ಪ್ರತಿಯೊಂದು ಬೀಟ್ ಒತ್ತಿ Wet, Soap, Scrub, Dry ಎಂದು ಅಭಿನಯಿಸಿ!',
    'ಆರೋಗ್ಯಕರ ಅಭ್ಯಾಸವನ್ನು ಮೋಜಿನ ಲಯವನ್ನಾಗಿ ಮಾಡಿದರೆ ಮಕ್ಕಳು ಪ್ರತಿಯೊಂದು ಹಂತವನ್ನೂ ಸುಲಭವಾಗಿ ನೆನಪಿಟ್ಟುಕೊಳ್ಳುತ್ತಾರೆ.'
  , { beatWords: ['Wet', 'Soap', 'Scrub', 'Dry'] }),
  8: makeWarmUp(
    'tlh-wu-8',
    'sky_trace',
    'Magic Air-Writing: Letters A–F!',
    'Letters A–F',
    'Warm up arms and wrist motion for writing capital & small letters A to F.',
    [
      'Draw a big capital A high in the sky with your pointer finger!',
      'Trace two round bumps for capital B in the air!',
      'Trace a giant curved C slowly from top to bottom!',
    ],
    'Pointer finger up — paint big A, B, C in the sky!',
    'Did you draw giant glowing letters in the air?',
    'Super sky writers! Your fingers are ready for A to F!',
    'Hold up your magic sky-pencil finger! Let us trace giant letters A, B, and C right in the air before we look at letters A to F today!',
    'Big air-tracing builds strong stroke memory before young learners read or trace letters on paper.',
    'ನಿಮ್ಮ ಮ್ಯಾಜಿಕ್ ಬೆರಳನ್ನು ಗಾಳಿಯಲ್ಲಿ ಮೇಲೆತ್ತಿ! A, B, C ದೊಡ್ಡ ಅಕ್ಷರಗಳನ್ನು ಗಾಳಿಯಲ್ಲಿ ಬಿಡಿಸೋಣ!',
    'ಗಾಳಿಯಲ್ಲಿ ದೊಡ್ಡದಾಗಿ ಬರೆಯುವುದರಿಂದ ಕಾಗದದ ಮೇಲೆ ಅಕ್ಷರಗಳ ಆಕಾರವನ್ನು ಸುಲಭವಾಗಿ ನೆನಪಿಟ್ಟುಕೊಳ್ಳಬಹುದು.'
  ),
  9: makeWarmUp(
    'tlh-wu-9',
    'quick_poll',
    'Pick Your Favourite Picture Word!',
    'Picture Words',
    'Spark excitement for reading words by linking pictures to feelings.',
    [
      'Look at the 3 picture choices below.',
      'Tap the one your class loves most!',
      'Say its name loudly and clearly together!',
    ],
    'Spot, tap, and shout the word together!',
    'Are your eyes bright to spot picture words today?',
    'Wonderful energy! Let us read picture words together!',
    'Quick class vote! Which picture word makes you smile the most today? Tap it, say the word together, and clap once!',
    'Connecting pictures to personal choices keeps children actively talking before we unscramble a secret word in E2.',
    'ಪುಟ್ಟ ಮತದಾನ ಆಟ! ಕೆಳಗಿನ ಚಿತ್ರ ಪದಗಳಲ್ಲಿ ನಿಮಗೆ ಯಾವುದು ತುಂಬಾ ಇಷ್ಟ? ಅದನ್ನು ಒತ್ತಿ ಎಲ್ಲರೂ ಒಟ್ಟಿಗೆ ಹೇಳಿ!',
    'ಚಿತ್ರಗಳನ್ನು ಮಕ್ಕಳ ಇಷ್ಟಕ್ಕೆ ಜೋಡಿಸುವುದರಿಂದ ಪದಗಳನ್ನು ಓದಲು ಮತ್ತು ಮಾತನಾಡಲು ಹೆಚ್ಚು ಆಸಕ್ತಿ ಮೂಡುತ್ತದೆ.',
    {
      pollQuestion: 'Which picture word would you love to draw today?',
      pollOptions: [
        { label: 'Apple', emoji: '🍎', replyEn: 'Yummy Apple! Starts with A!' },
        { label: 'Book', emoji: '📖', replyEn: 'Nice choice — Book! Starts with B!' },
        { label: 'Cat', emoji: '🐱', replyEn: 'Meow! Cute Cat! Starts with C!' },
      ],
    }
  ),
  10: makeWarmUp(
    'tlh-wu-10',
    'simon_says',
    'Sound-and-Action Pop!',
    'Phonics a–e',
    'Awaken ears to crisp beginning sounds /a/ to /e/ through movement.',
    [
      'Buzz like a busy Bee for /b/!',
      'Chomp like a friendly Cat/Crocodile for /c/!',
      'Stomp like a big Elephant for /e/!',
    ],
    'Buzz /b/! Stretch /c/! Stomp /e/! Smile!',
    'Did you hear the very first sound in each word?',
    'Sharp phonics ears! Ready for beginning sounds!',
    'Let us wake up our sound ears! Follow each action card and say the first sound loudly with a happy face!',
    'Pairing sounds with fun actions helps Class 1 students lock beginning phonics sounds into memory.',
    'ನಮ್ಮ ಶಬ್ದ ಕಿವಿಗಳನ್ನು ಎಚ್ಚರಗೊಳಿಸೋಣ! ಪ್ರತಿಯೊಂದು ಆಕ್ಷನ್ ಕಾರ್ಡ್ ಒತ್ತಿ ಮೊದಲ ಶಬ್ದವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ!',
    'ಶಬ್ದಗಳನ್ನು ಅಭಿನಯದೊಂದಿಗೆ ಜೋಡಿಸುವುದರಿಂದ ಮೊದಲನೇ ಶಬ್ದಗಳು ಮಕ್ಕಳಿಗೆ ಚೆನ್ನಾಗಿ ನೆನಪುಳಿಯುತ್ತವೆ.'
  ),
  11: makeWarmUp(
    'tlh-wu-11',
    'rhythm_clap',
    'Victory Review Clap Beat!',
    'Chapter Review',
    'Celebrate everything learned in Chapter 1 before our final review game.',
    [
      'Tap Beat 1 — Clap for Hands!',
      'Tap Beat 2 — Snap or Pat for Senses!',
      'Tap Beat 3 — Cheer for Letters! Beat 4 — Smile Big!',
    ],
    'Clap! Pat! Cheer! Smile! — Chapter 1 champs!',
    'Are you proud of all you learned in Chapter 1?',
    'Yay! You are Chapter 1 superstars!',
    'Let us celebrate our Chapter 1 review with a victory beat! Tap each beat card together and give a giant cheer on Beat 4!',
    'Ending a unit with pride boosts confidence and gets children excited to play our final Odd Sound Out detective game.',
    'ಅಧ್ಯಾಯ 1 ರ ಪುನರವಲೋಕನಕ್ಕಾಗಿ ಸಂತೋಷದ ಚಪ್ಪಾಳೆ ಲಯ ಆಡೋಣ! ಕೊನೆಯ ಬೀಟ್‌ನಲ್ಲಿ ಜೋರಾಗಿ ಹುರಿದುಂಬಿಸಿ!',
    'ಪಾಠದ ಕೊನೆಯಲ್ಲಿ ಹೆಮ್ಮೆ ಮತ್ತು ಉತ್ಸಾಹ ತುಂಬುವುದರಿಂದ ಮಕ್ಕಳು ಅಂತಿಮ ಆಟದಲ್ಲಿ ಚುರುಕಾಗಿ ಭಾಗವಹಿಸುತ್ತಾರೆ.',
    { beatWords: ['Hands', 'Senses', 'Letters', 'Cheer!'] }
  ),
};

/* ── CHAPTER 2 (GREETINGS) TOPIC-BASED WARM-UPS ───────────────────────────── */
const GRT_WARMUPS: Record<number, WarmUpMindsetPlan> = {
  1: makeWarmUp(
    'grt-wu-1',
    'simon_says',
    'Sun & Moon Greeting Stand!',
    'Daily Greetings',
    'Warm up the class with morning, noon, evening, and night body poses.',
    [
      'Stretch arms up like the rising morning sun!',
      'Hold palms high overhead like the bright afternoon sun!',
      'Fold hands like a gentle night moon yawn!',
    ],
    'Morning stretch! Midday sun! Night rest!',
    'Did you act out the whole day with your arms?',
    'Bright smiles! You are ready for Daily Greetings!',
    'Stand up beside your place! Let us act out the sun moving through our whole day — Morning rise, Midday high, and Night rest!',
    'Acting out times of the day gives kids a joyful physical picture before we open the Magic Curtain in E2!',
    'ನಿಮ್ಮ ಜಾಗದ ಪಕ್ಕದಲ್ಲಿ ನಿಲ್ಲಿ! ಸೂರ್ಯ ಬೆಳಗಿನಿಂದ ರಾತ್ರಿಯವರೆಗೆ ಚಲಿಸುವುದನ್ನು ಕೈಗಳಿಂದ ಅಭಿನಯಿಸೋಣ!',
    'ದಿನದ ಸಮಯಗಳನ್ನು ಅಭಿನಯಿಸುವುದರಿಂದ ಮಕ್ಕಳಿಗೆ ಶುಭಾಶಯಗಳ ಕಲ್ಪನೆ ಸುಲಭವಾಗಿ ಅರ್ಥವಾಗುತ್ತದೆ.'
  ),
  2: makeWarmUp(
    'grt-wu-2',
    'quick_poll',
    'Look Outside — What Time Feels Bright?',
    'Time & Greeting',
    'Connect real classroom light and routine to polite greeting times.',
    [
      'Look gently toward the classroom window.',
      'Vote which part of the day feels brightest or calmest to you.',
      'Say the polite greeting softly together!',
    ],
    'Peek outside, pick your favourite time, greet together!',
    'Ready to match daily routines to polite greetings?',
    'Great thinking! Let us sort greetings next!',
    'Look gently at the sky outside our window. Which time of the day do you like best? Tap and shout the matching greeting together!',
    'Linking the warm-up directly to the child’s real day prepares them for the Day vs Night Basket Sort in E2.',
    'ಕಿಟಕಿಯ ಹೊರಗೆ ಆಕಾಶವನ್ನು ಮೆತ್ತಗೆ ನೋಡಿ. ನಿಮಗೆ ದಿನದ ಯಾವ ಸಮಯ ತುಂಬಾ ಇಷ್ಟ? ಅದನ್ನು ಒತ್ತಿ ಶುಭಾಶಯ ಹೇಳಿ!',
    'ದಿನನಿತ್ಯದ ಸಮಯವನ್ನು ವಾರ್ಮ್-ಅಪ್‌ಗೆ ಜೋಡಿಸುವುದರಿಂದ E2 ವಿಂಗಡಣೆ ಆಟಕ್ಕೆ ಮನಸ್ಸು ಸಿದ್ಧವಾಗುತ್ತದೆ.',
    {
      pollQuestion: 'Which time of day do you enjoy the most?',
      pollOptions: [
        { label: 'Morning', emoji: '🌅', replyEn: 'Good morning! Fresh start!' },
        { label: 'Afternoon', emoji: '☀️', replyEn: 'Good afternoon! Bright midday sun!' },
        { label: 'Night', emoji: '🌙', replyEn: 'Good night! Sweet dreams!' },
      ],
    }
  ),
  3: makeWarmUp(
    'grt-wu-3',
    'sky_trace',
    'Sky-Draw Letters G, K & P!',
    'Letters G–P',
    'Loosen shoulders and wrists for tracing alphabet letters G to P.',
    [
      'Trace a giant curved G in front of your nose!',
      'Slice two happy arms for a sharp capital K!',
      'Loop a neat round bump at the top for capital P!',
    ],
    'Big G! Happy K! Tall P! Write them in the air!',
    'Did your magic finger draw G, K, and P?',
    'Super sky tracing! Ready for letters G to P!',
    'Lift your magic pointer finger high! Let us draw giant letters G, K, and P right in the air with smooth, slow movements!',
    'Warming up hand muscles with big air strokes makes pencil writing and letter spotting much smoother.',
    'ನಿಮ್ಮ ಮ್ಯಾಜಿಕ್ ಬೆರಳನ್ನು ಮೇಲೆತ್ತಿ! ಗಾಳಿಯಲ್ಲಿ ದೊಡ್ಡದಾಗಿ G, K ಮತ್ತು P ಅಕ್ಷರಗಳನ್ನು ಬಿಡಿಸೋಣ!',
    'ಗಾಳಿಯಲ್ಲಿ ದೊಡ್ಡದಾಗಿ ಬರೆಯುವುದರಿಂದ ಪೆನ್ಸಿಲ್ ಹಿಡಿದು ಬರೆಯುವುದು ಮತ್ತು ಅಕ್ಷರ ಗುರುತಿಸುವುದು ಸುಲಭವಾಗುತ್ತದೆ.'
  ),
  4: makeWarmUp(
    'grt-wu-4',
    'rhythm_clap',
    'F–G–H–I–J Clap Chant!',
    'Sounds F–J',
    'Build sharp listening for beginning sounds F, G, H, I, and J.',
    [
      'Tap Beat 1 — /f/ Fan!',
      'Tap Beat 2 — /g/ Gate!',
      'Tap Beat 3 — /h/ Hat! Beat 4 — /j/ Jug!',
    ],
    'Fan /f/! Gate /g/! Hat /h/! Jug /j/!',
    'Could you hear the crisp starting sound on every beat?',
    'Fantastic rhythm! Your ears are tuned for F–J!',
    'Let us play the F–J sound beat! Tap each card smoothly and repeat the first sound twice with a smile!',
    'Chanting sounds on a steady beat wakes up phonemic awareness before we unscramble a secret word in E2.',
    'F–J ಶಬ್ದಗಳ ಲಯದ ಆಟ ಆಡೋಣ! ಪ್ರತಿಯೊಂದು ಬೀಟ್ ಒತ್ತಿ ಮೊದಲ ಶಬ್ದವನ್ನು ನಗುತ್ತಾ ಹೇಳಿ!',
    'ಲಯದಲ್ಲಿ ಶಬ್ದಗಳನ್ನು ಹೇಳುವುದರಿಂದ ಮಕ್ಕಳಿಗೆ ಆರಂಭಿಕ ಶಬ್ದಗಳ ಸ್ಪಷ್ಟ ಜ್ಞಾನ ಬರುತ್ತದೆ.',
    { beatWords: ['/f/ Fan', '/g/ Gate', '/h/ Hat', '/j/ Jug'] }
  ),
  5: makeWarmUp(
    'grt-wu-5',
    'simon_says',
    'Hop, Jump & Smile Warm-Up!',
    'Action Rhyme',
    'Bring happy movement energy directly linked to Hop a Little!',
    [
      'Do 2 tiny safe hops right beside your desk!',
      'Touch your knees gently and pop back up!',
      'Give 2 happy claps and freeze with a big smile!',
    ],
    'Hop, hop! Touch knees! Clap, clap — FREEZE!',
    'Is your body buzzing with joyful energy?',
    'Awesome hoppers! Ready for Hop a Little!',
    'Safe space beside your desk, children! Let us do two tiny hops, touch our knees, and clap twice like joyful little frogs!',
    'Acting out mini movement verbs right away prepares the whole class to enjoy the Hop a Little rhyme and action memory game!',
    'ನಿಮ್ಮ ಜಾಗದ ಪಕ್ಕದಲ್ಲಿ ಜೋಪಾನವಾಗಿ ನಿಂತು ಎರಡು ಚಿಕ್ಕ ನೆಗೆತ, ಮಂಡಿ ಮುಟ್ಟಿ, ಎರಡು ಚಪ್ಪಾಳೆ ತಟ್ಟಿ!',
    'ಚಿಕ್ಕ ಅಭಿನಯದೊಂದಿಗೆ ಆರಂಭಿಸಿದರೆ "Hop a Little" ಪದ್ಯ ಮತ್ತು ಮೆಮೊರಿ ಆಟದಲ್ಲಿ ಮಕ್ಕಳು ತುಂಬಾ ಖುಷಿಪಡುತ್ತಾರೆ.'
  ),
  6: makeWarmUp(
    'grt-wu-6',
    'breathing_wave',
    'Kind Friend Calm Breath',
    'Playground Manners',
    'Settle excited energy into kind, turn-taking playground manners.',
    [
      'Breathe in softly and think of one friend you love to play with.',
      'Hold gently and smile warmly at your desk partner.',
      'Breathe out and whisper: "Thank you, friend!"',
    ],
    'Breathe in kindness — smile — whisper "Thank you!"',
    'Do you feel ready to share and take turns kindly?',
    'Such gentle friends! Let us explore playground talk!',
    'Before talking about playground games, let us take three kind breaths together and say a soft "Thank you!" to our friend.',
    'Kindness and calm turn-taking make playground conversations warm and polite.',
    'ಆಟದ ಮೈದಾನದ ಬಗ್ಗೆ ಮಾತನಾಡುವ ಮುನ್ನ ಮೂರು ಶಾಂತ ಉಸಿರಾಟ ಮಾಡಿ ಪಕ್ಕದ ಸ್ನೇಹಿತನಿಗೆ ಮೆತ್ತಗೆ "Thank you!" ಹೇಳಿ.',
    'ಪ್ರೀತಿ ಮತ್ತು ತಾಳ್ಮೆಯಿಂದ ಸರದಿ ಪಾಲಿಸಿದರೆ ಆಟದ ಮೈದಾನದ ಸಂಭಾಷಣೆ ತುಂಬಾ ಸುಂದರವಾಗಿರುತ್ತದೆ.'
  ),
  7: makeWarmUp(
    'grt-wu-7',
    'quick_poll',
    'Which Fun Action Do You Love?',
    'Action Words',
    'Connect children’s favourite movements to simple action sentences.',
    [
      'Think of your favourite playtime movement.',
      'Tap the card that matches your pick!',
      'Act it out silently for 3 seconds!',
    ],
    'Pick your action and mime it silently!',
    'Are your eyes and body ready to match actions?',
    'Creative actors! Let us check action sentences next!',
    'Quick class poll! Which action do you love doing most at playtime? Tap your choice and act it silently with a grin!',
    'Personal choice makes reading simple action sentences feel meaningful instead of robotic.',
    'ನಿಮಗೆ ಆಟದ ಸಮಯದಲ್ಲಿ ಯಾವ ಕ್ರಿಯೆ ತುಂಬಾ ಇಷ್ಟ? ಅದನ್ನು ಒತ್ತಿ ಮೌನವಾಗಿ ಅಭಿನಯಿಸಿ ತೋರಿಸಿ!',
    'ಮಕ್ಕಳಿಗೆ ಇಷ್ಟವಾದ ಕ್ರಿಯೆಯನ್ನು ಆರಿಸಿಕೊಳ್ಳುವುದರಿಂದ ಸರಳ ವಾಕ್ಯಗಳನ್ನು ಓದಲು ಹೆಚ್ಚು ಉತ್ಸಾಹ ಬರುತ್ತದೆ.',
    {
      pollQuestion: 'Which playtime action is your favourite?',
      pollOptions: [
        { label: 'Jump High', emoji: '🦘', replyEn: 'Boing! I can jump!' },
        { label: 'Run Fast', emoji: '🏃', replyEn: 'Zoom! I can run!' },
        { label: 'Clap Loud', emoji: '👏', replyEn: 'Clap, clap! I can clap!' },
      ],
    }
  ),
  8: makeWarmUp(
    'grt-wu-8',
    'rhythm_clap',
    'Hopscotch 1–2–3–Jump Beat!',
    'Hopscotch Game',
    'Count rhythmically and build turn-taking focus for hopscotch.',
    [
      'Tap Beat 1 — Say "ONE!"',
      'Tap Beat 2 — Say "TWO!"',
      'Tap Beat 3 — Say "THREE!" Beat 4 — Soft desk jump!',
    ],
    'One — Two — Three — HOP!',
    'Did everyone count smoothly on the beat?',
    'Balanced hoppers! Ready for hopscotch!',
    'Let us warm up our counting rhythm for hopscotch! Tap 1, 2, 3, and cheer HOP on Beat 4 together!',
    'Rhythmic counting connects numbers, balance, and waiting politely for your turn.',
    'ಕುಂಟೆಬಿಲ್ಲೆ ಆಟಕ್ಕೆ ಮುನ್ನ ಲಯದಲ್ಲಿ ಎಣಿಸೋಣ! ಒಂದು, ಎರಡು, ಮೂರು, ನಾಲ್ಕು — ಹಾಪ್!',
    'ಲಯದಲ್ಲಿ ಎಣಿಸುವುದರಿಂದ ಸಂಖ್ಯೆಗಳು ಮತ್ತು ಸಮತೋಲನ ಸುಲಭವಾಗಿ ಅಭ್ಯಾಸವಾಗುತ್ತದೆ.',
    { beatWords: ['One', 'Two', 'Three', 'Hop!'] }
  ),
  9: makeWarmUp(
    'grt-wu-9',
    'sky_trace',
    '5-Finger Vowel Wave (a–e–i–o–u)!',
    'Five Vowels',
    'Use one hand as a memorable anchor for all 5 vowel letters.',
    [
      'Touch your thumb and say "a"!',
      'Tap the next 3 fingers saying "e, i, o"!',
      'Touch your little finger and shout a soft "u"!',
    ],
    'a – e – i – o – u across your five fingers!',
    'Can you count all five vowels on one hand?',
    'High five! Five vowels locked on your fingers!',
    'Hold up one open hand! Every finger is one special vowel helper. Tap thumb to pinky saying: a, e, i, o, u!',
    'Anchoring the 5 vowels to 5 fingers makes sorting vowels from consonants in E2 super easy!',
    'ಒಂದು ಕೈಯ ಐದು ಬೆರಳುಗಳನ್ನು ತೆರೆಯಿರಿ! ಹೆಬ್ಬೆರಳಿನಿಂದ ಕಿರುಬೆರಳಿನವರೆಗೆ ಮುಟ್ಟಿ ಹೇಳಿ: a, e, i, o, u!',
    'ಐದು ಸ್ವರಾಕ್ಷರಗಳನ್ನು ಐದು ಬೆರಳುಗಳಿಗೆ ಜೋಡಿಸುವುದರಿಂದ E2 ವಿಂಗಡಣೆ ಆಟ ತುಂಬಾ ಸುಲಭವಾಗುತ್ತದೆ.'
  ),
  10: makeWarmUp(
    'grt-wu-10',
    'simon_says',
    'K–L–M–N–O Sound Statue!',
    'Sounds K–O',
    'Sharpen listening ears for beginning sounds K through O.',
    [
      'Fly a Kite gently with your hands for /k/!',
      'Roar silently like a friendly Lion for /l/!',
      'Pretend to eat a Mango smile for /m/ — Freeze!',
    ],
    'Fly /k/! Roar /l/! Taste /m/ — FREEZE!',
    'Are your ears sharp for K to O sounds?',
    'Super sound detectives!',
    'Time for Sound Statue! Act out Kite, Lion, and Mango quietly as we tap each card, then freeze cleanly!',
    'Quick movement + quiet listening primes young ears to spot the odd sound out accurately.',
    'ಶಬ್ದ ಪ್ರತಿಮೆ ಆಟ ಆಡೋಣ! ಗಾಳಿಪಟ, ಸಿಂಹ ಮತ್ತು ಮಾವಿನಹಣ್ಣಿನ ಅಭಿನಯ ಮಾಡಿ ಕೊನೆಗೆ ಫ್ರೀಜ್ ಆಗಿ!',
    'ಚಲನೆ ಮತ್ತು ಮೌನ ಆಲಿಸುವಿಕೆಯಿಂದ ಬೇರೆ ಶಬ್ದವನ್ನು ಗುರುತಿಸುವುದು ತುಂಬಾ ಸುಲಭವಾಗುತ್ತದೆ.'
  ),
  11: makeWarmUp(
    'grt-wu-11',
    'sky_trace',
    'Big Sky Zig-Zag for Q–Z!',
    'Letters Q–Z',
    'Energize hand direction and left-to-right sweep for Q to Z letters.',
    [
      'Trace a smooth circle + tiny tail for Q in the air!',
      'Draw rolling hills for W!',
      'Zip across, slide down, zip across for a giant Z!',
    ],
    'Curve Q! Bounce W! Zip-Zap Z!',
    'Did your finger finish the alphabet wave?',
    'Awesome writers! Ready to conquer Q to Z!',
    'Stretch your arm straight ahead! Let us draw Q, W, and a giant zig-zag Z in the sky before our alphabet match game!',
    'Practising zig-zags and curves in big air strokes boosts neatness on Q–Z letters.',
    'ನಿಮ್ಮ ಕೈಯನ್ನು ಮುಂದೆ ಚಾಚಿ! ಗಾಳಿಯಲ್ಲಿ Q, W ಮತ್ತು ದೊಡ್ಡ ಜಿಗ್-ಜಾಗ್ Z ಅಕ್ಷರವನ್ನು ಬಿಡಿಸೋಣ!',
    'ಗಾಳಿಯಲ್ಲಿ ದೊಡ್ಡದಾಗಿ ಬರೆಯುವುದರಿಂದ Q–Z ಅಕ್ಷರಗಳನ್ನು ನೀಟಾಗಿ ಬರೆಯಲು ಆತ್ಮವಿಶ್ವಾಸ ಬರುತ್ತದೆ.'
  ),
  12: makeWarmUp(
    'grt-wu-12',
    'breathing_wave',
    'Loving Family Heart Breath',
    'My Family',
    'Bring warmth, gratitude, and calm smiles before talking about family.',
    [
      'Place both hands gently over your heart.',
      'Breathe in slowly and picture one loving person at home.',
      'Breathe out with a warm smile and send them a mental thank you.',
    ],
    'Hands on heart — breathe in love, smile gently!',
    'Did you think of someone special in your family?',
    'Such loving hearts! Ready for Our Family lesson!',
    'Place both hands over your heart, children. As the circle grows, think of one person who cares for you at home, and smile softly.',
    'Emotional warmth encourages shy children to speak proudly about their family in English.',
    'ಮಕ್ಕಳೇ, ಎರಡೂ ಕೈಗಳನ್ನು ಹೃದಯದ ಮೇಲಿಡಿ. ಮನೆಯಲ್ಲಿ ನಿಮ್ಮನ್ನು ಪ್ರೀತಿಸುವ ಒಬ್ಬರನ್ನು ನೆನೆಸಿಕೊಂಡು ಮೆತ್ತಗೆ ಉಸಿರು ಬಿಡಿ ಮತ್ತು ನಗಿ.',
    'ಮನಸ್ಸಿನಲ್ಲಿ ಪ್ರೀತಿ ಮೂಡಿದಾಗ ಸಂಕೋಚವಿರುವ ಮಕ್ಕಳೂ ತಮ್ಮ ಕುಟುಂಬದ ಬಗ್ಗೆ ಹೆಮ್ಮೆಯಿಂದ ಮಾತನಾಡುತ್ತಾರೆ.'
  ),
  13: makeWarmUp(
    'grt-wu-13',
    'quick_poll',
    'Chirp Like a Little Sparrow!',
    'Sparrow Story',
    'Spark gentle curiosity and imagination for the sparrow family story.',
    [
      'Cup your hands softly like a tiny bird nest.',
      'Pick which sparrow moment sounds cutest to you!',
      'Whisper two tiny "chirp, chirp!" sounds together.',
    ],
    'Cup a tiny nest — chirp, chirp softly!',
    'Are your ears ready for our gentle bird story?',
    'Sweet chirps! Let us hear the sparrow family story!',
    'Make a tiny nest with your cupped hands! Vote which moment of a baby sparrow’s day makes you smile most!',
    'Imagining a baby bird’s world draws children straight into today’s gentle story.',
    'ಎರಡೂ ಕೈಗಳನ್ನು ಸೇರಿಸಿ ಪುಟ್ಟ ಗೂಡು ಮಾಡಿ! ಗುಬ್ಬಚ್ಚಿ ಮರಿಯ ಯಾವ ಕ್ಷಣ ನಿಮಗೆ ತುಂಬಾ ಇಷ್ಟ ಎಂದು ಆರಿಸಿ!',
    'ಪುಟ್ಟ ಹಕ್ಕಿಯ ಲೋಕವನ್ನು ಕಲ್ಪಿಸಿಕೊಳ್ಳುವುದರಿಂದ ಮಕ್ಕಳಿಗೆ ಇಂದಿನ ಕಥೆಯಲ್ಲಿ ತುಂಬಾ ಆಸಕ್ತಿ ಮೂಡುತ್ತದೆ.',
    {
      pollQuestion: 'Which tiny bird moment makes you smile?',
      pollOptions: [
        { label: 'Building Nest', emoji: '🪺', replyEn: 'So cozy and clever!' },
        { label: 'Baby Chirping', emoji: '🐦', replyEn: 'Chirp, chirp! So cute!' },
        { label: 'Flying High', emoji: '🌤️', replyEn: 'Whoosh! Up in the sky!' },
      ],
    }
  ),
  14: makeWarmUp(
    'grt-wu-14',
    'rhythm_clap',
    'Turn–Off–The–Tap Beat!',
    'Save Water',
    'Turn water-saving and bathroom cleanliness into a memorable chant.',
    [
      'Tap Beat 1 — "TURN!"',
      'Tap Beat 2 — "OFF!"',
      'Tap Beat 3 — "TAP!" Beat 4 — "SAVE WATER!"',
    ],
    'Turn — Off — Tap — Save Every Drop!',
    'Will we remember to save every precious drop?',
    'Water-saving heroes! Ready to sort good habits!',
    'Let us clap our clean-bathroom chant! Tap each beat card and shout our promise: Turn! Off! Tap! Save!',
    'A catchy rhythm makes civic habits stick before students sort water-saver vs water-waster cards in E2.',
    'ನೀರನ್ನು ಉಳಿಸುವ ಲಯದ ಹಾಡು ಹಾಡೋಣ! ಪ್ರತಿಯೊಂದು ಬೀಟ್ ಒತ್ತಿ: Turn! Off! Tap! Save! ಎಂದು ಹೇಳಿ!',
    'ಈ ಸರಳ ಲಯದಿಂದ ಒಳ್ಳೆಯ ಅಭ್ಯಾಸಗಳು ಮಕ್ಕಳ ಮನಸ್ಸಿನಲ್ಲಿ ಗಟ್ಟಿಯಾಗಿ ಉಳಿಯುತ್ತವೆ.',
    { beatWords: ['Turn', 'Off', 'Tap', 'Save!'] }
  ),
  15: makeWarmUp(
    'grt-wu-15',
    'simon_says',
    'Loud Lion & Soft Mouse!',
    'Loud vs Soft',
    'Contrast loud and soft voices playfully before Chapter 2 finale review.',
    [
      'Clap like a loud happy Lion once!',
      'Tap fingers like a tiny quiet Mouse!',
      'Whisper "Good job, class!" softly to your neighbour!',
    ],
    'ROAR loud once — tiptoe whisper soft!',
    'Can you control both a loud and a soft voice?',
    'Amazing control! Welcome to our Chapter 2 Finale!',
    'Let us test our volume dial! Clap loud like a friendly lion on Card 1, tap softly like a mouse on Card 2, and whisper kindly on Card 3!',
    'Playing with voice volume gets kids tuned in for loud vs soft sounds and our Chapter 2 review.',
    'ನಮ್ಮ ಧ್ವನಿಯ ಆಟ ಆಡೋಣ! ಸಿಂಹದಂತೆ ಒಮ್ಮೆ ಜೋರಾಗಿ ಚಪ್ಪಾಳೆ, ಇಲಿಯಂತೆ ಮೆತ್ತಗೆ ಟ್ಯಾಪ್, ಕೊನೆಗೆ ಪಿಸುಮಾತು!',
    'ಧ್ವನಿಯ ಜೋರು ಮತ್ತು ಮೃದು ವ್ಯತ್ಯಾಸವನ್ನು ಆಟದ ಮೂಲಕ ಕಲಿಯುವುದರಿಂದ ಮಕ್ಕಳಿಗೆ ತುಂಬಾ ಮಜಾ ಬರುತ್ತದೆ.'
  ),
};

interface ThemeEntry {
  theme: string;
  themeKn: string;
  question: string;
  distractors: string[];
  keyPoints: string[];
  exploreMode: ExploreActivityMode;
  riddleLines?: [string, string];
  oddWord?: string;
  memoryPairs?: ExploreMemoryPair[];
  sortConfig?: ExploreSortConfig;
  scrambleConfig?: ExploreScrambleConfig;
}

const TLH_THEME_PHRASES: Record<number, ThemeEntry> = {
  1: {
    theme: 'two little hands and parts of our body',
    themeKn: 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು ಮತ್ತು ನಮ್ಮ ದೇಹದ ಭಾಗಗಳು',
    question: 'Open the magic curtain tiles! What is today’s lesson about?',
    distractors: ['Animals on a Farm', 'Food We Eat'],
    keyPoints: ['hands to clap', 'legs to walk', 'eyes to see', 'body belongs to me'],
    exploreMode: 'magic_curtain',
  },
  2: {
    theme: 'more parts of our body like shoulders, knees, and toes',
    themeKn: 'ಭುಜಗಳು, ಮಂಡಿಗಳು ಮತ್ತು ಕಾಲ್ಬೆರಳುಗಳಂತಹ ಇನ್ನಷ್ಟು ದೇಹದ ಭಾಗಗಳು',
    question: 'Flip and match the 4 body-part pairs to unlock today’s theme!',
    distractors: ['letters of the alphabet', 'how to count ten hats'],
    keyPoints: ['Head', 'Shoulders', 'Knees', 'Toes'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'head', label: 'Head', emoji: '🙂' },
      { id: 'hand', label: 'Hands', emoji: '🙌' },
      { id: 'knee', label: 'Knees', emoji: '🦵' },
      { id: 'foot', label: 'Toes', emoji: '🦶' },
    ],
  },
  3: {
    theme: 'how to use "This is" for one thing and "These are" for many things',
    themeKn: 'ಒಂದು ವಸ್ತುವಿಗೆ "This is" ಮತ್ತು ಅನೇಕ ವಸ್ತುಗಳಿಗೆ "These are" ಬಳಸುವುದು',
    question: 'Sort each body part into ONE (This is) or MANY (These are)!',
    distractors: ['names of wild animals', 'washing hands with soap'],
    keyPoints: ['This is (one)', 'These are (many)', 'nose & mouth', 'eyes & hands'],
    exploreMode: 'picture_sort',
    sortConfig: {
      promptEn: 'Drop each item in the right basket:',
      leftTitle: 'ONE (This is)',
      leftEmoji: '1️⃣',
      rightTitle: 'MANY (These are)',
      rightEmoji: '✌️',
      items: [
        { label: 'Nose', emoji: '👃', bucket: 'left' },
        { label: 'Eyes', emoji: '👀', bucket: 'right' },
        { label: 'Mouth', emoji: '👄', bucket: 'left' },
        { label: 'Hands', emoji: '🙌', bucket: 'right' },
      ],
    },
  },
  4: {
    theme: 'how to greet friends politely and talk about our day',
    themeKn: 'ಸ್ನೇಹಿತರಿಗೆ ವಿನಯದಿಂದ ಶುಭಾಶಯ ತಿಳಿಸಿ ನಮ್ಮ ದಿನದ ಬಗ್ಗೆ ಮಾತನಾಡುವುದು',
    question: 'Solve the riddle! What friendly skill are we learning today?',
    distractors: ['drawing a rainbow', 'counting red caps'],
    keyPoints: ['say hello politely', 'talk about ourselves', 'listen and answer', 'use kind words'],
    exploreMode: 'quick_riddle',
    riddleLines: [
      'I start with a warm smile and a friendly "Hello!"',
      'We use me to talk nicely and listen to our friends.',
    ],
  },
  5: {
    theme: 'the sense organs of our body',
    themeKn: 'ನಮ್ಮ ದೇಹದ ಜ್ಞಾನೇಂದ್ರಿಯಗಳು',
    question: 'Match each sense-organ pair to discover today’s main theme!',
    distractors: ['the names of farm birds', 'how to paint a rainbow'],
    keyPoints: ['Eyes (See)', 'Ears (Hear)', 'Nose (Smell)', 'Tongue (Taste)'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'see', label: 'Eyes · See', emoji: '👁️' },
      { id: 'hear', label: 'Ears · Hear', emoji: '👂' },
      { id: 'smell', label: 'Nose · Smell', emoji: '👃' },
      { id: 'taste', label: 'Tongue · Taste', emoji: '👅' },
    ],
  },
  6: {
    theme: 'tracing our own hand outline and colouring it creatively',
    themeKn: 'ನಮ್ಮ ಕೈಯ ಆಕಾರವನ್ನು ಗುರುತಿಸಿ ಸುಂದರವಾಗಿ ಬಣ್ಣ ತುಂಬುವುದು',
    question: 'Unscramble the secret word to unlock today’s art session!',
    distractors: ['washing clothes at home', 'naming the four seasons'],
    keyPoints: ['place hand flat', 'trace five fingers', 'pick bright colours', 'decorate neatly'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'HAND',
      hintEn: 'We trace all five fingers of this on paper!',
      emoji: '✋',
    },
  },
  7: {
    theme: 'washing our hands properly with soap to stay clean and healthy',
    themeKn: 'ಸ್ವಚ್ಛವಾಗಿ ಮತ್ತು ಆರೋಗ್ಯವಾಗಿರಲು ಸಾಬೂನಿನಿಂದ ಸರಿಯಾಗಿ ಕೈ ತೊಳೆಯುವುದು',
    question: 'Rapid Yes or No! Check each healthy hand habit!',
    distractors: ['counting colourful kites', 'flying like a sparrow'],
    keyPoints: ['wet hands with water', 'rub soap bubbles', 'clean between fingers', 'dry with clean towel'],
    exploreMode: 'yes_no_spotter',
  },
  8: {
    theme: 'capital and small letters from A to F',
    themeKn: 'A ನಿಂದ F ವರೆಗಿನ ದೊಡ್ಡ ಮತ್ತು ಸಣ್ಣ ಅಕ್ಷರಗಳು',
    question: 'Find the odd one out! Which card does NOT belong with letters A–F?',
    distractors: ['the sense organs of our body', 'good morning and good night'],
    keyPoints: ['Aa and Bb', 'Cc and Dd', 'Ee and Ff'],
    exploreMode: 'odd_one_out',
    oddWord: 'Mango Tree',
  },
  9: {
    theme: 'picture words that help us read and remember the alphabet',
    themeKn: 'ವರ್ಣಮಾಲೆಯನ್ನು ಓದಲು ಮತ್ತು ನೆನಪಿಟ್ಟುಕೊಳ್ಳಲು ಸಹಾಯ ಮಾಡುವ ಚಿತ್ರ ಪದಗಳು',
    question: 'Unscramble the secret picture word to start reading!',
    distractors: ['washing hands before lunch', 'parts of a mango tree'],
    keyPoints: ['look at the picture', 'say the word aloud', 'spot the first letter', 'match picture to sound'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'BOOK',
      hintEn: 'It has pages with pictures and stories to read!',
      emoji: '📖',
    },
  },
  10: {
    theme: 'the beginning sounds of words starting with a to e',
    themeKn: 'a ನಿಂದ e ವರೆಗಿನ ಅಕ್ಷರಗಳಿಂದ ಆರಂಭವಾಗುವ ಪದಗಳ ಮೊದಲ ಶಬ್ದಗಳು',
    question: 'Sort each word into the right beginning sound basket!',
    distractors: ['seasons of the year', 'tracing five fingers'],
    keyPoints: ['/a/ as in axe', '/b/ as in bag', '/c/ as in cat', '/d/ dog & /e/ elephant'],
    exploreMode: 'picture_sort',
    sortConfig: {
      promptEn: 'Does the word start with /a/ or /b/?',
      leftTitle: 'Starts with A',
      leftEmoji: '🅰️',
      rightTitle: 'Starts with B',
      rightEmoji: '🅱️',
      items: [
        { label: 'Apple', emoji: '🍎', bucket: 'left' },
        { label: 'Ball', emoji: '⚽', bucket: 'right' },
        { label: 'Ant', emoji: '🐜', bucket: 'left' },
        { label: 'Bag', emoji: '🎒', bucket: 'right' },
      ],
    },
  },
  11: {
    theme: 'finding the odd sound out and revising everything we learned',
    themeKn: 'ಬೇರೆ ಶಬ್ದವನ್ನು ಗುರುತಿಸುವುದು ಮತ್ತು ಕಲಿತ ಎಲ್ಲವನ್ನು ಪುನರವಲೋಕಿಸುವುದು',
    question: 'Play Odd One Out! Which card does NOT belong with our review?',
    distractors: ['planting seeds in a farm', 'cooking healthy dinner'],
    keyPoints: ['listen to first sound', 'compare three words', 'spot the odd one out'],
    exploreMode: 'odd_one_out',
    oddWord: 'Sleep at night',
  },
};

const GRT_THEME_PHRASES: Record<number, ThemeEntry> = {
  1: {
    theme: 'how to greet people politely at every time of the day',
    themeKn: 'ದಿನದ ಪ್ರತಿಯೊಂದು ಸಮಯದಲ್ಲಿಯೂ ಜನರಿಗೆ ವಿನಯದಿಂದ ಶುಭಾಶಯ ತಿಳಿಸುವುದು',
    question: 'Open the magic curtain! What is today’s lesson about?',
    distractors: ['Counting Farm Animals', 'Parts of Our Body'],
    keyPoints: ['Namaste', 'Good morning', 'Good afternoon', 'Good evening & Good night'],
    exploreMode: 'magic_curtain',
  },
  2: {
    theme: 'matching daily actions with the right polite greeting',
    themeKn: 'ದೈನಂದಿನ ಕೆಲಸಗಳನ್ನು ಸರಿಯಾದ ವಿನಯದ ಶುಭಾಶಯದೊಂದಿಗೆ ಹೊಂದಿಸುವುದು',
    question: 'Sort each greeting into Daytime or Evening/Night!',
    distractors: ['drawing a rainbow', 'counting red mangoes'],
    keyPoints: ['morning to midday', 'evening & bedtime', 'polite smiles', 'daily routine'],
    exploreMode: 'picture_sort',
    sortConfig: {
      promptEn: 'When do we say each polite greeting?',
      leftTitle: 'Morning / Day',
      leftEmoji: '☀️',
      rightTitle: 'Evening / Night',
      rightEmoji: '🌙',
      items: [
        { label: 'Good Morning', emoji: '🌅', bucket: 'left' },
        { label: 'Good Night', emoji: '😴', bucket: 'right' },
        { label: 'Good Afternoon', emoji: '🌞', bucket: 'left' },
        { label: 'Good Evening', emoji: '🌇', bucket: 'right' },
      ],
    },
  },
  3: {
    theme: 'reading and tracing letters G to P clearly',
    themeKn: 'G ನಿಂದ P ವರೆಗಿನ ಅಕ್ಷರಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಓದುವುದು ಮತ್ತು ಬರೆಯುವುದು',
    question: 'Find the odd one out to spot today’s letter group!',
    distractors: ['healthy fruits we eat', 'hopscotch counting'],
    keyPoints: ['Gg to Jj', 'Kk to Mm', 'Nn to Pp'],
    exploreMode: 'odd_one_out',
    oddWord: 'Good Night',
  },
  4: {
    theme: 'the beginning sounds of letters F to J',
    themeKn: 'F ನಿಂದ J ವರೆಗಿನ ಅಕ್ಷರಗಳ ಆರಂಭಿಕ ಶಬ್ದಗಳು',
    question: 'Unscramble this F–J word to kick off today’s sounds!',
    distractors: ['winter and summer clothes', 'family meal times'],
    keyPoints: ['Fan (/f/)', 'Gate (/g/)', 'Hat (/h/)', 'Jug (/j/)'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'GATE',
      hintEn: 'We open this to enter a school or house! Starts with G.',
      emoji: '🚪',
    },
  },
  5: {
    theme: 'fun body action words from the rhyme Hop a Little',
    themeKn: '"Hop a Little" ಪದ್ಯದ ಮೋಜಿನ ದೇಹದ ಕ್ರಿಯಾಪದಗಳು',
    question: 'Flip & match all 4 action pairs from Hop a Little!',
    distractors: ['names of vegetables', 'capital letters A to E'],
    keyPoints: ['hop a little', 'jump a little', 'clap & bend', 'skip & run'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'hop', label: 'Hop', emoji: '🐸' },
      { id: 'jump', label: 'Jump', emoji: '🦘' },
      { id: 'clap', label: 'Clap', emoji: '👏' },
      { id: 'run', label: 'Run', emoji: '🏃' },
    ],
  },
  6: {
    theme: 'playing together nicely and talking politely on the playground',
    themeKn: 'ಆಟದ ಮೈದಾನದಲ್ಲಿ ಒಟ್ಟಿಗೆ ಚೆನ್ನಾಗಿ ಆಡುವುದು ಮತ್ತು ವಿನಯದಿಂದ ಮಾತನಾಡುವುದು',
    question: 'Solve the riddle about our playground theme!',
    distractors: ['sense organs of the body', 'names of four seasons'],
    keyPoints: ['take turns happily', 'play with friends', 'say please & thank you', 'talk about games'],
    exploreMode: 'quick_riddle',
    riddleLines: [
      'We run, laugh, share swings, and take turns happily with friends!',
      'Saying "Please" and "Thank you" makes this place joyful for all.',
    ],
  },
  7: {
    theme: 'matching action words with simple sentences about what we do',
    themeKn: 'ಕ್ರಿಯಾಪದಗಳನ್ನು ನಾವು ಮಾಡುವ ಕೆಲಸಗಳ ಸರಳ ವಾಕ್ಯಗಳೊಂದಿಗೆ ಹೊಂದಿಸುವುದು',
    question: 'Rapid Yes or No! Check each sentence clue!',
    distractors: ['tracing circles and stars', 'bedtime greetings'],
    keyPoints: ['read short sentences', 'match word to action', 'point and act it out', 'speak clearly'],
    exploreMode: 'yes_no_spotter',
  },
  8: {
    theme: 'playing hopscotch and following simple number and word steps',
    themeKn: 'ಕುಂಟೆಬಿಲ್ಲೆ ಆಡುವುದು ಮತ್ತು ಸರಳ ಸಂಖ್ಯೆ ಹಾಗೂ ಪದಗಳ ಹಂತಗಳನ್ನು ಪಾಲಿಸುವುದು',
    question: 'Unscramble the action word used in hopscotch!',
    distractors: ['sparrow eggs in a nest', 'washing hands with soap'],
    keyPoints: ['hop on numbers', 'keep your balance', 'wait for your turn', 'cheer for friends'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'JUMP',
      hintEn: 'Do this cheerfully from box to box in hopscotch!',
      emoji: '🦘',
    },
  },
  9: {
    theme: 'vowel letters a, e, i, o, u inside simple words',
    themeKn: 'ಸರಳ ಪದಗಳಲ್ಲಿರುವ a, e, i, o, u ಸ್ವರಾಕ್ಷರಗಳು',
    question: 'Sort each letter into VOWEL or OTHER LETTER!',
    distractors: ['morning greeting habits', 'monkey and cap seller'],
    keyPoints: ['vowel a & e', 'vowel i & o', 'vowel u', 'consonants'],
    exploreMode: 'picture_sort',
    sortConfig: {
      promptEn: 'Drop each letter into the right basket:',
      leftTitle: 'Vowel (a e i o u)',
      leftEmoji: '⭐',
      rightTitle: 'Other Letter',
      rightEmoji: '🔤',
      items: [
        { label: 'Letter A', emoji: '🅰️', bucket: 'left' },
        { label: 'Letter B', emoji: '🅱️', bucket: 'right' },
        { label: 'Letter E', emoji: '🇪', bucket: 'left' },
        { label: 'Letter M', emoji: 'Ⓜ️', bucket: 'right' },
      ],
    },
  },
  10: {
    theme: 'the beginning sounds of letters K to O and spotting the odd one out',
    themeKn: 'K ನಿಂದ O ವರೆಗಿನ ಅಕ್ಷರಗಳ ಮೊದಲ ಶಬ್ದಗಳು ಮತ್ತು ಬೇರೆ ಪದವನ್ನು ಗುರುತಿಸುವುದು',
    question: 'Play Odd One Out! Which card does NOT fit K–O sounds?',
    distractors: ['planting mango trees', 'counting ten fingers'],
    keyPoints: ['Kite (/k/)', 'Lion (/l/)', 'Mango (/m/)'],
    exploreMode: 'odd_one_out',
    oddWord: 'Good Evening',
  },
  11: {
    theme: 'recognising and writing letters Q to Z neatly',
    themeKn: 'Q ನಿಂದ Z ವರೆಗಿನ ಅಕ್ಷರಗಳನ್ನು ಗುರುತಿಸಿ ನೀಟಾಗಿ ಬರೆಯುವುದು',
    question: 'Match each Q–Z picture letter pair!',
    distractors: ['parts of the face', 'good afternoon habits'],
    keyPoints: ['Qq Queen', 'Rr Rabbit', 'Ss Sun', 'Zz Zebra'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'q', label: 'Q · Queen', emoji: '👑' },
      { id: 'r', label: 'R · Rabbit', emoji: '🐰' },
      { id: 's', label: 'S · Sun', emoji: '☀️' },
      { id: 'z', label: 'Z · Zebra', emoji: '🦓' },
    ],
  },
  12: {
    theme: 'talking about our loving family members',
    themeKn: 'ನಮ್ಮ ಪ್ರೀತಿಯ ಕುಟುಂಬದ ಸದಸ್ಯರ ಬಗ್ಗೆ ಮಾತನಾಡುವುದು',
    question: 'Solve the riddle — who are we talking about today?',
    distractors: ['wild jungle animals', 'rainy day umbrellas'],
    keyPoints: ['mother & father', 'sister & brother', 'grandparents', 'love & respect family'],
    exploreMode: 'quick_riddle',
    riddleLines: [
      'They love you, care for you, and share warm smiles at home every day.',
      'Mother, father, sister, brother, and grandparents all belong here!',
    ],
  },
  13: {
    theme: 'the lovely story of the little sparrow family and their nest',
    themeKn: 'ಪುಟ್ಟ ಗುಬ್ಬಚ್ಚಿ ಕುಟುಂಬ ಮತ್ತು ಅವುಗಳ ಗೂಡಿನ ಸುಂದರ ಕಥೆ',
    question: 'Rapid Yes or No! Check each clue about our gentle bird story!',
    distractors: ['tracing letters A to F', 'brushing our teeth'],
    keyPoints: ['sparrow builds nest', 'tiny eggs hatch', 'baby birds grow', 'family flies together'],
    exploreMode: 'yes_no_spotter',
  },
  14: {
    theme: 'saving water and keeping our bathroom clean and safe',
    themeKn: 'ನೀರನ್ನು ಉಳಿಸುವುದು ಮತ್ತು ಶೌಚಾಲಯವನ್ನು ಸ್ವಚ್ಛ ಹಾಗೂ ಸುರಕ್ಷಿತವಾಗಿಡುವುದು',
    question: 'Sort each habit into Water Saver or Water Waster!',
    distractors: ['names of farm animals', 'singing hop a little'],
    keyPoints: ['turn off tap', 'use mug carefully', 'keep floor dry', 'save water'],
    exploreMode: 'picture_sort',
    sortConfig: {
      promptEn: 'Is it a smart water habit or a wasteful habit?',
      leftTitle: 'Water Saver',
      leftEmoji: '💧',
      rightTitle: 'Not Good',
      rightEmoji: '🚫',
      items: [
        { label: 'Turn off tap', emoji: '✅', bucket: 'left' },
        { label: 'Leave tap open', emoji: '🚰', bucket: 'right' },
        { label: 'Keep floor dry', emoji: '🧹', bucket: 'left' },
        { label: 'Splash water', emoji: '💦', bucket: 'right' },
      ],
    },
  },
  15: {
    theme: 'loud and soft sounds and reviewing the whole alphabet from A to Z',
    themeKn: 'ಜೋರಾದ ಮತ್ತು ಮೃದುವಾದ ಶಬ್ದಗಳು ಹಾಗೂ A ನಿಂದ Z ವರೆಗಿನ ವರ್ಣಮಾಲೆಯ ಪುನರವಲೋಕನ',
    question: 'Tap each Grand Clue Card to unlock our Chapter 2 Finale!',
    distractors: ['eating healthy lunch', 'four seasons weather'],
    keyPoints: ['loud vs soft voice', 'read A to Z', 'say polite greetings', 'celebrate Chapter 2'],
    exploreMode: 'mystery_clues',
  },
};

const UNIVERSAL_MODE_CYCLE: ExploreActivityMode[] = [
  'magic_curtain',
  'memory_flip',
  'picture_sort',
  'word_scramble',
  'quick_riddle',
  'yes_no_spotter',
  'odd_one_out',
  'mystery_clues',
];

function buildUniversalTopicWarmUp(
  sceneNumber: number,
  cleanedTitle: string,
  keyWords: string[]
): WarmUpMindsetPlan {
  const format = WARM_UP_FORMAT_CYCLE[(Math.max(1, sceneNumber) - 1 + cleanedTitle.length) % WARM_UP_FORMAT_CYCLE.length];
  const w1 = keyWords[0] || cleanedTitle.split(' ')[0] || 'Smile';
  const w2 = keyWords[1] || 'Listen';
  const w3 = keyWords[2] || 'Speak';
  const w4 = keyWords[3] || 'Cheer';

  switch (format) {
    case 'rhythm_clap':
      return makeWarmUp(
        `uni-wu-${sceneNumber}`,
        'rhythm_clap',
        `${cleanedTitle} Rhythm Beat!`,
        cleanedTitle,
        `Wake up ears and voice using key words from ${cleanedTitle}.`,
        [
          `Tap Beat 1 softly and say "${w1}".`,
          `Tap Beat 2 and say "${w2}".`,
          `Tap Beats 3 & 4 saying "${w3}, ${w4}!"`,
        ],
        `${w1}! ${w2}! ${w3}! ${w4}!`,
        `Did our whole class chant the ${cleanedTitle} beat together?`,
        `Awesome rhythm! You are tuned in for ${cleanedTitle}!`,
        `Children, let us wake up our voices with a fun 4-beat rhythm for "${cleanedTitle}"! Tap each beat card and repeat the word together!`,
        `Saying today’s key words in a gentle rhythm wakes up listening and prepares young minds for ${cleanedTitle}.`,
        `ಮಕ್ಕಳೇ, "${cleanedTitle}" ವಿಷಯಕ್ಕೆ ಒಂದು ಮೋಜಿನ 4-ಬೀಟ್ ಲಯದ ಆಟ ಆಡೋಣ! ಪ್ರತಿಯೊಂದು ಬೀಟ್ ಒತ್ತಿ ಪದಗಳನ್ನು ಒಟ್ಟಿಗೆ ಹೇಳಿ!`,
        `ಇವತ್ತಿನ ಮುಖ್ಯ ಪದಗಳನ್ನು ಲಯದಲ್ಲಿ ಹೇಳುವುದರಿಂದ ಮನಸ್ಸು ಚುರುಕಾಗಿ ಪಾಠಕ್ಕೆ ಸಿದ್ಧವಾಗುತ್ತದೆ.`,
        { beatWords: [w1.slice(0, 10), w2.slice(0, 10), w3.slice(0, 10), w4.slice(0, 10)] }
      );
    case 'quick_poll':
      return makeWarmUp(
        `uni-wu-${sceneNumber}`,
        'quick_poll',
        `Class Spark Vote: ${cleanedTitle}`,
        cleanedTitle,
        `Get every child curious and sharing before exploring ${cleanedTitle}.`,
        [
          `Look at the 3 choices about "${cleanedTitle}".`,
          'Raise your hand and vote as a class!',
          'Say your favourite word loudly with a smile!',
        ],
        'Look, choose, and cheer your pick!',
        'Is everyone curious and ready to explore today?',
        'Wonderful votes! Let us explore together!',
        `Before we start "${cleanedTitle}", let us take a quick class vote! Tap your favourite word and say it clearly together!`,
        `Giving young learners a quick choice connected to ${cleanedTitle} sparks instant curiosity and joyful talking.`,
        `"${cleanedTitle}" ಶುರು ಮಾಡುವ ಮುನ್ನ ಒಂದು ಪುಟ್ಟ ಮತದಾನ ಮಾಡೋಣ! ನಿಮಗೆ ಇಷ್ಟವಾದ ಪದವನ್ನು ಒತ್ತಿ ಜೋರಾಗಿ ಹೇಳಿ!`,
        `ಪಾಠಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ಆಯ್ಕೆ ನೀಡುವುದರಿಂದ ಮಕ್ಕಳಲ್ಲಿ ತಕ್ಷಣ ಕುತೂಹಲ ಮತ್ತು ಉತ್ಸಾಹ ಮೂಡುತ್ತದೆ.`,
        {
          pollQuestion: `Which word from "${cleanedTitle}" makes you most curious?`,
          pollOptions: [
            { label: w1, emoji: '🌟', replyEn: `Nice pick — ${w1}!` },
            { label: w2, emoji: '🎈', replyEn: `Great choice — ${w2}!` },
            { label: w3, emoji: '✨', replyEn: `Awesome — ${w3}!` },
          ],
        }
      );
    case 'breathing_wave':
      return makeWarmUp(
        `uni-wu-${sceneNumber}`,
        'breathing_wave',
        `Calm Mind Breath for ${cleanedTitle}`,
        cleanedTitle,
        `Help children settle calmly and focus their minds on ${cleanedTitle}.`,
        [
          'Sit tall and breathe in gently as the circle grows.',
          `Think happily of one thing you know about "${w1}".`,
          'Breathe out softly with a bright, confident smile.',
        ],
        'Breathe in calm... picture it... breathe out and smile!',
        'Do your eyes and mind feel bright and peaceful?',
        'Calm, focused, and ready to learn!',
        `Let us take three gentle breaths to open our minds for "${cleanedTitle}". Watch the glowing circle and breathe together with a soft smile!`,
        `A calm breathing reset helps every child listen deeply when we explore ${cleanedTitle}.`,
        `"${cleanedTitle}" ಕಲಿಯಲು ಮನಸ್ಸನ್ನು ಶಾಂತಗೊಳಿಸಲು ಮೂರು ಮೆತ್ತನೆಯ ಉಸಿರಾಟ ಮಾಡೋಣ. ವೃತ್ತವನ್ನು ನೋಡಿ ಒಟ್ಟಿಗೆ ಉಸಿರಾಡಿ!`,
        `ಶಾಂತ ಉಸಿರಾಟವು ಮಕ್ಕಳು ಗಮನವಿಟ್ಟು ಕೇಳಲು ಮತ್ತು ಸುಲಭವಾಗಿ ಕಲಿಯಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.`
      );
    case 'sky_trace':
      return makeWarmUp(
        `uni-wu-${sceneNumber}`,
        'sky_trace',
        `Magic Air Challenge: ${w1}!`,
        cleanedTitle,
        `Wake up eyes, hands, and imagination for ${cleanedTitle}.`,
        [
          `Trace the first letter of "${w1}" big in the air!`,
          `Whisper "${w1}" and "${w2}" softly twice!`,
          'Smile proudly and rest both hands on your lap!',
        ],
        `Sky-write "${w1.charAt(0).toUpperCase()}" and whisper "${w1}"!`,
        'Did your magic finger complete all three warm-ups?',
        'Super focus! You are ready to explore!',
        `Pointer fingers up, children! Let us do our quick sky-trace warm-up connected to "${cleanedTitle}"!`,
        `Using our hands to draw letters and whisper words builds quick focus before our E2 discovery activity.`,
        `ಮಕ್ಕಳೇ, ನಿಮ್ಮ ಬೆರಳನ್ನು ಗಾಳಿಯಲ್ಲಿ ಮೇಲೆತ್ತಿ! "${cleanedTitle}" ಕುರಿತ ಈ ಚಿಕ್ಕ ಚಾಲೆಂಜ್ ಮಾಡಿ!`,
        `ಗಾಳಿಯಲ್ಲಿ ಅಕ್ಷರ ಬರೆದು ಪದಗಳನ್ನು ಹೇಳುವುದರಿಂದ E2 ಚಟುವಟಿಕೆಗೆ ಮನಸ್ಸು ಚುರುಕಾಗುತ್ತದೆ.`
      );
    case 'simon_says':
    default:
      return makeWarmUp(
        `uni-wu-${sceneNumber}`,
        'simon_says',
        `Action Spark: ${cleanedTitle}!`,
        cleanedTitle,
        `Bring happy energy and quick listening into ${cleanedTitle}.`,
        [
          `Clap once softly when I say "${w1}"!`,
          `Point upward cheerfully when I say "${w2}"!`,
          'Freeze like a smiling statue — eyes on front!',
        ],
        `Clap for "${w1}"! Point for "${w2}"! Freeze!`,
        'Are your eyes bright and body ready for class?',
        'Awesome energy! Let us jump into E2 Explore!',
        `Let us play a speedy 2-minute Teacher Says game to wake up for "${cleanedTitle}"! Listen closely and follow each action card!`,
        `Active warm-ups help Class 1 students stay cheerful, alert, and ready to enjoy ${cleanedTitle}.`,
        `"${cleanedTitle}" ಪಾಠಕ್ಕೆ ಚುರುಕಾಗಲು 2 ನಿಮಿಷದ ಟೀಚರ್ ಸೇಸ್ ಆಟ ಆಡೋಣ! ಪ್ರತಿಯೊಂದು ಕಾರ್ಡ್‌ನಂತೆ ಅಭಿನಯಿಸಿ!`,
        `ಚುರುಕಾದ ವಾರ್ಮ್-ಅಪ್‌ನಿಂದ ಮಕ್ಕಳು ಸಂತೋಷದಿಂದ ಮತ್ತು ಗಮನವಿಟ್ಟು ಕಲಿಯುತ್ತಾರೆ.`
      );
  }
}

export interface SessionThemeMeta {
  isFirstSession: boolean;
  themePhrase: string;
  themePhraseKn: string;
  bridgeSentence: string;
  conceptPrompt: string;
  distractorThemes: string[];
  keyPoints: string[];
  exploreMode: ExploreActivityMode;
  riddleLines?: [string, string];
  oddWord?: string;
  memoryPairs?: ExploreMemoryPair[];
  sortConfig?: ExploreSortConfig;
  scrambleConfig?: ExploreScrambleConfig;
  warmUpMindset: WarmUpMindsetPlan;
}

export function getTlhSessionTheme(sceneNumber: number, title: string, keyWords: string[]): SessionThemeMeta {
  const entry = TLH_THEME_PHRASES[sceneNumber];
  const isFirstSession = sceneNumber <= 1;
  const themePhrase = entry?.theme || title.toLowerCase();
  const themePhraseKn = entry?.themeKn || `"${title}" ವಿಷಯ`;
  const exploreMode =
    entry?.exploreMode || UNIVERSAL_MODE_CYCLE[(Math.max(1, sceneNumber) - 1) % UNIVERSAL_MODE_CYCLE.length];
  return {
    isFirstSession,
    themePhrase,
    themePhraseKn,
    bridgeSentence: `Let us learn today about ${themePhrase}!`,
    conceptPrompt:
      entry?.question ||
      (isFirstSession
        ? 'Look at the picture and discover what today’s lesson is about.'
        : 'Look closely and discover the main theme of this session.'),
    distractorThemes: entry?.distractors || ['Farm Animals', 'Rainy Day Fun'],
    keyPoints: entry?.keyPoints || keyWords.slice(0, 4),
    exploreMode,
    riddleLines: entry?.riddleLines,
    oddWord: entry?.oddWord,
    memoryPairs: entry?.memoryPairs,
    sortConfig: entry?.sortConfig,
    scrambleConfig: entry?.scrambleConfig,
    warmUpMindset: TLH_WARMUPS[sceneNumber] || buildUniversalTopicWarmUp(sceneNumber, title, keyWords),
  };
}

export function getGrtSessionTheme(sceneNumber: number, title: string, keyWords: string[]): SessionThemeMeta {
  const entry = GRT_THEME_PHRASES[sceneNumber];
  const isFirstSession = sceneNumber <= 1;
  const themePhrase = entry?.theme || title.toLowerCase();
  const themePhraseKn = entry?.themeKn || `"${title}" ವಿಷಯ`;
  const exploreMode =
    entry?.exploreMode || UNIVERSAL_MODE_CYCLE[(Math.max(1, sceneNumber) - 1) % UNIVERSAL_MODE_CYCLE.length];
  return {
    isFirstSession,
    themePhrase,
    themePhraseKn,
    bridgeSentence: `Let us learn today about ${themePhrase}!`,
    conceptPrompt:
      entry?.question ||
      (isFirstSession
        ? 'Look at the picture and discover what today’s lesson is about.'
        : 'Look closely and discover the main theme of this session.'),
    distractorThemes: entry?.distractors || ['Body Parts', 'Healthy Food'],
    keyPoints: entry?.keyPoints || keyWords.slice(0, 4),
    exploreMode,
    riddleLines: entry?.riddleLines,
    oddWord: entry?.oddWord,
    memoryPairs: entry?.memoryPairs,
    sortConfig: entry?.sortConfig,
    scrambleConfig: entry?.scrambleConfig,
    warmUpMindset: GRT_WARMUPS[sceneNumber] || buildUniversalTopicWarmUp(sceneNumber, title, keyWords),
  };
}

/* ── UNIT 2 CHAPTER 1 (PICTURE TIME) TOPIC-BASED WARM-UPS & E2 MODES ───────── */
const PT_WARMUPS: Record<number, WarmUpMindsetPlan> = {
  1: makeWarmUp(
    'pt-wu-1',
    'simon_says',
    'Jungle Look-Around Freeze!',
    'Animals & Birds',
    'Wake up curiosity about wild animals and birds with playful poses.',
    [
      'Roar softly like a lion beside your desk.',
      'Swing gently like a monkey on a branch.',
      'Flap softly like an owl and freeze with a smile!',
    ],
    'Lion roar! Monkey swing! Owl flap! Freeze!',
    'Ready to spot all the animals on page 47?',
    'Super jungle explorers! Let us open Picture Time!',
    'Stand happily beside your place! Today we visit a forest full of animals and birds. Let us act like a lion, a monkey, and an owl!',
    'Physical animal poses help children connect English animal names with fun actions before discovering the picture scene in E2.',
    'ನಿಮ್ಮ ಜಾಗದ ಪಕ್ಕದಲ್ಲಿ ಸಂತೋಷವಾಗಿ ನಿಲ್ಲಿ! ಇಂದು ನಾವು ಪ್ರಾಣಿ-ಪಕ್ಷಿಗಳ ಕಾಡಿಗೆ ಹೋಗೋಣ. ಸಿಂಹ, ಕೋತಿ ಮತ್ತು ಗೂಬೆಯಂತೆ ಅಭಿನಯಿಸಿ!',
    'ಪ್ರಾಣಿಗಳ ಅಭಿನಯ ಮಾಡುವುದರಿಂದ E2 ಆಟದಲ್ಲಿ ಅವುಗಳ ಹೆಸರುಗಳನ್ನು ನೆನಪಿಸಿಕೊಳ್ಳುವುದು ಸುಲಭವಾಗುತ್ತದೆ.'
  ),
  2: makeWarmUp(
    'pt-wu-2',
    'rhythm_clap',
    '1–10 Fish Bubble Clap Beat!',
    'Count 1–10',
    'Build cheerful rhythm for counting one to ten before singing the fish rhyme.',
    [
      'Clap 1-2-3-4-5 softly like bubbling water.',
      'Wiggle hands like a tiny swimming fish!',
      'Count 6-7-8-9-10 with bright smiles!',
    ],
    'One! Two! Three! Four! Five! — Fish splash!',
    'Did you count smoothly from one to ten?',
    'Splashing job! You are ready for Fun with Numbers!',
    'Let us make a gentle water rhythm! Tap each beat card and count with your ten fingers like little pond bubbles!',
    'Rhythmic counting prepares young learners to sing "One, two, three, four, five, Once I caught a fish alive."',
    'ನೀರಿನ ಗುಳ್ಳೆಗಳಂತೆ ಮೃದುವಾದ ತಾಳ ಹಾಕೋಣ! ಪ್ರತಿ ಬೀಟ್ ಒತ್ತಿ ನಿಮ್ಮ ಹತ್ತು ಬೆರಳುಗಳಿಂದ ಎಣಿಸಿ!',
    'ತಾಳಬದ್ಧ ಎಣಿಕೆಯು ಮಕ್ಕಳು "Fun with Numbers" ಹಾಡನ್ನು ಸುಲಭವಾಗಿ ಹಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
    { beatWords: ['One–Five', 'Fish Alive', 'Six–Ten', 'Let Go!'] }
  ),
  3: makeWarmUp(
    'pt-wu-3',
    'sky_trace',
    'Swim & Sky-Trace a–b–c!',
    'Alphabet Order',
    'Warm up fingers and wrists to join lowercase letters a to z smoothly.',
    [
      'Wiggle both hands like a happy fish swimming left and right.',
      'Draw a big lowercase "a" and "b" in the air!',
      'Now sky-trace "c" and "d" slowly together!',
    ],
    'Swim left! Swim right! Air-trace a, b, c, d!',
    'Are your fingers warmed up for connecting dots a to z?',
    'Neat air writing! Now let us discover today’s fish puzzle!',
    'Put one finger up like a magic pencil! Let us warm up our hands by drawing small letters a, b, c, and d in the air!',
    'Air-tracing prepares fine motor control for the textbook a–z fish connect-the-dots drawing on page 49.',
    'ಒಂದು ಬೆರಳನ್ನು ಮ್ಯಾಜಿಕ್ ಪೆನ್ಸಿಲ್‌ನಂತೆ ಮೇಲೆ ಎತ್ತಿ! ಗಾಳಿಯಲ್ಲಿ ಸಣ್ಣ ಅಕ್ಷರಗಳಾದ a, b, c, d ಬರೆಯೋಣ!',
    'ಗಾಳಿಯಲ್ಲಿ ಬರೆಯುವುದರಿಂದ ಪುಟ 49ರ a–z ಚುಕ್ಕೆ ಚಿತ್ರ ಸೇರಿಸಲು ಕೈ ಸುಲಭವಾಗಿ ಸಿದ್ಧವಾಗುತ್ತದೆ.'
  ),
  4: makeWarmUp(
    'pt-wu-4',
    'quick_poll',
    'Five-Finger Monkey Check!',
    'Countdown 5→3',
    'Connect fingers to simple backward counting from five.',
    [
      'Hold up all 5 fingers on one hand.',
      'Pick your favourite number between 5, 4, and 3!',
      'Fold one finger down whenever a monkey falls!',
    ],
    'Five fingers up! Fold one down — how many left?',
    'Ready to count backwards with the little monkeys?',
    'Smart counters! Let us discover Five Little Monkeys!',
    'Hold up five wiggly fingers! Which number of monkeys do you want to pretend to be right now? Tap and count!',
    'Choosing a number personally gets kids excited for the backward countdown song on page 50.',
    'ಐದು ಬೆರಳುಗಳನ್ನು ಮೇಲಕ್ಕೆ ಎತ್ತಿ! ನಿಮಗೆ 5, 4, ಅಥವಾ 3 ರಲ್ಲಿ ಯಾವ ಸಂಖ್ಯೆ ಇಷ್ಟ? ಒತ್ತಿ ಎಣಿಸಿ!',
    'ಸಂಖ್ಯೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡುವುದರಿಂದ ಪುಟ 50ರ ಹಿಂದಿನಿಂದ ಎಣಿಸುವ ಪದ್ಯಕ್ಕೆ ಮಕ್ಕಳ ಆಸಕ್ತಿ ಹೆಚ್ಚುತ್ತದೆ.',
    {
      pollQuestion: 'Hold up 5 fingers! If 1 folds down, how many fingers stand?',
      pollOptions: [
        { label: '4 Fingers', emoji: '🖐️', replyEn: 'Yes! Five take away one leaves four!' },
        { label: '3 Fingers', emoji: '🤟', replyEn: 'Three is left when two fold down!' },
        { label: '5 Fingers', emoji: '✋', replyEn: 'All five ready to jump!' },
      ],
    }
  ),
  5: makeWarmUp(
    'pt-wu-5',
    'breathing_wave',
    'Gentle Knee-Hug & Calm Breath!',
    'Safe Play',
    'Calm the body and notice how gently we care for our knees when we fall.',
    [
      'Sit nicely and place both palms gently on your knees.',
      'Take one slow deep breath in through your nose.',
      'Breathe out softly and smile: "I play safely!"',
    ],
    'Breathe in calm… breathe out safe smiles!',
    'Do you feel calm and ready to finish our monkey poem?',
    'So peaceful! Let us see what happens to the last monkeys!',
    'Put both hands gently on your knees like our little monkeys! Breathe in slowly and breathe out with a happy smile.',
    'A calm breath connects directly to the poem ending where each monkey sits softly holding his knee.',
    'ಎರಡೂ ಕೈಗಳನ್ನು ಮೊಣಕಾಲಿನ ಮೇಲೆ ಮೆತ್ತಗೆ ಇಡಿ! ನಿಧಾನವಾಗಿ ಉಸಿರು ತೆಗೆದುಕೊಂಡು ನಗುತ್ತಾ ಬಿಡಿ.',
    'ಶಾಂತ ಉಸಿರಾಟವು ಪದ್ಯದ ಕೊನೆಯಲ್ಲಿ ಕೋತಿಗಳು ಸುರಕ್ಷಿತವಾಗಿ ಮೊಣಕಾಲು ಹಿಡಿದು ಕುಳಿತ ಕಲ್ಪನೆಗೆ ಜೋಡಿಸುತ್ತದೆ.'
  ),
  6: makeWarmUp(
    'pt-wu-6',
    'rhythm_clap',
    'Sight-Word Snap Beat!',
    'each · is · and',
    'Sharpen listening and reading speed for short sight words.',
    [
      'Snap or clap once for "each"!',
      'Snap or clap once for "is"!',
      'Clap twice together for "and — holding"!',
    ],
    'each! is! and! — read fast, read clear!',
    'Can you read those three short words in a flash?',
    'Speedy readers! Ready to explore today’s word boxes!',
    'Let us play a fast clap beat with our sight words from page 51: each, is, and! Watch and clap every word!',
    'Short rhythmic repetition helps Class 1 learners store high-frequency sight words visually and aurally.',
    'ಪುಟ 51ರ ನೋಡಿ ಓದುವ ಪದಗಳಿಗೆ ಚಪ್ಪಾಳೆ ತಾಳ ಹಾಕೋಣ: each, is, and!',
    'ಲಯಬದ್ಧ ಪುನರಾವರ್ತನೆಯು ಮಕ್ಕಳಿಗೆ ಹೊಸ ಪದಗಳನ್ನು ವೇಗವಾಗಿ ಗುರುತಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
    { beatWords: ['each', 'is', 'and', 'holding'] }
  ),
  7: makeWarmUp(
    'pt-wu-7',
    'simon_says',
    'Rhyme-Hop: Ten–Hen–Pen!',
    '-en Word Family',
    'Tune ears to identical "-en" ending sounds before the page 52 exercise.',
    [
      'Nod your head when you hear "ten – hen"!',
      'Tap the desk lightly when you hear "pen – men"!',
      'Hold your arms like a cozy cave for "den"!',
    ],
    'Ten! Hen! Pen! Men! Den! — same ending sound!',
    'Did you hear "-en" at the end of every word?',
    'Super listening ears! Let us build -en words!',
    'Listen closely to my rhyming words! Whenever two words end with "-en", nod and smile happily!',
    'Hearing the rhyme family orally first makes filling the _en blanks on page 52 effortless and joyful.',
    'ನನ್ನ ಪ್ರಾಸಪದಗಳನ್ನು ಗಮನದಿಂದ ಕೇಳಿ! ಪದದ ಕೊನೆಯಲ್ಲಿ "-en" ಶಬ್ದ ಕೇಳಿಸಿದಾಗಲೆಲ್ಲಾ ತಲೆ ಆಡಿಸಿ ನಗಿ!',
    'ಮೊದಲು ಕಿವಿಯಿಂದ ಪ್ರಾಸ ಶಬ್ದವನ್ನು ಕೇಳಿದರೆ ಪುಟ 52ರ ಅಭ್ಯಾಸ ಸುಲಭವಾಗುತ್ತದೆ.'
  ),
  8: makeWarmUp(
    'pt-wu-8',
    'quick_poll',
    'Favourite Animal Cheer!',
    'Chapter Recap',
    'Celebrate everything learned in Picture Time before the final matching challenge.',
    [
      'Think of the 6 animals on page 53: Lion, Monkey, Fish, Elephant, Frog, Rabbit.',
      'Vote for your favourite animal today!',
      'Say its name and starting letter aloud!',
    ],
    'Pick your favourite animal and cheer its name!',
    'Ready to match all 6 animals and finish Chapter 1?',
    'Chapter 1 superstars! Let us play the final matching challenge!',
    'We met so many wonderful animal friends in Picture Time! Which animal from page 53 is your favourite? Vote and say its name loudly!',
    'Letting children choose their favourite animal sparks warm engagement right before the page 53 recap match.',
    'Picture Time ಪಾಠದಲ್ಲಿ ನಾವು ಹಲವಾರು ಪ್ರಾಣಿ ಮಿತ್ರರನ್ನು ನೋಡಿದೆವು! ನಿಮಗೆ ಅತಿ ಇಷ್ಟವಾದ ಪ್ರಾಣಿ ಯಾವುದು? ಒತ್ತಿ ಹೆಸರು ಹೇಳಿ!',
    'ಇಷ್ಟದ ಪ್ರಾಣಿಯನ್ನು ಆರಿಸುವುದರಿಂದ ಪುಟ 53ರ ಹೊಂದಾಣಿಕೆ ಚಟುವಟಿಕೆಗೆ ಉತ್ಸಾಹ ಹೆಚ್ಚುತ್ತದೆ.',
    {
      pollQuestion: 'Which animal from page 53 is your favourite?',
      pollOptions: [
        { label: 'Lion', emoji: '🦁', replyEn: 'Roar! L is for Lion!' },
        { label: 'Elephant', emoji: '🐘', replyEn: 'Big trunk! E is for Elephant!' },
        { label: 'Rabbit', emoji: '🐰', replyEn: 'Soft hop! R is for Rabbit!' },
      ],
    }
  ),
};

const PT_THEME_PHRASES: Record<
  number,
  {
    theme: string;
    themeKn: string;
    question: string;
    distractors: string[];
    keyPoints: string[];
    exploreMode?: ExploreActivityMode;
    riddleLines?: [string, string];
    oddWord?: string;
    memoryPairs?: ExploreMemoryPair[];
    sortConfig?: ExploreSortConfig;
    scrambleConfig?: ExploreScrambleConfig;
  }
> = {
  1: {
    theme: 'Picture Time — spotting animals and birds in a forest scene',
    themeKn: 'ಚಿತ್ರದ ಸಮಯ — ಕಾಡಿನ ಚಿತ್ರದಲ್ಲಿ ಪ್ರಾಣಿ ಮತ್ತು ಪಕ್ಷಿಗಳನ್ನು ಗುರುತಿಸುವುದು',
    question: 'Open the Magic Curtain to discover our new Unit 2 chapter!',
    distractors: ['kitchen spoons and plates', 'classroom pencils'],
    keyPoints: ['lion & leopard', 'monkey on tree', 'owl & hen birds', 'two snakes'],
    exploreMode: 'magic_curtain',
  },
  2: {
    theme: 'counting 1 to 10 with the song Fun with Numbers',
    themeKn: '"Fun with Numbers" ಹಾಡಿನೊಂದಿಗೆ 1 ರಿಂದ 10 ಎಣಿಸುವುದು',
    question: 'Solve the mini riddle to guess what we caught alive in the song!',
    distractors: ['a yellow school bus', 'a red cap'],
    keyPoints: ['one to five', 'caught a fish alive', 'six to ten', 'let it go again'],
    exploreMode: 'quick_riddle',
    riddleLines: [
      'I live in water and swim with my fins and tail.',
      'In our song, someone caught me alive after counting one to five!',
    ],
  },
  3: {
    theme: 'talking about fish and joining dots from a to z',
    themeKn: 'ಮೀನಿನ ಬಗ್ಗೆ ಮಾತನಾಡುವುದು ಮತ್ತು a ಇಂದ z ವರೆಗೆ ಚುಕ್ಕೆ ಸೇರಿಸುವುದು',
    question: 'Unscramble this water friend word before we connect a to z!',
    distractors: ['names of fruits', 'brushing teeth'],
    keyPoints: ['seen a fish?', 'colour of fish', 'a to z order', 'colour neatly'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'FISH',
      hintEn: 'I swim in water! We will draw me by joining dots a to z.',
      emoji: '🐟',
    },
  },
  4: {
    theme: 'counting backwards with Five, Four, and Three Little Monkeys',
    themeKn: 'ಐದು, ನಾಲ್ಕು ಮತ್ತು ಮೂರು ಪುಟ್ಟ ಕೋತಿಗಳೊಂದಿಗೆ ಹಿಂದಿನಿಂದ ಎಣಿಸುವುದು',
    question: 'Rapid Yes or No! Test your guess about our funny monkey poem!',
    distractors: ['tracing letter Z', 'good morning greetings'],
    keyPoints: ['five little monkeys', 'jumping on a tree', 'fell down', 'bumped his knee'],
    exploreMode: 'yes_no_spotter',
  },
  5: {
    theme: 'finishing Five Little Monkeys down to zero and playing safely',
    themeKn: 'Five Little Monkeys ಪದ್ಯವನ್ನು ಶೂನ್ಯದವರೆಗೆ ಪೂರ್ಣಗೊಳಿಸುವುದು ಮತ್ತು ಸುರಕ್ಷಿತ ಆಟ',
    question: 'Find the odd one out from our monkey countdown words!',
    distractors: ['painting a fish', 'washing hands'],
    keyPoints: ['two → one → zero', 'no more monkeys', 'holding his knee', 'play safely'],
    exploreMode: 'odd_one_out',
    oddWord: 'Elephant',
  },
  6: {
    theme: 'reading sight words (each, is, and) and new words from page 51',
    themeKn: 'ಪುಟ 51ರ ನೋಡಿ ಓದುವ ಪದಗಳು (each, is, and) ಮತ್ತು ಹೊಸ ಪದಗಳನ್ನು ಓದುವುದು',
    question: 'Sort these words into Sight Words vs Number Words!',
    distractors: ['names of planets', 'rainy day story'],
    keyPoints: ['each, is, and', 'one to five', 'little & fell', 'bumped & holding'],
    exploreMode: 'picture_sort',
    sortConfig: {
      promptEn: 'Is it a short Sight Word or a Number Word?',
      leftTitle: 'Sight Words',
      leftEmoji: '👀',
      rightTitle: 'Number Words',
      rightEmoji: '🔢',
      items: [
        { label: 'each', emoji: '✨', bucket: 'left' },
        { label: 'three', emoji: '3️⃣', bucket: 'right' },
        { label: 'and', emoji: '➕', bucket: 'left' },
        { label: 'five', emoji: '5️⃣', bucket: 'right' },
      ],
    },
  },
  7: {
    theme: 'circling "little" and building -en rhyming words for ten',
    themeKn: '"little" ಪದಕ್ಕೆ ವೃತ್ತ ಹಾಕುವುದು ಮತ್ತು ten ಗೆ -en ಪ್ರಾಸಪದಗಳನ್ನು ರಚಿಸುವುದು',
    question: 'Tap the Clue Cards to unlock today’s rhyming word family!',
    distractors: ['wild jungle animals', 'morning greetings'],
    keyPoints: ['circle "little"', 'h + en = hen', 'p + en = pen', 'm/d + en = men, den'],
    exploreMode: 'mystery_clues',
  },
  8: {
    theme: 'matching Lion, Monkey, Fish, Elephant, Frog, and Rabbit with their names',
    themeKn: 'ಸಿಂಹ, ಕೋತಿ, ಮೀನು, ಆನೆ, ಕಪ್ಪೆ ಮತ್ತು ಮೊಲವನ್ನು ಅವುಗಳ ಹೆಸರಿಗೆ ಹೊಂದಿಸುವುದು',
    question: 'Flip & match the animal pairs from page 53!',
    distractors: ['vowels a, e, i, o, u', 'weather seasons'],
    keyPoints: ['Lion & Monkey', 'Fish & Frog', 'Elephant & Rabbit', 'Chapter 1 recap'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'lion', label: 'Lion', emoji: '🦁' },
      { id: 'fish', label: 'Fish', emoji: '🐟' },
      { id: 'frog', label: 'Frog', emoji: '🐸' },
      { id: 'rabbit', label: 'Rabbit', emoji: '🐰' },
    ],
  },
};

export function getPtSessionTheme(sceneNumber: number, title: string, keyWords: string[]): SessionThemeMeta {
  const entry = PT_THEME_PHRASES[sceneNumber];
  const isFirstSession = sceneNumber <= 1;
  const themePhrase = entry?.theme || title.toLowerCase();
  const themePhraseKn = entry?.themeKn || `"${title}" ವಿಷಯ`;
  const exploreMode =
    entry?.exploreMode || UNIVERSAL_MODE_CYCLE[(Math.max(1, sceneNumber) - 1) % UNIVERSAL_MODE_CYCLE.length];
  return {
    isFirstSession,
    themePhrase,
    themePhraseKn,
    bridgeSentence: `Let us learn today about ${themePhrase}!`,
    conceptPrompt:
      entry?.question ||
      (isFirstSession
        ? 'Look at the picture and discover what today’s lesson is about.'
        : 'Play this quick activity to discover today’s main theme.'),
    distractorThemes: entry?.distractors || ['Daily Greetings', 'Classroom Rules'],
    keyPoints: entry?.keyPoints || keyWords.slice(0, 4),
    exploreMode,
    riddleLines: entry?.riddleLines,
    oddWord: entry?.oddWord,
    memoryPairs: entry?.memoryPairs,
    sortConfig: entry?.sortConfig,
    scrambleConfig: entry?.scrambleConfig,
    warmUpMindset: PT_WARMUPS[sceneNumber] || buildUniversalTopicWarmUp(sceneNumber, title, keyWords),
  };
}

/* ── UNIT 2 CHAPTER 2 (THE CAP-SELLER AND THE MONKEYS) WARM-UPS & E2 MODES ─── */
const CAP_WARMUPS: Record<number, WarmUpMindsetPlan> = {
  1: makeWarmUp(
    'cap-wu-1',
    'simon_says',
    'Balance the Cap Basket Walk!',
    'Cap-seller Story',
    'Spark curiosity about the cap-seller and his basket of colourful caps.',
    [
      'Hold both palms gently above your head like a big basket.',
      'Take 3 slow steady steps in place.',
      'Rest your hands under your cheek like sleeping under a cool tree!',
    ],
    'Balance basket! Walk gently! Rest under the shady tree!',
    'Ready to meet the cap-seller and the playful monkeys?',
    'Super storytellers! Let us open Chapter 2!',
    'Stand happily beside your place! Pretend you are carrying a basket full of colourful caps on your head — walk softly and rest under a tree!',
    'Acting out the basket walk gives children a joyful mental picture before opening the Magic Curtain in E2.',
    'ನಿಮ್ಮ ಜಾಗದಲ್ಲಿ ನಿಂತು ತಲೆಯ ಮೇಲೆ ಟೋಪಿಗಳ ಬುಟ್ಟಿ ಇಟ್ಟುಕೊಂಡಂತೆ ಮೆಲ್ಲಗೆ ನಡಿರಿ, ನಂತರ ಮರದ ಕೆಳಗೆ ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ!',
    'ಬುಟ್ಟಿ ಹೊರುವ ಅಭಿನಯ ಮಾಡುವುದರಿಂದ E2 ಆಟದಲ್ಲಿ ಕಥೆಯ ಕಲ್ಪನೆ ಸುಲಭವಾಗಿ ಮೂಡುತ್ತದೆ.'
  ),
  2: makeWarmUp(
    'cap-wu-2',
    'simon_says',
    'Monkey See, Monkey Do Mirror!',
    'Copying Actions',
    'Experience playful copying just like the monkeys in the story.',
    [
      'Shake both fists gently twice!',
      'Scratch your head with a silly smile!',
      'Pretend to toss a cap cleanly into a basket!',
    ],
    'Shake fists! Scratch head! Toss the cap!',
    'Did you copy every single action quickly?',
    'Great copying! Now let us discover the cap-seller’s clever idea!',
    'Play mirror with me! Whatever I do, copy it right away — shake fists, scratch head, and smile wide!',
    'Mirror play lets children feel firsthand why the cap-seller’s clever idea worked.',
    'ನನ್ನನ್ನು ನೋಡಿ ಕನ್ನಡಿಯಂತೆ ಅನುಕರಿಸಿ — ಮುಷ್ಟಿ ಅಲ್ಲಾಡಿಸಿ, ತಲೆ ಕೆರೆದುಕೊಳ್ಳಿ, ನಗುತ್ತಾ ಕೈ ಬೀಸಿ!',
    'ಅನುಕರಣೆ ಆಟದಿಂದ ಕೋತಿಗಳು ಏಕೆ ಟೋಪಿಗಳನ್ನು ಬುಟ್ಟಿಗೆ ಎಸೆದವು ಎಂದು ಮಕ್ಕಳಿಗೆ ಚೆನ್ನಾಗಿ ಅರ್ಥವಾಗುತ್ತದೆ.'
  ),
  3: makeWarmUp(
    'cap-wu-3',
    'rhythm_clap',
    'Sound-Pop: /k/ · /m/ · /b/ Beat!',
    'First Sounds',
    'Sharpen listening for starting sounds of cap, monkey, and basket.',
    [
      'Clap once for /k/ — cap, cat, coat!',
      'Clap once for /m/ — monkey, mango, mouse!',
      'Clap once for /b/ — basket, bat, ball!',
    ],
    '/k/ cap! /m/ monkey! /b/ basket!',
    'Can you hear the very first sound in each word?',
    'Sharp phonics ears! Let us spot matching words!',
    'Let us clap our three story sounds! Watch each beat card: cap, monkey, basket, and repeat the first sound clearly!',
    'Clapping starting sounds prepares ears for the page 57 circling exercise.',
    'ನಮ್ಮ ಕಥೆಯ ಮೂರು ಆರಂಭಿಕ ಶಬ್ದಗಳಿಗೆ ಚಪ್ಪಾಳೆ ಹಾಕೋಣ: cap, monkey, basket!',
    'ಮೊದಲ ಶಬ್ದವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿದರೆ ಪುಟ 57ರ ಅಭ್ಯಾಸ ಸುಲಭವಾಗುತ್ತದೆ.',
    { beatWords: ['/k/ Cap', '/m/ Monkey', '/b/ Basket', 'Nice Beat!'] }
  ),
  4: makeWarmUp(
    'cap-wu-4',
    'quick_poll',
    'Which Story Moment Made You Laugh?',
    'Story Order',
    'Recall key moments before ordering the 4 story pictures.',
    [
      'Think back to the Cap-seller story!',
      'Pick the moment that made you smile the most!',
      'Tell your neighbour what happened first!',
    ],
    'Vote for your favourite story moment!',
    'Ready to put the 4 story pictures in order 1–4?',
    'Clever thinkers! Let us sequence the story!',
    'Which scene in The Cap-seller and the Monkeys was funniest to you? Vote and get ready to put 1, 2, 3, 4 in order!',
    'Remembering favourite scenes naturally warms up memory for page 58 picture sequencing.',
    'ಟೋಪಿ ಮಾರುವವನ ಕಥೆಯಲ್ಲಿ ನಿಮಗೆ ಅತಿ ತಮಾಷೆ ಅನಿಸಿದ ದೃಶ್ಯ ಯಾವುದು? ಆರಿಸಿ ಮತ್ತು 1–4 ಕ್ರಮಕ್ಕೆ ಸಿದ್ಧರಾಗಿ!',
    'ಇಷ್ಟವಾದ ದೃಶ್ಯವನ್ನು ನೆನೆಸಿಕೊಳ್ಳುವುದರಿಂದ ಪುಟ 58ರ ಚಿತ್ರಗಳ ಕ್ರಮ ಸುಲಭವಾಗುತ್ತದೆ.',
    {
      pollQuestion: 'Which moment was the funniest?',
      pollOptions: [
        { label: 'Monkeys wearing caps', emoji: '🐒', replyEn: 'So funny seeing colourful caps on monkeys!' },
        { label: 'Scratching heads', emoji: '🤔', replyEn: 'Copy-cat monkeys copying his actions!' },
        { label: 'Throwing caps back', emoji: '🧢', replyEn: 'Smart idea — all caps came back!' },
      ],
    }
  ),
  5: makeWarmUp(
    'cap-wu-5',
    'sky_trace',
    'Air-Draw a Cap & Write A–B–C!',
    'Colour & Aa–Zz',
    'Loosen fingers for colouring story pictures and writing Aa–Zz.',
    [
      'Draw a big smiling cap dome in the air!',
      'Trace capital "A" and small "a" slowly.',
      'Draw a neat circle like a round basket!',
    ],
    'Air-draw cap! Trace A-a! Circle basket!',
    'Are your hands warm and ready to colour and write?',
    'Awesome writers! Let us explore Aa–Zz!',
    'Hold up your magic air-pencil! Let us draw a cap in the air and trace the first letters of our alphabet!',
    'Warming up wrists prepares children neatly for colouring and writing on pages 59–62.',
    'ನಿಮ್ಮ ಮ್ಯಾಜಿಕ್ ಪೆನ್ಸಿಲ್ ಬೆರಳು ಎತ್ತಿ! ಗಾಳಿಯಲ್ಲಿ ಟೋಪಿ ಮತ್ತು A-a ಅಕ್ಷರಗಳನ್ನು ಬಿಡಿಸೋಣ!',
    'ಕೈಗಳಿಗೆ ವಾರ್ಮ್-ಅಪ್ ನೀಡುವುದರಿಂದ ಪುಟ 59–62ರ ಬರವಣಿಗೆ ಮತ್ತು ಬಣ್ಣದ ಕೆಲಸ ಚೆನ್ನಾಗಿ ಆಗುತ್ತದೆ.'
  ),
  6: makeWarmUp(
    'cap-wu-6',
    'breathing_wave',
    'Butterfly Wing Stretch & Calm!',
    'Butterflies Poem',
    'Stretch arms gracefully upward and downward before singing Butterflies.',
    [
      'Raise both arms up slowly like butterfly wings opening.',
      'Take one gentle breath in at the top.',
      'Lower arms softly down and smile!',
    ],
    'Wings up… breathe in… wings down… calm smile!',
    'Ready to sing Butterflies with up, down, in, and out?',
    'Graceful butterflies! Let us begin!',
    'Open your gentle butterfly wings! Float up softly as you breathe in, and float down gently as you breathe out.',
    'Smooth up-and-down wing motions mirror the core vocabulary of page 63.',
    'ಚಿಟ್ಟೆಯಂತೆ ಮೃದುವಾಗಿ ರೆಕ್ಕೆಗಳನ್ನು ಮೇಲಕ್ಕೆ ಎತ್ತಿ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ, ನಂತರ ನಿಧಾನವಾಗಿ ಕೆಳಗಿಳಿಸಿ!',
    'ಈ ಅಭಿನಯವು ಪುಟ 63ರ up, down, in, out ಪದಗಳನ್ನು ಸುಲಭವಾಗಿ ನೆನಪಿಸುತ್ತದೆ.'
  ),
  7: makeWarmUp(
    'cap-wu-7',
    'rhythm_clap',
    'Two-Clap Beat: mon-key · bas-ket!',
    'Two Syllables',
    'Feel two-syllable word beats through gentle clapping.',
    [
      'Clap twice for "mon – key"!',
      'Clap twice for "sell – er"!',
      'Clap twice for "bas – ket" and "don – key"!',
    ],
    'mon-key! sell-er! bas-ket! don-key!',
    'Did you hear two steady beats in every word?',
    'Awesome beat counters! Let us explore p-words & syllables!',
    'Words have music inside them! Clap twice with me for mon-key, sell-er, bas-ket, and don-key!',
    'Hearing syllable beats prepares children directly for the page 67 activity.',
    'ಪದಗಳಲ್ಲಿಯೂ ತಾಳವಿರುತ್ತದೆ! mon-key, sell-er, bas-ket, don-key ಗೆ ಎರಡು ಬಾರಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ!',
    'ಚಪ್ಪಾಳೆ ತಾಳದಿಂದ ಪುಟ 67ರ ಉಚ್ಚಾರಣಾ ತುಂಡುಗಳು ಚೆನ್ನಾಗಿ ಅರ್ಥವಾಗುತ್ತವೆ.',
    { beatWords: ['mon-key', 'sell-er', 'bas-ket', 'don-key'] }
  ),
  8: makeWarmUp(
    'cap-wu-8',
    'simon_says',
    'Fat Cat Stretch & Mouse Tiptoe!',
    'Catch Me Story',
    'Bring the playful cat-and-rat characters to life before reading.',
    [
      'Sit nicely and stretch slowly like a sleepy fat cat.',
      'Freeze and look around with twitching whiskers!',
      'Wiggle fingers fast like a clever little rat scurrying away!',
    ],
    'Fat cat stretch! Little rat tiptoe! Zoom!',
    'Ready to read Catch Me If You Can?',
    'Quick readers! Let us see where the clever rat hides!',
    'Pretend to be our two funny characters: a big sleepy cat on a mat, and a tiny quick rat hiding inside a hat!',
    'Playful acting builds instant comprehension before the page 68–70 story.',
    'ದೊಡ್ಡ ಬೆಕ್ಕಿನಂತೆ ಮೈ ಮುರಿಯಿರಿ ಮತ್ತು ಪುಟ್ಟ ಇಲಿಯಂತೆ ವೇಗವಾಗಿ ಅಡಗಿಕೊಳ್ಳಿ!',
    'ಪಾತ್ರಗಳ ಅಭಿನಯದಿಂದ ಪುಟ 68–70ರ ಕಥೆಯಲ್ಲಿ ಮಕ್ಕಳ ಆಸಕ್ತಿ ಹೆಚ್ಚುತ್ತದೆ.'
  ),
  9: makeWarmUp(
    'cap-wu-9',
    'rhythm_clap',
    'At-Word Family Snap!',
    '-at Words & Actions',
    'Tune ears to the "-at" rime and action commands from page 71.',
    [
      'Clap on "Bat!" and "Cat!"',
      'Clap on "Mat!" and "Fat!"',
      'Cheer "Hurray!!" on "Rat!" and "Hat!"',
    ],
    'Bat! Cat! Mat! Fat! Rat! Hat! — Hurray!',
    'Can you hear "-at" at the end of every word?',
    'Super word builders! Ready for actions and masks!',
    'Clap the "-at" rhyme beat with me: Bat, Cat, Mat, Fat, Rat, Hat — finish with a cheerful Hurray!',
    'Auditory rhyming primes children to build all 6 "-at" words on page 71.',
    'Bat, Cat, Mat, Fat, Rat, Hat ಪದಗಳಿಗೆ ತಾಳದೊಂದಿಗೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಹುರ್ರೇ ಹೇಳಿ!',
    'ಪ್ರಾಸಪದಗಳನ್ನು ಕೇಳುವುದರಿಂದ ಪುಟ 71ರ ಅಭ್ಯಾಸ ಸುಲಭವಾಗುತ್ತದೆ.',
    { beatWords: ['Bat / Cat', 'Mat / Fat', 'Rat / Hat', 'Hurray!'] }
  ),
  10: makeWarmUp(
    'cap-wu-10',
    'quick_poll',
    'Which Animal Home Would You Visit?',
    'Animal Homes',
    'Connect everyday curiosity about homes to page 74 matching.',
    [
      'Think of a lion’s cave, a rabbit’s burrow, a bee’s hive, and a spider’s web.',
      'Pick the home you find most interesting!',
      'Say the animal’s name aloud!',
    ],
    'Vote for the coolest animal home!',
    'Ready to match all 5 animals to their homes and finish Chapter 2?',
    'Chapter 2 champions! Let us play the final homes challenge!',
    'Every animal has a special home! Which home from page 74 sounds most amazing to you?',
    'Curiosity about animal homes warms up learners for our page 73–74 finale.',
    'ಪ್ರತಿ ಪ್ರಾಣಿಗೂ ತನ್ನದೇ ಆದ ಮನೆ ಇರುತ್ತದೆ! ಪುಟ 74ರ ಯಾವ ಮನೆ ನಿಮಗೆ ತುಂಬಾ ಇಷ್ಟ?',
    'ಮನೆಗಳ ಕುತೂಹಲದಿಂದ ಪುಟ 73–74ರ ಚಟುವಟಿಕೆಗೆ ಉತ್ಸಾಹ ಹೆಚ್ಚುತ್ತದೆ.',
    {
      pollQuestion: 'Which animal home looks most interesting?',
      pollOptions: [
        { label: 'Beehive', emoji: '🍯', replyEn: 'Sweet home of the busy bee!' },
        { label: 'Spider web', emoji: '🕸️', replyEn: 'Delicate home spun by a spider!' },
        { label: 'Rabbit burrow', emoji: '🕳️', replyEn: 'Cozy underground rabbit home!' },
      ],
    }
  ),
};

const CAP_THEME_PHRASES: Record<
  number,
  {
    theme: string;
    themeKn: string;
    question: string;
    distractors: string[];
    keyPoints: string[];
    exploreMode?: ExploreActivityMode;
    riddleLines?: [string, string];
    oddWord?: string;
    memoryPairs?: ExploreMemoryPair[];
    sortConfig?: ExploreSortConfig;
    scrambleConfig?: ExploreScrambleConfig;
  }
> = {
  1: {
    theme: 'The Cap-seller and the Monkeys — carrying caps and sleeping under a tree',
    themeKn: 'ಟೋಪಿ ಮಾರುವವನು ಮತ್ತು ಕೋತಿಗಳು — ಟೋಪಿಗಳ ಬುಟ್ಟಿ ಮತ್ತು ಮರದ ಕೆಳಗೆ ನಿದ್ರೆ',
    question: 'Open the Magic Curtain to meet our Chapter 2 story!',
    distractors: ['counting fish in a pond', 'morning brushing habits'],
    keyPoints: ['cap-seller', 'basket of caps', 'slept under tree', 'monkeys took caps'],
    exploreMode: 'magic_curtain',
  },
  2: {
    theme: 'the cap-seller’s clever idea to get all his caps back',
    themeKn: 'ಎಲ್ಲಾ ಟೋಪಿಗಳನ್ನು ಮರಳಿ ಪಡೆಯಲು ಟೋಪಿ ಮಾರುವವನ ಜಾಣ ಉಪಾಯ',
    question: 'Solve the riddle to discover how he got his caps back!',
    distractors: ['making a kite', 'swimming with fish'],
    keyPoints: ['empty basket', 'monkeys copied him', 'threw his cap', 'happy ending'],
    exploreMode: 'quick_riddle',
    riddleLines: [
      'When I threw my own hat into the basket, the animals copied me right away.',
      'All my colourful hats came raining back down!',
    ],
  },
  3: {
    theme: 'first sounds /k/ (c), /m/ (m), and /b/ (b) from the story',
    themeKn: 'ಕಥೆಯಿಂದ /k/ (c), /m/ (m) ಮತ್ತು /b/ (b) ಆರಂಭಿಕ ಶಬ್ದಗಳು',
    question: 'Find the odd one out that does NOT start with /k/ (c)!',
    distractors: ['counting 1 to 10', 'drawing a fish'],
    keyPoints: ['cap, cat, coat', 'monkey, mango, mouse', 'basket, bat, ball', 'circle matching words'],
    exploreMode: 'odd_one_out',
    oddWord: 'Rat',
  },
  4: {
    theme: 'putting the 4 story pictures in order from 1 to 4',
    themeKn: '4 ಕಥಾ ಚಿತ್ರಗಳನ್ನು 1 ರಿಂದ 4 ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸುವುದು',
    question: 'Flip & match the 4 story moments!',
    distractors: ['body parts rhyme', 'letter sounds u–z'],
    keyPoints: ['1. carried caps', '2. monkeys took caps', '3. threw his cap', '4. happy ending'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'caps', label: 'Caps', emoji: '🧢' },
      { id: 'tree', label: 'Tree', emoji: '🌳' },
      { id: 'monkey', label: 'Monkey', emoji: '🐒' },
      { id: 'basket', label: 'Basket', emoji: '🧺' },
    ],
  },
  5: {
    theme: 'colouring story words and reviewing the full Aa–Zz picture alphabet',
    themeKn: 'ಕಥೆಯ ಪದಗಳಿಗೆ ಬಣ್ಣ ತುಂಬುವುದು ಮತ್ತು Aa–Zz ಚಿತ್ರ ಅಕ್ಷರಮಾಲೆ',
    question: 'Unscramble this story word before colouring and writing A–Z!',
    distractors: ['singing Five Little Monkeys', 'bathroom safety'],
    keyPoints: ['a tree, a monkey', 'a cap, a basket', 'Aa Ant to Zz Zebra', 'write your name'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'TREE',
      hintEn: 'The cap-seller slept under me! I have green leaves.',
      emoji: '🌳',
    },
  },
  6: {
    theme: 'the poem Butterflies, tree/ground/sky talk, and clapping every word',
    themeKn: 'ಚಿಟ್ಟೆಗಳು ಪದ್ಯ, ಮರ-ನೆಲ-ಆಕಾಶದ ಮಾತು ಮತ್ತು ಪ್ರತಿ ಪದಕ್ಕೆ ಚಪ್ಪಾಳೆ',
    question: 'Rapid Yes or No! Check each clue about our butterfly song!',
    distractors: ['tracing G to P', 'animal homes match'],
    keyPoints: ['up, down, in, out', 'on the tree / ground', 'in the sky', 'say and clap'],
    exploreMode: 'yes_no_spotter',
  },
  7: {
    theme: 'finding words with "p", matching letters, and clapping 2-syllable words',
    themeKn: '"p" ಇರುವ ಪದಗಳು, ಅಕ್ಷರ ಹೊಂದಾಣಿಕೆ ಮತ್ತು 2-ತುಂಡು ಪದಗಳ ಚಪ್ಪಾಳೆ',
    question: 'Sort these words into Has "p" vs No "p"!',
    distractors: ['fish counting song', 'daily greetings'],
    keyPoints: ['put, cap, apple', 'match F, b, o, W', 'initial sound pairs', 'mon-key, bas-ket'],
    exploreMode: 'picture_sort',
    sortConfig: {
      promptEn: 'Does this word contain the letter "p"?',
      leftTitle: 'Has "p"',
      leftEmoji: '✅',
      rightTitle: 'No "p"',
      rightEmoji: '❌',
      items: [
        { label: 'apple', emoji: '🍎', bucket: 'left' },
        { label: 'mat', emoji: '🧶', bucket: 'right' },
        { label: 'cap', emoji: '🧢', bucket: 'left' },
        { label: 'cat', emoji: '🐱', bucket: 'right' },
      ],
    },
  },
  8: {
    theme: 'the fun chase story Catch Me If You Can and helping Mr. Mouse home',
    themeKn: 'Catch Me If You Can ಕಥೆ ಮತ್ತು ಇಲಿಯನ್ನು ಮನೆಗೆ ತಲುಪಿಸುವ ದಾರಿ',
    question: 'Tap the Clue Cards to guess who wins the chase!',
    distractors: ['alphabet writing', 'good night greetings'],
    keyPoints: ['fat cat on mat', 'rat hid in hat', 'rat hid in box', 'lid did not open'],
    exploreMode: 'mystery_clues',
  },
  9: {
    theme: 'building "-at" family words, action commands, and making a cat/rat mask',
    themeKn: '"-at" ಪದಗಳ ರಚನೆ, ಕ್ರಿಯಾಪದಗಳು ಮತ್ತು ಬೆಕ್ಕು/ಇಲಿ ಮುಖವಾಡ',
    question: 'Unscramble this "-at" word from Catch Me If You Can!',
    distractors: ['two snakes on branch', 'number song 1–10'],
    keyPoints: ['Bat, Cat, Mat', 'Fat, Rat, Hat', 'catch, throw, hide', '4-step mask craft'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'HAT',
      hintEn: 'The little rat hid inside me! Rhymes with cat and mat.',
      emoji: '🎩',
    },
  },
  10: {
    theme: 'drawing nature around home and matching animals with their homes',
    themeKn: 'ಮನೆ ಸುತ್ತಲಿನ ಪ್ರಕೃತಿ ಚಿತ್ರ ಮತ್ತು ಪ್ರಾಣಿಗಳ ಮನೆಗಳ ಹೊಂದಾಣಿಕೆ',
    question: 'Flip & match our Chapter 2 finale animal homes!',
    distractors: ['daily morning routine', 'counting backward 5–0'],
    keyPoints: ['Lion → Cave', 'Rabbit → Burrow', 'Ant → Anthill', 'Bee → Hive · Spider → Web'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'lion', label: 'Lion', emoji: '🦁' },
      { id: 'bee', label: 'Bee', emoji: '🐝' },
      { id: 'spider', label: 'Spider', emoji: '🕷️' },
      { id: 'rabbit', label: 'Rabbit', emoji: '🐰' },
    ],
  },
};

export function getCapSessionTheme(sceneNumber: number, title: string, keyWords: string[]): SessionThemeMeta {
  const entry = CAP_THEME_PHRASES[sceneNumber];
  const isFirstSession = sceneNumber <= 1;
  const themePhrase = entry?.theme || title.toLowerCase();
  const themePhraseKn = entry?.themeKn || `"${title}" ವಿಷಯ`;
  const exploreMode =
    entry?.exploreMode || UNIVERSAL_MODE_CYCLE[(Math.max(1, sceneNumber) - 1) % UNIVERSAL_MODE_CYCLE.length];
  return {
    isFirstSession,
    themePhrase,
    themePhraseKn,
    bridgeSentence: `Let us learn today about ${themePhrase}!`,
    conceptPrompt:
      entry?.question ||
      (isFirstSession
        ? 'Look at the picture and discover what today’s story is about.'
        : 'Play this quick activity to discover today’s main theme.'),
    distractorThemes: entry?.distractors || ['Daily Greetings', 'Number Song'],
    keyPoints: entry?.keyPoints || keyWords.slice(0, 4),
    exploreMode,
    riddleLines: entry?.riddleLines,
    oddWord: entry?.oddWord,
    memoryPairs: entry?.memoryPairs,
    sortConfig: entry?.sortConfig,
    scrambleConfig: entry?.scrambleConfig,
    warmUpMindset: CAP_WARMUPS[sceneNumber] || buildUniversalTopicWarmUp(sceneNumber, title, keyWords),
  };
}

const FARM_WARMUPS: Record<number, WarmUpMindsetPlan> = {
  1: makeWarmUp(
    'farm-wu-1',
    'breathing_wave',
    'Grandpa’s Morning Farm Breath!',
    'A Farm Song',
    'Wake up gentle farm curiosity with a calm morning stretch and animal sounds.',
    [
      'Take one happy deep breath of fresh village morning air!',
      'Fold arms gently and smile like you see a green farm!',
      'Say a soft moo-moo and cluck-cluck together!',
    ],
    'Deep farm breath! Gentle moo-moo! Happy cluck-cluck!',
    'Are you ready to sing "A Farm" with Grandpa?',
    'Wonderful singers! Let us explore Grandpa’s farm!',
    'Good morning, children! Close your eyes for two seconds and imagine waking up on Grandpa’s sunny green farm. Take one fresh breath and let us make a gentle moo-moo and cluck-cluck!',
    'Connecting breath and joyful sound warms up the whole class for the rhythm of "A Farm" (E-I-E-I-O).',
    'ಶುಭೋದಯ ಮಕ್ಕಳೇ! ಎರಡು ಕ್ಷಣ ಕಣ್ಣು ಮುಚ್ಚಿ ತಾತನ ಹಸಿರು ತೋಟದಲ್ಲಿದ್ದೇವೆ ಎಂದು ಊಹಿಸಿಕೊಳ್ಳಿ. ಒಂದು ತಾಜಾ ಉಸಿರು ತೆಗೆದುಕೊಂಡು ಮೆತ್ತಗೆ ಮೂ-ಮೂ ಮತ್ತು ಕ್ಲಕ್-ಕ್ಲಕ್ ಹೇಳೋಣ!',
    'ಶಾಂತ ಉಸಿರಾಟ ಮತ್ತು ಪ್ರಾಣಿಗಳ ಧ್ವನಿಯೊಂದಿಗೆ ಪ್ರಾರಂಭಿಸುವುದರಿಂದ ಮಕ್ಕಳು "A Farm" ಹಾಡನ್ನು ಖುಷಿಯಿಂದ ಹಾಡುತ್ತಾರೆ.'
  ),
  2: makeWarmUp(
    'farm-wu-2',
    'sky_trace',
    'Magic Paintbrush Air Warm-Up!',
    'Colour & Name Animals',
    'Loosen wrists and focus eyes for colouring and reading the 7 Help Box words.',
    [
      'Hold your magic paintbrush pointer finger high!',
      'Paint a big happy green hill across the air!',
      'Tap once for each word: Cat, Cow, Goat, Pig, Hen, Cock, Sparrow!',
    ],
    'Swoosh a green hill — tap 7 farm friends!',
    'Are your fingers warmed up to colour the farm?',
    'Super artists! Let us discover today’s farm Help Box!',
    'Lift your magic paintbrush finger! Draw one wide sunny hill in the air, then tap softly as we count seven farm friends together!',
    'Air-painting prepares children’s hands smoothly for colouring neatly and spotting farm animals.',
    'ನಿಮ್ಮ ಮ್ಯಾಜಿಕ್ ಬ್ರಷ್ ಬೆರಳನ್ನು ಮೇಲೆತ್ತಿ! ಗಾಳಿಯಲ್ಲಿ ಒಂದು ದೊಡ್ಡ ಹಸಿರು ಬೆಟ್ಟ ಬಿಡಿಸಿ, ನಂತರ 7 ತೋಟದ ಗೆಳೆಯರಿಗೆ ಒಂದೊಂದಾಗಿ ತಟ್ಟಿ!',
    'ಗಾಳಿಯಲ್ಲಿ ಚಿತ್ರ ಬಿಡಿಸುವುದರಿಂದ ಬಣ್ಣ ಹಚ್ಚುವಾಗ ಮಕ್ಕಳ ಕೈ ಚುರುಕಾಗಿರುತ್ತದೆ.'
  ),
  3: makeWarmUp(
    'farm-wu-3',
    'quick_poll',
    'Who Visits Near Your House?',
    'Animals Near Jaggu’s House',
    'Connect Jaggu’s Nagpur story directly to animals students see near home.',
    [
      'Think of the gate and street outside your own house.',
      'Tap which animal you see most often near home!',
      'Say: "I see a ___ near my house!"',
    ],
    'Think of home — pick one friendly animal!',
    'Ready to meet Jaggu from Nagpur?',
    'Great observing! Let us peek at Jaggu’s house!',
    'Before we visit Jaggu in Nagpur, tell me which friendly animal you often spot near your own home! Tap your answer and smile!',
    'Linking the story to children’s real neighbourhoods makes "This is / These are" feel immediately natural.',
    'ನಾಗ್ಪುರದ ಜಗ್ಗುವನ್ನು ಭೇಟಿಯಾಗುವ ಮುನ್ನ, ನಿಮ್ಮ ಮನೆಯ ಹತ್ತಿರ ಯಾವ ಪ್ರಾಣಿಯನ್ನು ಹೆಚ್ಚು ನೋಡುತ್ತೀರಿ ಎಂದು ಒತ್ತಿ ಹೇಳಿ!',
    'ಮಕ್ಕಳ ಸುತ್ತಮುತ್ತಲಿನ ಅನುಭವಕ್ಕೆ ಜೋಡಿಸುವುದರಿಂದ ಪಾಠ ತುಂಬಾ ಸುಲಭವಾಗಿ ಅರ್ಥವಾಗುತ್ತದೆ.',
    {
      pollQuestion: 'Which animal do you see near your house?',
      pollOptions: [
        { label: 'Dog', emoji: '🐶', replyEn: 'A friendly dog lives near the gate!' },
        { label: 'Cow', emoji: '🐄', replyEn: 'A gentle cow eats green grass!' },
        { label: 'Cat', emoji: '🐱', replyEn: 'A playful cat jumps in the verandah!' },
      ],
    }
  ),
  4: makeWarmUp(
    'farm-wu-4',
    'rhythm_clap',
    'Bird Name Beat Clap!',
    'Birds & Colours',
    'Tune listening ears for the 5 bird names and 10 new words on page 80.',
    [
      'Clap 1 beat — CROW (black)!',
      'Clap 2 beats — PI-GEON (grey)!',
      'Clap 2 beats — PAR-ROT (green)! Clap 2 — PEA-COCK (colours)!',
    ],
    'Crow! Pi-geon! Par-rot! Pea-cock!',
    'Could you clap every bird’s crisp rhythm?',
    'Musical wings! Let us meet the birds near Jaggu’s house!',
    'Flutter your hands ready! Let us clap the beat of each bird’s name — Crow, Pi-geon, Spar-row, Par-rot, Pea-cock!',
    'Clapping syllables prepares Class 1 learners to pronounce longer New Words like sparrow, pigeon, and peacock smoothly.',
    'ಚಪ್ಪಾಳೆ ತಟ್ಟಲು ಸಿದ್ಧರಾಗಿ! ಪ್ರತಿಯೊಂದು ಪಕ್ಷಿಯ ಹೆಸರನ್ನು ತಾಳಕ್ಕೆ ತಕ್ಕಂತೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಹೇಳೋಣ — Crow, Pi-geon, Spar-row, Par-rot, Pea-cock!',
    'ಪದಗಳನ್ನು ತುಂಡರಿಸಿ ಚಪ್ಪಾಳೆ ತಟ್ಟುವುದರಿಂದ ಉಚ್ಚಾರಣೆ ಸ್ಪಷ್ಟವಾಗುತ್ತದೆ.',
    { beatWords: ['Crow (black)', 'Pi-geon (grey)', 'Par-rot (green)', 'Pea-cock (colours)'] }
  ),
  5: makeWarmUp(
    'farm-wu-5',
    'simon_says',
    'Tame vs Jungle Freeze!',
    'Wild Animals & Final Sounds',
    'Energise the class for separating domestic vs wild animals and hearing last sounds.',
    [
      'Pet a gentle puppy when I say "Cow!" (domestic).',
      'Show big soft tiger paws when I say "Tiger!" (wild).',
      'Cup one ear for the LAST sound when I say "rat — /t/!"',
    ],
    'Domestic pet! Wild tiger paws! Listen to /t/!',
    'Are your ears sharp for jungle animals and ending sounds?',
    'Awesome detectives! Let us sort wild vs domestic next!',
    'Stand nicely beside your desk! Gentle pat for domestic animals, soft tiger paws for jungle animals, and freeze when you hear the last sound of rat!',
    'Active contrast gets children ready for both domestic/wild sorting and ending-sound listening.',
    'ಜಾಗದ ಪಕ್ಕದಲ್ಲಿ ಚೆನ್ನಾಗಿ ನಿಲ್ಲಿ! ಸಾಕು ಪ್ರಾಣಿಗೆ ಮೆತ್ತಗೆ ತಟ್ಟಿ, ಕಾಡು ಪ್ರಾಣಿಗೆ ಹುಲಿಯ ಪಂಜ ತೋರಿಸಿ, "rat" ಕೊನೆಯ ಶಬ್ದ /t/ ಕೇಳಿದಾಗ ಫ್ರೀಜ್ ಆಗಿ!',
    'ಅಭಿನಯದಿಂದ ಸಾಕು ಮತ್ತು ಕಾಡು ಪ್ರಾಣಿಗಳ ವ್ಯತ್ಯಾಸ ಹಾಗೂ ಕೊನೆಯ ಶಬ್ದಗಳು ತಕ್ಷಣ ನೆನಪಾಗುತ್ತವೆ.'
  ),
  6: makeWarmUp(
    'farm-wu-6',
    'simon_says',
    'IN, ON, BEHIND Hand Magic!',
    'Fun Time — Prepositions',
    'Build concrete hand-position memory for in, on, and behind before the elephant hunt.',
    [
      'Put one finger IN your other cupped hand ("IN!").',
      'Put one palm flat ON top of your head ("ON!").',
      'Hide both hands BEHIND your back ("BEHIND!").',
    ],
    'IN the cup! ON my head! BEHIND my back!',
    'Can you show IN, ON, and BEHIND without peeking?',
    'Sharp eyes! Time to find all hidden elephants!',
    'Show me magic position hands! IN — inside your palm! ON — on top of your head! BEHIND — tucked behind your back!',
    'Physical demonstration guarantees every child understands prepositions before locating hidden elephants on page 83.',
    'ನಿಮ್ಮ ಕೈಗಳಿಂದ ಮ್ಯಾಜಿಕ್ ಸ್ಥಾನಗಳನ್ನು ತೋರಿಸಿ! IN — ಅಂಗೈ ಒಳಗೆ! ON — ತಲೆಯ ಮೇಲೆ! BEHIND — ಬೆನ್ನಿನ ಹಿಂದೆ!',
    'ಕೈಗಳ ಅಭಿನಯದ ಮೂಲಕ "in, on, behind" ಪದಗಳು ಎಲ್ಲಾ ಮಕ್ಕಳಿಗೂ ಸುಲಭವಾಗಿ ಅರ್ಥವಾಗುತ್ತವೆ.'
  ),
};

const FARM_THEME_PHRASES: Record<
  number,
  {
    theme: string;
    themeKn: string;
    question: string;
    distractors: [string, string];
    keyPoints: string[];
    exploreMode: ExploreActivityMode;
    riddleLines?: [string, string];
    oddWord?: string;
    memoryPairs?: Array<{ id: string; label: string; emoji: string }>;
    sortConfig?: ExploreSortConfig;
    scrambleConfig?: ExploreScrambleConfig;
  }
> = {
  1: {
    theme: 'grandpa’s farm song and animal sounds',
    themeKn: 'ತಾತನ ತೋಟದ ಹಾಡು ಮತ್ತು ಪ್ರಾಣಿಗಳ ಧ್ವನಿ',
    question: 'Who sings E-I-E-I-O with cows and hens?',
    distractors: ['Two Little Hands', 'Daily Greetings'],
    keyPoints: ['grandpa', 'farm', 'cow (moo-moo)', 'hen (cluck-cluck)'],
    exploreMode: 'magic_curtain',
  },
  2: {
    theme: 'farm animals and colouring help box',
    themeKn: 'ತೋಟದ ಪ್ರಾಣಿಗಳು ಮತ್ತು ಬಣ್ಣ ತುಂಬುವ ಹೆಲ್ಪ್ ಬಾಕ್ಸ್',
    question: 'Which word does NOT belong on Grandpa’s farm?',
    distractors: ['Sea Fish', 'School Bag'],
    keyPoints: ['Cat', 'Cow', 'Goat', 'Sparrow'],
    exploreMode: 'odd_one_out',
    oddWord: 'Aeroplane',
  },
  3: {
    theme: 'animals near Jaggu’s house',
    themeKn: 'ಜಗ್ಗುವಿನ ಮನೆಯ ಹತ್ತಿರದ ಪ್ರಾಣಿಗಳು',
    question: 'Guess who is hiding in this short riddle!',
    distractors: ['Alphabet Song', 'Cap Colours'],
    keyPoints: ['dog (gate)', 'cats (verandah)', 'cow (grass)', 'rat & monkeys'],
    exploreMode: 'quick_riddle',
    riddleLines: [
      'I am very small and I live near Jaggu’s house.',
      'The cat loves to chase me! Who am I?',
    ],
  },
  4: {
    theme: 'birds near Jaggu’s house and their colours',
    themeKn: 'ಪಕ್ಷಿಗಳು ಮತ್ತು ಅವುಗಳ ಬಣ್ಣಗಳು',
    question: 'Match the bird pairs to reveal today’s topic!',
    distractors: ['Toy Shop', 'Number Counting'],
    keyPoints: ['crow (black)', 'pigeon (grey)', 'parrot (green)', 'peacock (many colours)'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'crow', label: 'Crow', emoji: '🐦‍⬛' },
      { id: 'parrot', label: 'Parrot', emoji: '🦜' },
      { id: 'peacock', label: 'Peacock', emoji: '🦚' },
      { id: 'sparrow', label: 'Sparrow', emoji: '🐦' },
    ],
  },
  5: {
    theme: 'domestic vs wild animals and final sounds',
    themeKn: 'ಸಾಕು vs ಕಾಡು ಪ್ರಾಣಿಗಳು ಮತ್ತು ಕೊನೆಯ ಶಬ್ದಗಳು',
    question: 'Sort each animal into Home/Farm or Jungle!',
    distractors: ['Hand Washing', 'Daily Greetings'],
    keyPoints: ['Tiger · Lion · Elephant', 'rat /t/', 'cap /p/', 'jam /m/ · pen /n/ · bell /l/'],
    exploreMode: 'picture_sort',
    sortConfig: {
      promptEn: 'Sort each animal into Home/Farm or Jungle (Wild)!',
      leftTitle: 'Home / Farm',
      rightTitle: 'Jungle (Wild)',
      leftEmoji: '🏡',
      rightEmoji: '🌴',
      items: [
        { label: 'Cow', emoji: '🐄', bucket: 'left' },
        { label: 'Tiger', emoji: '🐅', bucket: 'right' },
        { label: 'Dog', emoji: '🐶', bucket: 'left' },
        { label: 'Lion', emoji: '🦁', bucket: 'right' },
      ],
    },
  },
  6: {
    theme: 'finding hidden elephants with in, on, behind',
    themeKn: 'in, on, behind ಬಳಸಿ ಅಡಗಿರುವ ಆನೆಗಳನ್ನು ಹುಡುಕುವುದು',
    question: 'Unscramble the secret hidden animal word!',
    distractors: ['Kitchen Tools', 'Body Parts'],
    keyPoints: ['in', 'on', 'behind', 'elephant'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'BEHIND',
      hintEn: 'The big real elephant is looking in _____ the window!',
      emoji: '🐘',
    },
  },
};

export function getFarmSessionTheme(sceneNumber: number, title: string, keyWords: string[]): SessionThemeMeta {
  const entry = FARM_THEME_PHRASES[sceneNumber];
  const isFirstSession = sceneNumber <= 1;
  const themePhrase = entry?.theme || title.toLowerCase();
  const themePhraseKn = entry?.themeKn || `"${title}" ವಿಷಯ`;
  const exploreMode =
    entry?.exploreMode || UNIVERSAL_MODE_CYCLE[(Math.max(1, sceneNumber) - 1) % UNIVERSAL_MODE_CYCLE.length];
  return {
    isFirstSession,
    themePhrase,
    themePhraseKn,
    bridgeSentence: `Let us learn today about ${themePhrase}!`,
    conceptPrompt:
      entry?.question ||
      (isFirstSession
        ? 'Look at the picture and discover what today’s song is about.'
        : 'Play this quick activity to discover today’s main theme.'),
    distractorThemes: entry?.distractors || ['Daily Greetings', 'Number Song'],
    keyPoints: entry?.keyPoints || keyWords.slice(0, 4),
    exploreMode,
    riddleLines: entry?.riddleLines,
    oddWord: entry?.oddWord,
    memoryPairs: entry?.memoryPairs,
    sortConfig: entry?.sortConfig,
    scrambleConfig: entry?.scrambleConfig,
    warmUpMindset: FARM_WARMUPS[sceneNumber] || buildUniversalTopicWarmUp(sceneNumber, title, keyWords),
  };
}

// ===========================================================================
// UNIT 3 · CHAPTER 1: FUN WITH PICTURES — WARM-UPS & THEMES (7 SESSIONS)
// ===========================================================================

const FWP_WARMUPS: Record<number, WarmUpMindsetPlan> = {
  1: makeWarmUp(
    'fwp-wu-1',
    'quick_poll',
    'Yummy Fruit & Veggie Check-In!',
    'Fruits & Vegetables Picture Talk',
    'Wake up curiosity about everyday fruits and vegetables before opening pages 84–85.',
    [
      'Rub your tummy and smile if you ate a fruit or vegetable today!',
      'Hold up 1 finger if you love mango, 2 for banana, 3 for carrot!',
      'Say your favourite fruit or veggie name loudly — even in Kannada!',
    ],
    'Yum! Mango! Banana! Carrot!',
    'Which colour fruit or vegetable do you see most at home?',
    'Delicious start! Now let us open our rainbow food picture!',
    'Smile big and rub your tummy! Raise your hand and tell me one fruit or vegetable you love to eat — in English or Kannada!',
    'Validating home-language names follows the NCERT Note to the teacher on page 85 and builds immediate confidence.',
    'ಖುಷಿಯಿಂದ ಹೊಟ್ಟೆ ತಡವಿ ಹೇಳಿ! ನಿಮಗೆ ಇಷ್ಟವಾದ ಒಂದು ಹಣ್ಣು ಅಥವಾ ತರಕಾರಿಯ ಹೆಸರನ್ನು ಹೇಳಿ — ಕನ್ನಡದಲ್ಲಾದರೂ ಸರಿ!',
    'ಮನೆಯ ಭಾಷೆಯಲ್ಲಿ ಉತ್ತರಿಸಲು ಅವಕಾಶ ನೀಡುವುದರಿಂದ ಎಲ್ಲಾ ಮಕ್ಕಳೂ ಧೈರ್ಯವಾಗಿ ಭಾಗವಹಿಸುತ್ತಾರೆ.',
    {
      pollQuestion: 'Which yummy food do you love most?',
      pollOptions: [
        { label: 'Mango', emoji: '🥭', replyEn: 'Sweet yellow mango — king of fruits!' },
        { label: 'Apple', emoji: '🍎', replyEn: 'Crunchy red apple keeps us strong!' },
        { label: 'Carrot', emoji: '🥕', replyEn: 'Crunchy orange carrot is great for our eyes!' },
      ],
    }
  ),
  2: makeWarmUp(
    'fwp-wu-2',
    'rhythm_clap',
    '5-Finger Mango Count Clap!',
    'Fruits for All — Action Song',
    'Activate counting 1–5 on fingers before singing Fruits for All on page 86.',
    [
      'Hold up all 5 fingers like 5 yellow mangoes on a tree!',
      'Clap 1 time and fold 1 finger: "One for the traveller!"',
      'Keep folding one by one — bird, squirrel, rabbit, you & me!',
    ],
    '5! 4! 3! 2! 1! Share!',
    'If there are 5 mangoes and 5 friends share them, is any left?',
    'Zero left — everyone got one mango to share!',
    'Hold up five tall fingers! Let us clap and count down our five sweet yellow mangoes — one for the traveller, bird, squirrel, rabbit, and you!',
    'Using fingers connects early numeracy ("numbers up to five") directly to the sharing rhyme.',
    'ಐದು ಬೆರಳುಗಳನ್ನು ಮೇಲಕ್ಕೆ ಎತ್ತಿ! ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಒಂದೊಂದಾಗಿ ಹಂಚೋಣ — ಪ್ರವಾಸಿ, ಹಕ್ಕಿ, ಅಳಿಲು, ಮೊಲ ಮತ್ತು ನಿನಗೆ-ನನಗೆ!',
    'ಬೆರಳುಗಳ ಮೂಲಕ ಎಣಿಸುವುದರಿಂದ ಹಾಡಿನ ಹಂಚುವಿಕೆ ಸುಲಭವಾಗಿ ಅರ್ಥವಾಗುತ್ತದೆ.',
    { beatWords: ['Tra-vel-ler', 'Bird', 'Squir-rel', 'Rab-bit'] }
  ),
  3: makeWarmUp(
    'fwp-wu-3',
    'simon_says',
    'Wash, Peel, Mix & Share!',
    'Sharing Circle & Fruit Chaat',
    'Build clean-hands hygiene and joyful sharing readiness for the class Fruit Chaat circle.',
    [
      'Rub both palms like washing a shiny apple under water!',
      'Pretend to peel a sweet yellow banana slowly!',
      'Give an imaginary bowl to your partner and say "Share with me!"',
    ],
    'Wash! Peel! Mix! Share!',
    'What should we always do BEFORE eating fruit chaat?',
    'Wash our hands and wash the fruits well!',
    'Get ready to be little chefs! Scrub your hands clean, wash our fruit, peel it slowly, mix it in a bowl, and share with a smile!',
    'Action role-play prepares children for safe, hygienic participation in the page 87 Let us do circle.',
    'ಚಿಕ್ಕ ಬಾಣಸಿಗರಾಗೋಣ! ಮೊದಲು ಕೈ ತೊಳೆಯುವ ಅಭಿನಯ, ಹಣ್ಣು ತೊಳೆಯಿರಿ, ಸಿಪ್ಪೆ ಸುಲಿಯಿರಿ, ಬಟ್ಟಲಿನಲ್ಲಿ ಕಲಸಿ ಹಂಚಿಕೊಳ್ಳಿ!',
    'ಸ್ವಚ್ಛತೆ ಮತ್ತು ಹಂಚಿಕೊಳ್ಳುವ ಮೌಲ್ಯವನ್ನು ಅಭಿನಯದ ಮೂಲಕ ಕಲಿಯುತ್ತಾರೆ.'
  ),
  4: makeWarmUp(
    'fwp-wu-4',
    'quick_poll',
    'Saturday Market Bell!',
    'A Visit to the Market — Mini & Father',
    'Connect home market experiences with Mini and her father’s Saturday visit.',
    [
      'Wave your hand if you go to a market or santhe with your family!',
      'Pretend to carry a small flower basket in one hand!',
      'Look LEFT, look RIGHT, and look BEHIND you like Mini at the stall!',
    ],
    'Left! Right! Behind! Look!',
    'Who do you go to the market with?',
    'Wonderful! Let us walk through the market with Mini and Father!',
    'Let us go shopping! Carry a little basket, sniff the lovely flowers, and point left, right, and behind just like Mini!',
    'Rehearsing left/right/behind physically makes the spatial dialogue on page 90 effortless.',
    'ಸಂತೆಗೆ ಹೋಗೋಣ! ಚಿಕ್ಕ ಬುಟ್ಟಿ ಹಿಡಿದುಕೊಳ್ಳಿ, ಹೂಗಳ ವಾಸನೆ ನೋಡಿ, ಎಡ-ಬಲ-ಹಿಂದೆ ನೋಡುವ ಅಭಿನಯ ಮಾಡಿ!',
    'ಎಡ, ಬಲ ಮತ್ತು ಹಿಂದೆ ಪದಗಳನ್ನು ದೈಹಿಕ ಅಭಿನಯದೊಂದಿಗೆ ಕಲಿಯುವುದರಿಂದ ವಾಕ್ಯಗಳು ತಕ್ಷಣ ನೆನಪಾಗುತ್ತವೆ.',
    {
      pollQuestion: 'Which stall do you visit first in the market?',
      pollOptions: [
        { label: 'Flowers', emoji: '🌸', replyEn: 'Roses, marigolds, and fragrant jasmine!' },
        { label: 'Fruits', emoji: '🍉', replyEn: 'Apples, pineapples, oranges, and watermelon!' },
        { label: 'Veggies', emoji: '🥦', replyEn: 'Fresh farm vegetables from Mini’s father!' },
      ],
    }
  ),
  5: makeWarmUp(
    'fwp-wu-5',
    'rhythm_clap',
    'Say It Loud Market Beats!',
    'Read Aloud & Picture Market Story',
    'Warm up tongues and ears for the 14 read-aloud food names on pages 91–92.',
    [
      'Clap 3 beats: to-ma-toes! po-ta-toes! o-ran-ges!',
      'Clap 2 beats: brin-jals! car-rots! o-nions!',
      'Clap 1 crisp beat: PEAS!',
    ],
    'To-ma-toes! Car-rots! PEAS!',
    'Which vegetable word has only ONE clap?',
    'Peas! Let us read all 14 foods and our picture story!',
    'Market vendors clap and call out fresh names! Let us clap the rhythm of to-ma-toes, ca-bbag-es, jack-fruit, and peas!',
    'Rhythm chanting breaks multisyllabic textbook words into friendly beats before reading the rebus story.',
    'ಸಂತೆಯ ವ್ಯಾಪಾರಿಗಳಂತೆ ತಾಳಕ್ಕೆ ತಕ್ಕಂತೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಓದೋಣ — to-ma-toes, jack-fruit, ca-bbag-es, ಮತ್ತು peas!',
    'ದೊಡ್ಡ ಪದಗಳನ್ನು ತಾಳದೊಂದಿಗೆ ಓದುವುದರಿಂದ ಉಚ್ಚಾರಣೆ ಸ್ಪಷ್ಟವಾಗುತ್ತದೆ.',
    { beatWords: ['To-ma-toes', 'Po-ta-toes', 'Brin-jals', 'Peas!'] }
  ),
  6: makeWarmUp(
    'fwp-wu-6',
    'simon_says',
    'Rainbow Pencil Finger Yoga!',
    'Draw, Colour & Four-Line Writing',
    'Loosen little fingers for neat drawing, colouring, and four-line copying (pp. 94–95).',
    [
      'Wiggle all 10 fingers in the air like raindrops!',
      'Pinch thumb and pointer finger gently like holding a crayon!',
      'Draw a big mango shape in the air with your finger!',
    ],
    'Wiggle! Pinch! Draw a mango!',
    'Can you draw a round orange in the air?',
    'Neat fingers ready! Now let us draw, colour, and write on four lines!',
    'Let us wake up our drawing fingers! Wiggle, pinch your pretend crayon, and draw a big yellow mango in the air!',
    'Quick fine-motor warm-up directly boosts neat letter height and control on page 95’s four-line page.',
    'ಬೆರಳುಗಳನ್ನು ಆಡಿಸಿ, ಬಣ್ಣದ ಪೆನ್ಸಿಲ್ ಹಿಡಿದಂತೆ ಚಿವುಟಿ, ಗಾಳಿಯಲ್ಲಿ ಒಂದು ದೊಡ್ಡ ಮಾವಿನಹಣ್ಣಿನ ಚಿತ್ರ ಬರೆಯಿರಿ!',
    'ಬರೆಯುವ ಮೊದಲು ಬೆರಳುಗಳ ವ್ಯಾಯಾಮ ಮಾಡುವುದರಿಂದ ಕೈಬರಹ ಅಂದವಾಗಿ ಬರುತ್ತದೆ.'
  ),
  7: makeWarmUp(
    'fwp-wu-7',
    'simon_says',
    'Thumbs-Up YES, Shake-Head NO!',
    'Are These…? / Is This…? — Yes & No',
    'Energise the class for quick Yes/No responses on pages 96–97.',
    [
      'Show TWO thumbs up and say "YES, they are!" when I say onions!',
      'Shake your head gently and say "NO, they are not!" if I call a brinjal a tomato!',
      'Point ONE finger for "Is this a cabbage? YES, it is!"',
    ],
    'YES, they are! NO, they are not! YES, it is!',
    'Are carrots orange? Yes or No?',
    'Sharp detectives! Let us solve all 9 textbook picture questions!',
    'Ready for Yes or No? Two thumbs up for YES, gentle head shake for NO, and one finger up for "Is this a cabbage?"!',
    'Contrast drills eliminate confusion between singular ("it is") and plural ("they are") answers.',
    'ಸಿದ್ಧರಾಗಿ! ಹೌದು ಎಂದರೆ ಎರಡು ಹೆಬ್ಬೆರಳು ಮೇಲೆತ್ತಿ "Yes, they are!" ಅಲ್ಲ ಎಂದರೆ "No, they are not!" ಎಂದು ಹೇಳಿ!',
    'ಹೌದು/ಅಲ್ಲ ಅಭಿನಯದಿಂದ ಏಕವಚನ ಮತ್ತು ಬಹುವಚನ ಉತ್ತರಗಳ ವ್ಯತ್ಯಾಸ ಸ್ಪಷ್ಟವಾಗುತ್ತದೆ.'
  ),
};

const FWP_THEME_PHRASES: Record<
  number,
  {
    theme: string;
    themeKn: string;
    question: string;
    distractors: [string, string];
    keyPoints: string[];
    exploreMode: ExploreActivityMode;
    riddleLines?: [string, string];
    oddWord?: string;
    memoryPairs?: Array<{ id: string; label: string; emoji: string }>;
    sortConfig?: ExploreSortConfig;
    scrambleConfig?: ExploreScrambleConfig;
  }
> = {
  1: {
    theme: 'naming and counting fruits and vegetables',
    themeKn: 'ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿಗಳ ಹೆಸರು ಮತ್ತು ಬಣ್ಣಗಳು',
    question: 'Look behind the curtain to meet today’s colourful food friends!',
    distractors: ['Farm Animals', 'School Bag'],
    keyPoints: ['mango', 'watermelon', 'brinjal', 'cauliflower'],
    exploreMode: 'magic_curtain',
  },
  2: {
    theme: 'sharing five mangoes and five apples with everyone',
    themeKn: 'ಐದು ಮಾವು ಮತ್ತು ಐದು ಸೇಬುಗಳನ್ನು ಎಲ್ಲರಿಗೂ ಹಂಚುವುದು',
    question: 'Guess the sweet yellow fruit in our tree riddle!',
    distractors: ['Toy Train', 'Daily Greetings'],
    keyPoints: ['traveller', 'bird', 'squirrel', 'rabbit'],
    exploreMode: 'quick_riddle',
    riddleLines: [
      'I am sweet and yellow, and five of us hang on a tree.',
      'One is for the traveller, bird, squirrel, rabbit, and you!',
    ],
  },
  3: {
    theme: 'circling for/on and making a class fruit chaat',
    themeKn: 'for/on ಪದಗಳಿಗೆ ವೃತ್ತ ಹಾಕಿ ಫ್ರೂಟ್ ಚಾಟ್ ಮಾಡುವುದು',
    question: 'Which word does NOT belong in our fruit chaat bowl?',
    distractors: ['Pencil Box', 'Cap Colours'],
    keyPoints: ['wash', 'fruit chaat', 'circle', 'share'],
    exploreMode: 'odd_one_out',
    oddWord: 'Rubber Eraser',
  },
  4: {
    theme: 'Mini’s Saturday market trip — flowers, fruits, and directions',
    themeKn: 'ಮಿನಿಯ ಶನಿವಾರದ ಸಂತೆ — ಹೂ, ಹಣ್ಣು ಮತ್ತು ದಿಕ್ಕುಗಳು',
    question: 'Match the colourful market pairs to open today’s story!',
    distractors: ['Jungle Animals', 'Rainy Song'],
    keyPoints: ['roses', 'marigolds', 'jasmine', 'behind · right · left'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'rose', label: 'Rose', emoji: '🌹' },
      { id: 'marigold', label: 'Marigold', emoji: '🌼' },
      { id: 'pineapple', label: 'Pineapple', emoji: '🍍' },
      { id: 'watermelon', label: 'Watermelon', emoji: '🍉' },
    ],
  },
  5: {
    theme: 'reading 14 market foods aloud and the picture story',
    themeKn: '14 ಮಾರುಕಟ್ಟೆ ಪದಗಳು ಮತ್ತು ಚಿತ್ರ ಕಥೆ ಓದುವುದು',
    question: 'Sort each market item into Fruit or Vegetable!',
    distractors: ['Body Parts', 'Classroom Rules'],
    keyPoints: ['tomatoes', 'potatoes', 'guava', 'jackfruit'],
    exploreMode: 'picture_sort',
    sortConfig: {
      promptEn: 'Sort each food into Fruit or Vegetable!',
      leftTitle: 'Fruit',
      rightTitle: 'Vegetable',
      leftEmoji: '🥭',
      rightEmoji: '🥕',
      items: [
        { label: 'Guava', emoji: '🍐', bucket: 'left' },
        { label: 'Radish', emoji: '🥬', bucket: 'right' },
        { label: 'Pineapple', emoji: '🍍', bucket: 'left' },
        { label: 'Cabbage', emoji: '🥦', bucket: 'right' },
      ],
    },
  },
  6: {
    theme: 'drawing, colouring, and writing 8 colour-food phrases',
    themeKn: 'ಚಿತ್ರ ಬಿಡಿಸಿ ಬಣ್ಣ ತುಂಬಿ 8 ಬಣ್ಣ-ಆಹಾರ ಪದಗಳನ್ನು ಬರೆಯುವುದು',
    question: 'Unscramble the secret purple vegetable from page 94!',
    distractors: ['Animal Sounds', 'Greetings'],
    keyPoints: ['yellow mango', 'purple brinjal', 'brown potato', 'white radish'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'BRINJAL',
      hintEn: 'I am smooth and purple on page 94 — who am I?',
      emoji: '🍆',
    },
  },
  7: {
    theme: 'asking Are these…? / Is this…? and answering Yes or No',
    themeKn: 'Are these…? / Is this…? ಪ್ರಶ್ನೆಗಳಿಗೆ ಹೌದು / ಅಲ್ಲ ಉತ್ತರ',
    question: 'Are these healthy vegetables? Sort Yes vs No!',
    distractors: ['Number Rhyme', 'Cap-seller Story'],
    keyPoints: ['Yes, they are', 'No, they are not', 'Yes, it is', 'good for health'],
    exploreMode: 'yes_no_spotter',
  },
};

export function getFwpSessionTheme(sceneNumber: number, title: string, keyWords: string[]): SessionThemeMeta {
  const entry = FWP_THEME_PHRASES[sceneNumber];
  const isFirstSession = sceneNumber <= 1;
  const themePhrase = entry?.theme || title.toLowerCase();
  const themePhraseKn = entry?.themeKn || `"${title}" ವಿಷಯ`;
  const exploreMode =
    entry?.exploreMode || UNIVERSAL_MODE_CYCLE[(Math.max(1, sceneNumber) - 1) % UNIVERSAL_MODE_CYCLE.length];
  return {
    isFirstSession,
    themePhrase,
    themePhraseKn,
    bridgeSentence: `Let us learn today about ${themePhrase}!`,
    conceptPrompt:
      entry?.question ||
      (isFirstSession
        ? 'Look at the picture and discover what today’s lesson is about.'
        : 'Play this quick activity to discover today’s main theme.'),
    distractorThemes: entry?.distractors || ['Daily Greetings', 'Number Song'],
    keyPoints: entry?.keyPoints || keyWords.slice(0, 4),
    exploreMode,
    riddleLines: entry?.riddleLines,
    oddWord: entry?.oddWord,
    memoryPairs: entry?.memoryPairs,
    sortConfig: entry?.sortConfig,
    scrambleConfig: entry?.scrambleConfig,
    warmUpMindset: FWP_WARMUPS[sceneNumber] || buildUniversalTopicWarmUp(sceneNumber, title, keyWords),
  };
}

// ===========================================================================
// UNIT 3 · CHAPTER 2: THE FOOD WE EAT — WARM-UPS & THEMES (6 SESSIONS)
// ===========================================================================

const FWE_WARMUPS: Record<number, WarmUpMindsetPlan> = {
  1: makeWarmUp(
    'fwe-wu-1',
    'quick_poll',
    'What Is in Your Tiffin Box?',
    'Sharing Lunch — Different Foods',
    'Build warmth and excitement around mid-day meal sharing before opening page 98.',
    [
      'Pretend to open your lunch box and smell something yummy!',
      'Smile at your partner and say "I like to share!"',
      'Tap your favourite lunch dish below!',
    ],
    'Yum! Open! Share! Smile!',
    'Why is eating together with friends so joyful?',
    'Because sharing makes every meal taste twice as sweet!',
    'Open your pretend tiffin box! Tell your neighbour one tasty food you eat at home — maybe idli, roti, poori, or chilla!',
    'Highlighting diverse dishes validates every child’s home culture right from minute one.',
    'ನಿಮ್ಮ ಊಟದ ಡಬ್ಬಿಯನ್ನು ತೆರೆದಂತೆ ಅಭಿನಯಿಸಿ! ಮನೆಯಲ್ಲಿ ತಿನ್ನುವ ಒಂದು ರುಚಿಕರ ಆಹಾರದ ಹೆಸರು ಹೇಳಿ — ಇಡ್ಲಿ, ರೊಟ್ಟಿ, ಪೂರಿ ಅಥವಾ ಚಿಲ್ಲಾ!',
    'ಮನೆಯ ಆಹಾರಗಳ ಬಗ್ಗೆ ಮಾತನಾಡುವುದರಿಂದ ಎಲ್ಲಾ ಮಕ್ಕಳೂ ಸಂತೋಷದಿಂದ ಭಾಗವಹಿಸುತ್ತಾರೆ.',
    {
      pollQuestion: 'Which lunch box dish makes you smile widest?',
      pollOptions: [
        { label: 'Idli & Chutney', emoji: '⚪', replyEn: 'Soft idli with tasty chutney — yum!' },
        { label: 'Poori & Sabzi', emoji: '🫓', replyEn: 'Warm poori with aloo sabzi!' },
        { label: 'Paratha / Chilla', emoji: '🥘', replyEn: 'Delicious gobhi paratha or chilla!' },
      ],
    }
  ),
  2: makeWarmUp(
    'fwe-wu-2',
    'simon_says',
    'Kind Heart Magic Words!',
    'Caring Friends, Sight & New Words',
    'Prepare children emotionally for the caring lunch-sharing story on page 99.',
    [
      'Place both hands gently on your heart when I say "Share!"',
      'Smile wide and fold your palms for "Thank you!"',
      'Wave kindly to your friend for "Have my lunch!"',
    ],
    'Share! Smile! Thank you!',
    'What magic words do we say when a friend shares with us?',
    'Thank you!',
    'Put your hands softly on your heart! Let us practice our kindness actions: Share, Smile, and Thank you!',
    'Physical warmth builds empathy before reading the dialogue about the girl whose mother is sick.',
    'ನಿಮ್ಮ ಹೃದಯದ ಮೇಲೆ ಕೈ ಇಡಿ! ಹಂಚುವ ಅಭಿನಯ, ನಗು ಮತ್ತು "Thank you!" ಹೇಳುವ ಅಭ್ಯಾಸ ಮಾಡೋಣ!',
    'ಅಭಿನಯದ ಮೂಲಕ ಕರುಣೆ ಮತ್ತು ಸ್ನೇಹದ ಮೌಲ್ಯ ಮಕ್ಕಳ ಮನಸ್ಸಿಗೆ ಹತ್ತಿರವಾಗುತ್ತದೆ.'
  ),
  3: makeWarmUp(
    'fwe-wu-3',
    'rhythm_clap',
    'Farmer, Bee & Cow Action Beats!',
    'From Farm to Plate — Picture Story',
    'Link real-life food sources (farmers, bees, cows) to page 100’s rebus reading.',
    [
      'Clap and dig softly: "Thank you, far-mer!"',
      'Flutter little wings and hum: "Buzz! Sweet ho-ney!"',
      'Make gentle horns and say: "Moo! Fresh milk!"',
    ],
    'Farmer! Buzz! Moo! Thank you!',
    'Who works hard in the fields to grow our food?',
    'Farmers!',
    'Let us thank everyone who gives us food! Dig like a farmer, buzz like a honeybee, and moo gently like a cow!',
    'Connecting gestures to food sources reinforces gratitude and discourages food waste.',
    'ರೈತರಂತೆ ಉಳುಮೆ ಮಾಡಿ, ಜೇನುನೊಣದಂತೆ ಝೇಂಕರಿಸಿ, ಹಸುವಿನಂತೆ ಅಂಬಾ ಎನ್ನಿ — ಎಲ್ಲರಿಗೂ ಧನ್ಯವಾದಗಳು!',
    'ಆಹಾರ ಎಲ್ಲಿಂದ ಬರುತ್ತದೆ ಎಂದು ತಿಳಿದಾಗ ಮಕ್ಕಳು ಆಹಾರ ವ್ಯರ್ಥ ಮಾಡುವುದಿಲ್ಲ.',
    { beatWords: ['Far-mer', 'Ho-ney', 'Milk', 'But-ter'] }
  ),
  4: makeWarmUp(
    'fwe-wu-4',
    'quick_poll',
    'Sweet or Savoury Treat Vote!',
    'Indian Foods Picture Talk & Habits',
    'Energise speaking skills for the rich Indian food gallery on page 101.',
    [
      'Point to a sweet treat you love (laddoo, jalebi, modak)!',
      'Raise one hand if you pick up your plate after every meal!',
      'Say: "My ___ cooks food at home!"',
    ],
    'Yummy sweets! Clean plate!',
    'Do you pick up your plate after finishing your meal?',
    'Yes! Good children always keep the table clean!',
    'Look at all those yummy Indian foods! Tap your favourite treat and promise to pick up your plate after eating!',
    'Builds personal pride in home cooking and clean meal habits.',
    'ಪುಟ 101 ರ ರುಚಿಕರ ಭಾರತೀಯ ತಿಂಡಿಗಳಲ್ಲಿ ನಿಮಗೆ ಇಷ್ಟವಾದದ್ದನ್ನು ಆರಿಸಿ ಮತ್ತು ಊಟದ ನಂತರ ತಟ್ಟೆ ಎತ್ತಿಡುವ ಪ್ರತಿಜ್ಞೆ ಮಾಡಿ!',
    'ಸ್ವಚ್ಛ ಅಭ್ಯಾಸ ಮತ್ತು ಮನೆಯ ಅಡುಗೆಗೆ ಗೌರವ ನೀಡುವ ಮನೋಭಾವ ಬೆಳೆಯುತ್ತದೆ.',
    {
      pollQuestion: 'Which treat do you love the most?',
      pollOptions: [
        { label: 'Laddoo / Jalebi', emoji: '🍯', replyEn: 'Sweet festival favourites!' },
        { label: 'Masala Dosa', emoji: '🥞', replyEn: 'Crispy dosa with green chutney!' },
        { label: 'Samosa', emoji: '🥟', replyEn: 'Warm triangular samosa!' },
      ],
    }
  ),
  5: makeWarmUp(
    'fwe-wu-5',
    'rhythm_clap',
    '1-Clap vs 2-Clap Food Rhythm!',
    'Food Shapes, Drawing & Syllables',
    'Tune ears to single vs double syllable beats before pages 102–103.',
    [
      'Clap ONCE for "food", "eat", and "sit"!',
      'Clap TWICE for "far-mer", "car-rot", and "man-go"!',
      'Draw a big round ROTI circle in the air!',
    ],
    'FOOD (1)! FAR-MER (2)! ROTI circle!',
    'How many claps are in "breakfast"?',
    'Two claps — break-fast!',
    'Ready for rhythm clapping? One crisp clap for food and eat — two happy claps for far-mer, man-go, and break-fast!',
    'Whole-body rhythm makes syllable counting effortless and joyful for Class 1.',
    'ತಾಳಕ್ಕೆ ತಕ್ಕಂತೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ: food (1), eat (1) — far-mer (2), man-go (2), break-fast (2)!',
    'ಚಪ್ಪಾಳೆ ತಟ್ಟುವುದರಿಂದ ಉಚ್ಚಾರಾಂಶಗಳು ಸುಲಭವಾಗಿ ನೆನಪಾಗುತ್ತವೆ.',
    { beatWords: ['Food!', 'Far-mer', 'Man-go', 'Din-ner'] }
  ),
  6: makeWarmUp(
    'fwe-wu-6',
    'simon_says',
    'Telescope Riddle Detectives!',
    'Picture Match & Food Riddles',
    'Spark playful guessing just like the boy with a telescope on page 105.',
    [
      'Make two circle lenses around your eyes like a telescope!',
      'Look left for clues, look right for colours!',
      'Snap your fingers softly when you guess a riddle!',
    ],
    'Look closely — guess who I am!',
    'Which vegetable makes us cry when we cut it?',
    'Onion!',
    'Put on your detective telescope just like the boy climbing the coconut tree! Ready to match pictures and solve 4 clever riddles?',
    'Playful curiosity keeps revision high-energy across pages 104–105.',
    'ಪುಟ 105 ರ ಹುಡುಗನಂತೆ ಕಣ್ಣಿಗೆ ದೂರದರ್ಶಕ ಹಿಡಿದು ಒಗಟುಗಳನ್ನು ಬಿಡಿಸಲು ಸಿದ್ಧರಾಗಿ!',
    'ಒಗಟುಗಳ ಮೂಲಕ ಕಲಿಕೆ ತುಂಬಾ ಆಸಕ್ತಿದಾಯಕವಾಗುತ್ತದೆ.'
  ),
};

const FWE_THEME_PHRASES: Record<
  number,
  {
    theme: string;
    themeKn: string;
    question: string;
    distractors: [string, string];
    keyPoints: string[];
    exploreMode: ExploreActivityMode;
    riddleLines?: [string, string];
    oddWord?: string;
    memoryPairs?: Array<{ id: string; label: string; emoji: string }>;
    sortConfig?: ExploreSortConfig;
    scrambleConfig?: ExploreScrambleConfig;
  }
> = {
  1: {
    theme: 'sharing different tasty foods in our lunch boxes',
    themeKn: 'ಊಟದ ಡಬ್ಬಿಯ ವಿವಿಧ ಆಹಾರಗಳು ಮತ್ತು ಹಂಚಿಕೊಳ್ಳುವುದು',
    question: 'Pull back the curtain to peek at our school lunch mat!',
    distractors: ['Farm Animals', 'Rainy Day'],
    keyPoints: ['poori', 'idli', 'paratha', 'chilla'],
    exploreMode: 'magic_curtain',
  },
  2: {
    theme: 'caring friends sharing food, sight words, and new words',
    themeKn: 'ಸ್ನೇಹಿತರಿಗೆ ಊಟ ಹಂಚುವುದು, Sight words ಮತ್ತು ಹೊಸ ಪದಗಳು',
    question: 'Which word does NOT belong in our kind lunch story?',
    distractors: ['Cap Colours', 'Toy Shop'],
    keyPoints: ['share', 'thank you', 'from · for · their', 'smiling'],
    exploreMode: 'odd_one_out',
    oddWord: 'Rubber Tyre',
  },
  3: {
    theme: 'thanking farmers, honeybees, and cows for our food',
    themeKn: 'ರೈತರು, ಜೇನುನೊಣ ಮತ್ತು ಹಸುಗಳಿಗೆ ಧನ್ಯವಾದಗಳು',
    question: 'Match the food-source pairs to discover page 100!',
    distractors: ['Body Parts', 'Morning Song'],
    keyPoints: ['farmers', 'honeybees', 'milk', 'curds & butter'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'farmer', label: 'Farmer', emoji: '🧑‍🌾' },
      { id: 'bee', label: 'Honeybee', emoji: '🐝' },
      { id: 'cow', label: 'Cow', emoji: '🐄' },
      { id: 'milk', label: 'Milk', emoji: '🥛' },
    ],
  },
  4: {
    theme: 'Indian foods picture talk and picking up our plate',
    themeKn: 'ಭಾರತೀಯ ಆಹಾರಗಳ ಹೆಸರು ಮತ್ತು ಸ್ವಚ್ಛ ಅಭ್ಯಾಸಗಳು',
    question: 'Sort each Indian dish into Sweet or Savoury!',
    distractors: ['Jungle Animals', 'Numbers 1–10'],
    keyPoints: ['idli', 'dosa', 'laddoo', 'jalebi'],
    exploreMode: 'picture_sort',
    sortConfig: {
      promptEn: 'Sort each dish from page 101 into Sweet or Savoury!',
      leftTitle: 'Sweet',
      rightTitle: 'Savoury',
      leftEmoji: '🍯',
      rightEmoji: '🍛',
      items: [
        { label: 'Laddoo', emoji: '🟡', bucket: 'left' },
        { label: 'Samosa', emoji: '🥟', bucket: 'right' },
        { label: 'Jalebi', emoji: '🥨', bucket: 'left' },
        { label: 'Idli', emoji: '⚪', bucket: 'right' },
      ],
    },
  },
  5: {
    theme: 'matching food shapes, drawing, and clapping syllables',
    themeKn: 'ಆಹಾರದ ಆಕಾರಗಳು, ಚಿತ್ರ ಬಿಡಿಸುವುದು ಮತ್ತು ಉಚ್ಚಾರಾಂಶ ಚಪ್ಪಾಳೆ',
    question: 'Unscramble the 2-syllable word for the person who grows our food!',
    distractors: ['School Bus', 'Greetings'],
    keyPoints: ['circle · square · triangle', '1 clap', '2 claps', 'draw'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'FARMER',
      hintEn: 'I grow fruits and vegetables and have 2 claps (far-mer)!',
      emoji: '🧑‍🌾',
    },
  },
  6: {
    theme: 'matching picture sentences and solving 4 food riddles',
    themeKn: 'ಚಿತ್ರ-ವಾಕ್ಯ ಜೋಡಣೆ ಮತ್ತು 4 ಆಹಾರ ಒಗಟುಗಳು',
    question: 'Guess who is hiding in this page 105 riddle!',
    distractors: ['Cap-seller Story', 'Alphabet Song'],
    keyPoints: ['Orange', 'Coconut', 'Onion', 'Grapes'],
    exploreMode: 'quick_riddle',
    riddleLines: [
      'I am hard and brown on the outside.',
      'Soft and white inside! Who am I?',
    ],
  },
};

export function getFweSessionTheme(sceneNumber: number, title: string, keyWords: string[]): SessionThemeMeta {
  const entry = FWE_THEME_PHRASES[sceneNumber];
  const isFirstSession = sceneNumber <= 1;
  const themePhrase = entry?.theme || title.toLowerCase();
  const themePhraseKn = entry?.themeKn || `"${title}" ವಿಷಯ`;
  const exploreMode =
    entry?.exploreMode || UNIVERSAL_MODE_CYCLE[(Math.max(1, sceneNumber) - 1) % UNIVERSAL_MODE_CYCLE.length];
  return {
    isFirstSession,
    themePhrase,
    themePhraseKn,
    bridgeSentence: `Let us learn today about ${themePhrase}!`,
    conceptPrompt:
      entry?.question ||
      (isFirstSession
        ? 'Look at the picture and discover what today’s lesson is about.'
        : 'Play this quick activity to discover today’s main theme.'),
    distractorThemes: entry?.distractors || ['Daily Greetings', 'Number Song'],
    keyPoints: entry?.keyPoints || keyWords.slice(0, 4),
    exploreMode,
    riddleLines: entry?.riddleLines,
    oddWord: entry?.oddWord,
    memoryPairs: entry?.memoryPairs,
    sortConfig: entry?.sortConfig,
    scrambleConfig: entry?.scrambleConfig,
    warmUpMindset: FWE_WARMUPS[sceneNumber] || buildUniversalTopicWarmUp(sceneNumber, title, keyWords),
  };
}

const TFS_WARMUPS: Record<number, WarmUpMindsetPlan> = {
  1: makeWarmUp(
    'tfs-wu-1',
    'quick_poll',
    'Sky & Weather Check-In',
    'The Four Seasons — Action Song',
    'Connect today’s weather to the four seasons before singing pages 106–107.',
    [
      'Look outside the classroom window!',
      'Show sunny, rainy, cold, or blooming flowers with your hands.',
      'Raise your hand for your favourite season below!',
    ],
    'Spring! Summer! Monsoon! Winter!',
    'Which season makes flowers bloom every day?',
    'Spring!',
    'Good morning, explorers! Look at the four seasons buttons and raise your hand for your favourite!',
    'Every season brings special weather, clothes, and fun! Today we sing about all four!',
    'ಶುಭೋದಯ ಮಕ್ಕಳೇ! ನಾಲ್ಕು ಋತುಗಳಲ್ಲಿ ನಿಮಗೆ ಹೆಚ್ಚು ಇಷ್ಟವಾದ ಋತುವಿಗೆ ಕೈ ಎತ್ತಿ!',
    'ಪ್ರತಿ ಋತುವೂ ವಿಶೇಷ ಹವಾಮಾನ ಮತ್ತು ಸಂತೋಷ ತರುತ್ತದೆ. ಇಂದು ನಾಲ್ಕೂ ಋತುಗಳ ಹಾಡು ಹಾಡೋಣ!',
    {
      pollQuestion: 'Which season do you love the most?',
      pollOptions: [
        { label: 'Spring Flowers', emoji: '🌸', replyEn: 'Bright blooming spring flowers!' },
        { label: 'Sunny Summer', emoji: '☀️', replyEn: 'Warm sunny summer and sweet mangoes!' },
        { label: 'Cool Monsoon', emoji: '🌧️', replyEn: 'Cool rainy monsoon and paper boats!' },
        { label: 'Cozy Winter', emoji: '❄️', replyEn: 'Cozy winter and warm sunshine!' },
      ],
    }
  ),
  2: makeWarmUp(
    'tfs-wu-2',
    'simon_says',
    'Rainy Day Actions!',
    'The Crow & the Umbrella — Story',
    'Build excitement and movement for the 4-panel umbrella picture story on page 108.',
    [
      'Open your pretend umbrella wide!',
      'Blow whoosh like strong wind!',
      'Flap your arms like a clever crow and curl like baby crows!',
    ],
    'Umbrella! Whoosh! Flap! Chirp!',
    'Who takes the girl’s purple umbrella in our story?',
    'A crow!',
    'Stand tall and copy my rainy day moves — open umbrella, whoosh wind, flap wings!',
    'Moving like the characters helps our eyes and ears get ready for the picture story!',
    'ನನ್ನ ಜೊತೆ ಮಳೆಗಾಲದ ಅಭಿನಯ ಮಾಡಿ — ಕೊಡೆ ಹಿಡಿಯಿರಿ, ಗಾಳಿಯಂತೆ ಊದಿ, ಕಾಗೆಯಂತೆ ರೆಕ್ಕೆ ಬಡಿಯಿರಿ!',
    'ಅಭಿನಯ ಮಾಡುವುದರಿಂದ ಚಿತ್ರ ಕಥೆ ಇನ್ನಷ್ಟು ಚೆನ್ನಾಗಿ ಅರ್ಥವಾಗುತ್ತದೆ!'
  ),
  3: makeWarmUp(
    'tfs-wu-3',
    'quick_poll',
    'Hot Summer Wardrobe Check!',
    'Summer in Hyderabad — Brinda',
    'Prepare children to connect hot weather with light cotton clothes.',
    [
      'Fan your face like a hot sunny day!',
      'Think of what you wear to visit grandparents in summer.',
      'Tap the coolest summer outfit below!',
    ],
    'Hot! Cool! Cotton! Smile!',
    'Which clothes keep us cool in hot Hyderabad?',
    'Light cotton clothes!',
    'Put on your thinking hat! Which clothes keep us cool when the sun shines bright?',
    'Light cotton clothes let air pass and keep us comfortable in summer!',
    'ಬಿಸಿಲಿನಲ್ಲಿ ನಮ್ಮನ್ನು ತಂಪಾಗಿ ಇಡುವ ಬಟ್ಟೆ ಯಾವುದು ಎಂದು ಆರಿಸಿ!',
    'ಹತ್ತಿ ಬಟ್ಟೆಗಳು ಬೇಸಿಗೆಯಲ್ಲಿ ತಂಪು ನೀಡುತ್ತವೆ!',
    {
      pollQuestion: 'Pick the best summer choice:',
      pollOptions: [
        { label: 'Cotton Frock', emoji: '👗', replyEn: 'Cool cotton frock — just like Brinda!' },
        { label: 'Light T-Shirt', emoji: '👕', replyEn: 'Soft, breezy t-shirt for summer!' },
        { label: 'Sun Cap', emoji: '🧢', replyEn: 'A cap keeps the bright sun away!' },
        { label: 'Heavy Coat', emoji: '🧥', replyEn: 'Oh, a heavy coat is for cold winter!' },
      ],
    }
  ),
  4: makeWarmUp(
    'tfs-wu-4',
    'rhythm_clap',
    'Weather Word Clap Beat',
    'Winter in Shimla & Monsoon Hunt',
    'Sharpen listening and visual focus for the 11-word Monsoon Picture Hunt.',
    [
      'Clap softly once for each monsoon word!',
      'Hold fingers like binoculars around your eyes.',
      'Say each word aloud with a smile!',
    ],
    'Puddle · Mud · Boat · Rain',
    'Which tiny paper toy floats in the monsoon puddle?',
    'A paper boat!',
    'Ready detectives? One soft clap for each word: Puddle, Mud, Boat, Rain!',
    'Saying words on a beat sharpens our eyes for the Monsoon Picture Hunt!',
    'ಪತ್ತೇದಾರರೇ, ಪ್ರತಿ ಪದಕ್ಕೂ ಒಂದು ಚಪ್ಪಾಳೆ ತಟ್ಟಿ: Puddle, Mud, Boat, Rain!',
    'ತಾಳಬದ್ಧವಾಗಿ ಹೇಳುವುದರಿಂದ ಚಿತ್ರದಲ್ಲಿ ವಸ್ತುಗಳನ್ನು ಬೇಗ ಹುಡುಕಬಹುದು!',
    { beatWords: ['Puddle', 'Mud', 'Boat', 'Rain'] }
  ),
  5: makeWarmUp(
    'tfs-wu-5',
    'simon_says',
    'Get Dressed & Wear Your Hat!',
    'Clothes We Wear & A Paper Hat',
    'Warm up fingers and listening skills before folding the A4 paper hat on page 112.',
    [
      'Pretend to button your shirt!',
      'Touch your head for a cap!',
      'Pretend to fold paper neatly and salute!',
    ],
    'Button! Cap! Fold! Salute!',
    'What size paper do we take first to make a paper hat?',
    'An A4 size paper!',
    'Follow along with gentle fingers — button, tie, fold, and salute!',
    'Warm fingers help us fold a neat A4 paper hat on page 112!',
    'ನಿಧಾನವಾಗಿ ಬಟನ್ ಹಾಕಿ, ಟೋಪಿ ಕಟ್ಟಿ, ಕಾಗದ ಮಡಚುವಂತೆ ಅಭಿನಯಿಸಿ!',
    'ಬೆರಳುಗಳು ಚುರುಕಾದರೆ ಕಾಗದದ ಟೋಪಿ ಸುಲಭವಾಗಿ ಮಾಡಬಹುದು!'
  ),
  6: makeWarmUp(
    'tfs-wu-6',
    'rhythm_clap',
    'Pitter Patter Rain Beat!',
    'Pitter Patter, Rain & Word Bank',
    'Set a joyful musical mood for both rain poems on page 113.',
    [
      'Tap fingers softly on your lap like raindrops.',
      'Clap gently on "Pit-ter" and "Pat-ter"!',
      'Drum knees lightly for "Thun-der"!',
    ],
    'Pit-ter · Pat-ter · Thun-der · Rain',
    'What sound do raindrops make in the poem?',
    'Pitter patter!',
    'Tap fingers softly on your lap: Pit-ter, Pat-ter, Thun-der, Rain!',
    'Our rain beat sets the mood for both monsoon poems and our 4-season word bank!',
    'ತೊಡೆಯ ಮೇಲೆ ಮೆತ್ತಗೆ ತಟ್ಟಿ: Pit-ter, Pat-ter, Thun-der, Rain!',
    'ಈ ಮಳೆ ತಾಳದೊಂದಿಗೆ ಇಂದಿನ ಎರಡು ಪದ್ಯಗಳನ್ನು ಹಾಡೋಣ!',
    { beatWords: ['Pit-ter', 'Pat-ter', 'Thun-der', 'Rain'] }
  ),
};

const TFS_THEME_PHRASES: Record<number, ThemeEntry> = {
  1: {
    theme: 'the four seasons of the year — spring, summer, monsoon, and winter',
    themeKn: 'ವರ್ಷದ ನಾಲ್ಕು ಋತುಗಳು — ವಸಂತ, ಬೇಸಿಗೆ, ಮಳೆಗಾಲ ಮತ್ತು ಚಳಿಗಾಲ',
    question: 'Open the magic curtain! What are we singing about today?',
    distractors: ['Counting Farm Animals', 'Parts of Our Body'],
    keyPoints: ['Spring (flowers)', 'Summer (hot)', 'Monsoon (rain)', 'Winter (cold)'],
    exploreMode: 'magic_curtain',
  },
  2: {
    theme: 'a clever crow who turns a purple umbrella into a nest',
    themeKn: 'ನೇರಳೆ ಕೊಡೆಯನ್ನು ಗೂಡಾಗಿ ಮಾಡಿದ ಬುದ್ಧಿವಂತ ಕಾಗೆ',
    question: 'Solve the riddle! What story are we reading on page 108?',
    distractors: ['Going to the Market', 'Making a Paper Hat'],
    keyPoints: ['purple umbrella', 'strong wind', 'clever crow', 'three baby crows'],
    exploreMode: 'quick_riddle',
    riddleLines: [
      'A girl holds me in the rain, and I am bright purple!',
      'A clever black bird carries me to a tree to hold three babies!',
    ],
  },
  3: {
    theme: 'hot summer weather in Hyderabad and light cotton clothes',
    themeKn: 'ಹೈದರಾಬಾದ್‌ನ ಬಿಸಿಲಿನ ಬೇಸಿಗೆ ಮತ್ತು ಹಗುರ ಹತ್ತಿ ಬಟ್ಟೆಗಳು',
    question: 'Sort each clue into Hot Summer or Cold Winter!',
    distractors: ['Farm Animals', 'Raindrops on Rooftops'],
    keyPoints: ['Brinda', 'Hyderabad', 'grandparents', 'cotton frock'],
    exploreMode: 'picture_sort',
    sortConfig: {
      promptEn: 'Which weather does each item match?',
      leftTitle: 'Hot Summer',
      leftEmoji: '☀️',
      rightTitle: 'Cold Winter',
      rightEmoji: '❄️',
      items: [
        { label: 'Cotton Frock', emoji: '👗', bucket: 'left' },
        { label: 'Woollen Cap', emoji: '🧢', bucket: 'right' },
        { label: 'Dip in Pool', emoji: '🏊', bucket: 'left' },
        { label: 'Snowball Play', emoji: '⛄', bucket: 'right' },
      ],
    },
  },
  4: {
    theme: 'winter in Shimla and spotting 8 hidden words in the monsoon picture',
    themeKn: 'ಶಿಮ್ಲಾದ ಚಳಿಗಾಲ ಮತ್ತು ಮಳೆಗಾಲದ ಚಿತ್ರದಲ್ಲಿನ 8 ಪದಗಳು',
    question: 'Find the odd one out! Which word is NOT in the monsoon picture?',
    distractors: ['Sweet Fruits', 'Good Morning Song'],
    keyPoints: ['puddle & mud', 'raindrops & cat', 'umbrella & boat', 'house & sun'],
    exploreMode: 'odd_one_out',
    oddWord: 'Roses',
  },
  5: {
    theme: 'the clothes we wear and folding an A4 paper hat',
    themeKn: 'ನಾವು ಧರಿಸುವ ಬಟ್ಟೆಗಳು ಮತ್ತು ಕಾಗದದ ಟೋಪಿ ಮಾಡುವುದು',
    question: 'Unscramble the secret word for our craft today!',
    distractors: ['Jungle Animals', 'Fruit Chaat'],
    keyPoints: ['sari & shirt', 'frock & pants', 'fold paper', 'wear your hat'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'HAT',
      hintEn: 'We fold an A4 paper into this and wear it on our head!',
      emoji: '👒',
    },
  },
  6: {
    theme: 'monsoon rain poems and building our 4-season word bank',
    themeKn: 'ಮಳೆಗಾಲದ ಪದ್ಯಗಳು ಮತ್ತು 4 ಋತುಗಳ ಪದಕೋಶ',
    question: 'Flip & match all 4 season pairs to start our final session!',
    distractors: ['Alphabet A–F', 'Body Parts'],
    keyPoints: ['thunder & rain', 'Summer: holidays', 'Winter: woolen cap', 'Spring: new leaves'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'sum', label: 'Summer · Hot', emoji: '☀️' },
      { id: 'win', label: 'Winter · Cold', emoji: '❄️' },
      { id: 'spr', label: 'Spring · Flowers', emoji: '🌸' },
      { id: 'mon', label: 'Monsoon · Rain', emoji: '🌧️' },
    ],
  },
};

export function getTfsSessionTheme(sceneNumber: number, title: string, keyWords: string[]): SessionThemeMeta {
  const entry = TFS_THEME_PHRASES[sceneNumber];
  const isFirstSession = sceneNumber <= 1;
  const themePhrase = entry?.theme || title.toLowerCase();
  const themePhraseKn = entry?.themeKn || `"${title}" ವಿಷಯ`;
  const exploreMode =
    entry?.exploreMode || UNIVERSAL_MODE_CYCLE[(Math.max(1, sceneNumber) - 1) % UNIVERSAL_MODE_CYCLE.length];
  return {
    isFirstSession,
    themePhrase,
    themePhraseKn,
    bridgeSentence: `Let us learn today about ${themePhrase}!`,
    conceptPrompt:
      entry?.question ||
      (isFirstSession
        ? 'Look at the picture and discover what today’s lesson is about.'
        : 'Play this quick activity to discover today’s main theme.'),
    distractorThemes: entry?.distractors || ['Daily Greetings', 'Number Song'],
    keyPoints: entry?.keyPoints || keyWords.slice(0, 4),
    exploreMode,
    riddleLines: entry?.riddleLines,
    oddWord: entry?.oddWord,
    memoryPairs: entry?.memoryPairs,
    sortConfig: entry?.sortConfig,
    scrambleConfig: entry?.scrambleConfig,
    warmUpMindset: TFS_WARMUPS[sceneNumber] || buildUniversalTopicWarmUp(sceneNumber, title, keyWords),
  };
}

const AR_WARMUPS: Record<number, WarmUpMindsetPlan> = {
  1: makeWarmUp(
    'ar-wu-1',
    'quick_poll',
    'Wake Up & Spot the Rainbow!',
    'Anandi’s Dream & the Bright Rainbow',
    'Spark wonder and connect rain with seeing a bright rainbow before reading page 115.',
    [
      'Pretend to sleep peacefully and wake up with a big stretch!',
      'Open your imaginary window wide and say "Wow!"',
      'Pick your favourite rainbow dream colour below!',
    ],
    'Sleep! Stretch! Window! Rainbow!',
    'Who ran out to the garden with Anandi?',
    'Milli, her favourite cat!',
    'Good morning, dreamers! Stretch like Anandi waking up, peek out the window, and vote for your favourite rainbow colour!',
    'Right after rain, sunlight makes a huge, bright rainbow across a clear blue sky!',
    'ಶುಭೋದಯ ಮಕ್ಕಳೇ! ಆನಂದಿಯಂತೆ ಎದ್ದು ಕಿಟಕಿಯಿಂದ ಹೊರಗೆ ನೋಡಿ, ನಿಮ್ಮ ನೆಚ್ಚಿನ ಕಾಮನಬಿಲ್ಲು ಬಣ್ಣ ಆರಿಸಿ!',
    'ಮಳೆ ನಿಂತ ನಂತರ ಆಕಾಶದಲ್ಲಿ ಪ್ರಕಾಶಮಾನ ಕಾಮನಬಿಲ್ಲು ಮೂಡುತ್ತದೆ!'
    ,
    {
      pollQuestion: 'Which rainbow colour makes you smile the most?',
      pollOptions: [
        { label: 'Bright Red', emoji: '🔴', replyEn: 'Bright red like a happy rose!' },
        { label: 'Sunny Yellow', emoji: '🟡', replyEn: 'Sunny yellow — Anandi saved this for the Sun!' },
        { label: 'Clear Blue', emoji: '🔵', replyEn: 'Clear blue like the sky after rain!' },
        { label: 'Fresh Green', emoji: '🟢', replyEn: 'Fresh green like garden leaves!' },
      ],
    }
  ),
  2: makeWarmUp(
    'ar-wu-2',
    'rhythm_clap',
    '7-Colour VIBGYOR Clap Beat!',
    'Painting with the 7 Rainbow Colours',
    'Lock in the 7 rainbow colour words with rhythm before reading page 116.',
    [
      'Tap your desk gently on each colour beat!',
      'Wave your hand like a magic paintbrush!',
      'Say the colour name aloud with a bright smile!',
    ],
    'Vi-o-let · In-di-go · Blue · Green',
    'Which single colour did Anandi leave for the Sun?',
    'Yellow!',
    'Hold up your magic paintbrush! Clap softly as we chant: Violet, Indigo, Blue, Green!',
    'Knowing all 7 VIBGYOR colours helps us paint Anandi’s garden just like page 116!',
    'ನಿಮ್ಮ ಕಾಲ್ಪನಿಕ ಕುಂಚ ಹಿಡಿದು ತಾಳದಲ್ಲಿ ಹೇಳಿ: Violet, Indigo, Blue, Green!',
    'ಈ 7 ಬಣ್ಣಗಳಿಂದ ಆನಂದಿ ತನ್ನ ತೋಟವನ್ನು ಸುಂದರವಾಗಿ ಬಣ್ಣಿಸಿದಳು!',
    { beatWords: ['Violet', 'Indigo', 'Blue', 'Green'] }
  ),
  3: makeWarmUp(
    'ar-wu-3',
    'simon_says',
    'Look Up at the Clouds!',
    'Looking at the Sky & Cloud Shapes',
    'Awaken imagination and observation before drawing cloud shapes on page 117.',
    [
      'Make a circle with your fingers like a sky telescope!',
      'Tilt your head up slowly and float like a fluffy cloud!',
      'Freeze in the shape of an animal you see in the clouds!',
    ],
    'Look up! Float! Imagine! Draw!',
    'When does the sky look golden and orange?',
    'At sunrise and sunset!',
    'Put on your cloud glasses and drift gently like a white cloud in the breeze!',
    'Imagining shapes in clouds gets our hands ready to draw our own sky picture on page 117!',
    'ನಿಧಾನವಾಗಿ ಮೋಡದಂತೆ ತೇಲುತ್ತಾ ಆಕಾಶದಲ್ಲಿ ಕಾಣುವ ಆಕಾರವನ್ನು ಊಹಿಸಿ!',
    'ಮೋಡಗಳಲ್ಲಿ ಕಾಣುವ ಆಕಾರಗಳನ್ನು ಇಂದು ಪುಟ 117 ರಲ್ಲಿ ಬಿಡಿಸೋಣ!'
  ),
  4: makeWarmUp(
    'ar-wu-4',
    'quick_poll',
    'Proud to Be Me & Our Flag!',
    'All About Me & Colour the Indian Flag',
    'Build pride and self-expression before writing "About Me" and colouring the flag on page 118.',
    [
      'Point to yourself with a big smile and say your name!',
      'Salute neatly to honour our Indian Tricolour flag!',
      'Pick the flag stripe you know best below!',
    ],
    'My Name! Salute! Saffron! White! Green!',
    'What is in the white middle stripe of our Indian flag?',
    'The blue Ashoka Chakra!',
    'Stand proud! Point to yourself to say your name, then salute our Tricolour flag!',
    'Today we write 5 proud lines about ourselves and colour the Indian flag neatly!',
    'ಹೆಮ್ಮೆಯಿಂದ ನಿಮ್ಮ ಹೆಸರು ಹೇಳಿ ಮತ್ತು ನಮ್ಮ ರಾಷ್ಟ್ರಧ್ವಜಕ್ಕೆ ವಂದನೆ ಸಲ್ಲಿಸಿ!',
    'ಇಂದು ನಮ್ಮ ಬಗ್ಗೆ 5 ಸಾಲು ಬರೆದು ತಿರಂಗಾ ಧ್ವಜಕ್ಕೆ ಬಣ್ಣ ಹಚ್ಚೋಣ!',
    {
      pollQuestion: 'Which part of the Indian flag is at the TOP?',
      pollOptions: [
        { label: 'Saffron', emoji: '🟧', replyEn: 'Yes! Saffron is proudly on top!' },
        { label: 'White & Chakra', emoji: '⬜', replyEn: 'White with the blue Chakra is in the middle!' },
        { label: 'Green', emoji: '🟩', replyEn: 'Green is at the bottom of the flag!' },
        { label: 'All Three!', emoji: '🇮🇳', replyEn: 'Together they make our beautiful Tricolour!' },
      ],
    }
  ),
};

const AR_THEME_PHRASES: Record<number, ThemeEntry> = {
  1: {
    theme: 'Anandi waking up to a huge bright rainbow and her cat Milli',
    themeKn: 'ಆನಂದಿ ಕಂಡ ದೊಡ್ಡ ಕಾಮನಬಿಲ್ಲು ಮತ್ತು ಅವಳ ಬೆಕ್ಕು ಮಿಲ್ಲಿ',
    question: 'Open the magic curtain! What colourful bridge appears in the sky?',
    distractors: ['Counting Farm Animals', 'Going to the Market'],
    keyPoints: ['rain outside', 'clear blue sky', 'Milli the cat', 'paint flowers'],
    exploreMode: 'magic_curtain',
  },
  2: {
    theme: 'painting garden flowers with 7 rainbow colours and saving yellow for the Sun',
    themeKn: '7 ಕಾಮನಬಿಲ್ಲು ಬಣ್ಣಗಳಿಂದ ಹೂವುಗಳಿಗೆ ಬಣ್ಣ ಹಚ್ಚುವುದು',
    question: 'Flip & match all 4 rainbow colour pairs before we paint!',
    distractors: ['Winter in Shimla', 'Fruits for All'],
    keyPoints: ['violet & indigo', 'blue & green', 'orange & red', 'yellow Sun'],
    exploreMode: 'memory_flip',
    memoryPairs: [
      { id: 'vib', label: 'Violet · Flower', emoji: '🟣' },
      { id: 'grn', label: 'Green · Leaves', emoji: '🍃' },
      { id: 'yel', label: 'Yellow · Sun', emoji: '☀️' },
      { id: 'red', label: 'Red · Rose', emoji: '🌹' },
    ],
  },
  3: {
    theme: 'watching the sky at sunrise, sunset, and night and drawing cloud shapes',
    themeKn: 'ಮೋಡಗಳ ಆಕಾರ ನೋಡುವುದು ಮತ್ತು ಆಕಾಶವನ್ನು ಚಿತ್ರಿಸುವುದು',
    question: 'Solve the sky riddle! What floats above us in fluffy shapes?',
    distractors: ['Making a Paper Hat', 'The Crow & Umbrella'],
    keyPoints: ['look outside', 'cloud shapes', 'draw clouds', 'sunrise & sunset'],
    exploreMode: 'quick_riddle',
    riddleLines: [
      'I am white and fluffy and drift slowly across the blue sky!',
      'Sometimes I look like a bunny, a boat, or a friendly elephant!',
    ],
  },
  4: {
    theme: 'writing 5 lines about yourself and colouring our Indian flag',
    themeKn: 'ನಮ್ಮ ಬಗ್ಗೆ ಬರೆಯುವುದು ಮತ್ತು ಭಾರತೀಯ ಧ್ವಜಕ್ಕೆ ಬಣ್ಣ ಹಚ್ಚುವುದು',
    question: 'Unscramble the proud word we colour on page 118!',
    distractors: ['Vegetable Names', 'Counting to Ten'],
    keyPoints: ['My name is', 'favourite colour', 'Saffron · White · Green', 'Cat Mask'],
    exploreMode: 'word_scramble',
    scrambleConfig: {
      word: 'FLAG',
      hintEn: 'Saffron on top, white in middle with blue Chakra, green at bottom!',
      emoji: '🇮🇳',
    },
  },
};

export function getArSessionTheme(sceneNumber: number, title: string, keyWords: string[]): SessionThemeMeta {
  const entry = AR_THEME_PHRASES[sceneNumber];
  const isFirstSession = sceneNumber <= 1;
  const themePhrase = entry?.theme || title.toLowerCase();
  const themePhraseKn = entry?.themeKn || `"${title}" ವಿಷಯ`;
  const exploreMode =
    entry?.exploreMode || UNIVERSAL_MODE_CYCLE[(Math.max(1, sceneNumber) - 1) % UNIVERSAL_MODE_CYCLE.length];
  return {
    isFirstSession,
    themePhrase,
    themePhraseKn,
    bridgeSentence: `Let us learn today about ${themePhrase}!`,
    conceptPrompt:
      entry?.question ||
      (isFirstSession
        ? 'Look at the picture and discover what today’s lesson is about.'
        : 'Play this quick activity to discover today’s main theme.'),
    distractorThemes: entry?.distractors || ['Daily Greetings', 'Number Song'],
    keyPoints: entry?.keyPoints || keyWords.slice(0, 4),
    exploreMode,
    riddleLines: entry?.riddleLines,
    oddWord: entry?.oddWord,
    memoryPairs: entry?.memoryPairs,
    sortConfig: entry?.sortConfig,
    scrambleConfig: entry?.scrambleConfig,
    warmUpMindset: AR_WARMUPS[sceneNumber] || buildUniversalTopicWarmUp(sceneNumber, title, keyWords),
  };
}

export function getUniversalSessionTheme(
  sceneNumber: number,
  title: string,
  keyWords: string[],
  objectives: string[]
): SessionThemeMeta {
  const isFirstSession = sceneNumber <= 1;
  const cleanedTitle = title
    .replace(/^(session|part|scene|page)\s*\d+\s*[:—-]?\s*/i, '')
    .trim();
  const shortObj = objectives.find((o) => o && o.length <= 68 && !/^listen carefully/i.test(o));
  const themePhrase = isFirstSession
    ? cleanedTitle
    : keyWords.length >= 2
      ? `${cleanedTitle.toLowerCase()} — ${keyWords.slice(0, 3).join(', ')}`
      : shortObj
        ? shortObj.replace(/^(understand and enjoy|learn key words:?|speak|answer)\s+/i, '').replace(/\.$/, '').toLowerCase()
        : cleanedTitle.toLowerCase();

  const lowerTitle = cleanedTitle.toLowerCase();
  const cleanSingleWord = keyWords
    .map((w) => w.replace(/[^A-Za-z]/g, '').toUpperCase())
    .find((w) => w.length >= 3 && w.length <= 6);

  const exploreMode: ExploreActivityMode = isFirstSession
    ? 'magic_curtain'
    : /odd|group|letter|sound|vowel/.test(lowerTitle)
      ? 'odd_one_out'
      : /story|riddle|sense|who|animal|family/.test(lowerTitle)
        ? 'quick_riddle'
        : /habit|rule|clean|action|match|greet|routine/.test(lowerTitle)
          ? 'picture_sort'
          : cleanSingleWord && sceneNumber % 3 === 0
            ? 'word_scramble'
            : UNIVERSAL_MODE_CYCLE[(Math.max(1, sceneNumber) - 1) % UNIVERSAL_MODE_CYCLE.length];

  const keyPoints = keyWords.slice(0, 4).length > 0 ? keyWords.slice(0, 4) : [cleanedTitle];

  const memoryEmojis = ['🌟', '🎯', '🎨', '📚'];
  const memoryPairs: ExploreMemoryPair[] = keyPoints.slice(0, 4).map((pt, i) => ({
    id: `uni-p-${i}`,
    label: pt,
    emoji: memoryEmojis[i % memoryEmojis.length],
  }));

  const sortConfig: ExploreSortConfig = {
    promptEn: 'Sort each card — does it belong to today’s topic?',
    leftTitle: 'Today’s Topic',
    leftEmoji: '✅',
    rightTitle: 'Not Today',
    rightEmoji: '❌',
    items: [
      { label: keyPoints[0] || cleanedTitle, emoji: '⭐', bucket: 'left' },
      { label: 'Flying a rocket', emoji: '🚀', bucket: 'right' },
      { label: keyPoints[1] || 'Listening well', emoji: '🎯', bucket: 'left' },
      { label: 'Sleeping in class', emoji: '😴', bucket: 'right' },
    ],
  };

  const scrambleConfig: ExploreScrambleConfig = {
    word: cleanSingleWord || 'SMILE',
    hintEn: cleanSingleWord
      ? `One key word from "${cleanedTitle}"!`
      : 'Do this happily when we greet our friends!',
    emoji: '🧩',
  };

  return {
    isFirstSession,
    themePhrase,
    themePhraseKn: `"${themePhrase}"`,
    bridgeSentence: `Let us learn today about ${themePhrase}!`,
    conceptPrompt: isFirstSession
      ? 'Look at the picture and discover what today’s lesson is about.'
      : 'Play this activity to discover the main theme of this session!',
    distractorThemes: [
      'counting stars in the night sky',
      'building a toy boat on a rainy day',
    ],
    keyPoints,
    exploreMode,
    riddleLines: [
      `Think carefully! Today’s idea includes ${keyPoints.slice(0, 2).join(' and ')}.`,
      `Look at the picture for one big clue about what we will explore next!`,
    ],
    oddWord: 'Flying to the moon',
    memoryPairs,
    sortConfig,
    scrambleConfig,
    warmUpMindset: buildUniversalTopicWarmUp(sceneNumber, cleanedTitle, keyWords),
  };
}

function getExploreModeScripts(
  mode: ExploreActivityMode,
  themePhrase: string,
  themePhraseKn: string,
  isFirstSession: boolean,
  wordsSample: string
): DualStageScripts {
  const targetLabel = isFirstSession ? 'our new lesson' : "today's topic";
  const targetLabelKn = isFirstSession ? 'ನಮ್ಮ ಹೊಸ ಪಾಠ' : 'ಇವತ್ತಿನ ವಿಷಯ';
  const bridge = `Today, we will learn about ${themePhrase}!`;
  const bridgeKn = `ಇಂದು ನಾವು ${themePhraseKn} ಬಗ್ಗೆ ಕಲಿಯೋಣ!`;

  switch (mode) {
    case 'magic_curtain':
      return {
        interactText: `Children, look here! A picture is hiding. Who wants to open tile 1? Watch slowly. Raise your hand when you guess it!`,
        explainText: `We open one box at a time. Ask, "What do you see?" When the full picture opens, say together: "${bridge}"`,
        interactTextKn: `ಮಕ್ಕಳೇ, ಇಲ್ಲಿ ನೋಡಿ! ಒಂದು ಚಿತ್ರ ಅಡಗಿದೆ. ಬಾಕ್ಸ್ 1 ಅನ್ನು ಯಾರು ತೆರೆಯುತ್ತೀರಿ? ನಿಧಾನವಾಗಿ ನೋಡಿ. ಗೊತ್ತಾದರೆ ಕೈ ಎತ್ತಿ!`,
        explainTextKn: `ಒಂದೊಂದೇ ಬಾಕ್ಸ್ ತೆರೆಯಿರಿ. "ನಿಮಗೆ ಏನು ಕಾಣಿಸುತ್ತಿದೆ?" ಎಂದು ಕೇಳಿ. ಪೂರ್ತಿ ಚಿತ್ರ ತೆರೆದ ಮೇಲೆ ಒಟ್ಟಿಗೆ ಹೇಳಿ: "${bridgeKn}"`,
      };
    case 'memory_flip':
      return {
        interactText: `Let us play a card game! Open two cards. Do they match? Yes — clap once! Raise your hand for the next turn.`,
        explainText: `This game helps children see and say new words${wordsSample ? ` like ${wordsSample}` : ''}. When all cards match, say: "${bridge}"`,
        interactTextKn: `ಬನ್ನಿ, ಕಾರ್ಡ್ ಆಟ ಆಡೋಣ! ಎರಡು ಕಾರ್ಡ್ ತೆರೆಯಿರಿ. ಒಂದೇ ರೀತಿ ಇದೆಯಾ? ಹೌದು — ಒಮ್ಮೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ! ಮುಂದಿನ ಸರದಿಗೆ ಕೈ ಎತ್ತಿ.`,
        explainTextKn: `ಈ ಆಟದಿಂದ ಮಕ್ಕಳು ಹೊಸ ಪದಗಳನ್ನು${wordsSample ? ` (${wordsSample})` : ''} ಸುಲಭವಾಗಿ ನೋಡಿ ಹೇಳುತ್ತಾರೆ. ಎಲ್ಲಾ ಜೋಡಿ ಸಿಕ್ಕ ಮೇಲೆ ಹೇಳಿ: "${bridgeKn}"`,
      };
    case 'picture_sort':
      return {
        interactText: `Let us put cards in two baskets! Look at each card. Does it go left or right? Tell me loudly!`,
        explainText: `Sorting helps children understand ${targetLabel} easily. When all cards are done, say with a smile: "${bridge}"`,
        interactTextKn: `ಬನ್ನಿ, ಕಾರ್ಡ್‌ಗಳನ್ನು ಎರಡು ಬುಟ್ಟಿಗಳಲ್ಲಿ ಹಾಕೋಣ! ಪ್ರತಿಯೊಂದು ಕಾರ್ಡ್ ನೋಡಿ. ಎಡಗಡೆನಾ ಅಥವಾ ಬಲಗಡೆನಾ? ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ!`,
        explainTextKn: `ವಿಂಗಡಿಸುವುದರಿಂದ ${targetLabelKn} ಸುಲಭವಾಗಿ ಅರ್ಥವಾಗುತ್ತದೆ. ಎಲ್ಲಾ ಕಾರ್ಡ್ ಮುಗಿದ ಮೇಲೆ ನಗುತ್ತಾ ಹೇಳಿ: "${bridgeKn}"`,
      };
    case 'word_scramble':
      return {
        interactText: `Look at this word puzzle! The letters are mixed up. Look at the picture. Tap the letters in the right order!`,
        explainText: `This fun puzzle brings us to ${targetLabel}. When the word opens, say it twice and say: "${bridge}"`,
        interactTextKn: `ಈ ಪದದ ಆಟವನ್ನು ನೋಡಿ! ಅಕ್ಷರಗಳು ಬೆರೆತುಹೋಗಿವೆ. ಚಿತ್ರ ನೋಡಿ. ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಅಕ್ಷರಗಳನ್ನು ಒತ್ತಿ!`,
        explainTextKn: `ಈ ಮೋಜಿನ ಆಟ ನಮ್ಮನ್ನು ${targetLabelKn}ಕ್ಕೆ ಕರೆತರುತ್ತದೆ. ಪದ ಸಿಕ್ಕ ಮೇಲೆ ಎರಡು ಬಾರಿ ಹೇಳಿ, ನಂತರ ಹೇಳಿ: "${bridgeKn}"`,
      };
    case 'yes_no_spotter':
      return {
        interactText: `Let us play Yes or No! I will read one card. Show thumbs-up for Yes! Shake your head for No!`,
        explainText: `Children check what is right and wrong for ${targetLabel}. After the last card, say happily: "${bridge}"`,
        interactTextKn: `ಹೌದು ಅಥವಾ ಇಲ್ಲ ಆಟ ಆಡೋಣ! ನಾನು ಒಂದು ಕಾರ್ಡ್ ಓದುತ್ತೇನೆ. Yes ಗೆ ಥಂಬ್ಸ್-ಅಪ್ ತೋರಿಸಿ! No ಗೆ ತಲೆ ಅಲ್ಲಾಡಿಸಿ!`,
        explainTextKn: `ಮಕ್ಕಳು ${targetLabelKn}ಕ್ಕೆ ಯಾವುದು ಸರಿ, ಯಾವುದು ತಪ್ಪು ಎಂದು ತಿಳಿಯುತ್ತಾರೆ. ಕೊನೆಯ ಕಾರ್ಡ್ ಆದ ಮೇಲೆ ಖುಷಿಯಿಂದ ಹೇಳಿ: "${bridgeKn}"`,
      };
    case 'quick_riddle':
      return {
        interactText: `Listen! I have a small riddle. Fold your hands. Think after each line. Smile when you know the answer!`,
        explainText: `This short riddle points to ${targetLabel}. When children guess it, say "Very good!" and say: "${bridge}"`,
        interactTextKn: `ಕೇಳಿ! ಒಂದು ಪುಟ್ಟ ಒಗಟು ಇದೆ. ಕೈ ಕಟ್ಟಿಕೊಳ್ಳಿ. ಪ್ರತಿಯೊಂದು ಸಾಲಿನ ನಂತರ ಯೋಚಿಸಿ. ಉತ್ತರ ಗೊತ್ತಾದರೆ ನಕ್ಕು ಕೈ ಎತ್ತಿ!`,
        explainTextKn: `ಈ ಚಿಕ್ಕ ಒಗಟು ${targetLabelKn}ದ ಬಗ್ಗೆ ಹೇಳುತ್ತದೆ. ಮಕ್ಕಳು ಉತ್ತರ ಹೇಳಿದ ಮೇಲೆ "ತುಂಬಾ ಚೆನ್ನಾಗಿ!" ಎಂದು ಹೇಳಿ: "${bridgeKn}"`,
      };
    case 'odd_one_out':
      return {
        interactText: `Look at these four cards! Three cards are friends. One card does not belong. Point to the different card!`,
        explainText: `Finding the different card highlights the main words${wordsSample ? ` (${wordsSample})` : ''}. Then smile and say: "${bridge}"`,
        interactTextKn: `ಈ ನಾಲ್ಕು ಕಾರ್ಡ್‌ಗಳನ್ನು ನೋಡಿ! ಮೂರು ಕಾರ್ಡ್‌ಗಳು ಒಂದೇ ಗುಂಪಿನವು. ಒಂದು ಮಾತ್ರ ಬೇರೆ ಇದೆ. ಆ ಬೇರೆ ಕಾರ್ಡ್ ತೋರಿಸಿ!`,
        explainTextKn: `ಬೇರೆ ಕಾರ್ಡ್ ಹುಡುಕಿದಾಗ ಮುಖ್ಯ ಪದಗಳು${wordsSample ? ` (${wordsSample})` : ''} ಚೆನ್ನಾಗಿ ಕಾಣುತ್ತವೆ. ನಂತರ ನಗುತ್ತಾ ಹೇಳಿ: "${bridgeKn}"`,
      };
    case 'mystery_clues':
    default:
      return {
        interactText: `Eyes on the picture, children! Let us open each clue card one by one. Think first. Then raise your hand!`,
        explainText: isFirstSession
          ? `These clues help children guess the new lesson name. When they guess it, say warmly: "${bridge}"`
          : `Today we look only at this part${wordsSample ? ` (${wordsSample})` : ''}. When children guess it, say: "${bridge}"`,
        interactTextKn: `ಚಿತ್ರವನ್ನು ನೋಡಿ ಮಕ್ಕಳೇ! ಒಂದೊಂದೇ ಸುಳಿವು ಕಾರ್ಡ್ ತೆರೆಯೋಣ. ಮೊದಲು ಯೋಚಿಸಿ. ನಂತರ ಕೈ ಎತ್ತಿ!`,
        explainTextKn: isFirstSession
          ? `ಈ ಸುಳಿವುಗಳು ಹೊಸ ಪಾಠದ ಹೆಸರನ್ನು ಊಹಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ. ಮಕ್ಕಳು ಹೇಳಿದ ಮೇಲೆ ಪ್ರೀತಿಯಿಂದ ಹೇಳಿ: "${bridgeKn}"`
          : `ಇಂದು ನಾವು ಈ ಭಾಗವನ್ನು${wordsSample ? ` (${wordsSample})` : ''} ಮಾತ್ರ ನೋಡುತ್ತೇವೆ. ಮಕ್ಕಳು ಊಹಿಸಿದ ಮೇಲೆ ಹೇಳಿ: "${bridgeKn}"`,
      };
  }
}

export function buildDualStageScripts(
  stageId: FiveEStageId,
  params: {
    sessionTitle: string;
    themePhrase: string;
    themePhraseKn?: string;
    isFirstSession: boolean;
    warmUpPrompt?: string;
    warmUpActionCue?: string;
    warmUpMindset?: WarmUpMindsetPlan;
    exploreMode?: ExploreActivityMode;
    contentMode: 'poem' | 'story' | 'lesson';
    keyWords: string[];
  }
): DualStageScripts {
  const wordsSample = params.keyWords.slice(0, 3).join(', ');
  const themeKn = params.themePhraseKn || `"${params.themePhrase}"`;

  switch (stageId) {
    case 'engage': {
      const m = params.warmUpMindset;
      if (m) {
        return {
          interactText: m.interactScriptEn,
          explainText: `${m.explainScriptEn} ${
            params.isFirstSession
              ? `Now we are ready for our new lesson!`
              : `When everyone is ready, let us play the next game!`
          }`,
          interactTextKn: m.interactScriptKn,
          explainTextKn: `${m.explainScriptKn} ${
            params.isFirstSession
              ? `ಈಗ ನಾವು ಹೊಸ ಪಾಠಕ್ಕೆ ಸಿದ್ಧರಾಗಿದ್ದೇವೆ!`
              : `ಎಲ್ಲರೂ ಸಿದ್ಧರಾದ ಮೇಲೆ ಮುಂದಿನ ಆಟ ಆಡೋಣ!`
          }`,
        };
      }
      return {
        interactText: `Good morning, children! Sit nicely. Take one deep breath. Look at me and give a big smile! Clap once if you are ready.`,
        explainText: `First, we wake up and get happy. Next, we will play a small guessing game!`,
        interactTextKn: `ಶುಭೋದಯ ಮಕ್ಕಳೇ! ಚೆನ್ನಾಗಿ ಕುಳಿತುಕೊಳ್ಳಿ. ಒಂದು ದೀರ್ಘ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ. ನನ್ನ ಕಡೆ ನೋಡಿ ದೊಡ್ಡ ನಗು ಬೀರಿ! ಸಿದ್ಧವಿದ್ದರೆ ಒಮ್ಮೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ.`,
        explainTextKn: `ಮೊದಲು ನಾವು ಚುರುಕಾಗಿ ಖುಷಿಯಾಗೋಣ. ನಂತರ ಒಂದು ಚಿಕ್ಕ ಊಹಿಸುವ ಆಟ ಆಡೋಣ!`,
      };
    }
    case 'explore':
      return getExploreModeScripts(
        params.exploreMode || 'mystery_clues',
        params.themePhrase,
        themeKn,
        params.isFirstSession,
        wordsSample
      );
    case 'explain':
      return {
        interactText: `Children, look at the picture on the right. First, just listen to me. Watch my hands. Now say the line with me!`,
        explainText:
          params.contentMode === 'poem'
            ? `Today we learn the poem on ${params.themePhrase}. Sing one line at a time. Show the picture and do the action together.`
            : params.contentMode === 'story'
              ? `Today is story time on ${params.themePhrase}! Read one line slowly. Point to the picture and tell what happens in simple words.`
              : `Today we learn about ${params.themePhrase}. Read one line, look at the picture, and say the words${wordsSample ? ` like ${wordsSample}` : ''} together!`,
        interactTextKn: `ಮಕ್ಕಳೇ, ಬಲಭಾಗದ ಚಿತ್ರವನ್ನು ನೋಡಿ. ಮೊದಲು ನನ್ನ ಮಾತನ್ನು ಕೇಳಿ. ನನ್ನ ಕೈ ಅಭಿನಯ ನೋಡಿ. ಈಗ ನನ್ನ ಜೊತೆ ಈ ಸಾಲನ್ನು ಹೇಳಿ!`,
        explainTextKn:
          params.contentMode === 'poem'
            ? `ಇಂದು ನಾವು ${themeKn} ಪದ್ಯ ಕಲಿಯುತ್ತಿದ್ದೇವೆ. ಒಂದೊಂದೇ ಸಾಲು ಹಾಡಿ. ಚಿತ್ರ ತೋರಿಸಿ ಒಟ್ಟಿಗೆ ಅಭಿನಯ ಮಾಡಿ.`
            : params.contentMode === 'story'
              ? `ಇಂದು ${themeKn} ಕಥೆಯ ಸಮಯ! ಒಂದೊಂದೇ ಸಾಲು ನಿಧಾನವಾಗಿ ಓದಿ. ಚಿತ್ರ ತೋರಿಸುತ್ತಾ ಸರಳ ಮಾತುಗಳಲ್ಲಿ ಏನಾಗುತ್ತಿದೆ ಎಂದು ಹೇಳಿ.`
              : `ಇಂದು ನಾವು ${themeKn} ಬಗ್ಗೆ ಕಲಿಯುತ್ತಿದ್ದೇವೆ. ಒಂದು ಸಾಲು ಓದಿ, ಚಿತ್ರ ನೋಡಿ, ಪದಗಳನ್ನು${wordsSample ? ` (${wordsSample})` : ''} ಒಟ್ಟಿಗೆ ಹೇಳಿ!`,
      };
    case 'elaborate':
      return {
        interactText: `Good job, children! Now turn to your friend. One child speaks. One child listens. Then swap turns!`,
        explainText: `Now practice ${params.themePhrase} by doing! Use the words and actions we just learned. Speak slowly and clearly.`,
        interactTextKn: `ಶಹಭಾಸ್ ಮಕ್ಕಳೇ! ಈಗ ನಿಮ್ಮ ಪಕ್ಕದ ಸ್ನೇಹಿತನ ಕಡೆ ತಿರುಗಿ. ಒಬ್ಬರು ಮಾತನಾಡಿ. ಇನ್ನೊಬ್ಬರು ಕೇಳಿ. ನಂತರ ಸರದಿ ಬದಲಾಯಿಸಿ!`,
        explainTextKn: `ಈಗ ${themeKn} ವಿಷಯವನ್ನು ಮಾಡಿ ಅಭ್ಯಾಸ ಮಾಡಿ! ಈಗ ಕಲಿತ ಪದಗಳು ಮತ್ತು ಅಭಿನಯವನ್ನು ಬಳಸಿ. ನಿಧಾನವಾಗಿ, ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ.`,
      };
    case 'evaluate':
      return {
        interactText: `Very good today, children! Sit nicely. Listen to the question. Think for a moment. Raise your hand quietly!`,
        explainText: `Let us ask a few easy questions about ${params.themePhrase}. If a child makes a mistake, smile and help them say it right!`,
        interactTextKn: `ಇಂದು ತುಂಬಾ ಚೆನ್ನಾಗಿ ಮಾಡಿದಿರಿ ಮಕ್ಕಳೇ! ಚೆನ್ನಾಗಿ ಕುಳಿತುಕೊಳ್ಳಿ. ಪ್ರಶ್ನೆ ಕೇಳಿ. ಸ್ವಲ್ಪ ಯೋಚಿಸಿ. ಶಾಂತವಾಗಿ ಕೈ ಎತ್ತಿ!`,
        explainTextKn: `${themeKn} ಬಗ್ಗೆ ಕೆಲವು ಸುಲಭ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳೋಣ. ಮಕ್ಕಳು ತಪ್ಪು ಹೇಳಿದರೆ ನಕ್ಕು ಸರಿ ಹೇಳಲು ಸಹಾಯ ಮಾಡಿ!`,
      };
  }
}
