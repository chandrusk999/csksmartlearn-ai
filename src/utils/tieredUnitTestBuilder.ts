import type { LessonLearningPackage, MatchPair } from '../types/step4';
import { getPictureReadingScenesForLesson } from '../data/pictureReadingScenes';
import { getTextbookPageUrlsFromPackage } from '../data/class1TextbookPages';
import { resolveVisualKey } from '../components/student/PictureVisuals';
import { isKannadaPackage } from './kannadaSubject';

// Real curated lesson illustrations (so question papers maximize authentic lesson visuals)
import imgAlphabetAf from '../assets/images/c1_eng_alphabet_af_1797425735366.jpg';
import imgAnandiPainting from '../assets/images/c1_eng_anandi_painting_1797492132246.jpg';
import imgAnandiRainbow from '../assets/images/c1_eng_anandi_rainbow_1797344659695.jpg';
import imgBodyPartsDiagram from '../assets/images/c1_eng_body_parts_diagram_1797425736247.jpg';
import imgButterfliesMonkeys from '../assets/images/c1_eng_butterflies_monkeys_1797429751696.jpg';
import imgCapSeller from '../assets/images/c1_eng_capseller_monkeys_1797344658457.jpg';
import imgCapSellerCopy from '../assets/images/c1_eng_capseller_monkeys_copy_1797492133963.jpg';
import imgPtFiveFishPond from '../assets/images/pt_five_fish_pond_1798310851930.jpg';
import imgPtTenFishPond from '../assets/images/pt_ten_fish_pond_1798310854120.jpg';
import imgFoodWeEat from '../assets/images/c1_eng_food_we_eat_1797344660135.jpg';
import imgFourSeasons from '../assets/images/c1_eng_four_seasons_1797426823581.jpg';
import imgFruitMarket from '../assets/images/c1_eng_fruit_market_1797429753100.jpg';
import imgFunPictures from '../assets/images/c1_eng_fun_pictures_1797426821277.jpg';
import imgGrandpaFarm from '../assets/images/c1_eng_grandpa_farm_1797344658844.jpg';
import imgGreetingsMorning from '../assets/images/c1_eng_greetings_morning_1797344658434.jpg';
import imgGreetingsTimes from '../assets/images/c1_eng_greetings_times_1797425736811.jpg';
import imgHopJumpRhyme from '../assets/images/c1_eng_hop_jump_rhyme_1797425736392.jpg';
import imgPictureTime from '../assets/images/c1_eng_picture_time_1797426819167.jpg';
import imgPlaygroundHopscotch from '../assets/images/c1_eng_playground_hopscotch_1797429749327.jpg';
import imgPoliteNamaste from '../assets/images/c1_eng_polite_namaste_1797425737998.jpg';
import imgSenseOrgans from '../assets/images/c1_eng_sense_organs_1797429750813.jpg';
import imgSparrowFamily from '../assets/images/c1_eng_sparrow_family_1797429748313.jpg';
import imgTwoLittleHands from '../assets/images/c1_eng_two_little_hands_1797344655900.jpg';
import imgWashingHands from '../assets/images/c1_eng_washing_hands_1797425736971.jpg';
import imgKanChandira from '../assets/images/c1_kan_chandira_night_1797438846037.jpg';
import imgKanHudotaGarden from '../assets/images/c1_kan_hudota_garden_1797492134820.jpg';
import imgKanKothiAlilu from '../assets/images/c1_kan_kothi_alilu_1797438847844.jpg';
import imgKanMolaSigadi from '../assets/images/c1_kan_mola_sigadi_1797438845445.jpg';
import imgKanOotadaAata from '../assets/images/c1_kan_ootada_aata_1797438848185.jpg';
import imgKanSahakaara from '../assets/images/c1_kan_sahakaara_village_1797438847166.jpg';
import imgKanSigadiChain from '../assets/images/c1_kan_sigadi_chain_1797492135289.jpg';
import imgKanSummerVillage from '../assets/images/c1_kan_summer_village_1797492139078.jpg';
import imgKanVandaneSchool from '../assets/images/c1_kan_vandane_school_1797438846251.jpg';
import imgKanVivekananda from '../assets/images/c1_kan_vivekananda_school_1797492135722.jpg';
import imgEngCapStealing from '../assets/images/eng_cap_monkeys_stealing_1797561422739.jpg';
import imgEngCapTree from '../assets/images/eng_cap_seller_tree_monkeys_1797560629876.jpg';
import imgEngFarmPond from '../assets/images/eng_farm_animals_pond_1797561422787.jpg';
import imgEngFourSeasonsGarden from '../assets/images/eng_four_seasons_garden_1797560629005.jpg';
import imgEngHealthyFood from '../assets/images/eng_healthy_junk_food_1797560632349.jpg';
import imgEngPictureNature from '../assets/images/eng_picture_time_nature_1797561420969.jpg';
import imgKanAbbasShop from '../assets/images/kan_abbas_fruit_shop_1797561423695.jpg';
import imgKanHudotaWatering from '../assets/images/kan_hudota_watering_garden_1797561425580.jpg';
import imgKanKothiTickle from '../assets/images/kan_kothi_alilu_tickle_1797561424558.jpg';
import imgKanMoladaMari from '../assets/images/kan_molada_mari_rabbit_1797560630782.jpg';
import imgKanShankarappa from '../assets/images/kan_shankarappa_home_1797560629955.jpg';
import imgKanVandaneHeroes from '../assets/images/kan_vandane_heroes_1797560629256.jpg';
import imgKanHandwashing from '../assets/images/kan_handwashing_scene_1797771689226.jpg';
import imgKanNamasteRespect from '../assets/images/kan_namaste_respect_1797771689595.jpg';
import imgKanRekhabhyasa from '../assets/images/kan_rekhabhyasa_writing_1797771689768.jpg';
import imgKanSahakaaraBirds from '../assets/images/kan_sahakaara_birds_1797771689470.jpg';
import imgEngRatHatCat from '../assets/images/eng_rat_hat_cat_1797772618807.jpg';
import imgKanAksharaObjects from '../assets/images/kan_akshara_objects_1797772619319.jpg';
import imgKanGunitaObjects from '../assets/images/kan_gunita_objects_1797772620572.jpg';
import imgKanOttakObjects from '../assets/images/kan_ottak_objects_1797772621997.jpg';

export interface ImageFocusCrop {
  /** Center X percentage (0-100) inside the lesson illustration */
  x: number;
  /** Center Y percentage (0-100) inside the lesson illustration */
  y: number;
  /** Zoom factor (e.g. 2.2–4.2 zooms smoothly onto the asked object/person) */
  zoom: number;
  /** Draws a clean non-spoiler highlight ring on the exact asked person/object in group pictures */
  showHighlight?: boolean;
}

export type UnitTestTier = 'easy' | 'medium' | 'difficult';

export type TieredQuestionKind =
  | 'picture_mcq'
  | 'mcq'
  | 'true_false'
  | 'odd_one'
  | 'matching'
  | 'fill_blank'
  | 'short_answer';

export interface TieredUnitTestQuestion {
  id: string;
  questionNumber: number;
  /** Roman numeral group code (I, II, III, IV, V, VI) — never Section A/B/C */
  sectionCode: string;
  sectionTitleEn: string;
  sectionTitleKn: string;
  /** Optional formula label such as "4 × 1 = 4" or "2 × 2 = 4" */
  marksFormula?: string;
  kind: TieredQuestionKind;
  marks: number;
  promptEn: string;
  promptKn: string;
  imageUrl?: string;
  imageFocus?: ImageFocusCrop;
  visualKey?: string;
  /** Optional cropped hint label shown politely next to image */
  imageCaptionEn?: string;
  imageCaptionKn?: string;
  options?: string[];
  optionsKn?: string[];
  wordBank?: string[];
  matchPairs?: Array<{
    subNumber?: number;
    left: string;
    right: string;
    visualKey?: string;
    imageUrl?: string;
    imageFocus?: ImageFocusCrop;
  }>;
  correctAnswer: string;
  correctAnswerKn?: string;
  acceptedAnswers?: string[];
  explanationEn: string;
  explanationKn: string;
}

export interface TieredUnitTestPaper {
  tier: UnitTestTier;
  titleEn: string;
  titleKn: string;
  badgeLabelEn: string;
  badgeLabelKn: string;
  descriptionEn: string;
  descriptionKn: string;
  durationMinutes: number;
  totalMarks: number;
  passingMarks: number;
  primaryLang: 'en' | 'kn';
  imageQuestionCount: number;
  instructionsEn: string[];
  instructionsKn: string[];
  questions: TieredUnitTestQuestion[];
}

interface ImagePoolItem {
  id: string;
  labelEn: string;
  labelKn: string;
  sentenceEn: string;
  sentenceKn: string;
  explanationEn: string;
  explanationKn: string;
  imageUrl?: string;
  imageFocus?: ImageFocusCrop;
  visualKey?: string;
  countLabelEn?: string;
  countLabelKn?: string;
}

function getCuratedLessonGallery(pkg: LessonLearningPackage): string[] {
  const hay = `${pkg.lessonId || ''} ${pkg.titleEn || ''} ${pkg.titleKn || ''}`.toLowerCase();
  if (hay.includes('two little hands') || hay.includes('two-little-hands') || hay.includes('ಎರಡು ಪುಟ್ಟ ಕೈ')) {
    return [imgTwoLittleHands, imgBodyPartsDiagram, imgSenseOrgans, imgWashingHands, imgAlphabetAf];
  }
  if (hay.includes('greetings') || hay.includes('ಶುಭಾಶಯಗಳು')) {
    return [imgGreetingsMorning, imgGreetingsTimes, imgPoliteNamaste, imgHopJumpRhyme, imgSparrowFamily, imgPlaygroundHopscotch];
  }
  if (hay.includes('picture time') || hay.includes('picture-time') || hay.includes('ಚಿತ್ರದ ಸಮಯ')) {
    return [imgEngPictureNature, imgPictureTime, imgButterfliesMonkeys, imgPtFiveFishPond, imgPtTenFishPond];
  }
  if (hay.includes('cap-seller') || hay.includes('capseller') || hay.includes('cap seller') || hay.includes('ಟೋಪಿ ಮಾರುವವನು')) {
    return [imgEngCapTree, imgEngCapStealing, imgCapSeller, imgCapSellerCopy, imgEngRatHatCat];
  }
  if (hay.includes('a farm') || hay.includes('a-farm') || hay.includes('grandpa') || hay.includes('ಫಾರ್ಮ್')) {
    return [imgEngFarmPond, imgGrandpaFarm];
  }
  if (hay.includes('fun with pictures') || hay.includes('fun-with-pictures') || hay.includes('ಚಿತ್ರಗಳೊಂದಿಗೆ ಮೋಜು')) {
    return [imgFruitMarket, imgFunPictures];
  }
  if (hay.includes('food we eat') || hay.includes('food-we-eat') || hay.includes('ನಾವು ತಿನ್ನುವ ಆಹಾರ')) {
    return [imgEngHealthyFood, imgFoodWeEat];
  }
  if (hay.includes('four seasons') || hay.includes('four-seasons') || hay.includes('ನಾಲ್ಕು ಋತು')) {
    return [imgEngFourSeasonsGarden, imgFourSeasons];
  }
  if (hay.includes('anandi') || hay.includes('rainbow') || hay.includes('ಕಾಮನಬಿಲ್ಲು')) {
    return [imgAnandiRainbow, imgAnandiPainting];
  }
  if (hay.includes('ಹೂದೋಟ') || hay.includes('hudota')) {
    return [imgKanHudotaWatering, imgKanHudotaGarden];
  }
  if (hay.includes('ಅಬ್ಬಾಸ್') || hay.includes('abbas')) {
    return [imgKanAbbasShop];
  }
  if (hay.includes('ಶಂಕರಪ್ಪ') || hay.includes('shankarappa')) {
    return [imgKanShankarappa];
  }
  if (hay.includes('ಮೊಲದ ಮರಿ') || hay.includes('molada')) {
    return [imgKanMoladaMari, imgKanMolaSigadi];
  }
  if (hay.includes('ಕೋತಿ ಮತ್ತು ಅಳಿಲು') || hay.includes('kothi')) {
    return [imgKanKothiTickle, imgKanKothiAlilu];
  }
  if (hay.includes('ವಂದನೆ') || hay.includes('vandane')) {
    return [imgKanVandaneHeroes, imgKanVandaneSchool, imgKanNamasteRespect];
  }
  if (hay.includes('ಸಹಕಾರ') || hay.includes('sahakaara')) return [imgKanSahakaara, imgKanSahakaaraBirds];
  if (hay.includes('ರೇಖಾಭ್ಯಾಸ') || hay.includes('rekhaabhyasa')) return [imgKanRekhabhyasa];
  if (hay.includes('ಊಟದ ಆಟ') || hay.includes('ootada')) return [imgKanOotadaAata];
  if (hay.includes('ಬೇಸಿಗೆ') || hay.includes('besige')) return [imgKanSummerVillage];
  if (hay.includes('ಪದ ಓದು') || hay.includes('ಅಕ್ಷರ ಕಲಿ') || hay.includes('pada-odu')) return [imgKanAksharaObjects];
  if (hay.includes('ಚಂದಿರ') || hay.includes('chandira')) return [imgKanChandira];
  if (hay.includes('ಗುಣಿತಾಕ್ಷರ') || hay.includes('gunita')) return [imgKanGunitaObjects];
  if (hay.includes('ಒತ್ತಕ್ಷರ') || hay.includes('ottak')) return [imgKanOttakObjects];
  if (hay.includes('ವಿವೇಕಾನಂದ') || hay.includes('vivekananda')) return [imgKanVivekananda];
  if (hay.includes('ಸಿಗಡಿ') || hay.includes('sigadi')) return [imgKanSigadiChain, imgKanMolaSigadi];
  if (hay.includes('ಕೈ ತೊಳೆ') || hay.includes('tholeya')) return [imgKanHandwashing];
  return [];
}

/** Collects every distinct focused lesson illustration URL from package scenes, exercises, games, LBA, and curated gallery (skipping dense full-page textbook scans whenever focused illustrations exist). */
function collectAllLessonImages(pkg: LessonLearningPackage): string[] {
  const urls: string[] = [];
  const isFullPageScan = (u: string) => u.includes('/textbook_pages/');
  const push = (u?: string, allowFullPage = false) => {
    const clean = (u || '').trim();
    if (!clean || urls.includes(clean)) return;
    if (!allowFullPage && isFullPageScan(clean)) return;
    urls.push(clean);
  };

  for (const u of getCuratedLessonGallery(pkg)) push(u);
  for (const s of pkg.scenes) {
    push(s.image?.publicUrl);
    for (const im of s.images || []) push(im.publicUrl);
  }
  for (const v of pkg.vocabulary) push(v.imageUrl);
  for (const ex of pkg.textbookExercises) push(ex.imageUrl);
  for (const g of pkg.interactiveGames) {
    push(g.imageUrl);
    for (const qq of g.quizQuestions || []) push(qq.imageUrl);
    for (const wi of g.wordItems || []) push(wi.imageUrl);
  }
  for (const lba of pkg.lbaItems) push(lba.imageUrl);
  for (const q of pkg.unitTest.questions) push(q.imageUrl);

  // Only fall back to full textbook pages if a lesson literally has ZERO focused illustrations.
  if (urls.length === 0) {
    for (const tb of getTextbookPageUrlsFromPackage(pkg)) push(tb, true);
  }
  return urls;
}

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function deterministicShuffle<T>(items: T[], seed: string): T[] {
  const arr = [...items];
  let s = deterministicHash(seed) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function uniqueStrings(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of list) {
    const clean = (item || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

function maskWordInSentence(sentence: string, word: string): string {
  const cleanSent = (sentence || '').trim();
  const cleanWord = (word || '').replace(/\(.*?\)/g, '').trim();
  if (!cleanSent) {
    return cleanWord ? `________ (${cleanWord})` : '________';
  }
  if (!cleanWord || cleanWord.length < 2) return `${cleanSent} (______)`;
  const escaped = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rx = new RegExp(escaped, 'i');
  if (rx.test(cleanSent)) {
    const masked = cleanSent.replace(rx, '________').trim();
    const remainingText = masked.replace(/[_\s.,!?:;"'“”‘’—–\-()]+/g, '');
    if (remainingText.length >= 3) return masked;
    return hasKannadaScript(cleanWord)
      ? `"${cleanWord}" — ಇದರ ಅರ್ಥ ಬರೆಯಿರಿ: ________.`
      : `${cleanWord} — write its meaning: ________.`;
  }
  return `${cleanSent.replace(/[.!?]\s*$/, '')} — ________.`;
}

const hasKannadaScript = (s: string) => /[\u0C80-\u0CFF]/.test(s);
const hasLatinScript = (s: string) => /[A-Za-z]/.test(s);

function matchesSubjectLanguage(text: string, isKn: boolean): boolean {
  const clean = (text || '').trim();
  if (!clean) return false;
  if (!isKn && hasKannadaScript(clean)) return false;
  if (isKn && hasLatinScript(clean) && !hasKannadaScript(clean)) return false;
  return true;
}

/** Collects genuine lesson-specific words/terms for distractors & fallbacks (never cross-lesson). */
function collectLessonWordBank(pkg: LessonLearningPackage, isKn: boolean): string[] {
  const raw: string[] = [];
  for (const v of pkg.vocabulary || []) {
    if (isKn && v.kannadaMeaning) raw.push(v.kannadaMeaning.replace(/\s*\(.*?\)\s*/g, ' ').trim());
    if (v.word) raw.push(v.word.trim());
  }
  for (const s of pkg.scenes || []) {
    for (const t of s.keyTerms || []) raw.push(t.trim());
    for (const q of s.questions || []) {
      for (const o of q.options || []) {
        if (o.length <= 36) raw.push(o.trim());
      }
      if (q.correctAnswer && q.correctAnswer.length <= 36) raw.push(q.correctAnswer.trim());
    }
  }
  for (const ex of pkg.textbookExercises || []) {
    for (const o of ex.options || []) {
      if (o.length <= 36) raw.push(o.trim());
    }
    if (ex.wordBank?.length) raw.push(...ex.wordBank.map((w) => w.trim()));
  }
  for (const lba of pkg.lbaItems || []) {
    for (const o of lba.options || []) {
      if (o.length <= 36) raw.push(o.trim());
    }
  }
  for (const g of pkg.grammarTopics || []) {
    for (const ex of g.sourceExamples || []) {
      if (ex.length <= 32) raw.push(ex.trim());
    }
  }
  return uniqueStrings(
    raw.filter((w) => w.length >= 2 && w.length <= 36 && matchesSubjectLanguage(w, isKn))
  );
}

function extractImagePool(pkg: LessonLearningPackage, isKn: boolean): ImagePoolItem[] {
  const pool: ImagePoolItem[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (item: ImagePoolItem) => {
    const k = `${item.labelEn.toLowerCase()}|${item.labelKn.toLowerCase()}`;
    if (!item.labelEn.trim() && !item.labelKn.trim()) return;
    if (seenKeys.has(k)) return;
    seenKeys.add(k);
    pool.push(item);
  };

  const lessonImages = collectAllLessonImages(pkg);
  let rotateIdx = 0;
  const nextLessonImg = (): string | undefined => {
    if (lessonImages.length === 0) return undefined;
    const chosen = lessonImages[rotateIdx % lessonImages.length];
    rotateIdx += 1;
    return chosen;
  };

  // 1. Rich eye-verified Picture Reading hotspots (real lesson images with exact zoom-crop focus!)
  const prScenes = getPictureReadingScenesForLesson({
    lessonId: pkg.lessonId,
    titleEn: pkg.titleEn,
    titleKn: pkg.titleKn,
    subjectId: pkg.subjectId,
  });

  for (const sc of prScenes) {
    for (const h of sc.hotspots) {
      const vk = resolveVisualKey(h.labelEn, `${h.labelEn} ${h.labelKn}`) || undefined;
      // Compute neighbor-aware zoom so crowded group scenes zoom tightly onto the SINGLE asked person/object!
      let minDx = 100;
      for (const other of sc.hotspots) {
        if (other.id === h.id) continue;
        const dx = Math.abs(other.x - h.x);
        const dy = Math.abs(other.y - h.y);
        if (dy < 30 && dx > 0 && dx < minDx) minDx = dx;
      }
      const isCrowdedGroup = sc.hotspots.length >= 4 && minDx <= 22;
      const zoom = isCrowdedGroup
        ? Math.min(4.2, Math.max(2.9, Math.round((46 / Math.max(10, minDx)) * 10) / 10))
        : 2.15;
      pushUnique({
        id: `pr-${h.id}`,
        labelEn: h.labelEn,
        labelKn: h.labelKn,
        sentenceEn: h.sentenceEn,
        sentenceKn: h.sentenceKn,
        explanationEn: h.explanationEn,
        explanationKn: h.explanationKn,
        imageUrl: sc.imageUrl,
        imageFocus: { x: h.x, y: h.y, zoom, showHighlight: isCrowdedGroup },
        visualKey: vk,
        countLabelEn: h.countLabelEn,
        countLabelKn: h.countLabelKn,
      });
    }
  }

  // 2. Lesson Vocabulary items (with matching-page image if present, or curated lesson image)
  const sceneImgByPage = new Map<number, string>();
  for (const s of pkg.scenes) {
    const url = s.image?.publicUrl || s.images?.[0]?.publicUrl;
    if (url && !url.includes('/textbook_pages/') && s.sourcePage) {
      sceneImgByPage.set(s.sourcePage, url);
    }
  }

  for (const v of pkg.vocabulary) {
    const word = (v.word || '').trim();
    if (!word) continue;
    const cleanKn = (v.kannadaMeaning || word).replace(/\s*\(.*?\)\s*/g, ' ').trim();
    const labelForLang = isKn ? cleanKn : word;
    if (!matchesSubjectLanguage(labelForLang, isKn)) continue;
    const vk = resolveVisualKey(undefined, `${word} ${v.meaning} ${v.kannadaMeaning || ''}`) || undefined;
    const imgUrl =
      (v.imageUrl && !v.imageUrl.includes('/textbook_pages/') ? v.imageUrl : undefined) ||
      sceneImgByPage.get(v.sourcePage) ||
      nextLessonImg();
    const normEq = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
    const rawEx = (v.exampleFromSource || '').trim();
    const rawSimple = (v.simpleExplanation || '').trim();
    const rawMeaning = (v.meaning || '').trim();
    const wordInEx =
      Boolean(rawEx) &&
      new RegExp(`(^|[\\s"'“(])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([\\s.,!?"'”)]|$)`).test(rawEx);

    const sentenceEn =
      (rawEx && matchesSubjectLanguage(rawEx, false) && !normEq(rawEx, word) ? rawEx : '') ||
      (rawSimple && matchesSubjectLanguage(rawSimple, false) && !normEq(rawSimple, word) ? rawSimple : '') ||
      (rawMeaning && matchesSubjectLanguage(rawMeaning, false) && !normEq(rawMeaning, word)
        ? `"${word}" means ${rawMeaning}.`
        : `${word} is a key word from this lesson.`);

    let knLabel = cleanKn;
    let sentenceKn: string;
    if (isKn && cleanKn.length > 14 && rawEx && matchesSubjectLanguage(rawEx, true) && wordInEx) {
      knLabel = word;
      sentenceKn = rawEx;
    } else if (isKn && word && matchesSubjectLanguage(word, true) && !normEq(word, cleanKn) && cleanKn.length <= 16) {
      knLabel = cleanKn;
      sentenceKn = `"${word}" ಪದದ ಅರ್ಥ ${cleanKn}.`;
    } else if (rawSimple && matchesSubjectLanguage(rawSimple, true) && !normEq(rawSimple, cleanKn) && !normEq(rawSimple, word)) {
      sentenceKn = rawSimple;
    } else if (rawEx && matchesSubjectLanguage(rawEx, true) && !normEq(rawEx, cleanKn) && !normEq(rawEx, word)) {
      knLabel = wordInEx ? word : cleanKn;
      sentenceKn = rawEx;
    } else if (word && !normEq(word, cleanKn)) {
      sentenceKn = `"${word}" ಪದದ ಅರ್ಥ ${cleanKn}.`;
    } else {
      sentenceKn = `${cleanKn} ಈ ಪಾಠದ ಮುಖ್ಯ ಪದವಾಗಿದೆ.`;
    }

    pushUnique({
      id: `voc-${v.id}`,
      labelEn: word,
      labelKn: knLabel,
      sentenceEn,
      sentenceKn,
      explanationEn: v.meaning || v.simpleExplanation || word,
      explanationKn: v.kannadaMeaning || v.simpleExplanation || v.meaning || knLabel,
      imageUrl: imgUrl,
      visualKey: vk,
    });
  }

  // 3. Key terms & short-answer items from scenes (essential for Science/EVS/Maths/Class 2+ PDFs!)
  if (pool.length < 10) {
    for (const s of pkg.scenes) {
      const sUrl = s.image?.publicUrl || s.images?.[0]?.publicUrl || nextLessonImg();
      for (const q of s.questions) {
        if (!q.correctAnswer || q.format === 'match_following' || q.format === 'drag_and_drop') continue;
        if (q.correctAnswer.length > 42 || !matchesSubjectLanguage(q.correctAnswer, isKn)) continue;
        const vk = resolveVisualKey(undefined, `${q.correctAnswer} ${q.prompt}`) || undefined;
        pushUnique({
          id: `sq-${q.id}`,
          labelEn: q.correctAnswer,
          labelKn: q.correctAnswer,
          sentenceEn: q.prompt,
          sentenceKn: q.promptKn || q.prompt,
          explanationEn: q.explanation || q.correctAnswer,
          explanationKn: q.explanationKn || q.explanation || q.correctAnswer,
          imageUrl: q.imageUrl || sUrl,
          visualKey: vk,
        });
      }
      for (const term of s.keyTerms || []) {
        const cleanTerm = term.trim();
        if (!cleanTerm || cleanTerm.length > 36 || !matchesSubjectLanguage(cleanTerm, isKn)) continue;
        const sent =
          (s.simpleExplanation || s.originalSourceText || '').split(/[.!?]/)[0]?.trim() ||
          (isKn ? `${cleanTerm} ಈ ಪಾಠದ ಮುಖ್ಯ ಪದವಾಗಿದೆ.` : `${cleanTerm} is a key term in this lesson.`);
        pushUnique({
          id: `kt-${s.id}-${cleanTerm}`,
          labelEn: cleanTerm,
          labelKn: cleanTerm,
          sentenceEn: sent,
          sentenceKn: s.kannadaSupport || sent,
          explanationEn: sent,
          explanationKn: s.kannadaSupport || sent,
          imageUrl: sUrl && !sUrl.includes('/textbook_pages/') ? sUrl : undefined,
          visualKey: resolveVisualKey(undefined, cleanTerm) || undefined,
        });
      }
    }
  }

  return pool;
}

function buildOptionsFromPool(
  correct: string,
  candidates: string[],
  seed: string,
  isKn = false
): string[] {
  const distractors = uniqueStrings(
    candidates.filter(
      (c) =>
        c.trim().toLowerCase() !== correct.trim().toLowerCase() &&
        matchesSubjectLanguage(c, isKn)
    )
  );
  const picked = deterministicShuffle(distractors, seed).slice(0, 3);
  const fallbacks = isKn
    ? ['ಸೂರ್ಯ', 'ಮರ', 'ಹೂವು', 'ಪುಸ್ತಕ', 'ಹಕ್ಕಿ', 'ಚಂದ್ರ']
    : ['Sun', 'Tree', 'Flower', 'Book', 'Bird', 'Star'];
  let fi = 0;
  while (picked.length < 3 && fi < fallbacks.length) {
    const fb = fallbacks[fi++];
    if (
      fb.toLowerCase() !== correct.toLowerCase() &&
      !picked.some((p) => p.toLowerCase() === fb.toLowerCase())
    ) {
      picked.push(fb);
    }
  }
  return deterministicShuffle([correct, ...picked], `${seed}-ord`);
}

/** Pure-language helper to pick a short clean meaning/clue without leaking the other language. */
function cleanPureClue(text: string, label: string, maxLen = 36): string {
  const cleaned = (text || '')
    .replace(/\([^)]*\)/g, '')
    .replace(/[“”"]/g, '')
    .split(/[.!?]/)[0]
    .trim();
  if (!cleaned) return label;
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trim()}…`;
}

function extractMatchPairs(
  pkg: LessonLearningPackage,
  pool: ImagePoolItem[],
  isKn: boolean,
  count: number,
  seed: string,
  includeImages = false
): Array<{ left: string; right: string; visualKey?: string; imageUrl?: string; imageFocus?: ImageFocusCrop }> {
  const fromPkg: MatchPair[] = [];
  for (const g of pkg.interactiveGames || []) {
    if (g.pairs?.length) fromPkg.push(...g.pairs);
  }
  for (const ex of pkg.textbookExercises || []) {
    if (ex.matchPairs?.length) fromPkg.push(...ex.matchPairs);
  }
  for (const lba of pkg.lbaItems || []) {
    if (lba.matchPairs?.length) fromPkg.push(...lba.matchPairs);
  }
  for (const s of pkg.scenes || []) {
    for (const q of s.questions || []) {
      if (q.matchPairs?.length) fromPkg.push(...q.matchPairs);
    }
  }

  const out: Array<{
    left: string;
    right: string;
    visualKey?: string;
    imageUrl?: string;
    imageFocus?: ImageFocusCrop;
  }> = [];
  const seenLeft = new Set<string>();
  const seenRight = new Set<string>();

  const pushPair = (
    left: string,
    right: string,
    meta?: { visualKey?: string; imageUrl?: string; imageFocus?: ImageFocusCrop }
  ) => {
    const l = (left || '').trim();
    const r = (right || '').trim();
    if (!l || !r) return;
    if (l.toLowerCase() === r.toLowerCase()) return;
    // STRICT subject-language rule: no Kannada inside English match pairs & no English-only inside Kannada match pairs
    if (!isKn && (hasKannadaScript(l) || hasKannadaScript(r))) return;
    if (isKn && ((hasLatinScript(l) && !hasKannadaScript(l)) || (hasLatinScript(r) && !hasKannadaScript(r)))) return;
    if (seenLeft.has(l.toLowerCase()) || seenRight.has(r.toLowerCase())) return;
    seenLeft.add(l.toLowerCase());
    seenRight.add(r.toLowerCase());
    out.push({ left: l, right: r, ...meta });
  };

  // 1. Prefer real lesson game/textbook/LBA/question match pairs first when pure-language
  for (const p of deterministicShuffle(fromPkg, `${seed}-pkg`)) {
    if (out.length >= count) break;
    pushPair(p.left, p.right, includeImages ? {
      visualKey: p.visualKey || resolveVisualKey(undefined, `${p.left} ${p.right}`) || undefined,
    } : undefined);
  }

  // 2. Next draw lesson vocabulary pairs (word -> meaning/clue strictly from this lesson!)
  for (const v of deterministicShuffle(pkg.vocabulary || [], `${seed}-voc`)) {
    if (out.length >= count) break;
    const left = isKn ? (v.kannadaMeaning || v.word) : v.word;
    const rawRight = isKn
      ? v.meaning || v.simpleExplanation || v.exampleFromSource || ''
      : v.meaning || v.simpleExplanation || v.exampleFromSource || '';
    const right = cleanPureClue(rawRight, left, 38);
    if (right && right.toLowerCase() !== left.toLowerCase()) {
      pushPair(left, right, includeImages ? {
        visualKey: resolveVisualKey(undefined, `${v.word} ${v.kannadaMeaning || ''}`) || undefined,
      } : undefined);
    }
  }

  // 3. Next draw lesson pool pairs (picture hotspot / scene word -> pure-language clue!)
  const visualItems = deterministicShuffle(
    includeImages ? pool.filter((p) => p.imageFocus || p.visualKey) : pool,
    `${seed}-vp`
  );
  for (const item of visualItems) {
    if (out.length >= count) break;
    const left = isKn ? item.labelKn : item.labelEn;
    let right = isKn
      ? cleanPureClue(item.explanationKn || item.sentenceKn, item.labelKn, 34)
      : cleanPureClue(item.explanationEn || item.sentenceEn, item.labelEn, 36);
    if (!right || right.toLowerCase() === left.toLowerCase()) {
      right = isKn
        ? cleanPureClue(item.sentenceKn, item.labelKn, 34)
        : cleanPureClue(item.sentenceEn, item.labelEn, 36);
    }
    pushPair(left, right, includeImages ? {
      visualKey: item.imageFocus ? undefined : item.visualKey,
      imageUrl: item.imageFocus ? item.imageUrl : undefined,
      imageFocus: item.imageFocus,
    } : undefined);
  }

  // 4. Grammar topic examples paired with their topic name (useful for Maths/Grammar/Language lessons!)
  if (out.length < count) {
    for (const g of pkg.grammarTopics || []) {
      if (out.length >= count) break;
      const ex = g.sourceExamples?.[0];
      const topic = isKn ? g.topicNameKn || g.topicName : g.topicName;
      if (ex && topic) pushPair(cleanPureClue(ex, ex, 28), cleanPureClue(topic, topic, 34));
    }
  }

  // 5. Last-resort fallback ONLY if an empty lesson truly has fewer than `count` pairs
  if (out.length < count) {
    const fallbackPairs = isKn
      ? [
          { left: 'ಸೂರ್ಯ', right: 'ಬೆಳಕು ನೀಡುತ್ತದೆ' },
          { left: 'ಹಸು', right: 'ಹಾಲು ನೀಡುತ್ತದೆ' },
          { left: 'ಮರ', right: 'ನೆರಳು ನೀಡುತ್ತದೆ' },
          { left: 'ಹಕ್ಕಿ', right: 'ಆಕಾಶದಲ್ಲಿ ಹಾರುತ್ತದೆ' },
        ]
      : [
          { left: 'Sun', right: 'Gives us light' },
          { left: 'Cow', right: 'Gives us milk' },
          { left: 'Tree', right: 'Gives us shade' },
          { left: 'Bird', right: 'Flies in the sky' },
        ];
    for (const fb of fallbackPairs) {
      if (out.length >= count) break;
      pushPair(fb.left, fb.right);
    }
  }

  return out;
}

interface OddOneTemplate {
  keywords: string[];
  same: string[];
  odd: string;
  reason: string;
}

const EN_ODD_ONE_BANK: OddOneTemplate[] = [
  { keywords: ['hand', 'eye', 'nose', 'ear', 'body', 'leg', 'mouth'], same: ['Eyes', 'Ears', 'Nose'], odd: 'Apple', reason: 'Apple is a fruit; the others are body parts.' },
  { keywords: ['hand', 'head', 'knee', 'finger', 'toe', 'wash'], same: ['Hands', 'Legs', 'Head'], odd: 'Book', reason: 'Book is a classroom object; the others are body parts.' },
  { keywords: ['greet', 'morning', 'afternoon', 'evening', 'night', 'hello', 'namaste'], same: ['Good morning', 'Good afternoon', 'Good evening'], odd: 'Pencil', reason: 'Pencil is a writing tool; the others are greetings.' },
  { keywords: ['hop', 'jump', 'run', 'play', 'clap', 'skip'], same: ['Hop', 'Jump', 'Run'], odd: 'Chair', reason: 'Chair is furniture; the others are action words.' },
  { keywords: ['sparrow', 'bird', 'parrot', 'crow', 'hen', 'duck', 'picture'], same: ['Sparrow', 'Parrot', 'Crow'], odd: 'Car', reason: 'Car is a vehicle; the others are birds.' },
  { keywords: ['monkey', 'lion', 'elephant', 'deer', 'rabbit', 'snake', 'picture'], same: ['Lion', 'Elephant', 'Deer'], odd: 'Mango', reason: 'Mango is a fruit; the others are wild animals.' },
  { keywords: ['farm', 'cow', 'goat', 'hen', 'duck', 'donkey', 'tractor'], same: ['Cow', 'Goat', 'Hen'], odd: 'Bus', reason: 'Bus is a vehicle; the others are farm animals.' },
  { keywords: ['cap', 'hat', 'shirt', 'sweater', 'basket', 'monkey'], same: ['Cap', 'Hat', 'Shirt'], odd: 'Fish', reason: 'Fish lives in water; the others are things we wear.' },
  { keywords: ['fruit', 'mango', 'apple', 'banana', 'orange', 'market', 'juicy'], same: ['Mango', 'Apple', 'Banana'], odd: 'Table', reason: 'Table is furniture; the others are fruits.' },
  { keywords: ['brinjal', 'spinach', 'carrot', 'onion', 'vegetable'], same: ['Carrot', 'Brinjal', 'Onion'], odd: 'Sparrow', reason: 'Sparrow is a bird; the others are vegetables.' },
  { keywords: ['food', 'rice', 'milk', 'dal', 'ragi', 'chapati', 'eat'], same: ['Rice', 'Ragi', 'Wheat'], odd: 'Soap', reason: 'Soap is for washing; the others are food grains.' },
  { keywords: ['season', 'spring', 'summer', 'monsoon', 'winter', 'rain'], same: ['Spring', 'Summer', 'Winter'], odd: 'Tiger', reason: 'Tiger is an animal; the others are seasons.' },
  { keywords: ['rainbow', 'violet', 'indigo', 'blue', 'green', 'yellow', 'red', 'colour'], same: ['Red', 'Blue', 'Green'], odd: 'Dog', reason: 'Dog is an animal; the others are colours.' },
  { keywords: ['fish', 'pond', 'water', 'swim', 'butterfly', 'number'], same: ['One', 'Two', 'Three'], odd: 'Tree', reason: 'Tree is a plant; the others are numbers.' },
  { keywords: [], same: ['Cat', 'Dog', 'Cow'], odd: 'Book', reason: 'Book is a thing to read; the others are animals.' },
  { keywords: [], same: ['Apple', 'Orange', 'Grapes'], odd: 'Shoe', reason: 'Shoe is footwear; the others are fruits.' },
];

const KN_ODD_ONE_BANK: OddOneTemplate[] = [
  { keywords: ['ವಂದನೆ', 'ತಾಯಿ', 'ಗುರು', 'ವೈದ್ಯ', 'ಸೈನಿಕ', 'ರೈತ'], same: ['ತಾಯಿ', 'ತಂದೆ', 'ಗುರು'], odd: 'ಕಲ್ಲು', reason: 'ಕಲ್ಲು ನಿರ್ಜೀವ ವಸ್ತು; ಉಳಿದವರು ನಮಗೆ ಸಹಾಯ ಮಾಡುವವರು.' },
  { keywords: ['ಸಹಕಾರ', 'ಕೋಳಿ', 'ಗುಬ್ಬಚ್ಚಿ', 'ಪಾರಿವಾಳ', 'ಹಕ್ಕಿ'], same: ['ಕೋಳಿ', 'ಗುಬ್ಬಚ್ಚಿ', 'ಪಾರಿವಾಳ'], odd: 'ಬಸ್ಸು', reason: 'ಬಸ್ಸು ವಾಹನ; ಉಳಿದವು ಪಕ್ಷಿಗಳು.' },
  { keywords: ['ಊಟ', 'ಬಾಳೆಲೆ', 'ಅನ್ನ', 'ಸಾರು', 'ಪಲ್ಯ', 'ದಂಟು'], same: ['ಅನ್ನ', 'ಸಾರು', 'ಪಲ್ಯ'], odd: 'ಪೆನ್ಸಿಲ್', reason: 'ಪೆನ್ಸಿಲ್ ಬರೆಯುವ ವಸ್ತು; ಉಳಿದವು ಊಟದ ಪದಾರ್ಥಗಳು.' },
  { keywords: ['ಹೂದೋಟ', 'ಹೂವು', 'ಗುಲಾಬಿ', 'ಮಲ್ಲಿಗೆ', 'ಕಮಲ', 'ಗಿಡ'], same: ['ಗುಲಾಬಿ', 'ಮಲ್ಲಿಗೆ', 'ಕಮಲ'], odd: 'ಕುರ್ಚಿ', reason: 'ಕುರ್ಚಿ ಪೀಠೋಪಕರಣ; ಉಳಿದವು ಹೂವುಗಳು.' },
  { keywords: ['ರೇಖಾ', 'ಗೆರೆ', 'ವೃತ್ತ', 'ಚೌಕ', 'ಪೆನ್ಸಿಲ್'], same: ['ಪೆನ್ಸಿಲ್', 'ಪುಸ್ತಕ', 'ರಬ್ಬರ್'], odd: 'ಮಾವಿನ ಹಣ್ಣು', reason: 'ಮಾವಿನ ಹಣ್ಣು ತಿನ್ನುವ ಹಣ್ಣು; ಉಳಿದವು ಶಾಲಾ ವಸ್ತುಗಳು.' },
  { keywords: ['ಬೇಸಿಗೆ', 'ಹಳ್ಳಿ', 'ರೈತ', 'ಬೆಳೆ', 'ಹೊಲ'], same: ['ಬೇಸಿಗೆ', 'ಮಳೆಗಾಲ', 'ಚಳಿಗಾಲ'], odd: 'ಬೆಕ್ಕು', reason: 'ಬೆಕ್ಕು ಪ್ರಾಣಿ; ಉಳಿದವು ಋತುಗಳು.' },
  { keywords: ['ಕೋತಿ', 'ಅಳಿಲು', 'ಮೊಲ', 'ಪ್ರಾಣಿ'], same: ['ಕೋತಿ', 'ಅಳಿಲು', 'ಮೊಲ'], odd: 'ತಟ್ಟೆ', reason: 'ತಟ್ಟೆ ಪಾತ್ರೆ; ಉಳಿದವು ಪ್ರಾಣಿಗಳು.' },
  { keywords: ['ಅಕ್ಷರ', 'ರಸ', 'ಸರ', 'ಗರಗಸ', 'ಗುಣಿತಾಕ್ಷರ', 'ಒತ್ತಕ್ಷರ'], same: ['ಕ', 'ಗ', 'ಚ'], odd: '1', reason: '1 ಒಂದು ಸಂಖ್ಯೆ; ಉಳಿದವು ಕನ್ನಡ ಅಕ್ಷರಗಳು.' },
  { keywords: ['ಚಂದಿರ', 'ಮೋಡ', 'ನಕ್ಷತ್ರ', 'ಬಾನು', 'ಸೂರ್ಯ'], same: ['ಚಂದಿರ', 'ಸೂರ್ಯ', 'ನಕ್ಷತ್ರ'], odd: 'ಶೂ', reason: 'ಶೂ ಕಾಲಿಗೆ ಹಾಕುವ ವಸ್ತು; ಉಳಿದವು ಆಕಾಶದಲ್ಲಿ ಕಾಣುವವು.' },
  { keywords: ['ವಿವೇಕಾನಂದ', 'ಶಾಲೆ', 'ಭಾಷಣ', 'ಕಥೆ', 'ಕವಿತೆ'], same: ['ಕಥೆ', 'ಕವಿತೆ', 'ಪಾಠ'], odd: 'ಕಡಲೆ', reason: 'ಕಡಲೆ ಆಹಾರ ಧಾನ್ಯ; ಉಳಿದವು ಶಾಲೆಯ ಓದುವ ವಿಭಾಗಗಳು.' },
  { keywords: ['ಅಬ್ಬಾಸ್', 'ಹಣ್ಣು', 'ಪರಂಗಿ', 'ಮೂಸಂಬಿ', 'ಸೀಬೆ', 'ಮಾವು'], same: ['ಮಾವು', 'ಮೂಸಂಬಿ', 'ಸೀಬೆಹಣ್ಣು'], odd: 'ಕಾಗದ', reason: 'ಕಾಗದ ಬರೆಯುವ ವಸ್ತು; ಉಳಿದವು ಹಣ್ಣುಗಳು.' },
  { keywords: ['ಶಂಕರಪ್ಪ', 'ಮನೆ', 'ನೀರು', 'ಅಣ್ಣ', 'ತಮ್ಮ'], same: ['ಅಣ್ಣ', 'ತಮ್ಮ', 'ಅಕ್ಕ'], odd: 'ಸೈಕಲ್', reason: 'ಸೈಕಲ್ ವಾಹನ; ಉಳಿದವು ಕುಟುಂಬದ ಸಂಬಂಧಗಳು.' },
  { keywords: ['ಕೈ', 'ತೊಳೆ', 'ಸಾಬೂನು', 'ನೀರು', 'ಶುಚಿ'], same: ['ಸಾಬೂನು', 'ನೀರು', 'ಟವೆಲ್'], odd: 'ಚಾಕು', reason: 'ಚಾಕು ತರಕಾರಿ ಕತ್ತರಿಸುವ ಸಾಧನ; ಉಳಿದವು ಶುಚಿತ್ವದ ವಸ್ತುಗಳು.' },
  { keywords: ['ಸಿಗಡಿ', 'ಮೀನು', 'ಬೆಸ್ತ', 'ಕಾಗೆ', 'ಕಡಲು'], same: ['ಮೀನು', 'ಸಿಗಡಿ', 'ಆಮೆ'], odd: 'ಪೆನ್ನು', reason: 'ಪೆನ್ನು ಬರೆಯುವ ವಸ್ತು; ಉಳಿದವು ನೀರಿನ ಜೀವಿಗಳು.' },
  { keywords: [], same: ['ಹಸು', 'ನಾಯಿ', 'ಬೆಕ್ಕು'], odd: 'ಪುಸ್ತಕ', reason: 'ಪುಸ್ತಕ ಓದುವ ವಸ್ತು; ಉಳಿದವು ಪ್ರಾಣಿಗಳು.' },
  { keywords: [], same: ['ಮಾವು', 'ಸೇಬು', 'ಬಾಳೆಹಣ್ಣು'], odd: 'ಕಲ್ಲು', reason: 'ಕಲ್ಲು ತಿನ್ನಲಾಗದು; ಉಳಿದವು ಹಣ್ಣುಗಳು.' },
];

function buildOddOneQuestions(
  pkg: LessonLearningPackage,
  isKn: boolean,
  count: number,
  seed: string,
  offset = 0
): Array<{
  options: string[];
  correctAnswer: string;
  explanationEn: string;
  explanationKn: string;
  visualKey?: string;
}> {
  const hay = `${pkg.lessonId || ''} ${pkg.titleEn || ''} ${pkg.titleKn || ''} ${(pkg.vocabulary || []).map((v) => v.word).join(' ')} ${pkg.scenes.flatMap((s) => s.keyTerms || []).join(' ')}`.toLowerCase();
  const bank = isKn ? KN_ODD_ONE_BANK : EN_ODD_ONE_BANK;
  const scored = bank.map((tpl, idx) => ({
    tpl,
    idx,
    score: tpl.keywords.reduce((s, kw) => s + (hay.includes(kw.toLowerCase()) ? 1 : 0), 0),
  }));
  const matched = scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score);

  const out: Array<{
    options: string[];
    correctAnswer: string;
    explanationEn: string;
    explanationKn: string;
    visualKey?: string;
  }> = [];

  // 1. First use genuinely matched topic templates from this lesson
  for (let i = 0; i < matched.length && out.length < count; i++) {
    const chosen = matched[(i + offset) % matched.length].tpl;
    const options = deterministicShuffle([...chosen.same, chosen.odd], `${seed}-odd-m-${i}`);
    out.push({
      options,
      correctAnswer: chosen.odd,
      explanationEn: chosen.reason,
      explanationKn: chosen.reason,
      visualKey: resolveVisualKey(undefined, `${chosen.odd} ${chosen.same.join(' ')}`) || undefined,
    });
  }

  // 2. For ANY lesson (Maths, EVS, Science, Class 2+, custom PDFs), build Odd One Out from THIS lesson's OWN words!
  if (out.length < count) {
    const lessonTerms = collectLessonWordBank(pkg, isKn).filter((w) => w.split(/\s+/).length <= 2);
    const outOfTopicCandidates = isKn
      ? ['ಬಸ್ಸು', 'ಪೆನ್ಸಿಲ್', 'ಕುರ್ಚಿ', 'ಶೂ', 'ಚಾಕು', 'ಗಡಿಯಾರ', 'ಟೆಲಿವಿಷನ್', 'ಕತ್ತರಿ'].filter(
          (w) => !hay.includes(w.toLowerCase())
        )
      : ['Bicycle', 'Umbrella', 'Pencil', 'Chair', 'Clock', 'Train', 'Spoon', 'Hammer'].filter(
          (w) => !hay.includes(w.toLowerCase())
        );

    const shuffledTerms = deterministicShuffle(lessonTerms, `${seed}-odd-terms`);
    const shuffledOdd = deterministicShuffle(outOfTopicCandidates, `${seed}-odd-out`);
    let cursor = offset * 3;
    while (out.length < count && shuffledTerms.length >= 3 && shuffledOdd.length > 0) {
      const same: string[] = [];
      for (let j = 0; j < 3; j++) {
        same.push(shuffledTerms[(cursor + j) % shuffledTerms.length]);
      }
      if (uniqueStrings(same).length < 3) break;
      const oddWord = shuffledOdd[out.length % shuffledOdd.length];
      cursor += 3;
      const lessonLabel = isKn ? pkg.titleKn || pkg.titleEn : pkg.titleEn;
      out.push({
        options: deterministicShuffle([...same, oddWord], `${seed}-odd-l-${out.length}`),
        correctAnswer: oddWord,
        explanationEn: `"${oddWord}" is not from "${lessonLabel}"; the other three are words from this lesson.`,
        explanationKn: `"${oddWord}" ಈ ಪಾಠಕ್ಕೆ ಸೇರಿದ ಪದವಲ್ಲ; ಉಳಿದ ಮೂರು ಪದಗಳು "${lessonLabel}" ಪಾಠದವು.`,
      });
    }
  }

  // 3. Last resort only if lesson has < 3 words total
  const rest = deterministicShuffle(
    scored.filter((x) => x.score === 0),
    `${seed}-odd-rest`
  );
  let ri = 0;
  while (out.length < count && rest.length > 0) {
    const chosen = rest[(ri++ + offset) % rest.length].tpl;
    const options = deterministicShuffle([...chosen.same, chosen.odd], `${seed}-odd-fb-${ri}`);
    out.push({
      options,
      correctAnswer: chosen.odd,
      explanationEn: chosen.reason,
      explanationKn: chosen.reason,
    });
  }

  return out;
}

interface LessonDirectItem {
  id: string;
  promptEn: string;
  promptKn: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanationEn: string;
  explanationKn: string;
  imageUrl?: string;
  visualKey?: string;
}

/** Extracts real, pure-language lesson questions from textbookExercises, lbaItems, grammarTopics, unitTest, and scenes. */
function extractLessonDirectPools(
  pkg: LessonLearningPackage,
  isKn: boolean
): {
  mcqs: LessonDirectItem[];
  tfs: LessonDirectItem[];
  fills: LessonDirectItem[];
  shorts: LessonDirectItem[];
} {
  const mcqs: LessonDirectItem[] = [];
  const tfs: LessonDirectItem[] = [];
  const fills: LessonDirectItem[] = [];
  const shorts: LessonDirectItem[] = [];
  const seen = new Set<string>();

  const isTrueFalseOpts = (opts?: string[]) =>
    Boolean(
      opts &&
        opts.length === 2 &&
        opts.some((o) => /^(true|false|yes|no|ಸರಿ|ತಪ್ಪು|ಹೌದು|ಇಲ್ಲ)/i.test(o.trim()))
    );

  const isTrueFalseAnswer = (ans?: string) =>
    /^(true|false|yes|no|ಸರಿ|ತಪ್ಪು|ಹೌದು|ಇಲ್ಲ|ಸರಿ\s*\(true\)|ತಪ್ಪು\s*\(false\))$/i.test(
      (ans || '').trim()
    );

  const normalizeTfAnswer = (ans: string): { display: string; accepted: string[] } => {
    const clean = (ans || '').trim().toLowerCase();
    const isTrueVal =
      clean === 'true' || clean === 'yes' || clean === 'ಸರಿ' || clean === 'ಹೌದು' || clean.startsWith('ಸರಿ');
    return isTrueVal
      ? {
          display: isKn ? 'ಸರಿ (True)' : 'True',
          accepted: ['true', 'yes', 'ಸರಿ', 'ಹೌದು', 'ಸರಿ (true)'],
        }
      : {
          display: isKn ? 'ತಪ್ಪು (False)' : 'False',
          accepted: ['false', 'no', 'ತಪ್ಪು', 'ಇಲ್ಲ', 'ತಪ್ಪು (false)'],
        };
  };

  const validImg = (url?: string) =>
    url && !url.includes('/textbook_pages/') ? url : undefined;

  const pushUnique = (target: LessonDirectItem[], item: LessonDirectItem) => {
    const p = (isKn ? item.promptKn : item.promptEn).trim();
    const ans = item.correctAnswer.trim();
    const nonBlankChars = p.replace(/[_\s.,!?:;"'“”‘’—–\-()]+/g, '');
    if (!p || nonBlankChars.length < 3 || !ans) return;
    if (!matchesSubjectLanguage(p, isKn) || !matchesSubjectLanguage(ans, isKn)) return;
    if (item.options?.some((o) => !matchesSubjectLanguage(o, isKn))) return;
    const key = p.toLowerCase().replace(/\s+/g, ' ');
    if (seen.has(key)) return;
    seen.add(key);
    target.push(item);
  };

  // 1. Textbook exercises
  for (const ex of pkg.textbookExercises || []) {
    if (ex.interactionType === 'speaking' || ex.interactionType === 'drawing' || ex.interactionType === 'matching') continue;
    const base: LessonDirectItem = {
      id: `ex-${ex.id}`,
      promptEn: ex.originalQuestion,
      promptKn: ex.originalQuestion,
      options: ex.options?.slice(0, 4),
      correctAnswer: ex.correctAnswer || '',
      acceptedAnswers: ex.acceptedAnswers,
      explanationEn: ex.explanation || ex.correctAnswer || '',
      explanationKn: ex.explanationKn || ex.explanation || ex.correctAnswer || '',
      imageUrl: validImg(ex.imageUrl),
      visualKey: ex.visualKey || undefined,
    };
    if (isTrueFalseOpts(ex.options) || isTrueFalseAnswer(ex.correctAnswer)) {
      const tfNorm = normalizeTfAnswer(ex.correctAnswer || '');
      pushUnique(tfs, {
        ...base,
        options: isKn ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)'] : ['True', 'False'],
        correctAnswer: tfNorm.display,
        acceptedAnswers: tfNorm.accepted,
      });
    } else if (ex.interactionType === 'fill_in_blanks') {
      pushUnique(fills, base);
    } else if (ex.options && ex.options.length >= 3) {
      pushUnique(mcqs, base);
    } else if (ex.correctAnswer) {
      pushUnique(shorts, base);
    }
  }

  // 2. LBA Items (PDF-extracted lesson-specific assessment questions!)
  for (const lba of pkg.lbaItems || []) {
    if (lba.interactionType === 'speaking' || lba.interactionType === 'drawing' || lba.interactionType === 'matching') continue;
    const base: LessonDirectItem = {
      id: `lba-${lba.id}`,
      promptEn: lba.originalQuestionText,
      promptKn: lba.originalQuestionText,
      options: lba.options?.slice(0, 4),
      correctAnswer: lba.verifiedAnswer || '',
      acceptedAnswers: lba.acceptedAnswers,
      explanationEn: lba.explanation || lba.verifiedAnswer || '',
      explanationKn: lba.explanationKn || lba.explanation || lba.verifiedAnswer || '',
      imageUrl: validImg(lba.imageUrl),
      visualKey: lba.visualKey || undefined,
    };
    if (lba.interactionType === 'true_false' || isTrueFalseOpts(lba.options) || isTrueFalseAnswer(lba.verifiedAnswer)) {
      const tfNorm = normalizeTfAnswer(lba.verifiedAnswer || '');
      pushUnique(tfs, {
        ...base,
        options: isKn ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)'] : ['True', 'False'],
        correctAnswer: tfNorm.display,
        acceptedAnswers: tfNorm.accepted,
      });
    } else if (lba.interactionType === 'fill_in_blanks') {
      pushUnique(fills, base);
    } else if (lba.options && lba.options.length >= 3) {
      pushUnique(mcqs, base);
    } else if (lba.verifiedAnswer) {
      pushUnique(shorts, base);
    }
  }

  // 3. Unit Test questions from package (strictly route true_false -> tfs, NEVER into shorts!)
  for (const q of pkg.unitTest?.questions || []) {
    const base: LessonDirectItem = {
      id: `ut-${q.id}`,
      promptEn: q.prompt,
      promptKn: q.promptKn || q.prompt,
      options: q.options?.slice(0, 4),
      correctAnswer: q.correctAnswer || '',
      acceptedAnswers: q.acceptedAnswers,
      explanationEn: q.rubricHint || `Correct answer: ${q.correctAnswer}`,
      explanationKn: q.rubricHint || `ಸರಿಯಾದ ಉತ್ತರ: ${q.correctAnswer}`,
      imageUrl: validImg(q.imageUrl),
    };
    if (q.questionType === 'true_false' || isTrueFalseOpts(q.options) || isTrueFalseAnswer(q.correctAnswer)) {
      const tfNorm = normalizeTfAnswer(q.correctAnswer || '');
      pushUnique(tfs, {
        ...base,
        options: isKn ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)'] : ['True', 'False'],
        correctAnswer: tfNorm.display,
        acceptedAnswers: tfNorm.accepted,
      });
    } else if (q.questionType === 'multiple_choice' && q.options && q.options.length >= 3) {
      pushUnique(mcqs, base);
    } else if (q.questionType === 'fill_in_blanks') {
      pushUnique(fills, base);
    } else if (q.correctAnswer) {
      pushUnique(shorts, base);
    }
  }

  // 4. Grammar practice questions
  for (const g of pkg.grammarTopics || []) {
    for (const gq of g.practiceQuestions || []) {
      const base: LessonDirectItem = {
        id: `gm-${g.id}-${gq.id}`,
        promptEn: gq.prompt,
        promptKn: gq.prompt,
        options: gq.options?.slice(0, 4),
        correctAnswer: gq.correctAnswer || '',
        explanationEn: gq.explanation || gq.correctAnswer || '',
        explanationKn: gq.explanation || gq.correctAnswer || '',
      };
      if (isTrueFalseOpts(gq.options) || isTrueFalseAnswer(gq.correctAnswer)) {
        const tfNorm = normalizeTfAnswer(gq.correctAnswer || '');
        pushUnique(tfs, {
          ...base,
          options: isKn ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)'] : ['True', 'False'],
          correctAnswer: tfNorm.display,
          acceptedAnswers: tfNorm.accepted,
        });
      } else if (gq.options && gq.options.length >= 3) {
        pushUnique(mcqs, base);
      } else if (gq.correctAnswer) {
        pushUnique(shorts, base);
      }
    }
  }

  // 5. Scene questions
  for (const s of pkg.scenes || []) {
    const sUrl = validImg(s.image?.publicUrl || s.images?.[0]?.publicUrl);
    for (const q of s.questions || []) {
      if (q.format === 'match_following' || q.format === 'drag_and_drop') continue;
      const base: LessonDirectItem = {
        id: `sc-${s.id}-${q.id}`,
        promptEn: q.prompt,
        promptKn: q.promptKn || q.prompt,
        options: q.options?.slice(0, 4),
        correctAnswer: q.correctAnswer || '',
        acceptedAnswers: q.acceptedAnswers,
        explanationEn: q.explanation || q.correctAnswer || '',
        explanationKn: q.explanationKn || q.explanation || q.correctAnswer || '',
        imageUrl: validImg(q.imageUrl) || sUrl,
      };
      if (q.format === 'true_false' || isTrueFalseOpts(q.options) || isTrueFalseAnswer(q.correctAnswer)) {
        const tfNorm = normalizeTfAnswer(q.correctAnswer || '');
        pushUnique(tfs, {
          ...base,
          options: isKn ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)'] : ['True', 'False'],
          correctAnswer: tfNorm.display,
          acceptedAnswers: tfNorm.accepted,
        });
      } else if (q.format === 'fill_in_blanks') {
        pushUnique(fills, base);
      } else if (
        (q.format === 'multiple_choice' || q.format === 'picture_identification') &&
        q.options &&
        q.options.length >= 3
      ) {
        pushUnique(mcqs, base);
      } else if (q.correctAnswer) {
        pushUnique(shorts, base);
      }
    }
  }

  return { mcqs, tfs, fills, shorts };
}

/**
 * Generates 3 distinct, exact-20-mark professional Unit Test Papers (Easy, Medium, Difficult)
 * for Class 1–3 using Q.NO I–VI (no Section A/B/C), continuous sub-question numbering
 * (1, 2, 3... continuing across every Q.NO group including Match the Following rows),
 * exact 1 mark per pair in Match the Following, True/False, Odd One Out, Fill in the Blanks,
 * 1-mark MCQs, and 2-mark questions — strictly matching the subject language.
 */
export function buildTieredUnitTestPapers(
  pkg: LessonLearningPackage,
  _isKannada = false
): Record<UnitTestTier, TieredUnitTestPaper> {
  // STRICT: Question language ALWAYS matches the subject (English test = pure English only!)
  const isKn = isKannadaPackage(pkg);
  const lang: 'en' | 'kn' = isKn ? 'kn' : 'en';
  const pool = extractImagePool(pkg, isKn);
  const directPools = extractLessonDirectPools(pkg, isKn);
  const lessonWordBank = collectLessonWordBank(pkg, isKn);
  const allLessonImgs = collectAllLessonImages(pkg);
  const lessonSceneImg = allLessonImgs[0];

  const allLabelsEn = uniqueStrings([...pool.map((p) => p.labelEn), ...(isKn ? [] : lessonWordBank)]);
  const allLabelsKn = uniqueStrings([...pool.map((p) => p.labelKn), ...(isKn ? lessonWordBank : [])]);

  const makeDirectToQuestion = (
    d: LessonDirectItem,
    id: string,
    qNum: number,
    sectionCode: string,
    titles: { sectionTitleEn: string; sectionTitleKn: string },
    marksFormula: string,
    kind: TieredQuestionKind,
    marks: number,
    includeImage: boolean,
    wordBank?: string[]
  ): TieredUnitTestQuestion => ({
    id,
    questionNumber: qNum,
    sectionCode,
    ...titles,
    marksFormula,
    kind,
    marks,
    promptEn: d.promptEn,
    promptKn: d.promptKn,
    imageUrl: includeImage ? d.imageUrl : undefined,
    visualKey: includeImage ? d.visualKey : undefined,
    options:
      kind === 'mcq' || kind === 'picture_mcq'
        ? d.options?.length
          ? d.options
          : buildOptionsFromPool(d.correctAnswer, isKn ? allLabelsKn : allLabelsEn, `${pkg.lessonId}-${id}`, isKn)
        : kind === 'true_false'
          ? isKn
            ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)']
            : ['True', 'False']
          : undefined,
    wordBank,
    correctAnswer: d.correctAnswer,
    correctAnswerKn: isKn ? d.correctAnswer : undefined,
    acceptedAnswers: uniqueStrings([d.correctAnswer, ...(d.acceptedAnswers || [])]),
    explanationEn: d.explanationEn || d.correctAnswer,
    explanationKn: d.explanationKn || d.correctAnswer,
  });

  const qTitle = (en: string, kn: string) => ({
    sectionTitleEn: en,
    sectionTitleKn: kn,
  });

  // Helper to make MCQ questions — attaches a picture ONLY when visually needed (`includeImage = true`)
  const makePicMcq = (
    item: ImagePoolItem,
    id: string,
    qNum: number,
    sectionCode: string,
    sectionTitleEn: string,
    sectionTitleKn: string,
    marksFormula: string,
    marks: number,
    style: 'identify' | 'sentence' | 'clue',
    includeImage = style === 'identify'
  ): TieredUnitTestQuestion => {
    const targetLabel = isKn ? item.labelKn : item.labelEn;
    const distractorPool = isKn ? allLabelsKn : allLabelsEn;
    const options = buildOptionsFromPool(targetLabel, distractorPool, `${pkg.lessonId}-${id}`, isKn);

    let promptEn = includeImage
      ? 'Look at the picture clue carefully. Choose the correct answer:'
      : 'Choose the correct lesson word:';
    let promptKn = includeImage
      ? 'ಚಿತ್ರವನ್ನು ಗಮನಿಸಿ ನೋಡಿ. ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ:'
      : 'ಪಾಠಕ್ಕೆ ಸರಿಯಾದ ಪದವನ್ನು ಆರಿಸಿ:';
    if (style === 'sentence') {
      promptEn = includeImage
        ? `Look at the picture and complete the line: "${maskWordInSentence(item.sentenceEn, item.labelEn)}"`
        : `Complete the sentence from the lesson: "${maskWordInSentence(item.sentenceEn, item.labelEn)}"`;
      promptKn = includeImage
        ? `ಚಿತ್ರ ನೋಡಿ ವಾಕ್ಯ ಪೂರ್ಣಗೊಳಿಸಿ: "${maskWordInSentence(item.sentenceKn, item.labelKn)}"`
        : `ಪಾಠದ ವಾಕ್ಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ: "${maskWordInSentence(item.sentenceKn, item.labelKn)}"`;
    } else if (style === 'clue') {
      promptEn = `Riddle: ${item.explanationEn.replace(new RegExp(item.labelEn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), 'it')}`;
      promptKn = `ಒಗಟು: ${item.explanationKn.replace(new RegExp(item.labelKn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), 'ಇದು')}`;
    }

    return {
      id,
      questionNumber: qNum,
      sectionCode,
      sectionTitleEn,
      sectionTitleKn,
      marksFormula,
      kind: includeImage ? 'picture_mcq' : 'mcq',
      marks,
      promptEn,
      promptKn,
      imageUrl: includeImage
        ? item.imageUrl || allLessonImgs[qNum % Math.max(1, allLessonImgs.length)] || lessonSceneImg
        : undefined,
      imageFocus: includeImage ? item.imageFocus : undefined,
      visualKey: includeImage
        ? item.visualKey || resolveVisualKey(undefined, `${item.labelEn} ${item.labelKn}`) || undefined
        : undefined,
      imageCaptionEn: includeImage
        ? style === 'identify'
          ? 'Look closely at the picture'
          : item.countLabelEn
        : undefined,
      imageCaptionKn: includeImage
        ? style === 'identify'
          ? 'ಚಿತ್ರವನ್ನು ಗಮನಿಸಿ'
          : item.countLabelKn
        : undefined,
      options,
      correctAnswer: targetLabel,
      correctAnswerKn: item.labelKn,
      acceptedAnswers: uniqueStrings([item.labelEn, item.labelKn, targetLabel]),
      explanationEn: item.sentenceEn,
      explanationKn: item.sentenceKn,
    };
  };

  // Helper to construct True/False questions (1 mark each) — pictures ONLY for visual `label` checks
  const makeTrueFalse = (
    item: ImagePoolItem | undefined,
    wrongItem: ImagePoolItem | undefined,
    isTrue: boolean,
    id: string,
    qNum: number,
    sectionCode: string,
    titles: { sectionTitleEn: string; sectionTitleKn: string },
    marksFormula: string,
    claimMode: 'label' | 'sentence',
    includeImage = claimMode === 'label'
  ): TieredUnitTestQuestion => {
    const lessonAltEn =
      wrongItem?.labelEn ||
      allLabelsEn.find((w) => w.toLowerCase() !== (item?.labelEn || '').toLowerCase()) ||
      pkg.titleEn;
    const lessonAltKn =
      wrongItem?.labelKn ||
      allLabelsKn.find((w) => w !== (item?.labelKn || '')) ||
      pkg.titleKn ||
      pkg.titleEn;
    const shownEn = item ? (isTrue ? item.labelEn : lessonAltEn) : pkg.titleEn;
    const shownKn = item ? (isTrue ? item.labelKn : lessonAltKn) : pkg.titleKn || pkg.titleEn;
    const promptEn =
      claimMode === 'sentence' && item
        ? isTrue
          ? item.sentenceEn
          : item.sentenceEn.replace(
              new RegExp(item.labelEn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
              lessonAltEn
            )
        : `Look at this picture. Is this "${shownEn}"?`;
    const promptKn =
      claimMode === 'sentence' && item
        ? isTrue
          ? item.sentenceKn
          : item.sentenceKn.replace(
              new RegExp(item.labelKn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
              lessonAltKn
            )
        : `ಈ ಚಿತ್ರವನ್ನು ನೋಡಿ. ಇದು "${shownKn}" ಹೌದೇ?`;

    return {
      id,
      questionNumber: qNum,
      sectionCode,
      ...titles,
      marksFormula,
      kind: 'true_false',
      marks: 1,
      promptEn,
      promptKn,
      imageUrl: includeImage
        ? item?.imageUrl || allLessonImgs[qNum % Math.max(1, allLessonImgs.length)] || lessonSceneImg
        : undefined,
      imageFocus: includeImage ? item?.imageFocus : undefined,
      visualKey: includeImage
        ? item?.visualKey || (item ? resolveVisualKey(undefined, `${item.labelEn} ${item.labelKn}`) || undefined : undefined)
        : undefined,
      options: isKn ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)'] : ['True', 'False'],
      correctAnswer: isKn ? (isTrue ? 'ಸರಿ (True)' : 'ತಪ್ಪು (False)') : isTrue ? 'True' : 'False',
      acceptedAnswers: isTrue
        ? ['true', 'yes', 'ಸರಿ', 'ಹೌದು', 'ಸರಿ (true)']
        : ['false', 'no', 'ತಪ್ಪು', 'ಇಲ್ಲ', 'ತಪ್ಪು (false)'],
      explanationEn: item
        ? isTrue
          ? `True! ${item.sentenceEn}`
          : `False! ${claimMode === 'label' ? `The picture shows ${item.labelEn}. ` : ''}${item.sentenceEn}`
        : isTrue
          ? 'True!'
          : 'False!',
      explanationKn: item
        ? isTrue
          ? `ಸರಿ! ${item.sentenceKn}`
          : `ತಪ್ಪು! ${claimMode === 'label' ? `ಚಿತ್ರದಲ್ಲಿರುವುದು ${item.labelKn}. ` : ''}${item.sentenceKn}`
        : isTrue
          ? 'ಸರಿ!'
          : 'ತಪ್ಪು!',
    };
  };

  // ===========================================================================
  // 1. EASY PAPER (ಸರಳ) — EXACT 20 MARKS (Q.NO I – VI, Continuous Sub-Numbers 1..18)
  // ===========================================================================
  const easyQuestions: TieredUnitTestQuestion[] = [];
  const easyPool = deterministicShuffle(pool, `${pkg.lessonId}-easy`);
  const easyDirectMcqs = deterministicShuffle(directPools.mcqs, `${pkg.lessonId}-easy-dmcq`);
  const easyDirectTfs = deterministicShuffle(directPools.tfs, `${pkg.lessonId}-easy-dtf`);
  const easyDirectFills = deterministicShuffle(directPools.fills, `${pkg.lessonId}-easy-dfill`);
  let qNo = 1;

  // Q.NO I: 4 × 1 = 4 (Use real visual lesson MCQs + picture hotspots where available)
  const easyT1 = qTitle('Choose the correct answer (MCQ)', 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ');
  const easyFocusedPool = easyPool.filter((p) => Boolean(p.imageFocus));
  for (let i = 0; i < 4; i++) {
    const visualItem = easyFocusedPool[i];
    const directItem = i >= 2 ? easyDirectMcqs[i - 2] : undefined;
    if (visualItem && i < 2) {
      easyQuestions.push(
        makePicMcq(visualItem, `easy-q${qNo}`, qNo, 'I', easyT1.sectionTitleEn, easyT1.sectionTitleKn, '4 × 1 = 4', 1, 'identify', true)
      );
    } else if (directItem) {
      easyQuestions.push(
        makeDirectToQuestion(
          directItem,
          `easy-q${qNo}`,
          qNo,
          'I',
          easyT1,
          '4 × 1 = 4',
          directItem.imageUrl ? 'picture_mcq' : 'mcq',
          1,
          Boolean(directItem.imageUrl)
        )
      );
    } else {
      const item = easyPool[i % Math.max(1, easyPool.length)];
      if (item) {
        easyQuestions.push(
          makePicMcq(item, `easy-q${qNo}`, qNo, 'I', easyT1.sectionTitleEn, easyT1.sectionTitleKn, '4 × 1 = 4', 1, 'identify', Boolean(item.imageUrl || item.imageFocus))
        );
      } else {
        easyQuestions.push({
          id: `easy-q${qNo}`,
          questionNumber: qNo,
          sectionCode: 'I',
          ...easyT1,
          marksFormula: '4 × 1 = 4',
          kind: 'mcq',
          marks: 1,
          promptEn: 'Which lesson are we studying today?',
          promptKn: 'ನಾವು ಇಂದು ಯಾವ ಪಾಠವನ್ನು ಓದುತ್ತಿದ್ದೇವೆ?',
          imageUrl: allLessonImgs[qNo % Math.max(1, allLessonImgs.length)] || lessonSceneImg,
          options: buildOptionsFromPool(
            isKn ? pkg.titleKn || pkg.titleEn : pkg.titleEn,
            isKn ? allLabelsKn : allLabelsEn,
            `easy-fb-${qNo}`,
            isKn
          ),
          correctAnswer: isKn ? pkg.titleKn || pkg.titleEn : pkg.titleEn,
          explanationEn: pkg.titleEn,
          explanationKn: pkg.titleKn || pkg.titleEn,
        });
      }
    }
    qNo += 1;
  }

  // Q.NO II: 4 × 1 = 4 (Up to 2 real lesson T/F + 2 visual/text T/F)
  const easyT2 = qTitle('Write True or False', 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಆರಿಸಿ');
  for (let i = 0; i < 4; i++) {
    const directTf = i >= 2 ? easyDirectTfs[i - 2] : undefined;
    if (directTf) {
      easyQuestions.push(
        makeDirectToQuestion(directTf, `easy-q${qNo}`, qNo, 'II', easyT2, '4 × 1 = 4', 'true_false', 1, false)
      );
    } else {
      const item = easyPool[(i + 2) % Math.max(1, easyPool.length)];
      const wrongItem = easyPool[(i + 5) % Math.max(1, easyPool.length)];
      const isPicTf = i < 2 && Boolean(item?.imageUrl || item?.imageFocus);
      easyQuestions.push(
        makeTrueFalse(
          item,
          wrongItem,
          i % 2 === 0,
          `easy-q${qNo}`,
          qNo,
          'II',
          easyT2,
          '4 × 1 = 4',
          isPicTf ? 'label' : 'sentence',
          isPicTf
        )
      );
    }
    qNo += 1;
  }

  // Q.NO III: 2 × 1 = 2 (Clean text-only Odd One Out — grounded in lesson words!)
  const easyT3 = qTitle('Find the odd one out', 'ಗುಂಪಿಗೆ ಸೇರದ ಪದವನ್ನು ಆರಿಸಿ');
  const easyOdds = buildOddOneQuestions(pkg, isKn, 2, `${pkg.lessonId}-easy`, 0);
  for (const odd of easyOdds) {
    easyQuestions.push({
      id: `easy-q${qNo}`,
      questionNumber: qNo,
      sectionCode: 'III',
      ...easyT3,
      marksFormula: '2 × 1 = 2',
      kind: 'odd_one',
      marks: 1,
      promptEn: 'Choose the odd one out from the group:',
      promptKn: 'ಈ ಗುಂಪಿಗೆ ಸೇರದ ಬೇರೆ ಪದವನ್ನು ಆರಿಸಿ:',
      options: odd.options,
      correctAnswer: odd.correctAnswer,
      acceptedAnswers: [odd.correctAnswer],
      explanationEn: odd.explanationEn,
      explanationKn: odd.explanationKn,
    });
    qNo += 1;
  }

  // Q.NO IV: 4 × 1 = 4 (Exact 1 mark per pair; continuous sub-numbers 11, 12, 13, 14!)
  const easyT4 = qTitle('Match the following', 'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ');
  const easyPairsRaw = extractMatchPairs(pkg, easyPool, isKn, 4, `${pkg.lessonId}-easy-m`, true);
  const easyPairs = easyPairsRaw.map((p, idx) => ({ ...p, subNumber: qNo + idx }));
  easyQuestions.push({
    id: `easy-q${qNo}`,
    questionNumber: qNo,
    sectionCode: 'IV',
    ...easyT4,
    marksFormula: `${easyPairs.length} × 1 = ${easyPairs.length}`,
    kind: 'matching',
    marks: easyPairs.length,
    promptEn: 'Match each item in Column A with its correct partner in Column B (1 mark each):',
    promptKn: 'ಅ ಪಟ್ಟಿಯ ಪದವನ್ನು ಬ ಪಟ್ಟಿಯ ಸರಿಯಾದ ಉತ್ತರಕ್ಕೆ ಹೊಂದಿಸಿ (ಪ್ರತಿಯೊಂದಕ್ಕೆ 1 ಅಂಕ):',
    matchPairs: easyPairs,
    correctAnswer: easyPairs.map((p) => `${p.left} → ${p.right}`).join(' | '),
    explanationEn: 'Each correct pair carries 1 full mark.',
    explanationKn: 'ಪ್ರತಿ ಸರಿ ಜೋಡಿಗೆ 1 ಅಂಕ ನೀಡಲಾಗುತ್ತದೆ.',
  });
  qNo += easyPairs.length;

  // Q.NO V: 2 × 1 = 2 (Real lesson fill-in-blanks first, then pool blanks with Word Bank)
  const easyT5 = qTitle('Fill in the blanks (use Word Bank)', 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ (ಪದಪಟ್ಟಿ ಬಳಸಿ)');
  const easyFillTargets: Array<{ kind: 'direct'; d: LessonDirectItem } | { kind: 'pool'; p: ImagePoolItem }> = [];
  for (const d of easyDirectFills.slice(0, 2)) {
    if (d.correctAnswer.length <= 28) easyFillTargets.push({ kind: 'direct', d });
  }
  const easyBlankPool = deterministicShuffle(easyPool, `${pkg.lessonId}-easy-fill`);
  for (const p of easyBlankPool) {
    if (easyFillTargets.length >= 2) break;
    easyFillTargets.push({ kind: 'pool', p });
  }
  const easyWordBank = deterministicShuffle(
    uniqueStrings([
      ...easyFillTargets.map((t) => (t.kind === 'direct' ? t.d.correctAnswer : isKn ? t.p.labelKn : t.p.labelEn)),
      ...easyBlankPool.slice(0, 2).map((x) => (isKn ? x.labelKn : x.labelEn)),
    ]),
    `${pkg.lessonId}-easy-wb`
  );
  for (const entry of easyFillTargets) {
    if (entry.kind === 'direct') {
      easyQuestions.push(
        makeDirectToQuestion(entry.d, `easy-q${qNo}`, qNo, 'V', easyT5, '2 × 1 = 2', 'fill_blank', 1, false, easyWordBank)
      );
    } else {
      const item = entry.p;
      const target = isKn ? item.labelKn : item.labelEn;
      easyQuestions.push({
        id: `easy-q${qNo}`,
        questionNumber: qNo,
        sectionCode: 'V',
        ...easyT5,
        marksFormula: '2 × 1 = 2',
        kind: 'fill_blank',
        marks: 1,
        promptEn: maskWordInSentence(item.sentenceEn, item.labelEn),
        promptKn: maskWordInSentence(item.sentenceKn, item.labelKn),
        imageUrl: item.imageFocus ? item.imageUrl : undefined,
        imageFocus: item.imageFocus,
        wordBank: easyWordBank,
        correctAnswer: target,
        correctAnswerKn: item.labelKn,
        acceptedAnswers: uniqueStrings([item.labelEn, item.labelKn, target]),
        explanationEn: item.sentenceEn,
        explanationKn: item.sentenceKn,
      });
    }
    qNo += 1;
  }

  // Q.NO VI: 2 × 2 = 4 (Approachable 2-mark Picture Reading MCQs for Class 1–2!)
  const easyT6 = qTitle('Look at the picture & answer (2 marks each)', 'ಚಿತ್ರ ನೋಡಿ ಉತ್ತರಿಸಿ (ಪ್ರತಿಯೊಂದಕ್ಕೆ 2 ಅಂಕ)');
  for (let i = 0; i < 2; i++) {
    const item = easyPool[(i + 4) % Math.max(1, easyPool.length)];
    if (item) {
      easyQuestions.push(
        makePicMcq(item, `easy-q${qNo}`, qNo, 'VI', easyT6.sectionTitleEn, easyT6.sectionTitleKn, '2 × 2 = 4', 2, 'sentence', Boolean(item.imageUrl || item.imageFocus))
      );
    }
    qNo += 1;
  }

  // Guarantee exact 20 marks for Easy
  const easyTotal = easyQuestions.reduce((s, q) => s + q.marks, 0);
  if (easyTotal !== 20 && easyQuestions.length > 0) {
    easyQuestions[easyQuestions.length - 1].marks += 20 - easyTotal;
  }

  // ===========================================================================
  // 2. MEDIUM PAPER (ಮಧ್ಯಮ) — EXACT 20 MARKS (Q.NO I – VI, Continuous 1..17)
  // ===========================================================================
  const medQuestions: TieredUnitTestQuestion[] = [];
  const medPool = deterministicShuffle(pool, `${pkg.lessonId}-medium`);
  const medDirectMcqs = deterministicShuffle(directPools.mcqs, `${pkg.lessonId}-med-dmcq`);
  const medDirectTfs = deterministicShuffle(directPools.tfs, `${pkg.lessonId}-med-dtf`);
  const medDirectFills = deterministicShuffle(directPools.fills, `${pkg.lessonId}-med-dfill`);
  const medDirectShorts = deterministicShuffle(directPools.shorts, `${pkg.lessonId}-med-dshort`);
  qNo = 1;

  // Q.NO I: 4 × 1 = 4 (Real lesson MCQs first + up to 2 visual picture MCQs)
  const medT1 = qTitle('Choose the correct answer (MCQ)', 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ');
  for (let i = 0; i < 4; i++) {
    const directItem = medDirectMcqs[i];
    const poolItem = medPool[i % Math.max(1, medPool.length)];
    const isPicSlot = i < 2;
    if (directItem && !isPicSlot) {
      medQuestions.push(
        makeDirectToQuestion(directItem, `med-q${qNo}`, qNo, 'I', medT1, '4 × 1 = 4', 'mcq', 1, false)
      );
    } else if (poolItem) {
      medQuestions.push(
        makePicMcq(
          poolItem,
          `med-q${qNo}`,
          qNo,
          'I',
          medT1.sectionTitleEn,
          medT1.sectionTitleKn,
          '4 × 1 = 4',
          1,
          isPicSlot ? 'identify' : 'sentence',
          isPicSlot && Boolean(poolItem.imageUrl || poolItem.imageFocus)
        )
      );
    } else if (directItem) {
      medQuestions.push(
        makeDirectToQuestion(directItem, `med-q${qNo}`, qNo, 'I', medT1, '4 × 1 = 4', 'mcq', 1, false)
      );
    }
    qNo += 1;
  }

  // Q.NO II: 3 × 1 = 3 (Real lesson True/False statements first, then pool statements)
  const medT2 = qTitle('Write True or False', 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ');
  for (let i = 0; i < 3; i++) {
    const directTf = medDirectTfs[i];
    if (directTf) {
      medQuestions.push(
        makeDirectToQuestion(directTf, `med-q${qNo}`, qNo, 'II', medT2, '3 × 1 = 3', 'true_false', 1, false)
      );
    } else {
      const item = medPool[(i + 3) % Math.max(1, medPool.length)];
      const wrongItem = medPool[(i + 6) % Math.max(1, medPool.length)];
      medQuestions.push(
        makeTrueFalse(item, wrongItem, i % 2 === 1, `med-q${qNo}`, qNo, 'II', medT2, '3 × 1 = 3', 'sentence', false)
      );
    }
    qNo += 1;
  }

  // Q.NO III: 2 × 1 = 2 (Clean text-only Odd One Out)
  const medT3 = qTitle('Find the odd one out', 'ಗುಂಪಿಗೆ ಸೇರದ ಪದವನ್ನು ಆರಿಸಿ');
  const medOdds = buildOddOneQuestions(pkg, isKn, 2, `${pkg.lessonId}-med`, 1);
  for (const odd of medOdds) {
    medQuestions.push({
      id: `med-q${qNo}`,
      questionNumber: qNo,
      sectionCode: 'III',
      ...medT3,
      marksFormula: '2 × 1 = 2',
      kind: 'odd_one',
      marks: 1,
      promptEn: 'Pick the word that does NOT belong to the group:',
      promptKn: 'ಗುಂಪಿಗೆ ಸೇರದ ಪದವನ್ನು ಗುರುತಿಸಿ:',
      options: odd.options,
      correctAnswer: odd.correctAnswer,
      acceptedAnswers: [odd.correctAnswer],
      explanationEn: odd.explanationEn,
      explanationKn: odd.explanationKn,
    });
    qNo += 1;
  }

  // Q.NO IV: 3 × 1 = 3 (Clean text Match the Following; 1 mark each; continuous 10, 11, 12!)
  const medT4 = qTitle('Match the following', 'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ');
  const medPairsRaw = extractMatchPairs(pkg, medPool, isKn, 3, `${pkg.lessonId}-med-m`, false);
  const medPairs = medPairsRaw.map((p, idx) => ({ ...p, subNumber: qNo + idx }));
  medQuestions.push({
    id: `med-q${qNo}`,
    questionNumber: qNo,
    sectionCode: 'IV',
    ...medT4,
    marksFormula: `${medPairs.length} × 1 = ${medPairs.length}`,
    kind: 'matching',
    marks: medPairs.length,
    promptEn: 'Match each item in Column A with its correct answer in Column B (1 mark each):',
    promptKn: 'ಅ ಪಟ್ಟಿಯನ್ನು ಬ ಪಟ್ಟಿಯೊಂದಿಗೆ ಹೊಂದಿಸಿ (ಪ್ರತಿಯೊಂದಕ್ಕೆ 1 ಅಂಕ):',
    matchPairs: medPairs,
    correctAnswer: medPairs.map((p) => `${p.left} → ${p.right}`).join(' | '),
    explanationEn: 'Each correct pair carries 1 full mark.',
    explanationKn: 'ಪ್ರತಿ ಸರಿ ಜೋಡಿಗೆ 1 ಅಂಕ ನೀಡಲಾಗುತ್ತದೆ.',
  });
  qNo += medPairs.length;

  // Q.NO V: 2 × 1 = 2 (Real lesson Fill Blanks first + Word Bank)
  const medT5 = qTitle('Fill in the blanks (use Word Bank)', 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ (ಪದಪಟ್ಟಿ ಬಳಸಿ)');
  const medFillTargets: Array<{ kind: 'direct'; d: LessonDirectItem } | { kind: 'pool'; p: ImagePoolItem }> = [];
  for (const d of medDirectFills.slice(0, 2)) {
    if (d.correctAnswer.length <= 28) medFillTargets.push({ kind: 'direct', d });
  }
  const medBlankPool = deterministicShuffle(medPool, `${pkg.lessonId}-med-fill`);
  for (const p of medBlankPool) {
    if (medFillTargets.length >= 2) break;
    medFillTargets.push({ kind: 'pool', p });
  }
  const medWordBank = deterministicShuffle(
    uniqueStrings([
      ...medFillTargets.map((t) => (t.kind === 'direct' ? t.d.correctAnswer : isKn ? t.p.labelKn : t.p.labelEn)),
      ...medBlankPool.slice(1, 3).map((x) => (isKn ? x.labelKn : x.labelEn)),
    ]),
    `${pkg.lessonId}-med-wb`
  );
  for (const entry of medFillTargets) {
    if (entry.kind === 'direct') {
      medQuestions.push(
        makeDirectToQuestion(entry.d, `med-q${qNo}`, qNo, 'V', medT5, '2 × 1 = 2', 'fill_blank', 1, false, medWordBank)
      );
    } else {
      const item = entry.p;
      const target = isKn ? item.labelKn : item.labelEn;
      medQuestions.push({
        id: `med-q${qNo}`,
        questionNumber: qNo,
        sectionCode: 'V',
        ...medT5,
        marksFormula: '2 × 1 = 2',
        kind: 'fill_blank',
        marks: 1,
        promptEn: maskWordInSentence(item.sentenceEn, item.labelEn),
        promptKn: maskWordInSentence(item.sentenceKn, item.labelKn),
        wordBank: medWordBank,
        correctAnswer: target,
        correctAnswerKn: item.labelKn,
        acceptedAnswers: uniqueStrings([item.labelEn, item.labelKn, target]),
        explanationEn: item.sentenceEn,
        explanationKn: item.sentenceKn,
      });
    }
    qNo += 1;
  }

  // Q.NO VI: 3 × 2 = 6 (1 tightly focused Picture Reading + up to 2 real lesson Short Answer questions!)
  const medT6 = qTitle('Answer the following questions (2 marks each)', 'ಈ ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ (ಪ್ರತಿಯೊಂದಕ್ಕೆ 2 ಅಂಕ)');
  const medShortPool = deterministicShuffle(medPool, `${pkg.lessonId}-med-short`);
  const medFocusedShortItem = medShortPool.find((x) => Boolean(x.imageFocus)) || medShortPool[0];
  const medShortFallbackList = medShortPool.filter((x) => x.id !== medFocusedShortItem?.id);
  for (let idx = 0; idx < 3; idx++) {
    const directShort = idx >= 1 ? medDirectShorts[idx - 1] : undefined;
    if (directShort) {
      medQuestions.push(
        makeDirectToQuestion(directShort, `med-q${qNo}`, qNo, 'VI', medT6, '3 × 2 = 6', 'short_answer', 2, false)
      );
    } else {
      const item = idx === 0 ? medFocusedShortItem : medShortFallbackList[(idx - 1) % Math.max(1, medShortFallbackList.length)] || medFocusedShortItem;
      if (item) {
        const target = isKn ? item.labelKn : item.labelEn;
        const isPicShort = idx === 0 && Boolean(item.imageUrl || item.imageFocus);
        const hasRing = Boolean(item.imageFocus?.showHighlight);
        medQuestions.push({
          id: `med-q${qNo}`,
          questionNumber: qNo,
          sectionCode: 'VI',
          ...medT6,
          marksFormula: '3 × 2 = 6',
          kind: 'short_answer',
          marks: 2,
          promptEn: isPicShort
            ? hasRing
              ? 'Look at the circled person/object in the picture. Name it and write one short sentence about it:'
              : item.imageFocus
                ? 'Look at the picture clue. Name it and write one short line about it:'
                : `Look at the picture and write one short sentence about "${item.labelEn}":`
            : `Write one simple sentence about "${item.labelEn}" from the lesson:`,
          promptKn: isPicShort
            ? hasRing
              ? 'ಚಿತ್ರದಲ್ಲಿ ವೃತ್ತದಿಂದ ಗುರುತಿಸಿರುವ ವ್ಯಕ್ತಿ/ವಸ್ತುವನ್ನು ಹೆಸರಿಸಿ, ಒಂದು ಚಿಕ್ಕ ವಾಕ್ಯ ಬರೆಯಿರಿ:'
              : item.imageFocus
                ? 'ಚಿತ್ರವನ್ನು ನೋಡಿ. ಅದರ ಹೆಸರನ್ನು ಬರೆದು ಒಂದು ಚಿಕ್ಕ ವಾಕ್ಯ ರಚಿಸಿ:'
                : `ಚಿತ್ರವನ್ನು ನೋಡಿ "${item.labelKn}" ಬಗ್ಗೆ ಒಂದು ಚಿಕ್ಕ ವಾಕ್ಯ ಬರೆಯಿರಿ:`
            : `ಪಾಠದ "${item.labelKn}" ಪದದ ಬಗ್ಗೆ ಒಂದು ಸರಳ ವಾಕ್ಯ ಬರೆಯಿರಿ:`,
          imageUrl: isPicShort ? item.imageUrl : undefined,
          imageFocus: isPicShort ? item.imageFocus : undefined,
          visualKey: isPicShort ? item.visualKey : undefined,
          correctAnswer: isKn ? item.sentenceKn : item.sentenceEn,
          correctAnswerKn: item.sentenceKn,
          acceptedAnswers: uniqueStrings([item.labelEn, item.labelKn, target, item.sentenceEn, item.sentenceKn]),
          explanationEn: `Model answer: ${item.sentenceEn}`,
          explanationKn: `ಮಾದರಿ ಉತ್ತರ: ${item.sentenceKn}`,
        });
      }
    }
    qNo += 1;
  }

  const medTotal = medQuestions.reduce((s, q) => s + q.marks, 0);
  if (medTotal !== 20 && medQuestions.length > 0) {
    medQuestions[medQuestions.length - 1].marks += 20 - medTotal;
  }

  // ===========================================================================
  // 3. DIFFICULT PAPER (ಕಠಿಣ) — EXACT 20 MARKS (Q.NO I – VI, Continuous 1..17)
  // ===========================================================================
  const diffQuestions: TieredUnitTestQuestion[] = [];
  const diffPool = deterministicShuffle(pool, `${pkg.lessonId}-difficult`);
  const diffDirectMcqs = deterministicShuffle(directPools.mcqs, `${pkg.lessonId}-diff-dmcq`);
  const diffDirectTfs = deterministicShuffle(directPools.tfs, `${pkg.lessonId}-diff-dtf`);
  const diffDirectFills = deterministicShuffle(directPools.fills, `${pkg.lessonId}-diff-dfill`);
  const diffDirectShorts = deterministicShuffle(directPools.shorts, `${pkg.lessonId}-diff-dshort`);
  qNo = 1;

  // Q.NO I: 3 × 1 = 3 (Real lesson MCQs / Riddle MCQs — clean text!)
  const diffT1 = qTitle('Choose the correct answer (Riddle / MCQ)', 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ (ಒಗಟು / ಬಹುಆಯ್ಕೆ)');
  for (let i = 0; i < 3; i++) {
    const directItem = diffDirectMcqs[i];
    if (directItem) {
      diffQuestions.push(
        makeDirectToQuestion(directItem, `diff-q${qNo}`, qNo, 'I', diffT1, '3 × 1 = 3', 'mcq', 1, false)
      );
    } else {
      const item = diffPool[i % Math.max(1, diffPool.length)];
      if (item) {
        diffQuestions.push(
          makePicMcq(item, `diff-q${qNo}`, qNo, 'I', diffT1.sectionTitleEn, diffT1.sectionTitleKn, '3 × 1 = 3', 1, 'clue', false)
        );
      }
    }
    qNo += 1;
  }

  // Q.NO II: 2 × 1 = 2 (Clean text True/False — real lesson T/F first)
  const diffT2 = qTitle('Write True or False', 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ');
  for (let i = 0; i < 2; i++) {
    const directTf = diffDirectTfs[i];
    if (directTf) {
      diffQuestions.push(
        makeDirectToQuestion(directTf, `diff-q${qNo}`, qNo, 'II', diffT2, '2 × 1 = 2', 'true_false', 1, false)
      );
    } else {
      const item = diffPool[(i + 2) % Math.max(1, diffPool.length)];
      const wrongItem = diffPool[(i + 5) % Math.max(1, diffPool.length)];
      diffQuestions.push(
        makeTrueFalse(item, wrongItem, i % 2 === 0, `diff-q${qNo}`, qNo, 'II', diffT2, '2 × 1 = 2', 'sentence', false)
      );
    }
    qNo += 1;
  }

  // Q.NO III: 2 × 1 = 2 (Clean text-only Odd One Out)
  const diffT3 = qTitle('Find the odd one out', 'ಗುಂಪಿಗೆ ಸೇರದ ಪದವನ್ನು ಆರಿಸಿ');
  const diffOdds = buildOddOneQuestions(pkg, isKn, 2, `${pkg.lessonId}-diff`, 2);
  for (const odd of diffOdds) {
    diffQuestions.push({
      id: `diff-q${qNo}`,
      questionNumber: qNo,
      sectionCode: 'III',
      ...diffT3,
      marksFormula: '2 × 1 = 2',
      kind: 'odd_one',
      marks: 1,
      promptEn: 'Identify the odd one out and explain why mentally:',
      promptKn: 'ಗುಂಪಿಗೆ ಸೇರದ ಪದವನ್ನು ಗುರುತಿಸಿ:',
      options: odd.options,
      correctAnswer: odd.correctAnswer,
      acceptedAnswers: [odd.correctAnswer],
      explanationEn: odd.explanationEn,
      explanationKn: odd.explanationKn,
    });
    qNo += 1;
  }

  // Q.NO IV: 4 × 1 = 4 (Clean text Match the Following; 1 mark each; continuous 8, 9, 10, 11!)
  const diffT4 = qTitle('Match the following', 'ಪದ ಮತ್ತು ಅರ್ಥ ಹೊಂದಿಸಿ ಬರೆಯಿರಿ');
  const diffPairsRaw = extractMatchPairs(pkg, diffPool.slice(1), isKn, 4, `${pkg.lessonId}-diff-m`, false);
  const diffPairs = diffPairsRaw.map((p, idx) => ({ ...p, subNumber: qNo + idx }));
  diffQuestions.push({
    id: `diff-q${qNo}`,
    questionNumber: qNo,
    sectionCode: 'IV',
    ...diffT4,
    marksFormula: `${diffPairs.length} × 1 = ${diffPairs.length}`,
    kind: 'matching',
    marks: diffPairs.length,
    promptEn: 'Match each lesson word in Column A with its clue in Column B (1 mark each):',
    promptKn: 'ಪಾಠದ ಪ್ರತಿಯೊಂದು ಪದವನ್ನು ಸರಿಯಾದ ಅರ್ಥದೊಂದಿಗೆ ಹೊಂದಿಸಿ (ಪ್ರತಿಯೊಂದಕ್ಕೆ 1 ಅಂಕ):',
    matchPairs: diffPairs,
    correctAnswer: diffPairs.map((p) => `${p.left} → ${p.right}`).join(' | '),
    explanationEn: 'Each correct pair carries 1 full mark.',
    explanationKn: 'ಪ್ರತಿ ಸರಿ ಜೋಡಿಗೆ 1 ಅಂಕ ನೀಡಲಾಗುತ್ತದೆ.',
  });
  qNo += diffPairs.length;

  // Q.NO V: 3 × 1 = 3 (Real lesson fill-in-blanks from memory first, then pool)
  const diffT5 = qTitle('Fill in the blanks (from memory)', 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ (ನೆನಪಿನಿಂದ ಬರೆಯಿರಿ)');
  const diffFillAdded = new Set<string>();
  for (const d of diffDirectFills.slice(0, 2)) {
    if (d.correctAnswer.length <= 32) {
      diffQuestions.push(
        makeDirectToQuestion(d, `diff-q${qNo}`, qNo, 'V', diffT5, '3 × 1 = 3', 'fill_blank', 1, false)
      );
      diffFillAdded.add(d.correctAnswer.toLowerCase());
      qNo += 1;
    }
  }
  const diffFillItems = deterministicShuffle(diffPool, `${pkg.lessonId}-diff-fill`);
  for (const item of diffFillItems) {
    if (diffQuestions.filter((q) => q.sectionCode === 'V').length >= 3) break;
    const target = isKn ? item.labelKn : item.labelEn;
    if (diffFillAdded.has(target.toLowerCase())) continue;
    diffFillAdded.add(target.toLowerCase());
    diffQuestions.push({
      id: `diff-q${qNo}`,
      questionNumber: qNo,
      sectionCode: 'V',
      ...diffT5,
      marksFormula: '3 × 1 = 3',
      kind: 'fill_blank',
      marks: 1,
      promptEn: maskWordInSentence(item.sentenceEn, item.labelEn),
      promptKn: maskWordInSentence(item.sentenceKn, item.labelKn),
      correctAnswer: target,
      correctAnswerKn: item.labelKn,
      acceptedAnswers: uniqueStrings([item.labelEn, item.labelKn, target]),
      explanationEn: item.sentenceEn,
      explanationKn: item.sentenceKn,
    });
    qNo += 1;
  }

  // Q.NO VI: 3 × 2 = 6 (1 tightly focused Picture Comprehension + up to 2 real lesson Short Answer/Writing questions)
  const diffT6 = qTitle('Answer in one simple sentence (2 marks each)', 'ಒಂದು ಸರಳ ವಾಕ್ಯದಲ್ಲಿ ಉತ್ತರಿಸಿ (ಪ್ರತಿಯೊಂದಕ್ಕೆ 2 ಅಂಕ)');
  const diffShortPool = deterministicShuffle(diffPool, `${pkg.lessonId}-diff-short`);
  const diffFocusedShortItem = diffShortPool.find((x) => Boolean(x.imageFocus)) || diffShortPool[0];
  const diffShortFallbackList = diffShortPool.filter((x) => x.id !== diffFocusedShortItem?.id);
  for (let idx = 0; idx < 3; idx++) {
    const directShort = idx >= 1 ? diffDirectShorts[idx - 1] : undefined;
    if (directShort) {
      diffQuestions.push(
        makeDirectToQuestion(directShort, `diff-q${qNo}`, qNo, 'VI', diffT6, '3 × 2 = 6', 'short_answer', 2, false)
      );
    } else {
      const item = idx === 0 ? diffFocusedShortItem : diffShortFallbackList[(idx - 1) % Math.max(1, diffShortFallbackList.length)] || diffFocusedShortItem;
      if (item) {
        const isPicWrite = idx === 0 && Boolean(item.imageUrl || item.imageFocus);
        const hasRing = Boolean(item.imageFocus?.showHighlight);
        diffQuestions.push({
          id: `diff-q${qNo}`,
          questionNumber: qNo,
          sectionCode: 'VI',
          ...diffT6,
          marksFormula: '3 × 2 = 6',
          kind: 'short_answer',
          marks: 2,
          promptEn: isPicWrite
            ? hasRing
              ? 'Look at the circled person/object in the picture and write one simple sentence about it:'
              : item.imageFocus
                ? 'Look at the picture clue carefully and write one simple sentence about it:'
                : `Look at the picture and write one simple sentence about "${item.labelEn}":`
            : `Use the lesson word "${item.labelEn}" in one simple sentence of your own:`,
          promptKn: isPicWrite
            ? hasRing
              ? 'ಚಿತ್ರದಲ್ಲಿ ವೃತ್ತದಿಂದ ಗುರುತಿಸಿರುವ ವ್ಯಕ್ತಿ/ವಸ್ತುವಿನ ಬಗ್ಗೆ ಒಂದು ಸರಳ ವಾಕ್ಯ ಬರೆಯಿರಿ:'
              : item.imageFocus
                ? 'ಚಿತ್ರವನ್ನು ಗಮನಿಸಿ ನೋಡಿ. ಅದರ ಬಗ್ಗೆ ಒಂದು ಸರಳ ವಾಕ್ಯ ಬರೆಯಿರಿ:'
                : `ಚಿತ್ರವನ್ನು ನೋಡಿ "${item.labelKn}" ಬಗ್ಗೆ ಒಂದು ಸರಳ ವಾಕ್ಯ ಬರೆಯಿರಿ:`
            : `ಪಾಠದ "${item.labelKn}" ಪದವನ್ನು ಬಳಸಿ ಒಂದು ಸರಳ ವಾಕ್ಯ ಬರೆಯಿರಿ:`,
          imageUrl: isPicWrite ? item.imageUrl : undefined,
          imageFocus: isPicWrite ? item.imageFocus : undefined,
          visualKey: isPicWrite ? item.visualKey : undefined,
          correctAnswer: isKn ? item.sentenceKn : item.sentenceEn,
          correctAnswerKn: item.sentenceKn,
          acceptedAnswers: uniqueStrings([item.labelEn, item.labelKn, item.sentenceEn, item.sentenceKn]),
          explanationEn: `Model answer: ${item.sentenceEn}`,
          explanationKn: `ಮಾದರಿ ಉತ್ತರ: ${item.sentenceKn}`,
        });
      }
    }
    qNo += 1;
  }

  const diffTotal = diffQuestions.reduce((s, q) => s + q.marks, 0);
  if (diffTotal !== 20 && diffQuestions.length > 0) {
    diffQuestions[diffQuestions.length - 1].marks += 20 - diffTotal;
  }

  const countImages = (qs: TieredUnitTestQuestion[]) =>
    qs.filter((q) => Boolean(q.imageUrl || q.matchPairs?.some((p) => Boolean(p.imageUrl)))).length;

  return {
    easy: {
      tier: 'easy',
      titleEn: 'Easy Level · 20-Mark Lesson Test',
      titleKn: 'ಸರಳ ಮಟ್ಟ · 20 ಅಂಕಗಳ ಪಾಠ ಪರೀಕ್ಷೆ',
      badgeLabelEn: 'Easy',
      badgeLabelKn: 'ಸರಳ',
      descriptionEn: 'Q.NO I–VI (MCQ, True/False, Odd One Out, Match 4×1, Blanks & 2-Mark Picture Questions). Ideal for Class 1–2!',
      descriptionKn: 'ಪ್ರ.ಸಂ. I–VI (ಬಹುಆಯ್ಕೆ, ಸರಿ/ತಪ್ಪು, ಗುಂಪಿಗೆ ಸೇರದ ಪದ, ಹೊಂದಾಣಿಕೆ 4×1, ಖಾಲಿ ಜಾಗ, 2 ಅಂಕದ ಪ್ರಶ್ನೆ).',
      durationMinutes: 25,
      totalMarks: 20,
      passingMarks: 8,
      primaryLang: lang,
      imageQuestionCount: countImages(easyQuestions),
      instructionsEn: [
        'Total Marks: 20. Every sub-question is numbered continuously (1 to 18).',
        'In Match the Following (Q.NO IV), each correct pair carries 1 mark.',
        'Look carefully at the pictures and answer all questions from Q.NO I to Q.NO VI.',
      ],
      instructionsKn: [
        'ಒಟ್ಟು ಅಂಕಗಳು: 20. ಎಲ್ಲಾ ಉಪ-ಪ್ರಶ್ನೆಗಳಿಗೆ 1 ರಿಂದ 18 ರವರೆಗೆ ನಿರಂತರ ಸಂಖ್ಯೆ ನೀಡಲಾಗಿದೆ.',
        'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ (ಪ್ರ.ಸಂ. IV) ಭಾಗದಲ್ಲಿ ಪ್ರತಿ ಸರಿ ಜೋಡಿಗೆ 1 ಅಂಕ.',
        'ಚಿತ್ರಗಳನ್ನು ಗಮನಿಸಿ ಪ್ರ.ಸಂ. I ರಿಂದ VI ರವರೆಗೆ ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.',
      ],
      questions: easyQuestions,
    },
    medium: {
      tier: 'medium',
      titleEn: 'Medium Level · 20-Mark Lesson Test',
      titleKn: 'ಮಧ್ಯಮ ಮಟ್ಟ · 20 ಅಂಕಗಳ ಪಾಠ ಪರೀಕ್ಷೆ',
      badgeLabelEn: 'Medium',
      badgeLabelKn: 'ಮಧ್ಯಮ',
      descriptionEn: 'Q.NO I–VI (MCQ, True/False, Odd One Out, Match 3×1, Word Bank Blanks & 2-Mark Short Answers).',
      descriptionKn: 'ಪ್ರ.ಸಂ. I–VI (ಬಹುಆಯ್ಕೆ, ಸರಿ/ತಪ್ಪು, ಗುಂಪಿಗೆ ಸೇರದ ಪದ, ಹೊಂದಾಣಿಕೆ 3×1, ಖಾಲಿ ಜಾಗ, 2 ಅಂಕದ ಉತ್ತರ).',
      durationMinutes: 30,
      totalMarks: 20,
      passingMarks: 10,
      primaryLang: lang,
      imageQuestionCount: countImages(medQuestions),
      instructionsEn: [
        'Total Marks: 20. Every sub-question is numbered continuously (1 to 17).',
        'In Match the Following (Q.NO IV), each correct pair carries 1 mark.',
        'Write neat 1-word or short-sentence answers in Q.NO VI (2 marks each).',
      ],
      instructionsKn: [
        'ಒಟ್ಟು ಅಂಕಗಳು: 20. ಎಲ್ಲಾ ಉಪ-ಪ್ರಶ್ನೆಗಳಿಗೆ 1 ರಿಂದ 17 ರವರೆಗೆ ನಿರಂತರ ಸಂಖ್ಯೆ ನೀಡಲಾಗಿದೆ.',
        'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ (ಪ್ರ.ಸಂ. IV) ಭಾಗದಲ್ಲಿ ಪ್ರತಿ ಸರಿ ಜೋಡಿಗೆ 1 ಅಂಕ.',
        'ಪ್ರ.ಸಂ. VI ರಲ್ಲಿ ಸರಳ ವಾಕ್ಯದಲ್ಲಿ ಉತ್ತರಿಸಿ (ಪ್ರತಿಯೊಂದಕ್ಕೆ 2 ಅಂಕ).',
      ],
      questions: medQuestions,
    },
    difficult: {
      tier: 'difficult',
      titleEn: 'Difficult Level · 20-Mark Lesson Test',
      titleKn: 'ಕಠಿಣ ಮಟ್ಟ · 20 ಅಂಕಗಳ ಪಾಠ ಪರೀಕ್ಷೆ',
      badgeLabelEn: 'Difficult',
      badgeLabelKn: 'ಕಠಿಣ',
      descriptionEn: 'Q.NO I–VI (Riddle MCQ, True/False, Odd One Out, Match 4×1, Memory Blanks & 2-Mark Writing).',
      descriptionKn: 'ಪ್ರ.ಸಂ. I–VI (ಒಗಟು ಬಹುಆಯ್ಕೆ, ಸರಿ/ತಪ್ಪು, ಗುಂಪಿಗೆ ಸೇರದ ಪದ, ಹೊಂದಾಣಿಕೆ 4×1, ನೆನಪಿನ ಖಾಲಿ ಜಾಗ, 2 ಅಂಕ).',
      durationMinutes: 35,
      totalMarks: 20,
      passingMarks: 12,
      primaryLang: lang,
      imageQuestionCount: countImages(diffQuestions),
      instructionsEn: [
        'Total Marks: 20. Every sub-question is numbered continuously (1 to 17).',
        'In Match the Following (Q.NO IV), each correct pair carries 1 mark.',
        'Recall from memory in Q.NO V and write one complete simple sentence in Q.NO VI.',
      ],
      instructionsKn: [
        'ಒಟ್ಟು ಅಂಕಗಳು: 20. ಎಲ್ಲಾ ಉಪ-ಪ್ರಶ್ನೆಗಳಿಗೆ 1 ರಿಂದ 17 ರವರೆಗೆ ನಿರಂತರ ಸಂಖ್ಯೆ ನೀಡಲಾಗಿದೆ.',
        'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ (ಪ್ರ.ಸಂ. IV) ಭಾಗದಲ್ಲಿ ಪ್ರತಿ ಸರಿ ಜೋಡಿಗೆ 1 ಅಂಕ.',
        'ಪ್ರ.ಸಂ. V ರಲ್ಲಿ ನೆನಪಿನಿಂದ ತುಂಬಿ, VI ರಲ್ಲಿ ಒಂದು ಸರಳ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
      ],
      questions: diffQuestions,
    },
  };
}

export interface TieredAttemptResult {
  tier: UnitTestTier;
  paperTitle: string;
  studentName: string;
  rollNumber: string;
  totalMarks: number;
  awardedMarks: number;
  percent: number;
  grade: string;
  stars: number;
  messageEn: string;
  messageKn: string;
  sectionScores: Array<{
    code: string;
    titleEn: string;
    titleKn: string;
    marksFormula?: string;
    awarded: number;
    max: number;
  }>;
  items: Array<{
    questionId: string;
    questionNumber: number;
    studentAnswer: string;
    correctAnswer: string;
    awarded: number;
    max: number;
    isCorrect: boolean;
    isPartial: boolean;
    explanationEn: string;
    explanationKn: string;
  }>;
  submittedAt: string;
}

function norm(s: string): string {
  return (s || '')
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]{}]/g, '')
    .replace(/\s+/g, ' ');
}

export function gradeTieredUnitTestPaper(params: {
  paper: TieredUnitTestPaper;
  answers: Record<string, string>;
  matchAnswers: Record<string, Record<string, string>>;
  studentName: string;
  rollNumber: string;
}): TieredAttemptResult {
  const { paper, answers, matchAnswers, studentName, rollNumber } = params;
  const secMap = new Map<
    string,
    { code: string; titleEn: string; titleKn: string; marksFormula?: string; awarded: number; max: number }
  >();

  let totalAwarded = 0;

  const items = paper.questions.map((q) => {
    let studentAns = (answers[q.id] || '').trim();
    let awarded = 0;
    let isCorrect = false;
    let isPartial = false;

    if (q.kind === 'matching' && q.matchPairs?.length) {
      const picked = matchAnswers[q.id] || {};
      studentAns = q.matchPairs
        .map((p) => `${p.left} → ${picked[p.left] || '—'}`)
        .join(' | ');
      const rightCount = q.matchPairs.filter(
        (p) => norm(picked[p.left] || '') === norm(p.right)
      ).length;
      // Exact whole-mark scoring: 1 mark per correct pair when marks === pair count
      awarded =
        q.marks === q.matchPairs.length
          ? rightCount
          : Math.round((rightCount / q.matchPairs.length) * q.marks * 2) / 2;
      isCorrect = rightCount === q.matchPairs.length;
      isPartial = rightCount > 0 && !isCorrect;
    } else if (q.kind === 'short_answer') {
      const nAns = norm(studentAns);
      const keywords = (q.acceptedAnswers || [q.correctAnswer])
        .map((k) => norm(k))
        .filter((k) => k.length >= 2);
      const matched = keywords.some((k) => nAns === k || nAns.includes(k));
      if (matched) {
        awarded = q.marks;
        isCorrect = true;
      } else if (nAns.length >= 3) {
        awarded = Math.round(q.marks * 0.5 * 2) / 2;
        isPartial = true;
      }
    } else {
      const nAns = norm(studentAns);
      const accepted = [q.correctAnswer, ...(q.acceptedAnswers || [])]
        .map(norm)
        .filter(Boolean);
      if (nAns && accepted.includes(nAns)) {
        awarded = q.marks;
        isCorrect = true;
      }
    }

    totalAwarded += awarded;

    const cur = secMap.get(q.sectionCode) || {
      code: q.sectionCode,
      titleEn: q.sectionTitleEn,
      titleKn: q.sectionTitleKn,
      marksFormula: q.marksFormula,
      awarded: 0,
      max: 0,
    };
    cur.awarded = Math.round((cur.awarded + awarded) * 2) / 2;
    cur.max += q.marks;
    secMap.set(q.sectionCode, cur);

    return {
      questionId: q.id,
      questionNumber: q.questionNumber,
      studentAnswer: studentAns,
      correctAnswer: q.correctAnswer,
      awarded,
      max: q.marks,
      isCorrect,
      isPartial,
      explanationEn: q.explanationEn,
      explanationKn: q.explanationKn,
    };
  });

  totalAwarded = Math.min(paper.totalMarks, Math.round(totalAwarded * 2) / 2);
  const percent = Math.round((totalAwarded / Math.max(1, paper.totalMarks)) * 100);

  let grade = 'D';
  let stars = 1;
  let messageEn = 'Keep practising! Look at the pictures and try again.';
  let messageKn = 'ಮತ್ತಷ್ಟು ಅಭ್ಯಾಸ ಮಾಡಿ! ಚಿತ್ರಗಳನ್ನು ನೋಡಿ ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.';

  if (percent >= 90) {
    grade = 'A+';
    stars = 5;
    messageEn = 'Outstanding Champion! You scored top marks!';
    messageKn = 'ಅತ್ಯುತ್ತಮ ಸಾಧನೆ! ನೀವು ಬಹಳ ಚೆನ್ನಾಗಿ ಉತ್ತರಿಸಿದ್ದೀರಿ!';
  } else if (percent >= 75) {
    grade = 'A';
    stars = 4;
    messageEn = 'Very Good Job! You know this lesson well!';
    messageKn = 'ಬಹಳ ಚೆನ್ನಾಗಿದೆ! ನಿಮಗೆ ಈ ಪಾಠ ಚೆನ್ನಾಗಿ ಅರ್ಥವಾಗಿದೆ!';
  } else if (percent >= 60) {
    grade = 'B';
    stars = 3;
    messageEn = 'Good Effort! Check the answers below to learn more.';
    messageKn = 'ಉತ್ತಮ ಪ್ರಯತ್ನ! ಕೆಳಗಿನ ಸರಿ ಉತ್ತರಗಳನ್ನು ನೋಡಿ ಇನ್ನಷ್ಟು ಕಲಿಯಿರಿ.';
  } else if (percent >= 40) {
    grade = 'C';
    stars = 2;
    messageEn = 'Nice try! Revise the picture reading section and try again.';
    messageKn = 'ಒಳ್ಳೆಯ ಪ್ರಯತ್ನ! ಚಿತ್ರ ಓದು ಭಾಗವನ್ನು ಮತ್ತೊಮ್ಮೆ ಓದಿ ಪ್ರಯತ್ನಿಸಿ.';
  }

  return {
    tier: paper.tier,
    paperTitle: paper.primaryLang === 'kn' ? paper.titleKn : paper.titleEn,
    studentName: studentName || (paper.primaryLang === 'kn' ? 'ವಿದ್ಯಾರ್ಥಿ' : 'Student'),
    rollNumber: rollNumber || '—',
    totalMarks: paper.totalMarks,
    awardedMarks: totalAwarded,
    percent,
    grade,
    stars,
    messageEn,
    messageKn,
    sectionScores: Array.from(secMap.values()),
    items,
    submittedAt: new Date().toISOString(),
  };
}
