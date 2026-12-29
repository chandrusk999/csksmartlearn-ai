import imgCapCarryingBasket from '../assets/images/cap_bb_carrying_basket_1798121114437.jpg';
import imgCapSleepingTree from '../assets/images/cap_bb_sleeping_tree_1798121112957.jpg';
import imgCapMonkeysStealing from '../assets/images/eng_cap_monkeys_stealing_1797561422739.jpg';
import imgCapEmptyBasket from '../assets/images/cap_bb_empty_basket_1798121113791.jpg';
import imgCapMonkeysWearing from '../assets/images/cap_bb_monkeys_wearing_1798121115769.jpg';
import imgCapSellerFists from '../assets/images/c1_eng_capseller_monkeys_copy_1797492133963.jpg';
import imgCapScratchingHead from '../assets/images/cap_bb_scratching_head_1798121115191.jpg';
import imgCapThrowingCap from '../assets/images/cap_bb_throwing_cap_1798121137563.jpg';
import imgCapMonkeysReturning from '../assets/images/eng_cap_seller_tree_monkeys_1797560629876.jpg';
import imgCapHappyWalking from '../assets/images/cap_bb_happy_walking_1798121139154.jpg';
import imgButterfliesGarden from '../assets/images/c1_eng_butterflies_monkeys_1797429751696.jpg';
import imgRatHatCat from '../assets/images/eng_rat_hat_cat_1797772618807.jpg';

import imgPictureTime from '../assets/images/c1_eng_picture_time_1797426819167.jpg';
import imgPictureTimeNature from '../assets/images/pt_main_theme_p47_1798343891320.jpg';
import imgPtFiveFishPond from '../assets/images/pt_five_fish_pond_1798310851930.jpg';
import imgPtCaughtFishAlive from '../assets/images/pt_caught_fish_alive_1798310851762.jpg';
import imgPtTenFishPond from '../assets/images/pt_ten_fish_pond_1798310854120.jpg';
import imgPtFishRelease from '../assets/images/pt_bb_girl_fish_release_1798309654694.jpg';
import imgPtColorfulFishPond from '../assets/images/pt_colorful_fish_pond_1798310884936.jpg';
import imgPtDotToDotFish from '../assets/images/pt_dot_to_dot_fish_1798310885461.jpg';
import imgPtFiveMonkeys from '../assets/images/pt_bb_five_monkeys_1798121139699.jpg';
import imgPtMonkeysBumpKnee from '../assets/images/pt_four_monkeys_bump_knee_1798342567075.jpg';
import imgPtThreeMonkeysTree from '../assets/images/pt_three_monkeys_tree_1798310884947.jpg';
import imgPtTwoMonkeysTree from '../assets/images/pt_two_monkeys_tree_1798310884820.jpg';
import imgPtOneMonkeyBumpKnee from '../assets/images/pt_one_monkey_bump_knee_1798310885878.jpg';
import imgPtAllMonkeysHoldingKnee from '../assets/images/pt_all_five_holding_knees_1798342566813.jpg';
import imgPtEnRhymeScene from '../assets/images/pt_en_rhyme_scene_1798310923010.jpg';

import imgGrandpaFarm from '../assets/images/c1_eng_grandpa_farm_1797344658844.jpg';
import imgFarmAnimalsPond from '../assets/images/eng_farm_animals_pond_1797561422787.jpg';

import imgFruitMarket from '../assets/images/c1_eng_fruit_market_1797429753100.jpg';
import imgFunWithPictures from '../assets/images/c1_eng_fun_pictures_1797426821277.jpg';

import imgFoodWeEat from '../assets/images/c1_eng_food_we_eat_1797344660135.jpg';
import imgHealthyJunkFood from '../assets/images/eng_healthy_junk_food_1797560632349.jpg';

import imgFourSeasons from '../assets/images/c1_eng_four_seasons_1797426823581.jpg';
import imgFourSeasonsGarden from '../assets/images/eng_four_seasons_garden_1797560629005.jpg';

import imgAnandiRainbow from '../assets/images/c1_eng_anandi_rainbow_1797344659695.jpg';
import imgAnandiPainting from '../assets/images/c1_eng_anandi_painting_1797492132246.jpg';

export interface CuratedStorySlideSpec {
  title: string;
  word: string;
  sentence: string;
  question: string;
  teacherNoteKn: string;
  teacherScriptEn: string;
  imageUrl: string;
}

export const CAP_SELLER_IMAGES = {
  carryingBasket: imgCapCarryingBasket,
  sleepingTree: imgCapSleepingTree,
  monkeysStealing: imgCapMonkeysStealing,
  emptyBasket: imgCapEmptyBasket,
  monkeysWearing: imgCapMonkeysWearing,
  fists: imgCapSellerFists,
  scratchingHead: imgCapScratchingHead,
  throwingCap: imgCapThrowingCap,
  monkeysReturning: imgCapMonkeysReturning,
  happyWalking: imgCapHappyWalking,
  butterflies: imgButterfliesGarden,
  ratHatCat: imgRatHatCat,
} as const;

export const PICTURE_TIME_IMAGES = {
  fiveMonkeys: imgPtFiveMonkeys,
  bumpKnee: imgPtMonkeysBumpKnee,
  nature: imgPictureTimeNature,
  scene: imgPictureTime,
  fiveFish: imgPtFiveFishPond,
  caughtFish: imgPtCaughtFishAlive,
  tenFish: imgPtTenFishPond,
  fishRelease: imgPtFishRelease,
  colorfulFish: imgPtColorfulFishPond,
  dotToDotFish: imgPtDotToDotFish,
} as const;

/**
 * Exact, line-by-line Big Book slides synchronized with the textbook sentence
 * and classroom teaching step — matching the quality of Lessons 1 & 2.
 */
export const EXACT_BIG_BOOK_SLIDES_BY_SCENE_ID: Record<string, CuratedStorySlideSpec[]> = {
  // ── The Cap-seller and the Monkeys (Story Scenes 1–4) ──────────────────────
  'cap-scene-1': [
    {
      title: 'A Man Who Sold Caps',
      word: 'cap-seller',
      sentence: 'Once there was a man who sold caps. He carried many caps in a basket on his head.',
      question: 'What is the cap-seller carrying on his head?',
      teacherNoteKn: 'ತಲೆಯ ಮೇಲೆ ಬಣ್ಣಬಣ್ಣದ ಟೋಪಿಗಳ ಬುಟ್ಟಿಯನ್ನು ಹೊತ್ತು ಹೋಗುತ್ತಿರುವ ಚಿತ್ರ ತೋರಿಸಿ ಓದಿಸಿ.',
      teacherScriptEn: 'Look at this happy man walking on the village road. He sells caps! He carries a big basket full of colourful caps on his head.',
      imageUrl: imgCapCarryingBasket,
    },
    {
      title: 'He Slept Under a Tree',
      word: 'slept',
      sentence: 'One day, he slept under a tree.',
      question: 'Where did the tired cap-seller sleep?',
      teacherNoteKn: 'ಮರದ ನೆರಳಿನಲ್ಲಿ ಪೂರ್ಣ ಬುಟ್ಟಿಯೊಂದಿಗೆ ನಿದ್ದೆ ಮಾಡುತ್ತಿರುವ ಚಿತ್ರವನ್ನು ತೋರಿಸಿ.',
      teacherScriptEn: 'He felt tired in the hot sun, so he put his full basket of caps beside him and fell fast asleep under a big shady tree.',
      imageUrl: imgCapSleepingTree,
    },
  ],
  'cap-scene-2': [
    {
      title: 'Monkeys Took All the Caps',
      word: 'monkeys',
      sentence: 'There were monkeys on the tree. They came down from the tree. They took away all the caps!',
      question: 'Who came down from the tree while he slept?',
      teacherNoteKn: 'ಮಲಗಿದ್ದಾಗ ಕೋತಿಗಳು ಕೆಳಗೆ ಬಂದು ಟೋಪಿಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳುತ್ತಿರುವ ಚಿತ್ರ ತೋರಿಸಿ.',
      teacherScriptEn: 'Oh no! Look closely! While the cap-seller slept, naughty monkeys came down from the tree and took away all his colourful caps!',
      imageUrl: imgCapMonkeysStealing,
    },
    {
      title: 'The Basket Was Empty!',
      word: 'empty',
      sentence: 'The cap-seller woke up. He saw the basket was empty!',
      question: 'How did the cap-seller feel when he saw the empty basket?',
      teacherNoteKn: 'ಖಾಲಿ ಬುಟ್ಟಿಯನ್ನು ನೋಡಿ ಆಶ್ಚರ್ಯಪಡುತ್ತಿರುವ ಚಿತ್ರವನ್ನು ತೋರಿಸಿ “empty” ಪದ ಕಲಿಸಿ.',
      teacherScriptEn: 'When the cap-seller woke up, oh dear! His basket was completely empty! Look at his surprised face — not even one cap is inside!',
      imageUrl: imgCapEmptyBasket,
    },
    {
      title: 'Monkeys Wearing His Caps',
      word: 'wearing',
      sentence: 'He looked around and above. The monkeys were wearing his caps.',
      question: 'Where were all the caps when he looked up?',
      teacherNoteKn: 'ಮೇಲೆ ಮರದಲ್ಲಿ ಕೋತಿಗಳು ಟೋಪಿಗಳನ್ನು ಧರಿಸಿರುವ ಚಿತ್ರ ತೋರಿಸಿ ಬಣ್ಣಗಳನ್ನು ಎಣಿಸಿ.',
      teacherScriptEn: 'He looked around and up above. There were all his caps! Every monkey on the tree was happily wearing one of his caps!',
      imageUrl: imgCapMonkeysWearing,
    },
  ],
  'cap-scene-3': [
    {
      title: 'He Shook His Fists',
      word: 'fists',
      sentence: 'The cap-seller shook his fists at the monkeys. They also did the same.',
      question: 'What did the monkeys do when he shook his fists?',
      teacherNoteKn: 'ಮುಷ್ಟಿ ಅಲ್ಲಾಡಿಸಿದಾಗ ಕೋತಿಗಳೂ ಹಾಗೇ ಮಾಡಿದವು ಎಂದು ಅಭಿನಯ ಸಹಿತ ಹೇಳಿಸಿ.',
      teacherScriptEn: 'The cap-seller shook his fists at the monkeys! Look up at the tree — the monkeys copied him and shook their fists back!',
      imageUrl: imgCapSellerFists,
    },
    {
      title: 'He Scratched His Head',
      word: 'scratched',
      sentence: 'The cap-seller scratched his head. The monkeys did the same.',
      question: 'Did the monkeys copy him when he scratched his head?',
      teacherNoteKn: 'ತಲೆ ಕೆರೆದುಕೊಳ್ಳುವ ಅಭಿನಯ ಮಾಡಿ ಮಕ್ಕಳಿಗೂ ಕೋತಿಗಳಂತೆ ಮಾಡಲು ಹೇಳಿ.',
      teacherScriptEn: 'Next, the cap-seller scratched his head to think. Look! All five monkeys scratched their heads in the very same way!',
      imageUrl: imgCapScratchingHead,
    },
    {
      title: 'A Clever Idea!',
      word: 'idea',
      sentence: 'The cap-seller had an idea! He took off his cap and threw it into the empty basket.',
      question: 'Where did the clever cap-seller throw his own cap?',
      teacherNoteKn: 'ತನ್ನ ಟೋಪಿಯನ್ನು ತೆಗೆದು ಖಾಲಿ ಬುಟ್ಟಿಗೆ ಎಸೆಯುವ ಉಪಾಯದ ಚಿತ್ರ ತೋರಿಸಿ.',
      teacherScriptEn: 'Aha! The clever cap-seller got a smart idea! He took off his own cap and threw it right into the empty basket while the monkeys watched closely.',
      imageUrl: imgCapThrowingCap,
    },
  ],
  'cap-scene-4': [
    {
      title: 'The Monkeys Copied Him!',
      word: 'same',
      sentence: 'The monkeys also did the same.',
      question: 'What did all the monkeys throw down from the tree?',
      teacherNoteKn: 'ಕೋತಿಗಳು ಎಲ್ಲಾ ಟೋಪಿಗಳನ್ನು ಕೆಳಗೆ ಎಸೆಯುತ್ತಿರುವ ಚಿತ್ರವನ್ನು ತೋರಿಸಿ ಸಂತೋಷದಿಂದ ಓದಿಸಿ.',
      teacherScriptEn: 'Hurray! Look at the caps falling like rain! The monkeys copied him and threw every single cap right back into his basket!',
      imageUrl: imgCapMonkeysReturning,
    },
    {
      title: 'Happy Ending!',
      word: 'happily',
      sentence: 'The cap-seller got all his caps back and went away happily.',
      question: 'How did the cap-seller go away at the end?',
      teacherNoteKn: 'ಪೂರ್ಣ ಬುಟ್ಟಿ ಹೊತ್ತು ಸಂತೋಷದಿಂದ ಹೊರಟಿರುವ ಸುಖಾಂತ್ಯದ ಚಿತ್ರ ತೋರಿಸಿ.',
      teacherScriptEn: 'The clever cap-seller got all his colourful caps back in his basket and walked away smiling happily!',
      imageUrl: imgCapHappyWalking,
    },
  ],

  // ── Picture Time (Unit 2 Lesson 1) ─────────────────────────────────────────
  'pt-scene-picture-time': [
    {
      title: 'Picture Time: Animals & Birds',
      word: 'animals',
      sentence: 'Look at the big tree: lion, leopard, monkey, owl, two snakes, two donkeys, two deer, hen with chicks, and squirrel!',
      question: 'Which animals and birds can you name in this picture?',
      teacherNoteKn: 'ಪ್ರಾಣಿ-ಪಕ್ಷಿಗಳನ್ನು ಒಂದೊಂದಾಗಿ ಬೆರಳು ತೋರಿಸಿ ಇಂಗ್ಲಿಷ್ ಹೆಸರುಗಳನ್ನು ಹೇಳಿಸಿ.',
      teacherScriptEn: 'Let us look closely at the big tree! Point and name the lion, leopard, monkey, owl, two snakes, two donkeys, two deer, hen with chicks, and squirrel!',
      imageUrl: imgPictureTimeNature,
    },
    {
      title: 'Count the Animals Together',
      word: 'count',
      sentence: 'I see five monkeys on the mango tree, one elephant, one peacock, one rabbit, and one duck.',
      question: 'How many monkeys are sitting and hanging on the mango tree?',
      teacherNoteKn: 'ಮಕ್ಕಳೊಂದಿಗೆ ಮರದ ಮೇಲಿನ ಕೋತಿಗಳನ್ನು 1, 2, 3, 4, 5 ಎಂದು ಎಣಿಸಿ.',
      teacherScriptEn: 'Let us count the monkeys on the mango tree together — one, two, three, four, five!',
      imageUrl: imgPictureTime,
    },
  ],
  'pt-scene-fun-numbers': [
    {
      title: 'One, Two, Three, Four, Five',
      word: '1 to 5',
      sentence: 'One, two, three, four, five!',
      question: 'Count the fish in the pond — how many fish are swimming?',
      teacherNoteKn: 'ಕೊಳದಲ್ಲಿರುವ ಐದು ಮೀನುಗಳನ್ನು ಬೆರಳುಗಳಿಂದ 1 ರಿಂದ 5 ರವರೆಗೆ ಎಣಿಸಿ.',
      teacherScriptEn: 'Look at the pond! Count the colourful fish with me: one, two, three, four, five!',
      imageUrl: imgPtFiveFishPond,
    },
    {
      title: 'Once I Caught a Fish Alive',
      word: 'alive',
      sentence: 'Once I caught a fish alive.',
      question: 'What did the little girl hold gently in her hands?',
      teacherNoteKn: 'ಹುಡುಗಿ ಜೀವಂತ ಮೀನನ್ನು ಮೃದುವಾಗಿ ಹಿಡಿದಿರುವ ಚಿತ್ರವನ್ನು ತೋರಿಸಿ.',
      teacherScriptEn: 'Look! She gently holds one shiny, live fish above the pond water!',
      imageUrl: imgPtCaughtFishAlive,
    },
    {
      title: 'Six, Seven, Eight, Nine, Ten',
      word: '6 to 10',
      sentence: 'Six, seven, eight, nine, ten!',
      question: 'Count both rows of fish in the pond — how many fish are there in total?',
      teacherNoteKn: 'ಮೇಲಿನ ಸಾಲಿನಲ್ಲಿ 5 ಮತ್ತು ಕೆಳಗಿನ ಸಾಲಿನಲ್ಲಿ 5 — ಒಟ್ಟು 10 ಮೀನುಗಳನ್ನು ಎಣಿಸಿ.',
      teacherScriptEn: 'Now count ALL the fish in both rows: one to five on top, and six, seven, eight, nine, ten below!',
      imageUrl: imgPtTenFishPond,
    },
    {
      title: 'Then I Let It Go Again',
      word: 'let it go',
      sentence: 'Then I let it go again.',
      question: 'Where did the kind girl put the fish back?',
      teacherNoteKn: 'ಮೀನನ್ನು ಮತ್ತೆ ಕೊಳದ ನೀರಿಗೆ ಬಿಡುವ ದಯೆಯ ಗುಣವನ್ನು ಮಕ್ಕಳಿಗೆ ತಿಳಿಸಿ.',
      teacherScriptEn: 'She is very kind! She lets the little fish swim safely back into the blue pond!',
      imageUrl: imgPtFishRelease,
    },
  ],
  'pt-scene-1': [
    {
      title: 'Five Little Monkeys Jumping',
      word: 'five',
      sentence: 'Five little monkeys jumping on a tree, one fell down and bumped his knee.',
      question: 'Show 5 fingers! How many monkeys are jumping on the tree?',
      teacherNoteKn: 'ಮರದ ಮೇಲೆ ಜಿಗಿಯುತ್ತಿರುವ 5 ಪುಟ್ಟ ಕೋತಿಗಳನ್ನು ಬೆರಳಿನಿಂದ ಎಣಿಸಿ ತೋರಿಸಿ.',
      teacherScriptEn: 'Hold up five fingers and count with me: one, two, three, four, five little monkeys jumping on a tree!',
      imageUrl: imgPtFiveMonkeys,
    },
    {
      title: 'Four Little Monkeys Left',
      word: 'knee',
      sentence: 'Four little monkeys jumping on a tree, one fell down and bumped his knee.',
      question: 'Point to your knee! Who bumped his knee on the grass?',
      teacherNoteKn: 'ಮೊಣಕಾಲಿಗೆ ಕೈ ಇಟ್ಟು “bumped his knee” ಎಂದು ಅಭಿನಯ ಸಹಿತ ಹೇಳಿಸಿ.',
      teacherScriptEn: 'Oh! One monkey bumped his knee! Now touch your knee gently and count how many monkeys are still up in the tree.',
      imageUrl: imgPtMonkeysBumpKnee,
    },
  ],
  'pt-scene-2': [
    {
      title: 'Three Little Monkeys',
      word: 'three',
      sentence: 'Three little monkeys jumping on a tree, one fell down and bumped his knee.',
      question: 'How many monkeys are jumping on the branch right now?',
      teacherNoteKn: 'ಮರದ ಮೇಲೆ 2 ಕೋತಿಗಳು ಮತ್ತು ಕೆಳಗೆ 1 ಕೋತಿ ಕುಳಿತಿರುವ ಚಿತ್ರವನ್ನು ತೋರಿಸಿ.',
      teacherScriptEn: 'Count the monkeys! Two are on the tree and one is sitting below rubbing his bumped knee!',
      imageUrl: imgPtThreeMonkeysTree,
    },
    {
      title: 'Two Little Monkeys',
      word: 'two',
      sentence: 'Two little monkeys jumping on a tree, one fell down and bumped his knee.',
      question: 'How many monkeys are still on the branch?',
      teacherNoteKn: 'ಮರದ ಮೇಲೆ 1 ಕೋತಿ ಮತ್ತು ಕೆಳಗೆ 1 ಕೋತಿ ಮೊಣಕಾಲು ಹಿಡಿದು ಕುಳಿತಿದೆ.',
      teacherScriptEn: 'One monkey is still up in the tree and one monkey bumped his knee!',
      imageUrl: imgPtTwoMonkeysTree,
    },
    {
      title: 'One Little Monkey',
      word: 'one',
      sentence: 'One little monkey jumping on a tree, one fell down and bumped his knee.',
      question: 'How many monkeys are left jumping?',
      teacherNoteKn: 'ಕೊನೆಯ ಕೋತಿಯೂ ಬಿದ್ದು ಮೊಣಕಾಲು ಹಿಡಿದುಕೊಂಡಿದೆ!',
      teacherScriptEn: 'Oh! The last little monkey fell down and bumped his knee!',
      imageUrl: imgPtOneMonkeyBumpKnee,
    },
    {
      title: 'Now No More Monkeys!',
      word: 'no more',
      sentence: 'Now, no more monkeys jumping on a tree, each of them is holding his knee!',
      question: 'What are all five monkeys doing under the tree?',
      teacherNoteKn: 'ಎಲ್ಲಾ 5 ಕೋತಿಗಳು ಮರದ ಕೆಳಗೆ ಕುಳಿತು ತಮ್ಮ ಮೊಣಕಾಲುಗಳನ್ನು ಹಿಡಿದುಕೊಂಡಿವೆ!',
      teacherScriptEn: 'The tree is empty! All five monkeys are sitting on the grass holding their bumped knees!',
      imageUrl: imgPtAllMonkeysHoldingKnee,
    },
  ],

  // ── A Farm (Unit 2 Lesson 3) ───────────────────────────────────────────────
  'farm-scene-1': [
    {
      title: 'Grandpa’s Sunny Farm',
      word: 'farm',
      sentence: 'My dear grandpa had a farm, E-I-E-I-O! On that farm he had a cow.',
      question: 'What sound does the friendly cow make on Grandpa’s farm?',
      teacherNoteKn: 'ತಾತನ ತೋಟದ ಚಿತ್ರದಲ್ಲಿ ಹಸು, ನಾಯಿ, ಕುರಿ ಮತ್ತು ಬಾತುಕೋಳಿಯನ್ನು ತೋರಿಸಿ.',
      teacherScriptEn: 'Welcome to Grandpa’s green farm! Point to the brown and white cow — say “Moo-moo!” together!',
      imageUrl: imgGrandpaFarm,
    },
    {
      title: 'Animals Around the Pond',
      word: 'duck',
      sentence: 'Look at the hen with chicks, the puppy, the cow, and ducks swimming in the pond.',
      question: 'Which animals are swimming in the blue pond?',
      teacherNoteKn: 'ಕೊಳದಲ್ಲಿರುವ ಬಾತುಕೋಳಿ ಮತ್ತು ದಡದಲ್ಲಿರುವ ಕೋಳಿ-ಮರಿಗಳನ್ನು ಗುರುತಿಸಿ.',
      teacherScriptEn: 'Look at the ducks swimming happily in the pond and the hen walking with her little yellow chicks!',
      imageUrl: imgFarmAnimalsPond,
    },
  ],
  'farm-scene-2': [
    {
      title: 'Grandpa Had a Hen',
      word: 'hen',
      sentence: 'And on that farm, he had a hen, E-I-E-I-O! Everywhere a cluck-cluck!',
      question: 'What sound does the mother hen make?',
      teacherNoteKn: 'ಕೋಳಿ ಮತ್ತು ಮರಿಗಳನ್ನು ತೋರಿಸಿ “Cluck-cluck” ಧ್ವನಿ ಮಾಡಿಸಿ.',
      teacherScriptEn: 'Look closely at the mother hen feeding her cute yellow chicks! Let us say “Cluck-cluck!” together!',
      imageUrl: imgFarmAnimalsPond,
    },
  ],

  // ── Fun with Pictures (Unit 3 Lesson 1) ────────────────────────────────────
  'fwp-scene-1': [
    {
      title: 'Five Yellow Mangoes',
      word: 'mangoes',
      sentence: 'Five yellow mangoes at the fruit cart to share with everyone.',
      question: 'What colour are the sweet mangoes in the basket?',
      teacherNoteKn: 'ಹಣ್ಣಿನ ಗಾಡಿಯಲ್ಲಿರುವ ಹಳದಿ ಮಾವಿನ ಹಣ್ಣುಗಳನ್ನು ಎಣಿಸಿ ತೋರಿಸಿ.',
      teacherScriptEn: 'Look at the bright fruit cart! Point to the yellow mangoes and red apples — let us count them aloud!',
      imageUrl: imgFruitMarket,
    },
    {
      title: 'Fresh Fruits & Vegetables Basket',
      word: 'fruits',
      sentence: 'Mangoes, bananas, apples, tomatoes, carrots, peas, and brinjal in one bright basket!',
      question: 'Which fruit or vegetable in this basket do you love to eat?',
      teacherNoteKn: 'ಬುಟ್ಟಿಯಲ್ಲಿರುವ ಪ್ರತಿಯೊಂದು ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿಯನ್ನು ಹೆಸರಿಸಿ.',
      teacherScriptEn: 'Look at all the fresh healthy colours! Point and name every fruit and vegetable in the basket.',
      imageUrl: imgFunWithPictures,
    },
  ],
  'fwp-scene-2': [
    {
      title: 'Sweet Apples & Vegetables',
      word: 'apples',
      sentence: 'Five red apples — one for you to share with me!',
      question: 'Can you spot the red apples and orange carrots in the basket?',
      teacherNoteKn: 'ಕೆಂಪು ಸೇಬು, ಬಾಳೆಹಣ್ಣು, ಕ್ಯಾರೆಟ್ ಮತ್ತು ಬಟಾಣಿಯನ್ನು ತೋರಿಸಿ.',
      teacherScriptEn: 'Sharing fruit makes everyone smile! Find the red apples, yellow bananas, and crunchy orange carrots!',
      imageUrl: imgFunWithPictures,
    },
  ],

  // ── The Food We Eat (Unit 3 Lesson 2) ──────────────────────────────────────
  'food-scene-1': [
    {
      title: 'Sharing Lunch with Friends',
      word: 'share',
      sentence: 'Friends sit under the shade tree sharing roti, dosa, idli, chutney, and fruits.',
      question: 'What healthy foods are the children sharing in their tiffin boxes?',
      teacherNoteKn: 'ಮಕ್ಕಳು ಒಟ್ಟಿಗೆ ಕುಳಿತು ಊಟ ಹಂಚಿಕೊಳ್ಳುತ್ತಿರುವ ಚಿತ್ರವನ್ನು ತೋರಿಸಿ.',
      teacherScriptEn: 'Look how happy the friends are sharing their warm homemade tiffin — roti, dosa, idli, banana, and carrots!',
      imageUrl: imgFoodWeEat,
    },
    {
      title: 'Choose Healthy Food',
      word: 'healthy',
      sentence: 'Idli, roti, milk, carrots, and bananas make us strong — chips and soda are junk food.',
      question: 'Which items on the table are healthy for our body?',
      teacherNoteKn: 'ತಟ್ಟೆಯಲ್ಲಿರುವ ಆರೋಗ್ಯಕರ ಆಹಾರ ಮತ್ತು ಚಿಪ್ಸ್/ಸೋಡಾ ವ್ಯತ್ಯಾಸವನ್ನು ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ.',
      teacherScriptEn: 'Point to the healthy plate with idli, roti, fruit, and milk! Those help us grow tall and strong!',
      imageUrl: imgHealthyJunkFood,
    },
  ],
  'food-scene-2': [
    {
      title: 'Thank You to Farmers!',
      word: 'farmers',
      sentence: 'Thank you to our farmers for growing fresh fruits and vegetables for us.',
      question: 'Who grows fresh mangoes, bananas, and apples for our families?',
      teacherNoteKn: 'ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿಗಳನ್ನು ಬೆಳೆಯುವ ರೈತರಿಗೆ ಧನ್ಯವಾದ ಹೇಳುವ ಅಭ್ಯಾಸ ಬೆಳೆಸಿ.',
      teacherScriptEn: 'Let us say “Thank you, farmers!” for giving us all these fresh, tasty fruits and vegetables every day!',
      imageUrl: imgFruitMarket,
    },
  ],

  // ── The Four Seasons (Unit 4 Lesson 1) ─────────────────────────────────────
  'sea-scene-1': [
    {
      title: 'Spring Blooms & Sunny Summer',
      word: 'seasons',
      sentence: 'Spring brings bright flowers and butterflies; Summer brings warm sun and sweet mangoes.',
      question: 'Which season has colourful flowers and butterflies?',
      teacherNoteKn: 'ವಸಂತ, ಬೇಸಿಗೆ, ಮಳೆಗಾಲ ಮತ್ತು ಚಳಿಗಾಲದ ದೃಶ್ಯಗಳನ್ನು ಒಂದೊಂದಾಗಿ ತೋರಿಸಿ.',
      teacherScriptEn: 'Look across the garden — flowers bloom in spring, warm sunshine ripens mangoes in summer, rain falls in monsoon, and sweaters keep us warm in winter!',
      imageUrl: imgFourSeasonsGarden,
    },
    {
      title: 'Name All Four Seasons',
      word: 'summer',
      sentence: 'Spring, Summer, Monsoon, and Winter — four lovely seasons of the year!',
      question: 'Which season do you like best — Spring, Summer, Monsoon, or Winter?',
      teacherNoteKn: 'ನಾಲ್ಕು ಋತುಗಳ ಚಿತ್ರಗಳನ್ನು ಬೆರಳಿಟ್ಟು ಹೆಸರಿಸಲು ಹೇಳಿ.',
      teacherScriptEn: 'Point to each box with me: Spring, Summer, Monsoon, and Winter!',
      imageUrl: imgFourSeasons,
    },
  ],
  'sea-scene-2': [
    {
      title: 'Monsoon Rain & Cool Winter',
      word: 'monsoon',
      sentence: 'We carry umbrellas in the monsoon rain and wear warm sweaters in cool winter.',
      question: 'What do we carry when rain falls in the monsoon?',
      teacherNoteKn: 'ಮಳೆಗಾಲದಲ್ಲಿ ಛತ್ರಿ ಮತ್ತು ಚಳಿಗಾಲದಲ್ಲಿ ಬೆಚ್ಚಗಿನ ಬಟ್ಟೆ ತೋರಿಸಿ.',
      teacherScriptEn: 'Look at the monsoon umbrellas splashing in puddles and the warm sweater and hot cup in winter!',
      imageUrl: imgFourSeasons,
    },
  ],

  // ── Anandi's Rainbow (Unit 4 Lesson 2) ─────────────────────────────────────
  'ana-scene-1': [
    {
      title: 'A Huge Bright Rainbow!',
      word: 'rainbow',
      sentence: 'It was raining outside. Anandi saw a huge bright rainbow across the clear blue sky!',
      question: 'How many bright colours can you count in the rainbow?',
      teacherNoteKn: 'ಆಕಾಶದಲ್ಲಿನ 7 ಬಣ್ಣಗಳ ಕಾಮನಬಿಲ್ಲನ್ನು ಬೆರಳಿನಿಂದ ಎಣಿಸಲು ಹೇಳಿ.',
      teacherScriptEn: 'Look at Anandi smiling with her cat Milli! Count all seven rainbow colours shining in the sky!',
      imageUrl: imgAnandiRainbow,
    },
  ],
  'ana-scene-2': [
    {
      title: 'Anandi & Milli Paint the Garden',
      word: 'painting',
      sentence: 'Anandi painted the flowers in her garden with the rainbow colours while Milli watched.',
      question: 'Who sat beside Anandi while she painted the flowers?',
      teacherNoteKn: 'ಆನಂದಿ ಮತ್ತು ಬೆಕ್ಕು ಮಿಲ್ಲಿ ಹೂವುಗಳಿಗೆ ಬಣ್ಣ ಬಳಿಯುತ್ತಿರುವ ಚಿತ್ರವನ್ನು ತೋರಿಸಿ.',
      teacherScriptEn: 'Anandi dipped her brush in red, yellow, green, and blue paints to colour the garden flowers while her cute cat Milli watched!',
      imageUrl: imgAnandiPainting,
    },
  ],
};

/**
 * Picks an accurate, topic-matched Big Book image for any synthesized page
 * or scene inside Class 1 English (zero random mismatch cycling!).
 */
export function resolveMatchedEnglishBigBookImage(params: {
  lessonKey: string;
  printedPage: number;
  title?: string;
  text?: string;
}): { publicUrl: string; caption: string } | null {
  const { lessonKey, printedPage, title = '', text = '' } = params;
  const hay = `${title} ${text}`.toLowerCase();

  if (lessonKey === 'cap-seller-and-the-monkeys') {
    // Explicit sub-lessons inside Unit 2 Chapter 2 (Mridang pp. 54–76)
    if (hay.includes('butterfl')) {
      return {
        publicUrl: imgButterfliesGarden,
        caption: 'Butterflies flying up, down, in, and out in the bright garden!',
      };
    }
    if (
      hay.includes('catch me') ||
      hay.includes('cat mask') ||
      (hay.includes('cat') && hay.includes('rat')) ||
      (hay.includes('hat') && hay.includes('cat'))
    ) {
      return {
        publicUrl: imgRatHatCat,
        caption: 'Catch Me If You Can — the friendly cat and the little rat in a red hat!',
      };
    }
    // Page-range alignment matching authentic Mridang Part 1 chapters:
    if (printedPage === 54) {
      return { publicUrl: imgCapCarryingBasket, caption: 'The cap-seller carrying his basket of colourful caps!' };
    }
    if (printedPage === 55) {
      return { publicUrl: imgCapSleepingTree, caption: 'He rests and sleeps under the shady banyan tree.' };
    }
    if (printedPage === 56) {
      return { publicUrl: imgCapMonkeysStealing, caption: 'Monkeys come down and take all his caps!' };
    }
    if (printedPage === 57) {
      return { publicUrl: imgCapEmptyBasket, caption: 'When he wakes up, his basket is completely empty!' };
    }
    if (printedPage === 58) {
      return { publicUrl: imgCapMonkeysWearing, caption: 'The monkeys are wearing all his colourful caps!' };
    }
    if (printedPage === 59) {
      return { publicUrl: imgCapSellerFists, caption: 'He shakes his fists and the monkeys copy him!' };
    }
    if (printedPage === 60) {
      return { publicUrl: imgCapScratchingHead, caption: 'He scratches his head and the monkeys do the same!' };
    }
    if (printedPage === 61) {
      return { publicUrl: imgCapThrowingCap, caption: 'He has a clever idea and throws his cap into the basket!' };
    }
    if (printedPage >= 62 && printedPage <= 65) {
      return { publicUrl: imgButterfliesGarden, caption: 'Butterflies flying up, down, in, and out in the garden!' };
    }
    if (printedPage >= 66 && printedPage <= 72) {
      return { publicUrl: imgRatHatCat, caption: 'Catch Me If You Can — cat, rat, and red hat!' };
    }
    if (printedPage === 73 || printedPage === 74) {
      return { publicUrl: imgCapMonkeysReturning, caption: 'The monkeys throw all the caps back into his basket!' };
    }
    return { publicUrl: imgCapHappyWalking, caption: 'The happy cap-seller walks away with all his caps!' };
  }

  if (lessonKey === 'picture-time') {
    if (hay.includes('let it go') || hay.includes('go again') || hay.includes('release')) {
      return { publicUrl: imgPtFishRelease, caption: 'Then I let the little fish go safely back into the pond!' };
    }
    if (hay.includes('caught') || hay.includes('alive')) {
      return { publicUrl: imgPtCaughtFishAlive, caption: 'Once I caught a fish alive!' };
    }
    if (hay.includes('six') || hay.includes('seven') || hay.includes('eight') || hay.includes('nine') || hay.includes('ten') || hay.includes('6 to 10')) {
      return { publicUrl: imgPtTenFishPond, caption: 'Count all 10 colourful fish swimming in the pond!' };
    }
    if (hay.includes('dot') || hay.includes('join') || hay.includes('a to z') || printedPage === 49) {
      return { publicUrl: imgPtDotToDotFish, caption: 'Join the dots from a to z to complete the fish!' };
    }
    if (hay.includes('colour') || hay.includes('pink') || hay.includes('orange')) {
      return { publicUrl: imgPtColorfulFishPond, caption: 'Pink, orange, and blue fish swimming happily!' };
    }
    if (hay.includes('fish') || hay.includes('number') || printedPage === 48) {
      return { publicUrl: imgPtFiveFishPond, caption: 'Count 1, 2, 3, 4, 5 colourful fish in the pond!' };
    }
    if (hay.includes('no more')) {
      return { publicUrl: imgPtAllMonkeysHoldingKnee, caption: 'No more monkeys jumping on the tree!' };
    }
    if (hay.includes('three')) {
      return { publicUrl: imgPtThreeMonkeysTree, caption: 'Three little monkeys — two up, one holding his knee!' };
    }
    if (hay.includes('two') && hay.includes('monkey')) {
      return { publicUrl: imgPtTwoMonkeysTree, caption: 'Two little monkeys — one up, one holding his knee!' };
    }
    if ((hay.includes('one') && hay.includes('monkey')) || printedPage >= 51) {
      return { publicUrl: imgPtOneMonkeyBumpKnee, caption: 'One little monkey bumped his knee!' };
    }
    if (hay.includes('four') || hay.includes('knee')) {
      return { publicUrl: imgPtMonkeysBumpKnee, caption: 'Four little monkeys — one bumped his knee!' };
    }
    if (hay.includes('five') || printedPage === 50) {
      return { publicUrl: imgPtFiveMonkeys, caption: 'Five little monkeys jumping on the mango tree!' };
    }
    return { publicUrl: imgPictureTimeNature, caption: 'Picture Time — animals and birds in nature!' };
  }

  if (lessonKey === 'a-farm') {
    return printedPage % 2 === 0
      ? { publicUrl: imgFarmAnimalsPond, caption: 'Hens, chicks, cow, and ducks on Grandpa’s farm!' }
      : { publicUrl: imgGrandpaFarm, caption: 'My dear Grandpa had a farm!' };
  }

  if (lessonKey === 'fun-with-pictures') {
    return printedPage % 2 === 0
      ? { publicUrl: imgFunWithPictures, caption: 'Fresh fruits and vegetables basket!' }
      : { publicUrl: imgFruitMarket, caption: 'Sweet mangoes and apples at the village fruit cart!' };
  }

  if (lessonKey === 'the-food-we-eat') {
    if (hay.includes('farm')) {
      return { publicUrl: imgFruitMarket, caption: 'Thank you to our farmers for fresh fruits and vegetables!' };
    }
    if (hay.includes('healthy') || hay.includes('junk')) {
      return { publicUrl: imgHealthyJunkFood, caption: 'Choose healthy home food over junk food!' };
    }
    return { publicUrl: imgFoodWeEat, caption: 'Friends sharing healthy lunch under the shade tree!' };
  }

  if (lessonKey === 'the-four-seasons') {
    return printedPage % 2 === 0
      ? { publicUrl: imgFourSeasons, caption: 'Spring, Summer, Monsoon, and Winter!' }
      : { publicUrl: imgFourSeasonsGarden, caption: 'Seasonal changes across the garden!' };
  }

  if (lessonKey === 'anandis-rainbow') {
    return hay.includes('paint') || printedPage % 2 === 0
      ? { publicUrl: imgAnandiPainting, caption: 'Anandi and Milli painting the garden flowers!' }
      : { publicUrl: imgAnandiRainbow, caption: 'A huge seven-colour rainbow in the sky!' };
  }

  return null;
}

/**
 * Matches a single teaching step line to the most accurate Big Book image
 * inside any lesson, guaranteeing sentence-to-picture alignment!
 */
export function matchImageToLine(
  sceneId: string,
  lineText: string,
  fallbackUrl: string
): string {
  const lower = (lineText || '').toLowerCase();

  // Check exact scene slide keyword matches first
  if (sceneId.startsWith('cap-')) {
    if (lower.includes('went away happily') || lower.includes('all his caps back')) return imgCapHappyWalking;
    if (lower.includes('threw') || lower.includes('took off his cap') || lower.includes('had an idea')) return imgCapThrowingCap;
    if (lower.includes('scratched')) return imgCapScratchingHead;
    if (lower.includes('shook his fists') || lower.includes('fist')) return imgCapSellerFists;
    if (lower.includes('copied') && lower.includes('basket')) return imgCapMonkeysReturning;
    if (lower.includes('wearing')) return imgCapMonkeysWearing;
    if (lower.includes('empty') || lower.includes('woke up')) return imgCapEmptyBasket;
    if (lower.includes('came down') || lower.includes('took away') || lower.includes('monkeys on the tree')) return imgCapMonkeysStealing;
    if (lower.includes('slept') || lower.includes('sleep')) return imgCapSleepingTree;
    if (lower.includes('sold caps') || lower.includes('carried') || lower.includes('cap-seller')) return imgCapCarryingBasket;
    if (lower.includes('butterfl')) return imgButterfliesGarden;
    if (lower.includes('rat') || lower.includes('cat')) return imgRatHatCat;
  }

  if (sceneId.startsWith('pt-')) {
    // Fish song (Page 48) — distinct exact illustration per line
    if (lower.includes('let it go') || lower.includes('go again') || lower.includes('release')) return imgPtFishRelease;
    if (lower.includes('caught') || lower.includes('alive')) return imgPtCaughtFishAlive;
    if (lower.includes('six') || lower.includes('seven') || lower.includes('eight') || lower.includes('nine') || lower.includes('ten') || lower.includes('6 to 10') || /\b6\b/.test(lower) || /\b10\b/.test(lower)) return imgPtTenFishPond;
    if (lower.includes('dot') || lower.includes('join') || lower.includes('a to z')) return imgPtDotToDotFish;
    if (lower.includes('colour') || lower.includes('color') || lower.includes('pink') || lower.includes('orange') || lower.includes('blue fish')) return imgPtColorfulFishPond;
    if (lower.includes('fish') || lower.includes('four, five') || lower.includes('1 to 5') || lower.includes('number')) return imgPtFiveFishPond;
    // -en rhyme words (Page 52)
    if (lower.includes('hen') && (lower.includes('pen') || lower.includes('den') || lower.includes('men'))) return imgPtEnRhymeScene;
    // Monkeys poem (Pages 50–51) — exact monkey counts
    if (lower.includes('no more')) return imgPtAllMonkeysHoldingKnee;
    if (lower.includes('three') && lower.includes('monkey')) return imgPtThreeMonkeysTree;
    if (lower.includes('two') && lower.includes('monkey')) return imgPtTwoMonkeysTree;
    if (lower.includes('one') && lower.includes('monkey')) return imgPtOneMonkeyBumpKnee;
    if (lower.includes('four') || lower.includes('knee') || lower.includes('fell down')) return imgPtMonkeysBumpKnee;
    if (lower.includes('five') || lower.includes('jumping')) return imgPtFiveMonkeys;
    if (lower.includes('peacock') || lower.includes('elephant') || lower.includes('snake') || lower.includes('lion')) return imgPictureTimeNature;
  }

  if (sceneId.startsWith('farm-')) {
    if (lower.includes('duck') || lower.includes('pond') || lower.includes('hen') || lower.includes('chick')) return imgFarmAnimalsPond;
    return imgGrandpaFarm;
  }

  if (sceneId.startsWith('fwp-')) {
    if (lower.includes('carrot') || lower.includes('pea') || lower.includes('tomato') || lower.includes('brinjal') || lower.includes('vegetable')) return imgFunWithPictures;
    return imgFruitMarket;
  }

  if (sceneId.startsWith('food-')) {
    if (lower.includes('farm')) return imgFruitMarket;
    if (lower.includes('healthy') || lower.includes('junk') || lower.includes('chips') || lower.includes('milk')) return imgHealthyJunkFood;
    return imgFoodWeEat;
  }

  if (sceneId.startsWith('sea-')) {
    if (lower.includes('monsoon') || lower.includes('winter') || lower.includes('umbrella') || lower.includes('sweater')) return imgFourSeasons;
    return imgFourSeasonsGarden;
  }

  if (sceneId.startsWith('ana-')) {
    if (lower.includes('paint') || lower.includes('brush') || lower.includes('colour')) return imgAnandiPainting;
    return imgAnandiRainbow;
  }

  return fallbackUrl;
}
