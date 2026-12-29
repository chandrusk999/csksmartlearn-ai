import type { Lesson } from '../types/models';
import type { LessonLearningPackage } from '../types/step4';
import {
  CuratedKannadaBlueprint,
  KANNADA_DEFAULT_STAGE_CONFIG,
  KANNADA_LANGUAGE_PEDAGOGY,
  KAN_IMAGES,
} from './kannada/class1KanHelpers';
import type {
  SceneImageAttachment,
  ScenePreparatoryActivity,
  SceneWordCard,
  SpokenConversationPrompt,
} from '../types/step4';
import { CLASS_1_KANNADA_PART_1A } from './kannada/class1KanPart1a';
import { CLASS_1_KANNADA_PART_1B } from './kannada/class1KanPart1b';
import { CLASS_1_KANNADA_PART_2A } from './kannada/class1KanPart2a';
import { CLASS_1_KANNADA_PART_2B } from './kannada/class1KanPart2b';
import { KANNADA_SCENE_EXTRA_QUESTIONS } from './kannada/class1KanExtraQuestions';
import { attachUploadedTextbookPagesToPackage } from './class1TextbookPages';
import { expandClass1LessonToAllPages } from './class1FullPageBuilder';
import { enrichClass1PackageContent } from './class1TextbookEnrichment';
import { shufflePackageOptions } from '../utils/optionShuffle';

export const CLASS_1_KANNADA_CURATED_LESSONS: CuratedKannadaBlueprint[] = [
  ...CLASS_1_KANNADA_PART_1A,
  ...CLASS_1_KANNADA_PART_1B,
  ...CLASS_1_KANNADA_PART_2A,
  ...CLASS_1_KANNADA_PART_2B,
];

const KANNADA_COVER_OVERRIDE: Record<string, string> = {
  vandane: KAN_IMAGES.vandaneHeroes,
  hoodota: KAN_IMAGES.hudotaGarden,
  'besige-rajeyali': KAN_IMAGES.summerVillage,
  'vivekananda-januma-dina': KAN_IMAGES.vivekanandaSchool,
  'molada-mari': KAN_IMAGES.moladaMariRabbit,
  'shankarappana-mane': KAN_IMAGES.shankarappaHome,
  'sigadi-yake-onagalilla': KAN_IMAGES.sigadiChain,
};

const KANNADA_SCENE_VISUAL_OVERRIDE: Record<
  string,
  { publicUrl?: string; visualSceneKey?: string; caption?: string }
> = {
  // 1. ವಂದನೆ
  'kan-van-s1': { publicUrl: KAN_IMAGES.vandaneHeroes },
  'kan-van-s2': { publicUrl: KAN_IMAGES.vandane },
  'kan-van-s3': { publicUrl: KAN_IMAGES.politeNamaste },
  // 2. ಸಹಕಾರ
  'kan-sah-s1': { publicUrl: KAN_IMAGES.sparrowFamily },
  'kan-sah-s2': { publicUrl: KAN_IMAGES.sahakaara },
  'kan-sah-s3': { publicUrl: KAN_IMAGES.sparrowFamily },
  // 3. ಊಟದ ಆಟ
  'kan-oota-s1': { publicUrl: KAN_IMAGES.foodWeEat },
  'kan-oota-s2': { publicUrl: KAN_IMAGES.ootadaAata },
  'kan-oota-s3': { publicUrl: KAN_IMAGES.fruitMarket },
  // 4. ಹೂದೋಟ
  'kan-hoo-s1': { publicUrl: KAN_IMAGES.hudotaGarden },
  'kan-hoo-s2': { publicUrl: KAN_IMAGES.hudotaWatering },
  'kan-hoo-s3': { publicUrl: KAN_IMAGES.butterfliesMonkeys },
  // 5. ರೇಖಾಭ್ಯಾಸ ಪಾಠಗಳು
  'kan-rek-s1': { publicUrl: KAN_IMAGES.vandane },
  'kan-rek-s2': { publicUrl: KAN_IMAGES.playgroundHopscotch },
  'kan-rek-s3': { publicUrl: KAN_IMAGES.anandiPainting },
  // 6. ಬೇಸಿಗೆ ರಜೆಯಲಿ
  'kan-bes-s1': { publicUrl: KAN_IMAGES.summerVillage },
  'kan-bes-s2': { publicUrl: KAN_IMAGES.fruitMarket },
  'kan-bes-s3': { publicUrl: KAN_IMAGES.fourSeasons },
  // 7. ಕೋತಿ ಮತ್ತು ಅಳಿಲು
  'kan-kot-s1': { publicUrl: KAN_IMAGES.kothiAlilu },
  'kan-kot-s2': { publicUrl: KAN_IMAGES.kothiAliluTickle },
  'kan-kot-s3': { publicUrl: KAN_IMAGES.kothiAlilu },
  // 8. ಪದ ಓದು – ಅಕ್ಷರ ಕಲಿ
  'kan-pak-s1': { publicUrl: KAN_IMAGES.vandane },
  'kan-pak-s2': { publicUrl: KAN_IMAGES.greetings },
  'kan-pak-s3': { publicUrl: KAN_IMAGES.vivekanandaSchool },
  'kan-pak-s4': { publicUrl: KAN_IMAGES.vandaneHeroes },
  // 9. ಚಂದಿರನೇತಕೆ ಓಡುವನಮ್ಮ
  'kan-cha-s1': { publicUrl: KAN_IMAGES.chandira },
  'kan-cha-s2': { publicUrl: KAN_IMAGES.chandira },
  'kan-cha-s3': { publicUrl: KAN_IMAGES.hudotaWatering },
  // 10. ಗುಣಿತಾಕ್ಷರಗಳು
  'kan-gun-s1': { publicUrl: KAN_IMAGES.vandane },
  'kan-gun-s2': { publicUrl: KAN_IMAGES.greetings },
  'kan-gun-s3': { publicUrl: KAN_IMAGES.vivekanandaSchool },
  // 11. ವಿವೇಕಾನಂದರ ಜನುಮ ದಿನ
  'kan-viv-s1': { publicUrl: KAN_IMAGES.vivekanandaSchool },
  'kan-viv-s2': { publicUrl: KAN_IMAGES.vandane },
  'kan-viv-s3': { publicUrl: KAN_IMAGES.vandaneHeroes },
  // 12. ಒತ್ತಕ್ಷರಗಳು
  'kan-ott-s1': { publicUrl: KAN_IMAGES.vandane },
  'kan-ott-s2': { publicUrl: KAN_IMAGES.sahakaara },
  'kan-ott-s3': { publicUrl: KAN_IMAGES.vivekanandaSchool },
  // 13. ಅಬ್ಬಾಸ್ ಹಣ್ಣಿನ ಅಂಗಡಿ
  'kan-abb-s1': { publicUrl: KAN_IMAGES.fruitMarket },
  'kan-abb-s2': { publicUrl: KAN_IMAGES.abbasFruitShop },
  'kan-abb-s3': { publicUrl: KAN_IMAGES.funWithPictures },
  // 14. ಮೊಲದ ಮರಿ
  'kan-mol-s1': { publicUrl: KAN_IMAGES.molaSigadi },
  'kan-mol-s2': { publicUrl: KAN_IMAGES.moladaMariRabbit },
  'kan-mol-s3': { publicUrl: KAN_IMAGES.moladaMariRabbit },
  // 15. ಶಂಕರಪ್ಪನ ಮನೆ
  'kan-sha-s1': { publicUrl: KAN_IMAGES.shankarappaHome },
  'kan-sha-s2': { publicUrl: KAN_IMAGES.politeNamaste },
  // 16. ಕೈ ತೊಳೆಯಬೇಕು
  'kan-kai-s1': { publicUrl: KAN_IMAGES.vandane },
  'kan-kai-s2': { publicUrl: KAN_IMAGES.washingHands },
  // 17. ಸಿಗಡಿ ಯಾಕೆ ಒಣಗಲಿಲ್ಲ?
  'kan-sig-s1': { publicUrl: KAN_IMAGES.sigadiChain },
  'kan-sig-s2': { publicUrl: KAN_IMAGES.molaSigadi },
  'kan-sig-s3': { publicUrl: KAN_IMAGES.summerVillage },
};

const KANNADA_PREP_ACTIVITY_BY_LESSON: Record<string, ScenePreparatoryActivity> = {
  vandane: {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಗೌರವ ಮತ್ತು ನಮಸ್ಕಾರ',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಗೌರವ ಮತ್ತು ನಮಸ್ಕಾರ',
    instructions: 'ಪದ್ಯವನ್ನು ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು ಬಲಭಾಗದ ಚಿತ್ರವನ್ನು ನೋಡಿ, ನಿತ್ಯ ನಿಮಗೆ ಸಹಾಯ ಮಾಡುವ ಹಿರಿಯರಿಗೆ ವಂದನೆ ಹೇಳಿ!',
    instructionsKn: 'ಪದ್ಯವನ್ನು ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು ಬಲಭಾಗದ ಚಿತ್ರವನ್ನು ನೋಡಿ, ನಿತ್ಯ ನಿಮಗೆ ಸಹಾಯ ಮಾಡುವ ಹಿರಿಯರಿಗೆ ವಂದನೆ ಹೇಳಿ!',
    prompts: ['ತಾಯಿ-ತಂದೆಗೆ ಕೈ ಮುಗಿದು ನಮಸ್ಕಾರ ಮಾಡಿ', 'ಶಿಕ್ಷಕರಿಗೆ ನಗುಮೊಗದಿಂದ ವಂದನೆ ಹೇಳಿ', 'ರೈತ, ವೈದ್ಯ, ಯೋಧರ ಹೆಸರು ಹೇಳಿ'],
  },
  sahakaara: {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ತೋಟದ ಹಕ್ಕಿಗಳು ಮತ್ತು ಕಾಳು',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ತೋಟದ ಹಕ್ಕಿಗಳು ಮತ್ತು ಕಾಳು',
    instructions: 'ಚಿತ್ರದಲ್ಲಿರುವ ಕೋಳಿ, ಗುಬ್ಬಚ್ಚಿ ಮತ್ತು ಪಾರಿವಾಳಗಳನ್ನು ಗುರುತಿಸಿ! ನೀವು ಗೆಳೆಯರಿಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡುತ್ತೀರಿ ಹೇಳಿ.',
    instructionsKn: 'ಚಿತ್ರದಲ್ಲಿರುವ ಕೋಳಿ, ಗುಬ್ಬಚ್ಚಿ ಮತ್ತು ಪಾರಿವಾಳಗಳನ್ನು ಗುರುತಿಸಿ! ನೀವು ಗೆಳೆಯರಿಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡುತ್ತೀರಿ ಹೇಳಿ.',
    prompts: ['ಚಿತ್ರದಲ್ಲಿರುವ ಹಕ್ಕಿಗಳ ಹೆಸರು ಹೇಳಿ', 'ಮನೆಯಲ್ಲಿ ನೀವು ಮಾಡುವ ಒಂದು ಸಹಾಯ ಹೇಳಿ', 'ರಾಗಿ ಕಾಳನ್ನು ನೋಡಿದ್ದೀರಾ?'],
  },
  'ootada-aata': {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಎಣಿಕೆ ಮತ್ತು ಮೆಚ್ಚಿನ ತಿನಿಸು',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಎಣಿಕೆ ಮತ್ತು ಮೆಚ್ಚಿನ ತಿನಿಸು',
    instructions: 'ಪದ್ಯದ ಆಟಕ್ಕೆ ಸಿದ್ಧರಾಗಿ! ಬೆರಳುಗಳಿಂದ ೧ ರಿಂದ ೧೦ ರವರೆಗೆ ಎಣಿಸುತ್ತಾ ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಹಣ್ಣು-ತಿಂಡಿ ಹೆಸರಿಸಿ.',
    instructionsKn: 'ಪದ್ಯದ ಆಟಕ್ಕೆ ಸಿದ್ಧರಾಗಿ! ಬೆರಳುಗಳಿಂದ ೧ ರಿಂದ ೧೦ ರವರೆಗೆ ಎಣಿಸುತ್ತಾ ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಹಣ್ಣು-ತಿಂಡಿ ಹೆಸರಿಸಿ.',
    prompts: ['ಬೆರಳು ತೋರಿಸಿ ೧ ರಿಂದ ೧೦ ಎಣಿಸಿ', 'ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಒಂದು ಹಣ್ಣಿನ ಹೆಸರು ಹೇಳಿ', 'ಊಟದ ಮೊದಲು ಕೈ ತೊಳೆಯುವುದು ನೆನಪಿದೆಯೇ?'],
  },
  hoodota: {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ನಮ್ಮ ಸುತ್ತಲಿನ ಹೂವುಗಳು',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ನಮ್ಮ ಸುತ್ತಲಿನ ಹೂವುಗಳು',
    instructions: 'ಅಜ್ಜಿ ಮತ್ತು ಸುಮಾ ಹೂದೋಟದಲ್ಲಿದ್ದಾರೆ! ನಿಮ್ಮ ಮನೆ ಅಥವಾ ಶಾಲೆಯ ಬಳಿ ಕಾಣುವ ೩ ಹೂವುಗಳ ಹೆಸರು ಹೇಳಿ.',
    instructionsKn: 'ಅಜ್ಜಿ ಮತ್ತು ಸುಮಾ ಹೂದೋಟದಲ್ಲಿದ್ದಾರೆ! ನಿಮ್ಮ ಮನೆ ಅಥವಾ ಶಾಲೆಯ ಬಳಿ ಕಾಣುವ ೩ ಹೂವುಗಳ ಹೆಸರು ಹೇಳಿ.',
    prompts: ['ಗುಲಾಬಿ, ಮಲ್ಲಿಗೆ, ದಾಸವಾಳ ಹೂವು ಗುರುತಿಸಿ', 'ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಹೂವಿನ ಬಣ್ಣ ಹೇಳಿ', 'ಗಿಡಗಳಿಗೆ ಪ್ರತಿದಿನ ನೀರು ಹಾಕುತ್ತೀರಾ?'],
  },
  rekhaabhyasa: {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಗಾಳಿಯಲ್ಲಿ ಗೆರೆ ಬರೆಯೋಣ!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಗಾಳಿಯಲ್ಲಿ ಗೆರೆ ಬರೆಯೋಣ!',
    instructions: 'ಪುಸ್ತಕದಲ್ಲಿ ಬರೆಯುವ ಮೊದಲು ನಿಮ್ಮ ತೋರುಬೆರಳನ್ನು ಗಾಳಿಯಲ್ಲಿ ತಿರುಗಿಸುತ್ತಾ ದುಂಡು, ನೇರ ಮತ್ತು ಅಲೆ ಗೆರೆಗಳನ್ನು ಎಳೆಯಿರಿ.',
    instructionsKn: 'ಪುಸ್ತಕದಲ್ಲಿ ಬರೆಯುವ ಮೊದಲು ನಿಮ್ಮ ತೋರುಬೆರಳನ್ನು ಗಾಳಿಯಲ್ಲಿ ತಿರುಗಿಸುತ್ತಾ ದುಂಡು, ನೇರ ಮತ್ತು ಅಲೆ ಗೆರೆಗಳನ್ನು ಎಳೆಯಿರಿ.',
    prompts: ['ಗಾಳಿಯಲ್ಲಿ ದೊಡ್ಡ ಸೊನ್ನೆ (O) ಸುತ್ತಿ', 'ಅಡ್ಡ ಮತ್ತು ಉದ್ದ ಗೆರೆ ಎಳೆಯಿರಿ', 'ಮೇಲಿನಿಂದ ಕೆಳಗೆ ಅಲೆ ಗೆರೆ ಬರೆಯಿರಿ'],
  },
  'besige-rajeyali': {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಬೇಸಿಗೆ ರಜೆ ಮತ್ತು ಮಾವಿನ ಹಣ್ಣು',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಬೇಸಿಗೆ ರಜೆ ಮತ್ತು ಮಾವಿನ ಹಣ್ಣು',
    instructions: 'ಬೇಸಿಗೆ ರಜೆಯಲ್ಲಿ ನೀವು ಅಜ್ಜಿ-ತಾತನ ಊರಿಗೆ ಹೋಗಿದ್ದೀರಾ? ಚಿತ್ರವನ್ನು ನೋಡಿ ರಜೆಯ ಮೋಜಿನ ಬಗ್ಗೆ ಮಾತನಾಡಿ.',
    instructionsKn: 'ಬೇಸಿಗೆ ರಜೆಯಲ್ಲಿ ನೀವು ಅಜ್ಜಿ-ತಾತನ ಊರಿಗೆ ಹೋಗಿದ್ದೀರಾ? ಚಿತ್ರವನ್ನು ನೋಡಿ ರಜೆಯ ಮೋಜಿನ ಬಗ್ಗೆ ಮಾತನಾಡಿ.',
    prompts: ['ರಜೆಯಲ್ಲಿ ನೀವು ಆಡುವ ಆಟ ಹೇಳಿ', 'ಹಳದಿ ಮಾವಿನ ಹಣ್ಣಿನ ರುಚಿ ಹೇಗಿರುತ್ತದೆ?', 'ಹಳ್ಳಿಯ ತೋಟದಲ್ಲಿ ಏನೇನು ನೋಡಿದ್ದೀರಿ?'],
  },
  'kothi-alilu': {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಕೋತಿ ಮತ್ತು ಅಳಿಲು ಗುರುತಿಸಿ!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಕೋತಿ ಮತ್ತು ಅಳಿಲು ಗುರುತಿಸಿ!',
    instructions: 'ಮರದ ಮೇಲಿರುವ ಕೋತಿ ಮತ್ತು ಪುಟ್ಟ ಅಳಿಲಿನ ಚಿತ್ರ ನೋಡಿ! ಅವುಗಳ ಬಾಲ ಹೇಗಿದೆ ಗಮನಿಸಿ ಹೇಳಿ.',
    instructionsKn: 'ಮರದ ಮೇಲಿರುವ ಕೋತಿ ಮತ್ತು ಪುಟ್ಟ ಅಳಿಲಿನ ಚಿತ್ರ ನೋಡಿ! ಅವುಗಳ ಬಾಲ ಹೇಗಿದೆ ಗಮನಿಸಿ ಹೇಳಿ.',
    prompts: ['ಕೋತಿಯ ಉದ್ದ ಬಾಲವನ್ನು ತೋರಿಸಿ', 'ಪುಟ್ಟ ಅಳಿಲಿನ ಬಣ್ಣ ಹೇಗಿದೆ ಹೇಳಿ', 'ತಪ್ಪಾದಾಗ "ಕ್ಷಮಿಸು" ಎಂದು ಹೇಳುವುದು ಒಳ್ಳೆಯದಲ್ಲವೇ?'],
  },
  'pada-odu-akshara-kali': {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಚಿತ್ರ ನೋಡಿ ಪದ ಹೇಳಿ!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಚಿತ್ರ ನೋಡಿ ಪದ ಹೇಳಿ!',
    instructions: 'ಪಠ್ಯಪುಸ್ತಕದ ಅಕ್ಷರ ಹಂತಗಳನ್ನು ಕಲಿಯುವ ಮೊದಲು ರ, ಗ, ಸ, ದ, ಅ ಅಕ್ಷರಗಳಿಂದ ಶುರುವಾಗುವ ಪದಗಳನ್ನು ಹೇಳಿ.',
    instructionsKn: 'ಪಠ್ಯಪುಸ್ತಕದ ಅಕ್ಷರ ಹಂತಗಳನ್ನು ಕಲಿಯುವ ಮೊದಲು ರ, ಗ, ಸ, ದ, ಅ ಅಕ್ಷರಗಳಿಂದ ಶುರುವಾಗುವ ಪದಗಳನ್ನು ಹೇಳಿ.',
    prompts: ['"ರ" ದಿಂದ ರಥ, ರವಿ ಹೇಳಿ', '"ಗ" ದಿಂದ ಗಿಳಿ, ಗಡಿಯಾರ ಹೇಳಿ', '"ಅ" ದಿಂದ ಅಮ್ಮ, ಅರಸ ಹೇಳಿ'],
  },
  chandiranetake: {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ರಾತ್ರಿ ಆಕಾಶ ವೀಕ್ಷಣೆ!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ರಾತ್ರಿ ಆಕಾಶ ವೀಕ್ಷಣೆ!',
    instructions: 'ರಾತ್ರಿ ಹೊತ್ತು ಆಕಾಶದಲ್ಲಿ ಬೆಳಗುವ ಚಂದಿರ ಮತ್ತು ಮಿನುಗುವ ನಕ್ಷತ್ರಗಳನ್ನು ನೆನಪಿಸಿಕೊಳ್ಳಿ!',
    instructionsKn: 'ರಾತ್ರಿ ಹೊತ್ತು ಆಕಾಶದಲ್ಲಿ ಬೆಳಗುವ ಚಂದಿರ ಮತ್ತು ಮಿನುಗುವ ನಕ್ಷತ್ರಗಳನ್ನು ನೆನಪಿಸಿಕೊಳ್ಳಿ!',
    prompts: ['ಚಂದಿರ ಯಾವ ಬಣ್ಣದಲ್ಲಿ ಕಾಣುತ್ತಾನೆ?', 'ರಾತ್ರಿ ಆಕಾಶದಲ್ಲಿ ಚಂದಿರನ ಜೊತೆ ಇನ್ನೇನು ಕಾಣುತ್ತವೆ?', 'ಚಂದಿರನನ್ನು ನಿಮ್ಮ ಗೆಳೆಯ ಎಂದು ಕರೆಯಿರಿ!'],
  },
  gunitaaksharagalu: {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಕಾಗುಣಿತದ ಸ್ವರ ಧ್ವನಿ ಕೇಳಿ!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಕಾಗುಣಿತದ ಸ್ವರ ಧ್ವನಿ ಕೇಳಿ!',
    instructions: 'ಕ ಅಕ್ಷರಕ್ಕೆ ತಲೆಕಟ್ಟು, ಇಳಿ, ಗುಡಿಸು, ಕೊಂಬು ಸೇರಿದಾಗ ಧ್ವನಿ ಹೇಗೆ ಬದಲಾಗುತ್ತದೆ ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ ನೋಡಿ.',
    instructionsKn: 'ಕ ಅಕ್ಷರಕ್ಕೆ ತಲೆಕಟ್ಟು, ಇಳಿ, ಗುಡಿಸು, ಕೊಂಬು ಸೇರಿದಾಗ ಧ್ವನಿ ಹೇಗೆ ಬದಲಾಗುತ್ತದೆ ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ ನೋಡಿ.',
    prompts: ['ಕ – ಕಾ – ಕಿ – ಕೀ ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ', 'ಕು – ಕೂ – ಕೃ ಧ್ವನಿ ವ್ಯತ್ಯಾಸ ಗಮನಿಸಿ', 'ಚಿತ್ರದ ಪದ: ಕಮಲ, ಕಿಟಕಿ, ಕುರಿ ಹೇಳಿ'],
  },
  'vivekananda-januma-dina': {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಶಾಲೆಯ ಹಬ್ಬದ ಸಡಗರ!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಶಾಲೆಯ ಹಬ್ಬದ ಸಡಗರ!',
    instructions: 'ನಿಮ್ಮ ಶಾಲೆಯಲ್ಲಿ ಹಬ್ಬಗಳು ಮತ್ತು ಜಯಂತಿಗಳನ್ನು ಹೇಗೆ ಆಚರಿಸುತ್ತೀರಿ? ಚಿತ್ರವನ್ನು ನೋಡಿ ಹೇಳಿ.',
    instructionsKn: 'ನಿಮ್ಮ ಶಾಲೆಯಲ್ಲಿ ಹಬ್ಬಗಳು ಮತ್ತು ಜಯಂತಿಗಳನ್ನು ಹೇಗೆ ಆಚರಿಸುತ್ತೀರಿ? ಚಿತ್ರವನ್ನು ನೋಡಿ ಹೇಳಿ.',
    prompts: ['ಶಾಲೆಯ ಅಲಂಕಾರದಲ್ಲಿ ಏನೇನು ಕಾಣುತ್ತಿವೆ?', 'ಸ್ವಾಮಿ ವಿವೇಕಾನಂದರ ಚಿತ್ರಕ್ಕೆ ನಮಸ್ಕಾರ ಮಾಡಿ', 'ಶಾಲೆಯಲ್ಲಿ ನೀವು ಹಾಡುವ ಒಂದು ಹಾಡು ನೆನಪಿಸಿಕೊಳ್ಳಿ'],
  },
  ottaksharagalu: {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಅಮ್ಮ – ಅಪ್ಪ – ಅಣ್ಣ ಒತ್ತು ಪದಗಳು!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಅಮ್ಮ – ಅಪ್ಪ – ಅಣ್ಣ ಒತ್ತು ಪದಗಳು!',
    instructions: 'ನಾವು ನಿತ್ಯ ಕರೆಯುವ ಅಮ್ಮ, ಅಪ್ಪ, ಅಣ್ಣ, ಅಕ್ಕ ಪದಗಳಲ್ಲಿ ಒತ್ತಕ್ಷರ ಇದೆ! ಒತ್ತಿ ಹೇಳಿ ಅಭ್ಯಾಸ ಮಾಡಿ.',
    instructionsKn: 'ನಾವು ನಿತ್ಯ ಕರೆಯುವ ಅಮ್ಮ, ಅಪ್ಪ, ಅಣ್ಣ, ಅಕ್ಕ ಪದಗಳಲ್ಲಿ ಒತ್ತಕ್ಷರ ಇದೆ! ಒತ್ತಿ ಹೇಳಿ ಅಭ್ಯಾಸ ಮಾಡಿ.',
    prompts: ['ಅಮ್ಮ, ಅಪ್ಪ ಎಂದು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ', 'ಹಕ್ಕಿ, ಕಲ್ಲು, ಬೆಲ್ಲ ಪದಗಳನ್ನು ಉಚ್ಚರಿಸಿ', 'ಮ ಮತ್ತು ಪ ಒತ್ತಕ್ಷರ ಗುರುತಿಸಿ'],
  },
  'abbas-hannina-angadi': {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಹಣ್ಣಿನ ಅಂಗಡಿಗೆ ಹೋಗೋಣ!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಹಣ್ಣಿನ ಅಂಗಡಿಗೆ ಹೋಗೋಣ!',
    instructions: 'ಹಣ್ಣಿನ ಅಂಗಡಿಯಲ್ಲಿ ಯಾವ ಯಾವ ಬಣ್ಣದ ಹಣ್ಣುಗಳಿವೆ ನೋಡಿ! ಪ್ಲಾಸ್ಟಿಕ್ ಬದಲು ಬಟ್ಟೆಯ ಚೀಲ ತರಬೇಕು ಯಾಕೆ ಹೇಳಿ.',
    instructionsKn: 'ಹಣ್ಣಿನ ಅಂಗಡಿಯಲ್ಲಿ ಯಾವ ಯಾವ ಬಣ್ಣದ ಹಣ್ಣುಗಳಿವೆ ನೋಡಿ! ಪ್ಲಾಸ್ಟಿಕ್ ಬದಲು ಬಟ್ಟೆಯ ಚೀಲ ತರಬೇಕು ಯಾಕೆ ಹೇಳಿ.',
    prompts: ['ಚಿತ್ರದಲ್ಲಿರುವ ೪ ಹಣ್ಣುಗಳ ಹೆಸರು ಹೇಳಿ', 'ಬಟ್ಟೆಯ ಚೀಲ ಬಳಸುವುದು ಪರಿಸರಕ್ಕೆ ಒಳ್ಳೆಯದು!', 'ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಹಣ್ಣು ಯಾವುದು?'],
  },
  'molada-mari': {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಮೊಲದ ಕುಣಿತ ಮತ್ತು ಕಿವಿ!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಮೊಲದ ಕುಣಿತ ಮತ್ತು ಕಿವಿ!',
    instructions: 'ಸಾಕು ಪ್ರಾಣಿಗಳು ಮತ್ತು ಪಕ್ಷಿಗಳನ್ನು ಗುರುತಿಸಿ, ಪುಟ್ಟ ಮೊಲದಂತೆ ಚುಪುಕೆ ಚುಪುಕೆ ಜಿಗಿದು ಪದ್ಯಕ್ಕೆ ಸಿದ್ಧರಾಗಿ!',
    instructionsKn: 'ಸಾಕು ಪ್ರಾಣಿಗಳು ಮತ್ತು ಪಕ್ಷಿಗಳನ್ನು ಗುರುತಿಸಿ, ಪುಟ್ಟ ಮೊಲದಂತೆ ಚುಪುಕೆ ಚುಪುಕೆ ಜಿಗಿದು ಪದ್ಯಕ್ಕೆ ಸಿದ್ಧರಾಗಿ!',
    prompts: ['ಮೊಲದ ಉದ್ದ ಕಿವಿ ಮತ್ತು ಗಿಡ್ಡ ಬಾಲ ಊಹಿಸಿ', 'ಮೊಲದಂತೆ ೨ ಸಲ ಪುಟ್ಟದಾಗಿ ಜಿಗಿಯಿರಿ', 'ಮೊಲಕ್ಕೆ ಇಷ್ಟವಾದ ಕ್ಯಾರೆಟ್ ಬಣ್ಣ ಹೇಳಿ'],
  },
  'shankarappana-mane': {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಮನೆಗೆ ಬಂದ ಅತಿಥಿಗೆ ನಮಸ್ಕಾರ!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಮನೆಗೆ ಬಂದ ಅತಿಥಿಗೆ ನಮಸ್ಕಾರ!',
    instructions: 'ನಿಮ್ಮ ಮನೆಗೆ ಬಂಧುಗಳು ಅಥವಾ ಅತಿಥಿಗಳು ಬಂದಾಗ ನೀವು ಹೇಗೆ ಸ್ವಾಗತಿಸುತ್ತೀರಿ ಅಭಿನಯಿಸಿ ತೋರಿಸಿ.',
    instructionsKn: 'ನಿಮ್ಮ ಮನೆಗೆ ಬಂಧುಗಳು ಅಥವಾ ಅತಿಥಿಗಳು ಬಂದಾಗ ನೀವು ಹೇಗೆ ಸ್ವಾಗತಿಸುತ್ತೀರಿ ಅಭಿನಯಿಸಿ ತೋರಿಸಿ.',
    prompts: ['"ನಮಸ್ಕಾರ, ಬನ್ನಿ ಒಳಗೆ ಕೂತ್ಕೊಳ್ಳಿ" ಎಂದು ಹೇಳಿ', 'ಹಬ್ಬದ ದಿನ ಬಾಗಿಲಿಗೆ ಮಾವಿನ ತೋರಣ ಕಟ್ಟುತ್ತಾರೆ', 'ಹಿರಿಯರೊಂದಿಗೆ ವಿನಯದಿಂದ ಮಾತನಾಡಿ'],
  },
  'kai-tholeyabeku': {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಕೈ ಸ್ವಚ್ಛತೆಯ ೬ ಹಂತಗಳು!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಕೈ ಸ್ವಚ್ಛತೆಯ ೬ ಹಂತಗಳು!',
    instructions: 'ಶಾಲೆಯಿಂದ ಮನೆಗೆ ಬಂದ ತಕ್ಷಣ ಹಾಗೂ ಊಟದ ಮೊದಲು ಏನು ಮಾಡಬೇಕು? ಕೈ ತೊಳೆಯುವ ಅಭಿನಯ ಮಾಡಿ ತೋರಿಸಿ!',
    instructionsKn: 'ಶಾಲೆಯಿಂದ ಮನೆಗೆ ಬಂದ ತಕ್ಷಣ ಹಾಗೂ ಊಟದ ಮೊದಲು ಏನು ಮಾಡಬೇಕು? ಕೈ ತೊಳೆಯುವ ಅಭಿನಯ ಮಾಡಿ ತೋರಿಸಿ!',
    prompts: ['ಸೋಪು ಹಚ್ಚಿ ಕೈ ಉಜ್ಜುವ ಅಭಿನಯ ಮಾಡಿ', 'ನೀರು ಉಳಿಸಲು ನಲ್ಲಿ ಮುಚ್ಚುವುದು ಮರೆಯಬೇಡಿ!', 'ಶುದ್ಧವಾದ ಟವೆಲ್‌ನಿಂದ ಕೈ ಒರೆಸಿಕೊಳ್ಳಿ'],
  },
  'sigadi-yake-onagalilla': {
    title: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಕಡಲ ದಡ ಮತ್ತು ಬಿಸಿಲು!',
    titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ಕಡಲ ದಡ ಮತ್ತು ಬಿಸಿಲು!',
    instructions: 'ಕಡಲ ತೀರದ ಗುಡಿಸಲು, ಅಜ್ಜಿ, ಕರು ಮತ್ತು ಒಣಗಲು ಹಾಕಿದ ಸಿಗಡಿ ಮೀನಿನ ಚಿತ್ರವನ್ನು ನೋಡಿ ಏನಾಯಿತು ಎಂದು ಊಹಿಸಿ!',
    instructionsKn: 'ಕಡಲ ತೀರದ ಗುಡಿಸಲು, ಅಜ್ಜಿ, ಕರು ಮತ್ತು ಒಣಗಲು ಹಾಕಿದ ಸಿಗಡಿ ಮೀನಿನ ಚಿತ್ರವನ್ನು ನೋಡಿ ಏನಾಯಿತು ಎಂದು ಊಹಿಸಿ!',
    prompts: ['ಚಿತ್ರದಲ್ಲಿ ಅಜ್ಜಿ ಮತ್ತು ಕರು ಎಲ್ಲಿವೆ ತೋರಿಸಿ', 'ಬಟ್ಟೆ ಅಥವಾ ಕಾಳು ಒಣಗಲು ನಮಗೆ ಏನು ಬೇಕು? (ಬಿಸಿಲು!)', 'ಕಥೆಯಲ್ಲಿ ಮುಂದೆ ಏನಾಗಬಹುದು ಹೇಳಿ ನೋಡೋಣ!'],
  },
};

export function isClass1KannadaContext(
  classSlugOrId?: string | null,
  subjectSlugOrId?: string | null
): boolean {
  const cls = (classSlugOrId || '').toLowerCase();
  const sub = (subjectSlugOrId || '').toLowerCase();
  const isClass1 =
    cls === 'class-1' ||
    cls === 'class 1' ||
    cls === 'grade-1' ||
    cls === '1' ||
    cls.includes('class-1') ||
    cls.includes('class 1');
  const isKannada =
    sub.includes('kannada') ||
    sub.includes('ಕನ್ನಡ') ||
    sub === 'kan' ||
    sub === 'kn' ||
    sub === 'sub-kannada';
  return isClass1 && isKannada;
}

export function isGenericKannadaTitle(title?: string | null): boolean {
  const cleaned = (title || '').trim();
  if (!cleaned) return true;
  return /^(unit|lesson|chapter|poem|part|ಘಟಕ|ಪಾಠ|ಪದ್ಯ)\s*\d+(\s*[-–:]\s*(lesson|chapter|poem|ಪಾಠ)?\s*\d+)?$/i.test(
    cleaned
  );
}

/**
 * Normalize common PDF OCR typos in Savi Kannada Class 1 titles before matching.
 */
function normalizeSaviKannadaTitleText(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’`]/g, "'")
    .replace(/ಹೂಜೋಟ/g, 'ಹೂದೋಟ')
    .replace(/ಆಟದ\s*ಆಟ/g, 'ಊಟದ ಆಟ')
    .replace(/ಓದುವನಮ್ಮಿ?/g, 'ಓಡುವನಮ್ಮ')
    .replace(/ಜನ್ಮ\s*ದಿನ/g, 'ಜನುಮ ದಿನ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchCuratedClass1KannadaBlueprint(params: {
  titleEn?: string;
  titleKn?: string;
  title?: string;
  unitNumber?: number;
  lessonSequence?: number;
  strictKeywordOnly?: boolean;
}): CuratedKannadaBlueprint | null {
  const haystack = normalizeSaviKannadaTitleText(
    `${params.titleKn || ''} ${params.titleEn || ''} ${params.title || ''}`
  );

  // 1. Direct keyword match against all 17 Class 1 Savi Kannada lessons
  for (const bp of CLASS_1_KANNADA_CURATED_LESSONS) {
    if (bp.matchKeywords.some((kw) => haystack.includes(normalizeSaviKannadaTitleText(kw)))) {
      return bp;
    }
  }

  if (params.strictKeywordOnly && !isGenericKannadaTitle(haystack)) {
    return null;
  }

  // 2. Part-aware Unit + sequence fallback (Part 1 = Unit 1 L1..L8; Part 2 = Unit 2 L9..L17)
  if (typeof params.unitNumber === 'number' && params.unitNumber >= 1) {
    const targetUnit = params.unitNumber === 1 ? 1 : 2;
    const unitMatches = CLASS_1_KANNADA_CURATED_LESSONS.filter(
      (bp) => bp.unitNumber === targetUnit
    );
    if (unitMatches.length > 0) {
      const idx = Math.max(0, (params.lessonSequence || 1) - 1) % unitMatches.length;
      return unitMatches[idx];
    }
  }

  // 3. Overall sequence fallback across all 17 lessons
  if (typeof params.lessonSequence === 'number' && params.lessonSequence >= 1) {
    return CLASS_1_KANNADA_CURATED_LESSONS[
      (params.lessonSequence - 1) % CLASS_1_KANNADA_CURATED_LESSONS.length
    ];
  }

  return CLASS_1_KANNADA_CURATED_LESSONS[0];
}

function buildEffectiveSourcePages(
  bpPages: number[],
  startPage?: number,
  endPage?: number
): number[] {
  if (
    typeof startPage === 'number' &&
    typeof endPage === 'number' &&
    startPage >= 1 &&
    endPage >= startPage &&
    endPage - startPage <= 55
  ) {
    const lessonRange: number[] = [];
    for (let p = startPage; p <= endPage; p++) {
      lessonRange.push(p);
    }
    const overlaps = bpPages.some((p) => p >= startPage && p <= endPage);
    if (overlaps) {
      return lessonRange.length >= bpPages.length
        ? lessonRange
        : Array.from(new Set([...bpPages, ...lessonRange])).sort((a, b) => a - b);
    }
    return bpPages;
  }
  return bpPages;
}

const KANNADA_SCENE_EXTRA_IMAGES: Record<
  string,
  Array<{ publicUrl?: string; visualSceneKey?: string; caption?: string }>
> = {
  'kan-van-s1': [{ publicUrl: KAN_IMAGES.politeNamaste, caption: 'ಹಿರಿಯರಿಗೆ ಕೈ ಮುಗಿದು ನಮಸ್ಕಾರ' }],
  'kan-van-s2': [{ publicUrl: KAN_IMAGES.vandaneHeroes, caption: 'ವೈದ್ಯ, ರೈತ ಮತ್ತು ಯೋಧರಿಗೆ ವಂದನೆ' }],
  'kan-sah-s1': [{ publicUrl: KAN_IMAGES.sahakaara, caption: 'ಮಲ್ಲಿಗೆಹಳ್ಳಿಯ ತೋಟದ ಹಕ್ಕಿಗಳು ಮತ್ತು ರಾಗಿ ಕಾಳು' }],
  'kan-sah-s2': [{ publicUrl: KAN_IMAGES.sparrowFamily, caption: 'ಸಹಕಾರದಿಂದ ದುಡಿದು ಸಂತೋಷಪಟ್ಟ ಹಕ್ಕಿಗಳು' }],
  'kan-oota-s1': [{ publicUrl: KAN_IMAGES.ootadaAata, caption: 'ಬಾಳೆಲೆ ಊಟ ಮತ್ತು ತಿನಿಸುಗಳು' }],
  'kan-oota-s2': [{ publicUrl: KAN_IMAGES.fruitMarket, caption: 'ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿ ಎಣಿಕೆ' }],
  'kan-hoo-s1': [{ publicUrl: KAN_IMAGES.hudotaWatering, caption: 'ಅಜ್ಜಿ ಮತ್ತು ಮಕ್ಕಳು ತೋಟದ ಗಿಡಗಳಿಗೆ ನೀರು ಹಾಕುವುದು' }],
  'kan-bes-s1': [{ publicUrl: KAN_IMAGES.fourSeasons, caption: 'ಬೇಸಿಗೆ ಕಾಲದ ಸೊಬಗು' }],
  'kan-kot-s1': [{ publicUrl: KAN_IMAGES.kothiAliluTickle, caption: 'ಕೋತಿಯ ಬಾಲಕ್ಕೆ ಅಳಿಲಿನ ಕಚಗುಳಿ' }],
  'kan-viv-s1': [{ publicUrl: KAN_IMAGES.vandane, caption: 'ಶಾಲೆಯಲ್ಲಿ ಹಬ್ಬದ ಸ್ವಾಗತ' }],
  'kan-abb-s1': [{ publicUrl: KAN_IMAGES.abbasFruitShop, caption: 'ಬಟ್ಟೆ ಚೀಲದಲ್ಲಿ ತಾಜಾ ಹಣ್ಣುಗಳ ಖರೀದಿ' }],
  'kan-mol-s1': [{ publicUrl: KAN_IMAGES.sparrowFamily, caption: 'ಸಾಕು ಪ್ರಾಣಿ ಮತ್ತು ಪಕ್ಷಿಗಳು' }],
  'kan-mol-s2': [{ publicUrl: KAN_IMAGES.molaSigadi, caption: 'ಹಸಿರು ಹುಲ್ಲಿನಲ್ಲಿ ಕುಪ್ಪಳಿಸುವ ಮುದ್ದು ಮೊಲ' }],
  'kan-sha-s2': [{ publicUrl: KAN_IMAGES.shankarappaHome, caption: 'ಮಾವಿನ ತೋರಣ ಮತ್ತು ರಂಗೋಲಿಯ ಮನೆ ಬಾಗಿಲು' }],
  'kan-kai-s2': [{ publicUrl: KAN_IMAGES.foodWeEat, caption: 'ಕೈ ತೊಳೆದು ಶುದ್ಧ ಆಹಾರ ಸೇವನೆ' }],
  'kan-sig-s1': [{ publicUrl: KAN_IMAGES.summerVillage, caption: 'ಕಡಲ ತೀರದ ಹಳ್ಳಿ ಮತ್ತು ಬಿಸಿಲು' }],
};

export function buildCuratedClass1KannadaPackage(params: {
  lesson: Pick<
    Lesson,
    | 'id'
    | 'classId'
    | 'subjectId'
    | 'textbookId'
    | 'unitId'
    | 'title'
    | 'titleEn'
    | 'titleKn'
    | 'lessonSequence'
  > &
    Partial<Pick<Lesson, 'startPage' | 'endPage'>>;
  unitNumber?: number;
  strictKeywordOnly?: boolean;
}): LessonLearningPackage | null {
  if (!isClass1KannadaContext(params.lesson.classId, params.lesson.subjectId)) {
    return null;
  }

  const bp = matchCuratedClass1KannadaBlueprint({
    titleKn: params.lesson.titleKn,
    titleEn: params.lesson.titleEn,
    title: params.lesson.title,
    unitNumber: params.unitNumber,
    lessonSequence: params.lesson.lessonSequence,
    strictKeywordOnly: params.strictKeywordOnly,
  });
  if (!bp) return null;

  const prepActivity = KANNADA_PREP_ACTIVITY_BY_LESSON[bp.key];

  const buildKannadaActionCue = (lineIdx: number): string => {
    const cues = [
      'ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಲಯಬದ್ಧವಾಗಿ ಹಾಡಿ',
      'ಕೈ ಎತ್ತಿ ಅಭಿನಯ ಮಾಡಿ',
      'ನಗುಮೊಗದಿಂದ ಜೋರಾಗಿ ಹೇಳಿ',
      'ಗೆಳೆಯರೊಂದಿಗೆ ಒಟ್ಟಿಗೆ ಹಾಡಿ',
      'ಚಿತ್ರವನ್ನು ತೋರಿಸುತ್ತಾ ಹಾಡಿ',
      'ಹೆಜ್ಜೆ ಹಾಕುತ್ತಾ ಪುನರಾವರ್ತಿಸಿ',
    ];
    return cues[lineIdx % cues.length];
  };

  const buildKannadaSingAlong = (
    rawText: string
  ): Array<{ lineEn: string; actionCueEn?: string; actionCueKn?: string }> | undefined => {
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.replace(/^[•\-*\d.)\s]+/, '').trim())
      .filter((l) => l.length >= 4 && l.length <= 90)
      .slice(0, 8);
    if (lines.length < 2) return undefined;
    return lines.map((line, i) => ({
      lineEn: line,
      actionCueEn: buildKannadaActionCue(i),
      actionCueKn: buildKannadaActionCue(i),
    }));
  };

  const rawScenes = [...bp.scenes].sort(
    (a, b) => (a.sourcePage || 0) - (b.sourcePage || 0) || a.sceneNumber - b.sceneNumber
  );

  const builtNewWords: SceneWordCard[] = (bp.vocabulary || [])
    .slice(0, 10)
    .map((v) => ({
      word: v.word,
      meaningEn: v.simpleExplanation || v.meaning,
      meaningKn: v.kannadaMeaning || undefined,
      sentenceEn: v.exampleFromSource || undefined,
    }));

  const sortedScenes = rawScenes.map((sc, idx) => {
    const override = KANNADA_SCENE_VISUAL_OVERRIDE[sc.id];
    let nextImage = sc.image ? { ...sc.image } : undefined;
    if (override && nextImage) {
      if (override.publicUrl) {
        nextImage.publicUrl = override.publicUrl;
        delete nextImage.visualSceneKey;
      } else if (override.visualSceneKey) {
        nextImage.visualSceneKey = override.visualSceneKey;
        delete nextImage.publicUrl;
      }
    }
    const extras = KANNADA_SCENE_EXTRA_IMAGES[sc.id];
    const gallery: SceneImageAttachment[] | undefined =
      nextImage && extras && extras.length > 0
        ? [
            nextImage,
            ...extras.map((ex) => ({
              label: nextImage!.label,
              publicUrl: ex.publicUrl,
              visualSceneKey: ex.visualSceneKey,
              caption: ex.caption || nextImage!.caption,
            })),
          ]
        : undefined;

    const extraQuestions = KANNADA_SCENE_EXTRA_QUESTIONS[sc.id] || [];
    const seenQIds = new Set(sc.questions.map((q) => q.id));
    const mergedQuestions = [
      ...sc.questions,
      ...extraQuestions.filter((q) => !seenQIds.has(q.id)),
    ];

    const autoConversationPrompts: SpokenConversationPrompt[] | undefined =
      !sc.conversationPrompts?.length && idx === 0 && prepActivity
        ? prepActivity.prompts.map((p, pIdx) => {
            const isQuestion = /[?？]/.test(p);
            const fallbackTip =
              sc.stepByStepExplanation?.[pIdx] ||
              prepActivity.instructionsKn ||
              prepActivity.instructions;
            const modelAns =
              sc.examplesFromTextbook?.[pIdx] ||
              sc.simpleExplanation ||
              `${bp.titleKn} ಪಾಠದಲ್ಲಿ ನಾವು ಇದನ್ನು ಕಲಿಯುತ್ತೇವೆ.`;
            return {
              id: `${sc.id}-conv-${pIdx + 1}`,
              questionEn: isQuestion ? p : `${p} — ಇದರ ಬಗ್ಗೆ ನೀವು ಏನು ಹೇಳುತ್ತೀರಿ?`,
              questionKn: isQuestion ? p : `${p} — ಇದರ ಬಗ್ಗೆ ನೀವು ಏನು ಹೇಳುತ್ತೀರಿ?`,
              starterEn: `ಈ ಚಿತ್ರದಲ್ಲಿ / ನನ್ನ ಪ್ರಕಾರ ...`,
              sampleAnswerEn: modelAns,
              sampleAnswerKn: modelAns,
              actionCueEn: fallbackTip,
            };
          })
        : sc.conversationPrompts;

    const autoSingAlong =
      !sc.singAlongLines?.length &&
      (sc.sceneKind === 'stanza' || bp.lessonFormat === 'poem')
        ? buildKannadaSingAlong(sc.originalSourceText || '')
        : sc.singAlongLines;

    const isLastScene = idx === rawScenes.length - 1;
    const autoNewWords =
      !sc.newWordsList?.length && !sc.sightWordsList?.length && isLastScene && builtNewWords.length > 0
        ? builtNewWords
        : sc.newWordsList;

    return {
      ...sc,
      sceneNumber: idx + 1,
      image: nextImage,
      images: gallery,
      preparatoryActivity: idx === 0 && prepActivity ? prepActivity : sc.preparatoryActivity,
      conversationHeading:
        sc.conversationHeading ||
        (idx === 0 && prepActivity ? prepActivity.titleKn || prepActivity.title : undefined),
      conversationHeadingKn:
        sc.conversationHeadingKn ||
        (idx === 0 && prepActivity ? prepActivity.titleKn || prepActivity.title : undefined),
      conversationPrompts: autoConversationPrompts,
      singAlongLines: autoSingAlong,
      newWordsList: autoNewWords,
      questions: mergedQuestions,
    };
  });

  const fullPageScenes = expandClass1LessonToAllPages({
    lessonKey: bp.key,
    isKannada: true,
    sourcePages: bp.sourcePages,
    existingScenes: sortedScenes,
    vocabulary: bp.vocabulary,
    lbaItems: bp.lbaItems,
    exercises: bp.textbookExercises,
    coverImageUrl: KANNADA_COVER_OVERRIDE[bp.key] || bp.coverImageUrl,
    titleEn: bp.titleKn,
    titleKn: bp.titleKn,
    lessonFormat: bp.lessonFormat,
    interactiveGames: bp.interactiveGames,
  });

  const basePkg: LessonLearningPackage = {
    id: `curated-kan-${params.lesson.id}`,
    classId: params.lesson.classId,
    subjectId: params.lesson.subjectId,
    textbookId: params.lesson.textbookId || 'class-1-kannada',
    unitId: params.lesson.unitId,
    lessonId: params.lesson.id,
    sourceDocumentId: `curated-c1-kan-${bp.key}`,
    sourceLbaDocumentId: 'curated-c1-kan-lba',
    sourcePages: buildEffectiveSourcePages(
      bp.sourcePages,
      params.lesson.startPage,
      params.lesson.endPage
    ),
    titleEn: bp.titleKn,
    titleKn: bp.titleKn,
    pedagogyProfile: KANNADA_LANGUAGE_PEDAGOGY,
    lessonFormat: bp.lessonFormat,
    languageMode: 'kn',
    stageConfig: KANNADA_DEFAULT_STAGE_CONFIG,
    scenes: fullPageScenes,
    vocabulary: bp.vocabulary,
    grammarTopics: bp.grammarTopics,
    textbookExercises: bp.textbookExercises,
    interactiveGames: bp.interactiveGames,
    lbaItems: bp.lbaItems,
    unitTest: bp.unitTest,
    reviewStatus: 'approved',
    approvalStatus: 'approved',
    publicationStatus: 'published',
    createdBy: 'curated-smart-learn',
    updatedBy: 'curated-smart-learn',
  };

  const withPages = attachUploadedTextbookPagesToPackage(basePkg, bp.key, true);
  const enriched = enrichClass1PackageContent(withPages, bp.key);
  return shufflePackageOptions(enriched);
}

export function getCuratedClass1KannadaThumbnail(params: {
  classId?: string;
  subjectId?: string;
  titleEn?: string;
  titleKn?: string;
  title?: string;
  unitNumber?: number;
  lessonSequence?: number;
  strictKeywordOnly?: boolean;
}): string | null {
  if (!isClass1KannadaContext(params.classId, params.subjectId)) {
    return null;
  }
  const bp = matchCuratedClass1KannadaBlueprint({
    titleKn: params.titleKn,
    titleEn: params.titleEn,
    title: params.title,
    unitNumber: params.unitNumber,
    lessonSequence: params.lessonSequence,
    strictKeywordOnly: params.strictKeywordOnly,
  });
  if (!bp) return null;
  return KANNADA_COVER_OVERRIDE[bp.key] || bp.coverImageUrl || null;
}
