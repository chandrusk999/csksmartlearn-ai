import imgFourSeasons from '../assets/images/c1_eng_four_seasons_1797426823581.jpg';
import imgFourSeasonsGarden from '../assets/images/eng_four_seasons_garden_1797560629005.jpg';
import imgAnandiRainbow from '../assets/images/c1_eng_anandi_rainbow_1797344659695.jpg';
import imgSummerVillage from '../assets/images/c1_kan_summer_village_1797492139078.jpg';
import imgPictureTimeNature from '../assets/images/eng_picture_time_nature_1797561420969.jpg';

export const TFS_TEXTBOOK_PDF_URL = '/assets/aistudio/aemr108_c30602b5.pdf';

export const TFS_IMAGES = {
  fourSeasons: imgFourSeasons,
  fourSeasonsGarden: imgFourSeasonsGarden,
  anandiRainbow: imgAnandiRainbow,
  summerVillage: imgSummerVillage,
  pictureTimeNature: imgPictureTimeNature,
} as const;

export type TfsActivityKind =
  | 'four_seasons_song_sort'
  | 'umbrella_story_order'
  | 'summer_winter_clothes'
  | 'monsoon_word_hunt'
  | 'paper_hat_and_clothes'
  | 'season_word_bank';

export interface TfsTeachingStep {
  id: string;
  stepNumber: number;
  label: string;
  teacherInstructionKn: string;
  explainScriptEn: string;
  englishContent: string;
  action: string;
  expectedResponse: string;
  audioText: string;
  emoji?: string;
}

export interface TfsBigBookSlide {
  id: string;
  title: string;
  word?: string;
  sentence: string;
  question: string;
  teacherNoteKn: string;
  teacherScriptEn: string;
  pdfPage?: number;
  imageUrl?: string;
  emoji?: string;
  isOriginalPdf: boolean;
}

export interface TfsCheckQuestion {
  id: string;
  format: 'mcq' | 'true_false' | 'fill_blank' | 'yes_no';
  prompt: string;
  promptKn?: string;
  options?: string[];
  correctAnswer: string;
  teacherExplanation: string;
  hint?: string;
}

export interface TfsWarmUp {
  type: string;
  title: string;
  prompt: string;
  promptKn: string;
  actionCue: string;
  quickQuestion?: string;
  quickAnswer?: string;
}

export interface TfsSceneData {
  id: string;
  sceneNumber: number;
  title: string;
  titleKn: string;
  pagesLabel: string;
  durationMinutes: number;
  contentMode: 'poem' | 'story' | 'language';
  primaryPdfPage: number;
  heroImage: string;
  heroAlt: string;
  keyWords: string[];
  importantSentences: string[];
  warmUp: TfsWarmUp;
  teachingSteps: TfsTeachingStep[];
  bigBookSlides: TfsBigBookSlide[];
  activityKind: TfsActivityKind;
  activityTitle: string;
  activityInstructions: string;
  checkQuestions: TfsCheckQuestion[];
  revisionSummary: string;
  revisionSummaryKn: string;
}

export const TFS_SCENES: TfsSceneData[] = [
  // =========================================================================
  // SESSION 1: THE FOUR SEASONS (ACTION SONG, PP. 106–107)
  // =========================================================================
  {
    id: 'tfs-s1',
    sceneNumber: 1,
    title: 'The Four Seasons — Action Song',
    titleKn: 'ನಾಲ್ಕು ಋತುಗಳು — ಅಭಿನಯ ಗೀತೆ',
    pagesLabel: 'pp. 106–107',
    durationMinutes: 40,
    contentMode: 'poem',
    primaryPdfPage: 1,
    heroImage: TFS_IMAGES.fourSeasons,
    heroAlt: 'Four seasons of spring, summer, monsoon, and winter',
    keyWords: ['spring', 'summer', 'monsoon', 'winter', 'bloom', 'pool', 'clouds', 'rays'],
    importantSentences: [
      'Spring is a time, when children play. Flowers bloom, every day.',
      'Summer is hot. To stay cool, everyone wants a dip in the pool.',
      'Monsoon clouds are filled with rain, make you feel cool again.',
      'Winter is cold. On sunny days, people enjoy the sun’s rays.',
    ],
    warmUp: {
      type: 'weather_check',
      title: 'How Does the Sky Feel Today?',
      prompt: 'Look outside the window! Is today sunny and hot, cool and rainy, or chilly and cold? Show it with your hands!',
      promptKn: 'ಕಿಟಕಿಯಿಂದ ಹೊರಗೆ ನೋಡಿ! ಇಂದು ಬಿಸಿಲು, ಮಳೆ ಅಥವಾ ಚಳಿ ಇದೆಯೇ? ಕೈಗಳಿಂದ ಅಭಿನಯಿಸಿ ತೋರಿಸಿ!',
      actionCue: 'Fan yourself for hot, drum fingers for rain, hug shoulders for cold, open arms like a blooming flower for spring!',
      quickQuestion: 'How many seasons are in our poem today?',
      quickAnswer: 'Four seasons: spring, summer, monsoon, and winter!',
    },
    teachingSteps: [
      {
        id: 'tfs-s1-st1',
        stepNumber: 1,
        label: 'Sing Spring & Summer (p. 106)',
        teacherInstructionKn: 'ಹೂವು ಅರಳುವಂತೆ ಕೈ ತೆರೆದು "Spring" ಹಾಗೂ ಬಿಸಿಲು ಬೀಸುತ್ತಾ "Summer" ಪದ್ಯದ ಸಾಲುಗಳನ್ನು ಹಾಡಿಸಿ.',
        explainScriptEn: 'Spring is a time, when children play. Flowers bloom, every day. Summer is hot. To stay cool, everyone wants a dip in the pool!',
        englishContent: 'Spring: flowers bloom & children play. Summer: hot day, dip in the pool.',
        action: 'Bloom hands open for Spring; fan face and pretend to swim for Summer.',
        expectedResponse: 'Students sing both stanzas with bright actions.',
        audioText: 'Spring is a time, when children play. Flowers bloom, every day. Summer is hot. To stay cool, everyone wants a dip in the pool.',
        emoji: '🌸',
      },
      {
        id: 'tfs-s1-st2',
        stepNumber: 2,
        label: 'Sing Monsoon & Winter (p. 107)',
        teacherInstructionKn: 'ಮಳೆ ಹನಿಗಳಂತೆ ಬೆರಳು ಆಡಿಸಿ "Monsoon" ಹಾಗೂ ನಡುಗುತ್ತಾ ಸೂರ್ಯನ ಕಿರಣಕ್ಕೆ ಕೈ ಚಾಚಿ "Winter" ಹಾಡಿಸಿ.',
        explainScriptEn: 'Monsoon clouds are filled with rain, make you feel cool again. Winter is cold. On sunny days, people enjoy the sun’s rays!',
        englishContent: 'Monsoon: rain clouds make us feel cool. Winter: cold, enjoy sun’s rays.',
        action: 'Flutter fingers downward for rain; hug shoulders then stretch hands to the sun.',
        expectedResponse: 'Students echo Monsoon and Winter lines clearly.',
        audioText: 'Monsoon clouds are filled with rain, make you feel cool again. Winter is cold. On sunny days, people enjoy the sun’s rays.',
        emoji: '🌧️',
      },
      {
        id: 'tfs-s1-st3',
        stepNumber: 3,
        label: 'Let us speak — Full Sentences (p. 107)',
        teacherInstructionKn: 'ಮಕ್ಕಳಿಗೆ ಪೂರ್ಣ ವಾಕ್ಯದಲ್ಲಿ ಉತ್ತರ ಹೇಳಲು ಪ್ರೋತ್ಸಾಹಿಸಿ: "In summer I wear...", "In winter I wear...".',
        explainScriptEn: 'What do you wear in summer? What do you wear in winter? Which season do you like the most, and why?',
        englishContent: 'Answer in full sentences about summer clothes, winter clothes, and your favourite season.',
        action: 'Call 4 volunteers to answer using full sentences.',
        expectedResponse: 'I wear cotton clothes in summer. I wear woollen clothes in winter.',
        audioText: 'What do you wear in summer? What do you wear in winter? Which season do you like the most? Why?',
        emoji: '🗣️',
      },
    ],
    bigBookSlides: [
      {
        id: 'tfs-s1-b1',
        title: 'Spring & Summer (p. 106)',
        word: 'Spring · Summer',
        sentence: 'Spring is a time when children play and flowers bloom. Summer is hot — everyone wants a dip in the pool!',
        question: 'When do flowers bloom every day?',
        teacherNoteKn: 'ಪುಟ 106 ರಲ್ಲಿ ಮಕ್ಕಳು ಆಡುತ್ತಿರುವ ಹೂವಿನ ತೋಟ ಮತ್ತು ಬೇಸಿಗೆಯ ಕೊಳವನ್ನು ತೋರಿಸಿ.',
        teacherScriptEn: 'Point to the blooming flowers in spring and the cool pool in summer.',
        pdfPage: 1,
        emoji: '🌸',
        isOriginalPdf: true,
      },
      {
        id: 'tfs-s1-b2',
        title: 'Monsoon & Winter (p. 107)',
        word: 'Monsoon · Winter',
        sentence: 'Monsoon clouds bring rain to make us cool again. In cold winter, people enjoy the sun’s rays.',
        question: 'What fills the monsoon clouds?',
        teacherNoteKn: 'ಕೊಡೆ ಹಿಡಿದು ಮಳೆಯಲ್ಲಿ ನಡೆಯುವ ಚಿತ್ರ ಮತ್ತು ಚಳಿಗಾಲದಲ್ಲಿ ಬಿಸಿಲಿಗೆ ಕುಳಿತವರನ್ನು ತೋರಿಸಿ.',
        teacherScriptEn: 'Ask: Why do people sit in the sun during winter?',
        pdfPage: 2,
        emoji: '❄️',
        isOriginalPdf: true,
      },
    ],
    activityKind: 'four_seasons_song_sort',
    activityTitle: 'Match Every Clue to Its Season!',
    activityInstructions: 'Tap the right season (Spring, Summer, Monsoon, or Winter) for each poem line and picture clue.',
    checkQuestions: [
      {
        id: 'tfs-s1-q1',
        format: 'mcq',
        prompt: 'In which season do flowers bloom every day?',
        options: ['Spring', 'Winter', 'Monsoon', 'Night'],
        correctAnswer: 'Spring',
        teacherExplanation: 'Page 106: "Spring is a time, when children play. Flowers bloom, every day."',
      },
      {
        id: 'tfs-s1-q2',
        format: 'mcq',
        prompt: 'To stay cool in summer, everyone wants a dip in the _____.',
        options: ['pool', 'bed', 'bag', 'shoe'],
        correctAnswer: 'pool',
        teacherExplanation: 'Page 106: "Summer is hot. To stay cool, everyone wants a dip in the pool."',
      },
      {
        id: 'tfs-s1-q3',
        format: 'mcq',
        prompt: 'Monsoon clouds are filled with _____.',
        options: ['rain', 'sand', 'toys', 'leaves'],
        correctAnswer: 'rain',
        teacherExplanation: 'Page 107: "Monsoon clouds are filled with rain."',
      },
      {
        id: 'tfs-s1-q4',
        format: 'true_false',
        prompt: 'People enjoy the sun’s rays on sunny days in winter.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! Winter is cold, so warm sunshine feels lovely.',
      },
    ],
    revisionSummary: 'We sang about the four seasons: Spring (flowers bloom), Summer (hot, dip in the pool), Monsoon (rain clouds), and Winter (cold, enjoy sun’s rays).',
    revisionSummaryKn: 'ನಾವು ನಾಲ್ಕು ಋತುಗಳ ಹಾಡನ್ನು ಕಲಿತೆವು: ವಸಂತ (Spring), ಬೇಸಿಗೆ (Summer), ಮಳೆಗಾಲ (Monsoon) ಮತ್ತು ಚಳಿಗಾಲ (Winter).',
  },

  // =========================================================================
  // SESSION 2: THE UMBRELLA PICTURE STORY (P. 108)
  // =========================================================================
  {
    id: 'tfs-s2',
    sceneNumber: 2,
    title: 'The Crow & the Umbrella — Picture Story',
    titleKn: 'ಕಾಗೆ ಮತ್ತು ನೇರಳೆ ಕೊಡೆ — ಚಿತ್ರ ಕಥೆ',
    pagesLabel: 'p. 108',
    durationMinutes: 40,
    contentMode: 'story',
    primaryPdfPage: 3,
    heroImage: TFS_IMAGES.anandiRainbow,
    heroAlt: 'Rainy season scene for storytelling',
    keyWords: ['umbrella', 'rain', 'wind', 'crow', 'tree', 'nest', 'baby crows'],
    importantSentences: [
      '1. A happy girl walks in the rain with her purple umbrella.',
      '2. A crow lifts her umbrella from the tree branch!',
      '3. The crow flies through the sky carrying the upside-down umbrella.',
      '4. The crow hangs it on a branch as a cozy nest for its baby crows!',
    ],
    warmUp: {
      type: 'story_guess',
      title: 'What Else Can an Umbrella Be?',
      prompt: 'An umbrella keeps us dry in the rain. Imagine you are a little bird — how could you use an umbrella?',
      promptKn: 'ಕೊಡೆ ನಮ್ಮನ್ನು ಮಳೆಯಿಂದ ರಕ್ಷಿಸುತ್ತದೆ. ನೀವೊಂದು ಪುಟ್ಟ ಹಕ್ಕಿ ಎಂದು ಊಹಿಸಿಕೊಳ್ಳಿ — ಕೊಡೆಯನ್ನು ಹೇಗೆ ಬಳಸುತ್ತೀರಿ?',
      actionCue: 'Pretend to hold an umbrella, then flap wings like a clever crow!',
      quickQuestion: 'Who takes the girl’s purple umbrella in the story on page 108?',
      quickAnswer: 'A crow!',
    },
    teachingSteps: [
      {
        id: 'tfs-s2-st1',
        stepNumber: 1,
        label: 'Look at Panels 1 & 2 (p. 108)',
        teacherInstructionKn: 'ಚಿತ್ರ 1 ಮತ್ತು 2 ರಲ್ಲಿ ಹುಡುಗಿ ಮಳೆಯಲ್ಲಿ ನಡೆಯುವುದು ಮತ್ತು ಕಾಗೆ ಕೊಡೆಯನ್ನು ಎತ್ತಿಕೊಳ್ಳುವುದನ್ನು ವಿವರಿಸಿ.',
        explainScriptEn: 'Look at Picture 1: A girl walks happily in the rain holding a purple umbrella. Look at Picture 2: Oh! A black crow grabs her umbrella while the wind blows!',
        englishContent: 'Picture 1: Girl with purple umbrella. Picture 2: Crow takes the umbrella.',
        action: 'Walk smiling with pretend umbrella; gasp in surprise for Picture 2!',
        expectedResponse: 'Students notice the crow taking the umbrella.',
        audioText: 'Picture one: A girl walks in the rain with her purple umbrella. Picture two: A crow grabs her umbrella from the branch!',
        emoji: '☂️',
      },
      {
        id: 'tfs-s2-st2',
        stepNumber: 2,
        label: 'Look at Panels 3 & 4 (p. 108)',
        teacherInstructionKn: 'ಚಿತ್ರ 3 ರಲ್ಲಿ ಕಾಗೆ ಕೊಡೆಯನ್ನು ಹಾರಿಸಿಕೊಂಡು ಹೋಗುವುದು ಮತ್ತು ಚಿತ್ರ 4 ರಲ್ಲಿ ಮರಿಗಳಿಗೆ ಗೂಡಾಗಿ ಮಾಡಿರುವುದನ್ನು ತೋರಿಸಿ.',
        explainScriptEn: 'Look at Picture 3: The crow flies up holding the upside-down umbrella! Look at Picture 4: What a clever crow! It hangs the umbrella on a branch to make a nest for its three baby crows!',
        englishContent: 'Picture 3: Crow flies with umbrella. Picture 4: Umbrella becomes a cozy nest!',
        action: 'Flap arms wide for flying; cup hands like a nest with 3 baby birds.',
        expectedResponse: 'Students cheer and tell the whole story in order.',
        audioText: 'Picture three: The crow flies through the sky with the umbrella. Picture four: It hangs the umbrella on a branch as a cozy nest for its baby crows.',
        emoji: '🐦‍⬛',
      },
    ],
    bigBookSlides: [
      {
        id: 'tfs-s2-b1',
        title: 'Four-Picture Story (p. 108)',
        word: '1 → 2 → 3 → 4',
        sentence: 'Look closely at pictures 1, 2, 3, and 4. Tell the story of the girl, the crow, and the purple umbrella in your own words!',
        question: 'How many baby crows are sitting inside the umbrella nest in picture 4?',
        teacherNoteKn: 'ಮಕ್ಕಳು ತಮ್ಮ ಸ್ವಂತ ಮಾತುಗಳಲ್ಲಿ (ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ) 1 ರಿಂದ 4 ರವರೆಗೆ ಕಥೆ ಹೇಳುವಂತೆ ಪ್ರೋತ್ಸಾಹಿಸಿ.',
        teacherScriptEn: 'Count the baby crows in picture 4 together: One, two, three!',
        pdfPage: 3,
        emoji: '🪺',
        isOriginalPdf: true,
      },
    ],
    activityKind: 'umbrella_story_order',
    activityTitle: 'Put the 4 Umbrella Pictures in Order!',
    activityInstructions: 'Tap the four story panels in the exact order they happen on page 108 (1 → 2 → 3 → 4).',
    checkQuestions: [
      {
        id: 'tfs-s2-q1',
        format: 'mcq',
        prompt: 'What colour is the girl’s umbrella on page 108?',
        options: ['Purple', 'Red', 'Yellow', 'Black'],
        correctAnswer: 'Purple',
        teacherExplanation: 'The girl carries a purple umbrella in the rain.',
      },
      {
        id: 'tfs-s2-q2',
        format: 'mcq',
        prompt: 'Which bird takes the umbrella away?',
        options: ['A crow', 'A duck', 'A parrot', 'A hen'],
        correctAnswer: 'A crow',
        teacherExplanation: 'A clever crow flies off with the purple umbrella.',
      },
      {
        id: 'tfs-s2-q3',
        format: 'mcq',
        prompt: 'What does the crow turn the umbrella into?',
        options: ['A nest for its babies', 'A boat on water', 'A kite', 'A cap'],
        correctAnswer: 'A nest for its babies',
        teacherExplanation: 'In picture 4, three baby crows sit safely inside the umbrella nest!',
      },
      {
        id: 'tfs-s2-q4',
        format: 'yes_no',
        prompt: 'Are there three baby crows in picture 4?',
        options: ['Yes', 'No'],
        correctAnswer: 'Yes',
        teacherExplanation: 'Count them on page 108 panel 4 — 1, 2, 3 baby crows!',
      },
    ],
    revisionSummary: 'We told the 4-step picture story of a clever crow who turned a girl’s purple umbrella into a cozy nest for its three babies.',
    revisionSummaryKn: 'ಒಂದು ಬುದ್ಧಿವಂತ ಕಾಗೆ ಹುಡುಗಿಯ ನೇರಳೆ ಕೊಡೆಯನ್ನು ತನ್ನ ಮೂರು ಮರಿಗಳಿಗೆ ಗೂಡಾಗಿ ಮಾಡಿದ 4 ಚಿತ್ರಗಳ ಕಥೆಯನ್ನು ಕಲಿತೆವು.',
  },

  // =========================================================================
  // SESSION 3: SUMMER IN HYDERABAD — BRINDA'S VISIT (P. 109)
  // =========================================================================
  {
    id: 'tfs-s3',
    sceneNumber: 3,
    title: 'Summer in Hyderabad — Brinda’s Visit',
    titleKn: 'ಹೈದರಾಬಾದ್‌ನಲ್ಲಿ ಬೇಸಿಗೆ — ಬೃಂದಾಳ ಭೇಟಿ',
    pagesLabel: 'p. 109',
    durationMinutes: 40,
    contentMode: 'story',
    primaryPdfPage: 4,
    heroImage: TFS_IMAGES.summerVillage,
    heroAlt: 'Warm sunny Indian town scene',
    keyWords: ['Brinda', 'Hyderabad', 'grandparents', 'hot', 'cotton frock', 'summer', 'family'],
    importantSentences: [
      'Brinda and her family are visiting Hyderabad.',
      'Brinda’s grandparents live there.',
      'It is hot in Hyderabad.',
      'She is wearing a cotton frock.',
    ],
    warmUp: {
      type: 'family_chat',
      title: 'Visiting Grandparents!',
      prompt: 'Have you visited your grandparents in the summer holidays? What light clothes did you wear?',
      promptKn: 'ಬೇಸಿಗೆ ರಜೆಯಲ್ಲಿ ನೀವು ಅಜ್ಜ-ಅಜ್ಜಿಯ ಮನೆಗೆ ಹೋಗಿದ್ದೀರಾ? ಆಗ ಯಾವ ಹಗುರ ಬಟ್ಟೆಗಳನ್ನು ಧರಿಸಿದ್ದೀರಿ?',
      actionCue: 'Wave hello like you are meeting your grandparents!',
      quickQuestion: 'Which city is Brinda visiting in the story?',
      quickAnswer: 'Hyderabad!',
    },
    teachingSteps: [
      {
        id: 'tfs-s3-st1',
        stepNumber: 1,
        label: 'Read Brinda’s Summer Story (p. 109)',
        teacherInstructionKn: 'ಬೃಂದಾ ಹೈದರಾಬಾದ್‌ನಲ್ಲಿ ತನ್ನ ಅಜ್ಜ-ಅಜ್ಜಿಯನ್ನು ಭೇಟಿ ಮಾಡಿದ ಕಥೆಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಓದಿಸಿ.',
        explainScriptEn: 'Brinda and her family are visiting Hyderabad. Brinda’s grandparents live there. It is hot in Hyderabad. She is wearing a cotton frock.',
        englishContent: 'Brinda visits her grandparents in hot Hyderabad wearing a light cotton frock.',
        action: 'Point to Hyderabad’s Charminar, autos, and Brinda in her blue frock.',
        expectedResponse: 'Students read all 4 lines together.',
        audioText: 'Brinda and her family are visiting Hyderabad. Brinda’s grandparents live there. It is hot in Hyderabad. She is wearing a cotton frock.',
        emoji: '☀️',
      },
      {
        id: 'tfs-s3-st2',
        stepNumber: 2,
        label: 'Spot What Everyone Wears (p. 109)',
        teacherInstructionKn: 'ಬೃಂದಾಳ ತಾಯಿ, ತಂದೆ, ಅಜ್ಜ, ಅಜ್ಜಿ ಮತ್ತು ತಮ್ಮ ಯಾವ ಬಟ್ಟೆ ಧರಿಸಿದ್ದಾರೆಂದು ಪೂರ್ಣ ವಾಕ್ಯದಲ್ಲಿ ಹೇಳಿಸಿ.',
        explainScriptEn: 'What are Brinda’s mother, father, grandfather, grandmother, and brother wearing? Why do we wear cotton clothes in summer?',
        englishContent: 'Cotton clothes keep us cool in hot summer weather.',
        action: 'Point to each family member and describe their clothes.',
        expectedResponse: 'Students answer in complete sentences.',
        audioText: 'What are Brinda’s mother, father, grandfather, grandmother and brother wearing? We wear cotton clothes in summer to stay cool.',
        emoji: '👗',
      },
    ],
    bigBookSlides: [
      {
        id: 'tfs-s3-b1',
        title: 'Brinda in Hyderabad (p. 109)',
        word: 'Cotton Frock',
        sentence: 'It is hot in Hyderabad. Brinda is wearing a cotton frock while visiting her grandparents.',
        question: 'Who lives in Hyderabad?',
        teacherNoteKn: 'ಚಿತ್ರದಲ್ಲಿರುವ ಚಾರ್ಮಿನಾರ್, ಆಟೋಗಳು, ತಿಂಡಿ ಅಂಗಡಿ ಮತ್ತು ಕುಟುಂಬದವರ ಬಟ್ಟೆಗಳನ್ನು ಗುರುತಿಸಿ.',
        teacherScriptEn: 'Ask children: Why is Brinda wearing a cotton frock instead of a woollen coat?',
        pdfPage: 4,
        emoji: '🕌',
        isOriginalPdf: true,
      },
    ],
    activityKind: 'summer_winter_clothes',
    activityTitle: 'Sort Clothes: Hot Summer vs Cold Winter!',
    activityInstructions: 'Tap the right season basket for each clothing item and weather word.',
    checkQuestions: [
      {
        id: 'tfs-s3-q1',
        format: 'mcq',
        prompt: 'Which city are Brinda and her family visiting?',
        options: ['Hyderabad', 'Shimla', 'Mysuru', 'Goa'],
        correctAnswer: 'Hyderabad',
        teacherExplanation: 'Page 109: "Brinda and her family are visiting Hyderabad."',
      },
      {
        id: 'tfs-s3-q2',
        format: 'mcq',
        prompt: 'What is Brinda wearing in hot Hyderabad?',
        options: ['A cotton frock', 'A woollen coat', 'A raincoat', 'A scarf'],
        correctAnswer: 'A cotton frock',
        teacherExplanation: 'She wears a light cotton frock to stay cool.',
      },
      {
        id: 'tfs-s3-q3',
        format: 'fill_blank',
        prompt: 'Brinda’s _____ live in Hyderabad.',
        options: ['grandparents', 'teachers', 'farmers', 'monkeys'],
        correctAnswer: 'grandparents',
        teacherExplanation: 'Page 109: "Brinda’s grandparents live there."',
      },
      {
        id: 'tfs-s3-q4',
        format: 'true_false',
        prompt: 'We wear cotton clothes when it is hot in summer.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Light cotton clothes keep our body cool in summer.',
      },
    ],
    revisionSummary: 'Brinda visited her grandparents in hot Hyderabad wearing a cotton frock. Cotton clothes keep us cool during summer.',
    revisionSummaryKn: 'ಬೃಂದಾ ಬಿಸಿಲಿನ ಹೈದರಾಬಾದ್‌ನಲ್ಲಿ ಅಜ್ಜ-ಅಜ್ಜಿಯನ್ನು ನೋಡಲು ಹತ್ತಿಯ ಫ್ರಾಕ್ ಧರಿಸಿ ಹೋದಳು. ಬೇಸಿಗೆಯಲ್ಲಿ ಹತ್ತಿ ಬಟ್ಟೆಗಳು ತಂಪು ನೀಡುತ್ತವೆ.',
  },

  // =========================================================================
  // SESSION 4: WINTER IN SHIMLA & MONSOON PICTURE HUNT (P. 110)
  // =========================================================================
  {
    id: 'tfs-s4',
    sceneNumber: 4,
    title: 'Winter in Shimla & Monsoon Word Hunt',
    titleKn: 'ಶಿಮ್ಲಾದಲ್ಲಿ ಚಳಿಗಾಲ ಮತ್ತು ಮಳೆಗಾಲದ ಪದ ಹುಡುಕಾಟ',
    pagesLabel: 'p. 110',
    durationMinutes: 40,
    contentMode: 'language',
    primaryPdfPage: 5,
    heroImage: TFS_IMAGES.fourSeasonsGarden,
    heroAlt: 'Seasons garden showing weather changes',
    keyWords: ['Prithvi', 'Shimla', 'snow', 'puddle', 'mud', 'house', 'raindrops', 'cat', 'umbrella', 'boat', 'sun'],
    importantSentences: [
      'Prithvi has gone to Shimla. It is cold there.',
      'In winter, we wear woollen caps, scarves, jackets, gloves, and boots.',
      'In the monsoon picture, we see puddle, mud, house, raindrops, cat, umbrella, boat, and sun.',
    ],
    warmUp: {
      type: 'word_detective',
      title: 'Be a Weather Detective!',
      prompt: 'Put on your imaginary detective glasses! Spot warm winter clothes in Shimla and rainy things in the monsoon picture!',
      promptKn: 'ನಿಮ್ಮ ಕಲ್ಪನೆಯ ಪತ್ತೇದಾರಿ ಕನ್ನಡಕ ಹಾಕಿಕೊಳ್ಳಿ! ಶಿಮ್ಲಾದ ಚಳಿಗಾಲದ ಬಟ್ಟೆಗಳು ಮತ್ತು ಮಳೆಗಾಲದ ಚಿತ್ರದ ವಸ್ತುಗಳನ್ನು ಹುಡುಕಿ!',
      actionCue: 'Hold fingers like binoculars around your eyes and look left and right!',
      quickQuestion: 'Where has Prithvi gone in winter?',
      quickAnswer: 'Shimla!',
    },
    teachingSteps: [
      {
        id: 'tfs-s4-st1',
        stepNumber: 1,
        label: 'Read Winter in Shimla (p. 110)',
        teacherInstructionKn: 'ಪೃಥ್ವಿ ಶಿಮ್ಲಾದಲ್ಲಿ ಹಿಮದೊಂದಿಗೆ ಆಡುತ್ತಿರುವ ಚಿತ್ರವನ್ನು ತೋರಿಸಿ ಅವನ ಬೆಚ್ಚಗಿನ ಬಟ್ಟೆಗಳನ್ನು ಹೆಸರಿಸಿ.',
        explainScriptEn: 'Prithvi has gone to Shimla. It is cold there! What is Prithvi wearing? A woollen cap, a warm scarf, a jacket, gloves, and boots. He is playing with snowballs!',
        englishContent: 'Shimla is cold and snowy. Prithvi wears warm woollen clothes.',
        action: 'Pretend to roll and gently toss a soft snowball!',
        expectedResponse: 'Students name cap, scarf, jacket, gloves, boots, snow, house.',
        audioText: 'Prithvi has gone to Shimla. It is cold there. He wears a woollen cap, scarf, jacket, gloves, and boots.',
        emoji: '⛄',
      },
      {
        id: 'tfs-s4-st2',
        stepNumber: 2,
        label: 'Monsoon Picture Hunt — 11 Words (p. 110)',
        teacherInstructionKn: 'ಮಳೆಗಾಲದ ಚಿತ್ರದಲ್ಲಿ ಕಾಣಿಸುವ 8 ಪದಗಳನ್ನು ವೃತ್ತ ಮಾಡಿ ಮತ್ತು ಕಾಣಿಸದ 3 ಪದಗಳನ್ನು (pot, roses, mat) ಗುರುತಿಸಿ.',
        explainScriptEn: 'Look closely at the monsoon picture! Can you find puddle, mud, house, raindrops, cat, umbrella, boat, and sun? Are pot, roses, or mat in the picture? No!',
        englishContent: 'Seen (8): puddle, mud, house, raindrops, cat, umbrella, boat, sun. Not seen (3): pot, roses, mat.',
        action: 'Point to each item on the PDF page as children call Yes or No!',
        expectedResponse: 'Students correctly circle all 8 monsoon items.',
        audioText: 'Find the words in the monsoon picture: puddle, mud, house, raindrops, cat, umbrella, boat, and sun.',
        emoji: '🔍',
      },
    ],
    bigBookSlides: [
      {
        id: 'tfs-s4-b1',
        title: 'Shimla Winter & Monsoon Hunt (p. 110)',
        word: 'Shimla · Monsoon',
        sentence: 'Prithvi wears woollens in snowy Shimla. Below, circle the 8 things hiding in the monsoon picture!',
        question: 'Which 3 words in the circle are NOT in the monsoon picture?',
        teacherNoteKn: 'pot, roses, mat ಎಂಬ ಮೂರು ಪದಗಳು ಚಿತ್ರದಲ್ಲಿ ಇಲ್ಲ ಎಂದು ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ.',
        teacherScriptEn: 'Check the smiling sun in the top-left corner and the tiny paper boat in the puddle!',
        pdfPage: 5,
        emoji: '⛵',
        isOriginalPdf: true,
      },
    ],
    activityKind: 'monsoon_word_hunt',
    activityTitle: 'Circle the 8 Words in the Monsoon Picture!',
    activityInstructions: 'Tap EVERY word that you can actually see in the Monsoon picture on page 110. Leave out the 3 words that are NOT in the picture!',
    checkQuestions: [
      {
        id: 'tfs-s4-q1',
        format: 'mcq',
        prompt: 'Where has Prithvi gone on page 110?',
        options: ['Shimla', 'Hyderabad', 'Chennai', 'Jaipur'],
        correctAnswer: 'Shimla',
        teacherExplanation: 'Page 110: "Prithvi has gone to Shimla. It is cold there."',
      },
      {
        id: 'tfs-s4-q2',
        format: 'mcq',
        prompt: 'Which animal is running through the puddle in the monsoon picture?',
        options: ['A cat', 'A dog', 'A cow', 'A monkey'],
        correctAnswer: 'A cat',
        teacherExplanation: 'A wet, happy cat splashes through the puddle next to the boy!',
      },
      {
        id: 'tfs-s4-q3',
        format: 'mcq',
        prompt: 'Which word is NOT seen in the monsoon picture on page 110?',
        options: ['roses', 'umbrella', 'boat', 'puddle'],
        correctAnswer: 'roses',
        teacherExplanation: 'Pot, roses, and mat are not in the monsoon picture.',
      },
      {
        id: 'tfs-s4-q4',
        format: 'yes_no',
        prompt: 'Is there a paper boat floating in the puddle?',
        options: ['Yes', 'No'],
        correctAnswer: 'Yes',
        teacherExplanation: 'Look at the bottom-left of the monsoon picture — a yellow-and-red paper boat!',
      },
    ],
    revisionSummary: 'We visited cold Shimla with Prithvi and circled the 8 hidden items in the monsoon picture: puddle, mud, house, raindrops, cat, umbrella, boat, and sun.',
    revisionSummaryKn: 'ಶಿಮ್ಲಾದ ಚಳಿಗಾಲದಲ್ಲಿ ಪೃಥ್ವಿಯನ್ನು ನೋಡಿದೆವು ಮತ್ತು ಮಳೆಗಾಲದ ಚಿತ್ರದಲ್ಲಿನ 8 ವಸ್ತುಗಳನ್ನು ಹುಡುಕಿ ಗುರುತಿಸಿದೆವು.',
  },

  // =========================================================================
  // SESSION 5: CLOTHES WE WEAR & A PAPER HAT (PP. 111–112)
  // =========================================================================
  {
    id: 'tfs-s5',
    sceneNumber: 5,
    title: 'Clothes We Wear & Making a Paper Hat',
    titleKn: 'ನಾವು ಧರಿಸುವ ಬಟ್ಟೆಗಳು ಮತ್ತು ಕಾಗದದ ಟೋಪಿ',
    pagesLabel: 'pp. 111–112',
    durationMinutes: 40,
    contentMode: 'language',
    primaryPdfPage: 6,
    heroImage: TFS_IMAGES.pictureTimeNature,
    heroAlt: 'Children enjoying outdoor weather activity',
    keyWords: ['sari', 'dhoti-kurta', 'shirt', 'cap', 'frock', 'pants', 'salwar suit', 't-shirt', 'lungi-angavastram', 'paper hat'],
    importantSentences: [
      'We wear clothes like sari, dhoti-kurta, shirt, cap, frock, pants, salwar suit, t-shirt, and lungi-angavastram.',
      'We can fold an A4 paper step by step to make a fun paper hat!',
    ],
    warmUp: {
      type: 'clothes_tap',
      title: 'Point to What You Wear!',
      prompt: 'Look at your shirt, frock, pants, or cap! Tap your shoulder if you know its name in English.',
      promptKn: 'ನಿಮ್ಮ ಅಂಗಿ, ಫ್ರಾಕ್, ಪ್ಯಾಂಟ್ ಅಥವಾ ಟೋಪಿಯನ್ನು ನೋಡಿ! ಅದರ ಇಂಗ್ಲಿಷ್ ಹೆಸರು ಗೊತ್ತಿದ್ದರೆ ಭುಜ ತಟ್ಟಿಕೊಳ್ಳಿ.',
      actionCue: 'Touch shirt, point to trousers/frock, and salute like wearing a paper hat!',
      quickQuestion: 'Which shape does a paper hat look like from the front?',
      quickAnswer: 'A triangle!',
    },
    teachingSteps: [
      {
        id: 'tfs-s5-st1',
        stepNumber: 1,
        label: 'Name All 9 Clothes (p. 111)',
        teacherInstructionKn: 'ಪುಟ 111 ರಲ್ಲಿರುವ ಎಲ್ಲಾ 9 ಬಟ್ಟೆಗಳ ಹೆಸರುಗಳನ್ನು ಚಿತ್ರ ತೋರಿಸಿ ಸ್ಪಷ್ಟವಾಗಿ ಓದಿಸಿ.',
        explainScriptEn: 'Say them with me: sari, dhoti-kurta, shirt, cap, frock, pants, salwar suit, t-shirt, lungi-angavastram!',
        englishContent: 'Traditional & everyday Indian clothes — 9 clear picture words.',
        action: 'Chant each word clearly with a clap between each item.',
        expectedResponse: 'Students identify and pronounce all 9 clothes names.',
        audioText: 'Sari, dhoti-kurta, shirt, cap, frock, pants, salwar suit, t-shirt, and lungi-angavastram.',
        emoji: '👕',
      },
      {
        id: 'tfs-s5-st2',
        stepNumber: 2,
        label: 'Fold A Paper Hat (p. 112)',
        teacherInstructionKn: 'A4 ಕಾಗದವನ್ನು ತೆಗೆದುಕೊಂಡು ಹಂತ (a) ದಿಂದ (f) ವರೆಗೆ ಮಡಚಿ ಮಕ್ಕಳಿಂದ ಟೋಪಿ ಮಾಡಿಸಿ.',
        explainScriptEn: 'Take an A4 paper. Fold it lengthwise, fold again, open and bring the corners to the centre, fold both lower flaps upward — and wear your paper hat!',
        englishContent: 'Step-by-step paper folding develops listening and fine motor skills.',
        action: 'Demonstrate each fold slowly in the air; kids wear their finished hats!',
        expectedResponse: 'Students sequence the 6 steps and proudly wear/draw their paper hat.',
        audioText: 'Take an A4 paper. Fold it lengthwise. Fold again. Bring the corners to the centre. Fold both lower flaps upward. Your paper hat is ready!',
        emoji: '👒',
      },
    ],
    bigBookSlides: [
      {
        id: 'tfs-s5-b1',
        title: 'Clothes We Wear (p. 111)',
        word: '9 Clothes',
        sentence: 'Sari, dhoti-kurta, shirt, cap, frock, pants, salwar suit, t-shirt, and lungi-angavastram.',
        question: 'Which clothes do people in your family wear?',
        teacherNoteKn: 'ಭಾರತೀಯ ಸಂಪ್ರದಾಯದ ವಿವಿಧ ಬಟ್ಟೆಗಳ ಹೆಸರುಗಳನ್ನು ಗೌರವದಿಂದ ಮತ್ತು ಸಂತೋಷದಿಂದ ಹೇಳಿಸಿ.',
        teacherScriptEn: 'Ask: Which one do we wear on our head? (Cap!)',
        pdfPage: 6,
        emoji: '🥻',
        isOriginalPdf: true,
      },
      {
        id: 'tfs-s5-b2',
        title: 'A Paper Hat (p. 112)',
        word: 'Steps a–f',
        sentence: 'Follow steps a to f to fold a paper hat, then put on your hat and have fun!',
        question: 'What size paper do we use first?',
        teacherNoteKn: 'ಕಾಗದ ಮಡಚುವಾಗ ಪ್ರತಿ ಹಂತದ ನಂತರ ನಿಂತು ಎಲ್ಲಾ ಮಕ್ಕಳಿಗೆ ಸಹಾಯ ಮಾಡಿ.',
        teacherScriptEn: 'Say: "Fold it gently with your thumb and fingers!"',
        pdfPage: 7,
        emoji: '🎨',
        isOriginalPdf: true,
      },
    ],
    activityKind: 'paper_hat_and_clothes',
    activityTitle: 'Clothes Quiz, Paper Hat Steps & Drawing Pad',
    activityInstructions: 'Identify clothes, tap the Paper Hat steps in order, and draw & colour your own fun season hat!',
    checkQuestions: [
      {
        id: 'tfs-s5-q1',
        format: 'mcq',
        prompt: 'Which item from page 111 do we wear on our head?',
        options: ['cap', 'pants', 'sari', 'shirt'],
        correctAnswer: 'cap',
        teacherExplanation: 'A cap keeps the sun off our head!',
      },
      {
        id: 'tfs-s5-q2',
        format: 'mcq',
        prompt: 'Which traditional South Indian outfit is named on page 111?',
        options: ['lungi-angavastram', 'raincoat', 'sweater', 'gloves'],
        correctAnswer: 'lungi-angavastram',
        teacherExplanation: 'Page 111 shows lungi-angavastram in the bottom-right box.',
      },
      {
        id: 'tfs-s5-q3',
        format: 'mcq',
        prompt: 'What do we take first to make a paper hat on page 112?',
        options: ['An A4 size paper', 'A plastic bag', 'A leaf', 'A stone'],
        correctAnswer: 'An A4 size paper',
        teacherExplanation: 'First step: "Take an A4 size paper."',
      },
      {
        id: 'tfs-s5-q4',
        format: 'true_false',
        prompt: 'To make the paper hat, we fold both lower flaps upward.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! Folding both lower flaps upward finishes the paper hat.',
      },
    ],
    revisionSummary: 'We learned 9 clothes names from page 111 and folded a fun paper hat step by step from page 112.',
    revisionSummaryKn: 'ನಾವು 9 ಬಟ್ಟೆಗಳ ಹೆಸರುಗಳನ್ನು ಕಲಿತೆವು ಮತ್ತು ಪುಟ 112 ರಂತೆ ಹಂತ ಹಂತವಾಗಿ ಕಾಗದದ ಟೋಪಿ ಮಾಡಿದೆವು.',
  },

  // =========================================================================
  // SESSION 6: PITTER PATTER, RAIN & SEASON WORD BANK (PP. 113–114)
  // =========================================================================
  {
    id: 'tfs-s6',
    sceneNumber: 6,
    title: 'Pitter Patter, Rain & Season Word Bank',
    titleKn: 'ಪಿಟ್ಟರ್ ಪ್ಯಾಟರ್, ಮಳೆ ಮತ್ತು ಋತುಗಳ ಪದಕೋಶ',
    pagesLabel: 'pp. 113–114',
    durationMinutes: 40,
    contentMode: 'poem',
    primaryPdfPage: 8,
    heroImage: TFS_IMAGES.anandiRainbow,
    heroAlt: 'Monsoon rain and bright rainbow sky',
    keyWords: ['thunder', 'pitter patter', 'raindrops', 'grass', 'trees', 'rooftops', 'holidays', 'woolen cap', 'new leaves', 'colourful', 'umbrella', 'clouds'],
    importantSentences: [
      'I hear thunder, I hear thunder, Oh don’t you? Pitter patter raindrops, I am wet through.',
      'Rain on the green grass, Rain on the trees, Rain on the rooftops, And rain on me.',
      'Season words — Summer: hot, holidays · Winter: cold, woolen cap · Spring: new leaves, colourful · Monsoon: umbrella, clouds.',
    ],
    warmUp: {
      type: 'rain_music',
      title: 'Make a Rain Storm with Your Hands!',
      prompt: 'Rub palms for gentle breeze, snap fingers for raindrops, clap softly for bigger drops, and drum knees for thunder!',
      promptKn: 'ಗಾಳಿಗೆ ಅಂಗೈ ಉಜ್ಜಿ, ಮಳೆಹನಿಗೆ ಬೆರಳು ಚಿಟಿಕೆ ಹೊಡೆಯಿರಿ, ಗುಡುಗಿಗೆ ತೊಡೆಯ ಮೇಲೆ ಮೆತ್ತಗೆ ತಟ್ಟಿ!',
      actionCue: 'Lead the class from quiet drizzle to gentle thunder and back to calm!',
      quickQuestion: 'What sound do raindrops make in our poem?',
      quickAnswer: 'Pitter patter!',
    },
    teachingSteps: [
      {
        id: 'tfs-s6-st1',
        stepNumber: 1,
        label: 'Sing Pitter Patter & Rain (p. 113)',
        teacherInstructionKn: 'ಕಿವಿಯ ಹತ್ತಿರ ಕೈ ಇಟ್ಟು ಗುಡುಗು ಕೇಳುವಂತೆ "Pitter Patter" ಮತ್ತು ಮಳೆಯಂತೆ ಕೈ ಬೀಸುತ್ತಾ "Rain" ಪದ್ಯ ಹಾಡಿಸಿ.',
        explainScriptEn: 'I hear thunder, I hear thunder, oh don’t you? Pitter patter raindrops, I am wet through! Rain on the green grass, rain on the trees, rain on the rooftops, and rain on me!',
        englishContent: 'Two joyful monsoon poems full of rhythm and nature words.',
        action: 'Cup hand to ear for thunder; tap fingers on desk for pitter patter; point down, up, roof, and self!',
        expectedResponse: 'Students sing both poems joyfully with actions.',
        audioText: 'I hear thunder, I hear thunder, oh don’t you? Pitter patter raindrops, I am wet through. Rain on the green grass, rain on the trees, rain on the rooftops, and rain on me.',
        emoji: '⛈️',
      },
      {
        id: 'tfs-s6-st2',
        stepNumber: 2,
        label: 'Build the 4-Season Word Bank (p. 114)',
        teacherInstructionKn: 'ಬೇಸಿಗೆ, ಚಳಿಗಾಲ, ವಸಂತ ಮತ್ತು ಮಳೆಗಾಲಕ್ಕೆ ತಕ್ಕ ಪದಗಳನ್ನು ಬೋರ್ಡ್‌ನಲ್ಲಿ ಬರೆದು ಮಕ್ಕಳಿಂದ ಓದಿಸಿ.',
        explainScriptEn: 'Summer brings hot days, holidays, mango, and ice cream! Winter brings cold days, woolen cap, and campfire! Spring brings new leaves, colourful flowers, and butterflies! Monsoon brings umbrella, clouds, and paper boats!',
        englishContent: 'Sort descriptive words into Summer, Winter, Spring, and Monsoon.',
        action: 'Add children’s own local season words to each box.',
        expectedResponse: 'Students group 2–3 words into every season.',
        audioText: 'Summer: hot, holidays. Winter: cold, woolen cap. Spring: new leaves, colourful. Monsoon: umbrella, clouds.',
        emoji: '📝',
      },
    ],
    bigBookSlides: [
      {
        id: 'tfs-s6-b1',
        title: 'Pitter Patter & Rain (p. 113)',
        word: 'Thunder · Rain',
        sentence: 'Pitter patter raindrops! Rain on the green grass, trees, rooftops, and on me!',
        question: 'Name 3 places where the rain falls in the poem "Rain".',
        teacherNoteKn: 'ಹುಲ್ಲು (grass), ಮರಗಳು (trees), ಮನೆಯ ಚಾವಣಿ (rooftops) ಎಂದು ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ.',
        teacherScriptEn: 'Sing with soft claps for "pitter patter"!',
        pdfPage: 8,
        emoji: '🌧️',
        isOriginalPdf: true,
      },
      {
        id: 'tfs-s6-b2',
        title: 'Let us write — Season Word Bank (p. 114)',
        word: '4 Seasons',
        sentence: 'Summer: hot, holidays · Winter: cold, woolen cap · Spring: new leaves, colourful · Monsoon: umbrella, clouds.',
        question: 'Which season gives us new leaves and colourful butterflies?',
        teacherNoteKn: 'ಪುಟ 114 ರ ನಾಲ್ಕು ಬಣ್ಣದ ಪೆಟ್ಟಿಗೆಗಳನ್ನು ತೋರಿಸಿ ಮಕ್ಕಳಿಂದ ಹೊಸ ಪದಗಳನ್ನು ಸೇರಿಸಿ.',
        teacherScriptEn: 'Ask: What yummy fruit comes in summer? (Mango!)',
        pdfPage: 9,
        emoji: '🦋',
        isOriginalPdf: true,
      },
    ],
    activityKind: 'season_word_bank',
    activityTitle: 'Sort Every Word into Its Season Box!',
    activityInstructions: 'Tap the right season box (Summer, Winter, Spring, or Monsoon) for each word from page 114.',
    checkQuestions: [
      {
        id: 'tfs-s6-q1',
        format: 'mcq',
        prompt: 'What do I hear in the first line of "Pitter Patter"?',
        options: ['thunder', 'music', 'a bell', 'a lion'],
        correctAnswer: 'thunder',
        teacherExplanation: 'Page 113: "I hear thunder, I hear thunder, oh don’t you?"',
      },
      {
        id: 'tfs-s6-q2',
        format: 'mcq',
        prompt: 'Which word belongs to the "Winter" box on page 114?',
        options: ['woolen cap', 'holidays', 'new leaves', 'umbrella'],
        correctAnswer: 'woolen cap',
        teacherExplanation: 'Page 114 Winter words: cold, woolen cap.',
      },
      {
        id: 'tfs-s6-q3',
        format: 'mcq',
        prompt: 'Which word belongs to the "Spring" box on page 114?',
        options: ['new leaves', 'clouds', 'hot', 'cold'],
        correctAnswer: 'new leaves',
        teacherExplanation: 'Page 114 Spring words: new leaves, colourful.',
      },
      {
        id: 'tfs-s6-q4',
        format: 'fill_blank',
        prompt: 'Rain on the green grass, rain on the trees, rain on the _____.',
        options: ['rooftops', 'desks', 'shoes', 'books'],
        correctAnswer: 'rooftops',
        teacherExplanation: 'Page 113: "Rain on the rooftops, and rain on me."',
      },
    ],
    revisionSummary: 'We sang "Pitter Patter" and "Rain" and built a colourful word bank for Summer, Winter, Spring, and Monsoon!',
    revisionSummaryKn: '"Pitter Patter" ಮತ್ತು "Rain" ಹಾಡುಗಳನ್ನು ಹಾಡಿ, ನಾಲ್ಕೂ ಋತುಗಳಿಗೆ ತಕ್ಕ ಪದಕೋಶವನ್ನು ರಚಿಸಿದೆವು!',
  },
];
