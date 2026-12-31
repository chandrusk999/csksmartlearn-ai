import type {
  LbaQuestionItem,
  LessonLearningPackage,
  TextbookExerciseItem,
  VocabularyItem,
} from '../types/step4';
import { shuffleMcqOptions } from '../utils/optionShuffle';

// Focused English storybook illustrations (Class 1 English — Mridang)
import imgGreetingsTimes from '../assets/images/c1_eng_greetings_times_1797425736811.jpg';
import imgHopJumpRhyme from '../assets/images/c1_eng_hop_jump_rhyme_1797425736392.jpg';
import imgPictureTimeNature from '../assets/images/eng_picture_time_nature_1797561420969.jpg';
import imgPtTenFishPond from '../assets/images/pt_ten_fish_pond_1798310854120.jpg';
import imgButterfliesMonkeys from '../assets/images/c1_eng_butterflies_monkeys_1797429751696.jpg';
import imgCapSellerTree from '../assets/images/eng_cap_seller_tree_monkeys_1797560629876.jpg';
import imgCapMonkeysStealing from '../assets/images/eng_cap_monkeys_stealing_1797561422739.jpg';
import imgRatHatCat from '../assets/images/eng_rat_hat_cat_1797772618807.jpg';
import imgFwpFiveMangoes from '../assets/images/fwp_bb_five_mangoes_1798309684952.jpg';
import imgFwpMiniMarket from '../assets/images/fwp_bb_mini_market_1798309684617.jpg';
import imgFwpBasketFruits from '../assets/images/fwp_open_basket_fruits_only_1798518558507.jpg';
import imgFwpSingleBrinjals from '../assets/images/fwp_s7_single_brinjals.jpg';

// Focused Kannada storybook illustrations (Class 1 Kannada — Savi Kannada 1 & 2)
import imgKanVandaneHeroes from '../assets/images/kan_vandane_heroes_1797560629256.jpg';
import imgKanSahakaaraBirds from '../assets/images/kan_sahakaara_birds_1797771689470.jpg';
import imgKanOotadaAata from '../assets/images/c1_kan_ootada_aata_1797438848185.jpg';
import imgKanHudotaWatering from '../assets/images/kan_hudota_watering_garden_1797561425580.jpg';
import imgKanRekhabhyasa from '../assets/images/kan_rekhabhyasa_writing_1797771689768.jpg';
import imgKanSummerVillage from '../assets/images/c1_kan_summer_village_1797492139078.jpg';
import imgKanKothiTickle from '../assets/images/kan_kothi_alilu_tickle_1797561424558.jpg';
import imgKanAksharaObjects from '../assets/images/kan_akshara_objects_1797772619319.jpg';
import imgKanAbbasShop from '../assets/images/kan_abbas_fruit_shop_1797561423695.jpg';

interface LessonEnrichment {
  vocabulary?: VocabularyItem[];
  textbookExercises?: TextbookExerciseItem[];
  lbaItems?: LbaQuestionItem[];
}

function vEn(
  id: string,
  word: string,
  meaning: string,
  kannadaMeaning: string,
  exampleFromSource: string,
  sourcePage: number,
  prompt: string,
  options: string[],
  correctAnswer: string,
  explanation: string,
  imageUrl?: string
): VocabularyItem {
  return {
    id,
    word,
    meaning,
    simpleExplanation: meaning,
    kannadaMeaning,
    exampleFromSource,
    sourcePage,
    imageUrl,
    practiceQuestion: {
      prompt,
      options: shuffleMcqOptions(options, correctAnswer, `${id}-v`) || options,
      correctAnswer,
      explanation,
    },
  };
}

function vKn(
  id: string,
  word: string,
  meaning: string,
  exampleFromSource: string,
  sourcePage: number,
  prompt: string,
  options: string[],
  correctAnswer: string,
  explanation: string,
  imageUrl?: string
): VocabularyItem {
  return {
    id,
    word,
    meaning,
    simpleExplanation: meaning,
    kannadaMeaning: meaning,
    exampleFromSource,
    sourcePage,
    imageUrl,
    practiceQuestion: {
      prompt,
      options: shuffleMcqOptions(options, correctAnswer, `${id}-kv`) || options,
      correctAnswer,
      explanation,
    },
  };
}

function exItem(
  id: string,
  exerciseNumber: string,
  sectionTitle: string,
  originalInstructions: string,
  originalQuestion: string,
  options: string[],
  correctAnswer: string,
  explanation: string,
  explanationKn: string,
  sourcePage: number,
  imageUrl?: string
): TextbookExerciseItem {
  return {
    id,
    exerciseNumber,
    sectionTitle,
    originalInstructions,
    originalQuestion,
    interactionType: 'multiple_choice',
    options: shuffleMcqOptions(options, correctAnswer, `${id}-ex`),
    imageUrl,
    correctAnswer,
    explanation,
    explanationKn,
    sourcePage,
    needsTeacherReview: false,
    teacherApproved: true,
  };
}

function lbaMcqItem(
  id: string,
  sourceLbaDocumentId: string,
  num: string,
  sectionTitle: string,
  question: string,
  options: string[],
  answer: string,
  explanation: string,
  explanationKn: string,
  page: number,
  imageUrl?: string
): LbaQuestionItem {
  return {
    id,
    sourceLbaDocumentId,
    sourcePage: page,
    sectionTitle,
    originalQuestionNumber: num,
    originalQuestionText: question,
    interactionType: imageUrl ? 'picture_question' : 'multiple_choice',
    imageUrl,
    options: shuffleMcqOptions(options, answer, `${id}-lba`),
    verificationLevel: 'LEVEL_2_TEXTBOOK_VERIFIED',
    verifiedAnswer: answer,
    explanation,
    explanationKn,
    needsTeacherReview: false,
    teacherApproved: true,
  };
}

/**
 * Textbook-aligned enrichment data (vocabulary, textbook exercises, and LBA items)
 * pulled from Mridang Part 1 and Savi Kannada Part 1 & 2.
 *
 * NOTE: Individual vocabulary cards intentionally leave `imageUrl` undefined so clean
 * word-matched clipart badges render instead of dense full-page textbook scans.
 * Exercises and LBA questions use focused, text-free, subject-matched storybook illustrations.
 */
export const CLASS_1_ENRICHMENT_BY_KEY: Record<string, LessonEnrichment> = {
  // ---------------------------------------------------------------------------
  // CLASS 1 ENGLISH — MRIDANG (bringing Lessons 2–9 up to Lesson 1 depth)
  // ---------------------------------------------------------------------------
  greetings: {
    vocabulary: [
      vEn('enr-grt-v1', 'afternoon', 'Middle part of the day after morning', 'ಮಧ್ಯಾಹ್ನ', 'When I meet someone in the afternoon, I say Good afternoon.', 15, 'What do we say in the afternoon?', ['Good afternoon', 'Good night', 'Good morning', 'Goodbye'], 'Good afternoon', 'We greet with Good afternoon at midday.'),
      vEn('enr-grt-v2', 'evening', 'Late afternoon before night', 'ಸಂಜೆ', 'When I meet someone in the evening, I say Good evening.', 15, 'When do we say Good evening?', ['In the evening', 'While sleeping', 'At sunrise', 'In the morning'], 'In the evening', 'We greet with Good evening when the sun goes down.'),
      vEn('enr-grt-v3', 'nest', 'A cozy home built by birds', 'ಗೂಡು', 'Mama and Papa sparrow were making a nest.', 37, 'Where did the sparrow family live?', ['In a nest', 'In a pond', 'In a cave', 'In a bus'], 'In a nest', 'Birds build nests to keep eggs and babies safe.'),
    ],
    textbookExercises: [
      exItem('enr-grt-ex1', 'TB-15', 'Let us read: Daily Greetings', 'Look at the picture and pick the right greeting.', 'When I go to bed, I say _____.', ['Good night', 'Good morning', 'Good afternoon', 'Hello'], 'Good night', 'We say Good night before going to sleep.', 'ಮಲಗಲು ಹೋಗುವ ಮುನ್ನ ಶುಭ ರಾತ್ರಿ (Good night) ಹೇಳುತ್ತೇವೆ.', 15, imgGreetingsTimes),
      exItem('enr-grt-ex2', 'TB-20', 'Hop a Little Rhyme', 'Complete the line from Page 20.', 'Hop a little, jump a little, one two _____.', ['three', 'five', 'ten', 'one'], 'three', 'The poem says: one, two, three!', 'ಪದ್ಯದಲ್ಲಿ one, two, three ಎಂದು ಬರುತ್ತದೆ.', 20, imgHopJumpRhyme),
    ],
  },
  'picture-time': {
    vocabulary: [
      vEn('enr-pt-v1', 'snake', 'A long animal with no legs', 'ಹಾವು', 'Can you see the snakes in the tree?', 47, 'Which animal slithers on the tree branch?', ['Snake', 'Duck', 'Cow', 'Fish'], 'Snake', 'Snakes have long bodies without legs.'),
      vEn('enr-pt-v2', 'deer', 'A gentle forest animal with long legs', 'ಜಿಂಕೆ', 'A brown deer stands near the tree.', 47, 'Which gentle animal has spots and long legs?', ['Deer', 'Snake', 'Frog', 'Crow'], 'Deer', 'Deer live in forests and run very fast.'),
      vEn('enr-pt-v3', 'alive', 'Living and swimming happily', 'ಜೀವಂತವಾಗಿ', 'Once I caught a fish alive.', 48, 'What word rhymes with "five" in the fish song?', ['alive', 'tree', 'knee', 'cat'], 'alive', 'Five rhymes with alive!'),
      vEn('enr-pt-v4', 'bumped', 'Hit something softly by accident', 'ತಗುಲಿತು / ಬಡಿಯಿತು', 'One fell down and bumped his knee.', 50, 'What happened to the monkey who fell down?', ['He bumped his knee', 'He ate a mango', 'He flew away', 'He swam'], 'He bumped his knee', 'Each little monkey fell and bumped his knee.'),
      vEn('enr-pt-v5', 'donkey', 'A grey farm animal that carries loads', 'ಕತ್ತೆ', 'Two donkeys stand behind the deer.', 47, 'Which grey animal is on the right side of the tree?', ['Donkey', 'Lion', 'Parrot', 'Fish'], 'Donkey', 'Donkeys have long ears and grey fur.'),
    ],
    textbookExercises: [
      exItem('enr-pt-ex1', 'TB-47', 'Let us speak: Picture Time', 'Look at the picture scene and answer.', 'How many snakes can you see on the tree?', ['Two', 'Ten', 'Zero', 'Five'], 'Two', 'There are two snakes curled on the right branch.', 'ಮರದ ಕೊಂಬೆಯ ಮೇಲೆ ಎರಡು ಹಾವುಗಳಿವೆ.', 47, imgPictureTimeNature),
      exItem('enr-pt-ex2', 'TB-48', 'Fun with Numbers (1–10)', 'Finish the rhyme from Page 48.', 'Six, seven, eight, nine, _____, then I let it go again.', ['ten', 'two', 'four', 'one'], 'ten', 'After nine comes ten!', 'ಒಂಬತ್ತರ ನಂತರ ಹತ್ತು (ten) ಬರುತ್ತದೆ.', 48, imgPtTenFishPond),
    ],
    lbaItems: [
      lbaMcqItem('enr-pt-lba1', 'curated-c1-eng-lba', 'TB-1', 'Picture Time Reading', 'Which bird is visible at the bottom left of Picture Time?', ['Hen', 'Peacock', 'Swan', 'Owl'], 'Hen', 'A yellow-orange hen stands with chicks at the bottom left.', 'ಕೆಳಗಿನ ಎಡಭಾಗದಲ್ಲಿ ಕೋಳಿ ಮತ್ತು ಮರಿಗಳು ಕಾಣಿಸುತ್ತವೆ.', 47, imgPictureTimeNature),
      lbaMcqItem('enr-pt-lba2', 'curated-c1-eng-lba', 'TB-2', 'Counting Rhyme', 'How many monkeys were jumping on the tree at the start?', ['Five', 'Two', 'Three', 'One'], 'Five', 'The rhyme begins with five little monkeys.', 'ಪದ್ಯವು ಐದು ಪುಟ್ಟ ಕೋತಿಗಳಿಂದ ಶುರುವಾಗುತ್ತದೆ.', 50, imgButterfliesMonkeys),
      lbaMcqItem('enr-pt-lba3', 'curated-c1-eng-lba', 'TB-3', 'Rhyming Words', 'Which word rhymes with "tree" in the monkey rhyme?', ['knee', 'ten', 'cat', 'fish'], 'knee', 'Tree and knee end with the same sound.', 'tree ಮತ್ತು knee ಪ್ರಾಸ ಪದಗಳು.', 50, imgButterfliesMonkeys),
    ],
  },
  'cap-seller-and-the-monkeys': {
    vocabulary: [
      vEn('enr-cap-v1', 'basket', 'A woven container used to carry things', 'ಬುಟ್ಟಿ', 'He carried many caps in a basket on his head.', 54, 'Where did the cap-seller keep his caps?', ['In a basket', 'In a pocket', 'Under a rock', 'In a boat'], 'In a basket', 'He carried caps in a big basket on his head.'),
      vEn('enr-cap-v2', 'empty', 'Having nothing inside', 'ಖಾಲಿ', 'He saw the basket was empty!', 55, 'What does "empty" mean?', ['Nothing inside', 'Very heavy', 'Full of water', 'Bright red'], 'Nothing inside', 'The monkeys took every cap, leaving the basket empty.'),
      vEn('enr-cap-v3', 'fists', 'Hands closed tightly', 'ಮುಷ್ಟಿಗಳು', 'The cap-seller shook his fists at the monkeys.', 55, 'What did the cap-seller shake at the monkeys?', ['His fists', 'His shoes', 'His book', 'A bell'], 'His fists', 'He shook his fists and the monkeys copied him.'),
      vEn('enr-cap-v4', 'butterflies', 'Colourful flying insects', 'ಚಿಟ್ಟೆಗಳು', 'Butterflies, butterflies, up, up, up!', 63, 'Where do butterflies fly in the poem?', ['Up, down, in, out', 'Under the sea', 'Inside a cave', 'Only at night'], 'Up, down, in, out', 'Butterflies flutter up, down, in, and out.'),
      vEn('enr-cap-v5', 'clever', 'Smart and quick to think', 'ಜಾಣ', 'The clever cap-seller threw his own cap down.', 56, 'Why was the cap-seller clever?', ['He used the monkeys copying habit', 'He climbed the tall tree', 'He bought a car', 'He slept all day'], 'He used the monkeys copying habit', 'He threw his cap down so monkeys copied and returned all caps.'),
    ],
    textbookExercises: [
      exItem('enr-cap-ex1', 'TB-55', 'Story Sequencing', 'Look at the story illustration.', 'What did the cap-seller see when he woke up?', ['Monkeys wearing his caps', 'A cat sleeping', 'Birds eating mangoes', 'Children singing'], 'Monkeys wearing his caps', 'When he looked up, every monkey was wearing a cap.', 'ಎದ್ದು ಮೇಲೆ ನೋಡಿದಾಗ ಕೋತಿಗಳು ಟೋಪಿ ಧರಿಸಿದ್ದವು.', 55, imgCapMonkeysStealing),
      exItem('enr-cap-ex2', 'TB-68', 'Catch Me If You Can', 'Look at the cat and rat illustration.', 'Where did the little rat hide from the fat cat?', ['In a hat', 'In a cup', 'On a bed', 'In a box'], 'In a hat', 'A little rat saw her and hid in a hat!', 'ಪುಟ್ಟ ಇಲಿ ಟೋಪಿಯಲ್ಲಿ (hat) ಅಡಗಿಕೊಂಡಿತು.', 68, imgRatHatCat),
    ],
    lbaItems: [
      lbaMcqItem('enr-cap-lba1', 'curated-c1-eng-lba', 'TB-1', 'Story Recall', 'Where did the cap-seller fall asleep?', ['Under a tree', 'Inside a shop', 'On a boat', 'Near a river'], 'Under a tree', 'He rested and slept under a shady tree.', 'ಟೋಪಿ ಮಾರುವವನು ಮರದ ಕೆಳಗೆ ಮಲಗಿದ್ದನು.', 54, imgCapSellerTree),
      lbaMcqItem('enr-cap-lba2', 'curated-c1-eng-lba', 'TB-2', 'Opposites', 'What is the opposite of "up" from the Butterflies poem?', ['down', 'in', 'fast', 'big'], 'down', 'Up and down are opposites.', 'up (ಮೇಲೆ) ವಿರುದ್ಧ ಪದ down (ಕೆಳಗೆ).', 63, imgButterfliesMonkeys),
      lbaMcqItem('enr-cap-lba3', 'curated-c1-eng-lba', 'TB-3', 'Phonics (-at words)', 'Which word rhymes with "cat" and "rat"?', ['hat', 'cup', 'dog', 'sun'], 'hat', 'Cat, rat, and hat all end with -at.', 'cat, rat, hat ಇವು -at ಪ್ರಾಸ ಪದಗಳು.', 68, imgRatHatCat),
    ],
  },
  'a-farm': {
    vocabulary: [
      vEn('enr-farm-v1', 'barn', 'A big farm house for animals and hay', 'ಕೊಟ್ಟಿಗೆ / ಉಗ್ರಾಣ', 'Animals rest inside the red barn on the farm.', 41, 'Where do farm animals shelter at night?', ['In a barn', 'On a cloud', 'In a ship', 'In a mall'], 'In a barn', 'A barn keeps farm animals dry and safe.'),
      vEn('enr-farm-v2', 'tractor', 'A strong farm vehicle for ploughing fields', 'ಟ್ರ್ಯಾಕ್ಟರ್', 'Grandpa drives a tractor in the farm field.', 42, 'Which machine helps farmers plough soil?', ['Tractor', 'Boat', 'Scooter', 'Swing'], 'Tractor', 'Tractors pull ploughs and carry heavy crops.'),
      vEn('enr-farm-v3', 'duckling', 'A baby duck swimming with its mother', 'ಬಾತುಕೋಳಿ ಮರಿ', 'Little ducklings swim in the farm pond.', 43, 'What is a baby duck called?', ['Duckling', 'Kitten', 'Puppy', 'Calf'], 'Duckling', 'A baby duck is called a duckling.'),
      vEn('enr-farm-v4', 'calf', 'A baby cow', 'ಕರು', 'The gentle cow stays near her calf.', 44, 'What is a baby cow called?', ['Calf', 'Chick', 'Cub', 'Lamb'], 'Calf', 'A baby cow is called a calf.'),
    ],
    lbaItems: [
      lbaMcqItem('enr-farm-lba1', 'curated-c1-eng-lba', 'EX-1', 'Animal Sounds', 'Which animal says "Moo-moo" on the farm?', ['Cow', 'Hen', 'Duck', 'Dog'], 'Cow', 'Cows say moo-moo.', 'ಹಸು ಅಂಬಾ (Moo-moo) ಎಂದು ಕೂಗುತ್ತದೆ.', 42),
      lbaMcqItem('enr-farm-lba2', 'curated-c1-eng-lba', 'EX-2', 'Animal Babies', 'What is a baby hen called?', ['Chick', 'Calf', 'Kid', 'Puppy'], 'Chick', 'A baby hen is a chick.', 'ಕೋಳಿ ಮರಿಗೆ chick ಎನ್ನುತ್ತಾರೆ.', 43),
      lbaMcqItem('enr-farm-lba3', 'curated-c1-eng-lba', 'EX-3', 'Farm Helpers', 'Which bird lays eggs for us?', ['Hen', 'Lion', 'Tiger', 'Crow'], 'Hen', 'Hens lay fresh eggs.', 'ಕೋಳಿ ನಮಗೆ ಮೊಟ್ಟೆ ನೀಡುತ್ತದೆ.', 44),
    ],
  },
  'fun-with-pictures': {
    vocabulary: [
      vEn('enr-fwp-v1', 'juicy', 'Full of sweet juice', 'ರಸಭರಿತವಾದ', 'Yellow mangoes are sweet and juicy.', 54, 'What does "juicy" describe?', ['Full of sweet juice', 'Dry like sand', 'Hard like stone', 'Very cold'], 'Full of sweet juice', 'Ripe mangoes and oranges are juicy fruits.', imgFwpFiveMangoes),
      vEn('enr-fwp-v2', 'market', 'A busy place to buy fruits and vegetables', 'ಮಾರುಕಟ್ಟೆ', 'We buy fresh apples at the fruit market.', 55, 'Where do we buy fresh fruits and vegetables?', ['At the market', 'In the river', 'On the roof', 'In a nest'], 'At the market', 'Vendors sell fresh produce at the market.', imgFwpMiniMarket),
      vEn('enr-fwp-v3', 'basketful', 'As much as a basket can hold', 'ಬುಟ್ಟಿ ತುಂಬ', 'A basketful of red apples stood on the table.', 56, 'What does "basketful" mean?', ['A full basket', 'An empty box', 'One small seed', 'A broken plate'], 'A full basket', 'Basketful means the whole basket is filled.', imgFwpBasketFruits),
      vEn('enr-fwp-v4', 'brinjal', 'A purple vegetable', 'ಬದನೆಕಾಯಿ', 'Brinjal is a shiny purple vegetable.', 57, 'Which vegetable is usually purple?', ['Brinjal', 'Banana', 'Mango', 'Lemon'], 'Brinjal', 'Brinjals are glossy purple vegetables.', imgFwpSingleBrinjals),
    ],
    lbaItems: [
      lbaMcqItem('enr-fwp-lba1', 'curated-c1-eng-lba', 'EX-1', 'Colours & Fruits', 'What colour are ripe mangoes?', ['Yellow', 'Blue', 'Black', 'Purple'], 'Yellow', 'Ripe mangoes are bright yellow.', 'ಹಣ್ಣಾದ ಮಾವು ಹಳದಿ ಬಣ್ಣದಲ್ಲಿರುತ್ತದೆ.', 54),
      lbaMcqItem('enr-fwp-lba2', 'curated-c1-eng-lba', 'EX-2', 'Fruits vs Vegetables', 'Which one is a leafy green vegetable?', ['Spinach', 'Apple', 'Grape', 'Papaya'], 'Spinach', 'Spinach is a healthy green vegetable.', 'ಪಾಲಕ್ ಆರೋಗ್ಯಕರ ಸೊಪ್ಪು ತರಕಾರಿ.', 56),
      lbaMcqItem('enr-fwp-lba3', 'curated-c1-eng-lba', 'EX-3', 'Counting Fruits', 'If you have 2 red apples and get 3 more, how many do you have?', ['5', '4', '3', '6'], '5', '2 + 3 = 5 apples.', '2 + 3 = 5 ಸೇಬುಗಳು.', 58),
    ],
  },
  'the-food-we-eat': {
    vocabulary: [
      vEn('enr-food-v1', 'sharing', 'Giving part of what you have to others', 'ಹಂಚಿಕೊಳ್ಳುವುದು', 'Sharing lunch with friends brings joy.', 60, 'What is a kind thing to do during lunch?', ['Sharing with friends', 'Throwing food', 'Wasting water', 'Shouting loudly'], 'Sharing with friends', 'Sharing builds friendship and kindness.'),
      vEn('enr-food-v2', 'healthy', 'Good for keeping our body strong', 'ಆರೋಗ್ಯಕರ', 'Fruits, dal, and milk are healthy foods.', 61, 'Which food keeps our body strong and healthy?', ['Fruits and milk', 'Too many chips', 'Only candies', 'Fizzy cola'], 'Fruits and milk', 'Fresh home food gives us steady energy.'),
      vEn('enr-food-v3', 'farmer', 'A person who grows grains and vegetables', 'ರೈತ', 'Thank the farmer who grows our food.', 62, 'Who grows rice, wheat, and vegetables for us?', ['Farmer', 'Pilot', 'Singer', 'Painter'], 'Farmer', 'Farmers work hard in fields to grow food.'),
      vEn('enr-food-v4', 'grains', 'Seeds like rice, ragi, and wheat', 'ಧಾನ್ಯಗಳು', 'We cook rice and ragi grains every day.', 63, 'Which of these is a food grain?', ['Rice', 'Soap', 'Chalk', 'Paper'], 'Rice', 'Rice, wheat, and ragi are healthy grains.'),
    ],
    lbaItems: [
      lbaMcqItem('enr-food-lba1', 'curated-c1-eng-lba', 'EX-1', 'Good Habits', 'What should we do before eating our meal?', ['Wash our hands', 'Jump on beds', 'Skip water', 'Play with mud'], 'Wash our hands', 'Clean hands keep germs away.', 'ಊಟದ ಮೊದಲು ಕೈ ತೊಳೆಯಬೇಕು.', 61),
      lbaMcqItem('enr-food-lba2', 'curated-c1-eng-lba', 'EX-2', 'A or An', 'Fill in the blank: I ate ____ orange.', ['an', 'a', 'the', 'is'], 'an', 'Orange starts with vowel sound o, so we use "an".', 'orange ಸ್ವರದಿಂದ ಶುರುವಾಗುವುದರಿಂದ an ಬಳಸುತ್ತೇವೆ.', 63),
      lbaMcqItem('enr-food-lba3', 'curated-c1-eng-lba', 'EX-3', 'Respecting Food', 'Should we waste food on our plate?', ['No, take only what we can eat', 'Yes, always throw it', 'Hide it under the chair', 'Drop it on the floor'], 'No, take only what we can eat', 'Never waste food because farmers work hard to grow it.', 'ಅನ್ನವನ್ನು ಎಂದಿಗೂ ವ್ಯರ್ಥ ಮಾಡಬಾರದು.', 64),
    ],
  },
  'the-four-seasons': {
    vocabulary: [
      vEn('enr-sea-v1', 'spring', 'The season when new flowers bloom', 'ವಸಂತ ಋತು', 'In spring, gardens fill with bright flowers.', 78, 'In which season do many flowers bloom?', ['Spring', 'Winter', 'Monsoon', 'Night'], 'Spring', 'Spring brings pleasant weather and blooming buds.'),
      vEn('enr-sea-v2', 'monsoon', 'The rainy season with dark clouds', 'ಮಳೆಗಾಲ', 'We carry umbrellas during monsoon.', 79, 'When do we use an umbrella and raincoat?', ['In monsoon', 'In summer sun', 'Inside bed', 'On dry days'], 'In monsoon', 'Monsoon brings refreshing rains to farms and lakes.'),
      vEn('enr-sea-v3', 'woollen', 'Warm clothes made from wool', 'ಉಣ್ಣೆಯ ಬಟ್ಟೆ', 'We wear woollen sweaters in winter.', 80, 'What kind of clothes keep us warm in winter?', ['Woollen sweaters', 'Wet shirts', 'Paper hats', 'Plastic bags'], 'Woollen sweaters', 'Wool keeps body heat inside during cold winter days.'),
      vEn('enr-sea-v4', 'puddles', 'Small pools of rainwater on the road', 'ನೀರಿನ ಗುಂಡಿಗಳು', 'Children splash in rainwater puddles.', 81, 'What appears on the ground after heavy rain?', ['Puddles', 'Snowmen', 'Sandstorms', 'Cacti'], 'Puddles', 'Rain collects in shallow pools called puddles.'),
    ],
    lbaItems: [
      lbaMcqItem('enr-sea-lba1', 'curated-c1-eng-lba', 'EX-1', 'Seasons & Clothes', 'Which clothes do we prefer on hot summer days?', ['Light cotton clothes', 'Thick woollen coats', 'Heavy raincoats', 'Two jackets'], 'Light cotton clothes', 'Cotton clothes keep us cool in summer.', 'ಬೇಸಿಗೆಯಲ್ಲಿ ಹತ್ತಿ ಬಟ್ಟೆಗಳು ತಂಪಾಗಿರುತ್ತವೆ.', 79),
      lbaMcqItem('enr-sea-lba2', 'curated-c1-eng-lba', 'EX-2', 'Seasons & Things', 'Which fruit do we enjoy most in summer?', ['Mango', 'Snowball', 'Cloud', 'Umbrella'], 'Mango', 'Sweet yellow mangoes ripen in summer.', 'ಬೇಸಿಗೆಯಲ್ಲಿ ಮಾವಿನ ಹಣ್ಣು ಸಿಗುತ್ತದೆ.', 80),
      lbaMcqItem('enr-sea-lba3', 'curated-c1-eng-lba', 'EX-3', 'Seasons Count', 'How many main seasons are taught in this lesson?', ['Four', 'Two', 'Seven', 'Nine'], 'Four', 'Spring, Summer, Monsoon, and Winter.', 'ವಸಂತ, ಬೇಸಿಗೆ, ಮಳೆಗಾಲ ಮತ್ತು ಚಳಿಗಾಲ — 4 ಋತುಗಳು.', 82),
    ],
  },
  'anandis-rainbow': {
    vocabulary: [
      vEn('enr-ana-v1', 'window', 'An opening in a wall to see outside', 'ಕಿಟಕಿ', 'Anandi woke up to look out of her window.', 84, 'Where did Anandi look out from?', ['Her window', 'Under the rug', 'Inside a cupboard', 'From a well'], 'Her window', 'She looked out of her window and saw the rainbow.'),
      vEn('enr-ana-v2', 'violet', 'The deep purple colour of the rainbow', 'ನೇರಳೆ', 'Violet is the first colour in VIBGYOR.', 85, 'Which colour starts the word VIBGYOR?', ['Violet', 'Yellow', 'Green', 'Red'], 'Violet', 'V stands for Violet.'),
      vEn('enr-ana-v3', 'indigo', 'A deep blue-purple colour', 'ಇಂಡಿಗೊ (ಕಡುನೀಲಿ)', 'Indigo sits between violet and blue.', 86, 'Which rainbow colour starts with the letter I?', ['Indigo', 'Orange', 'Red', 'Green'], 'Indigo', 'I stands for Indigo.'),
      vEn('enr-ana-v4', 'garden', 'A place where flowers and plants grow', 'ಹೂದೋಟ', 'Anandi ran out to paint flowers in her garden.', 87, 'Where did Anandi paint her flowers?', ['In her garden', 'In a boat', 'On a bus', 'On the road'], 'In her garden', 'She painted her garden flowers with rainbow colours.'),
    ],
    lbaItems: [
      lbaMcqItem('enr-ana-lba1', 'curated-c1-eng-lba', 'EX-1', 'Rainbow Colours', 'How many colours are in a rainbow?', ['Seven', 'Three', 'Five', 'Ten'], 'Seven', 'A rainbow has 7 colours (VIBGYOR).', 'ಕಾಮನಬಿಲ್ಲಿನಲ್ಲಿ 7 ಬಣ್ಣಗಳಿರುತ್ತವೆ.', 85),
      lbaMcqItem('enr-ana-lba2', 'curated-c1-eng-lba', 'EX-2', 'Story Character', 'Who was Anandi’s little cat friend?', ['Milli', 'Momo', 'Bruno', 'Kitty'], 'Milli', 'Anandi took her favourite cat Milli to the garden.', 'ಆನಂದಿಯ ಮುದ್ದಿನ ಬೆಕ್ಕಿನ ಹೆಸರು ಮಿಲ್ಲಿ.', 86),
      lbaMcqItem('enr-ana-lba3', 'curated-c1-eng-lba', 'EX-3', 'Nature Observation', 'When do we usually see a rainbow in the sky?', ['When sun shines after rain', 'At midnight', 'Inside a dark room', 'During a dust storm'], 'When sun shines after rain', 'Sunlight shining through raindrops creates a rainbow.', 'ಮಳೆ ನಿಂತು ಬಿಸಿಲು ಬಂದಾಗ ಕಾಮನಬಿಲ್ಲು ಕಾಣುತ್ತದೆ.', 88),
    ],
  },

  // ---------------------------------------------------------------------------
  // CLASS 1 KANNADA — SAVI KANNADA PART 1
  // ---------------------------------------------------------------------------
  vandane: {
    vocabulary: [
      vKn('enr-van-v1', 'ನವಮಾಸ', 'ಒಂಬತ್ತು ತಿಂಗಳುಗಳು (ತಾಯಿ ಮಗುವನ್ನು ಹೊತ್ತು ಬೆಳೆಸುವ ಅವಧಿ)', 'ನವಮಾಸ ಹೊತ್ತು ನನ್ನನು ಹೆತ್ತು ಸಾಕಿದ ತಾಯಿಗೆ ವಂದನೆ.', 2, 'ನವಮಾಸ ಎಂದರೆ ಎಷ್ಟು ತಿಂಗಳು?', ['ಒಂಬತ್ತು ತಿಂಗಳು', 'ಎರಡು ತಿಂಗಳು', 'ಆರು ತಿಂಗಳು', 'ಹತ್ತು ತಿಂಗಳು'], 'ಒಂಬತ್ತು ತಿಂಗಳು', 'ನವ ಎಂದರೆ ಒಂಬತ್ತು; ಮಾಸ ಎಂದರೆ ತಿಂಗಳು.'),
      vKn('enr-van-v2', 'ವಿದ್ಯಾ ಬುದ್ಧಿ', 'ಓದು, ತಿಳುವಳಿಕೆ ಮತ್ತು ಒಳ್ಳೆಯ ಗುಣ', 'ವಿದ್ಯಾ ಬುದ್ಧಿ ಬಾಲ್ಯದಿ ಕಲಿಸಿ ಹರಸಿದ ಗುರುವಿಗೆ ವಂದನೆ.', 2, 'ನಮಗೆ ವಿದ್ಯಾ ಬುದ್ಧಿ ಕಲಿಸುವವರು ಯಾರು?', ['ಗುರುಗಳು', 'ವೈದ್ಯರು', 'ರೈತರು', 'ಸೈನಿಕರು'], 'ಗುರುಗಳು', 'ಗುರುಗಳು ನಮಗೆ ಬಾಲ್ಯದಿಂದ ವಿದ್ಯೆ ಕಲಿಸುತ್ತಾರೆ.'),
      vKn('enr-van-v3', 'ರೋಗ', 'ಕಾಯಿಲೆ ಅಥವಾ ಅನಾರೋಗ್ಯ', 'ಬಗೆ ಬಗೆ ರೋಗವ ವಾಸಿ ಮಾಡುವ ವೈದ್ಯೆಗೆ ಮಾಡುವೆ ವಂದನೆ.', 2, 'ಬಗೆ ಬಗೆ ರೋಗವನ್ನು ವಾಸಿ ಮಾಡುವವರು ಯಾರು?', ['ವೈದ್ಯೆ / ವೈದ್ಯರು', 'ರೈತರು', 'ಸೈನಿಕರು', 'ತೋಟಗಾರರು'], 'ವೈದ್ಯೆ / ವೈದ್ಯರು', 'ರೋಗ ವಾಸಿ ಮಾಡಿ ಆರೋಗ್ಯ ಕಾಪಾಡುವವರು ವೈದ್ಯರು.'),
    ],
    textbookExercises: [
      exItem('enr-van-ex1', 'TB-1', 'ಪಾಠಪೂರ್ವ ಚಿತ್ರ ಗುರುತಿಸಿ (ಪುಟ 1)', 'ಚಿತ್ರವನ್ನು ಗಮನಿಸಿ ಉತ್ತರಿಸಿ.', 'ಸಮಾಜ ಸೇವಕರಲ್ಲಿ ದೇಶ ಕಾಯುವವರು ಯಾರು?', ['ಸೈನಿಕ', 'ವೈದ್ಯ', 'ರೈತ', 'ತಂದೆ'], 'ಸೈನಿಕ', 'ಸೈನಿಕರು ನಮ್ಮ ದೇಶವನ್ನು ಹಗಲಿರುಳು ರಕ್ಷಿಸುತ್ತಾರೆ.', 'ಸೈನಿಕರು ನಮ್ಮ ದೇಶವನ್ನು ರಕ್ಷಿಸುತ್ತಾರೆ.', 1, imgKanVandaneHeroes),
    ],
  },
  sahakaara: {
    vocabulary: [
      vKn('enr-sah-v1', 'ಸಂಗ್ರಹಿಸು', 'ಒಟ್ಟುಗೂಡಿಸು / ಕೂಡಿಡು', 'ಕೋಳಿ ಕಾಳನ್ನು ಸಂಗ್ರಹಿಸಿ ಇಟ್ಟಿತು.', 8, 'ಸಂಗ್ರಹಿಸು ಪದದ ಅರ್ಥವೇನು?', ['ಒಟ್ಟುಗೂಡಿಸು', 'ಬಿಸಾಡು', 'ಕಳೆದುಕೊಳ್ಳು', 'ಓಡು'], 'ಒಟ್ಟುಗೂಡಿಸು', 'ಪುಟ 8 ರ ಪದಗಳ ಅರ್ಥದಲ್ಲಿ: ಸಂಗ್ರಹಿಸು = ಒಟ್ಟುಗೂಡಿಸು.'),
      vKn('enr-sah-v2', 'ಬಿತ್ತು', 'ಬೀಜ ಹಾಕು', 'ಕೋಳಿ ತನ್ನ ಮರಿಗಳನ್ನು ಕೂಡಿಕೊಂಡು ರಾಗಿಯನ್ನು ಬಿತ್ತಿತು.', 8, 'ಬಿತ್ತು ಎಂದರೆ ಏನು?', ['ಬೀಜ ಹಾಕು', 'ಮರ ಕಡಿ', 'ಹಾಡು ಹೇಳು', 'ಮಲಗು'], 'ಬೀಜ ಹಾಕು', 'ಹೊಲದಲ್ಲಿ ಬೀಜ ಹಾಕುವುದನ್ನು ಬಿತ್ತು ಎನ್ನುತ್ತಾರೆ.'),
      vKn('enr-sah-v3', 'ಪೈರು', 'ಧಾನ್ಯದ ಬೆಳೆ', 'ರಾಗಿಯ ಪೈರುಗಳು ಬೆಳೆದು ದೊಡ್ಡದಾದವು.', 8, 'ಪೈರು ಎಂದರೆ ಏನು?', ['ಧಾನ್ಯದ ಬೆಳೆ', 'ನೀರಿನ ಮಡು', 'ಮನೆಯ ಬಾಗಿಲು', 'ಪಕ್ಷಿಯ ಗೂಡು'], 'ಧಾನ್ಯದ ಬೆಳೆ', 'ಹೊಲದಲ್ಲಿ ಬೆಳೆಯುವ ಧಾನ್ಯದ ಸಸ್ಯಗಳೇ ಪೈರು.'),
    ],
    textbookExercises: [
      exItem('enr-sah-ex1', 'TB-7', 'ಪಾಠ 2 — ಸಹಕಾರ (ಪುಟ 7)', 'ಚಿತ್ರ ಮತ್ತು ಕಥೆಯನ್ನು ನೆನಪಿಸಿಕೊಂಡು ಉತ್ತರಿಸಿ.', 'ಕೋಳಿ, ಗುಬ್ಬಚ್ಚಿ ಮತ್ತು ಪಾರಿವಾಳ ವಾಸವಾಗಿದ್ದ ಊರಿನ ಹೆಸರೇನು?', ['ಮಲ್ಲಿಗೆಹಳ್ಳಿ', 'ಸಂಪಿಗೆಹಳ್ಳಿ', 'ಕಮಲಹಳ್ಳಿ', 'ತೆಂಗಿನಹಳ್ಳಿ'], 'ಮಲ್ಲಿಗೆಹಳ್ಳಿ', 'ಆ ಊರಿನ ಹೆಸರು ಮಲ್ಲಿಗೆಹಳ್ಳಿ.', 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 7 ರ ಪ್ರಕಾರ ಊರಿನ ಹೆಸರು ಮಲ್ಲಿಗೆಹಳ್ಳಿ.', 7, imgKanSahakaaraBirds),
    ],
  },
  'ootada-aata': {
    vocabulary: [
      vKn('enr-oota-v1', 'ಪಲ್ಯ', 'ತರಕಾರಿಯಿಂದ ಮಾಡಿದ ಪದಾರ್ಥ', 'ಏಳು ಎಂಟು ಪಲ್ಯಕೆ ದಂಟು.', 13, 'ಪಲ್ಯ ಎಂದರೆ ಏನು?', ['ತರಕಾರಿಯಿಂದ ಮಾಡಿದ ಪದಾರ್ಥ', 'ಸಿಹಿ ಪಾನೀಯ', 'ಮರದ ಎಲೆ', 'ಒಂದು ಹೂವು'], 'ತರಕಾರಿಯಿಂದ ಮಾಡಿದ ಪದಾರ್ಥ', 'ಪುಟ 13 ರ ಪ್ರಕಾರ: ಪಲ್ಯ = ತರಕಾರಿಯಿಂದ ಮಾಡಿದ ಪದಾರ್ಥ.'),
      vKn('enr-oota-v2', 'ದಂಟು', 'ಒಂದು ಜಾತಿಯ ತರಕಾರಿ ಸೊಪ್ಪು', 'ಏಳು ಎಂಟು ಪಲ್ಯಕೆ ದಂಟು.', 13, 'ದಂಟು ಎಂದರೆ ಯಾವ ಬಗೆಯ ಆಹಾರ?', ['ತರಕಾರಿ ಸೊಪ್ಪು', 'ಸಿಹಿ ತಿಂಡಿ', 'ಹಾಲಿನ ಕೆನೆ', 'ಮಸಾಲೆ ಪುಡಿ'], 'ತರಕಾರಿ ಸೊಪ್ಪು', 'ದಂಟು ಆರೋಗ್ಯಕರ ಹಸಿರು ಸೊಪ್ಪು ತರಕಾರಿ.'),
      vKn('enr-oota-v3', 'ಮುದಿರು', 'ಮುಚ್ಚು / ಮಡಿಚು', 'ಒಂಬತ್ತು ಹತ್ತು ಎಲೆ ಮುದಿರೆತ್ತು.', 13, 'ಮುದಿರು ಪದದ ಅರ್ಥವೇನು?', ['ಮುಚ್ಚು / ಮಡಿಚು', 'ಹರಡು', 'ನಡೆ', 'ಎಸೆಯಿರಿ'], 'ಮುಚ್ಚು / ಮಡಿಚು', 'ಊಟ ಮುಗಿದ ಮೇಲೆ ಎಲೆಯನ್ನು ಮಡಿಚಿ ಎತ್ತುವುದು.'),
    ],
    textbookExercises: [
      exItem('enr-oota-ex1', 'TB-13', 'ಪ್ರಾಸ ಪದಗಳು (ಪುಟ 13)', 'ಪ್ರಾಸ ಪದಗಳನ್ನು ಗುರುತಿಸಿ.', 'ಎರಡು : ಹರಡು :: ಆರು : _____?', ['ಸಾರು', 'ದಂಟು', 'ಎತ್ತು', 'ಅನ್ನ'], 'ಸಾರು', 'ಆರು ಮತ್ತು ಸಾರು ಪ್ರಾಸ ಪದಗಳು.', 'ಐದು ಆರು ಬೇಳೆ ಸಾರು.', 13, imgKanOotadaAata),
      exItem('enr-oota-ex2', 'TB-13', 'ಬಿಟ್ಟ ಸ್ಥಳ ತುಂಬಿ (ಪುಟ 13)', 'ಪದ್ಯದ ಸಾಲನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.', 'ಒಂದು ಎರಡು _____ ಹರಡು.', ['ಬಾಳೆಲೆ', 'ತಟ್ಟೆ', 'ಬಟ್ಟೆ', 'ಪುಸ್ತಕ'], 'ಬಾಳೆಲೆ', 'ಒಂದು ಎರಡು ಬಾಳೆಲೆ ಹರಡು.', 'ಒಂದು ಎರಡು ಬಾಳೆಲೆ ಹರಡು.', 13, imgKanOotadaAata),
    ],
  },
  hoodota: {
    vocabulary: [
      vKn('enr-hoo-v1', 'ದಿನಾಲೂ', 'ಪ್ರತಿದಿನ', 'ಅಜ್ಜೀ, ನೀವು ದಿನಾಲೂ ಸಂಜೆ ಹೂದೋಟಕ್ಕೆ ಬರುತ್ತೀರಿ ಅಲ್ಲವೇ?', 17, 'ದಿನಾಲೂ ಎಂದರೆ ಏನು?', ['ಪ್ರತಿದಿನ', 'ವಾರಕ್ಕೊಮ್ಮೆ', 'ವರ್ಷಕ್ಕೊಮ್ಮೆ', 'ಒಂದೇ ದಿನ'], 'ಪ್ರತಿದಿನ', 'ಪುಟ 17: ದಿನಾಲೂ = ಪ್ರತಿದಿನ.'),
      vKn('enr-hoo-v2', 'ಜೋಕಾಲಿ', 'ಉಯ್ಯಾಲೆ / ತೂಗುಮಣೆ', 'ಅಜ್ಜಿ, ಅಲ್ಲಿ ಜೋಕಾಲಿ ಇದೆ, ನಾನು ಆಡಲೇ?', 17, 'ಜೋಕಾಲಿ ಪದದ ಅರ್ಥವೇನು?', ['ಉಯ್ಯಾಲೆ', 'ಚೆಂಡು', 'ಪುಸ್ತಕ', 'ನದಿ'], 'ಉಯ್ಯಾಲೆ', 'ಹೂದೋಟದಲ್ಲಿ ತೂಗಾಡಲು ಜೋಕಾಲಿ (ಉಯ್ಯಾಲೆ) ಇದೆ.'),
      vKn('enr-hoo-v3', 'ವ್ಯಾಯಾಮ', 'ದೇಹ ಆರೋಗ್ಯವಾಗಿರಲು ಮಾಡುವ ನಡಿಗೆ-ಚಲನೆ', 'ನಡೆಯುವುದು ದೇಹಕ್ಕೆ ಒಳ್ಳೆಯ ವ್ಯಾಯಾಮ.', 17, 'ಅಜ್ಜಿಯ ಪ್ರಕಾರ ದೇಹಕ್ಕೆ ಒಳ್ಳೆಯ ವ್ಯಾಯಾಮ ಯಾವುದು?', ['ನಡೆಯುವುದು', 'ಮಲಗುವುದು', 'ಕೂಗುವುದು', 'ಜಗಳವಾಡುವುದು'], 'ನಡೆಯುವುದು', 'ನಡೆಯುವುದು ಆರೋಗ್ಯಕ್ಕೆ ಅಗತ್ಯವಾದ ವ್ಯಾಯಾಮ.'),
    ],
    textbookExercises: [
      exItem('enr-hoo-ex1', 'TB-19', 'ಓದಿ ಹೇಳಿ ವಾಕ್ಯ (ಪುಟ 19)', 'ಚಿತ್ರ ನೋಡಿ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರಿಸಿ.', 'ಮಕ್ಕಳು ಚಿಕ್ಕಂದಿನಿಂದಲೂ ಒಳ್ಳೆಯ ಅಭ್ಯಾಸ ಬೆಳೆಸಿಕೊಳ್ಳಬೇಕು ಎಂದು ಹೇಳಿದವರು ಯಾರು?', ['ಅಜ್ಜಿ', 'ಸುಮಾ', 'ಶಿಕ್ಷಕಿ', 'ತಾತ'], 'ಅಜ್ಜಿ', 'ಅಜ್ಜಿ ಸುಮಾಳಿಗೆ ಮೆಚ್ಚಿ ಈ ಮಾತು ಹೇಳಿದರು.', 'ಪುಟ 17 ರಲ್ಲಿ ಅಜ್ಜಿ ಸುಮಾಳಿಗೆ ಈ ಮಾತು ಹೇಳಿದ್ದಾರೆ.', 19, imgKanHudotaWatering),
    ],
  },
  rekhaabhyasa: {
    vocabulary: [
      vKn('enr-rek-v1', 'ಉದ್ದ ಗೆರೆ', 'ಮೇಲಿನಿಂದ ಕೆಳಗೆ ಎಳೆಯುವ ನೇರ ಗೆರೆ', 'ಅಕ್ಷರ ಬರೆಯುವ ಮೊದಲು ಉದ್ದ ಗೆರೆ ಅಭ್ಯಾಸ ಮಾಡಿ.', 21, 'ಮೇಲಿನಿಂದ ಕೆಳಗೆ ಎಳೆಯುವ ಗೆರೆ ಯಾವುದು?', ['ಉದ್ದ ಗೆರೆ', 'ವೃತ್ತ', 'ಚುಕ್ಕೆ', 'ತ್ರಿಕೋನ'], 'ಉದ್ದ ಗೆರೆ', 'ಮೇಲಿಂದ ಕೆಳಗಿನ ನೇರ ರೇಖೆಯೇ ಉದ್ದ ಗೆರೆ.'),
      vKn('enr-rek-v2', 'ವಕ್ರ ರೇಖೆ', 'ಬಾಗಿದ ಅಥವಾ ಅಲೆ ಆಕಾರದ ಗೆರೆ', 'ಕನ್ನಡದ ಗುಂಡು ಅಕ್ಷರಗಳಿಗೆ ವಕ್ರ ರೇಖೆ ಅಗತ್ಯ.', 21, 'ಬಾಗಿದ ಗೆರೆಗೆ ಏನೆಂದು ಕರೆಯುತ್ತಾರೆ?', ['ವಕ್ರ ರೇಖೆ', 'ಅಡ್ಡ ಗೆರೆ', 'ನೇರ ಗೆರೆ', 'ಬಿಂದುವು'], 'ವಕ್ರ ರೇಖೆ', 'ಕನ್ನಡ ಅಕ್ಷರಗಳ ಸೊಬಗು ವಕ್ರ ರೇಖೆಗಳಲ್ಲಿದೆ.'),
      vKn('enr-rek-v3', 'ವೃತ್ತ', 'ಗುಂಡಗಿನ ಆಕಾರ (ಸೊನ್ನೆ ತರಹ)', 'ಗಾಳಿಯಲ್ಲಿ ದೊಡ್ಡ ವೃತ್ತ ಎಳೆದು ಅಭ್ಯಾಸ ಮಾಡಿ.', 21, 'ಸೊನ್ನೆಯಂತೆ ಗುಂಡಗಿರುವ ಆಕಾರ ಯಾವುದು?', ['ವೃತ್ತ', 'ಚೌಕ', 'ನೇರ ಗೆರೆ', 'ತ್ರಿಕೋನ'], 'ವೃತ್ತ', 'ವೃತ್ತವು ಗುಂಡಗಿನ ಸಂಪೂರ್ಣ ಆಕಾರವಾಗಿದೆ.'),
    ],
    lbaItems: [
      lbaMcqItem('enr-rek-lba1', 'curated-c1-kan-lba', 'TB-1', 'ರೇಖಾಭ್ಯಾಸ', 'ಕನ್ನಡ ಅಕ್ಷರಗಳನ್ನು ಸುಂದರವಾಗಿ ಬರೆಯಲು ಯಾವ ಅಭ್ಯಾಸ ಸಹಾಯಕ?', ['ರೇಖಾಭ್ಯಾಸ', 'ಕೇವಲ ಆಟ', 'ನಿದ್ರೆ', 'ಕಿರುಚುವುದು'], 'ರೇಖಾಭ್ಯಾಸ', 'ರೇಖಾಭ್ಯಾಸದಿಂದ ಕೈ ಹಿಡಿತ ಮತ್ತು ಅಕ್ಷರ ಸುಂದರವಾಗುತ್ತದೆ.', 'ರೇಖಾಭ್ಯಾಸದಿಂದ ಬರವಣಿಗೆ ಅಂದವಾಗುತ್ತದೆ.', 21, imgKanRekhabhyasa),
      lbaMcqItem('enr-rek-lba2', 'curated-c1-kan-lba', 'TB-2', 'ರೇಖಾಭ್ಯಾಸ', 'ಪೆನ್ಸಿಲ್ ಹಿಡಿದು ಚುಕ್ಕೆಗಳ ಮೇಲೆ ಎಳೆಯುವುದಕ್ಕೆ ಏನೆನ್ನುತ್ತಾರೆ?', ['ನಕಲು / ಗೆರೆ ಎಳೆಯುವುದು', 'ಹಾಡುವುದು', 'ಜಿಗಿಯುವುದು', 'ಕೇಳುವುದು'], 'ನಕಲು / ಗೆರೆ ಎಳೆಯುವುದು', 'ಚುಕ್ಕೆಗಳನ್ನು ಜೋಡಿಸುವುದರಿಂದ ರೇಖಾಭ್ಯಾಸ ಪೂರ್ಣವಾಗುತ್ತದೆ.', 'ಚುಕ್ಕೆ ಜೋಡಿಸುವುದರಿಂದ ಕೈ ಚಟುವಟಿಕೆ ಬಲವಾಗುತ್ತದೆ.', 21, imgKanRekhabhyasa),
    ],
  },
  'besige-rajeyali': {
    vocabulary: [
      vKn('enr-bes-v1', 'ಬೆವರು', 'ಕಷ್ಟಪಟ್ಟು ದುಡಿದಾಗ ಬರುವ ನೀರಿನ ಹನಿಗಳು', 'ಬೆವರನು ಸುರಿಸುವ ರೈತರ ಜೊತೆಯಲಿ ನಾನೂ ದುಡಿಯುವೆನು.', 31, 'ಬೆವರನು ಸುರಿಸಿ ಹೊಲದಲ್ಲಿ ದುಡಿಯುವವರು ಯಾರು?', ['ರೈತರು', 'ವೈದ್ಯರು', 'ಚಾಲಕರು', 'ಹಾಡುಗಾರರು'], 'ರೈತರು', 'ರೈತರು ಬೆವರು ಸುರಿಸಿ ಬೆಳೆ ಬೆಳೆಯುತ್ತಾರೆ.'),
      vKn('enr-bes-v2', 'ಕೌತುಕ', 'ಕುತೂಹಲ ಮತ್ತು ಆಶ್ಚರ್ಯ', 'ಜಗದಲಿ ನಡೆದಿಹ ಕೌತುಕ ವಿಷಯವ ಅವರಿಗೆ ತಿಳಿಸುವೆನು.', 31, 'ಕೌತುಕ ಎಂದರೆ ಏನು?', ['ಕುತೂಹಲ / ಆಶ್ಚರ್ಯ', 'ಭಯ', 'ಕೋಪ', 'ನಿದ್ರೆ'], 'ಕುತೂಹಲ / ಆಶ್ಚರ್ಯ', 'ಹೊಸ ಮತ್ತು ಆಶ್ಚರ್ಯಕರ ವಿಷಯಗಳೇ ಕೌತುಕ.'),
      vKn('enr-bes-v3', 'ಸೊಬಗು', 'ಸೌಂದರ್ಯ / ಅಂದ', 'ಹಚ್ಚನೆ ಹಸುರಿನ ಸುಂದರ ಸೃಷ್ಟಿಯ ಸೊಬಗನು ಕಾಣುವೆನು!', 31, 'ಸೊಬಗು ಪದದ ಅರ್ಥವೇನು?', ['ಸೌಂದರ್ಯ', 'ಕತ್ತಲೆ', 'ಬಿಸಿಲು', 'ಧೂಳು'], 'ಸೌಂದರ್ಯ', 'ಹಚ್ಚ ಹಸಿರಿನ ಪ್ರಕೃತಿಯ ಅಂದವೇ ಸೊಬಗು.'),
    ],
    textbookExercises: [
      exItem('enr-bes-ex1', 'TB-31', 'ಪದ್ಯದ ಸವಾಲು (ಪುಟ 31)', 'ಚಿತ್ರ ನೋಡಿ ಉತ್ತರಿಸಿ.', 'ಬೇಸಿಗೆ ರಜೆಯಲ್ಲಿ ಮಗು ಯಾರ ಜೊತೆ ಹಳ್ಳಿಗೆ ಹೋಗುತ್ತದೆ?', ['ಅಪ್ಪನ ಜೊತೆ', 'ಸ್ನೇಹಿತನ ಜೊತೆ', 'ವೈದ್ಯರ ಜೊತೆ', 'ಬೆಕ್ಕಿನ ಜೊತೆ'], 'ಅಪ್ಪನ ಜೊತೆ', 'ಬೇಸಿಗೆ ರಜೆಯಲಿ ಅಪ್ಪನ ಜೊತೆ ನಾ ಹಳ್ಳಿಗೆ ಹೋಗುವೆನು.', 'ಮಗು ಅಪ್ಪನ ಜೊತೆ ಹಳ್ಳಿಗೆ ಹೋಗುತ್ತದೆ.', 31, imgKanSummerVillage),
    ],
  },
  'kothi-alilu': {
    vocabulary: [
      vKn('enr-kot-v1', 'ನೇತಾಡು', 'ಕೆಳಗೆ ತೂಗಾಡು', 'ಕೋತಿಯ ಬಾಲ ನೆಲದವರೆಗೆ ನೇತಾಡುತ್ತಿತ್ತು.', 35, 'ಕೋತಿಯ ಉದ್ದ ಬಾಲ ಎಲ್ಲಿವರೆಗೆ ನೇತಾಡುತ್ತಿತ್ತು?', ['ನೆಲದವರೆಗೆ', 'ಆಕಾಶದವರೆಗೆ', 'ನದಿಯವರೆಗೆ', 'ಬೆಟ್ಟದವರೆಗೆ'], 'ನೆಲದವರೆಗೆ', 'ಮರದ ಮೇಲಿದ್ದ ಕೋತಿಯ ಬಾಲ ನೆಲದವರೆಗೆ ನೇತಾಡುತ್ತಿತ್ತು.'),
      vKn('enr-kot-v2', 'ಕಚಗುಳಿ', 'ಮೈ ಮುಟ್ಟಿದಾಗ ಬರುವ ನಗುವಿನ ಅನುಭವ', 'ಕೋತಿಗೆ ಕಚಗುಳಿ ಆಯಿತು.', 35, 'ಅಳಿಲು ಬಾಲ ಹಿಡಿದು ಜೀಕಿದಾಗ ಕೋತಿಗೆ ಏನಾಯಿತು?', ['ಕಚಗುಳಿ ಆಯಿತು', 'ನಿದ್ರೆ ಬಂತು', 'ಕೋಪ ಬಂತು', 'ಹಸಿವಾಯಿತು'], 'ಕಚಗುಳಿ ಆಯಿತು', 'ಕೋತಿ ನಗುತ್ತಾ ತಂಗಿ ನನಗೆ ಕಚಗುಳಿಯಾಗುತ್ತಿದೆ ಎಂದಿತು.'),
      vKn('enr-kot-v3', 'ಗಾಬರಿ', 'ಹೆದರಿಕೆ / ಭಯ', 'ಆಗ ಅಳಿಲಿಗೆ ಗಾಬರಿಯಾಯಿತು.', 35, 'ಗಾಬರಿ ಪದದ ಅರ್ಥವೇನು?', ['ಹೆದರಿಕೆ', 'ಸಂತೋಷ', 'ಹಸಿವು', 'ಪ್ರೀತಿ'], 'ಹೆದರಿಕೆ', 'ಕೋತಿಯ ಧ್ವನಿ ಕೇಳಿ ಅಳಿಲಿಗೆ ಕ್ಷಣ ಗಾಬರಿಯಾಯಿತು.'),
    ],
    textbookExercises: [
      exItem('enr-kot-ex1', 'TB-35', 'ಕಥೆ ಓದಿ ಉತ್ತರಿಸಿ (ಪುಟ 35)', 'ಚಿತ್ರವನ್ನು ನೋಡಿ ಉತ್ತರಿಸಿ.', 'ಅಳಿಲು ಕೋತಿಯ ಬಾಲವನ್ನು ಏನು ಎಂದು ಭಾವಿಸಿತು?', ['ಜೋಕಾಲಿ', 'ಹಗ್ಗ', 'ಹಾವು', 'ಕೋಲು'], 'ಜೋಕಾಲಿ', 'ಈ ಜೋಕಾಲಿ ಎಷ್ಟು ಚಂದ! ಎಂದು ಅಳಿಲು ಜೀಕಿತು.', 'ಅಳಿಲು ಕೋತಿಯ ಬಾಲವನ್ನು ಜೋಕಾಲಿ ಎಂದು ತಿಳಿಯಿತು.', 35, imgKanKothiTickle),
    ],
  },
  'pada-odu-akshara-kali': {
    vocabulary: [
      vKn('enr-pak-v1', 'ರಸ', 'ಹಣ್ಣಿನ ಸಿಹಿ ಪಾನೀಯ (ರ ಅಕ್ಷರ)', 'ರ – ರಸ (ಕಲ್ಲಂಗಡಿ ರಸ).', 38, 'ಪುಟ 38 ರಲ್ಲಿ "ರ" ಅಕ್ಷರದಿಂದ ತೋರಿಸಿದ ಪದ ಯಾವುದು?', ['ರಸ', 'ಸರ', 'ದಸರ', 'ಅರ'], 'ರಸ', 'ರ ಅಕ್ಷರಕ್ಕೆ ಚಿತ್ರದ ಪದ: ರಸ.'),
      vKn('enr-pak-v2', 'ಗರಗಸ', 'ಮರ ಕೊಯ್ಯುವ ಸಾಧನ (ಗ ಅಕ್ಷರ)', 'ಗ – ಗರಗಸ.', 38, '"ಗ" ಅಕ್ಷರದಿಂದ ಶುರುವಾಗುವ ಪಠ್ಯದ ಪದ ಯಾವುದು?', ['ಗರಗಸ', 'ರಸ', 'ಅರ', 'ದಸರ'], 'ಗರಗಸ', 'ಗ ಅಕ್ಷರಕ್ಕೆ ಚಿತ್ರದ ಪದ: ಗರಗಸ.'),
      vKn('enr-pak-v3', 'ದಸರ', 'ಕರ್ನಾಟಕದ ನಾಡಹಬ್ಬ (ದ ಅಕ್ಷರ)', 'ದ – ದಸರ.', 38, '"ದ" ಅಕ್ಷರದಿಂದ ಶುರುವಾಗುವ ನಾಡಹಬ್ಬದ ಪದ ಯಾವುದು?', ['ದಸರ', 'ಸರ', 'ರಸ', 'ಗರಗಸ'], 'ದಸರ', 'ದ ಅಕ್ಷರಕ್ಕೆ ಚಿತ್ರದ ಪದ: ದಸರ.'),
    ],
    textbookExercises: [
      exItem('enr-pak-ex1', 'TB-38', 'ಅಕ್ಷರಾಭ್ಯಾಸ-1 (ಪುಟ 38)', 'ಚಿತ್ರಗಳ ಗುಂಪನ್ನು ನೋಡಿ ಉತ್ತರಿಸಿ.', 'ಕೊರಳಿಗೆ ಹಾಕುವ ಆಭರಣವನ್ನು "ಸ" ಅಕ್ಷರದಲ್ಲಿ ಏನೆನ್ನುತ್ತಾರೆ?', ['ಸರ', 'ರಸ', 'ಅರ', 'ಗರಗಸ'], 'ಸರ', 'ಪುಟ 38: ಸ – ಸರ.', 'ಸ ಅಕ್ಷರಕ್ಕೆ ಸರ ಚಿತ್ರ ನೀಡಲಾಗಿದೆ.', 38, imgKanAksharaObjects),
    ],
  },

  // ---------------------------------------------------------------------------
  // CLASS 1 KANNADA — SAVI KANNADA PART 2
  // ---------------------------------------------------------------------------
  chandiranetake: {
    vocabulary: [
      vKn('enr-cha-v1', 'ಬೆಳ್ಳಿ', 'ಹೊಳೆಯುವ ಬಿಳಿ ಬಣ್ಣದ ಲೋಹ', 'ಬೆಳ್ಳಿಯ ಮೋಡದ ಅಲೆಗಳ ಕಂಡು ಚಂದಿರ ಬೆದರಿಹನೇ.', 2, 'ಪದ್ಯದಲ್ಲಿ ಮೋಡದ ಅಲೆಗಳನ್ನು ಯಾವ ಬಣ್ಣಕ್ಕೆ ಹೋಲಿಸಿದ್ದಾರೆ?', ['ಬೆಳ್ಳಿ', 'ಕೆಂಪು', 'ಕಪ್ಪು', 'ಹಸಿರು'], 'ಬೆಳ್ಳಿ', 'ಬೆಳ್ಳಿಯ ಮೋಡದ ಅಲೆಗಳ ಕಂಡು ಚಂದಿರ ಬೆದರಿಹನೇ.'),
      vKn('enr-cha-v2', 'ಅರಳೆ', 'ಹತ್ತಿ', 'ಹಿಂಜಿದ ಅರಳೆಯು ಗಾಳಿಗೆ ಹಾರಿ ಮೋಡಗಳಾಗಿಹವೇ.', 2, 'ಅರಳೆ ಎಂದರೆ ಏನು?', ['ಹತ್ತಿ', 'ಕಲ್ಲು', 'ಮರ', 'ನೀರು'], 'ಹತ್ತಿ', 'ಮೋಡಗಳನ್ನು ಹಿಂಜಿದ ಹತ್ತಿಗೆ (ಅರಳೆ) ಹೋಲಿಸಿದ್ದಾರೆ.'),
      vKn('enr-cha-v3', 'ಸೆರೆ', 'ಬಂಧನ / ಅಡ್ಡಿ', 'ಕರಗಿದ ಮೋಡದ ಸೆರೆಯನು ಹರಿಯುತ ಬಾನಲಿ ತೇಲುವನು.', 2, 'ಮೋಡ ಕರಗಿದಾಗ ಚಂದಿರ ಏನು ಮಾಡುತ್ತಾನೆ?', ['ನಗುತ್ತಾ ಬಾನಲಿ ತೇಲುತ್ತಾನೆ', 'ಅಳುತ್ತಾನೆ', 'ಮಲಗುತ್ತಾನೆ', 'ಕೆಳಗೆ ಬೀಳುತ್ತಾನೆ'], 'ನಗುತ್ತಾ ಬಾನಲಿ ತೇಲುತ್ತಾನೆ', 'ಚಂದಿರ ಮೋಡದ ಸೆರೆ ಹರಿದು ಬಾನಿನಲ್ಲಿ ತೇಲುತ್ತಾನೆ.'),
    ],
  },
  gunitaaksharagalu: {
    vocabulary: [
      vKn('enr-gun-v1', 'ಕಮಲ', 'ನೀರಿನಲ್ಲಿ ಅರಳುವ ಹೂವು (ಕ)', 'ಪುಟ 5: ಕ – ಕಮಲ.', 5, 'ಪುಟ 5 ರಲ್ಲಿ "ಕ" ಅಕ್ಷರಕ್ಕೆ ನೀಡಿದ ಚಿತ್ರದ ಪದ ಯಾವುದು?', ['ಕಮಲ', 'ಕಾಗೆ', 'ಕಿಟಕಿ', 'ಕೀಟ'], 'ಕಮಲ', 'ಕ – ಕಮಲ, ಕಾ – ಕಾಗೆ, ಕಿ – ಕಿಟಕಿ, ಕೀ – ಕೀಟ.'),
      vKn('enr-gun-v2', 'ಕಿಟಕಿ', 'ಮನೆಗೆ ಗಾಳಿ-ಬೆಳಕು ಬರುವ ಬಾಗಿಲು (ಕಿ)', 'ಪುಟ 5: ಕಿ – ಕಿಟಕಿ.', 5, 'ಗಾಳಿ-ಬೆಳಕು ಬರುವ "ಕಿ" ಅಕ್ಷರದ ಪದ ಯಾವುದು?', ['ಕಿಟಕಿ', 'ಕಾಗೆ', 'ಕಮಲ', 'ಕುರಿ'], 'ಕಿಟಕಿ', 'ಕಿ ಗುಡಿಸಿನಿಂದ ಕಿಟಕಿ ಪದ ಬರುತ್ತದೆ.'),
      vKn('enr-gun-v3', 'ಕೃಷಿ', 'ಬೇಸಾಯ / ಹೊಲದ ಕೆಲಸ (ಕೃ)', 'ಪುಟ 6: ಕೃ – ಕೃಷಿ.', 6, '"ಕೃ" ಒತ್ತು ಧ್ವನಿಯಿಂದ ಶುರುವಾಗುವ ಪದ ಯಾವುದು?', ['ಕೃಷಿ', 'ಕೊಡ', 'ಕೈ', 'ಕೆರೆ'], 'ಕೃಷಿ', 'ಕೃ – ಕೃಷಿ (ಪುಟ 6).'),
    ],
  },
  'vivekananda-januma-dina': {
    vocabulary: [
      vKn('enr-viv-v1', 'ಸಡಗರ', 'ತುಂಬಾ ಸಂಭ್ರಮ ಮತ್ತು ಉತ್ಸಾಹ', 'ಶಾಲೆಯ ತುಂಬ ಆ ದಿನ ಸಡಗರವೋ ಸಡಗರ.', 28, 'ಸಡಗರ ಎಂದರೆ ಏನು?', ['ಸಂಭ್ರಮ / ಉತ್ಸಾಹ', 'ದುಃಖ', 'ನಿದ್ರೆ', 'ಕೋಪ'], 'ಸಂಭ್ರಮ / ಉತ್ಸಾಹ', 'ಸ್ವಾಮಿ ವಿವೇಕಾನಂದರ ಜನುಮ ದಿನದಂದು ಶಾಲೆಯಲ್ಲಿ ಸಡಗರವಿತ್ತು.'),
      vKn('enr-viv-v2', 'ಕಂಗೊಳಿಸು', 'ಸುಂದರವಾಗಿ ಹೊಳೆಯು', 'ಸ್ವಾಮಿ ವಿವೇಕಾನಂದರ ಪಟವು ಹೂಮಾಲೆಗಳಿಂದ ಕಂಗೊಳಿಸಿತು.', 28, 'ಪಟವು ಯಾವುದರಿಂದ ಕಂಗೊಳಿಸಿತು?', ['ಹೂಮಾಲೆಗಳಿಂದ', 'ಪುಸ್ತಕಗಳಿಂದ', 'ಚೆಂಡುಗಳಿಂದ', 'ಕಲ್ಲುಗಳಿಂದ'], 'ಹೂಮಾಲೆಗಳಿಂದ', 'ರಹೀಮ ತಂದ ಹೂವುಗಳಿಂದ ರಾಜು ಮಾಲೆ ಮಾಡಿದನು.'),
      vKn('enr-viv-v3', 'ಭಾಷಣ', 'ಸಭೆಯಲ್ಲಿ ಮಾತನಾಡುವುದು', 'ರೂಪ, ದೀಪ, ಫಾತಿಮಾ, ನಿಸಾರ್ ಹಾಗೂ ಸೀತಾ ಭಾಷಣ ಮಾಡಿದರು.', 28, 'ಪುಟ 28 ರಲ್ಲಿ ಯಾರು ಕಥೆ ಹೇಳಿದರು?', ['ಸಹನಾ', 'ರಜನಿ', 'ರಾಜು', 'ರಹೀಮ'], 'ಸಹನಾ', 'ಸಹನಾ ಕಥೆ ಹೇಳಿದಳು; ರಜನಿ ಕವಿತೆ ಓದಿದಳು.'),
    ],
  },
  ottaksharagalu: {
    vocabulary: [
      vKn('enr-ott-v1', 'ಅಮ್ಮ', 'ಮ ಒತ್ತಕ್ಷರ ಪದ', 'ಅಮ್ಮ ನಮ್ಮ ಮೊದಲ ಗುರು.', 34, '"ಅಮ್ಮ" ಪದದಲ್ಲಿ ಯಾವ ಅಕ್ಷರಕ್ಕೆ ಒತ್ತು ಇದೆ?', ['ಮ', 'ಕ', 'ರ', 'ಲ'], 'ಮ', 'ಮ + ಮ = ಮ್ಮ (ಅಮ್ಮ).'),
      vKn('enr-ott-v2', 'ಹಕ್ಕಿ', 'ಕ ಒತ್ತಕ್ಷರ ಪದ', 'ಆಕಾಶದಲ್ಲಿ ಹಕ್ಕಿ ಹಾರುತ್ತದೆ.', 35, '"ಹಕ್ಕಿ" ಪದದಲ್ಲಿ ಯಾವ ಒತ್ತಕ್ಷರ ಇದೆ?', ['ಕ್ಕ', 'ಮ್ಮ', 'ಪ್ಪ', 'ಲ್ಲ'], 'ಕ್ಕ', 'ಕ + ಕ + ಇ = ಕ್ಕಿ (ಹಕ್ಕಿ).'),
      vKn('enr-ott-v3', 'ಬೆಲ್ಲ', 'ಲ ಒತ್ತಕ್ಷರ ಪದ', 'ಕಬ್ಬಿನಿಂದ ಸಿಹಿ ಬೆಲ್ಲ ತಯಾರಿಸುತ್ತಾರೆ.', 35, '"ಬೆಲ್ಲ" ಪದದಲ್ಲಿ ಯಾವ ಒತ್ತಕ್ಷರ ಇದೆ?', ['ಲ್ಲ', 'ತ್ತ', 'ಣ್ಣ', 'ನ್ನ'], 'ಲ್ಲ', 'ಲ + ಲ = ಲ್ಲ (ಬೆಲ್ಲ).'),
    ],
  },
  'abbas-hannina-angadi': {
    vocabulary: [
      vKn('enr-abb-v1', 'ಪರಂಗಿಹಣ್ಣು', 'ಒಂದು ಹಣ್ಣು (ಬೆಲೆ 20 ರೂ.)', 'ಪರಂಗಿ ಒಂದಕ್ಕೆ ಇಪ್ಪತ್ತು ರೂಪಾಯಿ.', 46, 'ಅಬ್ಬಾಸ್ ಅಂಗಡಿಯಲ್ಲಿ ಪರಂಗಿಹಣ್ಣಿನ ಬೆಲೆ ಎಷ್ಟು?', ['ಇಪ್ಪತ್ತು ರೂಪಾಯಿ', 'ಐದು ರೂಪಾಯಿ', 'ಮೂರು ರೂಪಾಯಿ', 'ಹತ್ತು ರೂಪಾಯಿ'], 'ಇಪ್ಪತ್ತು ರೂಪಾಯಿ', 'ಪುಟ 46 ರ ಪ್ರಕಾರ ಪರಂಗಿ ಒಂದಕ್ಕೆ 20 ರೂಪಾಯಿ.'),
      vKn('enr-abb-v2', 'ಮೂಸಂಬಿ', 'ಸಿಹಿ ರಸದ ಹಣ್ಣು (ಬೆಲೆ 5 ರೂ.)', 'ಮೂಸಂಬಿ ಒಂದಕ್ಕೆ ಐದು ರೂಪಾಯಿಗಳು.', 47, 'ಶಂಕರಣ್ಣ ಎಷ್ಟು ಮೂಸಂಬಿ ಹಣ್ಣುಗಳನ್ನು ಕೊಂಡರು?', ['ಮೂರು', 'ಐದು', 'ಒಂದು', 'ಹತ್ತು'], 'ಮೂರು', 'ಪುಟ 47: ಚೆನ್ನಾಗಿರುವ ಮೂರು ಮೂಸಂಬಿ ಕೊಡಿ.'),
      vKn('enr-abb-v3', 'ಸೀಬೆಹಣ್ಣು', 'ಪೇರಲ ಹಣ್ಣು (ಬೆಲೆ 3 ರೂ.)', 'ಸೀಬೆಹಣ್ಣು ಒಂದಕ್ಕೆ ಮೂರು ರೂಪಾಯಿ ಮಾತ್ರ.', 47, 'ಗೌರಿ ಎಷ್ಟು ಸೀಬೆಹಣ್ಣು ಸಾಕು ಎಂದಳು?', ['ಎರಡು', 'ನಾಲ್ಕು', 'ಆರು', 'ಒಂದು'], 'ಎರಡು', 'ಗೌರಿ ಎರಡು ಸೀಬೆಹಣ್ಣು ಸಾಕು ಎಂದಳು.'),
    ],
    textbookExercises: [
      exItem('enr-abb-ex1', 'TB-47', 'ಒಟ್ಟು ಬೆಲೆ ಲೆಕ್ಕ (ಪುಟ 47)', 'ಹಣ್ಣಿನ ಅಂಗಡಿಯ ಚಿತ್ರ ನೋಡಿ ಉತ್ತರಿಸಿ.', 'ಶಂಕರಣ್ಣ ಕೊಂಡ ಎಲ್ಲ ಹಣ್ಣುಗಳ ಒಟ್ಟು ಬೆಲೆ ಎಷ್ಟು ರೂಪಾಯಿ ಆಯಿತು?', ['ನಲವತ್ತೊಂದು ರೂಪಾಯಿ', 'ಇಪ್ಪತ್ತು ರೂಪಾಯಿ', 'ಹತ್ತು ರೂಪಾಯಿ', 'ನೂರು ರೂಪಾಯಿ'], 'ನಲವತ್ತೊಂದು ರೂಪಾಯಿ', '20 + (3×5) + (2×3) = 20 + 15 + 6 = 41 ರೂಪಾಯಿ.', 'ಎಲ್ಲಾ ಸೇರಿ ನಲವತ್ತೊಂದು (41) ರೂಪಾಯಿ ಆಯಿತು.', 47, imgKanAbbasShop),
    ],
  },
  'molada-mari': {
    vocabulary: [
      vKn('enr-mol-v1', 'ಚುಪುಕೆ ಚುಪುಕೆ', 'ಪುಟ್ಟದಾಗಿ ಜಿಗಿಯುವ ಶಬ್ದ', 'ಚುಪುಕೆ ಚುಪುಕೆ ನೆಗೆದು ಬಾರೆ.', 53, 'ಮೊಲದ ಮರಿ ಹೇಗೆ ನೆಗದು ಬರುತ್ತದೆ?', ['ಚುಪುಕೆ ಚುಪುಕೆ', 'ನಿಧಾನವಾಗಿ', 'ಹಾರುತ್ತಾ', 'ಈಜುತ್ತಾ'], 'ಚುಪುಕೆ ಚುಪುಕೆ', 'ಪುಟ 53 ರ ಪದ್ಯ: ಚುಪುಕೆ ಚುಪುಕೆ ನೆಗೆದು ಬಾರೆ.'),
      vKn('enr-mol-v2', 'ಪೊದರು', 'ಸಣ್ಣ ಗಿಡಗಳ ಗುಂಪು', 'ಪೊದರಿನಿಂದ ಪೊದರ ಬಳಿಗೆ ನಿನ್ನ ಆಟ.', 53, 'ಮೊಲದ ಮರಿಯ ಆಟ ಎಲ್ಲಿ ನಡೆಯುತ್ತದೆ?', ['ಪೊದರಿನಿಂದ ಪೊದರ ಬಳಿಗೆ', 'ನೀರಿನ ಒಳಗೆ', 'ಮೋಡದ ಮೇಲೆ', 'ಬಸ್ಸಿನ ಒಳಗೆ'], 'ಪೊದರಿನಿಂದ ಪೊದರ ಬಳಿಗೆ', 'ಮೊಲ ಪೊದರುಗಳ ನಡುವೆ ಕುಣಿದು ಆಡುತ್ತದೆ.'),
      vKn('enr-mol-v3', 'ಚಿಗುರು', 'ಹೊಸದಾಗಿ ಚಿಗುರಿದ ಎಲೆ', 'ಗಿಡದ ಚಿಗುರು ನಿತ್ಯ ನಿನಗೆ ಸೊಗಸಿನೂಟ.', 53, 'ಮೊಲದ ಮರಿಗೆ ನಿತ್ಯ ಸೊಗಸಿನೂಟ ಯಾವುದು?', ['ಗಿಡದ ಚಿಗುರು', 'ಮೀನು', 'ಕಲ್ಲು', 'ಕಾಗದ'], 'ಗಿಡದ ಚಿಗುರು', 'ಮೊಲವು ಎಳೆಯ ಚಿಗುರು ಎಲೆಗಳನ್ನು ತಿನ್ನುತ್ತದೆ.'),
    ],
  },
  'shankarappana-mane': {
    vocabulary: [
      vKn('enr-sha-v1', 'ಸಂತಸ', 'ಸಂತೋಷ / ಖುಷಿ', 'ಮಹಾದೇವ ಅವರನ್ನು ನೋಡಿದ ವೀಣಾ ಸಂತಸಗೊಂಡಳು.', 56, 'ಮಹಾದೇವ ಚಿಕ್ಕಪ್ಪನನ್ನು ನೋಡಿದ ವೀಣಾಗೆ ಏನಾಯಿತು?', ['ಸಂತಸ', 'ಕೋಪ', 'ಭಯ', 'ಅಳು'], 'ಸಂತಸ', 'ಅತಿಥಿ ಬಂದಾಗ ವೀಣಾ ಸಂತೋಷದಿಂದ ಸ್ವಾಗತಿಸಿದಳು.'),
      vKn('enr-sha-v2', 'ಆತಿಥ್ಯ', 'ಮನೆಗೆ ಬಂದವರನ್ನು ಪ್ರೀತಿಯಿಂದ ಸತ್ಕರಿಸುವುದು', 'ಬನ್ನಿ ಚಿಕ್ಕಪ್ಪ, ಕುಡಿಯಲು ನೀರು ತಂದುಕೊಟ್ಟಳು.', 56, 'ವೀಣಾ ಚಿಕ್ಕಪ್ಪನಿಗೆ ಕುಡಿಯಲು ಏನು ತಂದುಕೊಟ್ಟಳು?', ['ನೀರು', 'ಜ್ಯೂಸ್', 'ಹಾಲು', 'ಕಾಫಿ'], 'ನೀರು', 'ಪುಟ 59: ವೀಣಾ ಚಿಕ್ಕಪ್ಪನಿಗೆ ಕುಡಿಯಲು ನೀರು ತಂದುಕೊಟ್ಟಳು.'),
      vKn('enr-sha-v3', 'ಗೃಹಪ್ರವೇಶ', 'ಹೊಸ ಮನೆಗೆ ಪ್ರವೇಶಿಸುವ ಶುಭ ಸಮಾರಂಭ', 'ಮಹಾದೇವ ಅವರು ಅಣ್ಣ ಶಂಕರಪ್ಪನವರನ್ನು ಗೃಹಪ್ರವೇಶಕ್ಕೆ ಆಮಂತ್ರಿಸಿದರು.', 57, 'ಮಹಾದೇವ ಅವರು ಶಂಕರಪ್ಪನವರಿಗೆ ಏನು ಆಗಬೇಕು?', ['ತಮ್ಮ', 'ಗೆಳೆಯ', 'ಗುರು', 'ವೈದ್ಯ'], 'ತಮ್ಮ', 'ಪುಟ 59: ಮಹಾದೇವ ಅವರು ಅಣ್ಣ ಶಂಕರಪ್ಪನವರ ತಮ್ಮ.'),
    ],
  },
  'kai-tholeyabeku': {
    vocabulary: [
      vKn('enr-kai-v1', 'ಸಂಜೆ', 'ಸೂರ್ಯ ಮುಳುಗುವ ಹೊತ್ತು', 'ಸಂಜೆ ಆಯಿತು. ಆಶಾ ಮತ್ತು ಉದಯ ಶಾಲೆಯಿಂದ ಮನೆಗೆ ಬಂದರು.', 60, 'ಆಶಾ ಮತ್ತು ಉದಯ ಶಾಲೆಯಿಂದ ಯಾವಾಗ ಮನೆಗೆ ಬಂದರು?', ['ಸಂಜೆ', 'ರಾತ್ರಿ', 'ಬೆಳಗಿನ ಜಾವ', 'ಮಧ್ಯರಾತ್ರಿ'], 'ಸಂಜೆ', 'ಪುಟ 60: ಸಂಜೆ ಆಯಿತು, ಮಕ್ಕಳು ಶಾಲೆಯಿಂದ ಮನೆಗೆ ಬಂದರು.'),
      vKn('enr-kai-v2', 'ತಿಂಡಿ', 'ಸಣ್ಣ ಆಹಾರ / ಉಪಹಾರ', 'ಅಮ್ಮಾ ತಿನ್ನಲು ತಿಂಡಿ ಕೊಡು.', 60, 'ಮನೆಗೆ ಬಂದ ತಕ್ಷಣ ಉದಯನಿಗೆ ಏನು ಅನ್ನಿಸಿತು?', ['ತುಂಬಾ ಹಸಿವು', 'ನಿದ್ರೆ', 'ಕೋಪ', 'ಭಯ'], 'ತುಂಬಾ ಹಸಿವು', 'ತಿಂಡಿ ತಿನ್ನುವ ಮೊದಲು ಕೈಕಾಲು ತೊಳೆಯಬೇಕು ಎಂದು ಅಮ್ಮ ಹೇಳಿದರು.'),
      vKn('enr-kai-v3', 'ಶುಚಿತ್ವ', 'ಸ್ವಚ್ಛವಾಗಿರುವ ಒಳ್ಳೆಯ ಅಭ್ಯಾಸ', 'ಕೈ ತೊಳೆಯುವುದು ಒಳ್ಳೆಯ ಶುಚಿತ್ವ.', 61, 'ತಿನ್ನುವ ಮೊದಲು ಕೈ ಯಾಕೆ ತೊಳೆಯಬೇಕು?', ['ಕೀಟಾಣು ತೊಲಗಲು', 'ಕೈ ಒದ್ದೆ ಮಾಡಲು', 'ಆಟವಾಡಲು', 'ನಿದ್ರಿಸಲು'], 'ಕೀಟಾಣು ತೊಲಗಲು', 'ಕೈ ತೊಳೆದರೆ ಆರೋಗ್ಯ ಚೆನ್ನಾಗಿರುತ್ತದೆ.'),
    ],
  },
  'sigadi-yake-onagalilla': {
    vocabulary: [
      vKn('enr-sig-v1', 'ಬೆಸ್ತ', 'ಸಮುದ್ರದಲ್ಲಿ ಮೀನು ಹಿಡಿಯುವವನು', 'ಕಡಲಿಗೆ ಹೋಗಿ ಮೀನು ಹಿಡಿಯುವುದು ಆ ಬೆಸ್ತನ ಕೆಲಸ.', 64, 'ಬೆಸ್ತನ ಕೆಲಸವೇನು?', ['ಮೀನು ಹಿಡಿಯುವುದು', 'ಬಟ್ಟೆ ತೊಳೆಯುವುದು', 'ಹೂವು ಮಾರುವುದು', 'ಪಾಠ ಮಾಡುವುದು'], 'ಮೀನು ಹಿಡಿಯುವುದು', 'ಪುಟ 64: ಬೆಸ್ತನು ಬಲೆ ಮತ್ತು ದೋಣಿಯಲ್ಲಿ ಮೀನು ಹಿಡಿಯಲು ಹೋಗುತ್ತಾನೆ.'),
      vKn('enr-sig-v2', 'ಜಗುಲಿ', 'ಮನೆಯ ಮುಂಭಾಗದ ಕಟ್ಟೆ / ಕೂರುವ ಜಾಗ', 'ಮುದುಕಿಯು ಜಗುಲಿಯ ಮೇಲೆ ಕುಳಿತಿದ್ದಳು.', 64, 'ಅಜ್ಜಿ ಯಾರನ್ನು ತಟ್ಟುತ್ತಾ ಕಾಗೆಗಳನ್ನು ಅಟ್ಟುತ್ತಿದ್ದಳು?', ['ಮಗುವನ್ನು', 'ನಾಯಿಯನ್ನು', 'ಬೆಕ್ಕನ್ನು', 'ಹಸುವನ್ನು'], 'ಮಗುವನ್ನು', 'ಒಂದು ಕೈಯಿಂದ ಮಗುವನ್ನು ತಟ್ಟುತ್ತಾ ಮತ್ತೊಂದು ಕೈಯಿಂದ ಕಾಗೆ ಅಟ್ಟುತ್ತಿದ್ದಳು.'),
      vKn('enr-sig-v3', 'ಸಿಗಡಿ', 'ಒಂದು ಜಾತಿಯ ಸಣ್ಣ ಮೀನು', 'ಅಜ್ಜೀ ಅಜ್ಜೀ, ಹುಲ್ಲು ಬೆಳೆದು ಬಿಸಿಲು ತಾಗದೆ ಇದ್ದರೆ ನಾನು ಹೇಗೆ ಒಣಗಲಿ?', 64, 'ಸಿಗಡಿ ಒಣಗದಿರಲು ಮೊದಲ ಕಾರಣ ಯಾವುದು?', ['ಹುಲ್ಲು ಬೆಳೆದು ಬಿಸಿಲು ತಾಗಲಿಲ್ಲ', 'ಮಳೆ ಬಂತು', 'ರಾತ್ರಿ ಆಯಿತು', 'ಕಾಗೆ ತಿಂದಿತು'], 'ಹುಲ್ಲು ಬೆಳೆದು ಬಿಸಿಲು ತಾಗಲಿಲ್ಲ', 'ಪುಟ 64: ಹುಲ್ಲು ಬೆಳೆದು ಬಿಸಿಲು ತಾಗದ್ದರಿಂದ ಸಿಗಡಿ ಒಣಗಲಿಲ್ಲ.'),
    ],
  },
};

/**
 * Merges textbook-extracted vocabulary, exercises, and LBA items into a lesson package
 * without duplicating any existing IDs or prompts.
 */
export function enrichClass1PackageContent(
  pkg: LessonLearningPackage,
  lessonKey: string
): LessonLearningPackage {
  const enr = CLASS_1_ENRICHMENT_BY_KEY[lessonKey];
  if (!enr) return pkg;

  const existingVocabWords = new Set(pkg.vocabulary.map((v) => v.word.trim().toLowerCase()));
  const extraVocab = (enr.vocabulary || []).filter(
    (v) => !existingVocabWords.has(v.word.trim().toLowerCase())
  );

  const existingExIds = new Set(pkg.textbookExercises.map((e) => e.id));
  const extraEx = (enr.textbookExercises || []).filter((e) => !existingExIds.has(e.id));

  const existingLbaIds = new Set(pkg.lbaItems.map((l) => l.id));
  const extraLba = (enr.lbaItems || []).filter((l) => !existingLbaIds.has(l.id));

  return {
    ...pkg,
    vocabulary: [...pkg.vocabulary, ...extraVocab],
    textbookExercises: [...pkg.textbookExercises, ...extraEx],
    lbaItems: [...pkg.lbaItems, ...extraLba],
  };
}
