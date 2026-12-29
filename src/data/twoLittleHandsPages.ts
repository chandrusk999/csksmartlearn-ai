import type { LessonScene, SceneImageAttachment, SceneQuestion } from '../types/step4';
import imgTwoLittleHands from '../assets/images/c1_eng_two_little_hands_1797344655900.jpg';
import imgSenseOrgans from '../assets/images/c1_eng_sense_organs_1797429750813.jpg';
import imgBodyPartsDiagram from '../assets/images/c1_eng_body_parts_diagram_1797425736247.jpg';
import imgHopJumpRhyme from '../assets/images/c1_eng_hop_jump_rhyme_1797425736392.jpg';
import imgGreetingsMorning from '../assets/images/c1_eng_greetings_morning_1797344658434.jpg';
import imgAnandiPainting from '../assets/images/c1_eng_anandi_painting_1797492132246.jpg';
import imgWashingHands from '../assets/images/c1_eng_washing_hands_1797425736971.jpg';
import imgAlphabetAf from '../assets/images/c1_eng_alphabet_af_1797425735366.jpg';
import imgPictureTime from '../assets/images/c1_eng_picture_time_1797426819167.jpg';
import imgCapS5AaLlWords from '../assets/images/cap_s5_aa_ll_words_1798359471588.jpg';
import imgCapS5MmZzWords from '../assets/images/cap_s5_mm_zz_words_1798359471787.jpg';
import imgTlhS10SoundsAe from '../assets/images/tlh_s10_sounds_ae_1798359472414.jpg';

const TLH_PDF_URL = '/assets/aistudio/aemr101__2__e980949c.pdf';

function pdfPageSlide(page: number, caption: string): SceneImageAttachment {
  return {
    pdfUrl: TLH_PDF_URL,
    pdfPageNumber: page,
    printedPageNumber: String(page),
    caption: `Mridang Textbook Page ${page} — ${caption}`,
    label: 'ORIGINAL_TEXTBOOK_IMAGE',
  };
}

function bigBookSlide(publicUrl: string, caption: string): SceneImageAttachment {
  return {
    publicUrl,
    caption: `Big Book Visual — ${caption}`,
    label: 'AI_GENERATED_ADAPTATION',
  };
}

function mcq(
  id: string,
  prompt: string,
  promptKn: string,
  options: string[],
  correctAnswer: string,
  explanation: string,
  explanationKn: string,
  page: number
): SceneQuestion {
  return {
    id,
    format: 'multiple_choice',
    prompt,
    promptKn,
    instructions: 'Choose the correct answer.',
    sourcePage: page,
    options,
    correctAnswer,
    explanation,
    explanationKn,
    conceptTag: `page-${page}`,
  };
}

function tf(
  id: string,
  prompt: string,
  promptKn: string,
  correctAnswer: 'True' | 'False',
  explanation: string,
  explanationKn: string,
  page: number
): SceneQuestion {
  return {
    id,
    format: 'true_false',
    prompt,
    promptKn,
    instructions: 'Tap True or False.',
    sourcePage: page,
    options: ['True', 'False'],
    correctAnswer,
    explanation,
    explanationKn,
    conceptTag: `page-${page}`,
  };
}

function fill(
  id: string,
  prompt: string,
  promptKn: string,
  correctAnswer: string,
  explanation: string,
  explanationKn: string,
  page: number
): SceneQuestion {
  return {
    id,
    format: 'fill_in_blanks',
    prompt,
    promptKn,
    instructions: 'Type the missing word.',
    sourcePage: page,
    correctAnswer,
    acceptedAnswers: [correctAnswer, correctAnswer.toLowerCase(), correctAnswer.toUpperCase()],
    explanation,
    explanationKn,
    conceptTag: `page-${page}`,
  };
}

export const TWO_LITTLE_HANDS_ALL_14_PAGES: LessonScene[] = [
  // PAGE 1
  {
    id: 'tlh-page-1',
    sceneNumber: 1,
    title: 'Page 1 · Two Little Hands (Let us sing)',
    titleKn: 'ಪುಟ 1 · ಎರಡು ಪುಟ್ಟ ಕೈಗಳು (ಹಾಡೋಣ ಬನ್ನಿ)',
    sceneKind: 'stanza',
    sourcePage: 1,
    preparatoryActivity: {
      title: 'Warm-Up: Show & Move Your Body',
      titleKn: 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ: ನಿಮ್ಮ ದೇಹದ ಭಾಗಗಳನ್ನು ತೋರಿಸಿ',
      instructions: 'Look at Page 1! Greet the children and clap, tap, open eyes wide, and shake heads gently together.',
      instructionsKn: 'ಪುಟ 1 ಅನ್ನು ನೋಡಿ! ಮಕ್ಕಳೊಂದಿಗೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ, ಕಾಲು ಬಡಿದು, ಕಣ್ಣು ತೆರೆದು, ತಲೆಯನ್ನು ಅತ್ತಿಂದಿತ್ತ ಅಲ್ಲಾಡಿಸಿ.',
      prompts: [
        'Show both your little hands and clap!',
        'Tap your two little legs on the floor!',
        'Move your head gently side to side!',
      ],
      promptsKn: [
        'ನಿಮ್ಮ ಎರಡು ಕೈಗಳನ್ನು ತೋರಿಸಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ!',
        'ನಿಮ್ಮ ಕಾಲುಗಳಿಂದ ನೆಲಕ್ಕೆ ಟ್ಯಾಪ್ ಟ್ಯಾಪ್ ಎಂದು ತಟ್ಟಿ!',
        'ನಿಮ್ಮ ತಲೆಯನ್ನು ಅತ್ತಿಂದಿತ್ತ ಅಲ್ಲಾಡಿಸಿ!',
      ],
    },
    introduction: 'Unit 1: My Family and Me — Chapter 1: Two Little Hands. Let us sing and do the actions together!',
    introductionKn: 'ಘಟಕ 1: ನನ್ನ ಕುಟುಂಬ ಮತ್ತು ನಾನು — ಅಧ್ಯಾಯ 1: ಎರಡು ಪುಟ್ಟ ಕೈಗಳು.',
    originalSourceText:
      'Two little hands\ngo clap, clap, clap.\nTwo little legs\ngo tap, tap, tap.\n\nTwo little eyes\nare open wide.\nOne little head\ngoes side to side.',
    stepByStepExplanation: [
      'Show your hands and clap three times: clap, clap, clap.',
      'Stamp or tap both feet gently: tap, tap, tap.',
      'Open both eyes wide and smile at the class.',
      'Tilt your one head gently from left to right: side to side.',
    ],
    simpleExplanation: 'This opening poem introduces hands, legs, eyes, and head through joyful classroom actions.',
    kannadaSupport: 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತವೆ. ಎರಡು ಪುಟ್ಟ ಕಾಲುಗಳು ಟ್ಯಾಪ್ ಟ್ಯಾಪ್ ಮಾಡುತ್ತವೆ. ಎರಡು ಕಣ್ಣುಗಳು ಅಗಲವಾಗಿ ತೆರೆದಿವೆ. ಒಂದು ಪುಟ್ಟ ತಲೆ ಅತ್ತಿಂದಿತ್ತ ಅಲ್ಲಾಡುತ್ತದೆ.',
    examplesFromTextbook: ['clap, clap, clap', 'tap, tap, tap', 'open wide', 'side to side'],
    keyTerms: ['hands', 'clap', 'legs', 'tap', 'eyes', 'head'],
    image: pdfPageSlide(1, 'Two Little Hands (Let us sing)'),
    images: [
      pdfPageSlide(1, 'Two Little Hands (Let us sing)'),
      bigBookSlide(imgTwoLittleHands, 'Two little hands go clap, clap, clap!'),
    ],
    interactiveActivity: {
      title: 'Action Rhyme Drill',
      instructions: 'Sing once with words, then say "Two little hands go..." and stay silent while clapping!',
      instructionsKn: 'ಮೊದಲು ಪದಗಳೊಂದಿಗೆ ಹಾಡಿ, ನಂತರ ಮೌನವಾಗಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಅಭಿನಯ ಮಾಡಿ!',
      activityKind: 'read_aloud',
      prompts: ['Clap, clap, clap!', 'Tap, tap, tap!', 'Side to side!'],
      expectedTakeaway: 'Hands clap, legs tap, eyes open wide, head moves side to side.',
    },
    conversationHeading: 'Let Us Sing & Speak — Page 1',
    conversationHeadingKn: 'ಹಾಡೋಣ ಮತ್ತು ಮಾತನಾಡೋಣ — ಪುಟ 1',
    singAlongLines: [
      { lineEn: 'Two little hands go clap, clap, clap.', actionCueEn: 'Clap 3 happy times!', actionCueKn: '3 ಬಾರಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ!' },
      { lineEn: 'Two little legs go tap, tap, tap.', actionCueEn: 'Tap both feet gently.', actionCueKn: 'ಕಾಲುಗಳಿಂದ ನೆಲಕ್ಕೆ ತಟ್ಟಿ.' },
      { lineEn: 'Two little eyes are open wide.', actionCueEn: 'Open eyes wide and smile.', actionCueKn: 'ಕಣ್ಣು ಅಗಲವಾಗಿ ತೆರೆಯಿರಿ.' },
      { lineEn: 'One little head goes side to side.', actionCueEn: 'Tilt head left and right.', actionCueKn: 'ತಲೆಯನ್ನು ಎಡ-ಬಲ ಅಲ್ಲಾಡಿಸಿ.' },
    ],
    conversationPrompts: [
      { id: 'tlh-p1-c1', questionEn: 'Show your hands! What do two little hands do?', questionKn: 'ನಿಮ್ಮ ಕೈಗಳನ್ನು ತೋರಿಸಿ! ಅವು ಏನು ಮಾಡುತ್ತವೆ?', starterEn: 'My hands go ...', sampleAnswerEn: 'Two little hands go clap, clap, clap!', sampleAnswerKn: 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತವೆ!', actionCueEn: 'Clap aloud together' },
      { id: 'tlh-p1-c2', questionEn: 'How many heads do you have?', questionKn: 'ನಿಮಗೆ ಎಷ್ಟು ತಲೆಗಳಿವೆ?', starterEn: 'I have ...', sampleAnswerEn: 'I have one little head.', sampleAnswerKn: 'ನನಗೆ ಒಂದು ಪುಟ್ಟ ತಲೆ ಇದೆ.', actionCueEn: 'Touch your head gently' },
    ],
    questions: [
      mcq('tlh-p1-q1', 'What do two little hands do?', 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು ಏನು ಮಾಡುತ್ತವೆ?', ['Clap, clap, clap', 'Tap, tap, tap', 'Fly away', 'Sleep'], 'Clap, clap, clap', 'Two little hands go clap, clap, clap.', 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತವೆ.', 1),
      tf('tlh-p1-q2', 'Two little legs go tap, tap, tap.', 'ಎರಡು ಪುಟ್ಟ ಕಾಲುಗಳು ಟ್ಯಾಪ್, ಟ್ಯಾಪ್, ಟ್ಯಾಪ್ ಮಾಡುತ್ತವೆ.', 'True', 'Yes! Two little legs go tap, tap, tap.', 'ಹೌದು! ಎರಡು ಪುಟ್ಟ ಕಾಲುಗಳು ಟ್ಯಾಪ್ ಮಾಡುತ್ತವೆ.', 1),
      fill('tlh-p1-q3', 'One little ____ goes side to side.', 'ಒಂದು ಪುಟ್ಟ ____ ಅತ್ತಿಂದಿತ್ತ ಅಲ್ಲಾಡುತ್ತದೆ.', 'head', 'One little head goes side to side.', 'ಒಂದು ಪುಟ್ಟ ತಲೆ (head) ಅತ್ತಿಂದಿತ್ತ ಅಲ್ಲಾಡುತ್ತದೆ.', 1),
    ],
  },

  // PAGE 2
  {
    id: 'tlh-page-2',
    sceneNumber: 2,
    title: 'Page 2 · Eyes, Ears, Nose, Mouth & Words',
    titleKn: 'ಪುಟ 2 · ಕಣ್ಣು, ಕಿವಿ, ಮೂಗು, ಬಾಯಿ ಮತ್ತು ಹೊಸ ಪದಗಳು',
    sceneKind: 'stanza',
    sourcePage: 2,
    introduction: 'Read Page 2 to learn how our eyes, ears, nose, and mouth help us every day, plus Sight Words & New Words.',
    introductionKn: 'ಪುಟ 2 ರಲ್ಲಿ ನಮ್ಮ ಕಣ್ಣು, ಕಿವಿ, ಮೂಗು ಮತ್ತು ಬಾಯಿಯ ಕೆಲಸಗಳು ಹಾಗೂ ಹೊಸ ಪದಗಳು ಮತ್ತು ದೃಷ್ಟಿ ಪದಗಳನ್ನು ಕಲಿಯೋಣ.',
    originalSourceText:
      'Two little eyes to look around.\nTwo little ears to hear any sound.\n\nOne little nose to smell and breathe.\nOne little mouth that likes to eat.\n\nHands to clap, legs to walk\nNose to smell, mouth to talk\nHead to move, eyes to see\nI have a little body that belongs to me.',
    stepByStepExplanation: [
      'Eyes look around and see everything bright.',
      'Ears hear any sound—birds, bells, and voices.',
      'Nose smells sweet flowers and breathes fresh air.',
      'Mouth likes to eat healthy food and talk kindly.',
      'Whole body works together and belongs to me!',
    ],
    simpleExplanation: 'Every part of our body has a special job. This page also highlights Sight words (one, to) and New words.',
    kannadaSupport: 'ಸುತ್ತಲೂ ನೋಡಲು ಎರಡು ಕಣ್ಣು, ಶಬ್ದ ಕೇಳಲು ಎರಡು ಕಿವಿ, ವಾಸನೆ ನೋಡಿ ಉಸಿರಾಡಲು ಒಂದು ಮೂಗು, ತಿನ್ನಲು ಮತ್ತು ಮಾತನಾಡಲು ಒಂದು ಬಾಯಿ ಇವೆ.',
    teacherAddedNote: 'Note to the teacher: While reciting, pause on "go..." and continue clapping. Write sight words (one, to) and new words on the board.',
    examplesFromTextbook: ['look around', 'hear any sound', 'smell and breathe', 'likes to eat', 'belongs to me'],
    keyTerms: ['hand', 'leg', 'head', 'eye', 'ear', 'nose', 'mouth', 'one', 'to'],
    image: pdfPageSlide(2, 'Eyes, Ears, Nose, Mouth, New Words & Sight Words'),
    images: [
      pdfPageSlide(2, 'Eyes, Ears, Nose, Mouth, New Words & Sight Words'),
      bigBookSlide(imgSenseOrgans, 'Two little eyes, ears, one nose & mouth'),
    ],
    interactiveActivity: {
      title: 'Point to Each Body Part',
      instructions: 'Touch your eyes, ears, nose, mouth, hands, legs, and head as the teacher sings each line.',
      instructionsKn: 'ಶಿಕ್ಷಕರು ಹಾಡಿದಂತೆ ಪ್ರತಿ ದೇಹದ ಭಾಗವನ್ನು ಮುಟ್ಟಿ ತೋರಿಸಿ.',
      activityKind: 'highlight_observe',
      prompts: ['Eyes to see', 'Ears to hear', 'Nose to smell and breathe'],
      expectedTakeaway: 'Eyes see, ears hear, nose smells & breathes, mouth eats & talks.',
    },
    singAlongLines: [
      { lineEn: 'Two little eyes to look around.', actionCueEn: 'Look left and right.', actionCueKn: 'ಎಡ-ಬಲ ನೋಡಿ.' },
      { lineEn: 'Two little ears to hear any sound.', actionCueEn: 'Cup hands behind ears.', actionCueKn: 'ಕಿವಿಯ ಬಳಿ ಕೈ ಹಿಡಿಯಿರಿ.' },
      { lineEn: 'One little nose to smell and breathe.', actionCueEn: 'Take a deep gentle breath.', actionCueKn: 'ಆಳವಾದ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ.' },
      { lineEn: 'One little mouth that likes to eat.', actionCueEn: 'Pretend to eat an apple.', actionCueKn: 'ಸೇಬು ತಿನ್ನುವ ಅಭಿನಯ ಮಾಡಿ.' },
      { lineEn: 'I have a little body that belongs to me.', actionCueEn: 'Hug yourself happily!', actionCueKn: 'ಸಂತೋಷದಿಂದ ನಿಮ್ಮನ್ನು ನೀವೇ ಅಪ್ಪಿಕೊಳ್ಳಿ!' },
    ],
    sightWordsList: [
      { word: 'one', meaningEn: 'The number 1 (a single thing)', meaningKn: 'ಒಂದು (1)', sentenceEn: 'I have one little nose.' },
      { word: 'to', meaningEn: 'Used before an action word (to see, to eat)', meaningKn: 'ಗೆ / ಮಾಡಲು', sentenceEn: 'I use my eyes to see.' },
    ],
    newWordsList: [
      { word: 'hand', meaningEn: 'Used to hold, clap, and wave', meaningKn: 'ಕೈ', sentenceEn: 'I clap with my hands.' },
      { word: 'leg', meaningEn: 'Used to stand, walk, and run', meaningKn: 'ಕಾಲು', sentenceEn: 'I walk with my legs.' },
      { word: 'head', meaningEn: 'The top part of our body', meaningKn: 'ತಲೆ', sentenceEn: 'One little head goes side to side.' },
      { word: 'eye', meaningEn: 'Helps us look around and see', meaningKn: 'ಕಣ್ಣು', sentenceEn: 'Two little eyes to look around.' },
      { word: 'ear', meaningEn: 'Helps us hear sounds', meaningKn: 'ಕಿವಿ', sentenceEn: 'Two little ears to hear any sound.' },
      { word: 'nose', meaningEn: 'Helps us smell and breathe', meaningKn: 'ಮೂಗು', sentenceEn: 'One little nose to smell and breathe.' },
      { word: 'mouth', meaningEn: 'Helps us eat and talk', meaningKn: 'ಬಾಯಿ', sentenceEn: 'One little mouth that likes to eat.' },
    ],
    questions: [
      mcq('tlh-p2-q1', 'Which body part helps us hear any sound?', 'ಶಬ್ದವನ್ನು ಕೇಳಲು ಯಾವ ಅಂಗ ಸಹಾಯ ಮಾಡುತ್ತದೆ?', ['Two little ears', 'One little nose', 'Two legs', 'Hands'], 'Two little ears', 'Two little ears hear any sound.', 'ಎರಡು ಪುಟ್ಟ ಕಿವಿಗಳು ಶಬ್ದ ಕೇಳಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ.', 2),
      mcq('tlh-p2-q2', 'What do we do with our one little nose?', 'ನಮ್ಮ ಒಂದು ಪುಟ್ಟ ಮೂಗಿನಿಂದ ಏನು ಮಾಡುತ್ತೇವೆ?', ['Smell and breathe', 'Clap', 'Walk', 'Read'], 'Smell and breathe', 'One little nose helps us smell and breathe.', 'ಮೂಗು ವಾಸನೆ ನೋಡಲು ಮತ್ತು ಉಸಿರಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.', 2),
      fill('tlh-p2-q3', 'One little mouth that likes to ____.', 'ತಿನ್ನಲು ಇಷ್ಟಪಡುವ ಒಂದು ಪುಟ್ಟ ಬಾಯಿ (____).', 'eat', 'One little mouth that likes to eat.', 'ತಿನ್ನಲು ಇಷ್ಟಪಡುವ ಬಾಯಿ (eat).', 2),
    ],
  },

  // PAGE 3
  {
    id: 'tlh-page-3',
    sceneNumber: 3,
    title: 'Page 3 · Parts of the Body Song',
    titleKn: 'ಪುಟ 3 · ದೇಹದ ಭಾಗಗಳ ಹಾಡು',
    sceneKind: 'stanza',
    sourcePage: 3,
    introduction: 'Sing "Head, shoulders, knees and toes" and touch each body part as you sing!',
    introductionKn: '"ಹೆಡ್, ಶೋಲ್ಡರ್ಸ್, ನೀಸ್ ಅಂಡ್ ಟೋಸ್" ಹಾಡುತ್ತಾ ಪ್ರತಿ ದೇಹದ ಭಾಗವನ್ನು ಮುಟ್ಟಿ!',
    originalSourceText:
      'Head, shoulders, knees and toes\nHead, shoulders, knees and toes\nAnd eyes and ears\nAnd mouth and nose\nHead, shoulders, knees and toes',
    stepByStepExplanation: [
      'Start slowly: touch your head, then shoulders, then knees, then toes.',
      'Point gently to your eyes, ears, mouth, and nose.',
      'Repeat faster for extra classroom fun!',
    ],
    simpleExplanation: 'An action song that helps children remember head, shoulders, knees, toes, eyes, ears, mouth, and nose.',
    kannadaSupport: 'ತಲೆ, ಭುಜಗಳು, ಮಂಡಿಗಳು ಮತ್ತು ಕಾಲ್ಬೆರಳುಗಳು — ಹಾಡುತ್ತಾ ಪ್ರತಿಯೊಂದನ್ನು ಮುಟ್ಟಿ ಅಭ್ಯಾಸ ಮಾಡಿ.',
    teacherAddedNote: 'Note to the teacher: As children sing, they touch the part of the body referred to. Repeat until every child knows the parts.',
    examplesFromTextbook: ['head', 'shoulders', 'knees', 'toes'],
    keyTerms: ['head', 'shoulders', 'knees', 'toes', 'eyes', 'ears', 'mouth', 'nose'],
    image: pdfPageSlide(3, 'Parts of the Body — Head, Shoulders, Knees and Toes'),
    images: [
      pdfPageSlide(3, 'Parts of the Body — Head, Shoulders, Knees and Toes'),
      bigBookSlide(imgBodyPartsDiagram, 'Head, shoulders, knees and toes!'),
    ],
    interactiveActivity: {
      title: 'Slow & Fast Song Game',
      instructions: 'Sing once very slowly, once normally, and once fast while touching every body part!',
      instructionsKn: 'ಒಮ್ಮೆ ನಿಧಾನವಾಗಿ, ಒಮ್ಮೆ ಸಾಮಾನ್ಯವಾಗಿ, ಒಮ್ಮೆ ವೇಗವಾಗಿ ಹಾಡಿ ಮತ್ತು ಭಾಗಗಳನ್ನು ಮುಟ್ಟಿ.',
      activityKind: 'read_aloud',
      prompts: ['Touch your head', 'Touch your shoulders', 'Touch knees and toes'],
      expectedTakeaway: 'Children identify body parts with speed and confidence.',
    },
    singAlongLines: [
      { lineEn: 'Head, shoulders, knees and toes', actionCueEn: 'Touch head → shoulders → knees → toes!', actionCueKn: 'ತಲೆ → ಭುಜ → ಮಂಡಿ → ಕಾಲ್ಬೆರಳು ಮುಟ್ಟಿ!' },
      { lineEn: 'And eyes and ears', actionCueEn: 'Point to eyes, then ears.', actionCueKn: 'ಕಣ್ಣು ಮತ್ತು ಕಿವಿ ತೋರಿಸಿ.' },
      { lineEn: 'And mouth and nose', actionCueEn: 'Point to mouth, then nose.', actionCueKn: 'ಬಾಯಿ ಮತ್ತು ಮೂಗು ತೋರಿಸಿ.' },
      { lineEn: 'Head, shoulders, knees and toes', actionCueEn: 'Finish with a big smile!', actionCueKn: 'ನಗುಮೊಗದಿಂದ ಮುಗಿಸಿ!' },
    ],
    questions: [
      mcq('tlh-p3-q1', 'Which body part comes right after "head" in the song?', 'ಹಾಡಿನಲ್ಲಿ "head" ನಂತರ ಯಾವ ಭಾಗ ಬರುತ್ತದೆ?', ['Shoulders', 'Toes', 'Nose', 'Ears'], 'Shoulders', 'Head, shoulders, knees and toes!', 'ಹಾಡಿನ ಕ್ರಮ: head, shoulders, knees, toes.', 3),
      tf('tlh-p3-q2', 'While singing, we should touch the body part we say.', 'ಹಾಡುವಾಗ ಹೇಳುವ ದೇಹದ ಭಾಗವನ್ನು ಮುಟ್ಟಬೇಕು.', 'True', 'Yes! Touching helps us remember each body part.', 'ಹೌದು! ಮುಟ್ಟಿ ಹಾಡುವುದರಿಂದ ಬೇಗ ನೆನಪಾಗುತ್ತದೆ.', 3),
      fill('tlh-p3-q3', 'Head, shoulders, ____ and toes.', 'Head, shoulders, ____ and toes.', 'knees', 'The song says: Head, shoulders, knees and toes.', 'ಹಾಡಿನ ಸರಿಯಾದ ಪದ knees (ಮಂಡಿಗಳು).', 3),
    ],
  },

  // PAGE 4
  {
    id: 'tlh-page-4',
    sceneNumber: 4,
    title: 'Page 4 · Let us speak (Repeat after the teacher)',
    titleKn: 'ಪುಟ 4 · ಮಾತನಾಡೋಣ (ಶಿಕ್ಷಕರ ನಂತರ ಹೇಳಿ)',
    sceneKind: 'concept',
    sourcePage: 4,
    introduction: 'Repeat each sentence aloud after the teacher and perform the matching action!',
    introductionKn: 'ಶಿಕ್ಷಕರು ಹೇಳಿದ ಪ್ರತಿ ವಾಕ್ಯವನ್ನು ಅಭಿನಯದೊಂದಿಗೆ ಪುನರಾವರ್ತಿಸಿ!',
    originalSourceText:
      'A. Repeat after the teacher\nTeacher: I clap with my hands.\nChildren: I ...\n\nI tap with my feet.\nI look with my eyes.\nI walk with my legs.',
    stepByStepExplanation: [
      'Teacher says: "I clap with my hands." Students repeat while clapping.',
      'Practice: "I tap with my feet." Students tap gently.',
      'Practice: "I look with my eyes." Students look around the class.',
      'Practice: "I walk with my legs." Students march in place.',
    ],
    simpleExplanation: 'Builds spoken English fluency using the simple sentence pattern "I ___ with my ___."',
    kannadaSupport: '"I ___ with my ___." ಮಾದರಿಯಲ್ಲಿ ಸರಳ ಇಂಗ್ಲಿಷ್ ವಾಕ್ಯಗಳನ್ನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳುವ ಅಭ್ಯಾಸ.',
    examplesFromTextbook: ['I clap with my hands.', 'I tap with my feet.', 'I look with my eyes.', 'I walk with my legs.'],
    keyTerms: ['clap', 'tap', 'look', 'walk', 'feet'],
    image: pdfPageSlide(4, 'Let us speak — Repeat after the teacher'),
    images: [
      pdfPageSlide(4, 'Let us speak — Repeat after the teacher'),
      bigBookSlide(imgHopJumpRhyme, 'Repeat the action sentences after the teacher!'),
    ],
    interactiveActivity: {
      title: 'Echo & Act',
      instructions: 'Teacher says one line aloud. The whole class echoes it together with actions!',
      instructionsKn: 'ಶಿಕ್ಷಕರು ಒಂದು ವಾಕ್ಯ ಹೇಳಲಿ; ಮಕ್ಕಳು ಒಟ್ಟಾಗಿ ಅಭಿನಯ ಸಹಿತ ಹೇಳಲಿ!',
      activityKind: 'read_aloud',
      prompts: ['I clap with my hands.', 'I tap with my feet.', 'I walk with my legs.'],
      expectedTakeaway: 'Fluently say simple action sentences about body parts.',
    },
    conversationHeading: 'Let Us Speak — Repeat After the Teacher',
    conversationHeadingKn: 'ಶಿಕ್ಷಕರ ನಂತರ ಪುನರಾವರ್ತಿಸಿ',
    conversationPrompts: [
      { id: 'tlh-p4-c1', questionEn: 'Repeat: "I clap with my hands."', questionKn: 'ಹೇಳಿ: ನಾನು ಕೈಗಳಿಂದ ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತೇನೆ.', starterEn: 'I clap with my ...', sampleAnswerEn: 'I clap with my hands.', sampleAnswerKn: 'ನಾನು ನನ್ನ ಕೈಗಳಿಂದ ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತೇನೆ.', actionCueEn: 'Clap hands!' },
      { id: 'tlh-p4-c2', questionEn: 'Repeat: "I tap with my feet."', questionKn: 'ಹೇಳಿ: ನಾನು ಪಾದಗಳಿಂದ ಟ್ಯಾಪ್ ಮಾಡುತ್ತೇನೆ.', starterEn: 'I tap with my ...', sampleAnswerEn: 'I tap with my feet.', sampleAnswerKn: 'ನಾನು ನನ್ನ ಪಾದಗಳಿಂದ ಟ್ಯಾಪ್ ಮಾಡುತ್ತೇನೆ.', actionCueEn: 'Tap feet!' },
      { id: 'tlh-p4-c3', questionEn: 'Repeat: "I look with my eyes."', questionKn: 'ಹೇಳಿ: ನಾನು ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇನೆ.', starterEn: 'I look with my ...', sampleAnswerEn: 'I look with my eyes.', sampleAnswerKn: 'ನಾನು ನನ್ನ ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇನೆ.', actionCueEn: 'Look around!' },
      { id: 'tlh-p4-c4', questionEn: 'Repeat: "I walk with my legs."', questionKn: 'ಹೇಳಿ: ನಾನು ಕಾಲುಗಳಿಂದ ನಡೆಯುತ್ತೇನೆ.', starterEn: 'I walk with my ...', sampleAnswerEn: 'I walk with my legs.', sampleAnswerKn: 'ನಾನು ನನ್ನ ಕಾಲುಗಳಿಂದ ನಡೆಯುತ್ತೇನೆ.', actionCueEn: 'March in place!' },
    ],
    questions: [
      mcq('tlh-p4-q1', 'Complete the sentence: I tap with my ____.', 'ವಾಕ್ಯ ಪೂರ್ಣಗೊಳಿಸಿ: I tap with my ____.', ['feet', 'ears', 'nose', 'mouth'], 'feet', 'We tap with our feet.', 'ನಾವು ಪಾದಗಳಿಂದ (feet) ಟ್ಯಾಪ್ ಮಾಡುತ್ತೇವೆ.', 4),
      mcq('tlh-p4-q2', 'I walk with my ____.', 'ನಾನು ನನ್ನ ____ ಗಳಿಂದ ನಡೆಯುತ್ತೇನೆ.', ['legs', 'eyes', 'head', 'hands'], 'legs', 'We walk with our legs.', 'ನಾವು ಕಾಲುಗಳಿಂದ (legs) ನಡೆಯುತ್ತೇವೆ.', 4),
      tf('tlh-p4-q3', '"I look with my eyes." is a correct sentence.', '"I look with my eyes." ಎಂಬುದು ಸರಿಯಾದ ವಾಕ್ಯ.', 'True', 'Yes! We look and see with our eyes.', 'ಹೌದು! ನಾವು ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇವೆ.', 4),
    ],
  },

  // PAGE 5
  {
    id: 'tlh-page-5',
    sceneNumber: 5,
    title: 'Page 5 · Talk in Pairs (This is / These are)',
    titleKn: 'ಪುಟ 5 · ಜೋಡಿಯಾಗಿ ಮಾತನಾಡಿ (This is / These are)',
    sceneKind: 'concept',
    sourcePage: 5,
    introduction: 'Read Nitin and Neha’s dialogue! Learn when to say "This is my..." and "These are my..."',
    introductionKn: 'ನಿತಿನ್ ಮತ್ತು ನೇಹಾ ಅವರ ಸಂಭಾಷಣೆ ಓದಿ "This is" ಮತ್ತು "These are" ಬಳಸುವುದನ್ನು ಕಲಿಯಿರಿ.',
    originalSourceText:
      'B. Talk in pairs\nNitin: What is this?\n  Neha: This is my nose.\nNeha: What are these?\n  Nitin: These are my shoulders.\nNitin: What is this?\n  Neha: This is my mouth.\nNeha: What are these?\n  Nitin: These are my ears.\nNeha: What are these?\n  Nitin: These are my hands.\nNitin: What are these?\n  Neha: These are my legs.',
    stepByStepExplanation: [
      'Use "This is" for ONE body part (nose, mouth, head).',
      'Use "These are" for TWO body parts (shoulders, ears, hands, legs).',
      'Pair up students so every child asks and answers one question!',
    ],
    simpleExplanation: 'One part → "What is this? This is my nose." Two parts → "What are these? These are my hands."',
    kannadaSupport: 'ಒಂದು ಭಾಗಕ್ಕೆ "This is my..." (nose, mouth) ಮತ್ತು ಎರಡು ಭಾಗಗಳಿಗೆ "These are my..." (ears, hands, legs, shoulders) ಬಳಸುತ್ತೇವೆ.',
    teacherAddedNote: 'Note to the teacher: Demonstrate actions first. Then let every child in class say one sentence in sequence.',
    examplesFromTextbook: ['This is my nose.', 'These are my shoulders.', 'These are my ears.', 'These are my hands.'],
    keyTerms: ['this is', 'these are', 'nose', 'shoulders', 'mouth', 'ears', 'hands', 'legs'],
    image: pdfPageSlide(5, 'Talk in pairs — Nitin and Neha'),
    images: [
      pdfPageSlide(5, 'Talk in pairs — Nitin and Neha'),
      bigBookSlide(imgGreetingsMorning, 'Ask & answer in pairs: This is / These are'),
    ],
    interactiveActivity: {
      title: 'Partner Q&A Circle',
      instructions: 'Turn to your partner! Point to one part and ask "What is this?" Point to two parts and ask "What are these?"',
      instructionsKn: 'ನಿಮ್ಮ ಗೆಳೆಯನತ್ತ ತಿರುಗಿ "What is this?" ಮತ್ತು "What are these?" ಎಂದು ಪ್ರಶ್ನೆ ಕೇಳಿ.',
      activityKind: 'read_aloud',
      prompts: ['What is this? — This is my nose.', 'What are these? — These are my ears.'],
      expectedTakeaway: 'Use "This is" for singular and "These are" for plural body parts.',
    },
    conversationHeading: 'Pair Practice — Nitin & Neha',
    conversationHeadingKn: 'ಜೋಡಿ ಅಭ್ಯಾಸ — ನಿತಿನ್ ಮತ್ತು ನೇಹಾ',
    conversationPrompts: [
      { id: 'tlh-p5-c1', questionEn: 'What is this? (Point to your nose)', questionKn: 'ಇದು ಏನು? (ಮೂಗನ್ನು ತೋರಿಸಿ)', starterEn: 'This is my ...', sampleAnswerEn: 'This is my nose.', sampleAnswerKn: 'ಇದು ನನ್ನ ಮೂಗು.', actionCueEn: 'Singular = This is' },
      { id: 'tlh-p5-c2', questionEn: 'What are these? (Show your hands)', questionKn: 'ಇವು ಏನು? (ಕೈಗಳನ್ನು ತೋರಿಸಿ)', starterEn: 'These are my ...', sampleAnswerEn: 'These are my hands.', sampleAnswerKn: 'ಇವು ನನ್ನ ಕೈಗಳು.', actionCueEn: 'Plural = These are' },
      { id: 'tlh-p5-c3', questionEn: 'What are these? (Touch your shoulders)', questionKn: 'ಇವು ಏನು? (ಭುಜಗಳನ್ನು ಮುಟ್ಟಿ)', starterEn: 'These are my ...', sampleAnswerEn: 'These are my shoulders.', sampleAnswerKn: 'ಇವು ನನ್ನ ಭುಜಗಳು.', actionCueEn: 'Two shoulders = These are' },
    ],
    questions: [
      mcq('tlh-p5-q1', '____ is my nose.', '____ ನನ್ನ ಮೂಗು.', ['This', 'These', 'Those', 'They'], 'This', 'We have one nose, so we say "This is my nose."', 'ಒಂದು ಮೂಗಿಗೆ "This is" ಬಳಸುತ್ತೇವೆ.', 5),
      mcq('tlh-p5-q2', '____ are my ears.', '____ ನನ್ನ ಕಿವಿಗಳು.', ['These', 'This', 'It', 'One'], 'These', 'We have two ears, so we say "These are my ears."', 'ಎರಡು ಕಿವಿಗಳಿಗೆ "These are" ಬಳಸುತ್ತೇವೆ.', 5),
      fill('tlh-p5-q3', 'These are my ____. (mouth / hands)', 'These are my ____.', 'hands', 'Hands is plural, so it goes with "These are".', 'hands ಬಹುವಚನ ಆಗಿರುವುದರಿಂದ These are ಜೊತೆ ಬರುತ್ತದೆ.', 5),
    ],
  },

  // PAGE 6
  {
    id: 'tlh-page-6',
    sceneNumber: 6,
    title: 'Page 6 · Match Body Parts with Pictures',
    titleKn: 'ಪುಟ 6 · ದೇಹದ ಭಾಗಗಳನ್ನು ಚಿತ್ರಗಳಿಗೆ ಹೊಂದಿಸಿ',
    sceneKind: 'reading',
    sourcePage: 6,
    introduction: 'Look closely at all 11 body part pictures and read each word aloud!',
    introductionKn: 'ಪುಟ 6 ರಲ್ಲಿರುವ 11 ದೇಹದ ಭಾಗಗಳ ಚಿತ್ರಗಳನ್ನು ನೋಡಿ ಪ್ರತಿ ಪದವನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದಿ!',
    originalSourceText:
      'Match the parts of the body with their pictures:\nHead · Nose · Eye · Ear · Cheek · Hand · Tongue · Arm · Mouth · Foot · Leg',
    stepByStepExplanation: [
      'Read each word aloud: Head, Nose, Eye, Ear, Cheek, Hand.',
      'Continue: Tongue, Arm, Mouth, Foot, Leg.',
      'Ask students to point to the matching part on their own body as they match each picture.',
    ],
    simpleExplanation: 'Connects spoken words with real pictures for 11 body parts including Cheek, Tongue, Arm, and Foot.',
    kannadaSupport: 'ತಲೆ, ಮೂಗು, ಕಣ್ಣು, ಕಿವಿ, ಕೆನ್ನೆ (cheek), ಕೈ, ನಾಲಿಗೆ (tongue), ತೋಳು (arm), ಬಾಯಿ, ಪಾದ (foot) ಮತ್ತು ಕಾಲು ಪದಗಳನ್ನು ಚಿತ್ರದೊಂದಿಗೆ ಹೊಂದಿಸಿ.',
    teacherAddedNote: 'Note to the teacher: Say aloud the parts of the body pointing to each picture. Let children repeat and point to their own body part.',
    examplesFromTextbook: ['Cheek', 'Tongue', 'Arm', 'Foot'],
    keyTerms: ['head', 'nose', 'eye', 'ear', 'cheek', 'hand', 'tongue', 'arm', 'mouth', 'foot', 'leg'],
    image: pdfPageSlide(6, 'Match the parts of the body with their pictures'),
    images: [
      pdfPageSlide(6, 'Match the parts of the body with their pictures'),
      bigBookSlide(imgBodyPartsDiagram, 'Parts of the body chart'),
    ],
    interactiveActivity: {
      title: 'Point & Match',
      instructions: 'Teacher names a body part from the list; students point to the picture AND touch it on themselves.',
      instructionsKn: 'ಶಿಕ್ಷಕರು ಹೆಸರು ಹೇಳಿದ ಭಾಗವನ್ನು ಚಿತ್ರದಲ್ಲಿ ಮತ್ತು ತಮ್ಮ ದೇಹದಲ್ಲಿ ತೋರಿಸಿ.',
      activityKind: 'highlight_observe',
      prompts: ['Point to your cheek', 'Point to your arm', 'Point to your foot'],
      expectedTakeaway: 'Recognize and match 11 body part words and pictures.',
    },
    questions: [
      mcq('tlh-p6-q1', 'Which body part is inside our mouth?', 'ನಮ್ಮ ಬಾಯಿಯ ಒಳಗೆ ಇರುವ ಭಾಗ ಯಾವುದು?', ['Tongue', 'Cheek', 'Arm', 'Foot'], 'Tongue', 'The tongue is inside our mouth and helps us taste.', 'ನಾಲಿಗೆ (tongue) ನಮ್ಮ ಬಾಯಿಯ ಒಳಗಿದೆ.', 6),
      mcq('tlh-p6-q2', 'Which word names the soft side of your face?', 'ಮುಖದ ಬದಿಯ ಭಾಗದ ಹೆಸರು ಏನು?', ['Cheek', 'Foot', 'Leg', 'Arm'], 'Cheek', 'Our cheeks are on both sides of our face.', 'ಕೆನ್ನೆ (cheek) ಮುಖದ ಬದಿಯಲ್ಲಿದೆ.', 6),
      tf('tlh-p6-q3', 'Foot and Leg are parts of our body.', 'Foot ಮತ್ತು Leg ನಮ್ಮ ದೇಹದ ಭಾಗಗಳು.', 'True', 'Yes! Foot and Leg are both parts of our body.', 'ಹೌದು! Foot ಮತ್ತು Leg ನಮ್ಮ ದೇಹದ ಭಾಗಗಳು.', 6),
    ],
  },

  // PAGE 7
  {
    id: 'tlh-page-7',
    sceneNumber: 7,
    title: 'Page 7 · Let us read (Sense Sentences)',
    titleKn: 'ಪುಟ 7 · ಓದೋಣ (ಜ್ಞಾನೇಂದ್ರಿಯಗಳ ವಾಕ್ಯಗಳು)',
    sceneKind: 'reading',
    sourcePage: 7,
    introduction: 'Look at the picture, read the word, then read the full sentence aloud!',
    introductionKn: 'ಚಿತ್ರ ನೋಡಿ, ಪದ ಓದಿ, ನಂತರ ಪೂರ್ಣ ವಾಕ್ಯವನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದಿ!',
    originalSourceText:
      'Let us read\nLook at the pictures. Read the word, then read the sentence.\n\nEyes — I see with my eyes.\nEars — I hear with my ears.\nNose — I smell with my nose.\nMouth — I eat with my mouth.\nSkin — I feel with my skin.',
    stepByStepExplanation: [
      'Point to the picture of Eyes → read "Eyes" → read "I see with my eyes."',
      'Read Ears → "I hear with my ears."',
      'Read Nose → "I smell with my nose."',
      'Read Mouth → "I eat with my mouth."',
      'Read Skin → "I feel with my skin."',
    ],
    simpleExplanation: 'Introduces all five reading sentences connecting each picture word to what it helps us do.',
    kannadaSupport: 'ನೋಡಲು ಕಣ್ಣು, ಕೇಳಲು ಕಿವಿ, ವಾಸನೆಗೆ ಮೂಗು, ತಿನ್ನಲು ಬಾಯಿ, ಸ್ಪರ್ಶ ಅನುಭವಿಸಲು ಚರ್ಮ (skin) ಸಹಾಯ ಮಾಡುತ್ತವೆ.',
    examplesFromTextbook: ['I see with my eyes.', 'I hear with my ears.', 'I smell with my nose.', 'I eat with my mouth.', 'I feel with my skin.'],
    keyTerms: ['eyes', 'ears', 'nose', 'mouth', 'skin', 'see', 'hear', 'smell', 'eat', 'feel'],
    image: pdfPageSlide(7, 'Let us read — Pictures, words & sentences'),
    images: [
      pdfPageSlide(7, 'Let us read — Pictures, words & sentences'),
      bigBookSlide(imgSenseOrgans, 'Five senses: see, hear, smell, eat & feel'),
    ],
    interactiveActivity: {
      title: 'Read-Aloud Sentence Chain',
      instructions: 'Pick 5 students—each reads one line while pointing to that picture!',
      instructionsKn: '5 ವಿದ್ಯಾರ್ಥಿಗಳು ತಲಾ ಒಂದು ಚಿತ್ರ ಮತ್ತು ವಾಕ್ಯವನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದಲಿ.',
      activityKind: 'read_aloud',
      prompts: ['I see with my eyes.', 'I hear with my ears.', 'I feel with my skin.'],
      expectedTakeaway: 'Read all five short sentences independently.',
    },
    questions: [
      mcq('tlh-p7-q1', 'I feel with my ____.', 'ನಾನು ನನ್ನ ____ ದಿಂದ ಅನುಭವಿಸುತ್ತೇನೆ.', ['skin', 'eyes', 'ears', 'mouth'], 'skin', 'We feel warm, cold, soft, and rough with our skin.', 'ನಾವು ಚರ್ಮದಿಂದ (skin) ಸ್ಪರ್ಶ ಅನುಭವಿಸುತ್ತೇವೆ.', 7),
      mcq('tlh-p7-q2', 'I smell with my ____.', 'ನಾನು ನನ್ನ ____ ನಿಂದ ವಾಸನೆ ನೋಡುತ್ತೇನೆ.', ['nose', 'skin', 'ears', 'eyes'], 'nose', 'I smell with my nose.', 'ನಾವು ಮೂಗಿನಿಂದ ವಾಸನೆ ನೋಡುತ್ತೇವೆ.', 7),
      fill('tlh-p7-q3', 'I ____ with my eyes.', 'ನಾನು ಕಣ್ಣುಗಳಿಂದ ____ (see).', 'see', 'I see with my eyes.', 'I see with my eyes.', 7),
    ],
  },

  // PAGE 8
  {
    id: 'tlh-page-8',
    sceneNumber: 8,
    title: 'Page 8 · Let us do (My Hand)',
    titleKn: 'ಪುಟ 8 · ಮಾಡೋಣ (ನನ್ನ ಕೈ ಚಿತ್ರ)',
    sceneKind: 'process',
    sourcePage: 8,
    introduction: 'A joyful hands-on craft activity: place your palm in the box, trace your hand, decorate it, and compare with a friend!',
    introductionKn: 'ನಿಮ್ಮ ಅಂಗೈಯನ್ನು ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ಇಟ್ಟು ರೇಖೆ ಎಳೆದು, ಬಣ್ಣಗಳಿಂದ ಅಲಂಕರಿಸಿ ಗೆಳೆಯರ ಚಿತ್ರದೊಂದಿಗೆ ಹೋಲಿಸಿ!',
    originalSourceText:
      'Let us do\nMy Hand\nPlace one palm in the centre of the box given below. With your other hand, draw an outline. Decorate the hand with colours, coloured paper bits, bindis or anything else.\n\nNow compare your drawing with your friend’s drawing.',
    stepByStepExplanation: [
      'Spread one palm flat in the middle of the box.',
      'Use your other hand with a pencil to trace slowly around every finger.',
      'Decorate your traced hand using colours, paper bits, or bindis.',
      'Compare sizes with your friend’s drawing—every hand is special!',
    ],
    simpleExplanation: 'Encourages fine motor control, creativity, and joyful comparison of hand sizes in the classroom.',
    kannadaSupport: 'ಅಂಗೈ ಅಚ್ಚು ಬಿಡಿಸಿ, ಬಣ್ಣ ಹಚ್ಚಿ ಮತ್ತು ಗೆಳೆಯರ ಕೈಯೊಂದಿಗೆ ಗಾತ್ರ ಹೋಲಿಸಿ ನೋಡುವ ಮೋಜಿನ ಚಟುವಟಿಕೆ.',
    examplesFromTextbook: ['palm', 'outline', 'decorate', 'compare'],
    keyTerms: ['palm', 'outline', 'colours', 'bindis', 'compare'],
    image: pdfPageSlide(8, 'Let us do — My Hand tracing & decoration'),
    images: [
      pdfPageSlide(8, 'Let us do — My Hand tracing & decoration'),
      bigBookSlide(imgAnandiPainting, 'Trace, colour & decorate your hand outline!'),
    ],
    interactiveActivity: {
      title: 'Count Your Fingers',
      instructions: 'After tracing your hand, count 1-2-3-4-5 fingers aloud on the drawing!',
      instructionsKn: 'ಕೈ ಚಿತ್ರದ ಮೇಲೆ 1 ರಿಂದ 5 ಬೆರಳುಗಳನ್ನು ಜೋರಾಗಿ ಎಣಿಸಿ!',
      activityKind: 'highlight_observe',
      prompts: ['Place your palm flat', 'Trace all 5 fingers', 'Compare with a friend'],
      expectedTakeaway: 'Every hand has 5 fingers and unique shape/size.',
    },
    questions: [
      mcq('tlh-p8-q1', 'What do we place in the centre of the box to draw our hand?', 'ನಮ್ಮ ಕೈ ಚಿತ್ರ ಬಿಡಿಸಲು ಪೆಟ್ಟಿಗೆಯ ಮಧ್ಯದಲ್ಲಿ ಏನನ್ನು ಇಡಬೇಕು?', ['One palm', 'One shoe', 'One book', 'One cup'], 'One palm', 'We place one palm flat in the centre and trace its outline.', 'ಅಂಗೈಯನ್ನು ಮಧ್ಯದಲ್ಲಿ ಇಟ್ಟು ರೇಖೆ ಎಳೆಯಬೇಕು.', 8),
      tf('tlh-p8-q2', 'We can decorate our hand drawing with colours or bindis.', 'ಕೈ ಚಿತ್ರವನ್ನು ಬಣ್ಣ ಅಥವಾ ಬಿಂದಿಗಳಿಂದ ಅಲಂಕರಿಸಬಹುದು.', 'True', 'Yes! Use colours, paper bits, or bindis.', 'ಹೌದು! ಬಣ್ಣ, ಕಾಗದದ ತುಂಡು ಅಥವಾ ಬಿಂದಿ ಬಳಸಬಹುದು.', 8),
      fill('tlh-p8-q3', 'Now ____ your drawing with your friend’s drawing.', 'ನಿಮ್ಮ ಚಿತ್ರವನ್ನು ಗೆಳೆಯರ ಚಿತ್ರದೊಂದಿಗೆ ____ (compare).', 'compare', 'Compare your hand size with your friend’s!', 'ಗೆಳೆಯರ ಚಿತ್ರದೊಂದಿಗೆ ಹೋಲಿಸಿ (compare).', 8),
    ],
  },

  // PAGE 9
  {
    id: 'tlh-page-9',
    sceneNumber: 9,
    title: 'Page 9 · Let us do (Washing Hands)',
    titleKn: 'ಪುಟ 9 · ಮಾಡೋಣ (ಕೈ ತೊಳೆಯುವ 4 ಹಂತಗಳು)',
    sceneKind: 'process',
    sourcePage: 9,
    introduction: 'Learn the 4 healthy steps to wash your hands clean before eating and after playing!',
    introductionKn: 'ಊಟದ ಮೊದಲು ಮತ್ತು ಆಟದ ನಂತರ ಕೈ ತೊಳೆಯುವ 4 ಆರೋಗ್ಯಕರ ಹಂತಗಳನ್ನು ಕಲಿಯೋಣ!',
    originalSourceText:
      'Let us do\nWashing Hands\n1. Open the tap or pour water on your hands.\n2. Rub soap on your hands.\n3. Wash between the fingers.\n4. Rinse your hands again.',
    stepByStepExplanation: [
      'Step 1: Wet your hands under the tap or pour clean water.',
      'Step 2: Apply soap and rub both palms together.',
      'Step 3: Scrub carefully between all fingers to remove germs.',
      'Step 4: Rinse your hands well with clean water.',
    ],
    simpleExplanation: 'Teaches a clear 4-step handwashing habit for healthy classroom routines.',
    kannadaSupport: '1. ನೀರು ಹಾಕಿ, 2. ಸೋಪು ಉಜ್ಜಿ, 3. ಬೆರಳುಗಳ ನಡುವೆ ತೊಳೆಯಿರಿ, 4. ಮತ್ತೆ ಶುದ್ಧ ನೀರಿನಿಂದ ತೊಳೆಯಿರಿ.',
    teacherAddedNote: 'Note to the teacher: Let the students listen to the instructions one by one and mime each step accordingly.',
    examplesFromTextbook: ['Open the tap', 'Rub soap', 'Wash between the fingers', 'Rinse your hands'],
    keyTerms: ['tap', 'water', 'soap', 'fingers', 'rinse'],
    image: pdfPageSlide(9, 'Washing Hands — 4 healthy steps'),
    images: [
      pdfPageSlide(9, 'Washing Hands — 4 healthy steps'),
      bigBookSlide(imgWashingHands, 'Four steps to clean hands!'),
    ],
    interactiveActivity: {
      title: 'Mime the 4 Steps',
      instructions: 'Teacher calls out Step 1, Step 2, Step 3, Step 4—students act out each handwashing move!',
      instructionsKn: 'ಹಂತ 1 ರಿಂದ 4 ರವರೆಗೆ ಹೇಳಿದಂತೆ ಕೈ ತೊಳೆಯುವ ಅಭಿನಯ ಮಾಡಿ!',
      activityKind: 'read_aloud',
      prompts: ['Step 1: Wet hands', 'Step 2: Rub soap', 'Step 3: Between fingers', 'Step 4: Rinse!'],
      expectedTakeaway: 'Follow the exact 4-step handwashing order every day.',
    },
    questions: [
      mcq('tlh-p9-q1', 'What do we do in Step 2 of washing hands?', 'ಕೈ ತೊಳೆಯುವ 2ನೇ ಹಂತದಲ್ಲಿ ಏನು ಮಾಡಬೇಕು?', ['Rub soap on your hands', 'Sleep', 'Eat food', 'Close your eyes'], 'Rub soap on your hands', 'Step 2 is: Rub soap on your hands.', '2ನೇ ಹಂತ: ಕೈಗೆ ಸೋಪು ಹಚ್ಚಿ ಉಜ್ಜುವುದು.', 9),
      mcq('tlh-p9-q2', 'What do we wash carefully in Step 3?', '3ನೇ ಹಂತದಲ್ಲಿ ಎಲ್ಲಿ ಚೆನ್ನಾಗಿ ತೊಳೆಯಬೇಕು?', ['Between the fingers', 'Only hair', 'Shoes', 'Bags'], 'Between the fingers', 'Wash between the fingers to remove germs!', 'ಬೆರಳುಗಳ ನಡುವೆ ಚೆನ್ನಾಗಿ ತೊಳೆಯಬೇಕು.', 9),
      tf('tlh-p9-q3', 'In Step 4, we rinse our hands again with water.', '4ನೇ ಹಂತದಲ್ಲಿ ಮತ್ತೆ ನೀರಿನಿಂದ ಕೈ ತೊಳೆಯಬೇಕು.', 'True', 'Yes! Rinse your hands again.', 'ಹೌದು! ಸೋಪು ಹೋಗುವಂತೆ ಮತ್ತೆ ನೀರಿನಿಂದ ತೊಳೆಯಿರಿ.', 9),
    ],
  },

  // PAGE 10
  {
    id: 'tlh-page-10',
    sceneNumber: 10,
    title: 'Page 10 · Alphabet Song & Let us write (Aa–Ff)',
    titleKn: 'ಪುಟ 10 · ಅಕ್ಷರಮಾಲೆ ಹಾಡು ಮತ್ತು ಬರವಣಿಗೆ (Aa–Ff)',
    sceneKind: 'stanza',
    sourcePage: 10,
    introduction: 'Sing the cheerful Alphabet Song together, then practice tracing capital & small letters Aa to Ff!',
    introductionKn: 'ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರಮಾಲೆ ಹಾಡನ್ನು ಹಾಡಿ, Aa ಯಿಂದ Ff ವರೆಗೆ ದೊಡ್ಡ ಮತ್ತು ಸಣ್ಣ ಅಕ್ಷರಗಳನ್ನು ಬರೆಯಿರಿ!',
    originalSourceText:
      'Alphabet song\nA B C D E F G   H I J K   L M N O P\nL M N O P   Q R S T   U V W X Y Z\nX Y Z, Sugar on bread\nNext day morning, come to me\nWe will learn the A B C...\nHappy, happy we shall be\nWhen we know the A B C....\n\nA. Write the letters: Aa  Bb  Cc  Dd  Ee  Ff',
    stepByStepExplanation: [
      'Sing the Alphabet Song slowly so children hear every letter name clearly.',
      'Clap along on "X Y Z, Sugar on bread!"',
      'Trace direction arrows in the air for Aa, Bb, Cc, Dd, Ee, Ff before writing.',
    ],
    simpleExplanation: 'Introduces the full A–Z song rhythm and guided stroke writing for the first 6 letters (Aa–Ff).',
    kannadaSupport: 'A–Z ಹಾಡನ್ನು ಲಯಬದ್ಧವಾಗಿ ಹಾಡಿ Aa, Bb, Cc, Dd, Ee, Ff ಅಕ್ಷರಗಳನ್ನು ದಿಕ್ಕುಗಳ ಪ್ರಕಾರ ಬರೆಯುವ ಅಭ್ಯಾಸ.',
    teacherAddedNote: 'Note to the teacher: Use letter flash cards to indicate stroke directions when tracing. Provide extra practice if needed.',
    examplesFromTextbook: ['Aa', 'Bb', 'Cc', 'Dd', 'Ee', 'Ff'],
    keyTerms: ['alphabet', 'sugar', 'bread', 'happy', 'Aa-Ff'],
    image: pdfPageSlide(10, 'Alphabet Song & Write Aa–Ff'),
    images: [
      pdfPageSlide(10, 'Alphabet Song & Write Aa–Ff'),
      bigBookSlide(imgAlphabetAf, 'Trace letters Aa, Bb, Cc, Dd, Ee, Ff'),
    ],
    interactiveActivity: {
      title: 'Air-Trace Aa to Ff',
      instructions: 'Sing the Alphabet Song, then trace big & small Aa–Ff in the air following the arrow directions.',
      instructionsKn: 'ಹಾಡುತ್ತಾ Aa ಯಿಂದ Ff ಅಕ್ಷರಗಳನ್ನು ಗಾಳಿಯಲ್ಲಿ ಬರೆದು ಅಭ್ಯಾಸ ಮಾಡಿ.',
      activityKind: 'read_aloud',
      prompts: ['Trace A a & B b', 'Trace C c & D d', 'Trace E e & F f'],
      expectedTakeaway: 'Sing A–Z fluently and form letters Aa–Ff correctly.',
    },
    singAlongLines: [
      { lineEn: 'A B C D E F G, H I J K L M N O P', actionCueEn: 'Clap in rhythm!', actionCueKn: 'ತಾಳಬದ್ಧವಾಗಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ!' },
      { lineEn: 'Q R S T, U V W X Y Z', actionCueEn: 'Wave both hands high!', actionCueKn: 'ಕೈಗಳನ್ನು ಮೇಲೆ ಬೀಸಿ!' },
      { lineEn: 'X Y Z, sugar on bread, next day morning come to me', actionCueEn: 'Smile and beckon friends!', actionCueKn: 'ನಗುತ್ತಾ ಗೆಳೆಯರನ್ನು ಕರೆಯಿರಿ!' },
      { lineEn: 'Happy, happy we shall be, when we know the A B C!', actionCueEn: 'Give a happy cheer!', actionCueKn: 'ಖುಷಿಯಿಂದ ಜೋರಾಗಿ ಹೇಳಿ!' },
    ],
    questions: [
      mcq('tlh-p10-q1', 'What comes in the song right after "X Y Z"?', 'ಹಾಡಿನಲ್ಲಿ "X Y Z" ನಂತರ ಏನು ಬರುತ್ತದೆ?', ['Sugar on bread', 'Water on hands', 'Tap on legs', 'Clap on eyes'], 'Sugar on bread', 'The song says: "X Y Z, Sugar on bread".', 'ಹಾಡಿನ ಸಾಲು: X Y Z, Sugar on bread.', 10),
      mcq('tlh-p10-q2', 'Which first 6 letters do we practise writing after the Alphabet Song?', 'ಅಕ್ಷರಮಾಲೆ ಹಾಡಿನ ನಂತರ ಯಾವ ಮೊದಲ 6 ಅಕ್ಷರಗಳನ್ನು ಬರೆಯುತ್ತೇವೆ?', ['Aa to Ff', 'Mm to Zz', 'Gg to Ll', 'Pp to Uu'], 'Aa to Ff', 'We practise tracing Aa, Bb, Cc, Dd, Ee, Ff.', 'ನಾವು Aa ಇಂದ Ff ವರೆಗೆ ಬರೆಯುವ ಅಭ್ಯಾಸ ಮಾಡುತ್ತೇವೆ.', 10),
      fill('tlh-p10-q3', 'Happy, ____ we shall be, when we know the A B C.', 'Happy, ____ we shall be.', 'happy', 'Happy, happy we shall be!', 'Happy, happy we shall be!', 10),
    ],
  },

  // PAGE 11
  {
    id: 'tlh-page-11',
    sceneNumber: 11,
    title: 'Page 11 · Phonics Song (a–m)',
    titleKn: 'ಪುಟ 11 · ಅಕ್ಷರ ಧ್ವನಿ ಹಾಡು (a–m)',
    sceneKind: 'stanza',
    sourcePage: 11,
    introduction: 'Sing the phonics sound song from "a is for ant" to "m is for mango"!',
    introductionKn: '"a" ಇಂದ "m" ವರೆಗಿನ ಪ್ರತಿಯೊಂದು ಅಕ್ಷರದ ಮೊದಲ ಧ್ವನಿಯನ್ನು ಹಾಡುತ್ತಾ ಕಲಿಯಿರಿ!',
    originalSourceText:
      'a is for ant · b is for bag · c is for cat · d is for dog\ne is for egg · f is for fish · g is for goat · h is for hut\ni is for ice-cube · j is for jug · k is for kite · l is for lion · m is for mango',
    stepByStepExplanation: [
      'Say each letter’s initial sound clearly: a.. a.. ant, b.. b.. bag.',
      'Point to the matching picture on Page 11 for every letter from a to m.',
      'Repeat tricky sounds gently (g for goat, h for hut, i for ice-cube).',
    ],
    simpleExplanation: 'Builds strong initial letter-sound awareness for the first half of the alphabet (a–m).',
    kannadaSupport: 'ಇರುವೆ (ant) ದಿಂದ ಮಾವಿನಹಣ್ಣು (mango) ವರೆಗೆ a–m ಅಕ್ಷರಗಳ ಧ್ವನಿ ಪರಿಚಯ.',
    examplesFromTextbook: ['ant', 'bag', 'cat', 'dog', 'egg', 'fish', 'goat', 'hut', 'ice-cube', 'jug', 'kite', 'lion', 'mango'],
    keyTerms: ['ant', 'bag', 'cat', 'dog', 'egg', 'fish', 'mango'],
    image: pdfPageSlide(11, 'Alphabet Phonics Song (a–m)'),
    images: [
      pdfPageSlide(11, 'Alphabet Phonics Song (a–m)'),
      bigBookSlide(imgCapS5AaLlWords, 'Alphabet picture words (Aa–Ll: Ant to Lion)'),
    ],
    interactiveActivity: {
      title: 'Point & Say Initial Sound (a–m)',
      instructions: 'Teacher points to a picture on Page 11; students shout the starting letter sound and word!',
      instructionsKn: 'ಪುಟ 11 ರ ಚಿತ್ರ ತೋರಿಸಿದಾಗ ಮೊದಲ ಧ್ವನಿ ಮತ್ತು ಪದವನ್ನು ಹೇಳಿ.',
      activityKind: 'read_aloud',
      prompts: ['a.. ant, b.. bag', 'c.. cat, d.. dog', 'l.. lion, m.. mango'],
      expectedTakeaway: 'Connect letters a–m to their beginning sounds.',
    },
    singAlongLines: [
      { lineEn: 'a is for ant, b is for bag, c is for cat', actionCueEn: 'Focus on the first sound!', actionCueKn: 'ಮೊದಲ ಧ್ವನಿಗೆ ಗಮನ ನೀಡಿ!' },
      { lineEn: 'd is for dog, e is for egg, f is for fish', actionCueEn: 'Swim like a fish!', actionCueKn: 'ಮೀನಿನಂತೆ ಈಜಿ!' },
      { lineEn: 'g is for goat, h is for hut, i is for ice-cube', actionCueEn: 'Shiver for ice-cube!', actionCueKn: 'ತಂಪಾದ ಐಸ್ ಅಭಿನಯ ಮಾಡಿ!' },
      { lineEn: 'j is for jug, k is for kite, l is for lion, m is for mango', actionCueEn: 'Roar softly like a lion!', actionCueKn: 'ಸಿಂಹದಂತೆ ಮೆಲ್ಲಗೆ ಗರ್ಜಿಸಿ!' },
    ],
    questions: [
      mcq('tlh-p11-q1', '"f" is for ____.', '"f" ಅಕ್ಷರಕ್ಕೆ ____.', ['fish', 'goat', 'bag', 'kite'], 'fish', 'f is for fish!', 'f ಇಂದ fish (ಮೀನು).', 11),
      mcq('tlh-p11-q2', 'Which fruit stands for the letter "m"?', '"m" ಅಕ್ಷರಕ್ಕೆ ಯಾವ ಹಣ್ಣು ಇದೆ?', ['mango', 'apple', 'orange', 'egg'], 'mango', 'm is for mango!', 'm ಇಂದ mango (ಮಾವಿನಹಣ್ಣು).', 11),
      fill('tlh-p11-q3', 'k is for ____.', 'k ಇಂದ ____ (kite).', 'kite', 'k is for kite!', 'k ಇಂದ kite (ಗಾಳಿಪಟ).', 11),
    ],
  },

  // PAGE 12
  {
    id: 'tlh-page-12',
    sceneNumber: 12,
    title: 'Page 12 · Phonics Song (n–z)',
    titleKn: 'ಪುಟ 12 · ಅಕ್ಷರ ಧ್ವನಿ ಹಾಡು (n–z)',
    sceneKind: 'stanza',
    sourcePage: 12,
    introduction: 'Finish singing the phonics song from "n is for nose" all the way to "z is for zebra"!',
    introductionKn: '"n" (nose) ನಿಂದ "z" (zebra) ವರೆಗಿನ ಅಕ್ಷರ ಧ್ವನಿ ಹಾಡನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ!',
    originalSourceText:
      'n is for nose · o is for orange · p is for parrot · q is for quilt · r is for rat\ns is for sun · t is for table · u is for umbrella · v is for van\nw is for well · x is for x-ray · y is for yarn · z is for zebra',
    stepByStepExplanation: [
      'Highlight the beginning sound of each word: n.. nose, o.. orange, p.. parrot.',
      'Practice tricky ending letters: v for van, w for well, x for x-ray, y for yarn, z for zebra.',
      'Have each child say one word aloud focusing on its initial sound!',
    ],
    simpleExplanation: 'Completes A–Z phonics sound recognition from n to z with clear picture words.',
    kannadaSupport: 'ಮೂಗು (nose) ದಿಂದ ಜೀಬ್ರಾ (zebra) ವರೆಗೆ n–z ಅಕ್ಷರಗಳ ಮೊದಲ ಧ್ವನಿಗಳ ಅಭ್ಯಾಸ.',
    teacherAddedNote: 'Note to the teacher: Draw attention to the initial sound of each word. Help every child say the word aloud.',
    examplesFromTextbook: ['nose', 'orange', 'parrot', 'quilt', 'sun', 'umbrella', 'van', 'zebra'],
    keyTerms: ['nose', 'orange', 'parrot', 'quilt', 'sun', 'umbrella', 'zebra'],
    image: pdfPageSlide(12, 'Alphabet Phonics Song (n–z)'),
    images: [
      pdfPageSlide(12, 'Alphabet Phonics Song (n–z)'),
      bigBookSlide(imgCapS5MmZzWords, 'Alphabet picture words (Mm–Zz: Monkey to Zebra)'),
    ],
    interactiveActivity: {
      title: 'Point & Say Initial Sound (n–z)',
      instructions: 'Say each picture word from nose to zebra aloud focusing on its starting sound.',
      instructionsKn: 'nose ನಿಂದ zebra ವರೆಗೆ ಮೊದಲ ಧ್ವನಿಯನ್ನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ.',
      activityKind: 'read_aloud',
      prompts: ['n.. nose, o.. orange', 'u.. umbrella, v.. van', 'z.. zebra'],
      expectedTakeaway: 'Connect letters n–z to their beginning sounds.',
    },
    singAlongLines: [
      { lineEn: 'n is for nose, o is for orange, p is for parrot', actionCueEn: 'Point to your nose!', actionCueKn: 'ಮೂಗನ್ನು ತೋರಿಸಿ!' },
      { lineEn: 'q is for quilt, r is for rat, s is for sun, t is for table', actionCueEn: 'Make a round sun!', actionCueKn: 'ದುಂಡನೆಯ ಸೂರ್ಯ ತೋರಿಸಿ!' },
      { lineEn: 'u is for umbrella, v is for van, w is for well', actionCueEn: 'Hold up a pretend umbrella!', actionCueKn: 'ಕೊಡೆ ಹಿಡಿದಂತೆ ಅಭಿನಯ ಮಾಡಿ!' },
      { lineEn: 'x is for x-ray, y is for yarn, z is for zebra', actionCueEn: 'Say zzz-zebra proudly!', actionCueKn: 'ಜೀಬ್ರಾ ಎಂದು ಜೋರಾಗಿ ಹೇಳಿ!' },
    ],
    questions: [
      mcq('tlh-p12-q1', 'Which word starts with the letter "u"?', '"u" ಅಕ್ಷರದಿಂದ ಶುರುವಾಗುವ ಪದ ಯಾವುದು?', ['umbrella', 'orange', 'zebra', 'rat'], 'umbrella', 'u is for umbrella!', 'u ಇಂದ umbrella (ಕೊಡೆ).', 12),
      mcq('tlh-p12-q2', '"p" is for ____.', '"p" ಅಕ್ಷರಕ್ಕೆ ____.', ['parrot', 'quilt', 'van', 'well'], 'parrot', 'p is for parrot!', 'p ಇಂದ parrot (ಗಿಳಿ).', 12),
      fill('tlh-p12-q3', 'z is for ____.', 'z ಇಂದ ____ (zebra).', 'zebra', 'z is for zebra!', 'z ಇಂದ zebra (ಜೀಬ್ರಾ).', 12),
    ],
  },

  // PAGE 13
  {
    id: 'tlh-page-13',
    sceneNumber: 13,
    title: 'Page 13 · Let us speak (Letter Sounds a–e)',
    titleKn: 'ಪುಟ 13 · ಮಾತನಾಡೋಣ (a–e ಅಕ್ಷರ ಧ್ವನಿಗಳು)',
    sceneKind: 'reading',
    sourcePage: 13,
    introduction: 'Read three picture words for each letter sound: a, b, c, d, and e!',
    introductionKn: 'a, b, c, d ಮತ್ತು e ಪ್ರತಿ ಅಕ್ಷರಕ್ಕೂ 3 ಚಿತ್ರ ಪದಗಳನ್ನು ಓದಿ ಮೊದಲ ಧ್ವನಿಯನ್ನು ಗುರುತಿಸಿ!',
    originalSourceText:
      'Letter sounds\na: axe · ant · arm\nb: bag · bee · boy\nc: cart · cap · cat\nd: den · door · dog\ne: egg · ear · elephant',
    stepByStepExplanation: [
      'Column a: axe, ant, arm — listen to the short /a/ sound!',
      'Column b: bag, bee, boy — lips pop gently for /b/.',
      'Column c: cart, cap, cat — crisp /k/ sound.',
      'Column d: den, door, dog — tongue taps lightly for /d/.',
      'Column e: egg, ear, elephant — listen closely to /e/.',
    ],
    simpleExplanation: 'Groups three familiar words under each starting letter (a, b, c, d, e) to strengthen phonics listening.',
    kannadaSupport: 'a–e ಅಕ್ಷರಗಳ ಅಡಿಯಲ್ಲಿರುವ 3-3 ಪದಗಳನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದಿ ಮೊದಲ ಧ್ವನಿ ವ್ಯತ್ಯಾಸ ಅರಿಯಿರಿ.',
    teacherAddedNote: 'Note to the teacher: Draw attention to the initial sound of each word. Help children say the words aloud focusing on the initial sound.',
    examplesFromTextbook: ['axe, ant, arm', 'bag, bee, boy', 'cart, cap, cat', 'den, door, dog', 'egg, ear, elephant'],
    keyTerms: ['axe', 'ant', 'bee', 'cart', 'cap', 'den', 'door', 'elephant'],
    image: pdfPageSlide(13, 'Letter sounds — a, b, c, d, e'),
    images: [
      pdfPageSlide(13, 'Letter sounds — a, b, c, d, e'),
      bigBookSlide(imgTlhS10SoundsAe, 'Beginning sounds a–e: axe/ant/arm, bag/bee/boy, cart/cap/cat, den/door/dog, egg/ear/elephant'),
    ],
    interactiveActivity: {
      title: 'Read Each Column Aloud',
      instructions: 'Read all three picture words in each column (a, b, c, d, e) listening to the same starting sound.',
      instructionsKn: 'ಪ್ರತಿ ಕಾಲಂನ ಮೂರು ಪದಗಳನ್ನು ಒಟ್ಟಿಗೆ ಓದಿ ಮೊದಲ ಧ್ವನಿ ಗುರುತಿಸಿ.',
      activityKind: 'read_aloud',
      prompts: ['a: axe, ant, arm', 'b: bag, bee, boy', 'e: egg, ear, elephant'],
      expectedTakeaway: 'Group familiar words by initial letter sounds a–e.',
    },
    conversationHeading: 'Say the Initial Sound Aloud — Page 13',
    conversationHeadingKn: 'ಮೊದಲ ಧ್ವನಿಯನ್ನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ — ಪುಟ 13',
    conversationPrompts: [
      { id: 'tlh-p13-c1', questionEn: 'Say the 3 words that start with "b".', questionKn: '"b" ನಿಂದ ಶುರುವಾಗುವ 3 ಪದಗಳನ್ನು ಹೇಳಿ.', starterEn: 'b is for ...', sampleAnswerEn: 'bag, bee, boy!', sampleAnswerKn: 'ಬ್ಯಾಗ್, ಜೇನುನೊಣ, ಹುಡುಗ!', actionCueEn: 'Emphasize /b/' },
      { id: 'tlh-p13-c2', questionEn: 'Say the 3 words that start with "c".', questionKn: '"c" ನಿಂದ ಶುರುವಾಗುವ 3 ಪದಗಳನ್ನು ಹೇಳಿ.', starterEn: 'c is for ...', sampleAnswerEn: 'cart, cap, cat!', sampleAnswerKn: 'ಬಂಡಿ, ಟೋಪಿ, ಬೆಕ್ಕು!', actionCueEn: 'Emphasize /k/' },
    ],
    questions: [
      mcq('tlh-p13-q1', 'Which group of words all start with "a"?', 'ಎಲ್ಲಾ ಪದಗಳೂ "a" ನಿಂದ ಶುರುವಾಗುವ ಗುಂಪು ಯಾವುದು?', ['axe, ant, arm', 'bag, bee, boy', 'den, door, dog', 'egg, ear, elephant'], 'axe, ant, arm', 'axe, ant, and arm all start with letter a!', 'axe, ant, arm ಎಲ್ಲವೂ a ನಿಂದ ಶುರುವಾಗುತ್ತವೆ.', 13),
      mcq('tlh-p13-q2', 'Which word starts with "d"?', '"d" ನಿಂದ ಶುರುವಾಗುವ ಪದ ಯಾವುದು?', ['den', 'cap', 'ant', 'bee'], 'den', 'den, door, and dog start with d.', 'den ಅಕ್ಷರ d ನಿಂದ ಶುರುವಾಗುತ್ತದೆ.', 13),
      fill('tlh-p13-q3', 'egg, ear, and ____ start with "e".', 'egg, ear ಮತ್ತು ____ "e" ನಿಂದ ಶುರುವಾಗುತ್ತವೆ.', 'elephant', 'e: egg, ear, elephant!', 'elephant (ಆನೆ) e ನಿಂದ ಶುರುವಾಗುತ್ತದೆ.', 13),
    ],
  },

  // PAGE 14
  {
    id: 'tlh-page-14',
    sceneNumber: 14,
    title: 'Page 14 · Find the Odd One Out',
    titleKn: 'ಪುಟ 14 · ಭಿನ್ನವಾದ ಪದವನ್ನು ಹುಡುಕಿ',
    sceneKind: 'reading',
    sourcePage: 14,
    introduction: 'Notice the initial sounds of the three words in each row and spot the odd one out!',
    introductionKn: 'ಪ್ರತಿ ಸಾಲಿನಲ್ಲಿರುವ ಮೂರು ಪದಗಳ ಮೊದಲ ಧ್ವನಿ ಗಮನಿಸಿ, ಭಿನ್ನವಾಗಿರುವ ಪದವನ್ನು ಗುರುತಿಸಿ!',
    originalSourceText:
      'Notice the initial sounds of the words in each row. Find the odd one out.\n\n1. bag · cap · balloon\n2. apple · ant · clock\n3. egg · dog · drum',
    stepByStepExplanation: [
      'Row 1: bag (/b/), cap (/c/), balloon (/b/) → "cap" is the odd one out!',
      'Row 2: apple (/a/), ant (/a/), clock (/c/) → "clock" is the odd one out!',
      'Row 3: egg (/e/), dog (/d/), drum (/d/) → "egg" is the odd one out!',
    ],
    simpleExplanation: 'Final phonics listening check where children spot which picture starts with a different letter sound.',
    kannadaSupport: 'ಸಾಲು 1: cap, ಸಾಲು 2: clock, ಸಾಲು 3: egg — ಇವು ಬೇರೆ ಧ್ವನಿಯಿಂದ ಶುರುವಾಗುವ ಭಿನ್ನ ಪದಗಳು.',
    teacherAddedNote: 'Note to the teacher: Provide regular and frequent practice of identifying initial sounds with classroom objects.',
    examplesFromTextbook: ['bag, cap, balloon → cap', 'apple, ant, clock → clock', 'egg, dog, drum → egg'],
    keyTerms: ['odd one out', 'bag', 'cap', 'balloon', 'apple', 'clock', 'egg', 'drum'],
    image: pdfPageSlide(14, 'Find the odd one out — Initial sounds'),
    images: [
      pdfPageSlide(14, 'Find the odd one out — Initial sounds'),
      bigBookSlide(imgPictureTime, 'Listen and spot the odd starting sound!'),
    ],
    interactiveActivity: {
      title: 'Initial Sound Detective',
      instructions: 'Say all three words in each row aloud, then clap when you hear the odd starting sound!',
      instructionsKn: 'ಮೂರು ಪದಗಳನ್ನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ, ಭಿನ್ನ ಧ್ವನಿ ಬಂದಾಗ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ!',
      activityKind: 'highlight_observe',
      prompts: ['Row 1: bag, cap, balloon', 'Row 2: apple, ant, clock', 'Row 3: egg, dog, drum'],
      expectedTakeaway: 'Spot different initial sounds accurately: cap, clock, egg.',
    },
    questions: [
      mcq('tlh-p14-q1', 'Row 1: Find the odd one out (bag · cap · balloon).', 'ಸಾಲು 1: ಭಿನ್ನವಾದುದು ಯಾವುದು (bag · cap · balloon)?', ['cap', 'bag', 'balloon'], 'cap', 'bag and balloon start with /b/; cap starts with /c/.', 'bag, balloon "b" ನಿಂದ; cap "c" ನಿಂದ ಶುರುವಾಗುತ್ತದೆ.', 14),
      mcq('tlh-p14-q2', 'Row 2: Find the odd one out (apple · ant · clock).', 'ಸಾಲು 2: ಭಿನ್ನವಾದುದು ಯಾವುದು (apple · ant · clock)?', ['clock', 'apple', 'ant'], 'clock', 'apple and ant start with /a/; clock starts with /c/.', 'apple, ant "a" ನಿಂದ; clock "c" ನಿಂದ ಶುರುವಾಗುತ್ತದೆ.', 14),
      mcq('tlh-p14-q3', 'Row 3: Find the odd one out (egg · dog · drum).', 'ಸಾಲು 3: ಭಿನ್ನವಾದುದು ಯಾವುದು (egg · dog · drum)?', ['egg', 'dog', 'drum'], 'egg', 'dog and drum start with /d/; egg starts with /e/.', 'dog, drum "d" ನಿಂದ; egg "e" ನಿಂದ ಶುರುವಾಗುತ್ತದೆ.', 14),
    ],
  },
];
