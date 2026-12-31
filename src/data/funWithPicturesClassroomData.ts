import imgFunWithPictures from '../assets/images/c1_eng_fun_pictures_1797426821277.jpg';
import imgFruitMarket from '../assets/images/c1_eng_fruit_market_1797429753100.jpg';
import imgFoodWeEat from '../assets/images/c1_eng_food_we_eat_1797344660135.jpg';
import imgHealthyFood from '../assets/images/eng_healthy_junk_food_1797560632349.jpg';

export const FWP_TEXTBOOK_PDF_URL = '/assets/aistudio/aemr106_b1109285.pdf';

export const FWP_IMAGES = {
  funWithPictures: imgFunWithPictures,
  fruitMarket: imgFruitMarket,
  foodWeEat: imgFoodWeEat,
  healthyFood: imgHealthyFood,
} as const;

export type FwpActivityKind =
  | 'fruit_veg_sort'
  | 'sharing_song_count'
  | 'word_circle_chaat'
  | 'market_directions_talk'
  | 'rebus_picture_reader'
  | 'draw_colour_write'
  | 'are_these_yes_no';

export interface FwpTeachingStep {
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

export interface FwpBigBookSlide {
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

export interface FwpCheckQuestion {
  id: string;
  format: 'mcq' | 'true_false' | 'fill_blank' | 'yes_no';
  prompt: string;
  promptKn?: string;
  options?: string[];
  correctAnswer: string;
  teacherExplanation: string;
  hint?: string;
}

export interface FwpWarmUp {
  type: string;
  title: string;
  prompt: string;
  promptKn: string;
  actionCue: string;
  quickQuestion?: string;
  quickAnswer?: string;
}

export interface FwpSceneData {
  id: string;
  sceneNumber: number;
  title: string;
  titleKn: string;
  pagesLabel: string;
  pdfPages: number[];
  contentMode: 'poem' | 'story' | 'lesson';
  activityKind: FwpActivityKind;
  durationMinutes: number;
  coverImageUrl: string;
  keyWords: string[];
  importantSentences: string[];
  warmUp: FwpWarmUp;
  teachingSteps: FwpTeachingStep[];
  bigBookSlides: FwpBigBookSlide[];
  checkQuestions: FwpCheckQuestion[];
  revisionSummary: string;
  revisionSummaryKn: string;
}

export const FWP_SCENES: FwpSceneData[] = [
  // =========================================================================
  // SESSION 1 — Let us speak: Fruits & Vegetables Picture Talk (pp. 84–85, PDF pp. 1–2)
  // =========================================================================
  {
    id: 'fwp-s1',
    sceneNumber: 1,
    title: 'Fun with Pictures — Fruits & Vegetables',
    titleKn: 'ಚಿತ್ರಗಳೊಂದಿಗೆ ಮೋಜು — ಹಣ್ಣುಗಳು ಮತ್ತು ತರಕಾರಿಗಳು',
    pagesLabel: 'pp. 84–85',
    pdfPages: [1, 2],
    contentMode: 'lesson',
    activityKind: 'fruit_veg_sort',
    durationMinutes: 40,
    coverImageUrl: imgFunWithPictures,
    keyWords: [
      'fruits',
      'vegetables',
      'mango',
      'watermelon',
      'pineapple',
      'carrot',
      'brinjal',
      'cauliflower',
      'tomato',
      'capsicum',
    ],
    importantSentences: [
      'What do you see in this picture?',
      'Say the names of the fruits and vegetables that you see.',
      'Can you name the fruits that are red in colour?',
      'Can you name the green vegetables?',
      'We eat fruits and vegetables to stay healthy and strong.',
    ],
    warmUp: {
      type: 'colour_hunt',
      title: 'Market Colour Treasure Hunt!',
      prompt: 'Today we enter Unit 3: Food! Look at the sunny smiling page. Touch your tummy and smile — name one yummy fruit or vegetable you ate this week!',
      promptKn: 'ಇಂದು ನಾವು ಘಟಕ 3: ಆಹಾರ ಪ್ರಾರಂಭಿಸುತ್ತಿದ್ದೇವೆ! ಚಿತ್ರವನ್ನು ನೋಡಿ, ನೀವು ಈ ವಾರ ತಿಂದ ಒಂದು ರುಚಿಯಾದ ಹಣ್ಣು ಅಥವಾ ತರಕಾರಿಯ ಹೆಸರು ಹೇಳಿ.',
      actionCue: 'Rub your tummy happily, nod your head, and shout out one fruit or vegetable!',
      quickQuestion: 'Why should we eat fruits and vegetables every day?',
      quickAnswer: 'To stay healthy and strong!',
    },
    teachingSteps: [
      {
        id: 'fwp-s1-t1',
        stepNumber: 1,
        label: 'Line 1: Look at the Picture',
        teacherInstructionKn: 'ಬಲಭಾಗದ ದೊಡ್ಡ ಮೇಜಿನ ಮೇಲಿನ ತೆರೆದ ಬುಟ್ಟಿಗಳನ್ನು ತೋರಿಸಿ ಮಕ್ಕಳನ್ನು ಪ್ರಶ್ನಿಸಿ: "ಈ ಚಿತ್ರದಲ್ಲಿ ನಿಮಗೆ ಏನೇನು ಕಾಣಿಸುತ್ತದೆ?" ಮಕ್ಕಳು ಕನ್ನಡದಲ್ಲಿ ಹೇಳಿದರೂ ಪ್ರೋತ್ಸಾಹಿಸಿ, ನಂತರ ಇಂಗ್ಲಿಷ್ ಪದ ಹೇಳಿಸಿ.',
        explainScriptEn: 'Look closely at all the open baskets on the table! Tell me what you see: fruits, vegetables, and bright colours!',
        englishContent: 'What do you see in this picture?',
        action: 'Open both hands wide like looking at a big colourful table and ask curiously!',
        expectedResponse: 'I see fruits and vegetables!',
        audioText: 'What do you see in this picture?',
        emoji: '👀',
      },
      {
        id: 'fwp-s1-t2',
        stepNumber: 2,
        label: 'Line 2: Name Fruits & Vegetables',
        teacherInstructionKn: 'ಎರಡು ತೆರೆದ ಬುಟ್ಟಿಗಳನ್ನು ತೋರಿಸುತ್ತಾ ಒಂದೊಂದೇ ಹಣ್ಣು (mango, banana, watermelon, pineapple, apple, pear, pomegranate, cherries, grapes, orange, lemon) ಮತ್ತು ತರಕಾರಿ (cauliflower, radish, potato, carrot, brinjal, tomato, corn, pumpkin, capsicum, bottle gourd, peas, ladyfinger) ಹೆಸರುಗಳನ್ನು ಹೇಳಿಸಿ.',
        explainScriptEn: 'Point to each open basket! First name the fruits: mango, banana, watermelon, pineapple, apple, pear, pomegranate, cherries, grapes, orange, lemon. Now name the vegetables: cauliflower, radish, potato, carrot, brinjal, tomato, corn, pumpkin, capsicum, bottle gourd, peas, ladyfinger!',
        englishContent: 'Say the names of the fruits and vegetables that you see.',
        action: 'Point to each fruit and vegetable in the open baskets and say its name loudly!',
        expectedResponse: 'Mango, banana, apple, carrot, brinjal, cauliflower!',
        audioText: 'Say the names of the fruits and vegetables that you see.',
        emoji: '🧺',
      },
      {
        id: 'fwp-s1-t3',
        stepNumber: 3,
        label: 'Line 3: Red Fruits',
        teacherInstructionKn: 'ತೆರೆದ ಬುಟ್ಟಿಯಲ್ಲಿರುವ ಕೆಂಪು ಹಣ್ಣುಗಳನ್ನು (apple, cherries, pomegranate, watermelon, strawberries) ಒಂದೊಂದಾಗಿ ತೋರಿಸಿ ಹೆಸರು ಹೇಳಿಸಿ.',
        explainScriptEn: 'Look at the red fruits open on the tray! Shiny red apples, sweet cherries, ruby pomegranate seeds, juicy watermelon slices, and bright red strawberries!',
        englishContent: 'Can you name the fruits that are red in colour?',
        action: 'Point to every red fruit on the tray and clap once for each red fruit!',
        expectedResponse: 'Apple, cherry, pomegranate, watermelon, and strawberry!',
        audioText: 'Can you name the fruits that are red in colour?',
        emoji: '🍎',
      },
      {
        id: 'fwp-s1-t4',
        stepNumber: 4,
        label: 'Line 4: Green Vegetables',
        teacherInstructionKn: 'ತೆರೆದ ಬುಟ್ಟಿಯಲ್ಲಿರುವ ಹಸಿರು ತರಕಾರಿಗಳನ್ನು (capsicum, bottle gourd, peas, ladyfinger, cabbage, cucumber, beans, spinach) ತೋರಿಸಿ ಹೆಸರು ಹೇಳಿಸಿ.',
        explainScriptEn: 'Look at all the fresh green vegetables spread on the tray! Capsicum, bottle gourd, green peas, ladyfinger, cabbage, cucumber, beans, and spinach!',
        englishContent: 'Can you name the green vegetables?',
        action: 'Point to each green vegetable and pretend to take a crunchy bite!',
        expectedResponse: 'Capsicum, bottle gourd, peas, ladyfinger, cabbage, cucumber, beans, spinach!',
        audioText: 'Can you name the green vegetables?',
        emoji: '🥦',
      },
      {
        id: 'fwp-s1-t5',
        stepNumber: 5,
        label: 'Line 5: Stay Healthy & Strong',
        teacherInstructionKn: 'ನಾವು ಪ್ರತಿದಿನ ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿಗಳನ್ನು ತಿಂದರೆ ಆರೋಗ್ಯಕರವಾಗಿ ಮತ್ತು ಬಲಿಷ್ಠವಾಗಿರುತ್ತೇವೆ ಎಂದು ಮಕ್ಕಳಿಗೆ ಅಭಿನಯದೊಂದಿಗೆ ಹೇಳಿಸಿ.',
        explainScriptEn: 'Fresh fruits and crisp vegetables give us energy, vitamins, and bright smiles! Let us say our golden sentence together!',
        englishContent: 'We eat fruits and vegetables to stay healthy and strong.',
        action: 'Smile wide and flex both strong arms like the happy children in the picture!',
        expectedResponse: 'We eat fruits and vegetables to stay healthy and strong!',
        audioText: 'We eat fruits and vegetables to stay healthy and strong.',
        emoji: '💪',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwp-s1-bb1',
        title: 'Fun with Pictures — Basket Feast (p. 84)',
        word: 'fruits · vegetables',
        sentence: 'Look at all the fresh fruits and vegetables on page 84: cauliflower, radish, pineapple, capsicum, pear, pomegranate, banana, watermelon, carrot, potato, and cherries!',
        question: 'Which red fruits can you spot on page 84?',
        teacherNoteKn: 'ಮೂಲ ಚಿತ್ರದಲ್ಲಿ ಕೆಂಪು ಹಣ್ಣುಗಳು, ಹಸಿರು ತರಕಾರಿಗಳು ಮತ್ತು ಹಳದಿ ಹಣ್ಣುಗಳನ್ನು ಗುಂಪಾಗಿ ಹುಡುಕಲು ಹೇಳಿ.',
        teacherScriptEn: 'Open PDF page 1 wide so every child can point to fruits and vegetables.',
        pdfPage: 1,
        imageUrl: imgFunWithPictures,
        emoji: '🍎',
        isOriginalPdf: true,
      },
      {
        id: 'fwp-s1-bb2',
        title: 'Let us speak — Questions (a)–(h) (p. 85)',
        word: 'red fruits · green vegetables',
        sentence: 'Tomatoes, corn, brinjals, pumpkin, green grapes, mangoes, cauliflower, lemons, and jamun — answer questions (a) to (h) aloud!',
        question: 'Why do we eat fruits and vegetables?',
        teacherNoteKn: 'ಪ್ರಶ್ನೆ (a) ರಿಂದ (h) ವರೆಗೆ ಎಲ್ಲಾ ಮಕ್ಕಳೂ ಮಾತನಾಡುವಂತೆ ಪ್ರೋತ್ಸಾಹಿಸಿ.',
        teacherScriptEn: 'Show PDF page 2 clearly and read each question (a)–(h) warmly.',
        pdfPage: 2,
        imageUrl: imgHealthyFood,
        emoji: '🥕',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwp-s1-q1',
        format: 'mcq',
        prompt: 'Which of these is a RED fruit shown in the picture?',
        promptKn: 'ಚಿತ್ರದಲ್ಲಿ ಕಾಣುವ ಕೆಂಪು ಹಣ್ಣು ಯಾವುದು?',
        options: ['Apple', 'Banana', 'Cauliflower', 'Brinjal'],
        correctAnswer: 'Apple',
        teacherExplanation: 'Apples, cherries, and pomegranates are red fruits on page 84!',
      },
      {
        id: 'fwp-s1-q2',
        format: 'mcq',
        prompt: 'Which of these is a GREEN vegetable?',
        promptKn: 'ಹಸಿರು ತರಕಾರಿ ಯಾವುದು?',
        options: ['Capsicum', 'Mango', 'Cherry', 'Corn'],
        correctAnswer: 'Capsicum',
        teacherExplanation: 'Green capsicum, peas, and bottle gourd are green vegetables.',
      },
      {
        id: 'fwp-s1-q3',
        format: 'mcq',
        prompt: 'Which vegetable is white like a fluffy cloud?',
        promptKn: 'ಬಿಳಿ ಮೋಡದಂತಿರುವ ತರಕಾರಿ ಯಾವುದು?',
        options: ['Cauliflower', 'Tomato', 'Carrot', 'Brinjal'],
        correctAnswer: 'Cauliflower',
        teacherExplanation: 'Cauliflower is white with green leaves around it!',
      },
      {
        id: 'fwp-s1-q4',
        format: 'true_false',
        prompt: 'We eat fruits and vegetables to stay healthy and strong.',
        promptKn: 'ನಾವು ಆರೋಗ್ಯಕರವಾಗಿ ಮತ್ತು ಬಲಿಷ್ಠವಾಗಿರಲು ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿಗಳನ್ನು ತಿನ್ನುತ್ತೇವೆ.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! Fruits and vegetables give us vitamins and keep us strong.',
      },
    ],
    revisionSummary: 'We named fruits and vegetables from pages 84–85, spotted red fruits and green vegetables, and learned why healthy food helps us grow!',
    revisionSummaryKn: 'ನಾವು ಪುಟ 84–85 ರ ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿಗಳ ಹೆಸರು, ಬಣ್ಣ ಮತ್ತು ಆರೋಗ್ಯದ ಮಹತ್ವವನ್ನು ಕಲಿತೆವು!',
  },

  // =========================================================================
  // SESSION 2 — Let us sing: Fruits for all (p. 86, PDF p. 3)
  // =========================================================================
  {
    id: 'fwp-s2',
    sceneNumber: 2,
    title: 'Fruits for All — Action Song & Sharing',
    titleKn: 'ಎಲ್ಲರಿಗೂ ಹಣ್ಣುಗಳು — ಹಾಡು ಮತ್ತು ಹಂಚಿಕೊಳ್ಳುವುದು',
    pagesLabel: 'p. 86',
    pdfPages: [3],
    contentMode: 'poem',
    activityKind: 'sharing_song_count',
    durationMinutes: 40,
    coverImageUrl: imgFruitMarket,
    keyWords: ['mangoes', 'apples', 'tree', 'traveller', 'bird', 'squirrel', 'rabbit', 'share'],
    importantSentences: [
      'Five yellow mangoes hanging on the tree,',
      'One for the traveller who rests under the tree.',
      'One for the bird who nests on the tree.',
      'One for the squirrel who runs up the tree.',
      'One for the rabbit who lives under the tree.',
      'One for you to share with me.',
      'Five red apples hanging on the tree!',
    ],
    warmUp: {
      type: 'five_finger_tree',
      title: 'Hold Up 5 Juicy Fingers!',
      prompt: 'Hold one hand high like a leafy mango tree! Wiggle 5 fingers — each finger is one sweet golden mango ready to share!',
      promptKn: 'ನಿಮ್ಮ ಒಂದು ಕೈಯನ್ನು ಮಾವಿನ ಮರದಂತೆ ಮೇಲೆತ್ತಿ! 5 ಬೆರಳುಗಳನ್ನು ಅಲ್ಲಾಡಿಸಿ — ಪ್ರತಿಯೊಂದು ಬೆರಳೂ ಹಂಚಿಕೊಳ್ಳುವ ಸಿಹಿ ಮಾವಿನ ಹಣ್ಣು!',
      actionCue: 'Count 1-2-3-4-5 slowly on your fingers and smile warmly at your friend!',
      quickQuestion: 'How many mangoes are hanging on the tree at the start?',
      quickAnswer: 'Five yellow mangoes!',
    },
    teachingSteps: [
      {
        id: 'fwp-s2-t1',
        stepNumber: 1,
        label: 'Stanza 1: Five Yellow Mangoes',
        teacherInstructionKn: 'ಐದು ಹಳದಿ ಮಾವಿನ ಹಣ್ಣುಗಳನ್ನು ಯಾರ್ಯಾರಿಗೆ ಹಂಚಲಾಗುತ್ತದೆ ಎಂದು 5 ಬೆರಳುಗಳನ್ನು ಮಡಚುತ್ತಾ ಹಾಡಿಸಿ: traveller, bird, squirrel, rabbit, you & me.',
        explainScriptEn: 'Count down with me on five fingers! One mango for the tired traveller resting under the tree, one for the bird in her nest, one for the squirrel running up, one for the rabbit living under, and one for you to share with me!',
        englishContent: '1. Traveller · 2. Bird · 3. Squirrel · 4. Rabbit · 5. You & me (5 yellow mangoes!)',
        action: 'Fold down 1 finger for each friend in the poem as the class sings!',
        expectedResponse: 'One for you to share with me!',
        audioText: 'Five yellow mangoes hanging on the tree, one for the traveller who rests under the tree, one for the bird who nests on the tree, one for the squirrel who runs up the tree, one for the rabbit who lives under the tree, one for you to share with me.',
        emoji: '🥭',
      },
      {
        id: 'fwp-s2-t2',
        stepNumber: 2,
        label: 'Stanza 2: Five Red Apples',
        teacherInstructionKn: 'ಈಗ ಕೆಂಪು ಸೇಬಿನ ಚರಣವನ್ನು ತಾಳಬದ್ಧವಾಗಿ ಹಾಡಿ. ಮರದ ಚಿತ್ರದಲ್ಲಿ ಕೆಂಪು ಸೇಬು, ಪ್ರವಾಸಿಗ, ಹಕ್ಕಿ, ಅಳಿಲು ಮತ್ತು ಮೊಲವನ್ನು ತೋರಿಸಿ.',
        explainScriptEn: 'Now sing the second stanza for five crunchy red apples! Notice the textbook says "One less for the rabbit who lives under the tree" — talk happily about counting down and sharing local fruits too!',
        englishContent: 'Five red apples hanging on the tree — traveller, bird, squirrel, rabbit, you and me!',
        action: 'Flap arms for the bird, hop softly for the rabbit, and offer pretend apples to your neighbour!',
        expectedResponse: 'Five red apples hanging on the tree!',
        audioText: 'Five red apples hanging on the tree, one for the traveller who rests under the tree, one for the bird who nests on the tree, one for the squirrel who runs up the tree, one less for the rabbit who lives under the tree, one for you to share with me.',
        emoji: '🍎',
      },
      {
        id: 'fwp-s2-t3',
        stepNumber: 3,
        label: 'Sing with Local Fruits!',
        teacherInstructionKn: 'ಪುಟ 86 ರ ಶಿಕ್ಷಕರ ಸೂಚನೆಯಂತೆ ಬಾಳೆಹಣ್ಣು, ಪೇರಲ, ಸಪೋಟ ಇತ್ಯಾದಿ ಸ್ಥಳೀಯ ಹಣ್ಣುಗಳ ಹೆಸರು ಹಾಕಿ ಹಾಡನ್ನು ಮುಂದುವರಿಸಿ.',
        explainScriptEn: 'Let us swap the fruit! Try "Five green guavas" or "Five yellow bananas hanging on the tree!" Sharing makes every fruit twice as sweet!',
        englishContent: 'Five yellow bananas · Five green guavas · Five sweet oranges!',
        action: 'Let students choose today’s favourite local fruit for Stanza 3!',
        expectedResponse: 'Five yellow bananas hanging on the tree!',
        audioText: 'Five green guavas hanging on the tree, one for you to share with me!',
        emoji: '🍌',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwp-s2-bb1',
        title: 'Fruits for All — Mangoes, Apples & Local Fruits (p. 86)',
        word: 'mangoes · apples · bananas · guavas · share',
        sentence: 'Five yellow mangoes and five red apples hanging on the tree — sing again with local fruits like bananas, guavas, and oranges!',
        question: 'Who rests under the mango tree, and which local fruit would you add?',
        teacherNoteKn: 'ಪುಟ 86 ರ ಪದ್ಯದಲ್ಲಿ ಮಾವು, ಸೇಬು ಮತ್ತು ಸ್ಥಳೀಯ ಹಣ್ಣುಗಳನ್ನು (ಬಾಳೆಹಣ್ಣು, ಪೇರಲ, ಕಿತ್ತಳೆ) ಹಂಚಿಕೊಂಡು ಹಾಡಿಸಿ.',
        teacherScriptEn: 'Read both stanzas from textbook page 86 and invite children to sing Stanza 3 with local fruits.',
        pdfPage: 3,
        imageUrl: imgFruitMarket,
        emoji: '🥭',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwp-s2-q1',
        format: 'mcq',
        prompt: 'What colour are the mangoes in "Fruits for All"?',
        promptKn: 'ಪದ್ಯದಲ್ಲಿರುವ ಮಾವಿನ ಹಣ್ಣುಗಳ ಬಣ್ಣ ಯಾವುದು?',
        options: ['Yellow', 'Blue', 'Purple', 'Black'],
        correctAnswer: 'Yellow',
        teacherExplanation: 'The poem sings: "Five yellow mangoes hanging on the tree!"',
      },
      {
        id: 'fwp-s2-q2',
        format: 'mcq',
        prompt: 'Who runs up the tree?',
        promptKn: 'ಮರದ ಮೇಲೆ ಓಡುವ ಪ್ರಾಣಿ ಯಾವುದು?',
        options: ['Squirrel', 'Rabbit', 'Traveller', 'Cow'],
        correctAnswer: 'Squirrel',
        teacherExplanation: '"One for the squirrel who runs up the tree."',
      },
      {
        id: 'fwp-s2-q3',
        format: 'mcq',
        prompt: 'Where does the bird nest?',
        promptKn: 'ಹಕ್ಕಿ ಎಲ್ಲಿ ಗೂಡು ಕಟ್ಟುತ್ತದೆ?',
        options: ['On the tree', 'Under the ground', 'In the pond', 'Inside a bag'],
        correctAnswer: 'On the tree',
        teacherExplanation: '"One for the bird who nests on the tree."',
      },
      {
        id: 'fwp-s2-q4',
        format: 'mcq',
        prompt: 'What colour are the five apples in Stanza 2?',
        promptKn: 'ಎರಡನೇ ಚರಣದ ಐದು ಸೇಬುಗಳ ಬಣ್ಣ ಯಾವುದು?',
        options: ['Red', 'Yellow', 'Green', 'Brown'],
        correctAnswer: 'Red',
        teacherExplanation: 'Stanza 2 sings: "Five red apples hanging on the tree!"',
      },
    ],
    revisionSummary: 'We sang "Fruits for All" with 5 yellow mangoes & 5 red apples, sharing with the traveller, bird, squirrel, rabbit, and friends!',
    revisionSummaryKn: 'ನಾವು ಐದು ಹಳದಿ ಮಾವು ಮತ್ತು ಐದು ಕೆಂಪು ಸೇಬುಗಳ ಹಂಚಿಕೊಳ್ಳುವ ಹಾಡನ್ನು ಅಭಿನಯದೊಂದಿಗೆ ಹಾಡಿದೆವು!',
  },

  // =========================================================================
  // SESSION 3 — Let us speak & Let us do: Fruit Chaat Circle (p. 87, PDF p. 4)
  // =========================================================================
  {
    id: 'fwp-s3',
    sceneNumber: 3,
    title: 'Sharing Circle & Fruit Chaat Fun',
    titleKn: 'ಹಂಚಿಕೊಳ್ಳುವ ವೃತ್ತ ಮತ್ತು ಫ್ರೂಟ್ ಚಾಟ್ ಮೋಜು',
    pagesLabel: 'p. 87 (+ Poem p. 86)',
    pdfPages: [4, 3],
    contentMode: 'lesson',
    activityKind: 'word_circle_chaat',
    durationMinutes: 40,
    coverImageUrl: imgFoodWeEat,
    keyWords: ['share', 'for', 'on', 'wash', 'fruit chaat', 'circle', 'together', 'friends'],
    importantSentences: [
      'With whom does the tree share its fruits?',
      'What do you share with your brother, sister or friends?',
      'Circle the words "for" and "on" in the poem.',
      'Bring one fruit to the class. Wash it well.',
      'Sit in a circle and enjoy eating fruit chaat together.',
    ],
    warmUp: {
      type: 'wash_and_share',
      title: 'Wash, Peel, Mix & Share!',
      prompt: 'Pretend to hold one shiny apple under running water! Scrub, slice, toss gently in a bowl, and offer one imaginary spoon to your friend!',
      promptKn: 'ಒಂದು ಹಣ್ಣನ್ನು ನಲ್ಲಿಯ ನೀರಿನಲ್ಲಿ ಚೆನ್ನಾಗಿ ತೊಳೆಯುವಂತೆ, ಕತ್ತರಿಸಿ ಫ್ರೂಟ್ ಚಾಟ್ ಕಲಸುವಂತೆ ಮತ್ತು ಸ್ನೇಹಿತನಿಗೆ ಹಂಚುವಂತೆ ಅಭಿನಯಿಸಿ!',
      actionCue: 'Wash-wash-wash! Mix-mix-mix! Share with a smile!',
      quickQuestion: 'What must we ALWAYS do to a fruit before eating it?',
      quickAnswer: 'Wash it well!',
    },
    teachingSteps: [
      {
        id: 'fwp-s3-t1',
        stepNumber: 1,
        label: 'Speak About Sharing (p. 87 a–b)',
        teacherInstructionKn: 'ಮರ ಯಾರಿಗೆ ಹಣ್ಣು ಹಂಚಿತು? ನೀವು ನಿಮ್ಮ ಅಣ್ಣ, ಅಕ್ಕ, ತಮ್ಮ, ತಂಗಿ ಅಥವಾ ಸ್ನೇಹಿತರೊಂದಿಗೆ ಏನನ್ನು ಹಂಚಿಕೊಳ್ಳುತ್ತೀರಿ ಎಂದು ಕೇಳಿ.',
        explainScriptEn: 'The kind tree shared fruits with the traveller, bird, squirrel, rabbit, and us! What do YOU share with your brother, sister, or friends? Toys, crayons, lunch, or smiles!',
        englishContent: 'I share my fruits, snacks, pencils, and toys with my friends!',
        action: 'Turn to your partner and say one thing you love to share!',
        expectedResponse: 'I share my apple / crayons / lunch with my friend!',
        audioText: 'With whom does the tree share its fruits? With the traveller, the bird, the squirrel, the rabbit, and you and me.',
        emoji: '🤝',
      },
      {
        id: 'fwp-s3-t2',
        stepNumber: 2,
        label: 'Sight-Word Detective: Circle "for" and "on"',
        teacherInstructionKn: 'ಪುಟ 86 ರ "Fruits for all" ಪದ್ಯ ತೆರೆದು Brush ಬಳಸಿ "for" ಮತ್ತು "on" ಪದಗಳಿಗೆ ವೃತ್ತ (circle) ಹಾಕಿ ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ.',
        explainScriptEn: 'Open the poem page "Fruits for all" (p. 86, PDF p. 3) and turn Brush On! Find and circle every "for" and "on" right on the poem with your students!',
        englishContent: 'hanging ON the tree · nests ON the tree · One FOR the traveller · FOR the bird · FOR the squirrel · FOR the rabbit · FOR you',
        action: 'Use the Brush pen on the right to circle every "for" and "on" in the poem!',
        expectedResponse: 'I spotted "for" and "on"!',
        audioText: 'Circle the words for and on in the poem: Five yellow mangoes hanging on the tree, one for the traveller!',
        emoji: '🔍',
      },
      {
        id: 'fwp-s3-t3',
        stepNumber: 3,
        label: 'Let us do: Clean Fruit Chaat Steps',
        teacherInstructionKn: 'ಶುಚಿತ್ವದ ಕ್ರಮಗಳನ್ನು ತಿಳಿಸಿ: 1. ಹಣ್ಣು ತನ್ನಿ, 2. ಚೆನ್ನಾಗಿ ತೊಳೆಯಿರಿ, 3. ಶಿಕ್ಷಕರ ಸಹಾಯದಿಂದ ಕತ್ತರಿಸಿ, 4. ವೃತ್ತಾಕಾರದಲ್ಲಿ ಕುಳಿತು ಒಟ್ಟಿಗೆ ಸವಿಯಿರಿ!',
        explainScriptEn: 'Look at page 87! The teacher and children sit in a friendly circle and share a big bowl of fruit chaat! Remember: ALWAYS wash fruits and hands before eating!',
        englishContent: '1. Bring fruit → 2. Wash well → 3. Teacher cuts → 4. Prepare chaat → 5. Sit in a circle & share!',
        action: 'Mime passing a plate kindly and saying "Thank you!"',
        expectedResponse: 'Thank you for sharing fruit chaat!',
        audioText: 'Bring one fruit to the class. Wash it well. Your teacher will help you prepare a fruit chaat. Sit in a circle and enjoy eating it together.',
        emoji: '🥗',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwp-s3-bb1',
        title: 'Let us speak & Fruit Chaat Circle (p. 87)',
        word: 'for · on · wash · fruit chaat',
        sentence: 'Bring one fruit to the class. Wash it well. Sit in a circle and enjoy eating fruit chaat together!',
        question: 'Why should we wash fruits before making fruit chaat?',
        teacherNoteKn: 'ಹಣ್ಣುಗಳನ್ನು ತೊಳೆಯುವ ಶುಚಿತ್ವದ ಅಭ್ಯಾಸ ಹಾಗೂ "for" ಮತ್ತು "on" ಪದಗಳನ್ನು ಗುರುತಿಸುವುದನ್ನು ಒತ್ತಿ ಹೇಳಿ.',
        teacherScriptEn: 'Show PDF page 4 and walk through questions (a)–(c) and the fruit chaat steps.',
        pdfPage: 4,
        imageUrl: imgFoodWeEat,
        emoji: '🥗',
        isOriginalPdf: true,
      },
      {
        id: 'fwp-s3-bb-poem',
        title: 'Fruits for all — Poem Page (p. 86) · Circle "for" & "on"',
        word: 'Poem · p.3',
        sentence: 'Circle the words "for" and "on" in the poem.',
        question: 'Use the Brush tool to circle every "for" and "on" in the poem!',
        teacherNoteKn: 'Brush ಆನ್ ಮಾಡಿ ಪದ್ಯದಲ್ಲಿರುವ ಪ್ರತಿಯೊಂದು "for" ಮತ್ತು "on" ಪದಕ್ಕೂ ವೃತ್ತ ಹಾಕಿ ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ.',
        teacherScriptEn: 'This is the "Fruits for all" poem page (p. 86). Turn Brush On and circle every "for" and "on" together with the class!',
        pdfPage: 3,
        imageUrl: imgFoodWeEat,
        emoji: '✏️',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwp-s3-q1',
        format: 'mcq',
        prompt: 'Which two words do we circle in the poem on page 87?',
        promptKn: 'ಪುಟ 87 ರಲ್ಲಿ ಪದ್ಯದ ಯಾವ ಎರಡು ಪದಗಳಿಗೆ ವೃತ್ತ ಹಾಕಬೇಕು?',
        options: ['for and on', 'cat and dog', 'run and hop', 'red and blue'],
        correctAnswer: 'for and on',
        teacherExplanation: 'Page 87 asks: Circle the words "for" and "on" in the poem!',
      },
      {
        id: 'fwp-s3-q2',
        format: 'mcq',
        prompt: 'What should we do FIRST after bringing a fruit to class?',
        promptKn: 'ತರಗತಿಗೆ ಹಣ್ಣು ತಂದ ನಂತರ ಮೊದಲು ಏನು ಮಾಡಬೇಕು?',
        options: ['Wash it well', 'Throw it away', 'Hide it', 'Step on it'],
        correctAnswer: 'Wash it well',
        teacherExplanation: 'Always wash fruits well with clean water before cutting and eating.',
      },
      {
        id: 'fwp-s3-q3',
        format: 'mcq',
        prompt: 'Who helps children cut the fruits safely in class?',
        promptKn: 'ತರಗತಿಯಲ್ಲಿ ಹಣ್ಣುಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಕತ್ತರಿಸಲು ಯಾರು ಸಹಾಯ ಮಾಡುತ್ತಾರೆ?',
        options: ['Teacher', 'Baby bird', 'Squirrel', 'Rabbit'],
        correctAnswer: 'Teacher',
        teacherExplanation: 'Children should not cut alone — the teacher helps prepare the fruit chaat.',
      },
      {
        id: 'fwp-s3-q4',
        format: 'true_false',
        prompt: 'The children sit in a circle and enjoy eating fruit chaat together.',
        promptKn: 'ಮಕ್ಕಳು ವೃತ್ತದಲ್ಲಿ ಕುಳಿತು ಒಟ್ಟಿಗೆ ಫ್ರೂಟ್ ಚಾಟ್ ಸವಿಯುತ್ತಾರೆ.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! Sharing in a circle makes everyone happy!',
      },
    ],
    revisionSummary: 'We found "for" and "on" in the poem, talked about sharing with family & friends, and learned the clean steps to make Fruit Chaat!',
    revisionSummaryKn: 'ನಾವು ಪದ್ಯದಲ್ಲಿ "for" ಮತ್ತು "on" ಪದಗಳನ್ನು ಹುಡುಕಿ, ಹಂಚಿಕೊಳ್ಳುವಿಕೆ ಮತ್ತು ಫ್ರೂಟ್ ಚಾಟ್ ಕ್ರಮಗಳನ್ನು ಕಲಿತೆವು!',
  },

  // =========================================================================
  // SESSION 4 — Let us read: A Visit to the Market (pp. 88–90, PDF pp. 5–7)
  // =========================================================================
  {
    id: 'fwp-s4',
    sceneNumber: 4,
    title: 'A Visit to the Market — Mini & Father',
    titleKn: 'ಮಾರುಕಟ್ಟೆಗೆ ಭೇಟಿ — ಮಿನಿ ಮತ್ತು ತಂದೆ',
    pagesLabel: 'pp. 88–90',
    pdfPages: [5, 6, 7],
    contentMode: 'story',
    activityKind: 'market_directions_talk',
    durationMinutes: 40,
    coverImageUrl: imgFruitMarket,
    keyWords: [
      'Mini',
      'farmer',
      'Saturday',
      'market',
      'roses',
      'marigolds',
      'jasmine',
      'pineapples',
      'oranges',
      'watermelon',
    ],
    importantSentences: [
      'Mini’s father is a farmer. He grows vegetables in his farm.',
      'Every Saturday, Mini goes with him to the market.',
      'These are roses. These are marigolds. Those are jasmine.',
      'I can see apples, but what are those large fruits behind the apples? Those are pineapples.',
      'On the right of the apples are oranges. On the left is a big green watermelon.',
      'Sight words: his, he, them, her, around, there, those, behind, with, these.',
    ],
    warmUp: {
      type: 'market_walk',
      title: 'Step Into the Colourful Market!',
      prompt: 'Swing an imaginary cloth basket on your arm! Raise your LEFT hand and your RIGHT hand — today we walk with Mini to Saturday’s market!',
      promptKn: 'ಕೈಯಲ್ಲಿ ಒಂದು ಬಟ್ಟೆಯ ಬ್ಯಾಗ್ ಹಿಡಿದಂತೆ ಊಹಿಸಿಕೊಳ್ಳಿ! ನಿಮ್ಮ ಎಡಗೈ ಮತ್ತು ಬಲಗೈ ತೋರಿಸಿ — ಇಂದು ನಾವು ಮಿನಿಯ ಜೊತೆ ಶನಿವಾರದ ಸಂತೆಗೆ ಹೋಗೋಣ!',
      actionCue: 'Wave LEFT hand! Wave RIGHT hand! Look BEHIND you with a smile!',
      quickQuestion: 'On which day does Mini go to the market with her father?',
      quickAnswer: 'Every Saturday!',
    },
    teachingSteps: [
      {
        id: 'fwp-s4-t1',
        stepNumber: 1,
        label: 'Mini & Her Farmer Father (p. 88)',
        teacherInstructionKn: 'ಮಿನಿಯ ತಂದೆ ಒಬ್ಬ ರೈತ. ಅವರು ತೋಟದಲ್ಲಿ ತರಕಾರಿ ಬೆಳೆದು ಶನಿವಾರದಂದು ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಮಾರುತ್ತಾರೆ ಎಂದು ಓದಿ.',
        explainScriptEn: 'Meet Mini! Her father is a hardworking farmer. He grows fresh vegetables like carrots, tomatoes, and brinjals. Every Saturday, Mini goes with him to the market!',
        englishContent: 'Mini’s father is a farmer. Every Saturday, Mini goes with him to the market.',
        action: 'Pretend to carry a bright bundle of carrots just like Mini and her father!',
        expectedResponse: 'Mini’s father is a farmer!',
        audioText: 'Mini’s father is a farmer. He grows vegetables in his farm. He sells them in the market. Every Saturday, Mini goes with him to the market. Her father sells his vegetables. He takes her around the market.',
        emoji: '🧑‍🌾',
      },
      {
        id: 'fwp-s4-t2',
        stepNumber: 2,
        label: 'Flowers: These vs Those (p. 89)',
        teacherInstructionKn: 'ಹತ್ತಿರದಲ್ಲಿ ಅನೇಕ ವಸ್ತುಗಳಿದ್ದರೆ THESE (These are roses / marigolds). ದೂರದಲ್ಲಿ ಅನೇಕ ವಸ್ತುಗಳಿದ್ದರೆ THOSE (Those are jasmine). ಹೀಗೆ ಸುಲಭವಾಗಿ ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ!',
        explainScriptEn:
          'When do we use THESE and THOSE? Simple rule! Use THESE for MANY things that are NEAR you (you can touch them): "These are roses. These are marigolds." Use THOSE for MANY things that are FAR away (point with a straight arm!): "Those are jasmine."',
        englishContent: 'Near + Many → THESE (These are roses / marigolds) | Far + Many → THOSE (Those are jasmine)',
        action: 'Touch close to your table for THESE, and point far across the room for THOSE!',
        expectedResponse: 'These are roses! Those are jasmine!',
        audioText: 'We use these for many things near us: These are roses. These are marigolds. We use those for many things far away: Those are jasmine.',
        emoji: '🌼',
      },
      {
        id: 'fwp-s4-t3',
        stepNumber: 3,
        label: 'Fruits, Positions & 10 Sight Words (p. 90)',
        teacherInstructionKn: 'ಸೇಬುಗಳ ಹಿಂದೆ (behind) ಅನಾನಸ್, ಬಲಗಡೆ (right) ಕಿತ್ತಳೆ, ಎಡಗಡೆ (left) ಕಲ್ಲಂಗಡಿ ಇದೆ. ನಂತರ 10 Sight Words ಓದಿಸಿ.',
        explainScriptEn: 'Look at the fruit stall! Behind the apples: pineapples! On the right of the apples: oranges! On the left of the apples: a big green watermelon! Mini goes home with a small basket of flowers, and her father carries a bag of fruits.',
        englishContent: 'Sight words: his | he | them | her | around | there | those | behind | with | these',
        action: 'Point behind, right, and left with both hands as we read!',
        expectedResponse: 'Pineapples behind! Oranges right! Watermelon left!',
        audioText: 'Those are pineapples behind the apples. They are oranges on the right of the apples. That is watermelon on the left of the apples. Sight words: his, he, them, her, around, there, those, behind, with, these.',
        emoji: '🍍',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwp-s4-bb1',
        title: 'Mini & Her Father at the Farm (p. 88)',
        word: 'farmer · Saturday · market',
        sentence: 'Mini’s father is a farmer. He grows vegetables in his farm. Every Saturday, Mini goes with him to the market.',
        question: 'Which vegetables can you see growing on the farm?',
        teacherNoteKn: 'ರೈತರ ಶ್ರಮ ಮತ್ತು ಶನಿವಾರದ ಸಂತೆಯ ಚಿತ್ರವನ್ನು ಮಕ್ಕಳಿಗೆ ವಿವರಿಸಿ.',
        teacherScriptEn: 'Show PDF page 5 clearly and point to the carrots, cauliflower, tomatoes, and brinjals.',
        pdfPage: 5,
        imageUrl: imgFruitMarket,
        emoji: '🧑‍🌾',
        isOriginalPdf: true,
      },
      {
        id: 'fwp-s4-bb2',
        title: 'Colourful Flowers at the Market (p. 89)',
        word: 'roses · marigolds · jasmine',
        sentence: 'These are roses. These are marigolds. Those are jasmine. Mother makes a string of jasmine flowers.',
        question: 'What does Mini’s mother make with jasmine flowers?',
        teacherNoteKn: 'ಮಲ್ಲಿಗೆ ಹೂವಿನ ಮಾಲೆ, ಗುಲಾಬಿ ಮತ್ತು ಚೆಂಡು ಹೂವನ್ನು ತೋರಿಸಿ "these / those" ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.',
        teacherScriptEn: 'Read the dialogue between Mini and Father expressively on PDF page 6.',
        pdfPage: 6,
        imageUrl: imgFruitMarket,
        emoji: '🌼',
        isOriginalPdf: true,
      },
      {
        id: 'fwp-s4-bb3',
        title: 'Fruit Stall Positions & 10 Sight Words (p. 90)',
        word: 'behind · right · left · sight words',
        sentence: 'Behind apples: pineapples. Right: oranges. Left: watermelon. Sight words: his, he, them, her, around, there, those, behind, with, these.',
        question: 'What does Mini hold when returning home?',
        teacherNoteKn: 'ಸೇಬಿನ ಎಡ, ಬಲ ಮತ್ತು ಹಿಂದೆ ಇರುವ ಹಣ್ಣುಗಳನ್ನು ಗುರುತಿಸಿ 10 Sight Words ಓದಿಸಿ.',
        teacherScriptEn: 'Show PDF page 7 and highlight the Sight words box clearly.',
        pdfPage: 7,
        imageUrl: imgFruitMarket,
        emoji: '🍉',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwp-s4-q1',
        format: 'mcq',
        prompt: 'What is Mini’s father’s job?',
        promptKn: 'ಮಿನಿಯ ತಂದೆಯ ಕೆಲಸ ಏನು?',
        options: ['Farmer', 'Pilot', 'Doctor', 'Tailor'],
        correctAnswer: 'Farmer',
        teacherExplanation: 'Mini’s father is a farmer who grows vegetables.',
      },
      {
        id: 'fwp-s4-q2',
        format: 'mcq',
        prompt: 'On which day does Mini go to the market?',
        promptKn: 'ಮಿನಿ ಯಾವ ದಿನ ಮಾರುಕಟ್ಟೆಗೆ ಹೋಗುತ್ತಾಳೆ?',
        options: ['Saturday', 'Monday', 'Wednesday', 'Friday'],
        correctAnswer: 'Saturday',
        teacherExplanation: 'Every Saturday, Mini goes with him to the market.',
      },
      {
        id: 'fwp-s4-q3',
        format: 'mcq',
        prompt: 'Which large fruits are BEHIND the apples?',
        promptKn: 'ಸೇಬುಗಳ ಹಿಂದೆ ಯಾವ ದೊಡ್ಡ ಹಣ್ಣುಗಳಿವೆ?',
        options: ['Pineapples', 'Cherries', 'Grapes', 'Peas'],
        correctAnswer: 'Pineapples',
        teacherExplanation: 'Father says: "Those are pineapples."',
      },
      {
        id: 'fwp-s4-q4',
        format: 'mcq',
        prompt: 'Which big green fruit is kept on the LEFT of the apples?',
        promptKn: 'ಸೇಬುಗಳ ಎಡಭಾಗದಲ್ಲಿ ಯಾವ ದೊಡ್ಡ ಹಸಿರು ಹಣ್ಣಿದೆ?',
        options: ['Watermelon', 'Orange', 'Banana', 'Mango'],
        correctAnswer: 'Watermelon',
        teacherExplanation: 'Father says: "Oh! That is watermelon."',
      },
    ],
    revisionSummary: 'Mini visited Saturday’s market with her farmer father, saw roses, marigolds, jasmine, pineapples, oranges & watermelon, and learned 10 Sight Words!',
    revisionSummaryKn: 'ನಾವು ಮಿನಿ ಮತ್ತು ರೈತ ತಂದೆಯ ಮಾರುಕಟ್ಟೆ ಕಥೆ, ಹೂವು-ಹಣ್ಣುಗಳ ಸ್ಥಾನ ಮತ್ತು 10 Sight Words ಕಲಿತೆವು!',
  },

  // =========================================================================
  // SESSION 5 — Read Aloud & Picture Story (pp. 91–93, PDF pp. 8–10)
  // =========================================================================
  {
    id: 'fwp-s5',
    sceneNumber: 5,
    title: 'Read Aloud & Picture Market Story',
    titleKn: 'ಗಟ್ಟಿಯಾಗಿ ಓದಿ ಮತ್ತು ಚಿತ್ರ ಕಥೆ (Rebus)',
    pagesLabel: 'pp. 91–93',
    pdfPages: [8, 9, 10],
    contentMode: 'lesson',
    activityKind: 'rebus_picture_reader',
    durationMinutes: 40,
    coverImageUrl: imgFunWithPictures,
    keyWords: [
      'tomatoes',
      'potatoes',
      'oranges',
      'onions',
      'brinjals',
      'pineapples',
      'jackfruit',
      'cauliflowers',
      'radish',
      'guava',
      'cabbages',
      'peas',
    ],
    importantSentences: [
      'Is there a market near your house? With whom do you go?',
      'Read aloud: tomatoes, potatoes, oranges, onions, brinjals, pineapples, jackfruit, cauliflowers, mangoes, radish, guava, carrots, cabbages, peas.',
      'Today, my father took me to the market.',
      'I saw many fruits and vegetables there. I liked the oranges.',
      'My father bought me an orange. We bought potatoes and onions.',
      'We had a good dinner. We should NOT waste food!',
    ],
    warmUp: {
      type: 'echo_basket',
      title: 'Market Vendor Echo!',
      prompt: 'Pretend to be a cheerful market seller! Repeat each word loud and proud after me: To-ma-toes! Po-ta-toes! O-ran-ges!',
      promptKn: 'ಒಬ್ಬ ನಗುಮುಖದ ಮಾರುಕಟ್ಟೆ ವ್ಯಾಪಾರಿಯಂತೆ ನಟಿಸಿ! ನನ್ನ ನಂತರ ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ: To-ma-toes! Po-ta-toes! O-ran-ges!',
      actionCue: 'Clap out the beats for every fruit and vegetable name!',
      quickQuestion: 'Should we waste food on our plate?',
      quickAnswer: 'No! We should never waste food!',
    },
    teachingSteps: [
      {
        id: 'fwp-s5-t1',
        stepNumber: 1,
        label: 'Speak & Read Aloud: 14 Fresh Foods (pp. 91–92)',
        teacherInstructionKn: 'ಪುಟ 91–92 ರಲ್ಲಿರುವ 14 ಪದಗಳನ್ನು ಒಂದೊಂದಾಗಿ ಚಿತ್ರ ತೋರಿಸಿ ಸ್ಪಷ್ಟವಾಗಿ ಓದಿಸಿ. ಒಂದು (singular) ಮತ್ತು ಅನೇಕ (plural) ಗಮನಿಸಿ.',
        explainScriptEn: 'Look at pages 91 and 92! Let us read all 14 tasty foods together! Notice many end in -s or -es because there are MORE than one: tomatoes, potatoes, oranges, onions, brinjals, pineapples, cauliflowers, mangoes, carrots, cabbages, peas!',
        englishContent: 'tomatoes · potatoes · oranges · onions · brinjals · pineapples · jackfruit · cauliflowers · mangoes · radish · guava · carrots · cabbages · peas',
        action: 'Clap once for ONE (jackfruit, radish, guava) and clap twice for MANY (tomatoes, carrots, peas)!',
        expectedResponse: 'Clear reading of all 14 words!',
        audioText: 'Tomatoes, potatoes, oranges, onions, brinjals, pineapples, jackfruit, cauliflowers, mangoes, radish, guava, carrots, cabbages, peas.',
        emoji: '🧺',
      },
      {
        id: 'fwp-s5-t2',
        stepNumber: 2,
        label: 'Think of Words for Pictures — Rebus Story (p. 93)',
        teacherInstructionKn: 'ಪುಟ 93 ರ ಚಿತ್ರಗಳ ಸ್ಥಳದಲ್ಲಿ ಸರಿಯಾದ ಇಂಗ್ಲಿಷ್ ಪದಗಳನ್ನು (father, market, fruits, vegetables, oranges, orange, potatoes, onions) ಹೇಳಿ ವಾಕ್ಯ ಓದಿಸಿ.',
        explainScriptEn: 'Now read with your eyes! Every tiny picture hides a word: "Today, my [father] took me to the [market]. I saw many [fruits] and [vegetables] there!"',
        englishContent: 'father · market · fruits · vegetables · oranges · orange · potatoes · onions',
        action: 'Point to each picture icon and shout the hidden word together!',
        expectedResponse: 'We bought potatoes and onions. We had a good dinner!',
        audioText: 'Today, my father took me to the market. I saw many fruits and vegetables there. I liked the oranges. My father bought me an orange. We bought potatoes and onions. We had a good dinner.',
        emoji: '📖',
      },
      {
        id: 'fwp-s5-t3',
        stepNumber: 3,
        label: 'Good Habit: Do Not Waste Food',
        teacherInstructionKn: 'ರೈತರು ಕಷ್ಟಪಟ್ಟು ಆಹಾರ ಬೆಳೆಯುತ್ತಾರೆ; ಆದ್ದರಿಂದ ತಟ್ಟೆಯಲ್ಲಿ ಆಹಾರವನ್ನು ವ್ಯರ್ಥ ಮಾಡಬಾರದು ಎಂದು ಪ್ರೀತಿಯಿಂದ ತಿಳಿಸಿ.',
        explainScriptEn: 'Farmers work hard in the sun and rain to grow potatoes, onions, and fruits. Let us promise together: we will take only what we eat and NEVER waste food!',
        englishContent: 'Take what you need. Eat cleanly. Never waste food!',
        action: 'Put hand over heart and repeat: "I will not waste food!"',
        expectedResponse: 'I will not waste food!',
        audioText: 'Farmers work hard to grow our food. We should never waste food.',
        emoji: '🙏',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwp-s5-bb1',
        title: 'Let us speak & Read Aloud (p. 91)',
        word: 'tomatoes · potatoes · oranges',
        sentence: 'Is there a market near your house? Read aloud: tomatoes, potatoes, oranges!',
        question: 'With whom do you go to the market?',
        teacherNoteKn: 'ಮಾರುಕಟ್ಟೆಗೆ ಹೋದ ಅನುಭವಗಳನ್ನು ಮಕ್ಕಳಿಂದ ಹಂಚಿಕೊಳ್ಳಿಸಿ.',
        teacherScriptEn: 'Show PDF page 8 and lead a bright choral reading of the three plural words.',
        pdfPage: 8,
        imageUrl: imgFunWithPictures,
        emoji: '🍅',
        isOriginalPdf: true,
      },
      {
        id: 'fwp-s5-bb2',
        title: 'Read 11 More Fresh Names (p. 92)',
        word: 'onions · brinjals · jackfruit · guava · peas',
        sentence: 'onions, brinjals, pineapples, jackfruit, cauliflowers, mangoes, radish, guava, carrots, cabbages, peas.',
        question: 'Which vegetable here is green and grows inside a pod?',
        teacherNoteKn: 'ಹಲಸಿನ ಹಣ್ಣು (jackfruit), ಮೂಲಂಗಿ (radish) ಮತ್ತು ಪೇರಲ (guava) ಪದಗಳನ್ನು ಗಮನವಿಟ್ಟು ಓದಿಸಿ.',
        teacherScriptEn: 'Show PDF page 9 and point slowly to every single picture.',
        pdfPage: 9,
        imageUrl: imgFunWithPictures,
        emoji: '🥬',
        isOriginalPdf: true,
      },
      {
        id: 'fwp-s5-bb3',
        title: 'Picture Story — Rebus Reading (p. 93)',
        word: 'father · market · potatoes · onions',
        sentence: 'Today, my father took me to the market. We bought potatoes and onions. We had a good dinner.',
        question: 'Which fruit did the father buy for the child?',
        teacherNoteKn: 'ಪುಟ 93 ರ ಚಿತ್ರಗಳ ಬದಲಿಗೆ ಸರಿಯಾದ ಪದ ಹೇಳಿ ಪೂರ್ಣ ಕಥೆಯನ್ನು ಓದಿಸಿ.',
        teacherScriptEn: 'Show PDF page 10 and let volunteers read one line each.',
        pdfPage: 10,
        imageUrl: imgFoodWeEat,
        emoji: '📖',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwp-s5-q1',
        format: 'mcq',
        prompt: 'In the picture story (p. 93), who took the child to the market?',
        promptKn: 'ಪುಟ 93 ರ ಚಿತ್ರ ಕಥೆಯಲ್ಲಿ ಮಗುವನ್ನು ಮಾರುಕಟ್ಟೆಗೆ ಯಾರು ಕರೆದುಕೊಂಡು ಹೋದರು?',
        options: ['Father', 'Lion', 'Monkey', 'Crow'],
        correctAnswer: 'Father',
        teacherExplanation: '"Today, my father took me to the market."',
      },
      {
        id: 'fwp-s5-q2',
        format: 'mcq',
        prompt: 'Which fruit did the father buy in the story?',
        promptKn: 'ಕಥೆಯಲ್ಲಿ ತಂದೆ ಯಾವ ಹಣ್ಣನ್ನು ಖರೀದಿಸಿದರು?',
        options: ['An orange', 'A mango', 'A banana', 'A cherry'],
        correctAnswer: 'An orange',
        teacherExplanation: '"My father bought me an orange."',
      },
      {
        id: 'fwp-s5-q3',
        format: 'mcq',
        prompt: 'Which two vegetables did they buy for dinner?',
        promptKn: 'ರಾತ್ರಿ ಊಟಕ್ಕೆ ಅವರು ಯಾವ ಎರಡು ತರಕಾರಿಗಳನ್ನು ಖರೀದಿಸಿದರು?',
        options: ['Potatoes and onions', 'Apples and mangoes', 'Roses and jasmine', 'Cakes and toys'],
        correctAnswer: 'Potatoes and onions',
        teacherExplanation: '"We bought potatoes and onions. We had a good dinner."',
      },
      {
        id: 'fwp-s5-q4',
        format: 'true_false',
        prompt: 'We should waste food left on our plate.',
        promptKn: 'ನಾವು ತಟ್ಟೆಯಲ್ಲಿ ಉಳಿದ ಆಹಾರವನ್ನು ವ್ಯರ್ಥ ಮಾಡಬೇಕು.',
        options: ['True', 'False'],
        correctAnswer: 'False',
        teacherExplanation: 'Never! Farmers work hard to grow our food — we must not waste food.',
      },
    ],
    revisionSummary: 'We read 14 fruit & vegetable names, solved the page 93 picture story, and promised never to waste food!',
    revisionSummaryKn: 'ನಾವು 14 ಹಣ್ಣು-ತರಕಾರಿ ಪದಗಳು, ಚಿತ್ರ ಕಥೆ ಮತ್ತು ಆಹಾರ ವ್ಯರ್ಥ ಮಾಡದಿರುವ ಪ್ರತಿಜ್ಞೆಯನ್ನು ಕಲಿತೆವು!',
  },

  // =========================================================================
  // SESSION 6 — Let us draw & Let us write (pp. 94–95, PDF pp. 11–12)
  // =========================================================================
  {
    id: 'fwp-s6',
    sceneNumber: 6,
    title: 'Draw, Colour & Four-Line Writing',
    titleKn: 'ಚಿತ್ರ ಬಿಡಿಸಿ, ಬಣ್ಣ ಹಚ್ಚಿ ಮತ್ತು 4-ಗೆರೆ ಬರವಣಿಗೆ',
    pagesLabel: 'pp. 94–95',
    pdfPages: [11, 12],
    contentMode: 'lesson',
    activityKind: 'draw_colour_write',
    durationMinutes: 40,
    coverImageUrl: imgHealthyFood,
    keyWords: [
      'yellow mango',
      'red apple',
      'yellow banana',
      'green guava',
      'purple brinjal',
      'brown potato',
      'orange carrot',
      'white radish',
    ],
    importantSentences: [
      'Draw and colour the fruits and vegetables you like.',
      'Discuss with your friends: Why do you like these fruits and vegetables?',
      'yellow mango · red apple · yellow banana · green guava',
      'purple brinjal · brown potato · orange carrot · white radish',
    ],
    warmUp: {
      type: 'colour_air_draw',
      title: 'Air-Draw Your Yummy Fruit!',
      prompt: 'Hold up your magic finger pencil! Draw a big round red apple in the sky, then a long curved yellow banana!',
      promptKn: 'ಗಾಳಿಯಲ್ಲಿ ನಿಮ್ಮ ಬೆರಳಿನ ಪೆನ್ಸಿಲ್‌ನಿಂದ ಒಂದು ದೊಡ್ಡ ದುಂಡಗಿನ ಸೇಬು ಮತ್ತು ಬಾಗಿದ ಬಾಳೆಹಣ್ಣು ಚಿತ್ರಿಸಿ!',
      actionCue: 'Circle for apple! Curve for banana! Triangle for carrot!',
      quickQuestion: 'What colour is a brinjal?',
      quickAnswer: 'Purple!',
    },
    teachingSteps: [
      {
        id: 'fwp-s6-t1',
        stepNumber: 1,
        label: 'Draw & Colour Your Favourites (p. 94 A)',
        teacherInstructionKn: 'ತೆಳುವಾದ (Thin), ಮಧ್ಯಮ (Medium) ಮತ್ತು ದಪ್ಪ (Thick) ಬ್ರಷ್‌ಗಳು ಹಾಗೂ ಎರೇಸರ್ ಬಳಸಿ ನಿಮಗಿಷ್ಟವಾದ ಹಣ್ಣು/ತರಕಾರಿ ಚಿತ್ರಿಸಿ ಬಣ್ಣ ಹಚ್ಚಿ.',
        explainScriptEn: 'Use Thin brush for leaves and outlines, Medium brush for stems, Thick brush to fill bright colour, and Eraser to tidy up!',
        englishContent: 'I drew a ___ because it is sweet / crunchy / healthy!',
        action: 'Invite 2 children to hold up their drawing and tell why they like that food.',
        expectedResponse: 'I like red apples because they are crunchy and sweet!',
        audioText: 'Draw and colour the fruits and vegetables you like. Tell your friends why you like them.',
        emoji: '🎨',
      },
      {
        id: 'fwp-s6-t2',
        stepNumber: 2,
        label: 'Read All 8 Colour-Food Phrases',
        teacherInstructionKn: 'ಪುಟ 94 ರಲ್ಲಿರುವ 8 ಬಣ್ಣ + ಹಣ್ಣು/ತರಕಾರಿ ಪದ ಜೋಡಿಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಓದಿಸಿ.',
        explainScriptEn: 'Notice the colour word comes FIRST! yellow mango, red apple, yellow banana, green guava, purple brinjal, brown potato, orange carrot, white radish!',
        englishContent: 'yellow mango | red apple | yellow banana | green guava | purple brinjal | brown potato | orange carrot | white radish',
        action: 'Read the colour softly and the food word happily!',
        expectedResponse: 'purple brinjal! orange carrot! white radish!',
        audioText: 'Yellow mango, red apple, yellow banana, green guava, purple brinjal, brown potato, orange carrot, white radish.',
        emoji: '🌈',
      },
      {
        id: 'fwp-s6-t3',
        stepNumber: 3,
        label: 'Neat Four-Line Copying (pp. 94–95)',
        teacherInstructionKn: 'ಪುಟ 94–95 ರ ನಾಲ್ಕು ಗೆರೆಗಳಲ್ಲಿ ಅಕ್ಷರಗಳನ್ನು ಸರಿಯಾದ ಎತ್ತರದಲ್ಲಿ ಮತ್ತು ಅಂತರದಲ್ಲಿ ಬರೆಯಲು ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.',
        explainScriptEn: 'Sit straight and write neatly inside the four red-and-blue lines! Keep one tiny finger space between the colour word and the food word.',
        englishContent: 'Write all 8 phrases neatly on four-line ruled paper.',
        action: 'Check pencil grip and praise clean spacing!',
        expectedResponse: 'Neat four-line handwriting of colour-food phrases!',
        audioText: 'Write the words neatly in the four lines below.',
        emoji: '✍️',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwp-s6-bb1',
        title: 'Let us draw & Let us write (p. 94)',
        word: '8 colour-food phrases',
        sentence: 'yellow mango · red apple · yellow banana · green guava · purple brinjal · brown potato · orange carrot · white radish.',
        question: 'Which vegetable is white in colour?',
        teacherNoteKn: 'ಬಣ್ಣದ ಪದವನ್ನು ಮೊದಲು ಬರೆದು ನಂತರ ಹಣ್ಣು/ತರಕಾರಿ ಹೆಸರನ್ನು ಬರೆಯುವ ಕ್ರಮ ತೋರಿಸಿ.',
        teacherScriptEn: 'Show PDF page 11 so students see the drawing box and 8 pink word ovals.',
        pdfPage: 11,
        imageUrl: imgHealthyFood,
        emoji: '🖍️',
        isOriginalPdf: true,
      },
      {
        id: 'fwp-s6-bb2',
        title: 'Four-Line Practice Sheet (p. 95)',
        word: 'neat handwriting',
        sentence: 'Copy all 8 colour-and-food phrases neatly between the four lines!',
        question: 'Which letter goes tall up to the top red line in "apple"?',
        teacherNoteKn: 'ಎತ್ತರದ ಅಕ್ಷರಗಳು (b, d, l, t, h) ಮತ್ತು ಕೆಳಗೆ ಹೋಗುವ ಅಕ್ಷರಗಳ (p, g, y) ಬಗ್ಗೆ ಸರಳವಾಗಿ ಮಾರ್ಗದರ್ಶನ ನೀಡಿ.',
        teacherScriptEn: 'Show PDF page 12 and model one phrase slowly on the board.',
        pdfPage: 12,
        imageUrl: imgHealthyFood,
        emoji: '📝',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwp-s6-q1',
        format: 'mcq',
        prompt: 'What colour goes with "brinjal" on page 94?',
        promptKn: 'ಪುಟ 94 ರಲ್ಲಿ "brinjal" ಜೊತೆ ಯಾವ ಬಣ್ಣದ ಪದ ಇದೆ?',
        options: ['purple', 'white', 'yellow', 'orange'],
        correctAnswer: 'purple',
        teacherExplanation: 'Page 94 says: "purple brinjal".',
      },
      {
        id: 'fwp-s6-q2',
        format: 'mcq',
        prompt: 'What colour goes with "guava"?',
        promptKn: '"guava" (ಪೇರಲ) ಜೊತೆ ಯಾವ ಬಣ್ಣ ಇದೆ?',
        options: ['green', 'brown', 'red', 'purple'],
        correctAnswer: 'green',
        teacherExplanation: 'Page 94 says: "green guava".',
      },
      {
        id: 'fwp-s6-q3',
        format: 'mcq',
        prompt: 'What colour goes with "potato"?',
        promptKn: '"potato" (ಆಲೂಗಡ್ಡೆ) ಜೊತೆ ಯಾವ ಬಣ್ಣ ಇದೆ?',
        options: ['brown', 'white', 'orange', 'red'],
        correctAnswer: 'brown',
        teacherExplanation: 'Page 94 says: "brown potato".',
      },
      {
        id: 'fwp-s6-q4',
        format: 'mcq',
        prompt: 'What colour goes with "radish"?',
        promptKn: '"radish" (ಮೂಲಂಗಿ) ಜೊತೆ ಯಾವ ಬಣ್ಣ ಇದೆ?',
        options: ['white', 'purple', 'yellow', 'brown'],
        correctAnswer: 'white',
        teacherExplanation: 'Page 94 says: "white radish".',
      },
    ],
    revisionSummary: 'We drew & coloured favourite foods with Thin/Medium/Thick brushes and copied all 8 colour-food phrases neatly in four lines!',
    revisionSummaryKn: 'ನಾವು ಇಷ್ಟವಾದ ಹಣ್ಣು-ತರಕಾರಿ ಚಿತ್ರಿಸಿ ಬಣ್ಣ ಹಚ್ಚಿದೆವು ಮತ್ತು 8 ಬಣ್ಣ-ಆಹಾರ ಪದಗಳನ್ನು 4 ಗೆರೆಗಳಲ್ಲಿ ಬರೆದೆವು!',
  },

  // =========================================================================
  // SESSION 7 — Fill in the blanks: Are these…? / Is this…? (pp. 96–97, PDF pp. 13–14)
  // =========================================================================
  {
    id: 'fwp-s7',
    sceneNumber: 7,
    title: 'Are These…? / Is This…? — Yes & No!',
    titleKn: 'ಇವು…ವೇ? / ಇದು…ವೇ? — ಹೌದು ಮತ್ತು ಇಲ್ಲ!',
    pagesLabel: 'pp. 96–97',
    pdfPages: [13, 14],
    contentMode: 'lesson',
    activityKind: 'are_these_yes_no',
    durationMinutes: 40,
    coverImageUrl: imgHealthyFood,
    keyWords: [
      'onions',
      'brinjals',
      'tomatoes',
      'carrots',
      'marigolds',
      'potatoes',
      'oranges',
      'cauliflower',
      'cabbage',
      'health',
    ],
    importantSentences: [
      'Are these onions? Yes, they are. These are onions.',
      'Are these tomatoes? No, they are not. These are brinjals.',
      'Are these potatoes? No, they are not. These are tomatoes.',
      'Are these carrots? Yes, they are. These are carrots.',
      'Are these roses? No, they are not. These are marigolds.',
      'Are these pumpkins? No, they are not. These are potatoes.',
      'Are these mangoes? No, they are not. These are oranges.',
      'Is this a cabbage? Yes, it is. This is a cabbage.',
      'Vegetables are good for health. We should eat them everyday.',
    ],
    warmUp: {
      type: 'thumbs_yes_no',
      title: 'Thumbs-Up YES, Shake-Head NO!',
      prompt: 'Let us warm up our quick Yes/No game! Show a big smiling thumbs-up for "Yes, they are!" and wave gently for "No, they are not!"',
      promptKn: 'ವೇಗವಾದ ಹೌದು/ಇಲ್ಲ ಆಟ! "Yes, they are!" ಗೆ ನಗುತ್ತಾ ಥಂಬ್ಸ್-ಅಪ್ ತೋರಿಸಿ, "No, they are not!" ಗೆ ಕೈ ಬೀಸಿ ಇಲ್ಲ ಎಂದು ಹೇಳಿ!',
      actionCue: 'Thumbs-UP + nod for Yes! Gentle wave for No!',
      quickQuestion: 'If I hold up 3 red tomatoes and ask "Are these potatoes?", what do you say?',
      quickAnswer: 'No, they are not. These are tomatoes!',
    },
    teachingSteps: [
      {
        id: 'fwp-s7-t1',
        stepNumber: 1,
        label: 'Model Examples on Page 96 (When to use THESE vs THOSE)',
        teacherInstructionKn: 'ಸುಲಭ ನಿಯಮ: ಹತ್ತಿರದ ಅನೇಕ ವಸ್ತುಗಳಿಗೆ THESE (Are these onions?), ದೂರದ ಅನೇಕ ವಸ್ತುಗಳಿಗೆ THOSE, ಹತ್ತಿರದ ಒಂದೇ ವಸ್ತುವಿಗೆ THIS ಬಳಸಬೇಕು ಎಂದು ತೋರಿಸಿ.',
        explainScriptEn:
          'Simple rule for teachers & kids: Use THESE for MANY things that are NEAR you ("Are these onions? Yes, they are."). Use THOSE for MANY things that are FAR away ("Those are pineapples behind the apples."). Use THIS for just ONE thing near you ("Is this a cabbage?").',
        englishContent: 'NEAR + MANY → THESE | FAR + MANY → THOSE | NEAR + ONE → THIS',
        action: 'Hold hands close for THESE, point far for THOSE, and show 1 finger for THIS!',
        expectedResponse: 'No, they are not. These are brinjals!',
        audioText: 'Use these for many things near you. Use those for many things far away. Are these onions? Yes, they are. These are onions. Are these tomatoes? No, they are not. These are brinjals.',
        emoji: '🧅',
      },
      {
        id: 'fwp-s7-t2',
        stepNumber: 2,
        label: 'Solve Pages 96–97 Dialogues (Single Picture Q&A)',
        teacherInstructionKn: 'ಪ್ರತಿ ಪ್ರಶ್ನೆಗೂ ಬಲಭಾಗದಲ್ಲಿ ಅದರ ಒಂದೇ ಬುಟ್ಟಿಯ ಚಿತ್ರ ಬರುತ್ತದೆ. ಹೌದಾದರೆ "Yes, they are", ಇಲ್ಲದಿದ್ದರೆ "No, they are not. These are ___" ಎಂದು ಹೇಳಿಸಿ!',
        explainScriptEn:
          'Each plural question shows a basket full of MANY items in the Big Book! Point close and ask: "Are these…?" Say "Yes, they are." or "No, they are not. These are ___." Remember: THESE = near & many, THOSE = far & many, THIS = near & ONE (one single cabbage)!',
        englishContent: 'Many near: Are these…? → Yes, they are / No, they are not. | One near: Is this…? → Yes, it is!',
        action: 'Hold up 2 fingers for "Are these" and 1 finger for "Is this"!',
        expectedResponse: 'Yes, it is. This is a cabbage!',
        audioText: 'Are these roses? No, they are not. These are marigolds. Is this a cabbage? Yes, it is. This is a cabbage.',
        emoji: '🥬',
      },
      {
        id: 'fwp-s7-t3',
        stepNumber: 3,
        label: 'Healthy Vegetables Pledge (p. 97)',
        teacherInstructionKn: 'ಪುಟ 97 ರ ಕೊನೆಯಲ್ಲಿರುವ ಹಸಿರು ಸಂದೇಶವನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದಿಸಿ ಮಕ್ಕಳಿಂದ ಆರೋಗ್ಯ ಪ್ರತಿಜ್ಞೆ ಮಾಡಿಸಿ.',
        explainScriptEn: 'Read the shiny green banner together: "Vegetables are good for health. We should eat them everyday!"',
        englishContent: 'Vegetables are good for health. We should eat them everyday.',
        action: 'Flex your strong little arms and smile!',
        expectedResponse: 'Vegetables are good for health!',
        audioText: 'Vegetables are good for health. We should eat them everyday.',
        emoji: '💪',
      },
    ],
    bigBookSlides: [
      {
        id: 'fwp-s7-bb1',
        title: 'Fill in the Blanks — Onions to Marigolds (p. 96)',
        word: 'Yes, they are · No, they are not',
        sentence: 'Onions (Yes), Brinjals (No — not tomatoes), Tomatoes (No — not potatoes), Carrots (Yes), Marigolds (No — not roses)!',
        question: 'Are these roses? (point to the yellow-orange flowers)',
        teacherNoteKn: 'ಚೆಂಡು ಹೂ (marigolds) ಮತ್ತು ಗುಲಾಬಿ (roses) ನಡುವಿನ ವ್ಯತ್ಯಾಸವನ್ನು ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ.',
        teacherScriptEn: 'Show PDF page 13 and let children read both question and answer aloud.',
        pdfPage: 13,
        imageUrl: imgHealthyFood,
        emoji: '🌼',
        isOriginalPdf: true,
      },
      {
        id: 'fwp-s7-bb2',
        title: 'Potatoes, Oranges, Cauliflower & Cabbage (p. 97)',
        word: 'Are these…? · Is this…?',
        sentence: 'Potatoes (No), Oranges (No), Cauliflower (Yes), Cabbage (Is this? Yes, it is!). Vegetables are good for health!',
        question: 'Why does the last question ask "Is this a cabbage?" instead of "Are these"?',
        teacherNoteKn: 'ಒಂದು ಎಲೆಕೋಸು ಇರುವುದರಿಂದ "Is this… / Yes, it is." ಎಂದು ವಿವರಿಸಿ.',
        teacherScriptEn: 'Show PDF page 14 and celebrate finishing Unit 3 Chapter 1!',
        pdfPage: 14,
        imageUrl: imgHealthyFood,
        emoji: '🥬',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'fwp-s7-q1',
        format: 'yes_no',
        prompt: 'Picture shows bright orange-yellow marigold flowers. "Are these roses?"',
        promptKn: 'ಚಿತ್ರದಲ್ಲಿ ಚೆಂಡು ಹೂಗಳಿವೆ. "Are these roses?"',
        options: ['No, they are not', 'Yes, they are'],
        correctAnswer: 'No, they are not',
        teacherExplanation: 'No, they are not. These are marigolds!',
      },
      {
        id: 'fwp-s7-q2',
        format: 'mcq',
        prompt: 'Picture shows potatoes. "Are these pumpkins? No, they are not. These are ___."',
        promptKn: 'ಚಿತ್ರದಲ್ಲಿ ಆಲೂಗಡ್ಡೆ ಇದೆ. ಇವು ಕುಂಬಳಕಾಯಿಗಳಲ್ಲ — ಇವು ___.',
        options: ['potatoes', 'onions', 'carrots', 'apples'],
        correctAnswer: 'potatoes',
        teacherExplanation: 'These are potatoes!',
      },
      {
        id: 'fwp-s7-q3',
        format: 'mcq',
        prompt: 'Complete: "Is this a cabbage? _____, it is."',
        promptKn: 'ಪೂರ್ಣಗೊಳಿಸಿ: "Is this a cabbage? _____, it is."',
        options: ['Yes', 'No', 'They', 'Are'],
        correctAnswer: 'Yes',
        teacherExplanation: 'For one cabbage: "Yes, it is. This is a cabbage."',
      },
      {
        id: 'fwp-s7-q4',
        format: 'true_false',
        prompt: 'Vegetables are good for health. We should eat them everyday.',
        promptKn: 'ತರಕಾರಿಗಳು ಆರೋಗ್ಯಕ್ಕೆ ಒಳ್ಳೆಯದು. ನಾವು ಪ್ರತಿದಿನ ತಿನ್ನಬೇಕು.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! That is the golden health message at the bottom of page 97.',
      },
    ],
    revisionSummary: 'We mastered "Are these…? / Yes, they are / No, they are not" and "Is this a cabbage? / Yes, it is" — and took our healthy veggies pledge!',
    revisionSummaryKn: 'ನಾವು "Are these…? / Is this…?" ಪ್ರಶ್ನೆ-ಉತ್ತರಗಳನ್ನು ಮತ್ತು ಆರೋಗ್ಯ ಪ್ರತಿಜ್ಞೆಯನ್ನು ಕಲಿತೆವು!',
  },
];
