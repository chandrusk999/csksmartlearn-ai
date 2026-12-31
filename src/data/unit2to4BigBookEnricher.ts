import type { SharedBigBookSlide, SharedSessionItem } from '../components/student/Unit1Style5EShell';

// Existing curated Class 1 English illustrations (verified visually against sentences)
import imgPictureTimeNature from '../assets/images/pt_main_theme_p47_1798343891320.jpg';
import imgPtFiveMonkeys from '../assets/images/pt_bb_five_monkeys_1798121139699.jpg';
import imgPtBumpKnee from '../assets/images/pt_four_monkeys_bump_knee_1798342567075.jpg';

import imgCapCarrying from '../assets/images/cap_bb_carrying_basket_1798121114437.jpg';
import imgCapSleeping from '../assets/images/cap_bb_sleeping_tree_1798121112957.jpg';
import imgCapStealing from '../assets/images/eng_cap_monkeys_stealing_1797561422739.jpg';
import imgCapEmpty from '../assets/images/cap_bb_empty_basket_1798121113791.jpg';
import imgCapWearing from '../assets/images/cap_bb_monkeys_wearing_1798121115769.jpg';
import imgCapFists from '../assets/images/c1_eng_capseller_monkeys_copy_1797492133963.jpg';
import imgCapScratching from '../assets/images/cap_bb_scratching_head_1798121115191.jpg';
import imgCapThrowing from '../assets/images/cap_bb_throwing_cap_1798121137563.jpg';
import imgCapReturning from '../assets/images/eng_cap_seller_tree_monkeys_1797560629876.jpg';
import imgCapHappy from '../assets/images/cap_bb_happy_walking_1798121139154.jpg';
import imgButterflies from '../assets/images/c1_eng_butterflies_monkeys_1797429751696.jpg';
import imgRatHatCat from '../assets/images/eng_rat_hat_cat_1797772618807.jpg';

import imgGrandpaFarm from '../assets/images/c1_eng_grandpa_farm_1797344658844.jpg';
import imgFarmPond from '../assets/images/eng_farm_animals_pond_1797561422787.jpg';
import imgFruitMarket from '../assets/images/c1_eng_fruit_market_1797429753100.jpg';
import imgFunWithPictures from '../assets/images/c1_eng_fun_pictures_1797426821277.jpg';
import imgFoodWeEat from '../assets/images/c1_eng_food_we_eat_1797344660135.jpg';
import imgHealthyJunk from '../assets/images/eng_healthy_junk_food_1797560632349.jpg';
import imgFourSeasons from '../assets/images/c1_eng_four_seasons_1797426823581.jpg';
import imgAnandiRainbow from '../assets/images/c1_eng_anandi_rainbow_1797344659695.jpg';
import imgAnandiPainting from '../assets/images/c1_eng_anandi_painting_1797492132246.jpg';
import imgSummerVillage from '../assets/images/c1_kan_summer_village_1797492139078.jpg';

// Newly generated Unit 2–4 storybook Big Book illustrations
import imgPtFishRelease from '../assets/images/pt_bb_girl_fish_release_1798309654694.jpg';

import imgCapAnimalHomes from '../assets/images/cap_bb_animal_homes_1798309655822.jpg';
import imgCapHurrayMasks from '../assets/images/cap_bb_hurray_masks_1798309656818.jpg';

import imgFarmCowMoo from '../assets/images/farm_bb_cow_moo_1798309657937.jpg';
import imgFarmHenChicks from '../assets/images/farm_bb_hen_chicks_1798309683622.jpg';
import imgFarmJagguHouse from '../assets/images/farm_bb_jaggu_house_1798309685302.jpg';
import imgFarmBirdsElephants from '../assets/images/farm_bb_birds_elephants_1798309685265.jpg';

import imgFwpFiveMangoes from '../assets/images/fwp_bb_five_mangoes_1798309684952.jpg';
import imgFwpFiveApples from '../assets/images/fwp_bb_five_apples_1798309686256.jpg';
import imgFwpMiniMarket from '../assets/images/fwp_bb_mini_market_1798309684617.jpg';

import imgFweTiffinCircle from '../assets/images/fwe_bb_tiffin_circle_1798309714731.jpg';
import imgFweSharingFriend from '../assets/images/fwe_bb_sharing_friend_1798309717313.jpg';
import imgFweFarmerPlate from '../assets/images/fwe_bb_farmer_plate_1798309713919.jpg';
import imgFweIndianFoods from '../assets/images/fwe_bb_indian_foods_1798309714138.jpg';

import imgTfsSpringSummer from '../assets/images/tfs_bb_spring_summer_1798309717878.jpg';
import imgTfsMonsoonWinter from '../assets/images/tfs_bb_monsoon_winter_1798309714433.jpg';
import imgTfsCrowUmbrella from '../assets/images/tfs_bb_crow_umbrella_1798309741341.jpg';
import imgTfsPaperHat from '../assets/images/tfs_bb_paper_hat_1798309745015.jpg';

import imgArWindow from '../assets/images/ar_bb_anandi_window_1798309744320.jpg';
import imgArGardenMilli from '../assets/images/ar_bb_garden_milli_1798309743512.jpg';
import imgArCloudShapes from '../assets/images/ar_bb_cloud_shapes_1798309744436.jpg';
import imgArIndianFlag from '../assets/images/ar_bb_indian_flag_1798309745268.jpg';

// Additional sequential scene illustrations so adjacent lines stay distinct
import imgCapRatInBox from '../assets/images/cap_bb_rat_in_box_1798310290103.jpg';
import imgCapActionVerbs from '../assets/images/cap_bb_action_verbs_1798310293481.jpg';
import imgFarmCatsVerandah from '../assets/images/farm_bb_cats_verandah_1798310292105.jpg';
import imgFwpFlowerStall from '../assets/images/fwp_bb_flower_stall_1798310291519.jpg';
import imgFweFestiveSweets from '../assets/images/fwe_bb_festive_sweets_1798310291688.jpg';
import imgTfsCrowFindsUmbrella from '../assets/images/tfs_bb_crow_finds_umbrella_1798310291407.jpg';
import imgTfsSeasonClothes from '../assets/images/tfs_bb_season_clothes_1798310293354.jpg';
import imgArLookingSky from '../assets/images/ar_bb_looking_sky_1798310293551.jpg';

// Exact sentence-matched illustrations from cross-examination audit (zero wrong text, exact counts)
import imgPtLionLeopardMonkey from '../assets/images/pt_lion_leopard_monkey_1798310846904.jpg';
import imgPtOwlHenChicks from '../assets/images/pt_owl_hen_chicks_1798310850273.jpg';
import imgPtTwoSnakesBranch from '../assets/images/pt_two_snakes_branch_1798310851114.jpg';
import imgPtDonkeysDeerSquirrel from '../assets/images/pt_donkeys_deer_squirrel_1798310849942.jpg';
import imgPtMonkeyHangingTree from '../assets/images/pt_monkey_hanging_tree_1798310853232.jpg';
import imgPtFiveFishPond from '../assets/images/pt_five_fish_pond_1798310851930.jpg';
import imgPtCaughtFishAlive from '../assets/images/pt_caught_fish_alive_1798310851762.jpg';
import imgPtTenFishPond from '../assets/images/pt_ten_fish_pond_1798310854120.jpg';
import imgPtColorfulFishPond from '../assets/images/pt_colorful_fish_pond_1798310884936.jpg';
import imgPtDotToDotFish from '../assets/images/pt_dot_to_dot_fish_1798310885461.jpg';
import imgPtColouringFishKids from '../assets/images/pt_colouring_fish_kids_1798310884864.jpg';
import imgPtThreeMonkeysTree from '../assets/images/pt_three_monkeys_tree_1798310884947.jpg';
import imgPtTwoMonkeysTree from '../assets/images/pt_two_monkeys_tree_1798310884820.jpg';
import imgPtOneMonkeyBumpKnee from '../assets/images/pt_one_monkey_bump_knee_1798310885878.jpg';
import imgPtAllMonkeysHoldingKnee from '../assets/images/pt_all_five_holding_knees_1798342566813.jpg';
import imgPtSixAnimalsCollage from '../assets/images/pt_six_animals_collage_1798310888079.jpg';
import imgPtEnRhymeScene from '../assets/images/pt_en_rhyme_scene_1798310923010.jpg';

import imgCapParkTreePlane from '../assets/images/cap_park_tree_plane_clean_1798311011952.jpg';
import imgCapRatSafeClosedBox from '../assets/images/cap_rat_safe_closed_box_1798310925598.jpg';

import imgFarmCatRatMonkeysField from '../assets/images/farm_cat_rat_monkeys_field_1798310925983.jpg';
import imgFarmWildVsDomestic from '../assets/images/farm_wild_vs_domestic_1798310925588.jpg';
import imgFarmHiddenElephantsRoom from '../assets/images/farm_hidden_elephants_room_1798310929604.jpg';

import imgFwpLocalFruitsTrio from '../assets/images/fwp_local_fruits_trio_1798310960179.jpg';
import imgFwpMangoTreeFiveHanging from '../assets/images/fwp_mango_tree_five_hanging_1798473548835.jpg';
import imgFwpMangoSharingFourFriends from '../assets/images/fwp_mango_sharing_four_friends_1798473546295.jpg';
import imgFwpAppleTreeFiveHanging from '../assets/images/fwp_apple_tree_five_hanging_1798473546976.jpg';
import imgFwpAppleSharingFourFriends from '../assets/images/fwp_apple_sharing_four_friends_1798473551114.jpg';
import imgFwpFruitChaatCircle from '../assets/images/fwp_fruit_chaat_circle_1798473551303.jpg';
import imgFwpStallPositionsP90 from '../assets/images/fwp_stall_positions_p90_1798473551185.jpg';
import imgFwpOpenTableAllFruitsVeg from '../assets/images/fwp_open_table_all_fruits_veg_1798518558831.jpg';
import imgFwpOpenBasketFruitsOnly from '../assets/images/fwp_open_basket_fruits_only_1798518558507.jpg';
import imgFwpOpenBasketVegOnly from '../assets/images/fwp_open_basket_veg_only_1798518558256.jpg';
import imgFwpOpenTableRedFruits from '../assets/images/fwp_open_table_red_fruits_1798518559868.jpg';
import imgFwpOpenTableGreenVeg from '../assets/images/fwp_open_table_green_veg_1798518559584.jpg';
import imgFwpKidsHealthyStrongTable from '../assets/images/fwp_kids_healthy_strong_table_1798518560171.jpg';

import imgFweMilkCurdButter from '../assets/images/fwe_milk_curd_butter_1798310926343.jpg';
import imgFweFourRiddleFoods from '../assets/images/fwe_four_riddle_foods_1798310928267.jpg';
import imgFweMatchSentences from '../assets/images/fwe_match_sentences_1798310962150.jpg';
import imgFweFoodShapes from '../assets/images/fwe_food_shapes_1798310963252.jpg';

import imgTfsMonsoonHunt from '../assets/images/tfs_monsoon_hunt_1798310963617.jpg';

import imgArAllAboutMeChild from '../assets/images/ar_all_about_me_child_1798310966030.jpg';

// Exact picture-word chart illustrations for Cap-seller Session 5 (pp. 59–62)
import imgCapS5StoryWords from '../assets/images/cap_s5_story_words_1798359470831.jpg';
import imgCapS5AaLlWords from '../assets/images/cap_s5_aa_ll_words_1798359471588.jpg';
import imgCapS5MmZzWords from '../assets/images/cap_s5_mm_zz_words_1798359471787.jpg';

// Exact line-matched illustrations for fwp-s4/s5/s7, fwe-s3, tfs-s3/s4
import imgFwpFarmerGrowingVeg from '../assets/images/fwp_farmer_growing_veg_1798520416893.jpg';
import imgFwpFatherBuyingOrange from '../assets/images/fwp_father_buying_orange_1798520418690.jpg';
import imgFwpVegBasketsGrid from '../assets/images/fwp_veg_baskets_grid_1798520417316.jpg';
import imgFweFarmerBeehivesHoney from '../assets/images/fwe_farmer_beehives_honey_1798520418431.jpg';
import imgTfsBrindaHyderabadSum from '../assets/images/tfs_brinda_hyderabad_sum_1798520418015.jpg';
import imgTfsPrithviShimlaWint from '../assets/images/tfs_prithvi_shimla_wint_1798520419676.jpg';

// Single-basket images cropped cleanly for Fun with Pictures Session 7 Q&A (1 image per question)
import imgFwpS7Onions from '../assets/images/fwp_s7_single_onions.jpg';
import imgFwpS7Brinjals from '../assets/images/fwp_s7_single_brinjals.jpg';
import imgFwpS7Tomatoes from '../assets/images/fwp_s7_single_tomatoes.jpg';
import imgFwpS7Carrots from '../assets/images/fwp_s7_single_carrots.jpg';
import imgFwpS7Marigolds from '../assets/images/fwp_marigolds_basket_1798686107345.jpg';
import imgFwpS7Potatoes from '../assets/images/fwp_s7_single_potatoes.jpg';
import imgFwpS7Oranges from '../assets/images/fwp_s7_single_oranges.jpg';
import imgFwpS7Cabbage from '../assets/images/fwp_one_cabbage_1798686171823.jpg';

// Exact line-matched illustrations for A Farm (snakes in field beside house + 5 individual birds)
import imgFarmFieldSnakesHouse from '../assets/images/farm_field_snakes_house_1798525443889.jpg';
import imgFarmSingleCrow from '../assets/images/farm_single_crow_black_1798525445411.jpg';
import imgFarmSinglePigeon from '../assets/images/farm_single_pigeon_grey_1798525445038.jpg';
import imgFarmSingleSparrow from '../assets/images/farm_single_sparrow_small_1798525445186.jpg';
import imgFarmSingleParrot from '../assets/images/farm_single_parrot_green_1798525445779.jpg';
import imgFarmSinglePeacock from '../assets/images/farm_single_peacock_colours_1798525446342.jpg';
import imgFarmS5CapJamPenBell from '../assets/images/farm_s5_cap_jam_pen_bell_1798526654654.jpg';
import imgFarmS5SingleRat from '../assets/images/farm_s5_single_rat_1798526657882.jpg';

// Exact open-tiffin dish illustrations for The Food We Eat Sessions 1 & 2
import imgFweS1PooriAloo from '../assets/images/fwe_s1_poori_aloo_1798527676544.jpg';
import imgFweS1RotiSabzi from '../assets/images/fwe_s1_roti_sabzi_1798527676905.jpg';
import imgFweS1GodokDish from '../assets/images/fwe_s1_godok_dish_1798527678052.jpg';
import imgFweS1IdliChutney from '../assets/images/fwe_s1_idli_chutney_1798527680072.jpg';
import imgFweS1GobhiParatha from '../assets/images/fwe_s1_gobhi_paratha_1798527679907.jpg';
import imgFweS1ChillaTiffin from '../assets/images/fwe_s1_chilla_tiffin_1798527678816.jpg';

interface StepVisualSpec {
  imageUrl: string;
  collageImages?: SharedBigBookSlide['collageImages'];
  word?: string;
  title?: string;
  question?: string;
  explainScriptEn?: string;
  teacherInstructionKn?: string;
  preferredPdfPage?: number;
  autoOpenBrush?: boolean;
}

/**
 * Exact line-by-line Big Book illustration mapping for EVERY teaching step
 * across Class 1 English Unit 2, Unit 3, and Unit 4 (matching Unit 1's quality).
 * When the teacher clicks Line 1 -> Line 2 -> Line 3 in the Explain stage,
 * the Big Book immediately switches to the matching storybook illustration.
 * Original NCERT PDF pages remain right after the illustrated slides for
 * reference and brush tracing.
 */
const STEP_VISUAL_BY_STEP_ID: Record<string, StepVisualSpec> = {
  // ── UNIT 2 · LESSON 1: Picture Time (100% Exact Line-by-Line Match) ────────
  'pt-s1-t1': { imageUrl: imgPtLionLeopardMonkey, word: 'Wild Animals', title: 'Lion, Leopard & Monkey' },
  'pt-s1-t2': { imageUrl: imgPtOwlHenChicks, word: 'Birds', title: 'Owl & Hen with Chicks' },
  'pt-s1-t3': { imageUrl: imgPtTwoSnakesBranch, word: 'Two Snakes', title: 'Two Snakes on the Branch' },
  'pt-s1-t4': { imageUrl: imgPtDonkeysDeerSquirrel, word: 'Meadow Friends', title: 'Two Donkeys, Two Deer & a Squirrel' },
  'pt-s1-t5': { imageUrl: imgPtMonkeyHangingTree, word: 'Hanging', title: 'Monkey Hanging from the Tree' },

  'pt-s2-t1': { imageUrl: imgPtFiveFishPond, word: '1 to 5', title: 'One, Two, Three, Four, Five' },
  'pt-s2-t2': { imageUrl: imgPtCaughtFishAlive, word: 'Fish Alive', title: 'Once I Caught a Fish Alive' },
  'pt-s2-t3': { imageUrl: imgPtTenFishPond, word: '6 to 10', title: 'Six, Seven, Eight, Nine, Ten' },
  'pt-s2-t4': { imageUrl: imgPtFishRelease, word: 'Let It Go', title: 'Then I Let It Go Again' },

  'pt-s3-t1': { imageUrl: imgPtFishRelease, word: 'Fish Talk', title: 'Have You Seen a Fish?' },
  'pt-s3-t2': { imageUrl: imgPtColorfulFishPond, word: 'Colours', title: 'Pink, Orange & Blue Fish' },
  'pt-s3-t3': { imageUrl: imgPtDotToDotFish, word: 'a to z', title: 'Connect the Letters a to z' },
  'pt-s3-t4': { imageUrl: imgPtColouringFishKids, word: 'Colouring', title: 'Colour Your Fish Neatly' },

  'pt-s4-t1': { imageUrl: imgPtFiveMonkeys, word: 'Five', title: 'Five Little Monkeys Jumping' },
  'pt-s4-t2': { imageUrl: imgPtBumpKnee, word: 'Four', title: 'Four Little Monkeys & Bumped Knee' },
  'pt-s4-t3': { imageUrl: imgPtThreeMonkeysTree, word: 'Three', title: 'Three Little Monkeys (2 Up, 1 Hurt)' },

  'pt-s5-t1': { imageUrl: imgPtTwoMonkeysTree, word: 'Two', title: 'Two Little Monkeys (1 Up, 1 Hurt)' },
  'pt-s5-t2': { imageUrl: imgPtOneMonkeyBumpKnee, word: 'One', title: 'One Little Monkey Bumped His Knee' },
  'pt-s5-t3': { imageUrl: imgPtAllMonkeysHoldingKnee, word: 'Safe Play', title: 'No More Monkeys Jumping!' },

  'pt-s6-t1': { imageUrl: imgPtDonkeysDeerSquirrel, word: 'Sight Words', title: 'each · is · and' },
  'pt-s6-t2': { imageUrl: imgPtFiveFishPond, word: 'Numbers', title: 'one · two · three · four · five' },
  'pt-s6-t3': { imageUrl: imgPtOneMonkeyBumpKnee, word: 'Actions', title: 'little · fell · bumped · holding' },

  'pt-s7-t1': { imageUrl: imgPtAllMonkeysHoldingKnee, word: 'little', title: 'Find & Circle "little"' },
  'pt-s7-t2': { imageUrl: imgPtEnRhymeScene, word: '-en Rhymes', title: 'ten · hen · pen · men · den' },
  'pt-s7-t3': { imageUrl: imgPtTenFishPond, word: 'Number Rhyme', title: 'Share a Home Number Rhyme' },

  'pt-s8-t1': { imageUrl: imgPtSixAnimalsCollage, word: '6 Animals', title: 'Lion, Monkey, Fish, Elephant, Frog & Rabbit' },
  'pt-s8-t2': { imageUrl: imgPtSixAnimalsCollage, word: 'Match', title: 'Match Names to Pictures' },
  'pt-s8-t3': { imageUrl: imgPictureTimeNature, word: 'Recap!', title: 'Picture Time Chapter Cheer!' },

  // ── UNIT 2 · LESSON 2: The Cap-seller and the Monkeys ─────────────────────
  'cap-s1-t1': { imageUrl: imgCapCarrying, word: 'Cap-seller', title: 'A Man Who Sold Caps' },
  'cap-s1-t2': { imageUrl: imgCapSleeping, word: 'Sleeping', title: 'He Slept Under a Tree' },
  'cap-s1-t3': { imageUrl: imgCapStealing, word: 'Monkeys!', title: 'Monkeys Took All the Caps!' },

  'cap-s2-t1': { imageUrl: imgCapEmpty, word: 'Empty', title: 'The Basket Was Empty!' },
  'cap-s2-t2': { imageUrl: imgCapWearing, word: 'Wearing', title: 'Monkeys Wearing His Caps' },
  'cap-s2-t3': { imageUrl: imgCapScratching, word: 'Copying', title: 'Shook Fists & Scratched Head' },
  'cap-s2-t4': { imageUrl: imgCapThrowing, word: 'Clever Idea', title: 'He Threw His Cap Into the Basket' },

  'cap-s3-t1': { imageUrl: imgCapHappy, word: 'My Cap', title: 'Speak About Your Cap' },
  'cap-s3-t2': { imageUrl: imgCapCarrying, word: '/k/ /m/ /b/', title: 'First Sounds: Cap, Monkey, Basket' },
  'cap-s3-t3': { imageUrl: imgCapWearing, word: 'Sounds', title: 'Circle Same Starting Sound' },

  'cap-s4-t1': { imageUrl: imgCapSleeping, word: 'Order 1–2', title: 'Beginning: Carrying & Sleeping' },
  'cap-s4-t2': { imageUrl: imgCapReturning, word: 'Order 3–4', title: 'Idea & Happy Ending' },

  'cap-s5-t1': { imageUrl: imgCapS5StoryWords, word: 'Story Words', title: 'a tree · a monkey · a cap · a basket', question: 'Point to the monkey and the basket! Which colour is the cap?' },
  'cap-s5-t2': { imageUrl: imgCapS5AaLlWords, word: 'Aa–Ll', title: 'Aa–Ll Picture Words (Ant to Lion)', question: 'Point to the pictures for Ff Fish, Gg Goat, and Ll Lion!' },
  'cap-s5-t3': { imageUrl: imgCapS5MmZzWords, word: 'Mm–Zz', title: 'Mm–Zz Picture Words (Monkey to Zebra)', question: 'Point to the Owl, Tiger, Whale, and Zebra! Now say the first letter of your name!' },

  'cap-s6-t1': { imageUrl: imgButterflies, word: 'Butterflies', title: 'Butterflies Up, Down, In, Out' },
  'cap-s6-t2': { imageUrl: imgCapParkTreePlane, word: 'Tree & Sky', title: 'Monkey, Squirrel & Aeroplane' },
  'cap-s6-t3': { imageUrl: imgButterflies, word: 'Clap Beat', title: 'Say and Clap Every Word' },

  'cap-s7-t1': { imageUrl: imgCapCarrying, word: "Letter 'p'", title: "Encircle Words with 'p'" },
  'cap-s7-t2': { imageUrl: imgCapFists, word: 'Match', title: 'Matching Letters & Sounds' },
  'cap-s7-t3': { imageUrl: imgCapWearing, word: '2 Claps', title: 'Clap Two Syllables: mon-key!' },

  'cap-s8-t1': { imageUrl: imgRatHatCat, word: 'Cat & Rat', title: 'A Fat Cat Sat on a Mat' },
  'cap-s8-t2': { imageUrl: imgCapRatInBox, word: 'Chase', title: 'The Rat Ran Into a Box' },
  'cap-s8-t3': { imageUrl: imgCapRatSafeClosedBox, word: 'Safe!', title: 'The Lid Did Not Open!' },

  'cap-s9-t1': { imageUrl: imgRatHatCat, word: '-at Family', title: 'Bat · Cat · Mat · Fat · Rat · Hat' },
  'cap-s9-t2': { imageUrl: imgCapActionVerbs, word: 'Actions', title: 'Catch, Throw, Hide, Open, Close' },
  'cap-s9-t3': { imageUrl: imgCapHurrayMasks, word: 'Masks', title: 'Cat & Rat Mask Craft' },

  'cap-s10-t1': { imageUrl: imgPictureTimeNature, word: 'Nature', title: 'Draw Nature Around Your Home' },
  'cap-s10-t2': { imageUrl: imgCapAnimalHomes, word: 'Homes', title: 'Lion, Rabbit, Ant, Bee & Spider Homes' },
  'cap-s10-t3': { imageUrl: imgCapHappy, word: 'Hurray!', title: 'Family Story & Chapter 2 Cheer!' },

  // ── UNIT 2 · LESSON 3: A Farm (Part II Continuation) ──────────────────────
  'farm-s1-t1': { imageUrl: imgFarmCowMoo, word: 'Cow · moo', title: 'Grandpa’s Friendly Cow' },
  'farm-s1-t2': { imageUrl: imgFarmHenChicks, word: 'Hen · cluck', title: 'Grandpa’s Hen & Chicks' },
  'farm-s1-t3': { imageUrl: imgGrandpaFarm, word: 'New Verses', title: 'Cat, Dog, Horse & Goat Sounds' },

  'farm-s2-t1': { imageUrl: imgFarmPond, word: 'Farm Words', title: 'Read the Farm Help Box' },
  'farm-s2-t2': { imageUrl: imgGrandpaFarm, word: 'Spot Animals', title: 'Spot Every Animal on the Farm' },
  'farm-s2-t3': { imageUrl: imgFarmHenChicks, word: 'Colouring', title: 'Colour Grandpa’s Farm Neatly' },

  'farm-s3-t1': { imageUrl: imgFarmJagguHouse, word: 'Jaggu & Dog', title: 'Jaggu’s House & Gate Dog' },
  'farm-s3-t2': { imageUrl: imgFarmCatsVerandah, word: 'Cats & Cow', title: 'Cats in the Verandah & Cow' },
  'farm-s3-t3': { imageUrl: imgFarmCatRatMonkeysField, word: 'Field Friends', title: 'Cat Chasing Rat & Monkeys in Trees' },

  'farm-s4-t1': { imageUrl: imgFarmBirdsElephants, word: '5 Birds', title: 'Sparrow, Parrot, Crow, Pigeon & Peacock' },
  'farm-s4-t2': { imageUrl: imgFarmCowMoo, word: 'New Words', title: 'Practice All 10 Farm Words' },

  'farm-s5-t1': { imageUrl: imgFarmWildVsDomestic, word: 'Wild vs Farm', title: 'Wild (Jungle) & Domestic (Farm) Animals' },
  'farm-s5-t2': { imageUrl: imgFarmS5CapJamPenBell, word: 'cap · jam · pen · bell', title: 'Ending Sounds: Cap, Jam, Pen & Bell' },
  'farm-s5-t3': { imageUrl: imgFarmBirdsElephants, word: 'Pair Talk', title: 'Bird & Animal Colours' },

  'farm-s6-t1': { imageUrl: imgFarmHiddenElephantsRoom, word: 'Elephants', title: 'Spot the Hidden Elephants!' },
  'farm-s6-t2': { imageUrl: imgFarmHiddenElephantsRoom, word: 'in · on · behind', title: 'Speak with Position Words' },

  // ── UNIT 3 · LESSON 1: Fun with Pictures ──────────────────────────────────
  'fwp-s1-t1': {
    imageUrl: imgFwpOpenTableAllFruitsVeg,
    word: 'Line 1 · Picture',
    title: 'Line 1: What Do You See in This Picture?',
    question: 'Point to the open baskets on the table — name any 3 things you see!',
  },
  'fwp-s1-t2': {
    imageUrl: imgFwpOpenBasketFruitsOnly,
    collageImages: [
      { imageUrl: imgFwpOpenBasketFruitsOnly, caption: 'Fruits: mango, banana, watermelon, pineapple, apple, pear, pomegranate, cherries, grapes, orange, lemon', emoji: '🍉' },
      { imageUrl: imgFwpOpenBasketVegOnly, caption: 'Vegetables: cauliflower, radish, potato, carrot, brinjal, tomato, corn, pumpkin, capsicum, bottle gourd, peas, ladyfinger', emoji: '🥕' },
    ],
    word: 'Line 2 · Fruits & Veg',
    title: 'Line 2: Fruits & Vegetables on Open Baskets',
    question: 'Say the names of the fruits in basket 1 and the vegetables in basket 2!',
  },
  'fwp-s1-t3': {
    imageUrl: imgFwpOpenTableRedFruits,
    word: 'Line 3 · Red Fruits',
    title: 'Line 3: Red Fruits Spread on the Tray',
    question: 'Point and name each red fruit: apple, cherries, pomegranate, watermelon, strawberry!',
  },
  'fwp-s1-t4': {
    imageUrl: imgFwpOpenTableGreenVeg,
    word: 'Line 4 · Green Veg',
    title: 'Line 4: Green Vegetables Spread on the Tray',
    question: 'Point and name each green vegetable: capsicum, bottle gourd, peas, ladyfinger, cabbage, cucumber, beans, spinach!',
  },
  'fwp-s1-t5': {
    imageUrl: imgFwpKidsHealthyStrongTable,
    word: 'Line 5 · Healthy',
    title: 'Line 5: Stay Healthy and Strong!',
    question: 'Why do we eat fresh fruits and vegetables every day?',
  },

  'fwp-s2-t1': {
    imageUrl: imgFwpMangoTreeFiveHanging,
    collageImages: [
      { imageUrl: imgFwpMangoTreeFiveHanging, caption: '5 yellow mangoes hanging on the tree', emoji: '🌳' },
      { imageUrl: imgFwpMangoSharingFourFriends, caption: '1 each: Traveller, Bird, Squirrel & Rabbit', emoji: '🤝' },
      { imageUrl: imgFwpFiveMangoes, caption: '5th mango: One for you to share with me!', emoji: '👧' },
    ],
    word: '5 Mangoes',
    title: 'Five Yellow Mangoes — Count & Share',
    question: 'Count all 5 yellow mangoes on the tree! Who receives each mango?',
  },
  'fwp-s2-t2': {
    imageUrl: imgFwpAppleTreeFiveHanging,
    collageImages: [
      { imageUrl: imgFwpAppleTreeFiveHanging, caption: '5 red apples hanging on the tree', emoji: '🌳' },
      { imageUrl: imgFwpAppleSharingFourFriends, caption: '1 each: Traveller, Bird, Squirrel & Rabbit', emoji: '🤝' },
      { imageUrl: imgFwpFiveApples, caption: '5th apple: One for you to share with me!', emoji: '🍎' },
    ],
    word: '5 Apples',
    title: 'Five Red Apples — Count & Share',
    question: 'Count all 5 red apples on the tree! Who shares the apples below?',
  },
  'fwp-s2-t3': {
    imageUrl: imgFwpLocalFruitsTrio,
    word: 'Local Fruits',
    title: 'Bananas, Guavas & Sweet Oranges',
    question: 'Which local fruit do you want to sing about for Stanza 3?',
  },

  'fwp-s3-t1': {
    imageUrl: imgFwpMangoSharingFourFriends,
    collageImages: [
      { imageUrl: imgFwpMangoSharingFourFriends, caption: 'Mangoes shared: Traveller, Bird, Squirrel & Rabbit', emoji: '🥭' },
      { imageUrl: imgFwpAppleSharingFourFriends, caption: 'Apples shared: Traveller, Bird, Squirrel & Rabbit', emoji: '🍎' },
    ],
    word: 'Sharing',
    title: 'Sharing Fruits with Friends',
  },
  'fwp-s3-t2': {
    imageUrl: imgFwpAppleTreeFiveHanging,
    word: 'for · on',
    title: '5 Apples ON the Tree — One FOR Each Friend',
  },
  'fwp-s3-t3': {
    imageUrl: imgFwpFruitChaatCircle,
    word: 'Fruit Chaat',
    title: 'Wash Fruits & Share Fruit Chaat in a Circle',
  },

  'fwp-s4-t1': { imageUrl: imgFwpFarmerGrowingVeg, word: 'Farmer & Farm', title: 'Mini’s Father Growing Vegetables in His Farm' },
  'fwp-s4-t2': { imageUrl: imgFwpFlowerStall, word: 'Flowers', title: 'These & Those Colourful Flowers' },
  'fwp-s4-t3': {
    imageUrl: imgFwpStallPositionsP90,
    word: 'Positions',
    title: 'Behind: Pineapples · Right: Oranges · Left: Watermelon',
    question: 'Point behind the apples (pineapples), right (oranges), and left (watermelon)!',
  },

  'fwp-s5-t1': {
    imageUrl: imgFwpOpenBasketVegOnly,
    collageImages: [
      { imageUrl: imgFwpOpenBasketVegOnly, caption: 'Open basket of fresh vegetables', emoji: '🥕' },
      { imageUrl: imgFwpOpenBasketFruitsOnly, caption: 'Open basket of sweet fruits', emoji: '🍎' },
    ],
    word: '14 Foods',
    title: 'Read Aloud: 14 Fresh Foods',
  },
  'fwp-s5-t2': { imageUrl: imgFwpFatherBuyingOrange, word: 'Buying Food', title: 'Father Buying Oranges, Potatoes & Onions' },
  'fwp-s5-t3': { imageUrl: imgFwpFruitChaatCircle, word: 'Good Habit', title: 'Share Happily — Do Not Waste Food!' },

  'fwp-s6-t1': { imageUrl: imgFunWithPictures, word: 'Draw', title: 'Draw & Colour Your Favourites' },
  'fwp-s6-t2': { imageUrl: imgFruitMarket, word: 'Colours', title: '8 Colour-Food Phrases' },
  'fwp-s6-t3': { imageUrl: imgFwpFiveMangoes, word: 'Writing', title: 'Neat Four-Line Copying' },

  'fwp-s7-t1': { imageUrl: imgFwpVegBasketsGrid, word: 'Vegetables', title: 'Are These…? / Is This…?' },
  'fwp-s7-t2': { imageUrl: imgFwpVegBasketsGrid, word: 'Yes / No', title: 'Solve Vegetable Dialogues' },
  'fwp-s7-t3': { imageUrl: imgFwpKidsHealthyStrongTable, word: 'Healthy', title: 'Healthy Vegetables Pledge' },

  // ── UNIT 3 · LESSON 2: The Food We Eat ────────────────────────────────────
  'fwe-s1-st1': { imageUrl: imgFweTiffinCircle, word: 'Lunch Mat', title: 'Meet the Friends on the Mat' },
  'fwe-s1-st2': { imageUrl: imgFoodWeEat, word: 'Dishes', title: 'Poori, Roti, Idli, Paratha & Chilla' },
  'fwe-s1-st3': { imageUrl: imgFweTiffinCircle, word: 'Sharing', title: 'Celebrate Food Diversity' },

  'fwe-s2-st1': { imageUrl: imgFweSharingFriend, word: 'Kindness', title: 'Sharing Lunch with a Friend' },
  'fwe-s2-st2': { imageUrl: imgFweTiffinCircle, word: 'Sight Words', title: 'Read the 8 Sight Words' },
  'fwe-s2-st3': { imageUrl: imgHealthyJunk, word: 'Healthy Food', title: 'Learn 8 New Food Words' },

  'fwe-s3-st1': { imageUrl: imgFwpFarmerGrowingVeg, word: 'Farmers Grow', title: 'Farmers Growing Fruits & Vegetables' },
  'fwe-s3-st2': { imageUrl: imgFweFarmerBeehivesHoney, word: 'Honeybees', title: 'Beehives & Fresh Golden Honey' },
  'fwe-s3-st3': { imageUrl: imgFweFarmerPlate, word: 'No Waste', title: 'Never Waste Food' },

  'fwe-s4-st1': { imageUrl: imgFweIndianFoods, word: '14 Dishes', title: 'Delicious Indian Foods' },
  'fwe-s4-st2': { imageUrl: imgFweFestiveSweets, word: 'Sweets', title: 'Home Cooking & Festive Sweets' },
  'fwe-s4-st3': { imageUrl: imgFweSharingFriend, word: 'Good Habit', title: 'Pick Up Your Plate After Eating' },

  'fwe-s5-st1': { imageUrl: imgFweFoodShapes, word: 'Shapes', title: 'Round Roti, Square Bread, Triangle Samosa' },
  'fwe-s5-st2': { imageUrl: imgFoodWeEat, word: 'Draw', title: 'Draw Your Special Home Dish' },
  'fwe-s5-st3': { imageUrl: imgFruitMarket, word: 'Syllables', title: 'Clap 1 & 2 Syllable Food Words' },

  'fwe-s6-st1': { imageUrl: imgFweMatchSentences, word: 'Match', title: 'Purple Cap, Cow, Lunch, Jeep & Oranges' },
  'fwe-s6-st2': { imageUrl: imgFweFourRiddleFoods, word: 'Riddles', title: 'Orange, Coconut, Onion & Grapes' },

  // ── UNIT 4 · LESSON 1: The Four Seasons ───────────────────────────────────
  'tfs-s1-st1': { imageUrl: imgTfsSpringSummer, word: 'Spring & Summer', title: 'Spring Blooms & Sunny Summer' },
  'tfs-s1-st2': { imageUrl: imgTfsMonsoonWinter, word: 'Monsoon & Winter', title: 'Monsoon Rain & Cool Winter' },
  'tfs-s1-st3': { imageUrl: imgFourSeasons, word: '4 Seasons', title: 'Speak Full Sentences About Seasons' },

  'tfs-s2-st1': { imageUrl: imgTfsCrowFindsUmbrella, word: 'Crow Story', title: 'The Crow Finds an Umbrella (1–2)' },
  'tfs-s2-st2': { imageUrl: imgTfsCrowUmbrella, word: 'Clever Nest', title: 'The Umbrella Nest (3–4)' },

  'tfs-s3-st1': { imageUrl: imgTfsBrindaHyderabadSum, word: 'Hyderabad', title: 'Brinda’s Summer in Hyderabad' },
  'tfs-s3-st2': { imageUrl: imgTfsBrindaHyderabadSum, word: 'Cool Clothes', title: 'Light Cotton Clothes in Summer' },

  'tfs-s4-st1': { imageUrl: imgTfsPrithviShimlaWint, word: 'Shimla Winter', title: 'Prithvi’s Cold Winter in Shimla' },
  'tfs-s4-st2': { imageUrl: imgTfsMonsoonHunt, word: 'Monsoon Hunt', title: 'Puddle, Boat, Cat, Umbrella & Sun' },

  'tfs-s5-st1': { imageUrl: imgTfsSeasonClothes, word: '9 Clothes', title: 'Clothes for Every Season' },
  'tfs-s5-st2': { imageUrl: imgTfsPaperHat, word: 'Paper Hat', title: 'Fold a Cheerful Paper Hat!' },

  'tfs-s6-st1': { imageUrl: imgTfsMonsoonWinter, word: 'Pitter Patter', title: 'Sing Pitter Patter Rain Song' },
  'tfs-s6-st2': { imageUrl: imgFourSeasons, word: 'Word Bank', title: 'Build the 4-Season Word Bank' },

  // ── UNIT 4 · LESSON 2: Anandi's Rainbow ───────────────────────────────────
  'ar-s1-st1': { imageUrl: imgArWindow, word: 'Rainbow', title: 'Anandi Sees a Bright Rainbow!' },
  'ar-s1-st2': { imageUrl: imgArGardenMilli, word: 'Milli', title: 'Into the Garden with Milli' },

  'ar-s2-st1': { imageUrl: imgAnandiRainbow, word: '7 Colours', title: 'VIBGYOR — Seven Rainbow Colours' },
  'ar-s2-st2': { imageUrl: imgAnandiPainting, word: 'Painting', title: 'Anandi Leaves Yellow for the Sun' },

  'ar-s3-st1': { imageUrl: imgArLookingSky, word: 'Sky Talk', title: 'Looking Up at the Blue Sky' },
  'ar-s3-st2': { imageUrl: imgArCloudShapes, word: 'Cloud Shapes', title: 'Elephant, Rabbit & Boat Clouds' },

  'ar-s4-st1': { imageUrl: imgArAllAboutMeChild, word: 'All About Me', title: 'Write & Share About Yourself' },
  'ar-s4-st2': { imageUrl: imgArIndianFlag, word: 'Indian Flag', title: 'Saffron, White & Green Flag' },
};

const LINE_VISUAL_RULES: Array<{
  prefix: string;
  pattern: RegExp;
  spec: StepVisualSpec;
}> = [
  // Unit 3 · Lesson 1: Fun with Pictures (S2–S7)
  {
    prefix: 'fwp-s2',
    pattern: /five\s+yellow\s+mangoes/i,
    spec: {
      imageUrl: imgFwpMangoTreeFiveHanging,
      collageImages: [
        { imageUrl: imgFwpMangoTreeFiveHanging, caption: '5 yellow mangoes hanging on the tree', emoji: '🌳' },
        { imageUrl: imgFwpMangoSharingFourFriends, caption: '1 each: Traveller, Bird, Squirrel & Rabbit', emoji: '🤝' },
        { imageUrl: imgFwpFiveMangoes, caption: '5th mango: One for you to share with me!', emoji: '👧' },
      ],
      word: '5 Mangoes',
      title: 'Five Yellow Mangoes — Count & Share',
    },
  },
  {
    prefix: 'fwp-s2',
    pattern: /traveller|bird|squirrel|rabbit/i,
    spec: {
      imageUrl: imgFwpMangoSharingFourFriends,
      word: 'Share 1 Each',
      title: 'One Each for Every Tree Friend',
    },
  },
  {
    prefix: 'fwp-s2',
    pattern: /share\s+with\s+me/i,
    spec: {
      imageUrl: imgFwpFiveMangoes,
      word: 'You & Me',
      title: 'One for You to Share with Me!',
    },
  },
  {
    prefix: 'fwp-s2',
    pattern: /five\s+red\s+apples/i,
    spec: {
      imageUrl: imgFwpAppleTreeFiveHanging,
      collageImages: [
        { imageUrl: imgFwpAppleTreeFiveHanging, caption: '5 red apples hanging on the tree', emoji: '🌳' },
        { imageUrl: imgFwpAppleSharingFourFriends, caption: '1 each: Traveller, Bird, Squirrel & Rabbit', emoji: '🤝' },
        { imageUrl: imgFwpFiveApples, caption: '5th apple: One for you to share with me!', emoji: '🍎' },
      ],
      word: '5 Apples',
      title: 'Five Red Apples — Count & Share',
    },
  },
  {
    prefix: 'fwp-s3',
    pattern: /tree\s+share|what\s+do\s+you\s+share/i,
    spec: {
      imageUrl: imgFwpMangoSharingFourFriends,
      collageImages: [
        { imageUrl: imgFwpMangoSharingFourFriends, caption: 'Mangoes shared: Traveller, Bird, Squirrel & Rabbit', emoji: '🥭' },
        { imageUrl: imgFwpAppleSharingFourFriends, caption: 'Apples shared: Traveller, Bird, Squirrel & Rabbit', emoji: '🍎' },
      ],
      word: 'Sharing',
      title: 'Sharing Fruits with Friends',
    },
  },
  {
    prefix: 'fwp-s3',
    pattern: /circle\s+the\s+words|for.*and.*on/i,
    spec: {
      imageUrl: imgFwpAppleTreeFiveHanging,
      word: 'for · on',
      title: 'Circle "for" and "on" in the Poem (p. 86)',
      preferredPdfPage: 3,
      autoOpenBrush: true,
    },
  },
  {
    prefix: 'fwp-s3',
    pattern: /bring\s+one\s+fruit|wash\s+it|fruit\s+chaat|circle/i,
    spec: {
      imageUrl: imgFwpFruitChaatCircle,
      word: 'Fruit Chaat',
      title: 'Wash Fruits & Share Fruit Chaat in a Circle',
    },
  },
  {
    prefix: 'fwp-s4',
    pattern: /farmer|grows\s+vegetables/i,
    spec: { imageUrl: imgFwpFarmerGrowingVeg, word: 'Farmer & Farm', title: 'Mini’s Father Growing Vegetables in His Farm' },
  },
  {
    prefix: 'fwp-s4',
    pattern: /saturday|goes\s+with\s+him/i,
    spec: { imageUrl: imgFwpMiniMarket, word: 'Market Day', title: 'Every Saturday, Mini Goes to the Market' },
  },
  {
    prefix: 'fwp-s4',
    pattern: /roses|marigolds|jasmine/i,
    spec: { imageUrl: imgFwpFlowerStall, word: 'Flowers', title: 'These & Those Colourful Flowers' },
  },
  {
    prefix: 'fwp-s4',
    pattern: /behind\s+the\s+apples|pineapples/i,
    spec: { imageUrl: imgFwpStallPositionsP90, word: 'Behind', title: 'Large Pineapples Behind the Apples' },
  },
  {
    prefix: 'fwp-s4',
    pattern: /right\s+of\s+the\s+apples|left\s+is\s+a\s+big|watermelon/i,
    spec: { imageUrl: imgFwpStallPositionsP90, word: 'Left & Right', title: 'Oranges (Right) · Watermelon (Left)' },
  },
  {
    prefix: 'fwp-s4',
    pattern: /sight\s+words/i,
    spec: {
      imageUrl: imgFwpFarmerGrowingVeg,
      collageImages: [
        { imageUrl: imgFwpFarmerGrowingVeg, caption: 'Mini’s father growing vegetables in his farm', emoji: '👨‍🌾' },
        { imageUrl: imgFwpStallPositionsP90, caption: 'Behind: pineapples · Right: oranges · Left: watermelon', emoji: '🧺' },
      ],
      word: 'Sight Words',
      title: 'Sight Words from the Market Story',
    },
  },
  {
    prefix: 'fwp-s5',
    pattern: /market\s+near\s+your\s+house|today,\s+my\s+father\s+took/i,
    spec: { imageUrl: imgFwpMiniMarket, word: 'Market Visit', title: 'Going to the Village Market' },
  },
  {
    prefix: 'fwp-s5',
    pattern: /read\s+aloud|jackfruit|cauliflowers/i,
    spec: {
      imageUrl: imgFwpOpenBasketVegOnly,
      collageImages: [
        { imageUrl: imgFwpOpenBasketVegOnly, caption: 'Open basket of fresh vegetables', emoji: '🥕' },
        { imageUrl: imgFwpOpenBasketFruitsOnly, caption: 'Open basket of sweet fruits', emoji: '🍎' },
      ],
      word: '14 Foods',
      title: '14 Fresh Fruits & Vegetables',
    },
  },
  {
    prefix: 'fwp-s5',
    pattern: /liked\s+the\s+oranges|bought\s+me\s+an\s+orange|potatoes\s+and\s+onions/i,
    spec: { imageUrl: imgFwpFatherBuyingOrange, word: 'Buying Food', title: 'Father Buying Oranges, Potatoes & Onions' },
  },
  {
    prefix: 'fwp-s5',
    pattern: /not\s+waste|good\s+dinner/i,
    spec: { imageUrl: imgFwpFruitChaatCircle, word: 'No Waste', title: 'Eat Happily — Do Not Waste Food!' },
  },
  {
    prefix: 'fwp-s6',
    pattern: /draw\s+and\s+colour|why\s+do\s+you\s+like/i,
    spec: { imageUrl: imgFwpOpenTableAllFruitsVeg, word: 'Draw', title: 'Draw & Colour Your Favourites' },
  },
  {
    prefix: 'fwp-s6',
    pattern: /yellow\s+mango|red\s+apple|yellow\s+banana|green\s+guava/i,
    spec: { imageUrl: imgFwpOpenBasketFruitsOnly, word: 'Fruit Colours', title: 'Colourful Fruits on Open Basket' },
  },
  {
    prefix: 'fwp-s6',
    pattern: /purple\s+brinjal|brown\s+potato|orange\s+carrot|white\s+radish/i,
    spec: { imageUrl: imgFwpOpenBasketVegOnly, word: 'Veg Colours', title: 'Colourful Vegetables on Open Basket' },
  },
  {
    prefix: 'fwp-s7',
    pattern: /good\s+for\s+health|eat\s+them\s+everyday/i,
    spec: {
      imageUrl: imgFwpKidsHealthyStrongTable,
      word: 'Healthy',
      title: 'Vegetables Keep Us Healthy!',
      question: 'Why should we eat fresh vegetables every day?',
      explainScriptEn:
        'Great job! Now remember our easy rule: Use THESE for many things NEAR us, THOSE for many things FAR away, and THIS for ONE thing near us. And eat fresh vegetables every day to stay healthy and strong!',
      teacherInstructionKn:
        'ನೆನಪಿಡಿ: ಹತ್ತಿರದ ಅನೇಕ ವಸ್ತುಗಳಿಗೆ THESE, ದೂರದ ಅನೇಕ ವಸ್ತುಗಳಿಗೆ THOSE, ಮತ್ತು ಹತ್ತಿರದ ಒಂದೇ ವಸ್ತುವಿಗೆ THIS ಬಳಸಿ. ಆರೋಗ್ಯವಾಗಿರಲು ಪ್ರತಿದಿನ ತರಕಾರಿ ತಿನ್ನಿ!',
    },
  },
  {
    prefix: 'fwp-s7',
    pattern: /marigolds|roses/i,
    spec: {
      imageUrl: imgFwpS7Marigolds,
      word: 'Marigolds',
      title: 'Are These Roses?',
      question: 'Are these roses? Look closely at the many flowers near us!',
      explainScriptEn:
        'Look at the basket filled with MANY orange and yellow flowers right near us. Ask: "Are these roses?" Answer: "No, they are not. These are marigolds!" Simple rule: Use THESE when MANY things are NEAR you. Use THOSE when MANY things are FAR away from you (point far!).',
      teacherInstructionKn:
        'ಈ ಬುಟ್ಟಿಯಲ್ಲಿ ಹತ್ತಿರದಲ್ಲಿ ಅನೇಕ ಚೆಂಡು ಹೂವುಗಳಿವೆ (marigolds). ಹತ್ತಿರದಲ್ಲಿ ಅನೇಕ ವಸ್ತುಗಳಿದ್ದರೆ THESE ಬಳಸುತ್ತೇವೆ; ದೂರದಲ್ಲಿ ಅನೇಕ ವಸ್ತುಗಳಿದ್ದರೆ THOSE ಬಳಸುತ್ತೇವೆ!',
    },
  },
  {
    prefix: 'fwp-s7',
    pattern: /these\s+onions/i,
    spec: {
      imageUrl: imgFwpS7Onions,
      word: 'Onions',
      title: 'Are These Onions?',
      question: 'Are these onions?',
      explainScriptEn:
        'Look at the many onions right NEAR us! Because there is MORE than one onion near us, we ask: "Are these onions?" Answer: "Yes, they are. These are onions." Remember: THESE = near + many. THOSE = far + many!',
      teacherInstructionKn:
        'ಇಲ್ಲಿ ಅನೇಕ ಈರುಳ್ಳಿಗಳು ಹತ್ತಿರದಲ್ಲಿವೆ. ಆದ್ದರಿಂದ THESE ಬಳಸಿ: "Are these onions? Yes, they are." (ಹತ್ತಿರ + ಅನೇಕ = THESE, ದೂರ + ಅನೇಕ = THOSE).',
    },
  },
  {
    prefix: 'fwp-s7',
    pattern: /these\s+are\s+brinjals/i,
    spec: {
      imageUrl: imgFwpS7Brinjals,
      word: 'Brinjals',
      title: 'Are These Tomatoes?',
      question: 'Are these tomatoes? Look carefully at the many vegetables!',
      explainScriptEn:
        'Look at the MANY purple vegetables right near us. Ask: "Are these tomatoes?" Children smile and say: "No, they are not. These are brinjals!" Why THESE? Because many brinjals are NEAR us! If they were far across the room, we would say THOSE!',
      teacherInstructionKn:
        'ಹತ್ತಿರದಲ್ಲಿರುವ ಅನೇಕ ನೇರಳೆ ತರಕಾರಿ ತೋರಿಸಿ "Are these tomatoes?" ಎಂದು ಕೇಳಿ. ಉತ್ತರ: "No, they are not. These are brinjals!" ಹತ್ತಿರದ ಅನೇಕ ವಸ್ತುಗಳಿಗೆ THESE, ದೂರದ ಅನೇಕ ವಸ್ತುಗಳಿಗೆ THOSE ಬಳಸಬೇಕು.',
    },
  },
  {
    prefix: 'fwp-s7',
    pattern: /these\s+are\s+tomatoes/i,
    spec: {
      imageUrl: imgFwpS7Tomatoes,
      word: 'Tomatoes',
      title: 'Are These Potatoes?',
      question: 'Are these potatoes? Look at the many red vegetables near us!',
      explainScriptEn:
        'Point to the MANY bright red tomatoes near us. Ask: "Are these potatoes?" Answer: "No, they are not. These are tomatoes!" Easy rule: Use THESE for MANY things NEAR us. Use THOSE for MANY things FAR away from us!',
      teacherInstructionKn:
        'ಹತ್ತಿರದಲ್ಲಿರುವ ಅನೇಕ ಕೆಂಪು ಟೊಮೇಟೊಗಳನ್ನು ತೋರಿಸಿ "Are these potatoes?" ಎಂದು ಕೇಳಿ. ಉತ್ತರ: "No, they are not. These are tomatoes!" ಹತ್ತಿರದ ಅನೇಕಕ್ಕೆ THESE, ದೂರದ ಅನೇಕಕ್ಕೆ THOSE.',
    },
  },
  {
    prefix: 'fwp-s7',
    pattern: /these\s+carrots/i,
    spec: {
      imageUrl: imgFwpS7Carrots,
      word: 'Carrots',
      title: 'Are These Carrots?',
      question: 'Are these carrots?',
      explainScriptEn:
        'Look at the MANY orange carrots near us. Ask: "Are these carrots?" Answer: "Yes, they are. These are carrots!" Simple tip: THESE = more than one, NEAR you. THOSE = more than one, FAR from you!',
      teacherInstructionKn:
        'ಹತ್ತಿರದಲ್ಲಿರುವ ಅನೇಕ ಕಿತ್ತಳೆ ಕ್ಯಾರೆಟ್‌ಗಳನ್ನು ತೋರಿಸಿ: "Are these carrots? Yes, they are. These are carrots!" ಹತ್ತಿರ + ಅನೇಕ = THESE, ದೂರ + ಅನೇಕ = THOSE.',
    },
  },
  {
    prefix: 'fwp-s7',
    pattern: /these\s+are\s+potatoes/i,
    spec: {
      imageUrl: imgFwpS7Potatoes,
      word: 'Potatoes',
      title: 'Are These Pumpkins?',
      question: 'Are these pumpkins? Look closely at the many potatoes near us!',
      explainScriptEn:
        'Show the MANY brown potatoes right near us. Ask: "Are these pumpkins?" Answer: "No, they are not. These are potatoes!" Simple English rule: Say THESE when you can reach/touch MANY things near you. Say THOSE when you point FAR away at many things!',
      teacherInstructionKn:
        'ಹತ್ತಿರದಲ್ಲಿರುವ ಅನೇಕ ಕಂದು ಆಲೂಗಡ್ಡೆ ತೋರಿಸಿ "Are these pumpkins?" ಎಂದು ಕೇಳಿ. ಉತ್ತರ: "No, they are not. These are potatoes!" ಹತ್ತಿರದ ಅನೇಕ ವಸ್ತುಗಳಿಗೆ THESE, ದೂರದ ಅನೇಕ ವಸ್ತುಗಳಿಗೆ THOSE.',
    },
  },
  {
    prefix: 'fwp-s7',
    pattern: /is\s+this\s+a\s+cabbage/i,
    spec: {
      imageUrl: imgFwpS7Cabbage,
      word: 'Cabbage',
      title: 'Is This a Cabbage?',
      question: 'Is this a cabbage? (We ask "Is this" for ONE thing!)',
      explainScriptEn:
        'Now notice the difference! Here there is just ONE green cabbage near us, so we say: "Is THIS a cabbage? Yes, it is. This is a cabbage!" Quick recap: THIS = one near · THESE = many near · THOSE = many far!',
      teacherInstructionKn:
        'ಒಂದೇ ಎಲೆಕೋಸು (cabbage) ತೋರಿಸುವಾಗ "Is THIS a cabbage?" ಎಂದು ಕೇಳುತ್ತೇವೆ! ನೆನಪಿಡಿ: THIS = ಹತ್ತಿರದ ಒಂದು · THESE = ಹತ್ತಿರದ ಅನೇಕ · THOSE = ದೂರದ ಅನೇಕ.',
    },
  },
  {
    prefix: 'fwp-s7',
    pattern: /oranges|mangoes/i,
    spec: {
      imageUrl: imgFwpS7Oranges,
      word: 'Oranges',
      title: 'Are These Mangoes?',
      question: 'Are these mangoes? Look at the many round oranges near us!',
      explainScriptEn:
        'Look at the MANY bright round oranges right near us. Ask: "Are these mangoes?" Answer: "No, they are not. These are oranges!" Rule to remember: THESE = near + many. THOSE = far + many!',
      teacherInstructionKn:
        'ಹತ್ತಿರದಲ್ಲಿರುವ ಅನೇಕ ಕಿತ್ತಳೆ ಹಣ್ಣುಗಳನ್ನು ತೋರಿಸಿ "Are these mangoes?" ಎಂದು ಕೇಳಿ. ಉತ್ತರ: "No, they are not. These are oranges!" ಹತ್ತಿರ + ಅನೇಕ = THESE, ದೂರ + ಅನೇಕ = THOSE.',
    },
  },

  // Unit 3 · Lesson 2: The Food We Eat (exact per-dish tiffin illustrations for S1 & sharing collages for S2)
  {
    prefix: 'fwe-s2',
    pattern: /take\s+my\s+chilla/i,
    spec: {
      imageUrl: imgFweS1ChillaTiffin,
      collageImages: [
        { imageUrl: imgFweS1ChillaTiffin, caption: 'Warm golden besan chilla with mint chutney', emoji: '🥞' },
        { imageUrl: imgFweSharingFriend, caption: 'Sharing lunch happily with a friend!', emoji: '🤝' },
      ],
      word: 'Take my chilla',
      title: 'Sharing Chilla with a Friend',
      question: 'Why did the friend say "Take my chilla."?',
    },
  },
  {
    prefix: 'fwe-s2',
    pattern: /have\s+my\s+paratha/i,
    spec: {
      imageUrl: imgFweS1GobhiParatha,
      collageImages: [
        { imageUrl: imgFweS1GobhiParatha, caption: 'Golden stuffed gobhi paratha with curd', emoji: '🫓' },
        { imageUrl: imgFweSharingFriend, caption: 'Sharing lunch happily with a friend!', emoji: '🤝' },
      ],
      word: 'Have my paratha',
      title: 'Sharing Paratha with a Friend',
      question: 'Have you ever shared your lunch with a friend?',
    },
  },
  { prefix: 'fwe-s2', pattern: /mother\s+is\s+sick|no\s+lunch/i, spec: { imageUrl: imgFweSharingFriend, word: 'No Lunch', title: 'My Mother Is Sick — No Lunch Today' } },
  { prefix: 'fwe-s2', pattern: /thank\s+you!/i, spec: { imageUrl: imgFweSharingFriend, word: 'Thank You!', title: 'Say "Thank You!" When Friends Share' } },
  { prefix: 'fwe-s1', pattern: /poori\s+with\s+aloo\s+sabzi/i, spec: { imageUrl: imgFweS1PooriAloo, word: 'Poori & Sabzi', title: 'I Have Poori with Aloo Sabzi', question: 'What is inside this tiffin box?' } },
  { prefix: 'fwe-s1', pattern: /roti\s+with\s+sabzi/i, spec: { imageUrl: imgFweS1RotiSabzi, word: 'Roti & Sabzi', title: 'I Have Roti with Sabzi', question: 'Name two vegetables you see in the sabzi!' } },
  { prefix: 'fwe-s1', pattern: /have\s+fruits/i, spec: { imageUrl: imgFwpOpenBasketFruitsOnly, word: 'Fruits', title: 'I Have Fruits!', question: 'Which fresh fruits would you bring in your box?' } },
  { prefix: 'fwe-s1', pattern: /godok/i, spec: { imageUrl: imgFweS1GodokDish, word: 'Godok', title: 'I Got Godok (Traditional Veggie Dish)', question: 'Godok is a healthy vegetable dish from Tripura!' } },
  { prefix: 'fwe-s1', pattern: /idli\s+with\s+chutney/i, spec: { imageUrl: imgFweS1IdliChutney, word: 'Idli & Chutney', title: 'I Got Idli with Chutney', question: 'How many soft white idlis are in this box?' } },
  { prefix: 'fwe-s1', pattern: /gobhi\s+paratha/i, spec: { imageUrl: imgFweS1GobhiParatha, word: 'Gobhi Paratha', title: 'I Have Brought Gobhi Paratha', question: 'What vegetable is stuffed inside gobhi paratha?' } },
  { prefix: 'fwe-s1', pattern: /chilla\s+in\s+my\s+box/i, spec: { imageUrl: imgFweS1ChillaTiffin, word: 'Chilla', title: 'I Have Chilla in My Box', question: 'Look at the golden chilla with green chutney!' } },
  { prefix: 'fwe-', pattern: /mother\s+is\s+sick|no\s+lunch|take\s+my\s+chilla|have\s+my\s+paratha|thank\s+you!/i, spec: { imageUrl: imgFweSharingFriend, word: 'Sharing', title: 'Sharing Lunch with a Friend' } },
  { prefix: 'fwe-', pattern: /beehives|honey/i, spec: { imageUrl: imgFweFarmerBeehivesHoney, word: 'Honeybees', title: 'Beehives & Fresh Golden Honey' } },
  { prefix: 'fwe-', pattern: /cows|milk|curds|butter/i, spec: { imageUrl: imgFweMilkCurdButter, word: 'Milk & Curd', title: 'Milk, Curds & Butter from Cows' } },
  { prefix: 'fwe-', pattern: /farmers\s+grow/i, spec: { imageUrl: imgFwpFarmerGrowingVeg, word: 'Farmers Grow', title: 'Farmers Growing Fresh Fruits & Vegetables' } },
  { prefix: 'fwe-', pattern: /thank\s+you\s+to\s+farmers/i, spec: { imageUrl: imgFweFarmerPlate, word: 'Thank Farmers', title: 'Thank You, Farmers!' } },
  { prefix: 'fwe-', pattern: /roti.*circle|bread.*square|samosa.*triangle/i, spec: { imageUrl: imgFweFoodShapes, word: 'Shapes', title: 'Round Roti, Square Bread, Triangle Samosa' } },
  {
    prefix: 'fwe-',
    pattern: /1-syllable/i,
    spec: {
      imageUrl: imgFweTiffinCircle,
      collageImages: [
        { imageUrl: imgFweS1ChillaTiffin, caption: 'Short 1-clap words: man · food · eat · sit', emoji: '👏' },
        { imageUrl: imgFweS1RotiSabzi, caption: 'Say and clap once per word!', emoji: '🍱' },
      ],
      word: '1-Syllable',
      title: '1-Clap Short Food Words',
    },
  },
  {
    prefix: 'fwe-',
    pattern: /2-syllables/i,
    spec: {
      imageUrl: imgFwpFarmerGrowingVeg,
      collageImages: [
        { imageUrl: imgFwpFarmerGrowingVeg, caption: 'far-mer · car-rot · mar-ket', emoji: '👏' },
        { imageUrl: imgFwpOpenBasketVegOnly, caption: 'brin-jal · man-go · din-ner', emoji: '🥗' },
      ],
      word: '2-Syllables',
      title: '2-Clap Food Words',
    },
  },
  { prefix: 'fwe-', pattern: /purple\s+cap|cow\s+is\s+brown|my\s+lunch|green\s+jeep|four\s+oranges/i, spec: { imageUrl: imgFweMatchSentences, word: 'Match', title: 'Match Sentences to Pictures' } },
  { prefix: 'fwe-', pattern: /riddles:|coconut|onion|grapes/i, spec: { imageUrl: imgFweFourRiddleFoods, word: 'Riddles', title: 'Orange, Coconut, Onion & Grapes' } },
  { prefix: 'fwe-', pattern: /dosa|samosa|laddoo|jalebi|modak|rice\s+and\s+dal/i, spec: { imageUrl: imgFweIndianFoods, word: 'Dishes', title: 'Delicious Indian Foods' } },
  { prefix: 'fwe-', pattern: /cook\s+tasty\s+food|pick\s+up\s+my\s+plate/i, spec: { imageUrl: imgFweFestiveSweets, word: 'Home Food', title: 'Home Cooking & Good Habits' } },
  { prefix: 'fwe-', pattern: /poori|roti|godok|idli|paratha|chilla/i, spec: { imageUrl: imgFweTiffinCircle, word: 'Lunch Mat', title: 'Friends Sharing Lunch Together' } },

  // Unit 4 · Lesson 1: The Four Seasons
  { prefix: 'tfs-', pattern: /spring|summer\s+is\s+hot/i, spec: { imageUrl: imgTfsSpringSummer, word: 'Spring & Summer', title: 'Spring Blooms & Sunny Summer' } },
  { prefix: 'tfs-', pattern: /monsoon\s+clouds|winter\s+is\s+cold/i, spec: { imageUrl: imgTfsMonsoonWinter, word: 'Monsoon & Winter', title: 'Monsoon Rain & Cool Winter' } },
  { prefix: 'tfs-', pattern: /girl\s+walks|lifts\s+her\s+umbrella/i, spec: { imageUrl: imgTfsCrowFindsUmbrella, word: 'Crow & Umbrella', title: 'The Crow Finds an Umbrella' } },
  { prefix: 'tfs-', pattern: /flies\s+through|cozy\s+nest/i, spec: { imageUrl: imgTfsCrowUmbrella, word: 'Umbrella Nest', title: 'The Clever Umbrella Nest' } },
  { prefix: 'tfs-', pattern: /hyderabad|brinda|cotton\s+frock|grandparents/i, spec: { imageUrl: imgTfsBrindaHyderabadSum, word: 'Hyderabad', title: 'Brinda’s Summer in Hyderabad' } },
  { prefix: 'tfs-', pattern: /shimla|prithvi|woollen/i, spec: { imageUrl: imgTfsPrithviShimlaWint, word: 'Shimla Winter', title: 'Prithvi’s Cold Winter in Shimla' } },
  { prefix: 'tfs-', pattern: /puddle|mud|boat/i, spec: { imageUrl: imgTfsMonsoonHunt, word: 'Monsoon Hunt', title: 'Monsoon Picture Hunt' } },
  { prefix: 'tfs-', pattern: /sari|dhoti|salwar|lungi/i, spec: { imageUrl: imgTfsSeasonClothes, word: 'Clothes', title: 'Clothes for Every Season' } },
  { prefix: 'tfs-', pattern: /paper\s+hat|fold\s+an\s+a4/i, spec: { imageUrl: imgTfsPaperHat, word: 'Paper Hat', title: 'Fold a Paper Hat!' } },
  { prefix: 'tfs-', pattern: /pitter\s+patter|thunder|rain\s+on\s+the/i, spec: { imageUrl: imgTfsMonsoonWinter, word: 'Rain Song', title: 'Pitter Patter Rain Song' } },
  { prefix: 'tfs-', pattern: /season\s+words/i, spec: { imageUrl: imgFourSeasons, word: '4 Seasons', title: 'Four-Season Word Bank' } },

  // Unit 4 · Lesson 2: Anandi's Rainbow
  { prefix: 'ar-', pattern: /raining\s+outside|asleep|window|rainbow\s+across/i, spec: { imageUrl: imgArWindow, word: 'Rainbow', title: 'Anandi Sees a Bright Rainbow!' } },
  { prefix: 'ar-', pattern: /milli|garden|paint\s+the\s+flowers/i, spec: { imageUrl: imgArGardenMilli, word: 'Milli & Garden', title: 'Into the Garden with Milli' } },
  { prefix: 'ar-', pattern: /violet|indigo|blue.*leaves|orange.*red/i, spec: { imageUrl: imgAnandiRainbow, word: 'Rainbow Colours', title: 'Seven Colours of the Rainbow' } },
  { prefix: 'ar-', pattern: /left\s+the\s+yellow|yellow\s+glory|rainbow\s+was\s+gone/i, spec: { imageUrl: imgAnandiPainting, word: 'Yellow Sun', title: 'Anandi Leaves Yellow for the Sun' } },
  { prefix: 'ar-', pattern: /clouds|shapes/i, spec: { imageUrl: imgArCloudShapes, word: 'Cloud Shapes', title: 'Shapes in the Clouds' } },
  { prefix: 'ar-', pattern: /have\s+you\s+seen|sunrise|sunset|night/i, spec: { imageUrl: imgArLookingSky, word: 'Sky Talk', title: 'Looking Up at the Sky' } },
  { prefix: 'ar-', pattern: /my\s+name\s+is|study\s+in|favourite\s+colour/i, spec: { imageUrl: imgArAllAboutMeChild, word: 'All About Me', title: 'All About Me' } },
  { prefix: 'ar-', pattern: /indian\s+flag|saffron|ashoka\s+chakra/i, spec: { imageUrl: imgArIndianFlag, word: 'Indian Flag', title: 'Our Indian National Flag' } },

  // Unit 2 · Lesson 3: A Farm
  { prefix: 'farm-', pattern: /\bcow\b|\bmoo\b/i, spec: { imageUrl: imgFarmCowMoo, word: 'Cow · moo', title: 'Grandpa’s Friendly Cow' } },
  { prefix: 'farm-', pattern: /\bhen\b|\bcluck\b/i, spec: { imageUrl: imgFarmHenChicks, word: 'Hen · cluck', title: 'Grandpa’s Hen & Chicks' } },
  { prefix: 'farm-', pattern: /jaggu|gate|\bdog\b/i, spec: { imageUrl: imgFarmJagguHouse, word: 'Jaggu & Dog', title: 'Jaggu’s House & Gate Dog' } },
  { prefix: 'farm-', pattern: /verandah|\bcats\b/i, spec: { imageUrl: imgFarmCatsVerandah, word: 'Cats', title: 'Cats in the Verandah' } },
  {
    prefix: 'farm-',
    pattern: /snakes|beside\s+my\s+house|carefully\s+in\s+the\s+field/i,
    spec: {
      imageUrl: imgFarmFieldSnakesHouse,
      word: 'Snakes & Field',
      title: 'Field Beside the House — Snakes in the Grass',
      question: 'Look at the field beside Jaggu’s house. How many snakes do you see? Why should he walk carefully?',
      explainScriptEn:
        'Look right beside Jaggu’s house — there is a wide grassy field with snakes in it! Count the snakes softly: one, two, three! Teach children to ALWAYS watch their steps and walk carefully on the safe path near tall grass.',
      teacherInstructionKn:
        'ಜಗ್ಗು ಮನೆಯ ಪಕ್ಕದ ಹಸಿರು ಗದ್ದೆಯಲ್ಲಿರುವ ಹಾವುಗಳನ್ನು ತೋರಿಸಿ! ಎತ್ತರದ ಹುಲ್ಲಿನ ಬಳಿ ಯಾವಾಗಲೂ ಕೆಳಗೆ ನೋಡಿ, ಎಚ್ಚರಿಕೆಯಿಂದ ಸುರಕ್ಷಿತ ದಾರಿಯಲ್ಲಿ ನಡೆಯಬೇಕು ಎಂದು ಹೇಳಿ.',
    },
  },
  {
    prefix: 'farm-s5',
    pattern: /cap\s*\(\/p\/\)|jam\s*\(\/m\/\)|pen\s*\(\/n\/\)|bell\s*\(\/l\/\)/i,
    spec: {
      imageUrl: imgFarmS5CapJamPenBell,
      word: 'cap · jam · pen · bell',
      title: 'Ending Sounds Collage: Cap, Jam, Pen & Bell',
      question: 'Point to each picture and say the LAST sound aloud: cap (/p/), jam (/m/), pen (/n/), bell (/l/)!',
      explainScriptEn:
        'Look at the 4 pictures in the Big Book: top-left CAP (/p/), top-right JAM (/m/), bottom-left PEN (/n/), bottom-right BELL (/l/). Point to each picture, say the word slowly, and clap loudly on the LAST sound!',
      teacherInstructionKn:
        'ಚಿತ್ರದಲ್ಲಿನ 4 ವಸ್ತುಗಳನ್ನು ತೋರಿಸುತ್ತಾ ಕೊನೆಯ ಶಬ್ದ ಹೇಳಿಸಿ: cap (/p/), jam (/m/), pen (/n/), bell (/l/) — ಪ್ರತಿ ಪದದ ಕೊನೆಯ ಅಕ್ಷರಕ್ಕೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ!',
    },
  },
  {
    prefix: 'farm-s5',
    pattern: /last\s+sound\s+of\s+["']?rat["']?/i,
    spec: {
      imageUrl: imgFarmS5SingleRat,
      word: 'rat · /t/',
      title: 'The Last Sound of "rat" is /t/',
      question: 'Say "rat" slowly! What is the LAST sound you hear?',
      explainScriptEn:
        'Look at the picture of the little brown rat! Say it together slowly: r-a-T! The last sound of "rat" is /t/! Tap your desk softly on /t/!',
      teacherInstructionKn:
        'ಇಲಿಯ ಚಿತ್ರ ತೋರಿಸಿ "rat" ಎಂದು ನಿಧಾನವಾಗಿ ಓದಿಸಿ — ಕೊನೆಯ ಶಬ್ದ /t/ ಎಂದು ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ತೋರಿಸಿ!',
    },
  },
  { prefix: 'farm-', pattern: /\brat\b|monkeys/i, spec: { imageUrl: imgFarmCatRatMonkeysField, word: 'Cat, Rat & Monkeys', title: 'Cat Chasing Rat & Monkeys in Trees' } },
  { prefix: 'farm-', pattern: /\bcrow\b/i, spec: { imageUrl: imgFarmSingleCrow, word: 'Crow · black', title: 'This Is a Black Crow', question: 'What is the colour of the crow?' } },
  { prefix: 'farm-', pattern: /\bpigeon\b/i, spec: { imageUrl: imgFarmSinglePigeon, word: 'Pigeon · grey', title: 'This Is a Grey Pigeon', question: 'What is the colour of the pigeon?' } },
  { prefix: 'farm-', pattern: /\bsparrow\b/i, spec: { imageUrl: imgFarmSingleSparrow, word: 'Sparrow · small', title: 'This Is a Small Sparrow', question: 'Is the sparrow big or small?' } },
  { prefix: 'farm-', pattern: /\bparrot\b/i, spec: { imageUrl: imgFarmSingleParrot, word: 'Parrot · green', title: 'This Is a Green Parrot', question: 'What is the colour of the parrot and its beak?' } },
  { prefix: 'farm-', pattern: /\bpeacock\b/i, spec: { imageUrl: imgFarmSinglePeacock, word: 'Peacock · colours', title: 'This Is a Colourful Peacock', question: 'How many colours can you see on the peacock?' } },
  { prefix: 'farm-', pattern: /love\s+animals\s+and\s+birds/i, spec: { imageUrl: imgFarmBirdsElephants, word: 'Birds', title: 'Colourful Birds Around Us' } },
  { prefix: 'farm-', pattern: /jungle|tiger|lion/i, spec: { imageUrl: imgFarmWildVsDomestic, word: 'Wild & Farm', title: 'Wild & Farm Animals' } },
  { prefix: 'farm-', pattern: /elephant|pillows|bedsheet|flower\s+pot|open\s+window/i, spec: { imageUrl: imgFarmHiddenElephantsRoom, word: 'Elephants', title: 'Spot the Hidden Elephants!' } },

  // Unit 2 · Lesson 1: Picture Time (circle 'little' directly on Five Little Monkeys poem p. 50 / PDF p. 4)
  {
    prefix: 'pt-s7',
    pattern: /circle\s+the\s+word.*little/i,
    spec: {
      imageUrl: imgPtAllMonkeysHoldingKnee,
      word: 'little',
      title: 'Find & Circle "little" on Poem Page (p. 50)',
      preferredPdfPage: 4,
      autoOpenBrush: true,
    },
  },

  // Unit 2 · Lesson 2: The Cap-seller and the Monkeys (encircle words with 'p' directly on p. 66 / PDF p. 13)
  {
    prefix: 'cap-s7',
    pattern: /encircle.*words?.*['"]?p['"]?|words?\s+with\s+['"]?p['"]?/i,
    spec: {
      imageUrl: imgCapCarrying,
      word: "Letter 'p'",
      title: "Encircle Words with 'p' (p. 66)",
      preferredPdfPage: 13,
      autoOpenBrush: true,
    },
  },
];

function matchLineToVisual(
  sessionId: string,
  lineText: string,
  fallbackStepId: string | undefined,
  coverImageUrl: string
): StepVisualSpec {
  for (const rule of LINE_VISUAL_RULES) {
    if (sessionId.startsWith(rule.prefix) && rule.pattern.test(lineText)) {
      return rule.spec;
    }
  }
  if (fallbackStepId && STEP_VISUAL_BY_STEP_ID[fallbackStepId]) {
    return STEP_VISUAL_BY_STEP_ID[fallbackStepId];
  }
  return { imageUrl: coverImageUrl };
}

function pickBestOriginalStep(
  lineText: string,
  lineIdx: number,
  totalLines: number,
  originalSteps: SharedSessionItem['teachingSteps']
): SharedSessionItem['teachingSteps'][number] | undefined {
  if (originalSteps.length === 0) return undefined;
  const words = lineText
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  let bestStep = originalSteps[Math.min(originalSteps.length - 1, Math.floor((lineIdx / Math.max(1, totalLines)) * originalSteps.length))];
  let bestScore = -1;

  originalSteps.forEach((st, sIdx) => {
    const hay = `${st.label} ${st.englishContent} ${st.explainScriptEn || ''} ${st.audioText}`.toLowerCase();
    let score = 0;
    for (const w of words) {
      if (hay.includes(w)) score += 1;
    }
    const targetIdx = (lineIdx / Math.max(1, totalLines)) * originalSteps.length;
    const proximityBonus = Math.max(0, 0.45 - Math.abs(sIdx - targetIdx) * 0.15);
    const total = score + proximityBonus;
    if (total > bestScore) {
      bestScore = total;
      bestStep = st;
    }
  });

  return bestStep;
}

/**
 * Ensures EVERY session across Class 1 English Units 2, 3, and 4 has:
 * 1. Exact 1:1 sync between Step 1 Read Aloud (readingLines), Step 2 Teach Line-by-Line
 *    (teachingSteps), and the caption text below the Big Book image (slide.sentence).
 * 2. Its own line-matched illustrated Big Book slide / collage (isOriginalPdf: false),
 *    placed FIRST in the Big Book carousel, keeping authentic NCERT PDF pages right behind.
 */
export function applyUnit2to4BigBookSync(sessions: SharedSessionItem[]): SharedSessionItem[] {
  return sessions.map((session) => {
    const existingSlides = session.bigBookSlides || [];
    const illustratedFromExisting = existingSlides.filter(
      (sl) => !sl.isOriginalPdf && (sl.imageUrl || (sl.collageImages && sl.collageImages.length > 0))
    );
    const seenPdfPages = new Set<number>();
    const pdfSlides = existingSlides.filter((sl) => {
      if (!sl.isOriginalPdf || !sl.pdfPage) return false;
      if (seenPdfPages.has(sl.pdfPage)) return false;
      seenPdfPages.add(sl.pdfPage);
      return true;
    });

    const readingLines = (session.readingLines || []).map((l) => l.trim()).filter(Boolean);
    const alreadyExact1to1 =
      readingLines.length > 0 &&
      session.teachingSteps.length === readingLines.length &&
      session.teachingSteps.every((st, i) => st.englishContent.trim() === readingLines[i]);

    const sourceSteps = alreadyExact1to1
      ? session.teachingSteps
      : readingLines.length > 0
        ? readingLines.map((line, idx) => {
            const matched = pickBestOriginalStep(line, idx, readingLines.length, session.teachingSteps);
            const shortLineTitle = `Line ${idx + 1}`;
            return {
              id: `${session.id}-line-${idx + 1}`,
              stepNumber: idx + 1,
              label: shortLineTitle,
              englishContent: line,
              audioText: line,
              action: matched?.action || 'Read this line aloud together with expression and smile!',
              explainScriptEn:
                matched?.explainScriptEn ||
                `Read line ${idx + 1} slowly and clearly with the children: "${line}"`,
              teacherInstructionKn:
                matched?.teacherInstructionKn ||
                `ಪಠ್ಯಪುಸ್ತಕದ ಈ ಸಾಲನ್ನು ನಿಧಾನವಾಗಿ ಓದಿ ಮಕ್ಕಳೊಂದಿಗೆ ಒಟ್ಟಿಗೆ ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.`,
              emoji: matched?.emoji || '📘',
              slideId: matched?.slideId,
              __sourceStepId: matched?.id,
            };
          })
        : session.teachingSteps;

    const stepSlides: SharedBigBookSlide[] = [];
    const updatedSteps = sourceSteps.map((st) => {
      const sourceStepId = (st as { __sourceStepId?: string }).__sourceStepId || st.id;
      const cleanStep = { ...st };
      delete (cleanStep as { __sourceStepId?: string }).__sourceStepId;

      // Preserve explicit non-PDF slideId if this session is already exact 1:1 and matches a real illustrated slide
      if (alreadyExact1to1 && cleanStep.slideId) {
        const matchedExisting = illustratedFromExisting.find((sl) => sl.id === cleanStep.slideId);
        if (matchedExisting) {
          return cleanStep;
        }
      }

      const spec = alreadyExact1to1
        ? STEP_VISUAL_BY_STEP_ID[cleanStep.id] || matchLineToVisual(session.id, cleanStep.englishContent, sourceStepId, session.coverImageUrl)
        : matchLineToVisual(session.id, cleanStep.englishContent, sourceStepId, session.coverImageUrl);

      const fallbackImage = spec?.imageUrl || session.coverImageUrl;
      const syncedSlideId = `${cleanStep.id}-bb-sync`;
      const finalExplainEn = spec?.explainScriptEn || cleanStep.explainScriptEn;
      const finalInstructionKn = spec?.teacherInstructionKn || cleanStep.teacherInstructionKn;

      stepSlides.push({
        id: syncedSlideId,
        title: spec?.title || `Line ${cleanStep.stepNumber}`,
        word: spec?.word || `Line ${cleanStep.stepNumber}`,
        sentence: cleanStep.englishContent,
        question: spec?.question || `Look at the picture. Can you read Line ${cleanStep.stepNumber} with me?`,
        teacherNoteKn: finalInstructionKn || '',
        teacherScriptEn: finalExplainEn || cleanStep.englishContent,
        imageUrl: fallbackImage,
        ...(spec?.collageImages && spec.collageImages.length >= 2
          ? { collageImages: spec.collageImages }
          : {}),
        emoji: cleanStep.emoji,
        isOriginalPdf: false,
      });

      return {
        ...cleanStep,
        ...(finalExplainEn ? { explainScriptEn: finalExplainEn } : {}),
        ...(finalInstructionKn ? { teacherInstructionKn: finalInstructionKn } : {}),
        slideId: syncedSlideId,
        ...(spec?.preferredPdfPage ? { preferredPdfPage: spec.preferredPdfPage } : {}),
        ...(spec?.autoOpenBrush ? { autoOpenBrush: true } : {}),
      };
    });

    // Keep only pre-existing illustrated slides that are explicitly referenced by a step
    const referencedExisting = illustratedFromExisting.filter((sl) =>
      updatedSteps.some((st) => st.slideId === sl.id)
    );

    const mergedSlides: SharedBigBookSlide[] = [];
    const seenIds = new Set<string>();
    for (const sl of [...stepSlides, ...referencedExisting, ...pdfSlides]) {
      if (!seenIds.has(sl.id)) {
        seenIds.add(sl.id);
        mergedSlides.push(sl);
      }
    }

    return {
      ...session,
      teachingSteps: updatedSteps,
      bigBookSlides: mergedSlides.length > 0 ? mergedSlides : existingSlides,
    };
  });
}
