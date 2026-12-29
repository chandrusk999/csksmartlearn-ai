import imgFoodWeEat from '../assets/images/c1_eng_food_we_eat_1797344660135.jpg';
import imgHealthyFood from '../assets/images/eng_healthy_junk_food_1797560632349.jpg';
import imgFruitMarket from '../assets/images/c1_eng_fruit_market_1797429753100.jpg';
import imgGrandpaFarm from '../assets/images/c1_eng_grandpa_farm_1797344658844.jpg';
import imgFunWithPictures from '../assets/images/c1_eng_fun_pictures_1797426821277.jpg';

export const FWE_TEXTBOOK_PDF_URL = '/assets/aistudio/aemr107_0947c9c6.pdf';

export const FWE_IMAGES = {
  foodWeEat: imgFoodWeEat,
  healthyFood: imgHealthyFood,
  fruitMarket: imgFruitMarket,
  grandpaFarm: imgGrandpaFarm,
  funWithPictures: imgFunWithPictures,
} as const;

export type FweActivityKind =
  | 'lunch_box_share'
  | 'kindness_sight_words'
  | 'farm_to_plate_rebus'
  | 'indian_foods_talk'
  | 'shape_draw_syllables'
  | 'match_and_riddles';

export interface FweTeachingStep {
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

export interface FweBigBookSlide {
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

export interface FweCheckQuestion {
  id: string;
  format: 'mcq' | 'true_false' | 'fill_blank' | 'yes_no';
  prompt: string;
  promptKn?: string;
  options?: string[];
  correctAnswer: string;
  teacherExplanation: string;
  hint?: string;
}

export interface FweWarmUp {
  type: string;
  title: string;
  prompt: string;
  promptKn: string;
  actionCue: string;
  quickQuestion?: string;
  quickAnswer?: string;
}

export interface FweSceneData {
  id: string;
  sceneNumber: number;
  title: string;
  titleKn: string;
  pagesLabel: string;
  pdfPages: number[];
  contentMode: 'poem' | 'story' | 'lesson';
  activityKind: FweActivityKind;
  durationMinutes: number;
  coverImageUrl: string;
  keyWords: string[];
  importantSentences: string[];
  warmUp: FweWarmUp;
  teachingSteps: FweTeachingStep[];
  bigBookSlides: FweBigBookSlide[];
  checkQuestions: FweCheckQuestion[];
  revisionSummary: string;
  revisionSummaryKn: string;
}

export const FWE_SCENES: FweSceneData[] = [
  // =========================================================================
  // SESSION 1 — Let us read: Sharing Lunch & Different Foods (p. 98, PDF p. 1)
  // =========================================================================
  {
    id: 'fwe-s1',
    sceneNumber: 1,
    title: 'The Food we Eat — Sharing Lunch',
    titleKn: 'ನಾವು ತಿನ್ನುವ ಆಹಾರ — ಊಟ ಹಂಚಿಕೊಳ್ಳುವುದು',
    pagesLabel: 'p. 98',
    pdfPages: [1],
    contentMode: 'story',
    activityKind: 'lunch_box_share',
    durationMinutes: 40,
    coverImageUrl: imgFoodWeEat,
    keyWords: [
      'poori',
      'roti',
      'idli',
      'chutney',
      'paratha',
      'chilla',
      'Godok',
      'fruits',
      'sabzi',
      'lunch',
    ],
    importantSentences: [
      'I have poori with aloo sabzi.',
      'I have roti with sabzi.',
      'I have fruits.',
      'I got Godok.',
      'I got idli with chutney.',
      'I have brought gobhi paratha.',
      'I have chilla in my box.',
    ],
    warmUp: {
      type: 'quick_poll',
      title: 'What Is in Your Tiffin Box?',
      prompt: 'Open your pretend lunch box and smile! Tell a friend one tasty food you bring to school or eat at home.',
      promptKn: 'ನಿಮ್ಮ ಊಟದ ಡಬ್ಬಿಯಲ್ಲಿ ಇಂದು ಯಾವ ರುಚಿಕರವಾದ ಆಹಾರವಿದೆ? ನಗುಮುಖದಿಂದ ಸ್ನೇಹಿತರಿಗೆ ಹೇಳಿ!',
      actionCue: 'Rub your tummy and pretend to open your tiffin box with both hands.',
      quickQuestion: 'Why is eating lunch together with friends fun?',
      quickAnswer: 'Because we can talk, smile, and share different tasty foods!',
    },
    teachingSteps: [
      {
        id: 'fwe-s1-st1',
        stepNumber: 1,
        label: 'Meet the Friends on the Mat',
        emoji: '🧺',
        teacherInstructionKn: 'ಪುಟ 98 ರ ಚಿತ್ರದಲ್ಲಿ ಮಕ್ಕಳು ಚಾಪೆಯ ಮೇಲೆ ಕುಳಿತು ಊಟ ಹಂಚಿಕೊಳ್ಳುವುದನ್ನು ತೋರಿಸಿ.',
        explainScriptEn: 'Look at the children sitting together on a pink mat! Every friend has brought a different yummy dish from home.',
        englishContent: 'Children sit together in a circle to enjoy their mid-day meal.',
        action: 'Point to each friend on the page and count them together.',
        expectedResponse: 'They are eating and sharing lunch together!',
        audioText: 'Look at the children sitting together on a pink mat. Every friend has brought a different yummy dish from home.',
      },
      {
        id: 'fwe-s1-st2',
        stepNumber: 2,
        label: 'Read Every Speech Bubble',
        emoji: '🍱',
        teacherInstructionKn: 'ಪ್ರತಿ ಮಗುವಿನ ಮಾತಿನ ಗುಳ್ಳೆಯನ್ನು ಜೋರಾಗಿ ಓದಿ ಹೇಳಿ: poori, roti, fruits, Godok, idli, gobhi paratha, chilla.',
        explainScriptEn: 'Let us read what each friend says: I have poori with aloo sabzi. I have roti with sabzi. I have fruits. I got Godok. I got idli with chutney. I have brought gobhi paratha. I have chilla in my box.',
        englishContent: 'Poori, roti, fruits, Godok, idli with chutney, gobhi paratha, and chilla.',
        action: 'Children repeat each sentence while pretending to lift their lunch box.',
        expectedResponse: 'I have idli with chutney! I have roti with sabzi!',
        audioText: 'I have poori with aloo sabzi. I have roti with sabzi. I have fruits. I got Godok. I got idli with chutney. I have brought gobhi paratha. I have chilla in my box.',
      },
      {
        id: 'fwe-s1-st3',
        stepNumber: 3,
        label: 'Celebrate Food Diversity & Gratitude',
        emoji: '🙏',
        teacherInstructionKn: 'ಭಾರತದ ವಿವಿಧ ರಾಜ್ಯಗಳ ಆಹಾರದ ಬಗ್ಗೆ ಮಾತನಾಡಿ — ಉದಾ: ಇಡ್ಲಿ, ಪರಾಠಾ, ಗೊಡೊಕ್, ಚಿಲ್ಲಾ. ಆಹಾರಕ್ಕೆ ಧನ್ಯವಾದ ಹೇಳಲು ಕಲಿಸಿ.',
        explainScriptEn: 'In our country, people eat many wonderful kinds of food! Before we eat, let us always feel thankful for our food and for those who cook it.',
        englishContent: 'Respect every food and say thank you to the people who make it.',
        action: 'Join palms warmly and say "Thank you for our food!"',
        expectedResponse: 'Thank you for our food!',
        audioText: 'In our country, people eat many wonderful kinds of food. Always respect food and say thank you.',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwe-s1-sl1',
        title: 'Sharing Lunch Together (p. 98)',
        sentence: 'I have poori with aloo sabzi. I got idli with chutney. I have chilla in my box.',
        question: 'Which food in this picture do you like to eat the most?',
        teacherNoteKn: 'ಮಕ್ಕಳು ತಮ್ಮ ಮನೆಯಲ್ಲಿ ಮಾಡುವ ಆಹಾರದ ಹೆಸರನ್ನು ಕನ್ನಡದಲ್ಲಿ ಹೇಳಿದರೂ ಸ್ವಾಗತಿಸಿ.',
        teacherScriptEn: 'Point to each dish in the lunch circle and read the speech bubble aloud with expression.',
        pdfPage: 1,
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwe-s1-q1',
        format: 'mcq',
        prompt: 'What did the boy in the yellow patka bring?',
        promptKn: 'ಹಳದಿ ಪೇಟದ ಹುಡುಗ ಏನು ತಂದಿದ್ದಾನೆ?',
        options: ['Gobhi paratha', 'Cake', 'Ice cream', 'Pizza'],
        correctAnswer: 'Gobhi paratha',
        teacherExplanation: 'He says, "I have brought gobhi paratha."',
      },
      {
        id: 'fwe-s1-q2',
        format: 'mcq',
        prompt: 'Which food comes with chutney in the picture?',
        options: ['Idli', 'Milk', 'Apple', 'Water'],
        correctAnswer: 'Idli',
        teacherExplanation: 'The girl says, "I got idli with chutney."',
      },
      {
        id: 'fwe-s1-q3',
        format: 'true_false',
        prompt: 'True or False: One child brought chilla in his red box.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! He says, "I have chilla in my box."',
      },
      {
        id: 'fwe-s1-q4',
        format: 'fill_blank',
        prompt: 'I have poori with aloo _____.',
        options: ['sabzi', 'book', 'pen', 'ball'],
        correctAnswer: 'sabzi',
        teacherExplanation: 'Poori with aloo sabzi!',
      },
    ],
    revisionSummary: 'We learned about 7 yummy foods friends brought to school and how wonderful it is to share lunch.',
    revisionSummaryKn: 'ಸ್ನೇಹಿತರು ತಂದ 7 ಬಗೆಯ ಆಹಾರಗಳ ಹೆಸರು ಮತ್ತು ಊಟ ಹಂಚಿಕೊಳ್ಳುವ ಸಂತೋಷವನ್ನು ಕಲಿತೆವು.',
  },

  // =========================================================================
  // SESSION 2 — Caring Friends, Sight Words & New Words (p. 99, PDF p. 2)
  // =========================================================================
  {
    id: 'fwe-s2',
    sceneNumber: 2,
    title: 'Caring Friends, Sight Words & New Words',
    titleKn: 'ಪ್ರೀತಿಯ ಸ್ನೇಹಿತರು, Sight Words ಮತ್ತು ಹೊಸ ಪದಗಳು',
    pagesLabel: 'p. 99',
    pdfPages: [2],
    contentMode: 'story',
    activityKind: 'kindness_sight_words',
    durationMinutes: 40,
    coverImageUrl: imgHealthyFood,
    keyWords: [
      'have',
      'thank you',
      'share',
      'lunch',
      'sick',
      'fruits',
      'today',
      'smiling',
    ],
    importantSentences: [
      'My mother is sick. No lunch for me.',
      'Take my chilla.',
      'Have my Paratha.',
      'Thank you!',
    ],
    warmUp: {
      type: 'simon_says',
      title: 'Kind Heart Magic Words!',
      prompt: 'Put one hand on your heart when you hear a kind word: "Share!", "Thank you!", "Smile!"',
      promptKn: 'ಒಳ್ಳೆಯ ಪದ ಕೇಳಿದಾಗ ಹೃದಯದ ಮೇಲೆ ಕೈ ಇಟ್ಟು ನಗಿ: Share! Thank you! Smile!',
      actionCue: 'Hand on heart + gentle thumbs up for kind actions.',
      quickQuestion: 'What magic words do we say when a friend shares food?',
      quickAnswer: 'Thank you!',
    },
    teachingSteps: [
      {
        id: 'fwe-s2-st1',
        stepNumber: 1,
        label: 'Act Out the Kindness Story',
        emoji: '💛',
        teacherInstructionKn: 'ಅಮ್ಮನಿಗೆ ಹುಷಾರಿಲ್ಲದೆ ಊಟ ತರದ ಹುಡುಗಿಗೆ ಸ್ನೇಹಿತರು ಚಿಲ್ಲಾ ಮತ್ತು ಪರಾಠಾ ಹಂಚಿಕೊಳ್ಳುವ ದೃಶ್ಯವನ್ನು ನಾಟಕ ಮಾಡಿಸಿ.',
        explainScriptEn: 'Look! One girl says, "My mother is sick. No lunch for me." Right away her kind friends offer, "Take my chilla!" and "Have my Paratha!" She smiles and says, "Thank you!"',
        englishContent: 'Sharing food with a hungry friend shows kindness and love.',
        action: 'Invite 3 children to role-play the girl and her two caring friends.',
        expectedResponse: 'Take my chilla! Have my Paratha! Thank you!',
        audioText: 'My mother is sick. No lunch for me. Take my chilla. Have my Paratha. Thank you!',
      },
      {
        id: 'fwe-s2-st2',
        stepNumber: 2,
        label: 'Read the 8 Sight Words',
        emoji: '👀',
        teacherInstructionKn: 'ಪುಟ 99 ರ 8 Sight words ಅನ್ನು ಬೆರಳು ಇಟ್ಟು ಓದಿಸಿ: from, for, them, their, they, has, she, have.',
        explainScriptEn: 'Let us read our 8 Sight words clearly: from, for, them, their, they, has, she, have.',
        englishContent: 'from | for | them | their | they | has | she | have',
        action: 'Flash each word on the board and have the class call it out together.',
        expectedResponse: 'from, for, them, their, they, has, she, have!',
        audioText: 'from, for, them, their, they, has, she, have.',
      },
      {
        id: 'fwe-s2-st3',
        stepNumber: 3,
        label: 'Learn the 8 New Words & Discuss',
        emoji: '🌟',
        teacherInstructionKn: 'ಪುಟ 99 ರ 8 ಹೊಸ ಪದಗಳು (have, thank you, share, lunch, sick, fruits, today, smiling) ಹಾಗೂ 3 ಪ್ರಶ್ನೆಗಳನ್ನು ಚರ್ಚಿಸಿ.',
        explainScriptEn: 'New words today: have, thank you, share, lunch, sick, fruits, today, smiling. Let us answer: Where do you sit for lunch? How do you share food?',
        englishContent: 'have | thank you | share | lunch | sick | fruits | today | smiling',
        action: 'Smile wide for "smiling" and mime sharing a lunch box for "share".',
        expectedResponse: 'We sit together and share our lunch cheerfully!',
        audioText: 'have, thank you, share, lunch, sick, fruits, today, smiling.',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwe-s2-sl1',
        title: 'Sharing with a Friend (p. 99)',
        sentence: 'My mother is sick. No lunch for me. Take my chilla. Have my Paratha. Thank you!',
        question: 'How do you feel when you share your food with a friend?',
        teacherNoteKn: 'ಹಂಚಿಕೊಳ್ಳುವುದರಿಂದ ಎಲ್ಲರಿಗೂ ಸಂತೋಷವಾಗುತ್ತದೆ ಎಂದು ತಿಳಿಸಿ.',
        teacherScriptEn: 'Read the kindness dialogue warmly, then point to the Sight words and New words boxes.',
        pdfPage: 2,
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwe-s2-q1',
        format: 'mcq',
        prompt: 'Why did the girl have no lunch?',
        options: ['Her mother was sick', 'She lost her bag', 'It was Sunday', 'She was sleeping'],
        correctAnswer: 'Her mother was sick',
        teacherExplanation: 'She said, "My mother is sick. No lunch for me."',
      },
      {
        id: 'fwe-s2-q2',
        format: 'mcq',
        prompt: 'What did the girl say after her friends shared food?',
        options: ['Thank you!', 'Go away!', 'Goodbye!', 'No!'],
        correctAnswer: 'Thank you!',
        teacherExplanation: 'Always say "Thank you!" when someone shares with you.',
      },
      {
        id: 'fwe-s2-q3',
        format: 'mcq',
        prompt: 'Which of these is a Sight word from page 99?',
        options: ['their', 'banana', 'table', 'red'],
        correctAnswer: 'their',
        teacherExplanation: 'Page 99 sight words: from, for, them, their, they, has, she, have.',
      },
      {
        id: 'fwe-s2-q4',
        format: 'true_false',
        prompt: 'True or False: Sharing lunch makes everyone feel happy and smiling.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! Sharing builds kindness and friendship.',
      },
    ],
    revisionSummary: 'We acted out the sharing story and read all 8 Sight words and 8 New words on page 99.',
    revisionSummaryKn: 'ಸ್ನೇಹಿತರಿಗೆ ಊಟ ಹಂಚುವ ಕಥೆ ಹಾಗೂ ಪುಟ 99 ರ 8 Sight words ಮತ್ತು 8 ಹೊಸ ಪದಗಳನ್ನು ಕಲಿತೆವು.',
  },

  // =========================================================================
  // SESSION 3 — From Farm to Plate Picture Story (p. 100, PDF p. 3)
  // =========================================================================
  {
    id: 'fwe-s3',
    sceneNumber: 3,
    title: 'From Farm to Plate — Thank You, Farmers!',
    titleKn: 'ಹೊಲದಿಂದ ತಟ್ಟೆಗೆ — ರೈತರಿಗೆ ಧನ್ಯವಾದಗಳು!',
    pagesLabel: 'p. 100',
    pdfPages: [3],
    contentMode: 'lesson',
    activityKind: 'farm_to_plate_rebus',
    durationMinutes: 40,
    coverImageUrl: imgGrandpaFarm,
    keyWords: [
      'farmers',
      'fruits',
      'vegetables',
      'beehives',
      'honeybees',
      'honey',
      'cows',
      'milk',
      'curds',
      'butter',
    ],
    importantSentences: [
      'We eat fruits and vegetables which farmers grow.',
      'Some farmers keep beehives.',
      'We get honey from honeybees.',
      'Some farmers keep cows.',
      'We get milk from cows. We make curds and butter from the milk.',
      'We should say thank you to farmers.',
    ],
    warmUp: {
      type: 'rhythm_clap',
      title: 'Buzz Like a Honeybee, Moo Like a Cow!',
      prompt: 'Clap and act out how food reaches us: Dig like a farmer! Buzz like a bee! Moo like a cow!',
      promptKn: 'ರೈತರಂತೆ ಉಳುಮೆ ಮಾಡಿ, ಜೇನುನೊಣದಂತೆ ಝೇಂಕರಿಸಿ, ಹಸುವಿನಂತೆ ಅಂಬಾ ಎನ್ನಿ!',
      actionCue: 'Act out digging, buzzing wings, and gentle cow horns.',
      quickQuestion: 'Who works hard in the fields to grow our food?',
      quickAnswer: 'Farmers!',
    },
    teachingSteps: [
      {
        id: 'fwe-s3-st1',
        stepNumber: 1,
        label: 'Read the Rebus Sentences',
        emoji: '🌾',
        teacherInstructionKn: 'ಪುಟ 100 ರ ಚಿತ್ರಗಳನ್ನು ನೋಡಿ ಪದಗಳನ್ನು ಹೇಳುತ್ತಾ ವಾಕ್ಯಗಳನ್ನು ಓದಿಸಿ.',
        explainScriptEn: 'We eat fruits and vegetables which farmers grow. Some farmers keep beehives. We get honey from honeybees.',
        englishContent: 'Farmers grow fruits and vegetables. Bees give us sweet honey.',
        action: 'Children point to each picture inside the sentence and say the word aloud.',
        expectedResponse: 'fruits! vegetables! beehives! honeybees!',
        audioText: 'We eat fruits and vegetables which farmers grow. Some farmers keep beehives. We get honey from honeybees.',
      },
      {
        id: 'fwe-s3-st2',
        stepNumber: 2,
        label: 'Milk, Curds & Butter from Cows',
        emoji: '🥛',
        teacherInstructionKn: 'ಹಸುವಿನಿಂದ ಹಾಲು, ಹಾಲಿನಿಂದ ಮೊಸರು ಮತ್ತು ಬೆಣ್ಣೆ ಸಿಗುತ್ತದೆ ಎಂಬುದನ್ನು ತಿಳಿಸಿ.',
        explainScriptEn: 'Some farmers keep cows. We get milk from cows. We make curds and butter from the milk.',
        englishContent: 'Cows → Milk → Curds & Butter.',
        action: 'Pretend to drink a healthy glass of milk with a big smile.',
        expectedResponse: 'Curds and butter!',
        audioText: 'Some farmers keep cows. We get milk from cows. We make curds and butter from the milk.',
      },
      {
        id: 'fwe-s3-st3',
        stepNumber: 3,
        label: 'Never Waste Food — Thank Farmers',
        emoji: '🙌',
        teacherInstructionKn: 'ರೈತರು ಕಷ್ಟಪಟ್ಟು ದುಡಿಯುತ್ತಾರೆ; ಆದ್ದರಿಂದ ಆಹಾರವನ್ನು ವ್ಯರ್ಥ ಮಾಡಬಾರದು ಎಂದು ತಿಳಿಸಿ.',
        explainScriptEn: 'Farmers work very hard in the sun and rain. We should say "thank you" to farmers and never waste food!',
        englishContent: 'We should say "thank you" to farmers and finish our plate.',
        action: 'Whole class joins hands and says "Thank you, dear farmers!"',
        expectedResponse: 'Thank you, dear farmers!',
        audioText: 'We should say thank you to farmers and never waste food.',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwe-s3-sl1',
        title: 'Rebus Story: Thank You, Farmers! (p. 100)',
        sentence: 'We get honey from honeybees. We get milk from cows. We should say thank you to farmers.',
        question: 'What two things do we make from milk?',
        teacherNoteKn: 'ಪ್ರತಿ ಚಿತ್ರದ ಬದಲು ಇಂಗ್ಲಿಷ್ ಪದ ಹೇಳಿ ಓದುವ ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.',
        teacherScriptEn: 'Read each sentence slowly, pausing at the pictures so children supply the word.',
        pdfPage: 3,
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwe-s3-q1',
        format: 'mcq',
        prompt: 'Who grows fruits and vegetables for us?',
        options: ['Farmers', 'Pilots', 'Drivers', 'Singers'],
        correctAnswer: 'Farmers',
        teacherExplanation: 'Farmers work hard in fields to grow food.',
      },
      {
        id: 'fwe-s3-q2',
        format: 'mcq',
        prompt: 'We get honey from _____.',
        options: ['honeybees', 'cows', 'cats', 'trees'],
        correctAnswer: 'honeybees',
        teacherExplanation: 'Honeybees make sweet honey in beehives.',
      },
      {
        id: 'fwe-s3-q3',
        format: 'mcq',
        prompt: 'What do we make from cow’s milk?',
        options: ['Curds and butter', 'Juice and jam', 'Chutney and oil', 'Bread and soup'],
        correctAnswer: 'Curds and butter',
        teacherExplanation: 'We make curds and butter from milk.',
      },
      {
        id: 'fwe-s3-q4',
        format: 'true_false',
        prompt: 'True or False: We should waste our food.',
        options: ['True', 'False'],
        correctAnswer: 'False',
        teacherExplanation: 'Never waste food! Always thank our farmers.',
      },
    ],
    revisionSummary: 'We read the page 100 picture story about farmers, honeybees, cows, milk, curds, butter, and not wasting food.',
    revisionSummaryKn: 'ರೈತರು, ಜೇನುನೊಣಗಳು, ಹಸುಗಳು, ಹಾಲು-ಮೊಸರು-ಬೆಣ್ಣೆ ಮತ್ತು ಆಹಾರ ವ್ಯರ್ಥ ಮಾಡಬಾರದು ಎಂಬ ಪಾಠ ಕಲಿತೆವು.',
  },

  // =========================================================================
  // SESSION 4 — Indian Foods Picture Talk & Good Habits (p. 101, PDF p. 4)
  // =========================================================================
  {
    id: 'fwe-s4',
    sceneNumber: 4,
    title: 'Indian Foods Picture Talk & Meal Habits',
    titleKn: 'ಭಾರತೀಯ ಆಹಾರಗಳ ಚಿತ್ರ ಮಾತು ಮತ್ತು ಒಳ್ಳೆಯ ಅಭ್ಯಾಸಗಳು',
    pagesLabel: 'p. 101',
    pdfPages: [4],
    contentMode: 'lesson',
    activityKind: 'indian_foods_talk',
    durationMinutes: 40,
    coverImageUrl: imgFruitMarket,
    keyWords: [
      'idli',
      'dosa',
      'samosa',
      'soup',
      'laddoo',
      'jalebi',
      'modak',
      'gujiya',
      'chapati',
      'rice',
      'dal',
      'muffin',
    ],
    importantSentences: [
      'I see idli, masala dosa, samosa, soup, and poori.',
      'I see rice and dal, paratha, laddoo, jalebi, and modak.',
      'My mother and father cook tasty food at home.',
      'Yes, I pick up my plate after a meal!',
    ],
    warmUp: {
      type: 'quick_poll',
      title: 'Sweet or Savoury Yummy Vote!',
      prompt: 'Tap your favourite treat from page 101 — laddoo, jalebi, dosa, or samosa!',
      promptKn: 'ಪುಟ 101 ರಲ್ಲಿರುವ ನಿಮಗೆ ಇಷ್ಟವಾದ ತಿಂಡಿಯನ್ನು ಒತ್ತಿ ಹೇಳಿ!',
      actionCue: 'Wave both hands like a happy food festival!',
      quickQuestion: 'Who cooks food for you at home?',
      quickAnswer: 'My mother / father / grandmother / family!',
    },
    teachingSteps: [
      {
        id: 'fwe-s4-st1',
        stepNumber: 1,
        label: 'Spot All 14 Tasty Dishes',
        emoji: '🍛',
        teacherInstructionKn: 'ಪುಟ 101 ರ ಪ್ರತಿಯೊಂದು ತಿಂಡಿಯ ಹೆಸರನ್ನು ಮಕ್ಕಳಿಂದ ಹೇಳಿಸಿ (ಇಡ್ಲಿ, ದೋಸೆ, ಸಮೋಸ, ಲಡ್ಡು, ಜಿಲೇಬಿ, ಮೋದಕ...).',
        explainScriptEn: 'Look at this delicious page! We see idli, soup, samosa, poori, masala dosa, paratha, gujiya, laddoo, rice and dal, muffins, jalebi, chapati, modak, and vada!',
        englishContent: 'Idli · Soup · Samosa · Dosa · Poori · Rice & Dal · Laddoo · Jalebi · Modak.',
        action: 'Point to each plate and say its name loudly with the class.',
        expectedResponse: 'Idli! Dosa! Laddoo! Jalebi!',
        audioText: 'We see idli, soup, samosa, poori, masala dosa, paratha, gujiya, laddoo, rice and dal, muffins, jalebi, chapati, and modak.',
      },
      {
        id: 'fwe-s4-st2',
        stepNumber: 2,
        label: 'Talk About Sweets & Home Cooking',
        emoji: '🏠',
        teacherInstructionKn: 'ಮಕ್ಕಳಿಗೆ ಇಷ್ಟವಾದ ಸಿಹಿ ತಿಂಡಿ ಯಾವುದು ಮತ್ತು ಮನೆಯಲ್ಲಿ ಯಾರು ಅಡುಗೆ ಮಾಡುತ್ತಾರೆ ಎಂದು ಕೇಳಿ.',
        explainScriptEn: 'Which is your favourite sweet? Maybe laddoo, jalebi, or modak! And who cooks delicious food at home? Always say thank you to them.',
        englishContent: 'My favourite sweet is ___. My ___ cooks food at home.',
        action: 'Pair-share using complete English sentences.',
        expectedResponse: 'My favourite sweet is laddoo!',
        audioText: 'Which is your favourite sweet? Who cooks food at home?',
      },
      {
        id: 'fwe-s4-st3',
        stepNumber: 3,
        label: 'Good Meal Habit — Pick Up Your Plate!',
        emoji: '🍽️',
        teacherInstructionKn: 'ಊಟದ ನಂತರ ತಟ್ಟೆಯನ್ನು ತಾವೇ ಎತ್ತಿಡಬೇಕು ಎಂಬ ಒಳ್ಳೆಯ ಅಭ್ಯಾಸ ಕಲಿಸಿ.',
        explainScriptEn: 'Do you pick up your plate after a meal? Yes! Good children always pick up their plate and keep the table clean.',
        englishContent: 'I pick up my plate after every meal.',
        action: 'Mime carefully carrying an empty plate to the sink.',
        expectedResponse: 'Yes, I pick up my plate!',
        audioText: 'Yes, I pick up my plate after a meal and keep the table clean.',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwe-s4-sl1',
        title: 'Delicious Indian Foods (p. 101)',
        sentence: 'Which is your favourite sweet? Who cooks food at home? Do you pick up your plate after a meal?',
        question: 'Point to one sweet and one healthy meal on page 101.',
        teacherNoteKn: 'ಪ್ರತಿಯೊಂದು ಮಗುವಿಗೆ ಕನಿಷ್ಠ ಎರಡು ತಿಂಡಿಗಳ ಹೆಸರು ಹೇಳಲು ಅವಕಾಶ ನೀಡಿ.',
        teacherScriptEn: 'Name the dishes row by row, then invite short answers to questions (a) to (d).',
        pdfPage: 4,
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwe-s4-q1',
        format: 'mcq',
        prompt: 'Which of these is a sweet shown on page 101?',
        options: ['Jalebi', 'Soup', 'Samosa', 'Chutney'],
        correctAnswer: 'Jalebi',
        teacherExplanation: 'Jalebi, laddoo, gujiya, and modak are sweets!',
      },
      {
        id: 'fwe-s4-q2',
        format: 'mcq',
        prompt: 'What is a good habit AFTER finishing a meal?',
        options: ['Pick up your plate', 'Throw food on the floor', 'Leave the table dirty', 'Run away'],
        correctAnswer: 'Pick up your plate',
        teacherExplanation: 'Good children always pick up their plate after eating.',
      },
      {
        id: 'fwe-s4-q3',
        format: 'true_false',
        prompt: 'True or False: Dosa and idli are served with chutney on page 101.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! Both idli and dosa plates show green chutney.',
      },
      {
        id: 'fwe-s4-q4',
        format: 'fill_blank',
        prompt: 'My _____ is round and yellow-orange and very sweet.',
        options: ['laddoo', 'soup', 'rice', 'chapati'],
        correctAnswer: 'laddoo',
        teacherExplanation: 'Laddoo is a round sweet shown with gujiya.',
      },
    ],
    revisionSummary: 'We named tasty Indian foods, talked about favourite sweets and home cooks, and promised to pick up our plate.',
    revisionSummaryKn: 'ಭಾರತೀಯ ಆಹಾರಗಳ ಹೆಸರು, ಸಿಹಿ ತಿಂಡಿಗಳು ಮತ್ತು ಊಟದ ನಂತರ ತಟ್ಟೆ ಎತ್ತಿಡುವ ಒಳ್ಳೆಯ ಅಭ್ಯಾಸ ಕಲಿತೆವು.',
  },

  // =========================================================================
  // SESSION 5 — Food Shapes, Drawing & Clapping Syllables (pp. 102–103, PDF pp. 5–6)
  // =========================================================================
  {
    id: 'fwe-s5',
    sceneNumber: 5,
    title: 'Food Shapes, Drawing & Clapping Syllables',
    titleKn: 'ಆಹಾರದ ಆಕಾರಗಳು, ಚಿತ್ರ ಬಿಡಿಸುವುದು ಮತ್ತು ಉಚ್ಚಾರಾಂಶ ಚಪ್ಪಾಳೆ',
    pagesLabel: 'pp. 102–103',
    pdfPages: [5, 6],
    contentMode: 'lesson',
    activityKind: 'shape_draw_syllables',
    durationMinutes: 40,
    coverImageUrl: imgFunWithPictures,
    keyWords: [
      'circle',
      'square',
      'triangle',
      'roti',
      'bread',
      'samosa',
      'farmer',
      'carrot',
      'market',
      'breakfast',
      'dinner',
    ],
    importantSentences: [
      'A roti is round like a circle.',
      'A bread slice looks like a square.',
      'A samosa looks like a triangle.',
      '1-syllable: man, food, cat, hut, eat, mat, go, come, sit.',
      '2-syllables: far-mer, car-rot, mar-ket, brin-jal, man-go, break-fast, din-ner.',
    ],
    warmUp: {
      type: 'rhythm_clap',
      title: '1-Clap vs 2-Clap Food Beat!',
      prompt: 'Clap ONCE for "food" and "eat". Clap TWICE for "far-mer", "man-go", and "din-ner"!',
      promptKn: 'food, eat ಪದಗಳಿಗೆ 1 ಚಪ್ಪಾಳೆ; far-mer, man-go, din-ner ಪದಗಳಿಗೆ 2 ಚಪ್ಪಾಳೆ ತಟ್ಟಿ!',
      actionCue: 'Strong single clap vs joyful double clap!',
      quickQuestion: 'How many claps are in the word "market"?',
      quickAnswer: '2 claps — mar-ket!',
    },
    teachingSteps: [
      {
        id: 'fwe-s5-st1',
        stepNumber: 1,
        label: 'Match Food to Shapes (p. 102)',
        emoji: '🔺',
        teacherInstructionKn: 'ರೊಟ್ಟಿ → ವೃತ್ತ (circle), ಬ್ರೆಡ್ → ಚೌಕ (square), ಸಮೋಸ → ತ್ರಿಕೋನ (triangle) ಜೋಡಿಸಿ ತೋರಿಸಿ.',
        explainScriptEn: 'Look at page 102! A roti is round like a circle. A bread slice is a square. A samosa is a triangle!',
        englishContent: 'Roti → Circle ◯ · Bread → Square ▢ · Samosa → Triangle △',
        action: 'Draw a circle, square, and triangle in the air with your finger.',
        expectedResponse: 'Roti is a circle! Samosa is a triangle!',
        audioText: 'A roti is a circle. A slice of bread is a square. A samosa is a triangle.',
      },
      {
        id: 'fwe-s5-st2',
        stepNumber: 2,
        label: 'Draw Your Special Home Dish (p. 102)',
        emoji: '🎨',
        teacherInstructionKn: 'ಮನೆಯಲ್ಲಿ ಮಾಡುವ ವಿಶೇಷ ತಿಂಡಿಯನ್ನು ಚಿತ್ರ ಬಿಡಿಸಿ ಬಣ್ಣ ತುಂಬಲು ಹೇಳಿ.',
        explainScriptEn: 'Think of a special dish you eat at home — maybe dosa, laddoo, or chapati! Draw and colour it neatly.',
        englishContent: 'Draw and colour the special dishes you eat at home.',
        action: 'Use our drawing canvas (Thin, Medium, Thick brush + Eraser) or notebook.',
        expectedResponse: 'Children draw and name their favourite home dish.',
        audioText: 'Say the names of the special dishes you eat at home. Draw and colour them!',
      },
      {
        id: 'fwe-s5-st3',
        stepNumber: 3,
        label: 'Fun with Words: 1 & 2 Syllables (p. 103)',
        emoji: '👏',
        teacherInstructionKn: 'ಪುಟ 103 ರ 9 ಏಕ-ಉಚ್ಚಾರಾಂಶ ಮತ್ತು 7 ದ್ವಿ-ಉಚ್ಚಾರಾಂಶ ಪದಗಳನ್ನು ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಓದಿಸಿ.',
        explainScriptEn: 'One clap words: man, food, cat, hut, eat, mat, go, come, sit. Two clap words: far-mer, car-rot, mar-ket, brin-jal, man-go, break-fast, din-ner!',
        englishContent: '1 clap: man, food, cat, hut, eat, mat, go, come, sit | 2 claps: far-mer, car-rot, mar-ket, brin-jal, man-go, break-fast, din-ner.',
        action: 'Hold up 1 finger for 1-clap words and 2 fingers for 2-clap words.',
        expectedResponse: 'break-fast (2 claps)! eat (1 clap)!',
        audioText: 'One syllable: man, food, cat, hut, eat, mat, go, come, sit. Two syllables: farmer, carrot, market, brinjal, mango, breakfast, dinner.',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwe-s5-sl1',
        title: 'Food Shapes & Let Us Draw (p. 102)',
        sentence: 'Roti → Circle. Bread → Square. Samosa → Triangle. Draw your special home dish!',
        question: 'Which food in your kitchen looks like a circle?',
        teacherNoteKn: 'ವೃತ್ತ, ಚೌಕ, ತ್ರಿಕೋನ ಆಕಾರಗಳನ್ನು ಕೈಯಲ್ಲಿ ಮಾಡಿ ತೋರಿಸಿ.',
        teacherScriptEn: 'Match each food to its shape, then let children name and draw a special dish.',
        pdfPage: 5,
        isOriginalPdf: true,
      },
      {
        id: 'fwe-s5-sl2',
        title: 'Fun with Words — Syllables (p. 103)',
        sentence: '1 syllable: man, food, cat, hut, eat, mat, go, come, sit. 2 syllables: farmer, carrot, market, brinjal, mango, breakfast, dinner.',
        question: 'How many claps does "breakfast" have?',
        teacherNoteKn: 'ಪ್ರತಿ ಭಾಗಕ್ಕೂ ಸ್ಪಷ್ಟವಾಗಿ ಒಂದೊಂದು ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.',
        teacherScriptEn: 'Read each word aloud and clap smoothly for every beat.',
        pdfPage: 6,
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwe-s5-q1',
        format: 'mcq',
        prompt: 'Which shape matches a samosa?',
        options: ['Triangle', 'Circle', 'Square', 'Star'],
        correctAnswer: 'Triangle',
        teacherExplanation: 'A samosa has 3 sides — just like a triangle!',
      },
      {
        id: 'fwe-s5-q2',
        format: 'mcq',
        prompt: 'Which word has ONE syllable (1 clap)?',
        options: ['food', 'farmer', 'market', 'mango'],
        correctAnswer: 'food',
        teacherExplanation: 'Food has 1 clap. Farmer, market, and mango have 2 claps.',
      },
      {
        id: 'fwe-s5-q3',
        format: 'mcq',
        prompt: 'How many syllables are in "brinjal" (brin-jal)?',
        options: ['2', '1', '3', '4'],
        correctAnswer: '2',
        teacherExplanation: 'Brin-jal = 2 claps!',
      },
      {
        id: 'fwe-s5-q4',
        format: 'fill_blank',
        prompt: 'A slice of bread looks like a _____.',
        options: ['square', 'triangle', 'circle', 'line'],
        correctAnswer: 'square',
        teacherExplanation: 'Bread has 4 sides like a square.',
      },
    ],
    revisionSummary: 'We matched roti/bread/samosa to shapes, drew a special home dish, and clapped 1- and 2-syllable words.',
    revisionSummaryKn: 'ಆಹಾರದ ಆಕಾರಗಳು, ಚಿತ್ರ ಬಿಡಿಸುವುದು ಮತ್ತು 1 ಹಾಗೂ 2 ಉಚ್ಚಾರಾಂಶ ಪದಗಳನ್ನು ಚಪ್ಪಾಳೆಯೊಂದಿಗೆ ಕಲಿತೆವು.',
  },

  // =========================================================================
  // SESSION 6 — Picture-Sentence Match & Food Riddles (pp. 104–105, PDF pp. 7–8)
  // =========================================================================
  {
    id: 'fwe-s6',
    sceneNumber: 6,
    title: 'Picture Match & Yummy Food Riddles',
    titleKn: 'ಚಿತ್ರ-ವಾಕ್ಯ ಜೋಡಣೆ ಮತ್ತು ಆಹಾರ ಒಗಟುಗಳು',
    pagesLabel: 'pp. 104–105',
    pdfPages: [7, 8],
    contentMode: 'lesson',
    activityKind: 'match_and_riddles',
    durationMinutes: 40,
    coverImageUrl: imgFoodWeEat,
    keyWords: [
      'purple cap',
      'brown cow',
      'lunch',
      'green jeep',
      'four oranges',
      'orange',
      'coconut',
      'onion',
      'grapes',
    ],
    importantSentences: [
      'This is a purple cap.',
      'This cow is brown.',
      'This is my lunch.',
      'This is a green jeep.',
      'These are four oranges.',
      'Riddles: Orange · Coconut · Onion · Grapes.',
    ],
    warmUp: {
      type: 'simon_says',
      title: 'Detective Clues Freeze!',
      prompt: 'Put your hand over your eyes like looking through a telescope — just like the boy on the coconut tree (p. 105)!',
      promptKn: 'ಪುಟ 105 ರ ಹುಡುಗನಂತೆ ಕಣ್ಣಿಗೆ ದೂರದರ್ಶಕ ಹಿಡಿದು ಒಗಟುಗಳನ್ನು ಹುಡುಕಲು ಸಿದ್ಧರಾಗಿ!',
      actionCue: 'Make binocular circles with hands around eyes.',
      quickQuestion: 'Which vegetable makes you cry when you cut it?',
      quickAnswer: 'Onion!',
    },
    teachingSteps: [
      {
        id: 'fwe-s6-st1',
        stepNumber: 1,
        label: 'Match Images to Sentences (p. 104)',
        emoji: '🧩',
        teacherInstructionKn: 'ಪುಟ 104 ರ 5 ಚಿತ್ರಗಳನ್ನು ಸರಿಯಾದ ವಾಕ್ಯಗಳಿಗೆ ಜೋಡಿಸಿ ಓದಿಸಿ.',
        explainScriptEn: 'Let us read all 5 sentences: This is a purple cap. This cow is brown. This is my lunch. This is a green jeep. These are four oranges!',
        englishContent: 'Purple cap · Brown cow · My lunch · Green jeep · Four oranges.',
        action: 'Children point from each picture to its matching sentence.',
        expectedResponse: 'These are four oranges! This is my lunch!',
        audioText: 'This is a purple cap. This cow is brown. This is my lunch. This is a green jeep. These are four oranges.',
      },
      {
        id: 'fwe-s6-st2',
        stepNumber: 2,
        label: 'Solve All 4 Riddles! (p. 105)',
        emoji: '🤔',
        teacherInstructionKn: 'ಪುಟ 105 ರ 4 ಒಗಟುಗಳನ್ನು ಮಕ್ಕಳಿಗೆ ಓದಿ ಹೇಳಿ ಉತ್ತರ ಕಂಡುಹಿಡಿಯಲು ಪ್ರೋತ್ಸಾಹಿಸಿ.',
        explainScriptEn: 'Riddle 1: Fruit whose name is its colour → Orange! Riddle 2: Hard and brown outside, soft and white inside → Coconut! Riddle 3: Pink/white vegetable that makes you cry → Onion! Riddle 4: Green or purple fruit in a bunch → Grapes!',
        englishContent: '1. Orange · 2. Coconut · 3. Onion · 4. Grapes.',
        action: 'Cheer loudly after every riddle is solved!',
        expectedResponse: 'Orange! Coconut! Onion! Grapes!',
        audioText: 'Riddle answers: Orange, Coconut, Onion, and Grapes!',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwe-s6-sl1',
        title: 'Match Pictures to Sentences (p. 104)',
        sentence: 'This is a purple cap. This cow is brown. This is my lunch. This is a green jeep. These are four oranges.',
        question: 'Which sentence uses "These are" instead of "This is"?',
        teacherNoteKn: 'ಒಂದೇ ವಸ್ತುವಿಗೆ This is, ಹಲವು ವಸ್ತುಗಳಿಗೆ These are ಎಂದು ತೋರಿಸಿ.',
        teacherScriptEn: 'Read each sentence aloud and let learners draw a line to the right picture.',
        pdfPage: 7,
        isOriginalPdf: true,
      },
      {
        id: 'fwe-s6-sl2',
        title: 'Yummy Food Riddles (p. 105)',
        sentence: '1. Orange · 2. Coconut · 3. Onion · 4. Grapes.',
        question: 'Can you make one short fruit riddle for your friend?',
        teacherNoteKn: 'ಮಕ್ಕಳು ಒಗಟು ಕೇಳಿ ಉತ್ತರ ಹೇಳುವಾಗ ಪ್ರೋತ್ಸಾಹಿಸಿ.',
        teacherScriptEn: 'Read each riddle with mystery and pause before revealing the answer!',
        pdfPage: 8,
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwe-s6-q1',
        format: 'mcq',
        prompt: 'I am a fruit. My name is my colour. Who am I?',
        options: ['Orange', 'Banana', 'Apple', 'Grapes'],
        correctAnswer: 'Orange',
        teacherExplanation: 'Orange is both a fruit and a colour!',
      },
      {
        id: 'fwe-s6-q2',
        format: 'mcq',
        prompt: 'I am hard and brown outside, soft and white inside. Who am I?',
        options: ['Coconut', 'Onion', 'Mango', 'Carrot'],
        correctAnswer: 'Coconut',
        teacherExplanation: 'A coconut has a hard brown shell and soft white flesh inside.',
      },
      {
        id: 'fwe-s6-q3',
        format: 'mcq',
        prompt: 'If you cut me, I make you cry. Who am I?',
        options: ['Onion', 'Potato', 'Tomato', 'Grapes'],
        correctAnswer: 'Onion',
        teacherExplanation: 'Onions make our eyes water when we cut them!',
      },
      {
        id: 'fwe-s6-q4',
        format: 'mcq',
        prompt: 'I am green or purple and come in a bunch. Who am I?',
        options: ['Grapes', 'Apple', 'Coconut', 'Radish'],
        correctAnswer: 'Grapes',
        teacherExplanation: 'Grapes grow in bunches and are green or purple!',
      },
    ],
    revisionSummary: 'We matched all 5 picture sentences (p. 104) and solved all 4 food riddles (Orange, Coconut, Onion, Grapes).',
    revisionSummaryKn: 'ಪುಟ 104 ರ 5 ವಾಕ್ಯ ಜೋಡಣೆ ಹಾಗೂ ಪುಟ 105 ರ 4 ಒಗಟುಗಳನ್ನು (ಕಿತ್ತಳೆ, ತೆಂಗಿನಕಾಯಿ, ಈರುಳ್ಳಿ, ದ್ರಾಕ್ಷಿ) ಕಲಿತೆವು.',
  },
];
