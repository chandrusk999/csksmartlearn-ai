import imgAnandiRainbow from '../assets/images/c1_eng_anandi_rainbow_1797344659695.jpg';
import imgAnandiPainting from '../assets/images/c1_eng_anandi_painting_1797492132246.jpg';
import imgFourSeasons from '../assets/images/c1_eng_four_seasons_1797426823581.jpg';
import imgFourSeasonsGarden from '../assets/images/eng_four_seasons_garden_1797560629005.jpg';

export const AR_TEXTBOOK_PDF_URL = '/assets/aistudio/aemr109_2b036ce7.pdf';

export const AR_IMAGES = {
  anandiRainbow: imgAnandiRainbow,
  anandiPainting: imgAnandiPainting,
  fourSeasons: imgFourSeasons,
  fourSeasonsGarden: imgFourSeasonsGarden,
} as const;

export type ArActivityKind =
  | 'story_recall_rainbow'
  | 'paint_seven_colours'
  | 'cloud_sky_draw'
  | 'about_me_indian_flag';

export interface ArTeachingStep {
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

export interface ArBigBookSlide {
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

export interface ArCheckQuestion {
  id: string;
  format: 'mcq' | 'true_false' | 'fill_blank' | 'yes_no';
  prompt: string;
  promptKn?: string;
  options?: string[];
  correctAnswer: string;
  teacherExplanation: string;
  hint?: string;
}

export interface ArWarmUp {
  type: string;
  title: string;
  prompt: string;
  promptKn: string;
  actionCue: string;
  quickQuestion?: string;
  quickAnswer?: string;
}

export interface ArSceneData {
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
  warmUp: ArWarmUp;
  teachingSteps: ArTeachingStep[];
  bigBookSlides: ArBigBookSlide[];
  activityKind: ArActivityKind;
  activityTitle: string;
  activityInstructions: string;
  checkQuestions: ArCheckQuestion[];
  revisionSummary: string;
  revisionSummaryKn: string;
}

export const AR_SCENES: ArSceneData[] = [
  // =========================================================================
  // SESSION 1: ANANDI'S DREAM & THE BRIGHT RAINBOW (P. 115)
  // =========================================================================
  {
    id: 'ar-s1',
    sceneNumber: 1,
    title: 'Anandi’s Dream & the Bright Rainbow',
    titleKn: 'ಆನಂದಿಯ ಕನಸು ಮತ್ತು ಪ್ರಕಾಶಮಾನ ಕಾಮನಬಿಲ್ಲು',
    pagesLabel: 'p. 115',
    durationMinutes: 40,
    contentMode: 'story',
    primaryPdfPage: 1,
    heroImage: AR_IMAGES.anandiRainbow,
    heroAlt: 'Anandi looking out her window at a bright rainbow with Milli her cat',
    keyWords: ['rain', 'asleep', 'dreaming', 'rainbow', 'window', 'sky', 'garden', 'Milli', 'paint'],
    importantSentences: [
      'It was raining outside.',
      'Anandi was fast asleep dreaming of rainbows.',
      'She woke up to look out of her window.',
      'There was a huge, bright rainbow across a clear blue sky.',
      'Anandi ran out to the garden with Milli, her favourite cat.',
      'Anandi loved to draw and paint. Today, she wanted to paint the flowers of her garden with the colours of the rainbow.',
    ],
    warmUp: {
      type: 'rainbow_arch',
      title: 'Draw a Giant Rainbow in the Air!',
      prompt: 'Stretch both arms wide and draw a huge curved rainbow across the classroom sky!',
      promptKn: 'ಎರಡೂ ಕೈಗಳನ್ನು ಚಾಚಿ ಆಕಾಶದಲ್ಲಿ ದೊಡ್ಡ ಕಾಮನಬಿಲ್ಲನ್ನು ಬಿಡಿಸಿದಂತೆ ಅಭಿನಯಿಸಿ!',
      actionCue: 'Sweep arms in a big arc from left to right and smile bright!',
      quickQuestion: 'Who is Anandi’s favourite cat?',
      quickAnswer: 'Milli!',
    },
    teachingSteps: [
      {
        id: 'ar-s1-st1',
        stepNumber: 1,
        label: 'Read Part 1 — Waking Up (p. 115)',
        teacherInstructionKn: 'ಹೊರಗೆ ಮಳೆ ಬರುತ್ತಿದ್ದಾಗ ಆನಂದಿ ಕಾಮನಬಿಲ್ಲಿನ ಕನಸು ಕಾಣುತ್ತಾ ಮಲಗಿದ್ದು, ಎದ್ದು ಕಿಟಕಿಯಿಂದ ನೋಡಿದ ಭಾಗವನ್ನು ಓದಿಸಿ.',
        explainScriptEn: 'It was raining outside. Anandi was fast asleep dreaming of rainbows. She woke up to look out of her window. There was a huge, bright rainbow across a clear blue sky!',
        englishContent: 'Anandi woke up to see a huge, bright rainbow across a clear blue sky.',
        action: 'Pretend to sleep, wake up stretching, then point excitedly toward the sky!',
        expectedResponse: 'Students notice the rainbow and smiling sun outside Anandi’s window.',
        audioText: 'It was raining outside. Anandi was fast asleep dreaming of rainbows. She woke up to look out of her window. There was a huge, bright rainbow across a clear blue sky.',
        emoji: '🌈',
      },
      {
        id: 'ar-s1-st2',
        stepNumber: 2,
        label: 'Read Part 2 — Into the Garden with Milli (p. 115)',
        teacherInstructionKn: 'ಆನಂದಿ ತನ್ನ ನೆಚ್ಚಿನ ಬೆಕ್ಕು ಮಿಲ್ಲಿಯೊಂದಿಗೆ ತೋಟಕ್ಕೆ ಓಡಿ, ಹೂವುಗಳಿಗೆ ಬಣ್ಣ ಬಳಿಯಲು ಬಯಸಿದ ಭಾಗವನ್ನು ವಿವರಿಸಿ.',
        explainScriptEn: 'Anandi ran out to the garden with Milli, her favourite cat. Anandi loved to draw and paint. Today, she wanted to paint the flowers of her garden with the colours of the rainbow!',
        englishContent: 'Milli is Anandi’s favourite cat. Anandi loves to draw and paint.',
        action: 'Pretend to run happily holding a paintbrush!',
        expectedResponse: 'Students repeat Milli’s name and say what Anandi loves doing.',
        audioText: 'Anandi ran out to the garden with Milli, her favourite cat. Anandi loved to draw and paint. Today, she wanted to paint the flowers of her garden with the colours of the rainbow.',
        emoji: '🐱',
      },
    ],
    bigBookSlides: [
      {
        id: 'ar-s1-b1',
        title: 'Anandi’s Rainbow — Story Beginning (p. 115)',
        word: 'Rainbow · Milli',
        sentence: 'Anandi woke up to see a huge, bright rainbow across a clear blue sky, then ran to the garden with Milli, her favourite cat.',
        question: 'What did Anandi love to do?',
        teacherNoteKn: 'ಪುಟ 115 ರಲ್ಲಿರುವ ಮಿಲ್ಲಿ ಬೆಕ್ಕು, ಆನಂದಿಯ ಬ್ರಷ್ ಮತ್ತು ತೋಟದ ಹೂವುಗಳನ್ನು ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ.',
        teacherScriptEn: 'Ask: Have you ever dreamed of something colourful like a rainbow?',
        pdfPage: 1,
        emoji: '🌈',
        isOriginalPdf: true,
      },
    ],
    activityKind: 'story_recall_rainbow',
    activityTitle: 'Tap & Check Anandi’s Rainbow Story!',
    activityInstructions: 'Read each sentence clue and pick the right answer from page 115.',
    checkQuestions: [
      {
        id: 'ar-s1-q1',
        format: 'mcq',
        prompt: 'What was Anandi dreaming of while fast asleep?',
        options: ['Rainbows', 'Cars', 'Trains', 'Kites'],
        correctAnswer: 'Rainbows',
        teacherExplanation: 'Page 115: "Anandi was fast asleep dreaming of rainbows."',
      },
      {
        id: 'ar-s1-q2',
        format: 'mcq',
        prompt: 'What is the name of Anandi’s favourite cat?',
        options: ['Milli', 'Lilly', 'Kitty', 'Dolly'],
        correctAnswer: 'Milli',
        teacherExplanation: 'Page 115: "with Milli, her favourite cat."',
      },
      {
        id: 'ar-s1-q3',
        format: 'mcq',
        prompt: 'Where did Anandi run with Milli?',
        options: ['To the garden', 'To the market', 'To school', 'To the shop'],
        correctAnswer: 'To the garden',
        teacherExplanation: 'She ran out to the garden with her paintbrush!',
      },
      {
        id: 'ar-s1-q4',
        format: 'true_false',
        prompt: 'Anandi loved to draw and paint.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! She wanted to paint the garden flowers with rainbow colours.',
      },
    ],
    revisionSummary: 'After the rain, Anandi woke up to a bright rainbow and ran to the garden with her cat Milli to paint the flowers.',
    revisionSummaryKn: 'ಮಳೆಯ ನಂತರ ಆನಂದಿ ಕಾಮನಬಿಲ್ಲನ್ನು ನೋಡಿ, ತನ್ನ ಬೆಕ್ಕು ಮಿಲ್ಲಿಯೊಂದಿಗೆ ಹೂವುಗಳಿಗೆ ಬಣ್ಣ ಬಳಿಯಲು ತೋಟಕ್ಕೆ ಓಡಿದಳು.',
  },

  // =========================================================================
  // SESSION 2: PAINTING WITH THE 7 RAINBOW COLOURS (P. 116)
  // =========================================================================
  {
    id: 'ar-s2',
    sceneNumber: 2,
    title: 'Painting with the 7 Rainbow Colours',
    titleKn: 'ಕಾಮನಬಿಲ್ಲಿನ 7 ಬಣ್ಣಗಳೊಂದಿಗೆ ಚಿತ್ರಕಲೆ',
    pagesLabel: 'p. 116',
    durationMinutes: 40,
    contentMode: 'story',
    primaryPdfPage: 2,
    heroImage: AR_IMAGES.anandiPainting,
    heroAlt: 'Anandi painting garden flowers with the colours of the rainbow',
    keyWords: ['violet', 'indigo', 'blue', 'green', 'yellow', 'orange', 'red', 'Sun', 'bright', 'leaves'],
    importantSentences: [
      'She coloured one flower with violet, and another with the indigo of the rainbow.',
      'One with the blue and leaves with the green.',
      'One with orange. One with red.',
      'But she left the yellow so that the Sun may look bright and gay.',
      'And lo! There were beautiful flowers all over the garden. The Sun was up there shining in its yellow glory.',
      'After giving colours to the flowers and the Sun, the rainbow was gone.',
    ],
    warmUp: {
      type: 'colour_spot',
      title: 'Touch Something Colourful!',
      prompt: 'Look around our classroom! Point to something red, something blue, something green, and something yellow!',
      promptKn: 'ತರಗತಿಯಲ್ಲಿ ಕೆಂಪು, ನೀಲಿ, ಹಸಿರು ಮತ್ತು ಹಳದಿ ಬಣ್ಣದ ವಸ್ತುಗಳನ್ನು ತೋರಿಸಿ!',
      actionCue: 'Point quickly and cheer the colour name aloud!',
      quickQuestion: 'Which colour did Anandi leave for the Sun?',
      quickAnswer: 'Yellow!',
    },
    teachingSteps: [
      {
        id: 'ar-s2-st1',
        stepNumber: 1,
        label: 'Name All 7 Rainbow Colours (VIBGYOR)',
        teacherInstructionKn: 'violet, indigo, blue, green, yellow, orange, red — ಈ ಏಳು ಬಣ್ಣಗಳನ್ನು ಬೆರಳು ಎಣಿಸುತ್ತಾ ಓದಿಸಿ.',
        explainScriptEn: 'Violet, indigo, blue, green, yellow, orange, and red! Anandi coloured flowers violet, indigo, blue, orange, and red — and she painted the leaves green!',
        englishContent: '7 colours of the rainbow: violet, indigo, blue, green, yellow, orange, red.',
        action: 'Count all 7 colours on fingers from left to right!',
        expectedResponse: 'Students chant all 7 rainbow colours smoothly.',
        audioText: 'Violet, indigo, blue, green, yellow, orange, and red. These are the seven colours of the rainbow!',
        emoji: '🎨',
      },
      {
        id: 'ar-s2-st2',
        stepNumber: 2,
        label: 'Why Did She Leave Yellow? (p. 116)',
        teacherInstructionKn: 'ಆನಂದಿ ಹಳದಿ ಬಣ್ಣವನ್ನು ಏಕೆ ಬಿಟ್ಟಳು ಎಂದು ಮಕ್ಕಳನ್ನು ಕೇಳಿ — ಸೂರ್ಯ ಪ್ರಕಾಶಮಾನವಾಗಿ ಹೊಳೆಯಲಿ ಎಂದು!',
        explainScriptEn: 'But she left the yellow so that the Sun may look bright and gay! After giving colours to the flowers and the Sun, the rainbow was gone!',
        englishContent: 'Anandi left yellow for the Sun so it could shine bright in its yellow glory.',
        action: 'Spread fingers like bright yellow sun rays and smile!',
        expectedResponse: 'Students answer: "She left yellow for the Sun!"',
        audioText: 'She left the yellow so that the Sun may look bright and gay. After giving colours to the flowers and the Sun, the rainbow was gone.',
        emoji: '🌞',
      },
    ],
    bigBookSlides: [
      {
        id: 'ar-s2-b1',
        title: 'Painting Flowers & Leaving Yellow (p. 116)',
        word: 'VIBGYOR',
        sentence: 'Anandi painted flowers violet, indigo, blue, orange, and red; leaves green; and left yellow for the bright shining Sun!',
        question: 'Which part of the garden did Anandi paint green?',
        teacherNoteKn: 'ಚಿತ್ರದಲ್ಲಿ ಹಸಿರು ಎಲೆಗಳು ಮತ್ತು ಹಳದಿಯಾಗಿ ಹೊಳೆಯುತ್ತಿರುವ ಸೂರ್ಯನನ್ನು ತೋರಿಸಿ.',
        teacherScriptEn: 'Notice how happy Milli, the birds, and the butterflies look at the end!',
        pdfPage: 2,
        emoji: '🌻',
        isOriginalPdf: true,
      },
    ],
    activityKind: 'paint_seven_colours',
    activityTitle: 'Paint Anandi’s Garden & Leave Yellow for the Sun!',
    activityInstructions: 'Pick the exact rainbow colour for each flower, the leaves, and the shining Sun on page 116!',
    checkQuestions: [
      {
        id: 'ar-s2-q1',
        format: 'mcq',
        prompt: 'Which colour did Anandi use for the leaves?',
        options: ['Green', 'Violet', 'Indigo', 'Red'],
        correctAnswer: 'Green',
        teacherExplanation: 'Page 116: "One with the blue and leaves with the green."',
      },
      {
        id: 'ar-s2-q2',
        format: 'mcq',
        prompt: 'Which colour did Anandi leave for the Sun?',
        options: ['Yellow', 'Blue', 'Violet', 'Orange'],
        correctAnswer: 'Yellow',
        teacherExplanation: 'So that the Sun may look bright and gay!',
      },
      {
        id: 'ar-s2-q3',
        format: 'mcq',
        prompt: 'How many colours are in a rainbow?',
        options: ['7', '3', '5', '10'],
        correctAnswer: '7',
        teacherExplanation: 'Violet, indigo, blue, green, yellow, orange, and red — 7 colours!',
      },
      {
        id: 'ar-s2-q4',
        format: 'true_false',
        prompt: 'After giving colours to the flowers and the Sun, the rainbow was gone.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! That is the sweet ending of Anandi’s Rainbow.',
      },
    ],
    revisionSummary: 'Anandi painted the flowers violet, indigo, blue, orange, and red, the leaves green, and left yellow for the shining Sun!',
    revisionSummaryKn: 'ಆನಂದಿ ಹೂವುಗಳಿಗೆ ನೇರಳೆ, ಇಂಡಿಗೊ, ನೀಲಿ, ಕಿತ್ತಳೆ, ಕೆಂಪು; ಎಲೆಗಳಿಗೆ ಹಸಿರು ಬಣ್ಣ ಬಳಿದು ಸೂರ್ಯನಿಗಾಗಿ ಹಳದಿ ಬಣ್ಣ ಬಿಟ್ಟಳು!',
  },

  // =========================================================================
  // SESSION 3: LOOKING AT THE SKY & CLOUD SHAPES (P. 117)
  // =========================================================================
  {
    id: 'ar-s3',
    sceneNumber: 3,
    title: 'Looking at the Sky & Cloud Shapes',
    titleKn: 'ಆಕಾಶ ನೋಡೋಣ ಮತ್ತು ಮೋಡದ ಆಕಾರಗಳು',
    pagesLabel: 'p. 117',
    durationMinutes: 40,
    contentMode: 'language',
    primaryPdfPage: 3,
    heroImage: AR_IMAGES.fourSeasonsGarden,
    heroAlt: 'Bright sky and colourful garden scene',
    keyWords: ['sunrise', 'sunset', 'night', 'clouds', 'shapes', 'orange', 'pink', 'stars'],
    importantSentences: [
      'Have you seen a rainbow? When and where did you see it?',
      'What is the colour of the sky during sunrise and sunset?',
      'Look at the clouds — what shapes do you see? Draw what you see in the clouds!',
      'Watch the sky at sunrise, sunset, and at night.',
    ],
    warmUp: {
      type: 'sky_imagination',
      title: 'Imagine Shapes in the Clouds!',
      prompt: 'Close your eyes for 3 seconds and picture a fluffy white cloud! Does it look like a rabbit, a boat, or a flower?',
      promptKn: '3 ಸೆಕೆಂಡ್ ಕಣ್ಣು ಮುಚ್ಚಿ ಬಿಳಿ ಮೋಡವನ್ನು ಕಲ್ಪಿಸಿಕೊಳ್ಳಿ! ಅದು ಮೊಲ, ದೋಣಿ ಅಥವಾ ಹೂವಿನಂತೆ ಕಾಣುತ್ತದೆಯೇ?',
      actionCue: 'Stretch softly like a drifting cloud floating across the sky!',
      quickQuestion: 'What colours often appear in the sky at sunrise and sunset?',
      quickAnswer: 'Orange, pink, red, and yellow!',
    },
    teachingSteps: [
      {
        id: 'ar-s3-st1',
        stepNumber: 1,
        label: 'Let us speak — 4 Sky Questions (p. 117)',
        teacherInstructionKn: 'ಪುಟ 117 ರ 4 ಪ್ರಶ್ನೆಗಳಿಗೆ ಮಕ್ಕಳು ತಮ್ಮ ಸ್ವಂತ ಅನುಭವವನ್ನು ಸರಳ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹೇಳುವಂತೆ ಪ್ರೋತ್ಸಾಹಿಸಿ.',
        explainScriptEn: 'Have you seen a rainbow? When did you see it? Where did you see it? What is the colour of the sky during sunrise and sunset?',
        englishContent: 'Talk about rainbows, sunrise, sunset, and night skies.',
        action: 'Invite 4–5 learners to share their sky memories.',
        expectedResponse: 'Orange/pink at sunrise and sunset; dark blue with moon & stars at night.',
        audioText: 'Have you seen a rainbow? When did you see it? Where did you see it? What is the colour of the sky during sunrise and sunset?',
        emoji: '🌅',
      },
      {
        id: 'ar-s3-st2',
        stepNumber: 2,
        label: 'Let us do — Draw Cloud Shapes (p. 117)',
        teacherInstructionKn: 'ಮಕ್ಕಳು ಆಕಾಶದಲ್ಲಿ ನೋಡಿದ ಮೋಡಗಳ ಆಕಾರಗಳನ್ನು (ಹಕ್ಕಿ, ಮೀನು, ಮೊಲ, ದೋಣಿ) ಡ್ರಾಯಿಂಗ್ ಪ್ಯಾಡ್‌ನಲ್ಲಿ ಬಿಡಿಸಿ ಬಣ್ಣ ತುಂಬಲು ಹೇಳಿ.',
        explainScriptEn: 'Go outside and look at the clouds! What shapes do you see? Draw what you see in the clouds on our drawing pad!',
        englishContent: 'Observe the sky and draw imaginative cloud shapes.',
        action: 'Show Thin, Medium, Thick brushes and Eraser tools!',
        expectedResponse: 'Students draw creative cloud shapes and name them aloud.',
        audioText: 'Do you see the clouds? What shapes do you see in the clouds? Draw what you see in the clouds!',
        emoji: '☁️',
      },
    ],
    bigBookSlides: [
      {
        id: 'ar-s3-b1',
        title: 'Let us speak & Let us do (p. 117)',
        word: 'Clouds · Sky',
        sentence: 'Share when you saw a rainbow, notice sunrise/sunset colours, and draw the shapes you see in the clouds!',
        question: 'What do we see in the sky at night?',
        teacherNoteKn: 'ಸೂರ್ಯೋದಯ, ಸೂರ್ಯಾಸ್ತ ಮತ್ತು ರಾತ್ರಿಯ ಆಕಾಶದ ಬಣ್ಣಗಳ ವ್ಯತ್ಯಾಸವನ್ನು ಚರ್ಚಿಸಿ.',
        teacherScriptEn: 'Ask: "Does a cloud ever look like Milli the cat?"',
        pdfPage: 3,
        emoji: '✨',
        isOriginalPdf: true,
      },
    ],
    activityKind: 'cloud_sky_draw',
    activityTitle: 'Sky Colours Match & Cloud Shape Drawing Pad',
    activityInstructions: 'Match sunrise, midday, sunset, and night skies — then draw your favourite cloud shape using Thin, Medium, or Thick brushes and the Eraser!',
    checkQuestions: [
      {
        id: 'ar-s3-q1',
        format: 'mcq',
        prompt: 'What colour is the sky often during sunrise and sunset?',
        options: ['Orange and pink', 'Pitch black', 'Bright green', 'Brown'],
        correctAnswer: 'Orange and pink',
        teacherExplanation: 'Sunrise and sunset paint the sky warm orange, pink, yellow, and red.',
      },
      {
        id: 'ar-s3-q2',
        format: 'mcq',
        prompt: 'What usually shines in the sky at night?',
        options: ['Moon and stars', 'A rainbow', 'Orange clouds', 'Sunflowers'],
        correctAnswer: 'Moon and stars',
        teacherExplanation: 'We see the moon and twinkling stars in the night sky.',
      },
      {
        id: 'ar-s3-q3',
        format: 'mcq',
        prompt: 'When do we most often see a rainbow?',
        options: ['After rain when the sun shines', 'At midnight', 'Inside a dark room', 'During a dust storm'],
        correctAnswer: 'After rain when the sun shines',
        teacherExplanation: 'Sunlight and raindrops together make a bright rainbow!',
      },
      {
        id: 'ar-s3-q4',
        format: 'yes_no',
        prompt: 'Can clouds look like fun shapes like rabbits, boats, or birds?',
        options: ['Yes', 'No'],
        correctAnswer: 'Yes',
        teacherExplanation: 'Yes! Looking at cloud shapes sparks imagination.',
      },
    ],
    revisionSummary: 'We talked about sunrise, sunset, and night skies, and drew creative cloud shapes on our drawing pad.',
    revisionSummaryKn: 'ಸೂರ್ಯೋದಯ, ಸೂರ್ಯಾಸ್ತ ಮತ್ತು ರಾತ್ರಿಯ ಆಕಾಶದ ಬಗ್ಗೆ ಮಾತನಾಡಿ, ಮೋಡದ ಆಕಾರಗಳನ್ನು ಬಿಡಿಸಿದೆವು.',
  },

  // =========================================================================
  // SESSION 4: WRITE ABOUT YOURSELF & INDIAN FLAG (PP. 118–119)
  // =========================================================================
  {
    id: 'ar-s4',
    sceneNumber: 4,
    title: 'All About Me & Colour the Indian Flag',
    titleKn: 'ನನ್ನ ಬಗ್ಗೆ ಬರೆಯುವುದು ಮತ್ತು ಭಾರತದ ಧ್ವಜ',
    pagesLabel: 'pp. 118–119',
    durationMinutes: 40,
    contentMode: 'language',
    primaryPdfPage: 4,
    heroImage: AR_IMAGES.fourSeasons,
    heroAlt: 'Colourful classroom learning activity',
    keyWords: ['name', 'years old', 'school', 'favourite colour', 'Indian flag', 'saffron', 'white', 'green', 'Ashoka Chakra'],
    importantSentences: [
      'My name is _____. I am _____ years old.',
      'I study in _____ school.',
      'My favourite colour is _____. I like _____.',
      'Our Indian flag has three stripes: saffron on top, white in the middle with a blue Ashoka Chakra, and green at the bottom.',
    ],
    warmUp: {
      type: 'flag_salute',
      title: 'Stand Tall for Our Tricolour!',
      prompt: 'Stand neatly and name the three colours of our Indian flag: Saffron, White, and Green!',
      promptKn: 'ನೇರವಾಗಿ ನಿಂತು ನಮ್ಮ ಭಾರತದ ಧ್ವಜದ ಮೂರು ಬಣ್ಣಗಳನ್ನು ಹೇಳಿ: ಕೇಸರಿ, ಬಿಳಿ, ಹಸಿರು!',
      actionCue: 'Wave proudly and count 1–2–3 for the three stripes!',
      quickQuestion: 'What is in the middle white stripe of the Indian flag?',
      quickAnswer: 'The blue Ashoka Chakra!',
    },
    teachingSteps: [
      {
        id: 'ar-s4-st1',
        stepNumber: 1,
        label: 'Write About Yourself (p. 118)',
        teacherInstructionKn: 'ಪುಟ 118 ರ 5 ವಾಕ್ಯಗಳನ್ನು ಮಕ್ಕಳಿಗೆ ಓದಿಸಿ ಮತ್ತು ತಮ್ಮ ಸ್ವಂತ ವಿವರಗಳನ್ನು ತುಂಬಲು ಮಾರ್ಗದರ್ಶನ ನೀಡಿ.',
        explainScriptEn: 'My name is ___. I am ___ years old. I study in ___ school. My favourite colour is ___. I like ___!',
        englishContent: 'Build self-introduction writing in 5 clear sentences.',
        action: 'Invite 3 children to read their 5 sentences aloud proudly!',
        expectedResponse: 'Students complete all 5 self-introduction blanks.',
        audioText: 'My name is. I am years old. I study in school. My favourite colour is. I like.',
        emoji: '✍️',
      },
      {
        id: 'ar-s4-st2',
        stepNumber: 2,
        label: 'Colour the Indian Flag (p. 118)',
        teacherInstructionKn: 'ಭಾರತದ ಧ್ವಜದ ಮೇಲಿನ ಪಟ್ಟಿಗೆ ಕೇಸರಿ (saffron), ಮಧ್ಯಕ್ಕೆ ಬಿಳಿ (white + blue chakra) ಮತ್ತು ಕೆಳಗಿನ ಪಟ್ಟಿಗೆ ಹಸಿರು (green) ಬಣ್ಣ ತುಂಬಿಸಿ.',
        explainScriptEn: 'Top stripe: Saffron (orange). Middle stripe: White with the navy blue Ashoka Chakra. Bottom stripe: Green! And remember the riddles answers box on p. 118: Orange, Coconut, Onion, Grapes!',
        englishContent: 'Respect and accurately colour the Indian National Flag (Tiranga).',
        action: 'Tap each stripe in the interactive flag activity!',
        expectedResponse: 'Students colour saffron, white, and green in the right order.',
        audioText: 'The Indian flag has saffron on top, white in the middle with the blue Ashoka Chakra, and green at the bottom.',
        emoji: '🇮🇳',
      },
    ],
    bigBookSlides: [
      {
        id: 'ar-s4-b1',
        title: 'Write About Yourself & Indian Flag (p. 118)',
        word: 'Tiranga',
        sentence: 'Complete your 5 "About Me" sentences and colour the Indian flag: saffron, white, and green!',
        question: 'Which colour is at the bottom of the Indian flag?',
        teacherNoteKn: 'ಕೆಳಗಿನ ಪಟ್ಟಿಯಲ್ಲಿರುವ ಒಗಟುಗಳ ಉತ್ತರವನ್ನೂ (Orange, Coconut, Onion, Grapes) ತೋರಿಸಿ.',
        teacherScriptEn: 'Celebrate everyone’s favourite colour and pride in our flag!',
        pdfPage: 4,
        emoji: '🇮🇳',
        isOriginalPdf: true,
      },
      {
        id: 'ar-s4-b2',
        title: 'Bonus Cut-Out: Cat Mask (p. 119)',
        word: 'Milli Mask',
        sentence: 'Here is the Cat Mask cut-out at the back of Mridang (page 119) — just like Milli the cat!',
        question: 'Whose pet cat is Milli in this chapter?',
        teacherNoteKn: 'ಪುಟ 119 ರ ಬೆಕ್ಕಿನ ಮುಖವಾಡವು ಪುಟ 72 ರ ಚಟುವಟಿಕೆಗಾಗಿ ಇದೆ.',
        teacherScriptEn: 'Fun bonus: Pretend to say "Meow!" wearing Milli’s mask!',
        pdfPage: 5,
        emoji: '🐱',
        isOriginalPdf: true,
      },
    ],
    activityKind: 'about_me_indian_flag',
    activityTitle: 'My 5-Line Card & Colour the Indian Flag!',
    activityInstructions: 'Fill in your own "About Me" card and tap each stripe of the Indian flag to paint it Saffron, White, and Green!',
    checkQuestions: [
      {
        id: 'ar-s4-q1',
        format: 'mcq',
        prompt: 'Which colour is on the TOP stripe of the Indian flag?',
        options: ['Saffron (orange)', 'Green', 'Blue', 'Pink'],
        correctAnswer: 'Saffron (orange)',
        teacherExplanation: 'Top stripe is saffron (orange)!',
      },
      {
        id: 'ar-s4-q2',
        format: 'mcq',
        prompt: 'Which colour is on the BOTTOM stripe of the Indian flag?',
        options: ['Green', 'Saffron', 'White', 'Yellow'],
        correctAnswer: 'Green',
        teacherExplanation: 'Bottom stripe is green!',
      },
      {
        id: 'ar-s4-q3',
        format: 'mcq',
        prompt: 'What sits in the middle white stripe of the Indian flag?',
        options: ['The blue Ashoka Chakra', 'A red star', 'A rainbow', 'A yellow flower'],
        correctAnswer: 'The blue Ashoka Chakra',
        teacherExplanation: 'The navy blue Ashoka Chakra sits in the middle white band.',
      },
      {
        id: 'ar-s4-q4',
        format: 'mcq',
        prompt: 'Page 118 prints the answers to page 105 riddles. Which is #1 ("My name is my colour")?',
        options: ['Orange', 'Coconut', 'Onion', 'Grapes'],
        correctAnswer: 'Orange',
        teacherExplanation: '1. Orange, 2. Coconut, 3. Onion, 4. Grapes!',
      },
    ],
    revisionSummary: 'We wrote 5 sentences about ourselves, coloured the Indian flag (saffron, white, green), and checked the bonus Cat Mask!',
    revisionSummaryKn: 'ನಾವು ನಮ್ಮ ಬಗ್ಗೆ 5 ವಾಕ್ಯ ಬರೆದು, ಭಾರತದ ಧ್ವಜಕ್ಕೆ (ಕೇಸರಿ, ಬಿಳಿ, ಹಸಿರು) ಬಣ್ಣ ತುಂಬಿದೆವು!',
  },
];
