import { TWO_LITTLE_HANDS_11_SCENES } from './twoLittleHandsClassroomData';

export type FiveEStageId = 'engage' | 'explore' | 'explain' | 'elaborate' | 'evaluate';

export interface FiveEStageMeta {
  id: FiveEStageId;
  stepNumber: number;
  label: string;
  shortLabel: string;
  kannadaLabel: string;
  hindiLabel: string;
  minutes: number;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  purposeEn: string;
}

/**
 * Exact 40-Minute 5E Session Plan Allocation:
 * Engage (5m) + Explore (8m) + Explain (12m) + Elaborate/Expand (10m) + Evaluation (5m) = 40m
 */
export const FIVE_E_STAGES: FiveEStageMeta[] = [
  {
    id: 'engage',
    stepNumber: 1,
    label: 'Engage',
    shortLabel: 'E1 · Engage',
    kannadaLabel: 'ತೊಡಗಿಸುವಿಕೆ',
    hindiLabel: 'जुड़ाव',
    minutes: 5,
    accentBg: '#FFFBEB',
    accentText: '#92400E',
    accentBorder: '#FDE68A',
    purposeEn: 'Warm-up hook, prior knowledge & readiness',
  },
  {
    id: 'explore',
    stepNumber: 2,
    label: 'Explore',
    shortLabel: 'E2 · Explore',
    kannadaLabel: 'ಅನ್ವೇಷಣೆ',
    hindiLabel: 'खोज',
    minutes: 8,
    accentBg: '#EFF6FF',
    accentText: '#1D4ED8',
    accentBorder: '#BFDBFE',
    purposeEn: 'Big Book picture observation & guided discovery',
  },
  {
    id: 'explain',
    stepNumber: 3,
    label: 'Explain',
    shortLabel: 'E3 · Explain',
    kannadaLabel: 'ವಿವರಣೆ',
    hindiLabel: 'व्याख्या',
    minutes: 12,
    accentBg: '#FAF5FF',
    accentText: '#6B21A8',
    accentBorder: '#E9D5FF',
    purposeEn: 'Sing poem / Read aloud, tap-for-meaning & English scripts',
  },
  {
    id: 'elaborate',
    stepNumber: 4,
    label: 'Elaborate / Expand',
    shortLabel: 'E4 · Elaborate',
    kannadaLabel: 'ವಿಸ್ತರಣೆ',
    hindiLabel: 'विस्तार',
    minutes: 10,
    accentBg: '#ECFDF5',
    accentText: '#065F46',
    accentBorder: '#A7F3D0',
    purposeEn: 'Interactive classroom activities, pair talk & practice',
  },
  {
    id: 'evaluate',
    stepNumber: 5,
    label: 'Evaluation',
    shortLabel: 'E5 · Evaluation',
    kannadaLabel: 'ಮೌಲ್ಯಮಾಪನ',
    hindiLabel: 'मूल्यांकन',
    minutes: 5,
    accentBg: '#FFF1F2',
    accentText: '#9F1239',
    accentBorder: '#FECDD3',
    purposeEn: 'Quick checks, reflection & 40-min session wrap-up',
  },
];

export const TOTAL_PERIOD_MINUTES = FIVE_E_STAGES.reduce((sum, s) => sum + s.minutes, 0);

export interface AiTeacherStep {
  id: string;
  eStage: FiveEStageId;
  title: string;
  slideIdx: number;
  voiceTextEn: string;
  explanationKn: string;
  explanationHi: string;
  actionInstruction: string;
  isPoem?: boolean;
  isDemonstration?: boolean;
  hasQuestionPause?: boolean;
  questionEn?: string;
  hintEn?: string;
  expectedAnswerEn?: string;
  praiseEn?: string;
}

export interface SceneFiveEPlan {
  sceneId: string;
  titleHi: string;
  contentMode: 'poem' | 'lesson';
  contentModeLabel: string;
  periodTitle: string;
  poemOrReadingLines: string[];
  engageFocusKn: string;
  engageFocusHi: string;
  exploreFocusKn: string;
  exploreFocusHi: string;
  explainFocusKn: string;
  explainFocusHi: string;
  elaborateFocusKn: string;
  elaborateFocusHi: string;
  evaluateFocusKn: string;
  evaluateFocusHi: string;
  demoStepsKn: string[];
  demoStepsHi: string[];
  aiTeachingSteps: AiTeacherStep[];
}

export const TWO_LITTLE_HANDS_5E_PLANS: Record<string, SceneFiveEPlan> = {
  'tlh-s1': {
    sceneId: 'tlh-s1',
    titleHi: 'दो छोटे हाथ (कविता)',
    contentMode: 'poem',
    contentModeLabel: 'Poem & Rhyme (Sing Along)',
    periodTitle: 'Session 1 · 40 Min Plan',
    poemOrReadingLines: [
      'Two little hands go clap, clap, clap.',
      'Two little legs go tap, tap, tap.',
      'Two little eyes are open wide.',
      'One little head goes side to side.',
      'Two little eyes to look around.',
      'Two little ears to hear any sound.',
      'One little nose to smell and breathe.',
      'One little mouth that likes to eat.',
      'Hands to clap, legs to walk',
      'Nose to smell, mouth to talk',
      'Head to move, eyes to see',
      'I have a little body that belongs to me.',
    ],
    engageFocusKn: 'ಮಕ್ಕಳ ಗಮನ ಸೆಳೆಯಿರಿ: ಎರಡು ಕೈ ತೋರಿಸಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಹಾಡಿಗೆ ತಯಾರಿಸಿ (5 ನಿಮಿಷ).',
    engageFocusHi: 'बच्चों का ध्यान आकर्षित करें: दोनों हाथ दिखाकर ताली बजाएँ और कविता के लिए तैयार करें (5 मिनट)।',
    exploreFocusKn: 'Big Book ಚಿತ್ರಗಳನ್ನು ತೋರಿಸಿ ಕೈ, ಕಾಲು, ಕಣ್ಣು, ತಲೆ, ಕಿವಿ, ಮೂಗು, ಬಾಯಿ ಗುರುತಿಸಲು ಬಿಡಿ (8 ನಿಮಿಷ).',
    exploreFocusHi: 'बिग बुक के चित्र दिखाएँ और हाथ, पैर, आँखें, सिर, कान, नाक, मुँह पहचानने दें (8 मिनट)।',
    explainFocusKn: 'ಪದ್ಯವನ್ನು ತಾಳದೊಂದಿಗೆ ಹಾಡಿ (Sing Along) ಮತ್ತು ಹೊಸ ಪದಗಳ ಮೇಲೆ ಟ್ಯಾಪ್ ಮಾಡಿ ಅರ್ಥ ತಿಳಿಸಿ (12 ನಿಮಿಷ).',
    explainFocusHi: 'कविता को लय के साथ गाएँ और नए शब्दों पर टैप करके अर्थ समझाएँ (12 मिनट)।',
    elaborateFocusKn: 'ಅಭಿನಯದೊಂದಿಗೆ ಮಕ್ಕಳಿಗೆ ಮತ್ತೆ ಹಾಡಲು ಮತ್ತು ಜೋಡಿಯಾಗಿ ತೋರಿಸಲು ಅವಕಾಶ ನೀಡಿ (10 ನಿಮಿಷ).',
    elaborateFocusHi: 'अभिनय के साथ बच्चों को दोबारा गाने और जोड़ी में दिखाने का अवसर दें (10 मिनट)।',
    evaluateFocusKn: 'ತ್ವರಿತ ಮೌಖಿಕ ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಅಭಿನಯ ಪರೀಕ್ಷೆಯೊಂದಿಗೆ ಅವಧಿ ಮುಗಿಸಿ (5 ನಿಮಿಷ).',
    evaluateFocusHi: 'त्वरित मौखिक प्रश्नों और अभिनय जाँच के साथ कक्षा समाप्त करें (5 मिनट)।',
    demoStepsKn: [
      'ಎರಡೂ ಕೈಗಳನ್ನು ಮೇಲೆತ್ತಿ 3 ಬಾರಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ.',
      'ಕಾಲುಗಳನ್ನು ನೆಲದ ಮೇಲೆ ನಿಧಾನವಾಗಿ ತಟ್ಟಿ (tap, tap, tap).',
      'ಕಣ್ಣುಗಳನ್ನು ಅಗಲವಾಗಿ ತೆರೆದು ತಲೆಯನ್ನು ಈ ಕಡೆ ಆ ಕಡೆ ಅಲುಗಾಡಿಸಿ.',
    ],
    demoStepsHi: [
      'दोनों हाथ ऊपर उठाकर तीन बार ताली बजाएँ।',
      'पैरों को ज़मीन पर धीरे-धीरे थपथपाएँ (tap, tap, tap)।',
      'आँखें बड़ी खोलें और सिर को इधर-उधर हिलाएँ।',
    ],
    aiTeachingSteps: [
      {
        id: 's1-ai-1',
        eStage: 'engage',
        title: 'Welcome & Show Two Hands',
        slideIdx: 0,
        voiceTextEn: 'Good morning, children! Today we will sing a joyful poem called Two Little Hands. Everybody, hold up your two little hands and clap three times: clap, clap, clap!',
        explanationKn: 'ಮಕ್ಕಳಿಗೆ ಶುಭೋದಯ ಹೇಳಿ ಎರಡು ಕೈಗಳನ್ನು ಎತ್ತಿ ಚಪ್ಪಾಳೆ ತಟ್ಟುವಂತೆ ತಿಳಿಸಿ.',
        explanationHi: 'बच्चों को सुप्रभात कहें और दोनों हाथ उठाकर ताली बजाने को कहें।',
        actionInstruction: 'Raise both hands and clap 3 times.',
        isDemonstration: true,
      },
      {
        id: 's1-ai-2',
        eStage: 'explore',
        title: 'Count Hands Question',
        slideIdx: 2,
        voiceTextEn: 'Look at the picture. How many hands do you have?',
        explanationKn: 'ಚಿತ್ರ ತೋರಿಸಿ ಮಕ್ಕಳಿಗೆ ಎಷ್ಟು ಕೈಗಳಿವೆ ಎಂದು ಕೇಳಿ. ಉತ್ತರಕ್ಕೆ ಸ್ವಲ್ಪ ಕಾಯಿರಿ.',
        explanationHi: 'चित्र दिखाकर पूछें कि आपके कितने हाथ हैं। उत्तर के लिए थोड़ा रुकें।',
        actionInstruction: 'Point to your hands and wait for children.',
        hasQuestionPause: true,
        questionEn: 'Children, how many hands do you have?',
        hintEn: 'Count with me: one, two!',
        expectedAnswerEn: 'Two hands!',
        praiseEn: 'Very good! We have two hands. Say it with me: Two little hands!',
      },
      {
        id: 's1-ai-3',
        eStage: 'explain',
        title: 'Sing the Opening Stanza',
        slideIdx: 0,
        voiceTextEn: 'Two little hands go clap, clap, clap. Two little legs go tap, tap, tap. Two little eyes are open wide. One little head goes side to side.',
        explanationKn: 'ಮೊದಲ ನಾಲ್ಕು ಸಾಲುಗಳನ್ನು ತಾಳದೊಂದಿಗೆ ಹಾಡಿ, ಮಕ್ಕಳಿಂದ ಪುನರಾವರ್ತಿಸಿ.',
        explanationHi: 'पहली चार पंक्तियाँ लय के साथ गाएँ और बच्चों से दोहराने को कहें।',
        actionInstruction: 'Clap, tap feet, open eyes wide, tilt head.',
        isPoem: true,
        isDemonstration: true,
      },
      {
        id: 's1-ai-4',
        eStage: 'explain',
        title: 'Eyes, Ears, Nose & Mouth',
        slideIdx: 1,
        voiceTextEn: 'Two little eyes to look around. Two little ears to hear any sound. One little nose to smell and breathe. One little mouth that likes to eat.',
        explanationKn: 'ಕಣ್ಣು, ಕಿವಿ, ಮೂಗು ಮತ್ತು ಬಾಯಿ ಮುಟ್ಟುತ್ತಾ ಅರ್ಥ ವಿವರಿಸಿ.',
        explanationHi: 'आँखें, कान, नाक और मुँह को छूकर अर्थ समझाएँ।',
        actionInstruction: 'Look around, cup ears, breathe in softly through the nose, pretend to eat.',
        isPoem: true,
        isDemonstration: true,
      },
      {
        id: 's1-ai-4b',
        eStage: 'explain',
        title: 'Sing the Final Stanza',
        slideIdx: 1,
        voiceTextEn: 'Hands to clap, legs to walk. Nose to smell, mouth to talk. Head to move, eyes to see. I have a little body that belongs to me.',
        explanationKn: 'ಕೊನೆಯ ನಾಲ್ಕು ಸಾಲುಗಳನ್ನು ಹಾಡಿ, "belongs to me" ಎನ್ನುವಾಗ ಮಕ್ಕಳಿಗೆ ತಮ್ಮನ್ನು ತಾವೇ ತೋರಿಸಿಕೊಳ್ಳಲು ಹೇಳಿ.',
        explanationHi: 'अंतिम चार पंक्तियाँ गाएँ और "belongs to me" पर बच्चों को खुद की ओर इशारा करने को कहें।',
        actionInstruction: 'Touch hands, legs, nose, mouth, head, eyes, and hug yourself gently!',
        isPoem: true,
        isDemonstration: true,
      },
      {
        id: 's1-ai-5',
        eStage: 'elaborate',
        title: 'Action Check Question',
        slideIdx: 3,
        voiceTextEn: 'Now let us check! What do our legs do in the poem?',
        explanationKn: 'ಪದ್ಯದಲ್ಲಿ ಕಾಲುಗಳು ಏನು ಮಾಡುತ್ತವೆ ಎಂದು ಕೇಳಿ.',
        explanationHi: 'पूछें कि कविता में हमारे पैर क्या करते हैं?',
        actionInstruction: 'Tap your feet lightly as a clue.',
        hasQuestionPause: true,
        questionEn: 'What do two little legs do?',
        hintEn: 'Listen: tap, tap, ...?',
        expectedAnswerEn: 'Two little legs go tap, tap, tap!',
        praiseEn: 'Excellent! Everyone tap your feet three times!',
      },
      {
        id: 's1-ai-6',
        eStage: 'evaluate',
        title: 'Final Recap & Cheer',
        slideIdx: 1,
        voiceTextEn: 'Wonderful singing, children! Today we learned hands, legs, eyes, head, ears, nose, and mouth. Give yourself a big clap!',
        explanationKn: 'ಇಂದು ಕಲಿತ ಎಲ್ಲಾ 7 ದೇಹದ ಭಾಗಗಳನ್ನು ನೆನಪಿಸಿ ಮೆಚ್ಚುಗೆ ನೀಡಿ.',
        explanationHi: 'आज सीखे सभी 7 शरीर के अंगों को दोहराएँ और शाबाशी दें।',
        actionInstruction: 'Big class applause!',
      },
    ],
  },
  'tlh-s2': {
    sceneId: 'tlh-s2',
    titleHi: 'शरीर के अंग',
    contentMode: 'lesson',
    contentModeLabel: 'Reading Lesson (Read Aloud)',
    periodTitle: 'Session 2 · 40 Min Plan',
    poemOrReadingLines: [
      'Head, shoulders, knees and toes',
      'Head, shoulders, knees and toes',
      'And eyes and ears',
      'And mouth and nose',
      'Head, shoulders, knees and toes',
    ],
    engageFocusKn: 'Simon Says ಆಟದ ಮೂಲಕ ಮಕ್ಕಳನ್ನು ಚಟುವಟಿಕೆಗೆ ತೊಡಗಿಸಿ (5 ನಿಮಿಷ).',
    engageFocusHi: 'Simon Says खेल के ज़रिए बच्चों को सक्रिय करें (5 मिनट)।',
    exploreFocusKn: 'ದೇಹದ ಭಾಗಗಳ ಚಿತ್ರ ತೋರಿಸಿ ಮಕ್ಕಳೇ ಭಾಗಗಳನ್ನು ಹುಡುಕುವಂತೆ ಮಾಡಿ (8 ನಿಮಿಷ).',
    exploreFocusHi: 'शरीर के अंगों का चित्र दिखाकर बच्चों को अंग ढूँढने दें (8 मिनट)।',
    explainFocusKn: 'Read Aloud ಬಳಸಿ ಪ್ರತಿ ಭಾಗದ ಹೆಸರನ್ನು ಓದಿ ಮತ್ತು ಟ್ಯಾಪ್ ಮಾಡಿ ಅರ್ಥ ತಿಳಿಸಿ (12 ನಿಮಿಷ).',
    explainFocusHi: 'Read Aloud से हर अंग का नाम पढ़ें और शब्द छूकर अर्थ समझाएँ (12 मिनट)।',
    elaborateFocusKn: 'Body Explorer ಚಟುವಟಿಕೆಯಲ್ಲಿ ಜೋಡಿ-ಜೋಡಿಯಾಗಿ ಅಭ್ಯಾಸ ಮಾಡಿಸಿ (10 ನಿಮಿಷ).',
    elaborateFocusHi: 'Body Explorer गतिविधि में जोड़ी बनाकर अभ्यास कराएँ (10 मिनट)।',
    evaluateFocusKn: 'ದೇಹದ ಭಾಗ ಗುರುತಿಸುವ ತ್ವರಿತ ಪ್ರಶ್ನೆಗಳ ಮೂಲಕ ಕಲಿಕೆ ಖಚಿತಪಡಿಸಿ (5 ನಿಮಿಷ).',
    evaluateFocusHi: 'अंग पहचानने वाले त्वरित प्रश्नों से मूल्यांकन करें (5 मिनट)।',
    demoStepsKn: ['ತಲೆ, ಭುಜ, ಮೊಣಕಾಲು ಮತ್ತು ಕಾಲ್ಬೆರಳುಗಳನ್ನು ಕ್ರಮವಾಗಿ ಮುಟ್ಟಿ ತೋರಿಸಿ.'],
    demoStepsHi: ['सिर, कंधे, घुटने और पैर की उँगलियाँ क्रम से छूकर दिखाएँ।'],
    aiTeachingSteps: [
      {
        id: 's2-ai-1',
        eStage: 'engage',
        title: 'Simon Says Warm-Up',
        slideIdx: 0,
        voiceTextEn: 'Hello children! Stand up and play with me. Touch your head! Now touch your shoulders!',
        explanationKn: 'ಮಕ್ಕಳನ್ನು ನಿಲ್ಲಿಸಿ ತಲೆ ಮತ್ತು ಭುಜ ಮುಟ್ಟಲು ಹೇಳಿ.',
        explanationHi: 'बच्चों को खड़ा करके सिर और कंधे छूने को कहें।',
        actionInstruction: 'Touch head, then shoulders.',
        isDemonstration: true,
      },
      {
        id: 's2-ai-2',
        eStage: 'explore',
        title: 'Find the Top Body Part',
        slideIdx: 1,
        voiceTextEn: 'Look closely at the body parts picture. Which body part is at the very top?',
        explanationKn: 'ಚಿತ್ರ ತೋರಿಸಿ ಮೇಲ್ಭಾಗದಲ್ಲಿ ಯಾವ ಅಂಗ ಇದೆ ಎಂದು ಕೇಳಿ.',
        explanationHi: 'चित्र दिखाकर पूछें कि सबसे ऊपर कौन सा अंग है?',
        actionInstruction: 'Point gently above your head.',
        hasQuestionPause: true,
        questionEn: 'Which body part is at the top of our body?',
        hintEn: 'It rhymes with bed!',
        expectedAnswerEn: 'Head!',
        praiseEn: 'Awesome! That is our head. Say: Head!',
      },
      {
        id: 's2-ai-3',
        eStage: 'explain',
        title: 'Read Body Part Names',
        slideIdx: 1,
        voiceTextEn: 'Repeat after me carefully. Head. Shoulders. Knees. Toes. Eyes. Ears. Mouth. Nose.',
        explanationKn: 'ಎಲ್ಲಾ 8 ಭಾಗಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಓದಿ ಮಕ್ಕಳಿಂದ ಹೇಳಿಸಿ.',
        explanationHi: 'सभी 8 अंगों के नाम स्पष्ट पढ़ें और बच्चों से दोहराएँ।',
        actionInstruction: 'Touch each part as it is spoken.',
        isDemonstration: true,
      },
      {
        id: 's2-ai-4',
        eStage: 'evaluate',
        title: 'Wrap-Up Check',
        slideIdx: 0,
        voiceTextEn: 'Great work! Now touch your knees and smile. You know your body parts very well!',
        explanationKn: 'ಮೊಣಕಾಲು ಮುಟ್ಟಿ ನಗಲು ಹೇಳಿ ಪಾಠ ಮುಗಿಸಿ.',
        explanationHi: 'घुटने छूकर मुस्कुराने को कहें और पाठ समाप्त करें।',
        actionInstruction: 'Touch knees and clap.',
      },
    ],
  },
  'tlh-s3': {
    sceneId: 'tlh-s3',
    titleHi: 'आइए बोलें',
    contentMode: 'lesson',
    contentModeLabel: 'Speaking Lesson (Read Aloud)',
    periodTitle: 'Session 3 · 40 Min Plan',
    poemOrReadingLines: [
      'I clap with my hands. I tap with my feet.',
      'I see with my eyes. I hear with my ears.',
      'What is this? This is my nose.',
      'What are these? These are my shoulders.',
    ],
    engageFocusKn: 'Echo Game ಮೂಲಕ ವಾಕ್ಯ ಹೇಳುವ ಉತ್ಸಾಹ ಮೂಡಿಸಿ (5 ನಿಮಿಷ).',
    engageFocusHi: 'Echo Game के द्वारा वाक्य बोलने का उत्साह जगाएँ (5 मिनट)।',
    exploreFocusKn: 'ಚಿತ್ರ ತೋರಿಸಿ ಮಕ್ಕಳು ಏನು ಮಾಡುತ್ತಿದ್ದಾರೆಂದು ಕೇಳಿ (8 ನಿಮಿಷ).',
    exploreFocusHi: 'चित्र दिखाकर पूछें कि बच्चे क्या कर रहे हैं (8 मिनट)।',
    explainFocusKn: 'This is (ಒಂದು) ಮತ್ತು These are (ಹೆಚ್ಚು) ವ್ಯತ್ಯಾಸ ಓದಿ ವಿವರಿಸಿ (12 ನಿಮಿಷ).',
    explainFocusHi: 'This is (एक) और These are (अनेक) का अंतर पढ़कर समझाएँ (12 मिनट)।',
    elaborateFocusKn: 'ಜೋಡಿ ಸಂಭಾಷಣೆ ಮತ್ತು Listen & Repeat ಅಭ್ಯಾಸ ಮಾಡಿಸಿ (10 ನಿಮಿಷ).',
    elaborateFocusHi: 'जोड़ी संवाद और सुनकर दोहराने का अभ्यास कराएँ (10 मिनट)।',
    evaluateFocusKn: 'This is / These are ಬಳಸಿ ಉತ್ತರಿಸುವ ತ್ವರಿತ ಮೌಲ್ಯಮಾಪನ ನಡೆಸಿ (5 ನಿಮಿಷ).',
    evaluateFocusHi: 'This is / These are से उत्तर देने का मूल्यांकन करें (5 मिनट)।',
    demoStepsKn: ['ಒಂದು ಮೂಗು ತೋರಿಸಿ "This is my nose." ಎಂದೂ, ಎರಡು ಭುಜ ತೋರಿಸಿ "These are my shoulders." ಎಂದೂ ತೋರಿಸಿ.'],
    demoStepsHi: ['एक नाक दिखाकर "This is my nose." और दो कंधे दिखाकर "These are my shoulders." बोलें।'],
    aiTeachingSteps: [
      {
        id: 's3-ai-1',
        eStage: 'engage',
        title: 'Echo Game Start',
        slideIdx: 0,
        voiceTextEn: 'Ready for an echo game? I say: I clap with my hands! Now you say it!',
        explanationKn: 'ನಾನು ಹೇಳಿದಂತೆ ಮಕ್ಕಳೂ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಹೇಳುವಂತೆ ತಿಳಿಸಿ.',
        explanationHi: 'जैसा आप बोलें, बच्चों को ताली बजाकर दोहराने को कहें।',
        actionInstruction: 'Clap and echo the line.',
      },
      {
        id: 's3-ai-2',
        eStage: 'explain',
        title: 'This is vs These are',
        slideIdx: 1,
        voiceTextEn: 'For one thing, we say: This is my nose. For two things, we say: These are my shoulders.',
        explanationKn: 'ಒಂದು ವಸ್ತುವಿಗೆ This is, ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚಿಗೆ These are ಬಳಸುವುದನ್ನು ತಿಳಿಸಿ.',
        explanationHi: 'एक के लिए This is और एक से अधिक के लिए These are का प्रयोग समझाएँ।',
        actionInstruction: 'Hold up 1 finger for nose, 2 fingers for shoulders.',
        isDemonstration: true,
      },
      {
        id: 's3-ai-3',
        eStage: 'elaborate',
        title: 'Speaking Question',
        slideIdx: 1,
        voiceTextEn: 'Look at your two ears. Do we say This is or These are?',
        explanationKn: 'ಎರಡು ಕಿವಿಗಳಿಗೆ ಯಾವ ವಾಕ್ಯ ಸರಿ ಎಂದು ಕೇಳಿ.',
        explanationHi: 'दोनों कानों के लिए कौन सा वाक्य सही है, पूछें।',
        actionInstruction: 'Point to both ears.',
        hasQuestionPause: true,
        questionEn: 'For two ears, do we say "This is" or "These are"?',
        hintEn: 'Remember: two means more than one!',
        expectedAnswerEn: 'These are my ears!',
        praiseEn: 'Super! Say together: These are my ears!',
      },
    ],
  },
  'tlh-s4': {
    sceneId: 'tlh-s4',
    titleHi: 'शरीर के अंग मिलाइए',
    contentMode: 'lesson',
    contentModeLabel: 'Picture Matching Lesson',
    periodTitle: 'Session 4 · 40 Min Plan',
    poemOrReadingLines: [
      'Head, Nose, Eye, Ear, Cheek, Hand,',
      'Tongue, Arm, Mouth, Foot, Leg.',
      'Point to the part and say the word.',
    ],
    engageFocusKn: 'Point Fast ಆಟದಿಂದ ಮಕ್ಕಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ (5 ನಿಮಿಷ).',
    engageFocusHi: 'Point Fast खेल से बच्चों को तैयार करें (5 मिनट)।',
    exploreFocusKn: '11 ಪದಗಳ ಚಿತ್ರವನ್ನು ಟ್ಯಾಪ್ ಮಾಡಿ-ನೋಡಿ ಅನ್ವೇಷಿಸಿ (8 ನಿಮಿಷ).',
    exploreFocusHi: '11 शब्दों वाले चित्र को छूकर खोजें (8 मिनट)।',
    explainFocusKn: 'ಪ್ರತಿ ದೇಹದ ಭಾಗದ ಹೆಸರು ಮತ್ತು ಅರ್ಥ ಓದಿ ತಿಳಿಸಿ (12 ನಿಮಿಷ).',
    explainFocusHi: 'हर अंग का नाम और अर्थ पढ़कर समझाएँ (12 मिनट)।',
    elaborateFocusKn: 'Match 11 Body Parts ಚಟುವಟಿಕೆ ಮಾಡಿಸಿ (10 ನಿಮಿಷ).',
    elaborateFocusHi: '11 शरीर के अंग मिलाने की गतिविधि कराएँ (10 मिनट)।',
    evaluateFocusKn: 'ಸುಳಿವು ಕೊಟ್ಟು ಮಕ್ಕಳಿಂದ ಪದ ಹೇಳಿಸಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಿ (5 ನಿಮಿಷ).',
    evaluateFocusHi: 'संकेत देकर बच्चों से शब्द पूछें (5 मिनट)।',
    demoStepsKn: ['ಪುಟ 6 ರಲ್ಲಿ ಪ್ರತಿ ಭಾಗದ ಮೇಲೆ ಟ್ಯಾಪ್ ಮಾಡಿ ಹೆಸರು ಹೇಳಿ ತೋರಿಸಿ.'],
    demoStepsHi: ['पेज 6 पर हर अंग पर टैप करके नाम बोलकर दिखाएँ।'],
    aiTeachingSteps: [
      {
        id: 's4-ai-1',
        eStage: 'engage',
        title: 'Point Fast!',
        slideIdx: 0,
        voiceTextEn: 'Let us play Point Fast! Point to your cheek! Point to your arm! Point to your foot!',
        explanationKn: 'ವೇಗವಾಗಿ ಕೆನ್ನೆ, ತೋಳು ಮತ್ತು ಪಾದ ತೋರಿಸಲು ಹೇಳಿ.',
        explanationHi: 'जल्दी से गाल, बांह और पैर दिखाने को कहें।',
        actionInstruction: 'Point quickly to cheek, arm, and foot.',
      },
      {
        id: 's4-ai-2',
        eStage: 'explore',
        title: 'Touch & Discover 11 Words',
        slideIdx: 0,
        voiceTextEn: 'Look at our body parts page. Let us tap each picture and read all eleven words clearly.',
        explanationKn: 'ಚಿತ್ರದ 11 ಪದಗಳನ್ನು ಒಂದೊಂದಾಗಿ ಟ್ಯಾಪ್ ಮಾಡಿ ಓದಿಸಿ.',
        explanationHi: 'चित्र के 11 शब्दों को एक-एक करके टैप करके पढ़ाएँ।',
        actionInstruction: 'Tap hotspots on the Page 6 image.',
      },
      {
        id: 's4-ai-3',
        eStage: 'evaluate',
        title: 'Clue Question',
        slideIdx: 1,
        voiceTextEn: 'Which body part helps you taste yummy food?',
        explanationKn: 'ರುಚಿ ನೋಡಲು ಸಹಾಯ ಮಾಡುವ ಅಂಗ ಯಾವುದು ಎಂದು ಕೇಳಿ.',
        explanationHi: 'स्वादिष्ट भोजन का स्वाद लेने में कौन सा अंग मदद करता है?',
        actionInstruction: 'Smile and pretend to taste an apple.',
        hasQuestionPause: true,
        questionEn: 'Which body part helps us taste food?',
        hintEn: 'It is inside your mouth!',
        expectedAnswerEn: 'Tongue!',
        praiseEn: 'Very good! Our tongue helps us taste!',
      },
    ],
  },
  'tlh-s5': {
    sceneId: 'tlh-s5',
    titleHi: 'आइए पढ़ें',
    contentMode: 'lesson',
    contentModeLabel: 'Reading Lesson (Read Aloud)',
    periodTitle: 'Session 5 · 40 Min Plan',
    poemOrReadingLines: [
      'I see with my eyes.',
      'I hear with my ears.',
      'I smell with my nose.',
      'I eat with my mouth.',
      'I feel with my skin.',
    ],
    engageFocusKn: 'Guess the Sense ಆಟದ ಮೂಲಕ ಪಂಚೇಂದ್ರಿಯಗಳ ಪರಿಚಯ ನೀಡಿ (5 ನಿಮಿಷ).',
    engageFocusHi: 'Guess the Sense खेल से पाँच इंद्रियों का परिचय दें (5 मिनट)।',
    exploreFocusKn: 'ಐದು ಚಿತ್ರಗಳನ್ನು ಗಮನಿಸಲು ಹೇಳಿ (8 ನಿಮಿಷ).',
    exploreFocusHi: 'पाँचों चित्रों को ध्यान से देखने दें (8 मिनट)।',
    explainFocusKn: 'ಪ್ರತಿ ವಾಕ್ಯವನ್ನು Read Aloud ಮೂಲಕ ಓದಿ ಅರ್ಥ ಹೇಳಿ (12 ನಿಮಿಷ).',
    explainFocusHi: 'हर वाक्य को Read Aloud से पढ़कर अर्थ बताएँ (12 मिनट)।',
    elaborateFocusKn: 'Sense Read-Along ಚಟುವಟಿಕೆ ಮಾಡಿಸಿ (10 ನಿಮಿಷ).',
    elaborateFocusHi: 'Sense Read-Along गतिविधि कराएँ (10 मिनट)।',
    evaluateFocusKn: 'ಯಾವ ಅಂಗ ಏನು ಮಾಡುತ್ತದೆ ಎಂಬ ತ್ವರಿತ ಪ್ರಶ್ನೆ ಕೇಳಿ (5 ನಿಮಿಷ).',
    evaluateFocusHi: 'पूछें कि कौन सा अंग क्या काम करता है (5 मिनट)।',
    demoStepsKn: ['ಕಣ್ಣು, ಕಿವಿ, ಮೂಗು, ಬಾಯಿ ಮತ್ತು ಚರ್ಮ ತೋರಿಸಿ ಪ್ರತಿ ವಾಕ್ಯ ಓದಿ.'],
    demoStepsHi: ['आँख, कान, नाक, मुँह और त्वचा दिखाते हुए हर वाक्य पढ़ें।'],
    aiTeachingSteps: [
      {
        id: 's5-ai-1',
        eStage: 'engage',
        title: 'Guess the Sense',
        slideIdx: 0,
        voiceTextEn: 'Close your eyes for one second. Now open! Which body part helped you see the classroom?',
        explanationKn: 'ಕಣ್ಣು ಮುಚ್ಚಿ ತೆರೆದು ನೋಡುವ ಅಂಗವನ್ನು ಊಹಿಸಲು ಹೇಳಿ.',
        explanationHi: 'आँखें बंद करके खोलने को कहें और पूछें किस अंग से दिखा?',
        actionInstruction: 'Close and open eyes gently.',
        hasQuestionPause: true,
        questionEn: 'Which body part helps you see?',
        hintEn: 'We have two of them on our face.',
        expectedAnswerEn: 'Eyes!',
        praiseEn: 'Yes! I see with my eyes!',
      },
      {
        id: 's5-ai-2',
        eStage: 'explain',
        title: 'Read Five Sense Sentences',
        slideIdx: 1,
        voiceTextEn: 'I see with my eyes. I hear with my ears. I smell with my nose. I eat with my mouth. I feel with my skin.',
        explanationKn: 'ಐದು ಇಂದ್ರಿಯ ವಾಕ್ಯಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಓದಿ ಮಕ್ಕಳಿಂದ ಪುನರಾವರ್ತಿಸಿ.',
        explanationHi: 'पाँचों इंद्रिय वाक्यों को स्पष्ट पढ़ें और दोहराएँ।',
        actionInstruction: 'Point to each sense organ in order.',
      },
    ],
  },
  'tlh-s6': {
    sceneId: 'tlh-s6',
    titleHi: 'मेरा हाथ',
    contentMode: 'lesson',
    contentModeLabel: 'Activity Lesson (Read Aloud)',
    periodTitle: 'Session 6 · 40 Min Plan',
    poemOrReadingLines: [
      'Place one palm in the centre of the box.',
      'Draw an outline of your hand.',
      'Decorate your hand with colours and bindis.',
    ],
    engageFocusKn: 'ಬೆರಳುಗಳನ್ನು ಎಣಿಸುವ ಮೂಲಕ ಮಕ್ಕಳನ್ನು ತೊಡಗಿಸಿ (5 ನಿಮಿಷ).',
    engageFocusHi: 'उँगलियाँ गिनवाकर बच्चों को जोड़ें (5 मिनट)।',
    exploreFocusKn: 'ಚಿತ್ರ ತೋರಿಸಿ ಕೈ ಅಚ್ಚು ಹಾಕುವ ಕಲ್ಪನೆ ಹುಟ್ಟಿಸಿ (8 ನಿಮಿಷ).',
    exploreFocusHi: 'चित्र दिखाकर हाथ की छाप बनाने का विचार जगाएँ (8 मिनट)।',
    explainFocusKn: 'ಸೂಚನೆಗಳನ್ನು ಓದಿ palm, outline, decorate ಅರ್ಥ ತಿಳಿಸಿ (12 ನಿಮಿಷ).',
    explainFocusHi: 'निर्देश पढ़कर palm, outline, decorate के अर्थ बताएँ (12 मिनट)।',
    elaborateFocusKn: 'Hand Canvas ಚಟುವಟಿಕೆಯಲ್ಲಿ ಬಣ್ಣ ಹಚ್ಚಿ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹೇಳಲಿ (10 ನಿಮಿಷ).',
    elaborateFocusHi: 'Hand Canvas गतिविधि में रंग भरवाएँ और अंग्रेज़ी में बुलवाएँ (10 मिनट)।',
    evaluateFocusKn: 'ಬಣ್ಣ ಮತ್ತು ಬೆರಳುಗಳ ಹೆಸರನ್ನು ಮೌಖಿಕವಾಗಿ ಪರಿಶೀಲಿಸಿ (5 ನಿಮಿಷ).',
    evaluateFocusHi: 'रंगों और उँगलियों के नाम मौखिक रूप से जाँचें (5 मिनट)।',
    demoStepsKn: ['ಒಂದು ಅಂಗೈ ಇಟ್ಟು ಪೆನ್ಸಿಲ್‌ನಿಂದ ಹೊರರೇಖೆ ಬಿಡಿಸಿ ತೋರಿಸಿ.'],
    demoStepsHi: ['एक हथेली रखकर पेंसिल से बाहरी रेखा बनाकर दिखाएँ।'],
    aiTeachingSteps: [
      {
        id: 's6-ai-1',
        eStage: 'engage',
        title: 'Count Five Fingers',
        slideIdx: 0,
        voiceTextEn: 'Open one hand and count your fingers with me: one, two, three, four, five!',
        explanationKn: 'ಒಂದು ಕೈ ತೆರೆದು ಐದು ಬೆರಳುಗಳನ್ನು ಎಣಿಸಿ.',
        explanationHi: 'एक हाथ खोलकर पाँच उँगलियाँ गिनें।',
        actionInstruction: 'Hold up fingers 1 to 5.',
        isDemonstration: true,
      },
      {
        id: 's6-ai-2',
        eStage: 'explain',
        title: 'How to Trace & Decorate',
        slideIdx: 1,
        voiceTextEn: 'Place one palm in the centre. Draw an outline around your fingers. Then decorate your hand with bright colours and bindis!',
        explanationKn: 'ಅಂಗೈ ಇಟ್ಟು ಹೊರರೇಖೆ ಬಿಡಿಸಿ, ಬಣ್ಣ ಮತ್ತು ಬಿಂದಿಗಳಿಂದ ಅಲಂಕರಿಸುವ ಹಂತ ತಿಳಿಸಿ.',
        explanationHi: 'हथेली रखकर रेखा बनाएँ और रंग-बिंदियों से सजाएँ।',
        actionInstruction: 'Show placing palm, tracing, and adding colours.',
        isDemonstration: true,
      },
    ],
  },
  'tlh-s7': {
    sceneId: 'tlh-s7',
    titleHi: 'हाथ धोना',
    contentMode: 'lesson',
    contentModeLabel: 'Story & Habit Lesson',
    periodTitle: 'Session 7 · 40 Min Plan',
    poemOrReadingLines: [
      '1. Wet your hands with clean water.',
      '2. Rub soap on your hands.',
      '3. Wash away the germs with water.',
      '4. Dry your hands with a clean towel.',
    ],
    engageFocusKn: 'ಕೈ ತೊಳೆಯುವ ಅಭಿನಯ ಮಾಡಿ ಮಕ್ಕಳನ್ನು ತೊಡಗಿಸಿ (5 ನಿಮಿಷ).',
    engageFocusHi: 'हाथ धोने का अभिनय करके बच्चों को जोड़ें (5 मिनट)।',
    exploreFocusKn: '4 ಚಿತ್ರಗಳ ಕ್ರಮವನ್ನು ಮಕ್ಕಳು ಊಹಿಸಲು ಬಿಡಿ (8 ನಿಮಿಷ).',
    exploreFocusHi: 'चारों चित्रों का क्रम बच्चों से पूछें (8 मिनट)।',
    explainFocusKn: 'ಪ್ರತಿ ಹಂತವನ್ನು ಓದಿ soap, water, germs, towel ಅರ್ಥ ತಿಳಿಸಿ (12 ನಿಮಿಷ).',
    explainFocusHi: 'हर चरण पढ़कर soap, water, germs, towel का अर्थ बताएँ (12 मिनट)।',
    elaborateFocusKn: 'Wash Sequence ಚಟುವಟಿಕೆಯಲ್ಲಿ ಕ್ರಮಬದ್ಧವಾಗಿ ಜೋಡಿಸಿ ಅಭ್ಯಾಸ ಮಾಡಿಸಿ (10 ನಿಮಿಷ).',
    elaborateFocusHi: 'Wash Sequence गतिविधि में सही क्रम से जमाएँ (10 मिनट)।',
    evaluateFocusKn: 'ಕೈ ಯಾವಾಗ ತೊಳೆಯಬೇಕು ಮತ್ತು ಕ್ರಮ ಏನು ಎಂಬುದನ್ನು ಕೇಳಿ (5 ನಿಮಿಷ).',
    evaluateFocusHi: 'पूछें कि हाथ कब और कैसे धोने चाहिए (5 मिनट)।',
    demoStepsKn: ['ಹಂತ 1: ನೀರು, ಹಂತ 2: ಸಾಬೂನು ಉಜ್ಜಿ, ಹಂತ 3: ತೊಳೆಯಿರಿ, ಹಂತ 4: ಒರೆಸಿರಿ.'],
    demoStepsHi: ['चरण 1: पानी, चरण 2: साबुन, चरण 3: धोना, चरण 4: तौलिए से पोंछना।'],
    aiTeachingSteps: [
      {
        id: 's7-ai-1',
        eStage: 'explain',
        title: 'Step 1: Wet Hands',
        slideIdx: 0,
        voiceTextEn: 'Children, first open the tap. Now wet your hands with clean water.',
        explanationKn: 'ಮೊದಲು ನಲ್ಲಿ ತೆರೆದು ಶುದ್ಧ ನೀರಿನಿಂದ ಕೈ ಒದ್ದೆ ಮಾಡಿ.',
        explanationHi: 'पहले नल खोलें और साफ पानी से हाथ गीले करें।',
        actionInstruction: 'Pretend to open the tap and wet hands.',
        isDemonstration: true,
      },
      {
        id: 's7-ai-2',
        eStage: 'explain',
        title: 'Step 2: Rub Soap',
        slideIdx: 0,
        voiceTextEn: 'Take some soap. Rub your hands together nicely to make bubbles!',
        explanationKn: 'ಸಾಬೂನು ತೆಗೆದುಕೊಂಡು ಕೈಗಳನ್ನು ಚೆನ್ನಾಗಿ ಉಜ್ಜಿ.',
        explanationHi: 'साबुन लें और हाथों को अच्छी तरह रगड़ें।',
        actionInstruction: 'Rub palms, backs, and fingers together.',
        isDemonstration: true,
      },
      {
        id: 's7-ai-3',
        eStage: 'explain',
        title: 'Step 3 & 4: Wash & Dry',
        slideIdx: 1,
        voiceTextEn: 'Wash away all the germs with clean water. Now dry your hands with a clean towel!',
        explanationKn: 'ನೀರಿನಿಂದ ಕ್ರಿಮಿಗಳನ್ನು ತೊಳೆದು ಶುದ್ಧ ಟವಲ್‌ನಿಂದ ಒಣಗಿಸಿ.',
        explanationHi: 'साफ पानी से कीटाणु धोएँ और साफ तौलिए से पोंछें।',
        actionInstruction: 'Rinse hands, then pretend to wipe with a towel.',
        isDemonstration: true,
      },
      {
        id: 's7-ai-4',
        eStage: 'evaluate',
        title: 'Healthy Habit Question',
        slideIdx: 1,
        voiceTextEn: 'When should we wash our hands?',
        explanationKn: 'ನಾವು ಯಾವಾಗ ಕೈ ತೊಳೆಯಬೇಕು ಎಂದು ಕೇಳಿ.',
        explanationHi: 'पूछें कि हमें हाथ कब धोने चाहिए?',
        actionInstruction: 'Pretend to eat lunch.',
        hasQuestionPause: true,
        questionEn: 'When should we wash our hands with soap?',
        hintEn: 'Think about lunch and playtime!',
        expectedAnswerEn: 'Before eating and after playing!',
        praiseEn: 'Excellent! Clean hands keep us healthy!',
      },
    ],
  },
  'tlh-s8': {
    sceneId: 'tlh-s8',
    titleHi: 'वर्णमाला गीत और लेखन',
    contentMode: 'poem',
    contentModeLabel: 'Alphabet Song (Sing Along)',
    periodTitle: 'Session 8 · 40 Min Plan',
    poemOrReadingLines: [
      'A B C D E F G   H I J K   L M N O P',
      'L M N O P   Q R S T   U V W X Y Z',
      'X Y Z, Sugar on bread',
      'Next day morning, come to me',
      'We will learn the A B C...',
      'Happy, happy we shall be',
      'When we know the A B C....',
    ],
    engageFocusKn: 'ಗಾಳಿಯಲ್ಲಿ ಅಕ್ಷರ ಬರೆಯುವ Air Writing ಚಟುವಟಿಕೆ ಮಾಡಿ (5 ನಿಮಿಷ).',
    engageFocusHi: 'हवा में अक्षर लिखने की Air Writing गतिविधि करें (5 मिनट)।',
    exploreFocusKn: 'Capital ಮತ್ತು small ಅಕ್ಷರಗಳನ್ನು (Aa–Ff) ಗಮನಿಸಲು ಬಿಡಿ (8 ನಿಮಿಷ).',
    exploreFocusHi: 'बड़े और छोटे अक्षरों (Aa–Ff) को ध्यान से देखने दें (8 मिनट)।',
    explainFocusKn: 'Alphabet Song ಅನ್ನು Sing Along ನಲ್ಲಿ ಹಾಡಿ, Aa–Ff ಬರವಣಿಗೆ ತೋರಿಸಿ (12 ನಿಮಿಷ).',
    explainFocusHi: 'वर्णमाला गीत को लय में गाएँ और Aa–Ff लिखना दिखाएँ (12 मिनट)।',
    elaborateFocusKn: 'ಅಕ್ಷರ ಗುರುತಿಸುವ ಮತ್ತು ಬರೆಯುವ ಚಟುವಟಿಕೆಗಳನ್ನು ಮಾಡಿಸಿ (10 ನಿಮಿಷ).',
    elaborateFocusHi: 'अक्षर पहचानने और लिखने की गतिविधि कराएँ (10 मिनट)।',
    evaluateFocusKn: 'Capital-small ಜೋಡಿ ಅಕ್ಷರಗಳನ್ನು ಗುರುತಿಸಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಿ (5 ನಿಮಿಷ).',
    evaluateFocusHi: 'बड़े और छोटे अक्षरों की जोड़ी जाँचें (5 मिनट)।',
    demoStepsKn: ['ಬೋರ್ಡ್ ಮೇಲೆ Aa–Ff ದೊಡ್ಡ ಮತ್ತು ಚಿಕ್ಕ ಅಕ್ಷರಗಳ ಸ್ಟ್ರೋಕ್ ಬರೆದು ತೋರಿಸಿ.'],
    demoStepsHi: ['बोर्ड पर Aa–Ff बड़े और छोटे अक्षर बनाकर दिखाएँ।'],
    aiTeachingSteps: [
      {
        id: 's8-ai-1',
        eStage: 'explain',
        title: 'Sing the Alphabet Song',
        slideIdx: 0,
        voiceTextEn: 'A, B, C, D, E, F, G. H, I, J, K. L, M, N, O, P. L, M, N, O, P. Q, R, S, T. U, V, W, X, Y, Z. X, Y, Z, Sugar on bread. Next day morning, come to me. We will learn the A, B, C. Happy, happy we shall be, when we know the A, B, C.',
        explanationKn: 'ಪಠ್ಯಪುಸ್ತಕದ ಅಕ್ಷರಮಾಲೆ ಹಾಡನ್ನು ತಾಳದೊಂದಿಗೆ ಹಾಡಿ ಮಕ್ಕಳಿಂದ ಹಾಡಿಸಿ.',
        explanationHi: 'पाठ्यपुस्तक का वर्णमाला गीत लय में गाएँ और बच्चों से गवाएँ।',
        actionInstruction: 'Point to each letter as you sing.',
        isPoem: true,
      },
      {
        id: 's8-ai-2',
        eStage: 'evaluate',
        title: 'Small Letter Check',
        slideIdx: 1,
        voiceTextEn: 'Look at capital B. Which small letter goes with capital B?',
        explanationKn: 'ದೊಡ್ಡ B ಅಕ್ಷರದ ಚಿಕ್ಕ ರೂಪ ಯಾವುದು ಎಂದು ಕೇಳಿ.',
        explanationHi: 'पूछें कि बड़े B का छोटा अक्षर कौन सा है?',
        actionInstruction: 'Trace letter b in the air.',
        hasQuestionPause: true,
        questionEn: 'What is the small letter for capital B?',
        hintEn: 'Straight line down, then a round belly on the right!',
        expectedAnswerEn: 'Small b!',
        praiseEn: 'Wonderful! Capital B and small b!',
      },
    ],
  },
  'tlh-s9': {
    sceneId: 'tlh-s9',
    titleHi: 'वर्णमाला ध्वनियाँ (A–Z)',
    contentMode: 'poem',
    contentModeLabel: 'Phonics Song (Sing Along)',
    periodTitle: 'Session 9 · 40 Min Plan',
    poemOrReadingLines: [
      'a is for ant .... a.... a.... ant',
      'b is for bag .... b.... b.... bag',
      'c is for cat .... c.... c.... cat',
      'd is for dog .... d.... d.... dog',
      'e is for egg .... e.... e.... egg',
      'f is for fish .... f.... f.... fish',
      'g is for goat .... g.... g.... goat',
      'h is for hut .... h.... h.... hut',
      'i is for ice-cube .... i.... i.... ice-cube',
      'j is for jug .... j.... j.... jug',
      'k is for kite .... k.... k.... kite',
      'l is for lion .... l.... l.... lion',
      'm is for mango .... m.... m.... mango',
      'n is for nose .... n.... n.... nose',
      'o is for orange .... o.... o.... orange',
      'p is for parrot .... p.... p.... parrot',
      'q is for quilt .... q.... q.... quilt',
      'r is for rat .... r.... r.... rat',
      's is for sun .... s.... s.... sun',
      't is for table .... t.... t.... table',
      'u is for umbrella .... u.... u.... umbrella',
      'v is for van .... v.... v.... van',
      'w is for well .... w.... w.... well',
      'x is for x-ray .... x.... x.... x-ray',
      'y is for yarn .... y.... y.... yarn',
      'z is for zebra .... z.... z.... zebra',
    ],
    engageFocusKn: 'ಮೊದಲ ಧ್ವನಿ (Initial Sound Echo) ಆಟ ಆಡಿಸಿ (5 ನಿಮಿಷ).',
    engageFocusHi: 'पहली ध्वनि (Initial Sound Echo) का खेल खिलाएँ (5 मिनट)।',
    exploreFocusKn: 'A–Z ಚಿತ್ರಗಳನ್ನು ತೋರಿಸಿ ಮಕ್ಕಳೇ ಪದ ಊಹಿಸಲು ಬಿಡಿ (8 ನಿಮಿಷ).',
    exploreFocusHi: 'A–Z चित्र दिखाकर बच्चों को शब्द बताने दें (8 मिनट)।',
    explainFocusKn: 'Phonics Song ಹಾಡಿ, ಪದಗಳ ಮೇಲೆ ಟ್ಯಾಪ್ ಮಾಡಿ ಅರ್ಥ ತಿಳಿಸಿ (12 ನಿಮಿಷ).',
    explainFocusHi: 'Phonics Song गाएँ और शब्द छूकर अर्थ समझाएँ (12 मिनट)।',
    elaborateFocusKn: 'Phonics A–Z ಚಟುವಟಿಕೆಯಲ್ಲಿ ಎಲ್ಲಾ ಮಕ್ಕಳು ಭಾಗವಹಿಸಲಿ (10 ನಿಮಿಷ).',
    elaborateFocusHi: 'Phonics A–Z गतिविधि में सभी बच्चों को शामिल करें (10 मिनट)।',
    evaluateFocusKn: 'ಮೊದಲ ಅಕ್ಷರ ಮತ್ತು ಚಿತ್ರದ ಹೊಂದಾಣಿಕೆ ಪ್ರಶ್ನೆ ಕೇಳಿ (5 ನಿಮಿಷ).',
    evaluateFocusHi: 'पहले अक्षर और चित्र का मिलान पूछें (5 मिनट)।',
    demoStepsKn: ['ಮೊದಲ ಅಕ್ಷರದ ಧ್ವನಿಯನ್ನು ಒತ್ತಿ ಹೇಳಿ (ಉದಾ: /æ/ - ant).'],
    demoStepsHi: ['पहले अक्षर की ध्वनि पर ज़ोर देकर बोलें (जैसे: /æ/ - ant)।'],
    aiTeachingSteps: [
      {
        id: 's9-ai-1',
        eStage: 'explain',
        title: 'Sing Phonics Song (a–m)',
        slideIdx: 0,
        voiceTextEn: 'a is for ant. b is for bag. c is for cat. d is for dog. e is for egg. f is for fish. g is for goat. h is for hut. i is for ice-cube. j is for jug. k is for kite. l is for lion. m is for mango.',
        explanationKn: 'ಪ್ರತಿ ಅಕ್ಷರ ಮತ್ತು ಪಠ್ಯಪುಸ್ತಕದ ಚಿತ್ರದ ಹೆಸರನ್ನು ಹಾಡಿನಂತೆ ಹೇಳಿಸಿ.',
        explanationHi: 'हर अक्षर और पाठ्यपुस्तक के चित्र का नाम गीत की तरह दोहराएँ।',
        actionInstruction: 'Point to each letter-picture card.',
        isPoem: true,
      },
      {
        id: 's9-ai-2',
        eStage: 'evaluate',
        title: 'Phonics Check',
        slideIdx: 2,
        voiceTextEn: 'Listen to the word kite. Which letter does kite start with?',
        explanationKn: 'Kite ಪದ ಯಾವ ಅಕ್ಷರದಿಂದ ಶುರುವಾಗುತ್ತದೆ ಎಂದು ಕೇಳಿ.',
        explanationHi: 'पूछें कि kite शब्द किस अक्षर से शुरू होता है?',
        actionInstruction: 'Make the /k/ sound together.',
        hasQuestionPause: true,
        questionEn: 'Which letter does "kite" start with?',
        hintEn: 'Listen to the first sound: k-k-kite!',
        expectedAnswerEn: 'Letter K!',
        praiseEn: 'Super! K is for kite!',
      },
    ],
  },
  'tlh-s10': {
    sceneId: 'tlh-s10',
    titleHi: 'अक्षरों की ध्वनियाँ (a–e)',
    contentMode: 'lesson',
    contentModeLabel: 'Phonics Lesson (Read Aloud)',
    periodTitle: 'Session 10 · 40 Min Plan',
    poemOrReadingLines: [
      'a — ant, apple. b — bag, bat.',
      'c — cap, cat. d — dog, drum.',
      'e — egg, elephant.',
    ],
    engageFocusKn: 'ಧ್ವನಿ ಕೇಳಿ ಅಕ್ಷರ ಊಹಿಸುವ ತ್ವರಿತ ಆಟ ಮಾಡಿ (5 ನಿಮಿಷ).',
    engageFocusHi: 'ध्वनि सुनकर अक्षर पहचानने का छोटा खेल खेलें (5 मिनट)।',
    exploreFocusKn: 'a–e ಚಿತ್ರಗಳನ್ನು ಗಮನಿಸಲು ಬಿಡಿ (8 ನಿಮಿಷ).',
    exploreFocusHi: 'a–e के चित्र बच्चों को देखने दें (8 मिनट)।',
    explainFocusKn: 'Read Aloud ಮೂಲಕ ಪ್ರತಿ ಅಕ್ಷರದ ಧ್ವನಿ ಮತ್ತು ಪದಗಳ ಅರ್ಥ ತಿಳಿಸಿ (12 ನಿಮಿಷ).',
    explainFocusHi: 'Read Aloud से हर अक्षर की ध्वनि और शब्दार्थ समझाएँ (12 मिनट)।',
    elaborateFocusKn: 'Letter Sounds ಚಟುವಟಿಕೆ ಮತ್ತು ಹೊಸ ಉದಾಹರಣೆ ಕೊಡಿ (10 ನಿಮಿಷ).',
    elaborateFocusHi: 'Letter Sounds गतिविधि और नए उदाहरण दें (10 मिनट)।',
    evaluateFocusKn: 'a–e ಧ್ವನಿ ಆಧಾರಿತ ಪ್ರಶ್ನೆಗಳೊಂದಿಗೆ ಪರೀಕ್ಷಿಸಿ (5 ನಿಮಿಷ).',
    evaluateFocusHi: 'a–e की ध्वनियों पर आधारित प्रश्न पूछें (5 मिनट)।',
    demoStepsKn: ['a, b, c, d, e ಧ್ವನಿಗಳನ್ನು ಕ್ರಮವಾಗಿ ಮಕ್ಕಳ ಜೊತೆ ಹೇಳಿ.'],
    demoStepsHi: ['a, b, c, d, e की ध्वनियाँ बच्चों के साथ क्रम से बोलें।'],
    aiTeachingSteps: [
      {
        id: 's10-ai-1',
        eStage: 'explain',
        title: 'Listen to a–e Sounds',
        slideIdx: 0,
        voiceTextEn: 'a for ant and apple. b for bag and bat. c for cap and cat. d for dog and drum. e for egg and elephant.',
        explanationKn: 'a–e ಪ್ರತಿ ಅಕ್ಷರಕ್ಕೆ ಎರಡು ಉದಾಹರಣೆಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಓದಿಸಿ.',
        explanationHi: 'a–e हर अक्षर के दो-दो उदाहरण स्पष्ट पढ़ाएँ।',
        actionInstruction: 'Clap once for every word spoken.',
      },
      {
        id: 's10-ai-2',
        eStage: 'evaluate',
        title: 'Sound Match Question',
        slideIdx: 1,
        voiceTextEn: 'Which letter starts the word elephant?',
        explanationKn: 'Elephant ಪದ ಯಾವ ಅಕ್ಷರದಿಂದ ಆರಂಭವಾಗುತ್ತದೆ?',
        explanationHi: 'elephant शब्द किस अक्षर से शुरू होता है?',
        actionInstruction: 'Show an elephant trunk action.',
        hasQuestionPause: true,
        questionEn: 'Which letter starts "elephant"?',
        hintEn: 'Listen: eh-eh-elephant!',
        expectedAnswerEn: 'Letter e!',
        praiseEn: 'Awesome! e is for egg and elephant!',
      },
    ],
  },
  'tlh-s11': {
    sceneId: 'tlh-s11',
    titleHi: 'अलग चित्र पहचानें',
    contentMode: 'lesson',
    contentModeLabel: 'Revision Lesson (Read Aloud)',
    periodTitle: 'Session 11 · 40 Min Plan',
    poemOrReadingLines: [
      'Look carefully at each picture.',
      'Find the odd one out.',
      'Say why it is different in English.',
    ],
    engageFocusKn: 'ಸಣ್ಣ ಪುನರಾವರ್ತನಾ ಪ್ರಶ್ನೆಯಿಂದ ಪಾಠ ಆರಂಭಿಸಿ (5 ನಿಮಿಷ).',
    engageFocusHi: 'छोटे दोहराव प्रश्न से कक्षा शुरू करें (5 मिनट)।',
    exploreFocusKn: 'ಚಿತ್ರಗಳನ್ನು ಗಮನಿಸಿ ಗುಂಪಿನಲ್ಲಿ ಬೇರೆ ಇರುವುದನ್ನು ಹುಡುಕಲು ಬಿಡಿ (8 ನಿಮಿಷ).',
    exploreFocusHi: 'चित्र देखकर समूह से अलग चीज़ ढूँढने दें (8 मिनट)।',
    explainFocusKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಓದಿ ಮತ್ತು ಕಾರಣವನ್ನು ವಿವರಿಸಿ (12 ನಿಮಿಷ).',
    explainFocusHi: 'सही उत्तर पढ़कर कारण समझाएँ (12 मिनट)।',
    elaborateFocusKn: 'Odd One Out ಚಟುವಟಿಕೆಯನ್ನು ಜೋಡಿಯಾಗಿ ಆಡಿಸಿ (10 ನಿಮಿಷ).',
    elaborateFocusHi: 'Odd One Out गतिविधि जोड़ी में खिलाएँ (10 मिनट)।',
    evaluateFocusKn: 'ಪೂರ್ಣ ಅಧ್ಯಾಯದ ಸಾರಾಂಶ ಮತ್ತು ಅಂತಿಮ ಮೌಲ್ಯಮಾಪನ ಮುಗಿಸಿ (5 ನಿಮಿಷ).',
    evaluateFocusHi: 'पूरे अध्याय का सारांश और अंतिम मूल्यांकन करें (5 मिनट)।',
    demoStepsKn: ['3 ಒಂದೇ ಗುಂಪಿನ ವಸ್ತುಗಳು ಮತ್ತು 1 ಬೇರೆ ವಸ್ತು ತೋರಿಸಿ ವ್ಯತ್ಯಾಸ ಕೇಳಿ.'],
    demoStepsHi: ['3 एक जैसी चीज़ें और 1 अलग चीज़ दिखाकर अंतर पूछें।'],
    aiTeachingSteps: [
      {
        id: 's11-ai-1',
        eStage: 'explain',
        title: 'How to Find Odd One Out',
        slideIdx: 0,
        voiceTextEn: 'Look carefully at all the pictures in one group. Three belong together. One is different! That is the odd one out.',
        explanationKn: 'ಗುಂಪಿನಲ್ಲಿ ಬೇರೆ ತರಹದ ಚಿತ್ರವನ್ನು ಗುರುತಿಸುವ ವಿಧಾನ ತಿಳಿಸಿ.',
        explanationHi: 'समूह में अलग चित्र पहचानने का तरीका समझाएँ।',
        actionInstruction: 'Point to each picture and compare.',
      },
      {
        id: 's11-ai-2',
        eStage: 'evaluate',
        title: 'Chapter Celebration',
        slideIdx: 1,
        voiceTextEn: 'Congratulations, children! You completed all eleven scenes of Two Little Hands. Give yourself a big round of applause!',
        explanationKn: 'ಅಧ್ಯಾಯ 1 ಪೂರ್ಣಗೊಂಡಿದ್ದಕ್ಕೆ ಎಲ್ಲಾ ಮಕ್ಕಳಿಗೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಅಭಿನಂದಿಸಿ.',
        explanationHi: 'अध्याय 1 पूरा होने पर सभी बच्चों को ताली बजाकर बधाई दें।',
        actionInstruction: 'Stand and clap happily!',
      },
    ],
  },
};

export function getFiveEPlanForScene(sceneId: string): SceneFiveEPlan {
  return (
    TWO_LITTLE_HANDS_5E_PLANS[sceneId] || TWO_LITTLE_HANDS_5E_PLANS['tlh-s1']
  );
}

/**
 * Guarantees that EVERY scene has complete, voice-ready AI Teacher teaching steps
 * covering ALL 5 stages (engage -> explore -> explain -> elaborate -> evaluate),
 * so AI Teacher Mode is never missing or disabled for any 5E stage.
 */
export function getCompleteAiStepsForScene(sceneId: string): AiTeacherStep[] {
  const plan = getFiveEPlanForScene(sceneId);
  const scene =
    TWO_LITTLE_HANDS_11_SCENES.find((s) => s.id === sceneId) ||
    TWO_LITTLE_HANDS_11_SCENES[0];

  const byStage = new Map<FiveEStageId, AiTeacherStep[]>();
  for (const st of FIVE_E_STAGES) {
    byStage.set(st.id, []);
  }
  for (const step of plan.aiTeachingSteps) {
    const arr = byStage.get(step.eStage) || [];
    arr.push(step);
    byStage.set(step.eStage, arr);
  }

  const maxSlide = Math.max(0, scene.bigBookSlides.length - 1);
  const clampSlide = (i: number) => Math.min(Math.max(0, i), maxSlide);
  const primaryReading = plan.poemOrReadingLines.join(' ');
  const firstCheck = scene.checkQuestions[0];
  const exploreSlide = scene.bigBookSlides[clampSlide(1)] || scene.bigBookSlides[0];
  const practiceItem = scene.listenItems[0];

  const stageFallback = (stageId: FiveEStageId): AiTeacherStep => {
    switch (stageId) {
      case 'engage':
        return {
          id: `${scene.id}-ai-engage-auto`,
          eStage: 'engage',
          title: `Warm-Up: ${scene.warmUp.title}`,
          slideIdx: 0,
          voiceTextEn: `Hello children! Welcome to Session ${scene.sceneNumber}, ${scene.title}. ${scene.warmUp.prompt}`,
          explanationKn: plan.engageFocusKn,
          explanationHi: plan.engageFocusHi,
          actionInstruction: scene.warmUp.actionCue || 'Smile, greet children warmly, and demonstrate the action.',
          isPoem: plan.contentMode === 'poem',
          isDemonstration: true,
          ...(scene.warmUp.quickQuestion && scene.warmUp.quickAnswer
            ? {
                hasQuestionPause: true,
                questionEn: scene.warmUp.quickQuestion,
                hintEn: `Look carefully at the picture and think about ${scene.title}!`,
                expectedAnswerEn: scene.warmUp.quickAnswer,
                praiseEn: 'Wonderful! You are ready to learn today!',
              }
            : {}),
        };

      case 'explore':
        return {
          id: `${scene.id}-ai-explore-auto`,
          eStage: 'explore',
          title: `Look & Discover: ${exploreSlide?.title || scene.title}`,
          slideIdx: clampSlide(1),
          voiceTextEn: `Look carefully at the picture! ${exploreSlide?.sentence || scene.importantSentences[0] || scene.title} ${exploreSlide?.question || 'What do you see in this picture?'}`,
          explanationKn: plan.exploreFocusKn,
          explanationHi: plan.exploreFocusHi,
          actionInstruction: 'Point slowly to each part of the textbook picture and give children time to look and name it.',
          isDemonstration: true,
          hasQuestionPause: true,
          questionEn: exploreSlide?.question || `Children, what can you see in ${scene.title}?`,
          hintEn:
            scene.keyWords.length > 0
              ? `Look for words like ${scene.keyWords.slice(0, 3).join(', ')}!`
              : 'Look closely at the smiling picture on screen!',
          expectedAnswerEn:
            scene.keyWords.length > 0
              ? scene.keyWords.slice(0, 3).join(', ')
              : scene.title,
          praiseEn: 'Very good observation, children! Great eyes!',
        };

      case 'explain':
        return {
          id: `${scene.id}-ai-explain-auto`,
          eStage: 'explain',
          title:
            plan.contentMode === 'poem'
              ? `Sing & Learn: ${scene.title}`
              : `Read & Learn: ${scene.title}`,
          slideIdx: 0,
          voiceTextEn:
            primaryReading ||
            scene.importantSentences.join(' ') ||
            `Let us learn ${scene.title} together!`,
          explanationKn: plan.explainFocusKn,
          explanationHi: plan.explainFocusHi,
          actionInstruction:
            plan.contentMode === 'poem'
              ? 'Sing with rhythm and actions. Encourage children to repeat each line!'
              : 'Read clearly and pause after each sentence so children repeat aloud.',
          isPoem: plan.contentMode === 'poem',
          isDemonstration: true,
        };

      case 'elaborate':
        return {
          id: `${scene.id}-ai-elaborate-auto`,
          eStage: 'elaborate',
          title: `Practice Together: ${practiceItem?.label || scene.title}`,
          slideIdx: clampSlide(2),
          voiceTextEn: practiceItem
            ? `Now let us practice together! Repeat after me: ${practiceItem.text}`
            : `Now it is your turn to try! Say with me: ${scene.importantSentences[0] || primaryReading}`,
          explanationKn: plan.elaborateFocusKn,
          explanationHi: plan.elaborateFocusHi,
          actionInstruction:
            'Ask children to turn to their partner, act it out, and repeat the English line together!',
          isDemonstration: true,
          hasQuestionPause: true,
          questionEn: practiceItem
            ? `Can everyone say and show: "${practiceItem.text}"?`
            : `Children, can you act out one part of ${scene.title}?`,
          hintEn: `Listen once more and copy the action: ${scene.warmUp.actionCue}`,
          expectedAnswerEn:
            practiceItem?.text || scene.importantSentences[0] || scene.title,
          praiseEn: 'Fantastic job! Everyone participated so nicely!',
        };

      case 'evaluate':
        return {
          id: `${scene.id}-ai-evaluate-auto`,
          eStage: 'evaluate',
          title: `Quick Check & Recap: ${scene.title}`,
          slideIdx: clampSlide(maxSlide),
          voiceTextEn: firstCheck
            ? `Let us do a quick check! ${firstCheck.prompt}`
            : `Great work today, children! ${scene.revisionSummary} Give yourself a big clap!`,
          explanationKn: plan.evaluateFocusKn,
          explanationHi: plan.evaluateFocusHi,
          actionInstruction: 'Pause for children to answer, celebrate effort, and applaud together!',
          hasQuestionPause: Boolean(firstCheck),
          ...(firstCheck
            ? {
                questionEn: firstCheck.prompt,
                hintEn:
                  firstCheck.hint ||
                  'Think about what we just sang and learned in this period!',
                expectedAnswerEn: firstCheck.correctAnswer,
                praiseEn: `Excellent! ${scene.revisionSummary} Big clap for everyone!`,
              }
            : {}),
        };
    }
  };

  const ordered: AiTeacherStep[] = [];
  for (const stage of FIVE_E_STAGES) {
    const existing = byStage.get(stage.id) || [];
    if (existing.length > 0) {
      ordered.push(...existing);
    } else {
      ordered.push(stageFallback(stage.id));
    }
  }
  return ordered;
}
