import type { SceneQuestion } from '../types/step4';
import { shuffleMcqOptions } from '../utils/optionShuffle';

function enMcq(
  id: string,
  prompt: string,
  promptKn: string,
  options: string[],
  correctAnswer: string,
  explanation: string,
  explanationKn: string,
  conceptTag: string,
  sourcePage: number
): SceneQuestion {
  return {
    id,
    format: 'multiple_choice',
    prompt,
    promptKn,
    instructions: 'Tap the best answer.',
    sourcePage,
    options: shuffleMcqOptions(options, correctAnswer, id),
    correctAnswer,
    explanation,
    explanationKn,
    conceptTag,
  };
}

function enTf(
  id: string,
  prompt: string,
  promptKn: string,
  correct: 'True' | 'False',
  explanation: string,
  explanationKn: string,
  conceptTag: string,
  sourcePage: number
): SceneQuestion {
  return {
    id,
    format: 'true_false',
    prompt,
    promptKn,
    instructions: 'Tap True or False.',
    sourcePage,
    options: ['True', 'False'],
    correctAnswer: correct,
    explanation,
    explanationKn,
    conceptTag,
  };
}

function enFill(
  id: string,
  prompt: string,
  promptKn: string,
  correctAnswer: string,
  acceptedAnswers: string[],
  explanation: string,
  explanationKn: string,
  conceptTag: string,
  sourcePage: number
): SceneQuestion {
  return {
    id,
    format: 'fill_in_blanks',
    prompt,
    promptKn,
    instructions: 'Type the missing word.',
    sourcePage,
    correctAnswer,
    acceptedAnswers,
    explanation,
    explanationKn,
    conceptTag,
  };
}

function enMatch(
  id: string,
  prompt: string,
  promptKn: string,
  matchPairs: Array<{ left: string; right: string }>,
  explanation: string,
  explanationKn: string,
  conceptTag: string,
  sourcePage: number
): SceneQuestion {
  return {
    id,
    format: 'match_following',
    prompt,
    promptKn,
    instructions: 'Match each pair from the dropdowns.',
    sourcePage,
    matchPairs,
    correctAnswer: 'matched',
    explanation,
    explanationKn,
    conceptTag,
  };
}

/**
 * Additional scenewise questions for ALL 72 Class 1 English scenes
 * so every scene tests 4 to 5 textbook-faithful concepts cleanly without duplicates.
 */
export const ENGLISH_SCENE_EXTRA_QUESTIONS: Record<string, SceneQuestion[]> = {
  // ---------------------------------------------------------------------------
  // 1. TWO LITTLE HANDS
  // ---------------------------------------------------------------------------
  'tlh-scene-1': [
    enMcq(
      'tlh-s1-q4',
      'What do two little eyes do in the poem?',
      'ಪದ್ಯದಲ್ಲಿ ಎರಡು ಪುಟ್ಟ ಕಣ್ಣುಗಳು ಏನು ಮಾಡುತ್ತವೆ?',
      ['Look around', 'Clap loud', 'Tap the floor', 'Go to sleep'],
      'Look around',
      'Two little eyes go look around!',
      'ಎರಡು ಪುಟ್ಟ ಕಣ್ಣುಗಳು ಸುತ್ತಲೂ ನೋಡುತ್ತವೆ (look around).',
      'Eyes action',
      2
    ),
    enTf(
      'tlh-s1-q5',
      'We have two little hands and two little legs.',
      'ನಮಗೆ ಎರಡು ಪುಟ್ಟ ಕೈಗಳು ಮತ್ತು ಎರಡು ಪುಟ್ಟ ಕಾಲುಗಳು ಇವೆ.',
      'True',
      'Yes! Two little hands to clap and two little legs to tap.',
      'ಹೌದು! ಚಪ್ಪಾಳೆ ತಟ್ಟಲು ಎರಡು ಕೈಗಳು ಮತ್ತು ಕುಣಿಯಲು ಎರಡು ಕಾಲುಗಳಿವೆ.',
      'Body count',
      2
    ),
  ],
  'tlh-scene-2': [
    enMcq(
      'tlh-s2-q4',
      'How many ears do we have to hear sounds?',
      'ಶಬ್ದಗಳನ್ನು ಕೇಳಲು ನಮಗೆ ಎಷ್ಟು ಕಿವಿಗಳಿವೆ?',
      ['Two', 'One', 'Four', 'Five'],
      'Two',
      'We have two little ears to hear any sound.',
      'ನಮಗೆ ಕೇಳಲು ಎರಡು ಪುಟ್ಟ ಕಿವಿಗಳಿವೆ.',
      'Ears count',
      3
    ),
    enTf(
      'tlh-s2-q5',
      'Our nose helps us smell flowers and tasty food.',
      'ನಮ್ಮ ಮೂಗು ಹೂವುಗಳ ಮತ್ತು ರುಚಿಕರ ಆಹಾರದ ವಾಸನೆ ಗ್ರಹಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      'True',
      'One little nose helps us smell and breathe.',
      'ಒಂದು ಪುಟ್ಟ ಮೂಗು ವಾಸನೆ ಗ್ರಹಿಸಲು ಮತ್ತು ಉಸಿರಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      'Sense of smell',
      3
    ),
  ],
  'tlh-scene-3': [
    enMcq(
      'tlh-s3-q4',
      'What do we use our mouth for besides eating?',
      'ತಿನ್ನುವುದರ ಜೊತೆಗೆ ನಾವು ಬಾಯಿಯಿಂದ ಏನು ಮಾಡುತ್ತೇವೆ?',
      ['Talk politely', 'Walk fast', 'Hear music', 'Smell roses'],
      'Talk politely',
      'Mouth to eat and mouth to talk!',
      'ಬಾಯಿಯು ತಿನ್ನಲು ಮತ್ತು ವಿನಯದಿಂದ ಮಾತನಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      'Body functions',
      4
    ),
    enFill(
      'tlh-s3-q5',
      'Hands to ____, legs to walk.',
      'ಕೈಗಳಿಂದ ____ (ಚಪ್ಪಾಳೆ), ಕಾಲುಗಳಿಂದ ನಡೆಯುವುದು.',
      'clap',
      ['clap'],
      'Hands to clap, legs to walk!',
      'ಕೈಗಳಿಂದ ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತೇವೆ (clap).',
      'Body rhyme',
      4
    ),
  ],
  'tlh-scene-4': [
    enMcq(
      'tlh-s4-q3',
      'Why should we wash our hands with soap before eating?',
      'ತಿನ್ನುವ ಮೊದಲು ಸಾಬೂನಿನಿಂದ ಏಕೆ ಕೈ ತೊಳೆಯಬೇಕು?',
      ['To remove tiny unseen germs', 'To make hands muddy', 'To waste water', 'To wet the table'],
      'To remove tiny unseen germs',
      'Soap washes away unseen germs so our tummy stays healthy.',
      'ಸೋಪು ಕಣ್ಣಿಗೆ ಕಾಣದ ರೋಗಾಣುಗಳನ್ನು ತೊಳೆದು ಹಾಕುತ್ತದೆ.',
      'Clean hygiene',
      8
    ),
    enFill(
      'tlh-s4-q4',
      'Step 1: Open the tap and wet your hands with clean ____.',
      'ಹಂತ 1: ನಲ್ಲಿ ತೆರೆದು ಶುದ್ಧ ____ ಕೈಗಳನ್ನು ಒದ್ದೆ ಮಾಡಿ.',
      'water',
      ['water'],
      'Wet hands with clean water before applying soap.',
      'ಸೋಪು ಹಚ್ಚುವ ಮೊದಲು ಶುದ್ಧ ನೀರಿನಿಂದ ಕೈ ಒದ್ದೆ ಮಾಡಬೇಕು.',
      'Handwashing step',
      8
    ),
    enTf(
      'tlh-s4-q5',
      'We should rub our palms, fingers, and nails well while washing hands.',
      'ಕೈ ತೊಳೆಯುವಾಗ ಅಂಗೈ, ಬೆರಳು ಮತ್ತು ಉಗುರುಗಳನ್ನು ಚೆನ್ನಾಗಿ ಉಜ್ಜಬೇಕು.',
      'True',
      'Yes! Rubbing all parts removes germs cleanly.',
      'ಹೌದು! ಎಲ್ಲಾ ಭಾಗಗಳನ್ನು ಉಜ್ಜಿ ತೊಳೆಯುವುದರಿಂದ ಕೈ ಸ್ವಚ್ಛವಾಗುತ್ತದೆ.',
      'Handwashing step',
      8
    ),
  ],
  'tlh-scene-5': [
    enMcq(
      'tlh-s5-q4',
      'Which letter starts the word "Egg"?',
      '"Egg" (ಮೊಟ್ಟೆ) ಪದ ಯಾವ ಅಕ್ಷರದಿಂದ ಶುರುವಾಗುತ್ತದೆ?',
      ['E', 'A', 'B', 'D'],
      'E',
      'E says /e/ as in Egg!',
      'E ಅಕ್ಷರದಿಂದ Egg ಶುರುವಾಗುತ್ತದೆ.',
      'Phonics E',
      9
    ),
    enMatch(
      'tlh-s5-q5',
      'Match each letter to its picture word from the scene:',
      'ಪ್ರತಿ ಅಕ್ಷರವನ್ನು ಅದರ ಚಿತ್ರ ಪದದೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'A', right: 'Apple' },
        { left: 'B', right: 'Ball' },
        { left: 'D', right: 'Dog' },
        { left: 'F', right: 'Frog' },
      ],
      'A–Apple, B–Ball, D–Dog, F–Frog!',
      'A–Apple, B–Ball, D–Dog, F–Frog!',
      'Phonics A–F',
      9
    ),
  ],
  'tlh-scene-p1': [
    enMcq(
      'tlh-p1-q2',
      'How many little hands do we wave in the warm-up activity?',
      'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆಯಲ್ಲಿ ನಾವು ಎಷ್ಟು ಪುಟ್ಟ ಕೈಗಳನ್ನು ಬೀಸುತ್ತೇವೆ?',
      ['Two', 'Three', 'Five', 'Ten'],
      'Two',
      'We count One, Two little hands and wave hello!',
      'ನಾವು ಒಂದು, ಎರಡು ಪುಟ್ಟ ಕೈಗಳನ್ನು ಎತ್ತಿ ಬೀಸುತ್ತೇವೆ.',
      'Warm-up counting',
      1
    ),
    enTf(
      'tlh-p1-q3',
      'The name of Unit 1 is "My Family and Me".',
      'ಘಟಕ 1 ರ ಹೆಸರು "My Family and Me" (ನನ್ನ ಕುಟುಂಬ ಮತ್ತು ನಾನು).',
      'True',
      'Yes! Unit 1 is "My Family and Me".',
      'ಹೌದು! ಘಟಕ 1 ರ ಹೆಸರು "My Family and Me".',
      'Unit title',
      1
    ),
    enFill(
      'tlh-p1-q4',
      'Look at your ____ little hands and wave them in the air!',
      'ನಿಮ್ಮ ____ (ಎರಡು) ಪುಟ್ಟ ಕೈಗಳನ್ನು ನೋಡಿ ಗಾಳಿಯಲ್ಲಿ ಬೀಸಿ!',
      'two',
      ['two', '2'],
      'Look at your two little hands!',
      'ಎರಡು (two) ಪುಟ್ಟ ಕೈಗಳನ್ನು ಬೀಸಿ.',
      'Sight word two',
      1
    ),
  ],
  'tlh-scene-p5': [
    enMcq(
      'tlh-p5-q2',
      'What do you say when someone asks "What do you do with your hands?"',
      '"What do you do with your hands?" ಎಂದರೆ ನೀವು ಏನು ಉತ್ತರಿಸುತ್ತೀರಿ?',
      ['I clap with my hands', 'I walk with my hands', 'I smell with my hands', 'I hear with my hands'],
      'I clap with my hands',
      'We clap and write with our hands!',
      'ನಾವು ಕೈಗಳಿಂದ ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತೇವೆ ಮತ್ತು ಬರೆಯುತ್ತೇವೆ.',
      'Action sentence',
      5
    ),
    enFill(
      'tlh-p5-q3',
      'Complete the sentence: "I ____ with my legs."',
      'ವಾಕ್ಯ ಪೂರ್ಣಗೊಳಿಸಿ: "I ____ with my legs."',
      'walk',
      ['walk', 'run'],
      'I walk with my legs!',
      'ನಾನು ಕಾಲುಗಳಿಂದ ನಡೆಯುತ್ತೇನೆ (walk).',
      'Legs action',
      5
    ),
    enTf(
      'tlh-p5-q4',
      'Practising full sentences like "I see with my eyes" helps us speak English clearly.',
      '"I see with my eyes" ನಂತಹ ಪೂರ್ಣ ವಾಕ್ಯಗಳ ಅಭ್ಯಾಸವು ಇಂಗ್ಲಿಷ್ ಮಾತನಾಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      'True',
      'Yes! Speaking complete sentences builds confidence.',
      'ಹೌದು! ಪೂರ್ಣ ವಾಕ್ಯ ಹೇಳುವುದರಿಂದ ಇಂಗ್ಲಿಷ್ ಸುಲಭವಾಗುತ್ತದೆ.',
      'Spoken English',
      5
    ),
  ],
  'tlh-scene-p6': [
    enMcq(
      'tlh-p6-q2',
      'Which of these body parts do we have TWO of?',
      'ನಮ್ಮ ದೇಹದಲ್ಲಿ ಎರಡು (Two) ಇರುವ ಭಾಗ ಯಾವುದು?',
      ['Eyes', 'Nose', 'Mouth', 'Head'],
      'Eyes',
      'We have two eyes, two ears, two hands, and two legs.',
      'ನಮಗೆ ಎರಡು ಕಣ್ಣುಗಳು (eyes), ಕಿವಿಗಳು, ಕೈಗಳು ಮತ್ತು ಕಾಲುಗಳಿವೆ.',
      'Count two',
      6
    ),
    enFill(
      'tlh-p6-q3',
      'Fill in the blank: "One ____, one nose, one mouth."',
      'ಬಿಟ್ಟ ಸ್ಥಳ ತುಂಬಿ: "One ____, one nose, one mouth."',
      'head',
      ['head'],
      'One head, one nose, one mouth!',
      'ಒಂದು ತಲೆ (head), ಒಂದು ಮೂಗು, ಒಂದು ಬಾಯಿ.',
      'Count one',
      6
    ),
    enTf(
      'tlh-p6-q4',
      'We can trace our hand outline by placing our palm flat on paper.',
      'ಕಾಗದದ ಮೇಲೆ ಅಂಗೈ ಇಟ್ಟು ಅದರ ಸುತ್ತ ಗೆರೆ ಎಳೆದು ಚಿತ್ರ ಬಿಡಿಸಬಹುದು.',
      'True',
      'Yes! Tracing our five fingers is a fun Page 6 activity.',
      'ಹೌದು! ಕಾಗದದ ಮೇಲೆ ಕೈ ಗುರುತು ಬಿಡಿಸುವುದು ಪುಟ 6 ರ ಚಟುವಟಿಕೆಯಾಗಿದೆ.',
      'Tracing skill',
      6
    ),
  ],
  'tlh-scene-p7': [
    enMcq(
      'tlh-p7-q2',
      'Which word rhymes with "wide"?',
      '"wide" ಪದಕ್ಕೆ ಪ್ರಾಸ ಪದ ಯಾವುದು?',
      ['side', 'walk', 'clap', 'eyes'],
      'side',
      'Wide and side end with the same -ide sound!',
      'wide ಮತ್ತು side ಒಂದೇ ಶಬ್ದದಿಂದ ಕೊನೆಗೊಳ್ಳುತ್ತವೆ.',
      'Rhyming pairs',
      7
    ),
    enMatch(
      'tlh-p7-q3',
      'Match each rhyming pair from Page 7:',
      'ಪುಟ 7 ರ ಪ್ರಾಸ ಪದಗಳನ್ನು ಹೊಂದಿಸಿ:',
      [
        { left: 'clap', right: 'tap' },
        { left: 'wide', right: 'side' },
        { left: 'around', right: 'sound' },
        { left: 'see', right: 'me' },
      ],
      'clap–tap, wide–side, around–sound, see–me!',
      'clap–tap, wide–side, around–sound, see–me!',
      'Rhyming words',
      7
    ),
    enTf(
      'tlh-p7-q4',
      'Rhyming words end with the same musical sound.',
      'ಪ್ರಾಸ ಪದಗಳು ಒಂದೇ ರೀತಿಯ ಶಬ್ದದಿಂದ ಕೊನೆಗೊಳ್ಳುತ್ತವೆ.',
      'True',
      'Yes! Like walk–talk and see–me.',
      'ಹೌದು! walk–talk ಮತ್ತು see–me ಪ್ರಾಸ ಪದಗಳಾಗಿವೆ.',
      'Rhyme concept',
      7
    ),
  ],
  'tlh-scene-parts': [
    enMcq(
      'tlh-parts-q2',
      'Which body part do we touch FIRST in "Head, shoulders, knees and toes"?',
      '"Head, shoulders, knees and toes" ಹಾಡಿನಲ್ಲಿ ನಾವು ಮೊದಲು ಯಾವ ಭಾಗ ಮುಟ್ಟುತ್ತೇವೆ?',
      ['Head', 'Toes', 'Knees', 'Shoulders'],
      'Head',
      'The song starts with "Head" and moves down to shoulders, knees, and toes!',
      'ಹಾಡು Head (ತಲೆ) ದಿಂದ ಶುರುವಾಗಿ ಕ್ರಮವಾಗಿ ಕೆಳಗೆ ಬರುತ್ತದೆ.',
      'Song order',
      15
    ),
    enFill(
      'tlh-parts-q3',
      'And eyes and ____, and mouth and nose!',
      'And eyes and ____ (ಕಿವಿಗಳು), and mouth and nose!',
      'ears',
      ['ears'],
      'And eyes and ears, and mouth and nose!',
      'ಕಣ್ಣು ಮತ್ತು ಕಿವಿಗಳು (ears), ಬಾಯಿ ಮತ್ತು ಮೂಗು!',
      'Song lyrics',
      15
    ),
    enTf(
      'tlh-parts-q4',
      'Toes are at the top of our head.',
      'ಕಾಲಿನ ಬೆರಳುಗಳು (toes) ನಮ್ಮ ತಲೆಯ ಮೇಲಿರುತ್ತವೆ.',
      'False',
      'False! Toes are on our feet at the bottom.',
      'ತಪ್ಪು! Toes (ಕಾಲಿನ ಬೆರಳುಗಳು) ಪಾದಗಳಲ್ಲಿರುತ್ತವೆ.',
      'Body position',
      15
    ),
  ],
  'tlh-scene-pairs': [
    enMcq(
      'tlh-pairs-q3',
      'Which sentence is right for ONE nose?',
      'ಒಂದು ಮೂಗಿಗೆ ಸರಿಯಾದ ವಾಕ್ಯ ಯಾವುದು?',
      ['This is my nose.', 'These are my nose.', 'This are my nose.', 'These is my nose.'],
      'This is my nose.',
      'Use "This is my..." for ONE body part!',
      'ಒಂದು ಭಾಗಕ್ಕೆ "This is my..." ಬಳಸುತ್ತೇವೆ.',
      'Singular grammar',
      17
    ),
    enFill(
      'tlh-pairs-q4',
      'Use "What ____ these?" when asking about TWO ears or shoulders.',
      'ಎರಡು ಕಿವಿ ಅಥವಾ ಭುಜಗಳ ಬಗ್ಗೆ ಕೇಳುವಾಗ "What ____ these?" ಎನ್ನುತ್ತೇವೆ.',
      'are',
      ['are'],
      'What are these? → These are my shoulders!',
      'ಬಹುವಚನಕ್ಕೆ "What are these?" ಬಳಸುತ್ತೇವೆ.',
      'Plural grammar',
      17
    ),
  ],
  'tlh-scene-palm': [
    enMcq(
      'tlh-palm-q2',
      'How should we keep our fingers on paper while tracing our palm?',
      'ಅಂಗೈ ಚಿತ್ರ ಬಿಡಿಸುವಾಗ ಬೆರಳುಗಳನ್ನು ಹೇಗೆ ಇಡಬೇಕು?',
      ['Spread 5 fingers gently flat on paper', 'Close fingers into a tight fist', 'Hold paper in the air', 'Hide the thumb'],
      'Spread 5 fingers gently flat on paper',
      'Spread all five fingers flat on the paper before tracing smoothly.',
      'ಐದೂ ಬೆರಳುಗಳನ್ನು ಕಾಗದದ ಮೇಲೆ ಅಗಲವಾಗಿ ಇಟ್ಟು ರೇಖೆ ಎಳೆಯಬೇಕು.',
      'Tracing posture',
      20
    ),
    enFill(
      'tlh-palm-q3',
      'Trace smoothly from your ____ to your little finger!',
      'ನಿಮ್ಮ ಹೆಬ್ಬೆರಳಿನಿಂದ (____) ಕಿರುಬೆರಳಿನವರೆಗೆ ರೇಖೆ ಎಳೆಯಿರಿ!',
      'thumb',
      ['thumb'],
      'Trace smoothly from your thumb to your little finger.',
      'ಹೆಬ್ಬೆರಳಿನಿಂದ (thumb) ಕಿರುಬೆರಳಿನವರೆಗೆ ಬಿಡಿಸಿ.',
      'Finger vocabulary',
      20
    ),
    enTf(
      'tlh-palm-q4',
      'We can decorate our traced hand outline with colours and paper bits.',
      'ಬಿಡಿಸಿದ ಕೈ ಚಿತ್ರವನ್ನು ಬಣ್ಣಗಳಿಂದ ಮತ್ತು ಕಾಗದದ ತುಂಡುಗಳಿಂದ ಅಲಂಕರಿಸಬಹುದು.',
      'True',
      'Yes! Decorating your traced hand is part of Page 8 My Hand craft!',
      'ಹೌದು! ಚಿತ್ರಕ್ಕೆ ಬಣ್ಣ ತುಂಬಿ ಅಲಂಕರಿಸಬಹುದು.',
      'Art craft',
      20
    ),
  ],
  'tlh-scene-az': [
    enMcq(
      'tlh-az-q2',
      'Which word starts with the /b/ sound?',
      '/b/ ಶಬ್ದದಿಂದ ಶುರುವಾಗುವ ಪದ ಯಾವುದು?',
      ['bag', 'ant', 'cap', 'dog'],
      'bag',
      '/b/ as in bag, bee, boy!',
      'b ಶಬ್ದದಿಂದ bag ಪದ ಶುರುವಾಗುತ್ತದೆ.',
      'Phonics b',
      24
    ),
    enMcq(
      'tlh-az-q3',
      'Find the ODD ONE OUT by starting letter: cap, cart, dog, cat',
      'ಬೇರೆ ಅಕ್ಷರದಿಂದ ಶುರುವಾಗುವ ಪದ ಗುರುತಿಸಿ: cap, cart, dog, cat',
      ['dog', 'cap', 'cart', 'cat'],
      'dog',
      '"dog" starts with d, while cap, cart, and cat start with c.',
      '"dog" d ಇಂದ ಶುರುವಾಗುತ್ತದೆ; ಉಳಿದವು c ಇಂದ ಶುರುವಾಗುತ್ತವೆ.',
      'Odd one out',
      24
    ),
    enFill(
      'tlh-az-q4',
      'Complete the rhyme: "X Y Z, Sugar on ____."',
      'ಪದ್ಯ ಪೂರ್ಣಗೊಳಿಸಿ: "X Y Z, Sugar on ____."',
      'bread',
      ['bread'],
      'X Y Z, Sugar on bread!',
      'X Y Z, Sugar on bread!',
      'Alphabet chant',
      24
    ),
  ],

  // ---------------------------------------------------------------------------
  // 2. GREETINGS
  // ---------------------------------------------------------------------------
  'grt-scene-1': [
    enMcq(
      'grt-s1-q4',
      'What do we say in the afternoon when the sun is high in the sky?',
      'ಮಧ್ಯಾಹ್ನ ಸೂರ್ಯ ನೆತ್ತಿಯ ಮೇಲಿರುವಾಗ ನಾವು ಏನು ಹೇಳುತ್ತೇವೆ?',
      ['Good Afternoon', 'Good Night', 'Good Morning', 'Goodbye'],
      'Good Afternoon',
      'In the afternoon, we greet everyone with "Good Afternoon!"',
      'ಮಧ್ಯಾಹ್ನದ ವೇಳೆ "Good Afternoon" ಎಂದು ಶುಭಾಶಯ ಕೋರುತ್ತೇವೆ.',
      'Afternoon greeting',
      10
    ),
    enMatch(
      'grt-s1-q5',
      'Match each time of day with the right English greeting:',
      'ದಿನದ ಸಮಯವನ್ನು ಸರಿಯಾದ ಇಂಗ್ಲಿಷ್ ಶುಭಾಶಯದೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'Sunrise (Morning)', right: 'Good Morning' },
        { left: 'Midday (Afternoon)', right: 'Good Afternoon' },
        { left: 'Sunset (Evening)', right: 'Good Evening' },
        { left: 'Bedtime (Night)', right: 'Good Night' },
      ],
      'Morning → Good Morning, Afternoon → Good Afternoon, Evening → Good Evening, Night → Good Night!',
      'ಸಮಯಕ್ಕೆ ತಕ್ಕ ಶುಭಾಶಯಗಳನ್ನು ಬಳಸಬೇಕು.',
      'Daily greetings',
      10
    ),
  ],
  'grt-scene-3': [
    enMcq(
      'grt-s3-q3',
      'What do we do right before "Shake your hand" in the rhyme?',
      '"Shake your hand" ಗಿಂತ ಮೊದಲು ಪದ್ಯದಲ್ಲಿ ಏನು ಮಾಡುತ್ತೇವೆ?',
      ['Dance a little, twist a little', 'Eat a mango', 'Sit on a mat', 'Read a book'],
      'Dance a little, twist a little',
      'Dance a little, twist a little, Shake your hand!',
      'ಪದ್ಯದ ಸಾಲು: Dance a little, twist a little, Shake your hand!',
      'Action rhyme',
      14
    ),
    enFill(
      'grt-s3-q4',
      'Hop a little, ____ a little, One, two, three.',
      'Hop a little, ____ (ಜಿಗಿಯಿರಿ) a little, One, two, three.',
      'jump',
      ['jump'],
      'Hop a little, jump a little, One, two, three!',
      'ಸ್ವಲ್ಪ ಕುಪ್ಪಳಿಸಿ, ಸ್ವಲ್ಪ ಜಿಗಿಯಿರಿ (jump)!',
      'Action verb jump',
      14
    ),
    enTf(
      'grt-s3-q5',
      'Before going to sleep in our bed, we yawn a little in the rhyme.',
      'ಪದ್ಯದ ಕೊನೆಯಲ್ಲಿ ಮಲಗುವ ಮೊದಲು ಆಕಳಿಸಿ (yawn) ನಿದ್ರಿಸುತ್ತೇವೆ.',
      'True',
      'Yawn a little, sleep a little, In your bed!',
      'ಹೌದು! "Yawn a little, sleep a little, In your bed!"',
      'Bedtime rhyme',
      14
    ),
  ],
  'grt-scene-p11': [
    enMcq(
      'grt-p11-q2',
      'Whom should we greet first thing in the morning at home?',
      'ಬೆಳಗ್ಗೆ ಮನೆಯಲ್ಲಿ ನಾವು ಮೊದಲು ಯಾರಿಗೆ ಶುಭಾಶಯ ಹೇಳಬೇಕು?',
      ['Parents and elders (Amma & Appa)', 'Only television', 'Strangers', 'Nobody'],
      'Parents and elders (Amma & Appa)',
      'Greet Amma, Appa, and elders warmly with "Good Morning!"',
      'ಬೆಳಗ್ಗೆ ಅಮ್ಮ, ಅಪ್ಪ ಮತ್ತು ಹಿರಿಯರಿಗೆ "Good Morning" ಹೇಳಬೇಕು.',
      'Home greeting',
      11
    ),
    enFill(
      'grt-p11-q3',
      'When entering class, we say "Good Morning, ____!"',
      'ತರಗತಿಗೆ ಬಂದಾಗ ಶಿಕ್ಷಕರಿಗೆ "Good Morning, ____!" ಎನ್ನುತ್ತೇವೆ.',
      'Teacher',
      ['teacher', 'Teacher'],
      'Say "Good Morning, Teacher!" when you enter class.',
      'ತರಗತಿಯಲ್ಲಿ "Good Morning, Teacher!" ಎನ್ನಬೇಕು.',
      'School greeting',
      11
    ),
    enTf(
      'grt-p11-q4',
      'We say "Hello, Friends!" when we meet our classmates.',
      'ನಮ್ಮ ಸಹಪಾಠಿಗಳನ್ನು ಭೇಟಿಯಾದಾಗ "Hello, Friends!" ಎಂದು ಹೇಳುತ್ತೇವೆ.',
      'True',
      'Yes! Greeting friends makes everyone feel happy and welcome.',
      'ಹೌದು! ಗೆಳೆಯರನ್ನು ನಗುಮೊಗದಿಂದ ಸ್ವಾಗತಿಸಬೇಕು.',
      'Friend greeting',
      11
    ),
  ],
  'grt-scene-p13': [
    enMcq(
      'grt-p13-q2',
      'What magic phrase do you use when you need someone’s attention politely?',
      'ಬೇರೆಯವರ ಗಮನ ಸೆಳೆಯಲು ವಿನಯದಿಂದ ಯಾವ ಪದ ಬಳಸಬೇಕು?',
      ['Excuse me', 'Go away', 'Move fast', 'Goodbye'],
      'Excuse me',
      'Say "Excuse me, may I pass?" politely.',
      '"Excuse me" ಎಂದು ವಿನಯದಿಂದ ಕೇಳಬೇಕು.',
      'Excuse me usage',
      13
    ),
    enFill(
      'grt-p13-q3',
      '"____ you very much!" when a friend shares a crayon with you.',
      'ಗೆಳೆಯರು ಬಣ್ಣದ ಪೆನ್ಸಿಲ್ ಹಂಚಿಕೊಂಡಾಗ "____ you very much!" ಎನ್ನುತ್ತೇವೆ.',
      'Thank',
      ['thank', 'Thank'],
      'Thank you very much!',
      'ಸಹಾಯ ಪಡೆದಾಗ "Thank you" ಹೇಳಬೇಕು.',
      'Thank you usage',
      13
    ),
    enTf(
      'grt-p13-q4',
      'Asking "May I come in, Teacher?" is a polite classroom habit.',
      '"May I come in, Teacher?" ಎಂದು ಕೇಳಿ ಒಳಬರುವುದು ಒಳ್ಳೆಯ ಶಾಲಾ ಅಭ್ಯಾಸವಾಗಿದೆ.',
      'True',
      'Yes! Always ask permission before entering the classroom.',
      'ಹೌದು! ಅನುಮತಿ ಕೇಳಿ ತರಗತಿ ಪ್ರವೇಶಿಸುವುದು ಉತ್ತಮ ನಡತೆ.',
      'Classroom manners',
      13
    ),
  ],
  'grt-scene-p15': [
    enMcq(
      'grt-p15-q2',
      'Which phonics animal starts with the letter G?',
      'G ಅಕ್ಷರದಿಂದ ಶುರುವಾಗುವ ಪ್ರಾಣಿ ಯಾವುದು?',
      ['Goat', 'Hat', 'Kite', 'Lion'],
      'Goat',
      'G is for Goat!',
      'G ಅಕ್ಷರದಿಂದ Goat (ಮೇಕೆ) ಶುರುವಾಗುತ್ತದೆ.',
      'Phonics G',
      15
    ),
    enMatch(
      'grt-p15-q3',
      'Match letters G–L with their picture words:',
      'G–L ಅಕ್ಷರಗಳನ್ನು ಅವುಗಳ ಪದಗಳೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'G', right: 'Goat' },
        { left: 'H', right: 'Hat' },
        { left: 'K', right: 'Kite' },
        { left: 'L', right: 'Lion' },
      ],
      'G–Goat, H–Hat, K–Kite, L–Lion!',
      'G–Goat, H–Hat, K–Kite, L–Lion!',
      'Phonics G–L',
      15
    ),
    enTf(
      'grt-p15-q4',
      '"Nod", "Bend", and "Stretch" are action words.',
      '"Nod", "Bend", ಮತ್ತು "Stretch" ಇವು ಕ್ರಿಯಾಪದಗಳಾಗಿವೆ (action words).',
      'True',
      'Yes! Action words show movements we can do with our body.',
      'ಹೌದು! ನಾವು ಮಾಡುವ ಚಲನೆಗಳನ್ನು ತೋರಿಸುವ ಪದಗಳೇ action words.',
      'Action words',
      15
    ),
  ],
  'grt-scene-play': [
    enMcq(
      'grt-play-q3',
      'What is Seema doing in the playground picture sentence?',
      'ಆಟದ ಮೈದಾನದ ಚಿತ್ರ ವಾಕ್ಯದಲ್ಲಿ ಸೀಮಾ ಏನು ಮಾಡುತ್ತಿದ್ದಾಳೆ?',
      ['Seema is running', 'Seema is sleeping', 'Seema is reading', 'Seema is cooking'],
      'Seema is running',
      'Seema is running happily across the playground!',
      'ಸೀಮಾ ಓಡುತ್ತಿದ್ದಾಳೆ (Seema is running).',
      'Action -ing',
      35
    ),
    enFill(
      'grt-play-q4',
      'Count the Hopscotch numbers in order: 1, 2, 3, 4, 5, ____, 7.',
      'ಕುಂಟೆಬಿಲ್ಲೆ ಸಂಖ್ಯೆಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ: 1, 2, 3, 4, 5, ____, 7.',
      '6',
      ['6', 'six'],
      'After 5 comes 6, then 7!',
      '5 ರ ನಂತರ 6, ಆಮೇಲೆ 7 ಬರುತ್ತದೆ.',
      'Hopscotch counting',
      35
    ),
  ],
  'grt-scene-cvc': [
    enMcq(
      'grt-cvc-q2',
      'Which vowel completes "p _ n" to make a writing tool?',
      '"p _ n" ಪದ ಪೂರ್ಣಗೊಳಿಸುವ ಸ್ವರಾಕ್ಷರ ಯಾವುದು?',
      ['e (pen)', 'a (pan)', 'o (pon)', 'u (pun)'],
      'e (pen)',
      'p + e + n = pen!',
      'p-e-n = pen (ಲೇಖನಿ).',
      'Vowel e',
      40
    ),
    enMcq(
      'grt-cvc-q3',
      'Which letter looks symmetrical (the same) when held up to a mirror?',
      'ಕನ್ನಡಿಯಲ್ಲಿ ನೋಡಿದಾಗ ಒಂದೇ ರೀತಿ ಕಾಣುವ ಅಕ್ಷರ ಯಾವುದು?',
      ['A', 'B', 'F', 'R'],
      'A',
      'Letters like A and H are symmetrical in a mirror!',
      'A ಮತ್ತು H ಅಕ್ಷರಗಳು ಕನ್ನಡಿಯಲ್ಲಿ ಅದೇ ರೀತಿ ಕಾಣುತ್ತವೆ.',
      'Mirror letters',
      40
    ),
    enFill(
      'grt-cvc-q4',
      'Complete the missing vowel for a pet that barks: d _ g (type the full word).',
      'ಬೊಗಳುವ ನಾಯಿಯ ಹೆಸರನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ: d _ g.',
      'dog',
      ['dog'],
      'd + o + g = dog!',
      'd-o-g = dog.',
      'Vowel o',
      40
    ),
  ],
  'grt-scene-my-family': [
    enTf(
      'grt-fam-q4',
      'In the "My family" song, we ask Mother, Father, Brother, and Sister to play, eat, and dance with us.',
      '"My family" ಹಾಡಿನಲ್ಲಿ ಅಮ್ಮ, ಅಪ್ಪ, ಅಣ್ಣ, ತಂಗಿಯರನ್ನು ಆಡಲು, ಊಟ ಮಾಡಲು ಮತ್ತು ನೃತ್ಯ ಮಾಡಲು ಕರೆಯುತ್ತೇವೆ.',
      'True',
      'Yes! A loving family plays, eats, dances, sings, and reads together.',
      'ಹೌದು! ಪ್ರೀತಿಯ ಕುಟುಂಬ ಒಟ್ಟಾಗಿ ಆಡಿ, ತಿಂದು, ನೃತ್ಯ ಮಾಡಿ, ಹಾಡಿ ಮತ್ತು ಓದುತ್ತದೆ.',
      'My family song',
      36
    ),
    enMcq(
      'grt-myfam-q4',
      'In the song "My family", whom do we ask to sing with us?',
      '"My family" ಹಾಡಿನಲ್ಲಿ ನಾವು ಯಾರನ್ನು ಹಾಡಲು ಕೇಳುತ್ತೇವೆ?',
      ['Grandmother', 'Driver', 'Shopkeeper', 'Chef'],
      'Grandmother',
      'Grandmother, grandmother, will you sing with me? Yes, I shall, yes, I shall!',
      'ಹಾಡಿನ ಸಾಲು: Grandmother, grandmother, will you sing with me?',
      'My family song',
      36
    ),
  ],
  'grt-scene-family': [
    enMcq(
      'grt-fam-q3',
      'Who built the cosy nest in "The sparrow family" story?',
      'ಗುಬ್ಬಚ್ಚಿ ಕುಟುಂಬದ ಕಥೆಯಲ್ಲಿ ಗೂಡು ಕಟ್ಟಿದವರು ಯಾರು?',
      ['Mama and Papa sparrow', 'A lion', 'A cap-seller', 'A frog'],
      'Mama and Papa sparrow',
      'Mama and Papa sparrow built a soft, warm nest for their eggs.',
      'ತಾಯಿ ಮತ್ತು ತಂದೆ ಗುಬ್ಬಚ್ಚಿ ಪುಟ್ಟ ಬೆಚ್ಚಗಿನ ಗೂಡನ್ನು ಕಟ್ಟಿದವು.',
      'Sparrow story',
      37
    ),
    enFill(
      'grt-fam-q5',
      'How many baby sparrows popped out of Mama Sparrow’s cosy nest? ____',
      'ತಾಯಿ ಗುಬ್ಬಚ್ಚಿಯ ಗೂಡಿನಿಂದ ಎಷ್ಟು ಪುಟ್ಟ ಮರಿಗಳು ಹೊರಬಂದವು? ____ (three)',
      'three',
      ['three', '3'],
      'Three little baby sparrows popped out of the three small eggs!',
      'ಮೂರು (three) ಪುಟ್ಟ ಗುಬ್ಬಚ್ಚಿ ಮರಿಗಳು ಹೊರಬಂದವು!',
      'Sparrow eggs',
      38
    ),
    enMcq(
      'grt-fam-q6',
      'Where did the baby sparrows fly when they grew bigger?',
      'ಮರಿ ಗುಬ್ಬಚ್ಚಿಗಳು ದೊಡ್ಡದಾದ ಮೇಲೆ ಎಲ್ಲಿಗೆ ಹಾರಿದವು?',
      ['Up into the big blue sky', 'Inside a bus', 'Under the bed', 'Into a pond'],
      'Up into the big blue sky',
      'One day, the baby sparrows hopped out of the nest and flew up into the big blue sky!',
      'ಮರಿ ಗುಬ್ಬಚ್ಚಿಗಳು ಗೂಡಿನಿಂದ ಹೊರಗೆ ಹಾರಿ ದೊಡ್ಡ ನೀಲಿ ಆಕಾಶಕ್ಕೆ ಹಾರಿದವು!',
      'Sparrow story',
      38
    ),
  ],
  'grt-scene-fm-water': [
    enMcq(
      'grt-fm-q3',
      'Which word begins with the /f/ sound like "Father"?',
      '"Father" ನಂತೆ /f/ ಶಬ್ದದಿಂದ ಶುರುವಾಗುವ ಪದ ಯಾವುದು?',
      ['Fish', 'Mug', 'Mat', 'Mouse'],
      'Fish',
      '/f/ as in father, fish, fan, fox!',
      'Fish ಮತ್ತು Fan /f/ ಶಬ್ದದಿಂದ ಶುರುವಾಗುತ್ತವೆ.',
      'Phonics f',
      55
    ),
    enTf(
      'grt-fm-q4',
      'It is okay to leave the bathroom tap running while brushing our teeth.',
      'ಹಲ್ಲುಜ್ಜುವಾಗ ಬಾತ್‌ರೂಮ್ ನಲ್ಲಿಯನ್ನು ತೆರೆದೇ ಬಿಡಬಹುದು.',
      'False',
      'False! Always close the tap when not using water so we save every drop.',
      'ತಪ್ಪು! ನೀರು ಬಳಸದಿದ್ದಾಗ ನಲ್ಲಿಯನ್ನು ಮುಚ್ಚಿ ನೀರನ್ನು ಉಳಿಸಬೇಕು.',
      'Water conservation',
      55
    ),
  ],

  // ---------------------------------------------------------------------------
  // 3. PICTURE TIME
  // ---------------------------------------------------------------------------
  'pt-scene-1': [
    enMcq(
      'pt-s1-q3',
      'What happened to the monkey that fell down from the tree?',
      'ಮರದಿಂದ ಕೆಳಗೆ ಬಿದ್ದ ಕೋತಿಗೆ ಏನಾಯಿತು?',
      ['It bumped its knee', 'It flew like a bird', 'It went to school', 'It ate an apple'],
      'It bumped its knee',
      'One fell down and bumped his knee!',
      'ಒಂದು ಕೋತಿ ಕೆಳಗೆ ಬಿದ್ದು ತನ್ನ ಮೊಣಕಾಲಿಗೆ ಪೆಟ್ಟು ಮಾಡಿಕೊಂಡಿತು.',
      'Poem event',
      27
    ),
    enFill(
      'pt-s1-q4',
      'When 1 monkey falls down from 5, there are ____ monkeys left.',
      '5 ಕೋತಿಗಳಲ್ಲಿ 1 ಬಿದ್ದರೆ ____ ಕೋತಿಗಳು ಉಳಿಯುತ್ತವೆ.',
      'four',
      ['four', '4'],
      '5 minus 1 leaves 4 monkeys!',
      '5 ರಲ್ಲಿ 1 ಹೋದರೆ 4 (four) ಉಳಿಯುತ್ತವೆ.',
      'Counting down',
      27
    ),
    enTf(
      'pt-s1-q5',
      'We should play safely so we do not hurt ourselves.',
      'ನಮಗೆ ಪೆಟ್ಟಾಗದಂತೆ ನಾವು ಸುರಕ್ಷಿತವಾಗಿ ಆಟವಾಡಬೇಕು.',
      'True',
      'Yes! Safe play keeps everyone happy.',
      'ಹೌದು! ಸುರಕ್ಷಿತ ಆಟವೇ ಉತ್ತಮ.',
      'Safety lesson',
      27
    ),
  ],
  'pt-scene-2': [
    enMcq(
      'pt-s2-q3',
      'Which animals climb tall green trees in the Picture Time scene?',
      'ಚಿತ್ರದಲ್ಲಿ ಎತ್ತರದ ಹಸಿರು ಮರಗಳನ್ನು ಹತ್ತುವ ಪ್ರಾಣಿಗಳು ಯಾವುವು?',
      ['Squirrels and monkeys', 'Ducks and fish', 'Cows and sheep', 'Frogs and crabs'],
      'Squirrels and monkeys',
      'Squirrels and monkeys love climbing tall green trees.',
      'ಅಳಿಲು ಮತ್ತು ಕೋತಿಗಳು ಎತ್ತರದ ಮರಗಳನ್ನು ಹತ್ತುತ್ತವೆ.',
      'Tree animals',
      29
    ),
    enFill(
      'pt-s2-q4',
      'Ducks swim happily in the cool blue ____.',
      'ಬಾತುಕೋಳಿಗಳು ತಂಪಾದ ನೀಲಿ ____ ನಲ್ಲಿ ಈಜುತ್ತವೆ.',
      'pond',
      ['pond', 'water'],
      'Ducks swim happily in the pond!',
      'ಬಾತುಕೋಳಿಗಳು ಕೊಳದಲ್ಲಿ (pond) ಈಜುತ್ತವೆ.',
      'Pond habitat',
      29
    ),
    enTf(
      'pt-s2-q5',
      'When all five little monkeys fell one by one, zero monkeys were left jumping on the tree.',
      'ಐದೂ ಕೋತಿಗಳು ಒಂದೊಂದಾಗಿ ಬಿದ್ದ ಮೇಲೆ ಮರದ ಮೇಲೆ ಒಂದೂ ಕೋತಿ ಉಳಿಯಲಿಲ್ಲ.',
      'True',
      '5, 4, 3, 2, 1 — no more monkeys jumping on the tree!',
      'ಹೌದು! ಐದರಿಂದ ಒಂದರವರೆಗೆ ಬಿದ್ದ ಮೇಲೆ ಮರದ ಮೇಲೆ ಕೋತಿಗಳಿರಲಿಲ್ಲ.',
      'Poem ending',
      27
    ),
  ],
  'pt-scene-p26': [
    enMcq(
      'pt-p26-q2',
      'Which of these share our outdoor world in Unit 2?',
      'ಘಟಕ 2 ರಲ್ಲಿ ನಮ್ಮ ಸುತ್ತಮುತ್ತಲಿನ ಪ್ರಕೃತಿಯಲ್ಲಿ ಕಾಣುವುವು ಯಾವುವು?',
      ['Trees, birds, animals, and ponds', 'Only computers', 'Only cars', 'Only chalk'],
      'Trees, birds, animals, and ponds',
      'Unit 2: Life Around Us celebrates trees, birds, animals, and ponds!',
      'ಮರಗಳು, ಹಕ್ಕಿಗಳು, ಪ್ರಾಣಿಗಳು ಮತ್ತು ಕೊಳಗಳು ನಮ್ಮ ಪ್ರಪಂಚವನ್ನು ಸುಂದರಗೊಳಿಸುತ್ತವೆ.',
      'Nature around us',
      26
    ),
    enTf(
      'pt-p26-q3',
      'Every living creature makes our world lively and colourful.',
      'ಪ್ರತಿಯೊಂದು ಜೀವಿಯೂ ನಮ್ಮ ಪ್ರಪಂಚವನ್ನು ಜೀವಂತವಾಗಿ ಮತ್ತು ಸುಂದರವಾಗಿರಿಸುತ್ತದೆ.',
      'True',
      'Yes! Birds, trees, and animals bring joy to nature.',
      'ಹೌದು! ಜೀವಿಗಳು ನಮ್ಮ ಪರಿಸರಕ್ಕೆ ಸೊಬಗು ತರುತ್ತವೆ.',
      'Care for life',
      26
    ),
    enFill(
      'pt-p26-q4',
      'The title of Unit 2 on Page 26 is "____ Around Us".',
      'ಪುಟ 26 ರ ಘಟಕ 2 ರ ಹೆಸರು "____ Around Us".',
      'Life',
      ['life', 'Life'],
      'Unit 2: Life Around Us!',
      'ಘಟಕ 2: Life Around Us (ನಮ್ಮ ಸುತ್ತಲಿನ ಜೀವಜಗತ್ತು).',
      'Unit title',
      26
    ),
  ],
  'pt-scene-p28': [
    enMcq(
      'pt-p28-q2',
      'Which number name comes right after THREE?',
      'THREE ನಂತರ ಬರುವ ಸಂಖ್ಯೆಯ ಹೆಸರು ಯಾವುದು?',
      ['Four', 'Two', 'One', 'Five'],
      'Four',
      '1 One, 2 Two, 3 Three, 4 Four, 5 Five!',
      'Three ಆದ ಮೇಲೆ Four ಬರುತ್ತದೆ.',
      'Number order',
      28
    ),
    enMatch(
      'pt-p28-q3',
      'Match each digit to its English number word:',
      'ಪ್ರತಿ ಅಂಕಿಯನ್ನು ಅದರ ಇಂಗ್ಲಿಷ್ ಸಂಖ್ಯಾ ಪದದೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: '1', right: 'One' },
        { left: '2', right: 'Two' },
        { left: '3', right: 'Three' },
        { left: '5', right: 'Five' },
      ],
      '1–One, 2–Two, 3–Three, 5–Five!',
      '1–One, 2–Two, 3–Three, 5–Five!',
      'Number words',
      28
    ),
    enTf(
      'pt-p28-q4',
      'The words "tree", "knee", and "three" share the same long /ee/ rhyming sound.',
      '"tree", "knee", ಮತ್ತು "three" ಪದಗಳು ಒಂದೇ /ee/ ಪ್ರಾಸ ಶಬ್ದ ಹೊಂದಿವೆ.',
      'True',
      'Yes! Tree, knee, and three rhyme together!',
      'ಹೌದು! ಇವು ಪ್ರಾಸ ಪದಗಳಾಗಿವೆ.',
      'Long /ee/ sound',
      28
    ),
  ],
  'pt-scene-p30': [
    enMcq(
      'pt-p30-q2',
      'Where do cows graze in the village picture?',
      'ಹಳ್ಳಿಯ ಚಿತ್ರದಲ್ಲಿ ಹಸುಗಳು ಎಲ್ಲಿ ಹುಲ್ಲು ಮೇಯುತ್ತವೆ?',
      ['On soft green grass', 'High in the clouds', 'Deep under water', 'Inside a desk'],
      'On soft green grass',
      'Cows graze on soft green grass in the meadow.',
      'ಹಸುಗಳು ಹಸಿರು ಹುಲ್ಲುಗಾವಲಿನಲ್ಲಿ ಮೇಯುತ್ತವೆ.',
      'Animal habitat',
      30
    ),
    enMatch(
      'pt-p30-q3',
      'Match each creature to where it lives or moves:',
      'ಪ್ರತಿಯೊಂದು ಜೀವಿಯನ್ನು ಅದು ವಾಸಿಸುವ/ಓಡಾಡುವ ಜಾಗದೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'Duck', right: 'Cool blue pond' },
        { left: 'Monkey', right: 'Tall green tree' },
        { left: 'Bird', right: 'Open blue sky' },
        { left: 'Cow', right: 'Green meadow' },
      ],
      'Duck–pond, Monkey–tree, Bird–sky, Cow–meadow!',
      'ಪ್ರಾಣಿ ಮತ್ತು ಪಕ್ಷಿಗಳ ಆವಾಸಸ್ಥಾನಗಳು.',
      'Habitats',
      30
    ),
    enTf(
      'pt-p30-q4',
      'Water animals like ducks and fish live near ponds and rivers.',
      'ಬಾತುಕೋಳಿ ಮತ್ತು ಮೀನಿನಂತಹ ಜಲಚರಗಳು ಕೊಳ ಮತ್ತು ನದಿಗಳ ಬಳಿ ವಾಸಿಸುತ್ತವೆ.',
      'True',
      'Yes! Ducks and fish love clean water.',
      'ಹೌದು! ಕೊಳ ಮತ್ತು ನದಿಗಳು ಅವುಗಳ ಮನೆಯಾಗಿವೆ.',
      'Water habitat',
      30
    ),
  ],
  'pt-scene-p31': [
    enMcq(
      'pt-p31-q2',
      'How do we begin a Picture Talk sentence on Page 31?',
      'ಪುಟ 31 ರಲ್ಲಿ ಚಿತ್ರದ ಬಗ್ಗೆ ಮಾತನಾಡುವಾಗ ವಾಕ್ಯವನ್ನು ಹೇಗೆ ಶುರು ಮಾಡುತ್ತೇವೆ?',
      ['I see...', 'Good Night...', 'Wash hands...', 'Throw caps...'],
      'I see...',
      'Begin with "I see five monkeys, one cow, two ducks..."!',
      '"I see..." ಎಂದು ಪ್ರಾರಂಭಿಸಿ ಚಿತ್ರವನ್ನು ವಿವರಿಸುತ್ತೇವೆ.',
      'Picture talk',
      31
    ),
    enFill(
      'pt-p31-q3',
      'To protect birds and animals, we should plant more ____.',
      'ಪಕ್ಷಿ ಮತ್ತು ಪ್ರಾಣಿಗಳನ್ನು ರಕ್ಷಿಸಲು ನಾವು ಹೆಚ್ಚು ____ (ಮರಗಳು) ನೆಡಬೇಕು.',
      'trees',
      ['trees', 'tree'],
      'Planting trees gives birds and monkeys safe homes!',
      'ಮರಗಳನ್ನು (trees) ನೆಡುವುದರಿಂದ ಪ್ರಾಣಿ–ಪಕ್ಷಿಗಳಿಗೆ ಆಶ್ರಯ ಸಿಗುತ್ತದೆ.',
      'Nature care',
      31
    ),
    enMcq(
      'pt-p31-q4',
      'In the Page 31 picture count, how many ducks are in the pond?',
      'ಪುಟ 31 ರ ಚಿತ್ರದ ಪ್ರಕಾರ ಕೊಳದಲ್ಲಿ ಎಷ್ಟು ಬಾತುಕೋಳಿಗಳಿವೆ?',
      ['Two ducks', 'Ten ducks', 'Zero ducks', 'Eight ducks'],
      'Two ducks',
      'I see five monkeys, one cow, and two ducks!',
      'ಚಿತ್ರದಲ್ಲಿ ಎರಡು ಬಾತುಕೋಳಿಗಳಿವೆ.',
      'Picture count',
      31
    ),
  ],
  'pt-scene-fish': [
    enMcq(
      'pt-fish-q3',
      'What did the child catch in the rhyme "One, two, three, four, five"?',
      '"One, two, three, four, five" ಹಾಡಿನಲ್ಲಿ ಮಗು ಏನನ್ನು ಹಿಡಿಯಿತು?',
      ['A fish alive', 'A red cap', 'A yellow banana', 'A cricket ball'],
      'A fish alive',
      'Once I caught a fish alive!',
      'ಒಮ್ಮೆ ನಾನು ಜೀವಂತ ಮೀನನ್ನು ಹಿಡಿದೆ (a fish alive).',
      'Fish rhyme',
      60
    ),
    enTf(
      'pt-fish-q4',
      'At the end of the poem, we let the little fish go gently back into the water.',
      'ಪದ್ಯದ ಕೊನೆಯಲ್ಲಿ ನಾವು ಪುಟ್ಟ ಮೀನನ್ನು ಮತ್ತೆ ನೀರಿಗೆ ಬಿಟ್ಟುಬಿಡುತ್ತೇವೆ.',
      'True',
      'Yes! "Then I let it go again" — kindness keeps the fish alive!',
      'ಹೌದು! ಮೀನನ್ನು ಮತ್ತೆ ನೀರಿಗೆ ಬಿಡುವುದು ದಯಾ ಗುಣ.',
      'Kindness to fish',
      60
    ),
  ],
  'pt-scene-rhyme-ten': [
    enMcq(
      'pt-rhyme10-q2',
      'Which word rhymes with "ten" and means a place where lions live?',
      '"ten" ಜೊತೆ ಪ್ರಾಸವಾಗುವ ಸಿಂಹದ ಗುಹೆಯನ್ನು ಸೂಚಿಸುವ ಪದ ಯಾವುದು?',
      ['den', 'pen', 'men', 'hen'],
      'den',
      'd + en = den (a lion’s home)!',
      'den ಎಂದರೆ ಸಿಂಹದ ಗುಹೆ.',
      '-en family',
      64
    ),
    enMcq(
      'pt-rhyme10-q3',
      'Which "-en" word do we write with?',
      'ಬರೆಯಲು ಬಳಸುವ "-en" ಪದ ಯಾವುದು?',
      ['pen', 'hen', 'den', 'men'],
      'pen',
      'p + en = pen!',
      'p-e-n = pen.',
      '-en family',
      64
    ),
    enTf(
      'pt-rhyme10-q4',
      'Lion, Monkey, Fish, Elephant, Frog, and Rabbit are all animals on the animal match list.',
      'Lion, Monkey, Fish, Elephant, Frog, ಮತ್ತು Rabbit ಇವೆಲ್ಲವೂ ಪ್ರಾಣಿ–ಹೆಸರುಗಳ ಪಟ್ಟಿಯಲ್ಲಿವೆ.',
      'True',
      'Yes! Practice saying all six animal names aloud.',
      'ಹೌದು! ಈ ಆರು ಪ್ರಾಣಿಗಳ ಹೆಸರುಗಳನ್ನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ.',
      'Animal names',
      64
    ),
  ],

  // ---------------------------------------------------------------------------
  // 4. THE CAP-SELLER AND THE MONKEYS
  // ---------------------------------------------------------------------------
  'cap-scene-1': [
    enMcq(
      'cap-s1-q3',
      'How did the cap-seller carry his many caps?',
      'ಟೋಪಿ ಮಾರುವವನು ತನ್ನ ಟೋಪಿಗಳನ್ನು ಹೇಗೆ ಹೊತ್ತುಕೊಂಡು ಹೋಗುತ್ತಿದ್ದನು?',
      ['In a basket on his head', 'In a bus', 'In a boat', 'Inside a pocket'],
      'In a basket on his head',
      'He carried many caps in a basket on his head!',
      'ಅವನು ತಲೆಯ ಮೇಲಿನ ಬುಟ್ಟಿಯಲ್ಲಿ ಹಲವು ಟೋಪಿಗಳನ್ನು ಹೊತ್ತುಕೊಂಡಿದ್ದನು!',
      'Story setting',
      34
    ),
    enTf(
      'cap-s1-q4',
      'One day, the cap-seller slept under a tree.',
      'ಒಂದು ದಿನ ಟೋಪಿ ಮಾರುವವನು ಮರದ ಕೆಳಗೆ ನಿದ್ದೆ ಹೋದನು.',
      'True',
      'Yes! One day, he slept under a tree.',
      'ಹೌದು! ಒಂದು ದಿನ ಅವನು ಮರದ ಕೆಳಗೆ ನಿದ್ದೆ ಹೋದನು.',
      'Story plot',
      34
    ),
    enMcq(
      'cap-s1-q5',
      'What is a man who sells caps called?',
      'ಟೋಪಿಗಳನ್ನು ಮಾರುವ ಮನುಷ್ಯನನ್ನು ಏನೆಂದು ಕರೆಯುತ್ತಾರೆ?',
      ['A cap-seller', 'A farmer', 'A driver', 'A pilot'],
      'A cap-seller',
      'Once there was a man who sold caps. He was a cap-seller.',
      'ಟೋಪಿ ಮಾರುವವನನ್ನು cap-seller ಎನ್ನುತ್ತಾರೆ!',
      'Story vocabulary',
      34
    ),
  ],
  'cap-scene-2': [
    enMcq(
      'cap-s2-q3',
      'How did the basket look when the cap-seller woke up?',
      'ಟೋಪಿ ಮಾರುವವನು ಎಚ್ಚರವಾದಾಗ ಬುಟ್ಟಿ ಹೇಗಿತ್ತು?',
      ['Empty', 'Full of mangoes', 'Full of books', 'Broken'],
      'Empty',
      'When he woke up, he saw the basket was empty!',
      'ಅವನು ಎಚ್ಚರವಾದಾಗ ಬುಟ್ಟಿ ಖಾಲಿಯಾಗಿತ್ತು (Empty)!',
      'Character reaction',
      35
    ),
    enFill(
      'cap-s2-q4',
      'Where did the monkeys live? On the ____.',
      'ಕೋತಿಗಳು ಎಲ್ಲಿ ವಾಸವಾಗಿದ್ದವು? ____ (tree) ಮೇಲೆ.',
      'tree',
      ['tree', 'the tree'],
      'There were monkeys on the tree!',
      'ಕೋತಿಗಳು ಮರದ (tree) ಮೇಲಿದ್ದವು.',
      'Story location',
      35
    ),
    enMcq(
      'cap-s2-q5',
      'What did the cap-seller see when he looked around and above?',
      'ಸುತ್ತಲೂ ಮತ್ತು ಮೇಲೆ ನೋಡಿದಾಗ ಟೋಪಿ ಮಾರುವವನಿಗೆ ಏನು ಕಾಣಿಸಿತು?',
      ['The monkeys were wearing his caps', 'Apples falling from the tree', 'Ducks swimming in a pond', 'Clouds raining snow'],
      'The monkeys were wearing his caps',
      'He looked around and above — the monkeys were wearing his caps!',
      'ಮೇಲೆ ನೋಡಿದಾಗ ಕೋತಿಗಳು ಅವನ ಟೋಪಿಗಳನ್ನು ಧರಿಸಿದ್ದವು!',
      'Observation',
      35
    ),
  ],
  'cap-scene-3': [
    enMcq(
      'cap-s3-q3',
      'What did the monkeys do when the cap-seller scratched his head?',
      'ಟೋಪಿ ವ್ಯಾಪಾರಿ ತಲೆ ಕೆರೆದುಕೊಂಡಾಗ ಕೋತಿಗಳು ಏನು ಮಾಡಿದವು?',
      ['The monkeys did the same', 'They ran away to the pond', 'They went to sleep', 'They hid the basket'],
      'The monkeys did the same',
      'The cap-seller scratched his head. The monkeys did the same!',
      'ಕೋತಿಗಳೂ ಸಹ ಅವನಂತೆಯೇ ಮಾಡಿದವು.',
      'Imitation clue',
      36
    ),
    enTf(
      'cap-s3-q4',
      'The cap-seller threw stones at the monkeys to get his caps back.',
      'ಟೋಪಿಗಳನ್ನು ವಾಪಸ್ ಪಡೆಯಲು ವ್ಯಾಪಾರಿ ಕೋತಿಗಳಿಗೆ ಕಲ್ಲು ಹೊಡೆದನು.',
      'False',
      'False! He had an idea and threw his own cap into the empty basket.',
      'ತಪ್ಪು! ಅವನು ಕಲ್ಲು ಹೊಡೆಯದೆ ತನ್ನ ಟೋಪಿಯನ್ನು ಖಾಲಿ ಬುಟ್ಟಿಗೆ ಎಸೆದನು.',
      'Wise thinking',
      36
    ),
    enMcq(
      'cap-s3-q5',
      'What idea did the cap-seller have when the monkeys copied him?',
      'ಕೋತಿಗಳು ಅನುಕರಿಸುವುದನ್ನು ನೋಡಿದ ಮೇಲೆ ಟೋಪಿ ಮಾರುವವನಿಗೆ ಬಂದ ಉಪಾಯ ಏನು?',
      ['He took off his cap and threw it into the empty basket', 'He climbed up the tree fast', 'He went back to sleep again', 'He shouted loudly at night'],
      'He took off his cap and threw it into the empty basket',
      'He took off his cap and threw it into the empty basket!',
      'ಅವನು ತನ್ನ ಟೋಪಿಯನ್ನು ತೆಗೆದು ಖಾಲಿ ಬುಟ್ಟಿಗೆ ಎಸೆದನು!',
      'Clever plan',
      36
    ),
  ],
  'cap-scene-4': [
    enMcq(
      'cap-s4-q3',
      'How did the cap-seller go away at the end of the story?',
      'ಕಥೆಯ ಕೊನೆಯಲ್ಲಿ ಟೋಪಿ ಮಾರುವವನು ಹೇಗೆ ಹೊರಟನು?',
      ['Happily', 'Angrily', 'Crying', 'Sleepily'],
      'Happily',
      'The cap-seller got all his caps back and went away happily!',
      'ಅವನು ತನ್ನೆಲ್ಲಾ ಟೋಪಿಗಳನ್ನು ಮರಳಿ ಪಡೆದು ಸಂತೋಷದಿಂದ (Happily) ಹೊರಟನು.',
      'Story ending',
      37
    ),
    enFill(
      'cap-s4-q4',
      'The cap-seller got all his ____ back and went away happily.',
      'ಟೋಪಿ ಮಾರುವವನಿಗೆ ತನ್ನೆಲ್ಲಾ ____ (caps) ಮರಳಿ ಸಿಕ್ಕವು.',
      'caps',
      ['caps', 'cap'],
      'The cap-seller got all his caps back and went away happily.',
      'ಅವನಿಗೆ ತನ್ನೆಲ್ಲಾ ಟೋಪಿಗಳು (caps) ಮರಳಿ ಸಿಕ್ಕವು.',
      'Happy ending',
      37
    ),
    enTf(
      'cap-s4-q5',
      'The monkeys also did the same and threw the caps back into the basket.',
      'ಕೋತಿಗಳೂ ಹಾಗೇ ಮಾಡಿ ಟೋಪಿಗಳನ್ನು ಬುಟ್ಟಿಗೆ ಎಸೆದವು.',
      'True',
      'True! The monkeys also did the same and he got all his caps back.',
      'ಸರಿ! ಕೋತಿಗಳೂ ಅವನಂತೆಯೇ ಟೋಪಿಗಳನ್ನು ಎಸೆದವು.',
      'Story climax',
      37
    ),
  ],
  'cap-scene-p38': [
    enMcq(
      'cap-p38-q2',
      'What happened RIGHT AFTER the cap-seller woke up and saw the monkeys wearing caps?',
      'ಕೋತಿಗಳು ಟೋಪಿ ಹಾಕಿಕೊಂಡಿರುವುದನ್ನು ನೋಡಿದ ನಂತರ ವ್ಯಾಪಾರಿ ಏನು ಮಾಡಿದನು?',
      ['He shook his fist and then threw his own cap down', 'He climbed the tree too', 'He went back to sleep', 'He bought new bananas'],
      'He shook his fist and then threw his own cap down',
      'First he slept → Monkeys took caps → He threw his cap → Monkeys copied him!',
      'ಮೊದಲು ಮುಷ್ಟಿ ತೋರಿಸಿ ನಂತರ ತನ್ನ ಟೋಪಿಯನ್ನು ಕೆಳಗೆ ಎಸೆದನು.',
      'Story sequence',
      38
    ),
    enMcq(
      'cap-p38-q3',
      'Which event happened LAST in the story?',
      'ಕಥೆಯಲ್ಲಿ ಕೊನೆಯಲ್ಲಿ ನಡೆದ ಘಟನೆ ಯಾವುದು?',
      ['Monkeys threw all caps down and he collected them', 'He sat under the tree', 'Monkeys climbed down quietly', 'He felt tired in the hot sun'],
      'Monkeys threw all caps down and he collected them',
      'At the end, all the caps landed on the ground and went back into his basket.',
      'ಕೊನೆಯಲ್ಲಿ ಕೋತಿಗಳು ಟೋಪಿಗಳನ್ನು ಕೆಳಗೆ ಎಸೆದವು ಮತ್ತು ವ್ಯಾಪಾರಿ ಅವುಗಳನ್ನು ಸಂಗ್ರಹಿಸಿದನು.',
      'Ending order',
      38
    ),
    enTf(
      'cap-p38-q4',
      'Ordering events into Beginning, Middle, and End helps us retell stories clearly.',
      'ಕಥೆಯನ್ನು ಆರಂಭ, ಮಧ್ಯ ಮತ್ತು ಅಂತ್ಯದ ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸುವುದರಿಂದ ಕಥೆ ಸ್ಪಷ್ಟವಾಗಿ ನೆನಪಾಗುತ್ತದೆ.',
      'True',
      'Yes! Sequencing is a key reading skill.',
      'ಹೌದು! ಘಟನೆಗಳ ಕ್ರಮ ತಿಳಿಯುವುದು ಓದಿನ ಪ್ರಮುಖ ಕೌಶಲ್ಯ.',
      'Retelling skill',
      38
    ),
  ],
  'cap-scene-p39': [
    enMcq(
      'cap-p39-q2',
      'What is the opposite of ASLEEP?',
      'ASLEEP (ನಿದ್ರೆ) ಪದದ ವಿರುದ್ಧ ಪದ ಯಾವುದು?',
      ['Awake', 'Tired', 'Red', 'Up'],
      'Awake',
      'Asleep ↔ Awake!',
      'Asleep (ನಿದ್ರೆ) × Awake (ಎಚ್ಚರ)!',
      'Opposites',
      39
    ),
    enMatch(
      'cap-p39-q3',
      'Match each opposite word pair from Page 39:',
      'ಪುಟ 39 ರ ವಿರುದ್ಧ ಪದಗಳನ್ನು ಹೊಂದಿಸಿ:',
      [
        { left: 'Full', right: 'Empty' },
        { left: 'Up', right: 'Down' },
        { left: 'Asleep', right: 'Awake' },
        { left: 'Hot', right: 'Cool' },
      ],
      'Full ↔ Empty, Up ↔ Down, Asleep ↔ Awake, Hot ↔ Cool!',
      'Full ↔ Empty, Up ↔ Down, Asleep ↔ Awake, Hot ↔ Cool!',
      'Opposite pairs',
      39
    ),
    enTf(
      'cap-p39-q4',
      'Red, blue, yellow, and green were some of the bright cap colours.',
      'ಕೆಂಪು, ನೀಲಿ, ಹಳದಿ ಮತ್ತು ಹಸಿರು ಟೋಪಿಗಳ ಬಣ್ಣಗಳಾಗಿದ್ದವು.',
      'True',
      'Yes! Those bright colours made the cap-seller’s basket cheerful.',
      'ಹೌದು! ಬುಟ್ಟಿಯಲ್ಲಿ ಬಣ್ಣಬಣ್ಣದ ಟೋಪಿಗಳಿದ್ದವು.',
      'Cap colours',
      39
    ),
  ],
  'cap-scene-p40': [
    enMcq(
      'cap-p40-q2',
      'Who shouted "I can catch you!" in the Page 40 story?',
      'ಪುಟ 40 ರ ಕಥೆಯಲ್ಲಿ "I can catch you!" ಎಂದು ಯಾರು ಹೇಳಿದರು?',
      ['The fat cat', 'The monkey', 'The cow', 'The parrot'],
      'The fat cat',
      'The fat cat chased the little mouse, jumping left and right!',
      'ದಪ್ಪ ಬೆಕ್ಕು ಪುಟ್ಟ ಇಲಿಯನ್ನು ಹಿಡಿಯಲು ಜಿಗಿಯಿತು.',
      'Bonus story',
      40
    ),
    enFill(
      'cap-p40-q3',
      'Complete the exciting line: "____ me if you can!"',
      'ವಾಕ್ಯ ಪೂರ್ಣಗೊಳಿಸಿ: "____ me if you can!"',
      'Catch',
      ['catch', 'Catch'],
      '"Catch me if you can!" squeaked the little mouse.',
      '"Catch me if you can!" ಎಂದು ಇಲಿ ಕೂಗಿತು.',
      'Sight phrase',
      40
    ),
    enTf(
      'cap-p40-q4',
      'The fat cat caught the clever little mouse.',
      'ದಪ್ಪ ಬೆಕ್ಕು ಚತುರ ಪುಟ್ಟ ಇಲಿಯನ್ನು ಹಿಡಿದುಬಿಟ್ಟಿತು.',
      'False',
      'False! The clever little mouse stayed safe.',
      'ತಪ್ಪು! ಚತುರ ಇಲಿ ತಪ್ಪಿಸಿಕೊಂಡು ಸುರಕ್ಷಿತವಾಗಿತ್ತು.',
      'Story ending',
      40
    ),
  ],
  'cap-scene-dict': [
    enMcq(
      'cap-dict-q2',
      'Which letter pair stands for Elephant in the Aa–Zz Picture Dictionary?',
      'ಚಿತ್ರ ನಿಘಂಟಿನಲ್ಲಿ Elephant ಯಾವ ಅಕ್ಷರದಲ್ಲಿ ಬರುತ್ತದೆ?',
      ['Ee', 'Bb', 'Cc', 'Gg'],
      'Ee',
      'Ee is for Elephant!',
      'Ee – Elephant.',
      'Dictionary Ee',
      72
    ),
    enMatch(
      'cap-dict-q3',
      'Match these Aa–Zz Picture Dictionary pairs:',
      'ಚಿತ್ರ ನಿಘಂಟಿನ ಅಕ್ಷರ ಮತ್ತು ಪದಗಳನ್ನು ಹೊಂದಿಸಿ:',
      [
        { left: 'Aa', right: 'Ant' },
        { left: 'Bb', right: 'Bee' },
        { left: 'Ff', right: 'Fish' },
        { left: 'Gg', right: 'Goat' },
      ],
      'Aa–Ant, Bb–Bee, Ff–Fish, Gg–Goat!',
      'Aa–Ant, Bb–Bee, Ff–Fish, Gg–Goat!',
      'Picture Dictionary',
      72
    ),
    enTf(
      'cap-dict-q4',
      'Capital and small letters appear together in pairs like Aa, Bb, Cc up to Zz.',
      'ದೊಡ್ಡ ಮತ್ತು ಸಣ್ಣ ಅಕ್ಷರಗಳು Aa, Bb, Cc ನಿಂದ Zz ವರೆಗೆ ಜೋಡಿಯಾಗಿ ಬರುತ್ತವೆ.',
      'True',
      'Yes! Knowing both capital and small letters helps us read books.',
      'ಹೌದು! ದೊಡ್ಡ ಮತ್ತು ಸಣ್ಣ ಅಕ್ಷರಗಳ ಜೋಡಿ ಓದಲು ಸಹಾಯಕ.',
      'Alphabet pairs',
      72
    ),
  ],
  'cap-scene-butterflies': [
    enMcq(
      'cap-butt-q2',
      'What is the opposite of "Up" from the Butterflies action poem?',
      '"ಚಿಟ್ಟೆಗಳು" (Butterflies) ಪದ್ಯದಲ್ಲಿ "Up" ಪದದ ವಿರುದ್ಧ ಪದ ಯಾವುದು?',
      ['Down', 'Out', 'In', 'Over'],
      'Down',
      'Up ↔ Down and In ↔ Out!',
      'Up (ಮೇಲೆ) × Down (ಕೆಳಗೆ)!',
      'Position opposites',
      75
    ),
    enMcq(
      'cap-butt-q3',
      'How many claps (syllables) are in the word "mon-key"?',
      '"mon-key" ಪದದಲ್ಲಿ ಎಷ್ಟು ಚಪ್ಪಾಳೆ ಬಡಿತಗಳಿವೆ (syllables)?',
      ['Two claps', 'One clap', 'Five claps', 'Zero claps'],
      'Two claps',
      'Mon-key, bas-ket, and sell-er each have 2 beats (2 claps)!',
      'Mon-key ಪದದಲ್ಲಿ ಎರಡು ಬಡಿತಗಳಿವೆ.',
      'Syllable claps',
      75
    ),
    enTf(
      'cap-butt-q4',
      'Butterflies flutter up, down, in, and out in the action poem.',
      'ಚಿಟ್ಟೆಗಳು ಪದ್ಯದಲ್ಲಿ ಮೇಲೆ, ಕೆಳಗೆ, ಒಳಗೆ ಮತ್ತು ಹೊರಗೆ ಹಾರಾಡುತ್ತವೆ.',
      'True',
      'Yes! Acting out up, down, in, and out makes learning fun.',
      'ಹೌದು! ಅಭಿನಯದೊಂದಿಗೆ ಪದ್ಯ ಹಾಡಬಹುದು.',
      'Action poem',
      75
    ),
  ],
  'cap-scene-catch': [
    enMcq(
      'cap-catch-q2',
      'Where did the fat cat sit in the "-at" word story?',
      '"-at" ಪದಗಳ ಕಥೆಯಲ್ಲಿ ದಪ್ಪ ಬೆಕ್ಕು ಎಲ್ಲಿ ಕುಳಿತಿತ್ತು?',
      ['On a mat', 'On a boat', 'In a pond', 'On a tree'],
      'On a mat',
      'A fat cat sat on a mat!',
      'ದಪ್ಪ ಬೆಕ್ಕು ಚಾಪೆಯ (mat) ಮೇಲೆ ಕುಳಿತಿತ್ತು.',
      '-at story',
      83
    ),
    enMcq(
      'cap-catch-q3',
      'Which word belongs to the "-at" word family?',
      '"-at" ಪದ ಕುಟುಂಬಕ್ಕೆ ಸೇರುವ ಪದ ಯಾವುದು?',
      ['bat', 'pen', 'dog', 'sun'],
      'bat',
      'bat, cat, fat, mat, rat, sat, hat all belong to the -at family!',
      'bat, cat, mat, rat, hat ಇವೆಲ್ಲಾ -at ಪದ ಕುಟುಂಬದ ಪದಗಳು.',
      '-at word family',
      83
    ),
    enTf(
      'cap-catch-q4',
      'The lid of the box stayed shut, keeping the little rat safe inside.',
      'ಪೆಟ್ಟಿಗೆಯ ಮುಚ್ಚಳ ಮುಚ್ಚಿಯೇ ಇದ್ದುದರಿಂದ ಪುಟ್ಟ ಇಲಿ ಸುರಕ್ಷಿತವಾಗಿತ್ತು.',
      'True',
      'Yes! The lid of the box did not open!',
      'ಹೌದು! ಪೆಟ್ಟಿಗೆಯ ಮುಚ್ಚಳ ತೆರೆಯದ ಕಾರಣ ಇಲಿ ಪಾರಾಯಿತು.',
      'Comprehension',
      83
    ),
  ],

  // ---------------------------------------------------------------------------
  // 5. A FARM
  // ---------------------------------------------------------------------------
  'farm-scene-1': [
    enMcq(
      'farm-s1-q3',
      'What playful refrain is sung in the Grandpa farm song?',
      'ತಾತನ ತೋಟದ ಹಾಡಿನಲ್ಲಿ ಬರುವ ತಾಳದ ಸಾಲು ಯಾವುದು?',
      ['E-I-E-I-O!', 'A-B-C-D!', 'One-Two-Three!', 'Ding-Dong!'],
      'E-I-E-I-O!',
      'My dear Grandpa had a farm, E-I-E-I-O!',
      'My dear Grandpa had a farm, E-I-E-I-O!',
      'Song refrain',
      41
    ),
    enTf(
      'farm-s1-q4',
      'The gentle cow on Grandpa’s farm lives in a green village farm.',
      'ತಾತನ ಹಸಿರು ಹಳ್ಳಿ ತೋಟದಲ್ಲಿ ಸೌಮ್ಯ ಹಸು ವಾಸಿಸುತ್ತದೆ.',
      'True',
      'Yes! And on that farm he had a cow!',
      'ಹೌದು! ತಾತನ ಹಸಿರು ತೋಟದಲ್ಲಿ ಹಸು ಇದೆ.',
      'Farm setting',
      41
    ),
    enFill(
      'farm-s1-q5',
      'Complete the rhyme line: "My dear ____ had a farm, E-I-E-I-O!"',
      'ಪದ್ಯದ ಸಾಲು ಪೂರ್ಣಗೊಳಿಸಿ: "My dear ____ had a farm, E-I-E-I-O!"',
      'Grandpa',
      ['grandpa', 'Grandpa'],
      'My dear Grandpa had a farm, E-I-E-I-O!',
      'ನನ್ನ ಪ್ರೀತಿಯ ತಾತನಿಗೆ (Grandpa) ಒಂದು ತೋಟವಿತ್ತು!',
      'Farm poem line',
      41
    ),
  ],
  'farm-scene-2': [
    enMcq(
      'farm-s2-q3',
      'In Stanza 2, "And on that farm, He had a ____."',
      'ಎರಡನೇ ಚರಣದಲ್ಲಿ, "And on that farm, He had a ____."',
      ['hen', 'lion', 'monkey', 'frog'],
      'hen',
      'And on that farm, He had a hen. E-I-E-I-O!',
      'ಆ ತೋಟದಲ್ಲಿ ಒಂದು ಕೋಳಿ (hen) ಇತ್ತು!',
      'Poem recall',
      42
    ),
    enMatch(
      'farm-s2-q4',
      'Match each animal or bird from the "A Farm" poem to its sound:',
      '"A Farm" ಪದ್ಯದಲ್ಲಿರುವ ಹಸು ಮತ್ತು ಕೋಳಿಯನ್ನು ಅವುಗಳ ಶಬ್ದದೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'Cow', right: 'Moo-moo' },
        { left: 'Hen', right: 'Cluck-cluck' },
      ],
      'Cow says Moo-moo and Hen says Cluck-cluck!',
      'ಹಸು Moo-moo, ಕೋಳಿ Cluck-cluck ಎನ್ನುತ್ತದೆ!',
      'Poem sounds',
      42
    ),
    enTf(
      'farm-s2-q5',
      'In the second stanza of "A Farm", it goes "Here a cluck, there a cluck, Everywhere a cluck-cluck."',
      '"A Farm" ಪದ್ಯದ ಎರಡನೇ ಚರಣದಲ್ಲಿ "Here a cluck, there a cluck, Everywhere a cluck-cluck" ಎಂದು ಬರುತ್ತದೆ.',
      'True',
      'Yes! With a cluck-cluck here, And a cluck-cluck there!',
      'ಹೌದು! ಕೋಳಿ "cluck-cluck" ಎಂದು ಕೂಗುತ್ತದೆ!',
      'Hen stanza',
      42
    ),
  ],
  'farm-scene-3': [
    enMcq(
      'farm-s3-q3',
      'Which animal helps guard our farm and home?',
      'ನಮ್ಮ ತೋಟ ಮತ್ತು ಮನೆಯನ್ನು ಕಾಯಲು ಸಹಾಯ ಮಾಡುವ ಪ್ರಾಣಿ ಯಾವುದು?',
      ['Dog', 'Duck', 'Sheep', 'Sparrow'],
      'Dog',
      'Dogs loyally guard our farm and home!',
      'ನಾಯಿಗಳು ನಮ್ಮ ತೋಟ ಮತ್ತು ಮನೆಯನ್ನು ಕಾಯುತ್ತವೆ.',
      'Helping animals',
      44
    ),
    enTf(
      'farm-s3-q4',
      'Being kind to farm animals and birds makes our world happier.',
      'ಪ್ರಾಣಿ ಮತ್ತು ಪಕ್ಷಿಗಳ ಮೇಲೆ ದಯೆ ತೋರುವುದರಿಂದ ನಮ್ಮ ಜಗತ್ತು ಸಂತೋಷಮಯವಾಗುತ್ತದೆ.',
      'True',
      'Yes! Animals and birds are our helpful friends.',
      'ಹೌದು! ಪ್ರಾಣಿ–ಪಕ್ಷಿಗಳು ನಮ್ಮ ಸ್ನೇಹಿತರು.',
      'Animal kindness',
      44
    ),
  ],
  'farm-scene-p43': [
    enMcq(
      'farm-p43-q2',
      'What is a baby cow called?',
      'ಹಸುವಿನ ಮರಿಯನ್ನು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಏನೆಂದು ಕರೆಯುತ್ತಾರೆ?',
      ['Calf', 'Chick', 'Kitten', 'Lamb'],
      'Calf',
      'A baby cow is called a calf!',
      'ಹಸುವಿನ ಮರಿಯನ್ನು Calf (ಕರು) ಎನ್ನುತ್ತಾರೆ.',
      'Baby cow',
      43
    ),
    enMatch(
      'farm-p43-q3',
      'Match each farm animal with its baby:',
      'ಪ್ರಾಣಿಗಳನ್ನು ಅವುಗಳ ಮರಿಗಳೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'Cow', right: 'Calf' },
        { left: 'Hen', right: 'Chick' },
        { left: 'Cat', right: 'Kitten' },
        { left: 'Sheep', right: 'Lamb' },
      ],
      'Cow → Calf, Hen → Chick, Cat → Kitten, Sheep → Lamb!',
      'Cow → Calf, Hen → Chick, Cat → Kitten, Sheep → Lamb!',
      'Animal babies',
      43
    ),
    enTf(
      'farm-p43-q4',
      'A baby hen is called a fluffy yellow chick.',
      'ಕೋಳಿಯ ಮರಿಯನ್ನು ಹಳದಿ ಬಣ್ಣದ chick ಎನ್ನುತ್ತಾರೆ.',
      'True',
      'Yes! Hen → Chick!',
      'ಹೌದು! ಕೋಳಿ ಮರಿ = chick.',
      'Hen baby',
      43
    ),
  ],
  'farm-scene-p45': [
    enMcq(
      'farm-p45-q2',
      'Which 3-letter farm word means a gentle animal that gives milk?',
      'ಹಾಲು ಕೊಡುವ 3 ಅಕ್ಷರದ ತೋಟದ ಪ್ರಾಣಿ ಪದ ಯಾವುದು?',
      ['cow', 'hen', 'cat', 'bag'],
      'cow',
      'c-o-w spells cow!',
      'c-o-w = cow (ಹಸು).',
      '3-letter words',
      45
    ),
    enFill(
      'farm-p45-q3',
      'Spell the bird that says cluck-cluck: H _ N (type the full word).',
      'cluck-cluck ಎನ್ನುವ ಕೋಳಿಯ ಪದ ಬರೆಯಿರಿ: H _ N.',
      'hen',
      ['hen', 'HEN'],
      'h-e-n spells hen!',
      'h-e-n = hen (ಕೋಳಿ).',
      'Phonics hen',
      45
    ),
    enTf(
      'farm-p45-q4',
      'Milk and eggs are healthy foods that come from a farm.',
      'ಹಾಲು ಮತ್ತು ಮೊಟ್ಟೆ ತೋಟದಿಂದ ಸಿಗುವ ಆರೋಗ್ಯಕರ ಆಹಾರಗಳಾಗಿವೆ.',
      'True',
      'Yes! Cows give milk and hens lay eggs.',
      'ಹೌದು! ಹಸು ಹಾಲು ಕೊಡುತ್ತದೆ ಮತ್ತು ಕೋಳಿ ಮೊಟ್ಟೆ ಇಡುತ್ತದೆ.',
      'Farm vocabulary',
      45
    ),
  ],
  'farm-scene-p46': [
    enMcq(
      'farm-p46-q2',
      'Which three stories were part of Unit 2: Life Around Us?',
      'ಘಟಕ 2: Life Around Us ನಲ್ಲಿ ಬಂದ ಮೂರು ಪಾಠಗಳು ಯಾವುವು?',
      ['Picture Time, Cap-seller, and A Farm', 'Seasons, Rainbow, and Food', 'Hands, Greetings, and Rainbow', 'Only Cap-seller'],
      'Picture Time, Cap-seller, and A Farm',
      'Unit 2 brings Picture Time, The Cap-seller and the Monkeys, and A Farm together!',
      'Picture Time, Cap-seller ಮತ್ತು A Farm ಘಟಕ 2 ರ ಪಾಠಗಳು.',
      'Unit 2 review',
      46
    ),
    enFill(
      'farm-p46-q3',
      'Trees, ponds, farms, and animals all belong to "____ Around Us".',
      'ಮರಗಳು, ಕೊಳ, ತೋಟ ಮತ್ತು ಪ್ರಾಣಿಗಳು "____ Around Us" ಗೆ ಸೇರಿವೆ.',
      'Life',
      ['life', 'Life'],
      'Unit 2 is Life Around Us!',
      'Life Around Us (ನಮ್ಮ ಸುತ್ತಲಿನ ಜೀವಜಗತ್ತು).',
      'Unit theme',
      46
    ),
    enTf(
      'farm-p46-q4',
      'Speaking kindly to friends and caring for animals are both important habits.',
      'ಗೆಳೆಯರೊಂದಿಗೆ ಪ್ರೀತಿಯಿಂದ ಮಾತನಾಡುವುದು ಮತ್ತು ಪ್ರಾಣಿಗಳನ್ನು ಪ್ರೀತಿಸುವುದು ಎರಡೂ ಒಳ್ಳೆಯ ಗುಣಗಳು.',
      'True',
      'Yes! Always speak kindly and care for nature.',
      'ಹೌದು! ಪ್ರಕೃತಿ ಮತ್ತು ಪ್ರಾಣಿಗಳನ್ನು ಪ್ರೀತಿಸೋಣ.',
      'Unit takeaway',
      46
    ),
  ],

  // ---------------------------------------------------------------------------
  // 6. FUN WITH PICTURES
  // ---------------------------------------------------------------------------
  'fwp-scene-1': [
    enMcq(
      'fwp-s1-q3',
      'Who rests under the tree in "Fruits for All"?',
      '"Fruits for All" ಪದ್ಯದಲ್ಲಿ ಮರದ ಕೆಳಗೆ ವಿಶ್ರಾಂತಿ ಪಡೆಯುವವರು ಯಾರು?',
      ['The traveller', 'The elephant', 'The duck', 'The cow'],
      'The traveller',
      'One for the traveller who rests under the tree!',
      'ಮರದ ಕೆಳಗೆ ವಿಶ್ರಾಂತಿ ಪಡೆಯುವ ಪ್ರವಾಸಿಗನಿಗೆ (traveller) ಒಂದು ಹಣ್ಣು!',
      'Poem recall',
      55
    ),
    enFill(
      'fwp-s1-q4',
      'Five yellow ____ hanging on the tree.',
      'Five yellow ____ (mangoes) hanging on the tree.',
      'mangoes',
      ['mangoes', 'Mangoes', 'mango'],
      'Five yellow mangoes hanging on the tree!',
      'ಐದು ಹಳದಿ ಮಾವಿನ ಹಣ್ಣುಗಳು (mangoes) ಮರದಲ್ಲಿ ತೂಗಾಡುತ್ತಿವೆ!',
      'Poem line',
      55
    ),
    enMatch(
      'fwp-s1-q5',
      'Match each friend in the poem with what they do around the tree:',
      'ಪದ್ಯದಲ್ಲಿರುವ ಪ್ರತಿಯೊಬ್ಬರನ್ನು ಅವರ ಕ್ರಿಯೆಯೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'Traveller', right: 'Rests under the tree' },
        { left: 'Bird', right: 'Nests on the tree' },
        { left: 'Squirrel', right: 'Runs up the tree' },
        { left: 'Rabbit', right: 'Lives under the tree' },
      ],
      'Traveller rests, bird nests, squirrel runs up, and rabbit lives under the tree!',
      'ಪ್ರವಾಸಿಗ ವಿಶ್ರಾಂತಿ ಪಡೆಯುತ್ತಾನೆ, ಹಕ್ಕಿ ಗೂಡು ಕಟ್ಟುತ್ತದೆ, ಅಳಿಲು ಓಡುತ್ತದೆ, ಮೊಲ ವಾಸಿಸುತ್ತದೆ!',
      'Poem match',
      55
    ),
  ],
  'fwp-scene-2': [
    enMcq(
      'fwp-s2-q3',
      'Which friend "lives under the tree" in "Fruits for All"?',
      '"Fruits for All" ಪದ್ಯದಲ್ಲಿ ಮರದ ಕೆಳಗೆ ವಾಸಿಸುವ ಪ್ರಾಣಿ ಯಾವುದು?',
      ['The rabbit', 'The bird', 'The squirrel', 'The lion'],
      'The rabbit',
      'One less for the rabbit who lives under the tree!',
      'ಮೊಲವು (rabbit) ಮರದ ಕೆಳಗೆ ವಾಸಿಸುತ್ತದೆ!',
      'Poem comprehension',
      57
    ),
    enTf(
      'fwp-s2-q4',
      'In Stanza 2, five red apples are hanging on the tree.',
      'ಎರಡನೇ ಚರಣದಲ್ಲಿ ಮರದ ಮೇಲೆ ಐದು ಕೆಂಪು ಸೇಬುಗಳು ತೂಗಾಡುತ್ತಿವೆ.',
      'True',
      'Yes! Five red apples hanging on the tree!',
      'ಹೌದು! ಐದು ಕೆಂಪು ಸೇಬುಗಳು ತೂಗಾಡುತ್ತಿವೆ!',
      'Poem recall',
      57
    ),
    enFill(
      'fwp-s2-q5',
      'Five ____ apples hanging on the tree.',
      'Five ____ (red) apples hanging on the tree.',
      'red',
      ['red', 'Red'],
      'Five red apples hanging on the tree!',
      'ಐದು ಕೆಂಪು (red) ಸೇಬುಗಳು ಮರದಲ್ಲಿ ತೂಗಾಡುತ್ತಿವೆ!',
      'Apple colour',
      57
    ),
  ],
  'fwp-scene-p56': [
    enMcq(
      'fwp-p56-q2',
      'How do we put colour words before food names in English?',
      'ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಬಣ್ಣ ಮತ್ತು ಆಹಾರದ ಹೆಸರನ್ನು ಹೇಗೆ ಸೇರಿಸಿ ಹೇಳುತ್ತೇವೆ?',
      ['A red apple', 'An apple red', 'Red is apple', 'Apple the red'],
      'A red apple',
      'Put the describing colour word first: "A red apple", "A yellow mango"!',
      'ಮೊದಲು ಬಣ್ಣದ ಪದ, ನಂತರ ಹಣ್ಣಿನ ಹೆಸರು: "A red apple".',
      'Adjective order',
      56
    ),
    enMatch(
      'fwp-p56-q3',
      'Match each food item with its bright colour on Page 56:',
      'ಪುಟ 56 ರ ಪ್ರಕಾರ ಆಹಾರವನ್ನು ಅದರ ಬಣ್ಣದೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'Apple', right: 'Red' },
        { left: 'Mango', right: 'Yellow' },
        { left: 'Pear', right: 'Green' },
        { left: 'Carrot', right: 'Orange' },
      ],
      'Red apple, Yellow mango, Green pear, Orange carrot!',
      'ಪ್ರತಿ ಹಣ್ಣು/ತರಕಾರಿಯ ಬಣ್ಣವನ್ನು ಸರಿಯಾಗಿ ಗುರುತಿಸಲಾಗಿದೆ.',
      'Food colours',
      56
    ),
    enTf(
      'fwp-p56-q4',
      'Describing words like sweet, crunchy, red, and yellow make sentences clearer.',
      'ಸಿಹಿ, ಗರಿಗರಿ, ಕೆಂಪು, ಹಳದಿ ಎಂಬ ವರ್ಣನಾತ್ಮಕ ಪದಗಳು ವಾಕ್ಯವನ್ನು ಸ್ಪಷ್ಟಗೊಳಿಸುತ್ತವೆ.',
      'True',
      'Yes! Colour and taste words add detail when we speak.',
      'ಹೌದು! ಬಣ್ಣ ಮತ್ತು ರುಚಿಯ ಪದಗಳು ವರ್ಣನೆಗೆ ಸಹಾಯಕ.',
      'Describing words',
      56
    ),
  ],
  'fwp-scene-p58': [
    enMcq(
      'fwp-p58-q2',
      'Which one is a SWEET FRUIT with seeds inside?',
      'ಒಳಗೆ ಬೀಜಗಳಿರುವ ಸಿಹಿ ಹಣ್ಣು ಯಾವುದು?',
      ['Banana / Mango', 'Carrot', 'Potato', 'Spinach'],
      'Banana / Mango',
      'Fruits like apple, mango, and banana taste sweet!',
      'ಮಾವು ಮತ್ತು ಬಾಳೆಹಣ್ಣು ಸಿಹಿ ಹಣ್ಣುಗಳಾಗಿವೆ.',
      'Fruit vs vegetable',
      58
    ),
    enMcq(
      'fwp-p58-q3',
      'Which of these grows underground as a vegetable?',
      'ಭೂಮಿಯ ಒಳಗೆ ಬೆಳೆಯುವ ತರಕಾರಿ ಯಾವುದು?',
      ['Potato and Carrot', 'Apple', 'Banana', 'Grapes'],
      'Potato and Carrot',
      'Carrots and potatoes are vegetables that grow in soil!',
      'ಆಲೂಗಡ್ಡೆ ಮತ್ತು ಕ್ಯಾರೆಟ್ ಮಣ್ಣಿನೊಳಗೆ ಬೆಳೆಯುವ ತರಕಾರಿಗಳು.',
      'Root vegetables',
      58
    ),
    enTf(
      'fwp-p58-q4',
      'Sorting pictures into Fruits and Vegetables builds smart thinking skills.',
      'ಚಿತ್ರಗಳನ್ನು ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿಗಳಾಗಿ ವಿಂಗಡಿಸುವುದರಿಂದ ಆಲೋಚನಾ ಶಕ್ತಿ ಬೆಳೆಯುತ್ತದೆ.',
      'True',
      'Yes! Categorizing helps our brain organize information.',
      'ಹೌದು! ವರ್ಗೀಕರಣವು ಬುದ್ಧಿಶಕ್ತಿಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      'Sorting skill',
      58
    ),
  ],
  'fwp-scene-p59': [
    enMcq(
      'fwp-p59-q2',
      'Which polite word do we say at the market when asking for four mangoes?',
      'ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ನಾಲ್ಕು ಮಾವಿನ ಹಣ್ಣು ಕೇಳುವಾಗ ಯಾವ ವಿನಯದ ಪದ ಬಳಸುತ್ತೇವೆ?',
      ['Please', 'Go fast', 'No thanks', 'Wait'],
      'Please',
      '"Please give me four ripe mangoes!"',
      '"Please give me four ripe mangoes!" ಎಂದು ವಿನಯದಿಂದ ಕೇಳುತ್ತೇವೆ.',
      'Polite market talk',
      59
    ),
    enMatch(
      'fwp-p59-q3',
      'Match the starting letter to the market food name:',
      'ಮೊದಲ ಅಕ್ಷರವನ್ನು ಮಾರುಕಟ್ಟೆಯ ಹಣ್ಣು/ತರಕಾರಿ ಹೆಸರಿನೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'A', right: 'Apple' },
        { left: 'B', right: 'Banana' },
        { left: 'C', right: 'Carrot' },
        { left: 'P', right: 'Peas' },
      ],
      'A–Apple, B–Banana, C–Carrot, P–Peas!',
      'A–Apple, B–Banana, C–Carrot, P–Peas!',
      'Market phonics',
      59
    ),
    enTf(
      'fwp-p59-q4',
      'We say "Thank you!" after receiving the fruits from the shopkeeper.',
      'ಅಂಗಡಿಯವರಿಂದ ಹಣ್ಣು ಪಡೆದ ನಂತರ "Thank you!" ಎಂದು ಹೇಳಬೇಕು.',
      'True',
      'Yes! Saying Thank you is polite everywhere.',
      'ಹೌದು! ವಂದನೆ ಹೇಳುವುದು ಒಳ್ಳೆಯ ನಡವಳಿಕೆ.',
      'Market manners',
      59
    ),
  ],

  // ---------------------------------------------------------------------------
  // 7. THE FOOD WE EAT
  // ---------------------------------------------------------------------------
  'food-scene-1': [
    enMcq(
      'food-s1-q3',
      'Why did one child say "No lunch for me"?',
      'ಒಬ್ಬ ಬಾಲಕನು "No lunch for me" ಎಂದು ಏಕೆ ಹೇಳಿದನು?',
      ['His mother was sick', 'He forgot his bag', 'He lost his spoon', 'He was sleepy'],
      'His mother was sick',
      'He said, "My mother is sick. No lunch for me."',
      'ಅವನ ತಾಯಿಗೆ ಹುಷಾರಿರಲಿಲ್ಲ — ಹಾಗಾಗಿ ಅವನು ಊಟ ತಂದಿರಲಿಲ್ಲ.',
      'Story detail',
      60
    ),
    enFill(
      'food-s1-q4',
      'One classmate said, "I have ____ with chutney."',
      'ಒಬ್ಬ ಸಹಪಾಠಿ ಹೇಳಿದನು, "I have ____ (idli) with chutney."',
      'idli',
      ['idli', 'idlis'],
      '"I have idli with chutney."',
      '"I have idli with chutney."',
      'Lunch items',
      60
    ),
    enMcq(
      'food-s1-q5',
      'What did the children say when offering food to their friend?',
      'ಗೆಳೆಯನಿಗೆ ಊಟ ಕೊಡುವಾಗ ಮಕ್ಕಳು ಏನೆಂದು ಹೇಳಿದರು?',
      ['"Have my Paratha." and "Take my chilla."', '"Go home."', '"Eat chalk."', '"Throw it away."'],
      '"Have my Paratha." and "Take my chilla."',
      'His kind friends said "Have my Paratha" and "Take my chilla", and he said "Thank you!"',
      'ಗೆಳೆಯರು ಪ್ರೀತಿಯಿಂದ "Have my Paratha" ಮತ್ತು "Take my chilla" ಎಂದು ಕೊಟ್ಟರು.',
      'Kind sharing',
      60
    ),
  ],
  'food-scene-2': [
    enMcq(
      'food-s2-q3',
      'What do we make from milk according to the "Let us read" passage?',
      'ಪಾಠದ ಪ್ರಕಾರ ನಾವು ಹಾಲಿನಿಂದ ಏನನ್ನು ತಯಾರಿಸುತ್ತೇವೆ?',
      ['Curds and butter', 'Toys and books', 'Paper boats', 'Caps'],
      'Curds and butter',
      'We get milk from cows. We make curds and butter from the milk.',
      'ನಾವು ಹಾಲಿನಿಂದ ಮೊಸರು (curds) ಮತ್ತು ಬೆಣ್ಣೆ (butter) ತಯಾರಿಸುತ್ತೇವೆ.',
      'Dairy foods',
      62
    ),
    enTf(
      'food-s2-q4',
      'We get honey from honeybees.',
      'ನಮಗೆ ಜೇನುನೊಣಗಳಿಂದ ಜೇನುತುಪ್ಪ ಸಿಗುತ್ತದೆ.',
      'True',
      'Yes! Some farmers keep beehives, and we get honey from honeybees.',
      'ಹೌದು! ಕೆಲವು ರೈತರು ಜೇನುಗೂಡುಗಳನ್ನು ಸಾಕುತ್ತಾರೆ — ಜೇನುನೊಣಗಳಿಂದ ಜೇನು ಸಿಗುತ್ತದೆ.',
      'Honey source',
      62
    ),
    enMcq(
      'food-s2-q5',
      'Who grows the fruits and vegetables that we eat?',
      'ನಾವು ತಿನ್ನುವ ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿಗಳನ್ನು ಯಾರು ಬೆಳೆಯುತ್ತಾರೆ?',
      ['Farmers', 'Monkeys', 'Drivers', 'Pilots'],
      'Farmers',
      'We eat fruits and vegetables which farmers grow!',
      'ನಾವು ತಿನ್ನುವ ಹಣ್ಣು-ತರಕಾರಿಗಳನ್ನು ರೈತರು (Farmers) ಬೆಳೆಯುತ್ತಾರೆ!',
      'Gratitude to farmers',
      62
    ),
  ],
  'food-scene-p61': [
    enMcq(
      'food-p61-q2',
      'Which meal keeps us active through the afternoon?',
      'ಮಧ್ಯಾಹ್ನದ ವೇಳೆ ನಮಗೆ ಶಕ್ತಿ ನೀಡುವ ಊಟ ಯಾವುದು?',
      ['Lunch', 'Breakfast', 'Dinner', 'Midnight snack'],
      'Lunch',
      'In the afternoon we eat Lunch!',
      'ಮಧ್ಯಾಹ್ನ ತಿನ್ನುವ ಊಟವನ್ನು Lunch ಎನ್ನುತ್ತಾರೆ.',
      'Daily meals',
      61
    ),
    enMatch(
      'food-p61-q3',
      'Match the time of day with the right meal:',
      'ದಿನದ ಸಮಯವನ್ನು ಸರಿಯಾದ ಊಟದ ಹೆಸರಿನೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'Morning', right: 'Breakfast' },
        { left: 'Afternoon', right: 'Lunch' },
        { left: 'Night', right: 'Dinner' },
      ],
      'Morning → Breakfast, Afternoon → Lunch, Night → Dinner!',
      'ಬೆಳಗ್ಗೆ Breakfast, ಮಧ್ಯಾಹ್ನ Lunch, ರಾತ್ರಿ Dinner.',
      'Meals order',
      61
    ),
    enTf(
      'food-p61-q4',
      'Drinking clean water and eating meals on time keeps our body healthy.',
      'ಶುದ್ಧ ನೀರು ಕುಡಿಯುವುದು ಮತ್ತು ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಊಟ ಮಾಡುವುದು ದೇಹವನ್ನು ಆರೋಗ್ಯವಾಗಿಡುತ್ತದೆ.',
      'True',
      'Yes! Regular healthy meals and water keep us strong.',
      'ಹೌದು! ನಿಯಮಿತ ಆಹಾರ ಮತ್ತು ಶುದ್ಧ ನೀರು ಉತ್ತಮ ಆರೋಗ್ಯಕ್ಕೆ ಅಗತ್ಯ.',
      'Meal routine',
      61
    ),
  ],
  'food-scene-p63': [
    enMcq(
      'food-p63-q2',
      'Which word takes "a" before it instead of "an"?',
      'ಇವುಗಳಲ್ಲಿ "an" ಬದಲು "a" ಬಳಸುವ ಪದ ಯಾವುದು?',
      ['banana', 'apple', 'egg', 'idli'],
      'banana',
      'Banana starts with a consonant /b/ sound, so we say "a banana"!',
      '"banana" ಬ ಶಬ್ದದಿಂದ ಶುರುವಾಗುವುದರಿಂದ "a banana" ಎಂದು ಹೇಳುತ್ತೇವೆ.',
      'Grammar a/an',
      63
    ),
    enFill(
      'food-p63-q3',
      'Fill in "a" or "an": I eat ____ apple every morning.',
      '"a" ಅಥವಾ "an" ತುಂಬಿ: I eat ____ apple every morning.',
      'an',
      ['an'],
      '"apple" begins with vowel sound /a/, so pick "an"!',
      'ಸ್ವರಾಕ್ಷರ ಶಬ್ದದ ಮುಂದೆ "an" ಬಳಸುತ್ತೇವೆ.',
      'Grammar an',
      63
    ),
    enTf(
      'food-p63-q4',
      'We use "an" before words starting with vowel sounds (a, e, i, o, u).',
      'ಸ್ವರಾಕ್ಷರ ಶಬ್ದಗಳಿಂದ (a, e, i, o, u) ಆರಂಭವಾಗುವ ಪದಗಳ ಮುಂದೆ "an" ಬಳಸುತ್ತೇವೆ.',
      'True',
      'Yes! an apple, an egg, an idli, an orange!',
      'ಹೌದು! an apple, an egg, an orange.',
      'Vowel rule',
      63
    ),
  ],
  'food-scene-p64': [
    enMcq(
      'food-p64-q2',
      'How should we chew our food while eating?',
      'ಊಟ ಮಾಡುವಾಗ ನಾವು ಆಹಾರವನ್ನು ಹೇಗೆ ಅಗೆದು ತಿನ್ನಬೇಕು?',
      ['Chew well with our mouth closed', 'Swallow without chewing', 'Talk with food in mouth', 'Run around while eating'],
      'Chew well with our mouth closed',
      'Chew food well with your mouth closed for good digestion and manners.',
      'ಬಾಯಿ ಮುಚ್ಚಿಕೊಂಡು ಆಹಾರವನ್ನು ಚೆನ್ನಾಗಿ ಅಗೆದು ತಿನ್ನಬೇಕು.',
      'Table manners',
      64
    ),
    enMcq(
      'food-p64-q3',
      'Whom should we thank for growing and preparing our healthy food?',
      'ನಮಗೆ ಆರೋಗ್ಯಕರ ಆಹಾರ ಬೆಳೆದು ನೀಡುವ ಯಾರಿಗೆ ಕೃತಜ್ಞತೆ ಸಲ್ಲಿಸಬೇಕು?',
      ['Farmers and parents', 'Clouds only', 'Cars and buses', 'Chairs'],
      'Farmers and parents',
      'Farmers grow the grains and parents cook healthy meals with love!',
      'ರೈತರಿಗೆ ಮತ್ತು ತಂದೆ–ತಾಯಿಯರಿಗೆ ನಾವು ಕೃತಜ್ಞರಾಗಿರಬೇಕು.',
      'Gratitude for food',
      64
    ),
    enTf(
      'food-p64-q4',
      'Washing hands with soap before eating is Good Food Habit number 1.',
      'ತಿನ್ನುವ ಮೊದಲು ಸಾಬೂನಿನಿಂದ ಕೈ ತೊಳೆಯುವುದು ಒಳ್ಳೆಯ ಆಹಾರ ಅಭ್ಯಾಸವಾಗಿದೆ.',
      'True',
      'Yes! Clean hands protect our health.',
      'ಹೌದು! ಸ್ವಚ್ಛ ಕೈಗಳು ಆರೋಗ್ಯದ ರಕ್ಷಣೆ.',
      'Hand hygiene',
      64
    ),
  ],
  'food-scene-p65': [
    enMcq(
      'food-p65-q2',
      'Solve the riddle: "I am white and keep your bones strong. Who am I?"',
      'ಒಗಟು ಬಿಡಿಸಿ: "ನಾನು ಬಿಳಿ ಬಣ್ಣದಲ್ಲಿದ್ದೇನೆ ಮತ್ತು ನಿಮ್ಮ ಮೂಳೆಗಳನ್ನು ಬಲಪಡಿಸುತ್ತೇನೆ. ನಾನು ಯಾರು?"',
      ['Milk', 'Chips', 'Candy', 'Chilli'],
      'Milk',
      'Milk is white and keeps our bones and teeth strong!',
      'ಹಾಲು (Milk) ಬಿಳಿಯಾಗಿದ್ದು ಮೂಳೆಗಳನ್ನು ಬಲಪಡಿಸುತ್ತದೆ.',
      'Food riddle',
      65
    ),
    enFill(
      'food-p65-q3',
      'A balanced meal includes grains, vegetables, fruits, and clean ____.',
      'ಸಮತೋಲಿತ ಆಹಾರದಲ್ಲಿ ಧಾನ್ಯ, ತರಕಾರಿ, ಹಣ್ಣು ಮತ್ತು ಶುದ್ಧ ____ (ನೀರು) ಇರಬೇಕು.',
      'water',
      ['water'],
      'Drinking clean water completes a healthy balanced meal!',
      'ಶುದ್ಧ ನೀರು (water) ಸಮತೋಲಿತ ಆಹಾರದ ಭಾಗವಾಗಿದೆ.',
      'Balanced meal',
      65
    ),
    enTf(
      'food-p65-q4',
      'Guessing food riddles from colour, shape, and taste helps us learn describing words.',
      'ಬಣ್ಣ, ಆಕಾರ ಮತ್ತು ರುಚಿಯಿಂದ ಒಗಟು ಬಿಡಿಸುವುದು ವರ್ಣನಾತ್ಮಕ ಪದಗಳನ್ನು ಕಲಿಸುತ್ತದೆ.',
      'True',
      'Yes! Riddles make vocabulary fun and memorable.',
      'ಹೌದು! ಒಗಟುಗಳು ಕಲಿಕೆಯನ್ನು ಆಸಕ್ತಿದಾಯಕವಾಗಿಸುತ್ತವೆ.',
      'Riddle skill',
      65
    ),
  ],

  // ---------------------------------------------------------------------------
  // 8. THE FOUR SEASONS
  // ---------------------------------------------------------------------------
  'sea-scene-1': [
    enMcq(
      'sea-s1-q3',
      'Which season is hot, when everyone wants a dip in the pool?',
      'ಎಲ್ಲರೂ ತಂಪಾಗಿರಲು ಕೊಳದಲ್ಲಿ ಈಜಲು ಬಯಸುವ ಬಿಸಿಲಿನ ಋತು ಯಾವುದು?',
      ['Summer', 'Winter', 'Monsoon', 'Spring'],
      'Summer',
      'Summer is hot. To stay cool, everyone wants a dip in the pool!',
      'ಬೇಸಿಗೆ ಬಿಸಿ ಇರುತ್ತದೆ! ತಂಪಾಗಿರಲು ಎಲ್ಲರೂ ಕೊಳದಲ್ಲಿ ಈಜಲು ಬಯಸುತ್ತಾರೆ.',
      'Summer season',
      79
    ),
    enTf(
      'sea-s1-q4',
      'In the poem, Spring is a time when children play.',
      'ಪದ್ಯದಲ್ಲಿ ವಸಂತ ಕಾಲವು ಮಕ್ಕಳು ಆಟವಾಡುವ ಸಮಯವಾಗಿದೆ.',
      'True',
      'Yes! Spring is a time, when children play. Flowers bloom, every day.',
      'ಹೌದು! ವಸಂತ ಕಾಲದಲ್ಲಿ ಮಕ್ಕಳು ಆಟವಾಡುತ್ತಾರೆ ಮತ್ತು ಹೂವುಗಳು ಅರಳುತ್ತವೆ.',
      'Spring stanza',
      79
    ),
    enFill(
      'sea-s1-q5',
      'In Spring, colourful ____ bloom every day!',
      'ವಸಂತ ಋತುವಿನಲ್ಲಿ ಬಣ್ಣಬಣ್ಣದ ____ (flowers) ಪ್ರತಿದಿನ ಅರಳುತ್ತವೆ!',
      'flowers',
      ['flowers', 'flower'],
      'Spring is joyful when bright flowers bloom everywhere!',
      'ವಸಂತ ಋತುವಿನಲ್ಲಿ ಹೂವುಗಳು (flowers) ಅರಳುತ್ತವೆ.',
      'Spring blooms',
      79
    ),
  ],
  'sea-scene-2': [
    enMcq(
      'sea-s2-q3',
      'What happens when Monsoon clouds fill the sky?',
      'ಮಳೆಗಾಲದ ಮೋಡಗಳು ಆಕಾಶವನ್ನು ತುಂಬಿದಾಗ ಏನಾಗುತ್ತದೆ?',
      ['Cool raindrops fall to make us cool again', 'Snow covers everything', 'Flowers disappear forever', 'The sun vanishes for a year'],
      'Cool raindrops fall to make us cool again',
      'Monsoon clouds are filled with rain to make us feel cool again!',
      'ಮಳೆಗಾಲದ ಮೋಡಗಳು ತಂಪಾದ ಮಳೆ ಹನಿಗಳನ್ನು ಸುರಿಸುತ್ತವೆ.',
      'Monsoon rain',
      80
    ),
    enTf(
      'sea-s2-q4',
      'We wear woollen sweaters and caps in Winter because the air is cold.',
      'ಚಳಿಗಾಲದಲ್ಲಿ ಗಾಳಿ ತಂಪಾಗಿರುವುದರಿಂದ ನಾವು ಉಣ್ಣೆಯ ಸ್ವೆಟರ್ ಮತ್ತು ಟೋಪಿ ಧರಿಸುತ್ತೇವೆ.',
      'True',
      'Yes! Woollen clothes keep us warm and cozy in Winter.',
      'ಹೌದು! ಉಣ್ಣೆಯ ಬಟ್ಟೆಗಳು ಚಳಿಯಿಂದ ರಕ್ಷಿಸುತ್ತವೆ.',
      'Winter clothes',
      80
    ),
    enMatch(
      'sea-s2-q5',
      'Match each season to what we wear or use:',
      'ಪ್ರತಿ ಋತುವನ್ನು ನಾವು ಬಳಸುವ ಬಟ್ಟೆ/ವಸ್ತುವಿನೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'Summer', right: 'Light cotton clothes' },
        { left: 'Monsoon', right: 'Umbrella and raincoat' },
        { left: 'Winter', right: 'Warm woollen sweater' },
      ],
      'Summer–Cotton, Monsoon–Umbrella, Winter–Woollen sweater!',
      'ಬೇಸಿಗೆ–ಹತ್ತಿ ಬಟ್ಟೆ, ಮಳೆಗಾಲ–ಕೊಡೆ, ಚಳಿಗಾಲ–ಸ್ವೆಟರ್.',
      'Seasonal dress',
      80
    ),
  ],
  'sea-scene-p78': [
    enMcq(
      'sea-p78-q2',
      'What is the theme of Unit 4 starting on Page 78?',
      'ಪುಟ 78 ರಲ್ಲಿ ಪ್ರಾರಂಭವಾಗುವ ಘಟಕ 4 ರ ವಿಷಯ ಯಾವುದು?',
      ['Seasons', 'Animals', 'Food', 'Alphabets'],
      'Seasons',
      'Unit 4 teaches us all about Seasons!',
      'ಘಟಕ 4 ಋತುಗಳ (Seasons) ಬಗ್ಗೆ ತಿಳಿಸುತ್ತದೆ.',
      'Unit 4 theme',
      78
    ),
    enFill(
      'sea-p78-q3',
      'Name the 4 seasons in order: Spring, Summer, ____, Winter.',
      'ನಾಲ್ಕು ಋತುಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ: Spring, Summer, ____ (ಮಳೆಗಾಲ), Winter.',
      'Monsoon',
      ['monsoon', 'Monsoon', 'rainy'],
      'Spring, Summer, Monsoon, and Winter!',
      'ವಸಂತ (Spring), ಬೇಸಿಗೆ (Summer), ಮಳೆಗಾಲ (Monsoon), ಚಳಿಗಾಲ (Winter).',
      'Four seasons',
      78
    ),
    enTf(
      'sea-p78-q4',
      'Different seasons bring different weather, flowers, fruits, and clothes.',
      'ಬೇರೆ ಬೇರೆ ಋತುಗಳು ವಿಭಿನ್ನ ಹವಾಮಾನ, ಹೂವು, ಹಣ್ಣು ಮತ್ತು ಬಟ್ಟೆಗಳನ್ನು ತರುತ್ತವೆ.',
      'True',
      'Yes! Every season has its own beauty and gifts.',
      'ಹೌದು! ಪ್ರತಿಯೊಂದು ಋತುವಿಗೂ ತನ್ನದೇ ವಿಶೇಷತೆ ಇದೆ.',
      'Season diversity',
      78
    ),
  ],
  'sea-scene-p81': [
    enMcq(
      'sea-p81-q2',
      'Which word rhymes with "rain" in the poem?',
      'ಪದ್ಯದಲ್ಲಿ "rain" ಪದದೊಂದಿಗೆ ಪ್ರಾಸವಾಗುವ ಪದ ಯಾವುದು?',
      ['again', 'day', 'pool', 'cold'],
      'again',
      'rain and again rhyme together!',
      'rain – again ಪ್ರಾಸ ಪದಗಳಾಗಿವೆ.',
      'Season rhymes',
      81
    ),
    enMatch(
      'sea-p81-q3',
      'Match each rhyming pair from Page 81:',
      'ಪುಟ 81 ರ ಪ್ರಾಸ ಪದಗಳನ್ನು ಹೊಂದಿಸಿ:',
      [
        { left: 'play', right: 'day' },
        { left: 'cool', right: 'pool' },
        { left: 'rain', right: 'again' },
        { left: 'days', right: 'rays' },
      ],
      'play–day, cool–pool, rain–again, days–rays!',
      'ಪ್ರಾಸ ಪದಗಳನ್ನು ಸರಿಯಾಗಿ ಹೊಂದಿಸಲಾಗಿದೆ.',
      'Rhyme pairs',
      81
    ),
    enTf(
      'sea-p81-q4',
      'Hot, Cool, Sunny, Rainy, Cold, and Windy are weather words.',
      'Hot, Cool, Sunny, Rainy, Cold, ಮತ್ತು Windy ಇವು ಹವಾಮಾನ ಪದಗಳಾಗಿವೆ.',
      'True',
      'Yes! We use these words to describe the weather each day.',
      'ಹೌದು! ಇಂದಿನ ಹವಾಮಾನ ಹೇಳಲು ಈ ಪದಗಳನ್ನು ಬಳಸುತ್ತೇವೆ.',
      'Weather words',
      81
    ),
  ],
  'sea-scene-p82': [
    enMcq(
      'sea-p82-q2',
      'Which season matches Flowers and Butterflies?',
      'ಹೂವುಗಳು ಮತ್ತು ಚಿಟ್ಟೆಗಳು ಯಾವ ಋತುವಿಗೆ ಹೊಂದುತ್ತವೆ?',
      ['Spring', 'Winter', 'Monsoon', 'Night'],
      'Spring',
      'Spring brings blooming flowers and dancing butterflies!',
      'ವಸಂತ ಋತುವಿನಲ್ಲಿ (Spring) ಹೂವುಗಳು ಮತ್ತು ಚಿಟ್ಟೆಗಳು ಕಾಣುತ್ತವೆ.',
      'Spring match',
      82
    ),
    enMatch(
      'sea-p82-q3',
      'Match each season to its special items:',
      'ಪ್ರತಿ ಋತುವನ್ನು ಅದಕ್ಕೆ ಸರಿಹೊಂದುವ ವಸ್ತುಗಳೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'Spring', right: 'Flowers & Butterflies' },
        { left: 'Summer', right: 'Cotton Frock & Fan' },
        { left: 'Monsoon', right: 'Raincoat & Umbrella' },
        { left: 'Winter', right: 'Woollen Sweater & Cap' },
      ],
      'Each season has its own matching clothes and weather items!',
      'ಪ್ರತಿ ಋತುವಿಗೂ ಸೂಕ್ತವಾದ ಬಟ್ಟೆ ಮತ್ತು ವಸ್ತುಗಳಿವೆ.',
      'Season clothes',
      82
    ),
    enTf(
      'sea-p82-q4',
      'Light cotton clothes keep us comfortable on hot Summer days.',
      'ಹಗುರವಾದ ಹತ್ತಿ ಬಟ್ಟೆಗಳು ಬೇಸಿಗೆಯ ಬಿಸಿಲಿನಲ್ಲಿ ಹಿತವಾಗಿರುತ್ತವೆ.',
      'True',
      'Yes! Cotton lets air pass through so we stay cool.',
      'ಹೌದು! ಹತ್ತಿ ಬಟ್ಟೆಗಳು ಬೇಸಿಗೆಯಲ್ಲಿ ತಂಪಾಗಿರಿಸುತ್ತವೆ.',
      'Summer wear',
      82
    ),
  ],
  'sea-scene-p83': [
    enMcq(
      'sea-p83-q2',
      'How do we speak about our favourite season using the Page 83 sentence frame?',
      'ಪುಟ 83 ರ ವಾಕ್ಯ ಮಾದರಿಯಲ್ಲಿ ಮೆಚ್ಚಿನ ಋತುವಿನ ಬಗ್ಗೆ ಹೇಗೆ ಮಾತನಾಡುತ್ತೇವೆ?',
      ['I like ___ because ___.', 'What are these?', 'Clap your hands.', 'Tap one knee.'],
      'I like ___ because ___.',
      'Use "I like ___ because ___." to explain why you love a season!',
      '"I like ___ because ___." ಎಂದು ಕಾರಣ ಸಹಿತ ಹೇಳಿ.',
      'Speaking frame',
      83
    ),
    enFill(
      'sea-p83-q3',
      'In Monsoon, we draw a bright ____ to keep us dry in rain.',
      'ಮಳೆಗಾಲದಲ್ಲಿ ಮಳೆಯಿಂದ ರಕ್ಷಣೆಗೆ ಬಣ್ಣದ ____ (ಕೊಡೆ) ಚಿತ್ರ ಬಿಡಿಸುತ್ತೇವೆ.',
      'umbrella',
      ['umbrella'],
      'An umbrella or raincoat keeps us dry in Monsoon!',
      'ಕೊಡೆ (umbrella) ಮಳೆಗಾಲದ ಚಿತ್ರದಲ್ಲಿರುತ್ತದೆ.',
      'Drawing prompt',
      83
    ),
    enMcq(
      'sea-p83-q4',
      'Which of these can we draw for our favourite season on Page 83?',
      'ಪುಟ 83 ರಲ್ಲಿ ನಮ್ಮ ನೆಚ್ಚಿನ ಋತುವಿಗಾಗಿ ಇವುಗಳಲ್ಲಿ ಯಾವ ಚಿತ್ರ ಬಿಡಿಸಬಹುದು?',
      [
        'Spring flowers, a Monsoon umbrella, or a Summer sun',
        'A deep-sea submarine',
        'A rocket on the moon',
        'A keyboard and mouse',
      ],
      'Spring flowers, a Monsoon umbrella, or a Summer sun',
      'Page 83 invites us to draw bright Spring flowers, a cool Monsoon umbrella, or a smiling Summer sun!',
      'ಪುಟ 83 ರಲ್ಲಿ ವಸಂತ ಹೂವುಗಳು, ಮಳೆಗಾಲದ ಕೊಡೆ ಅಥವಾ ಬೇಸಿಗೆ ಸೂರ್ಯನ ಚಿತ್ರ ಬಿಡಿಸಬಹುದು!',
      'Season drawing',
      83
    ),
  ],

  // ---------------------------------------------------------------------------
  // 9. ANANDI'S RAINBOW
  // ---------------------------------------------------------------------------
  'ana-scene-1': [
    enMcq(
      'ana-s1-q3',
      'Where was Anandi when she saw the bright rainbow?',
      'ಆನಂದಿ ಪ್ರಕಾಶಮಾನವಾದ ಕಾಮನಬಿಲ್ಲನ್ನು ನೋಡಿದಾಗ ಎಲ್ಲಿ ಇದ್ದಳು?',
      ['Looking out of her window', 'Under a banyan tree', 'At Grandpa’s farm', 'Inside a market'],
      'Looking out of her window',
      'She woke up and looked out of her window to see the huge bright rainbow!',
      'ಅವಳು ಎಚ್ಚರವಾಗಿ ತನ್ನ ಕಿಟಕಿಯಿಂದ ಹೊರಗೆ ನೋಡಿದಾಗ ಕಾಮನಬಿಲ್ಲು ಕಂಡಿತು.',
      'Story opening',
      84
    ),
    enTf(
      'ana-s1-q4',
      'A rainbow appeared across the clear sky right after it stopped raining and the sun came out.',
      'ಮಳೆ ನಿಂತು ಸೂರ್ಯ ಬಂದ ನಂತರ ಆಕಾಶದಲ್ಲಿ ಕಾಮನಬಿಲ್ಲು ಮೂಡಿತು.',
      'True',
      'Yes! Sunlight shining through raindrops creates a rainbow!',
      'ಹೌದು! ಮಳೆಯ ನಂತರ ಬಿಸಿಲು ಬಂದಾಗ ಕಾಮನಬಿಲ್ಲು ಕಾಣುತ್ತದೆ.',
      'Rainbow science',
      84
    ),
    enFill(
      'ana-s1-q5',
      'Anandi saw a huge bright rainbow across a clear ____ sky!',
      'ಆನಂದಿ ಶುಭ್ರವಾದ ____ (blue) ಆಕಾಶದಲ್ಲಿ ದೊಡ್ಡ ಕಾಮನಬಿಲ್ಲನ್ನು ನೋಡಿದಳು!',
      'blue',
      ['blue', 'Blue'],
      'There was a huge bright rainbow across a clear blue sky!',
      'ಶುಭ್ರವಾದ ನೀಲಿ (blue) ಆಕಾಶದಲ್ಲಿ ಕಾಮನಬಿಲ್ಲು ಕಾಣಿಸಿತು!',
      'Sky colour',
      84
    ),
  ],
  'ana-scene-2': [
    enMcq(
      'ana-s2-q4',
      'Where did Anandi run with her favourite cat Milli?',
      'ಆನಂದಿ ತನ್ನ ಪ್ರೀತಿಯ ಬೆಕ್ಕು ಮಿಲ್ಲಿ ಜೊತೆ ಎಲ್ಲಿಗೆ ಓಡಿದಳು?',
      ['Out to the garden', 'To the pond', 'To the train station', 'Back to bed'],
      'Out to the garden',
      'Anandi ran out to the garden with Milli to paint her flowers!',
      'ಆನಂದಿ ಮಿಲ್ಲಿಯೊಂದಿಗೆ ತೋಟಕ್ಕೆ (garden) ಓಡಿದಳು.',
      'Story setting',
      85
    ),
    enTf(
      'ana-s2-q5',
      'Anandi loved to draw and paint the flowers in her garden.',
      'ಆನಂದಿಗೆ ಚಿತ್ರ ಬಿಡಿಸುವುದು ಮತ್ತು ತೋಟದ ಹೂವುಗಳಿಗೆ ಬಣ್ಣ ಹಚ್ಚುವುದು ತುಂಬಾ ಇಷ್ಟವಿತ್ತು.',
      'True',
      'Yes! Anandi painted her garden flowers in rainbow colours!',
      'ಹೌದು! ಅವಳು ಹೂವುಗಳಿಗೆ ಕಾಮನಬಿಲ್ಲಿನ ಬಣ್ಣಗಳನ್ನು ಹಚ್ಚಿದಳು.',
      'Anandi’s hobby',
      85
    ),
  ],
  'ana-scene-p86': [
    enMcq(
      'ana-p86-q2',
      'How many colours are there in a rainbow?',
      'ಒಂದು ಕಾಮನಬಿಲ್ಲಿನಲ್ಲಿ ಒಟ್ಟು ಎಷ್ಟು ಬಣ್ಣಗಳಿರುತ್ತವೆ?',
      ['7 colours', '3 colours', '2 colours', '10 colours'],
      '7 colours',
      'A rainbow has 7 bright colours: V-I-B-G-Y-O-R!',
      'ಕಾಮನಬಿಲ್ಲಿನಲ್ಲಿ 7 ಬಣ್ಣಗಳಿರುತ್ತವೆ (VIBGYOR).',
      'Rainbow count',
      86
    ),
    enMatch(
      'ana-p86-q3',
      'Match the VIBGYOR letters to their rainbow colour names:',
      'VIBGYOR ಅಕ್ಷರಗಳನ್ನು ಅವುಗಳ ಬಣ್ಣದ ಹೆಸರಿನೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'V', right: 'Violet' },
        { left: 'B', right: 'Blue' },
        { left: 'Y', right: 'Yellow' },
        { left: 'R', right: 'Red' },
      ],
      'V–Violet, I–Indigo, B–Blue, G–Green, Y–Yellow, O–Orange, R–Red!',
      'ಕಾಮನಬಿಲ್ಲಿನ ಬಣ್ಣಗಳನ್ನು ಸರಿಯಾಗಿ ಹೊಂದಿಸಲಾಗಿದೆ.',
      'VIBGYOR colours',
      86
    ),
    enFill(
      'ana-p86-q4',
      'What does the letter "O" stand for in VIBGYOR?',
      'VIBGYOR ನಲ್ಲಿ "O" ಅಕ್ಷರ ಯಾವ ಬಣ್ಣವನ್ನು ಸೂಚಿಸುತ್ತದೆ?',
      'Orange',
      ['orange', 'Orange'],
      'O stands for Orange!',
      'O ಎಂದರೆ Orange (ಕಿತ್ತಳೆ ಬಣ್ಣ).',
      'VIBGYOR O',
      86
    ),
  ],
  'ana-scene-p87': [
    enMcq(
      'ana-p87-q2',
      'What colour is the clear sky in Anandi’s garden?',
      'ಆನಂದಿಯ ತೋಟದ ಮೇಲಿರುವ ಶುಭ್ರ ಆಕಾಶದ ಬಣ್ಣ ಯಾವುದು?',
      ['Blue', 'Violet', 'Red', 'Black'],
      'Blue',
      'Clear Sky → Blue!',
      'ಶುಭ್ರ ಆಕಾಶವು ನೀಲಿ (Blue) ಬಣ್ಣದ್ದಾಗಿದೆ.',
      'Nature colours',
      87
    ),
    enMatch(
      'ana-p87-q3',
      'Match each object from Anandi’s garden to its colour:',
      'ತೋಟದ ಪ್ರತಿಯೊಂದು ವಸ್ತುವನ್ನು ಅದರ ಬಣ್ಣದೊಂದಿಗೆ ಹೊಂದಿಸಿ:',
      [
        { left: 'Clear Sky', right: 'Blue' },
        { left: 'Garden Leaves', right: 'Green' },
        { left: 'Smiling Sun', right: 'Yellow' },
        { left: 'Cute Cat Milli', right: 'Orange' },
      ],
      'Sky–Blue, Leaves–Green, Sun–Yellow, Milli–Orange!',
      'ತೋಟದ ವಸ್ತುಗಳು ಮತ್ತು ಅವುಗಳ ಬಣ್ಣಗಳು.',
      'Garden colour match',
      87
    ),
    enTf(
      'ana-p87-q4',
      'Garden leaves are painted green in nature.',
      'ತೋಟದ ಎಲೆಗಳು ಹಸಿರು (green) ಬಣ್ಣದಲ್ಲಿರುತ್ತವೆ.',
      'True',
      'Yes! Green leaves make the garden look fresh.',
      'ಹೌದು! ಹಸಿರು ಎಲೆಗಳು ತೋಟಕ್ಕೆ ಸೊಬಗು ನೀಡುತ್ತವೆ.',
      'Green leaves',
      87
    ),
  ],
  'ana-scene-p88': [
    enMcq(
      'ana-p88-q2',
      'What sits at both ends or beside our drawn rainbow in the Page 88 drawing?',
      'ಪುಟ 88 ರ ಚಿತ್ರದಲ್ಲಿ ಕಾಮನಬಿಲ್ಲಿನ ಜೊತೆ ಆಕಾಶದಲ್ಲಿ ಏನನ್ನು ಬಿಡಿಸುತ್ತೇವೆ?',
      ['Two fluffy white clouds', 'Four umbrellas', 'Five monkeys', 'Three caps'],
      'Two fluffy white clouds',
      'Draw a curved rainbow across the sky and two fluffy white clouds!',
      'ಆಕಾಶದಲ್ಲಿ ಕಾಮನಬಿಲ್ಲಿನ ಜೊತೆ ಎರಡು ಬಿಳಿ ಮೋಡಗಳನ್ನು (clouds) ಬಿಡಿಸುತ್ತೇವೆ.',
      'Drawing rainbow',
      88
    ),
    enFill(
      'ana-p88-q3',
      'We curve our crayon smoothly like a ____ in the sky.',
      'ಆಕಾಶದಲ್ಲಿ ____ (ಸೇತುವೆ) ತರಹ ಬಾಗಿಸಿ ಕಾಮನಬಿಲ್ಲು ಬಿಡಿಸುತ್ತೇವೆ.',
      'bridge',
      ['bridge', 'arch'],
      'Curve your crayon smoothly like a bridge in the sky!',
      'ಸೇತುವೆ (bridge) ಆಕಾರದಲ್ಲಿ ಬಾಗಿಸಿ ಚಿತ್ರ ಬಿಡಿಸಿ.',
      'Rainbow arch',
      88
    ),
    enTf(
      'ana-p88-q4',
      'Drawing curved rainbow arches practises fine hand control and creativity.',
      'ಬಾಗಿದ ಕಾಮನಬಿಲ್ಲು ರೇಖೆಗಳನ್ನು ಎಳೆಯುವುದರಿಂದ ಕೈ ನಿಯಂತ್ರಣ ಮತ್ತು ಸೃಜನಶೀಲತೆ ಬೆಳೆಯುತ್ತದೆ.',
      'True',
      'Yes! Tracing curves helps both drawing and handwriting!',
      'ಹೌದು! ಇದು ಚಿತ್ರಕಲೆ ಮತ್ತು ಬರವಣಿಗೆಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      'Fine motor skill',
      88
    ),
  ],
  'ana-scene-p89': [
    enMcq(
      'ana-p89-q2',
      'Why did Anandi leave the yellow colour for the Sun?',
      'ಆನಂದಿ ಹಳದಿ ಬಣ್ಣವನ್ನು ಸೂರ್ಯನಿಗಾಗಿ ಏಕೆ ಬಿಟ್ಟಳು?',
      ['So everyone in the world could enjoy warm sunshine', 'Because her yellow crayon broke', 'Because she disliked yellow', 'Because Milli ate it'],
      'So everyone in the world could enjoy warm sunshine',
      'Anandi kindly left yellow for the bright Sun so everyone could enjoy sunshine!',
      'ಎಲ್ಲರಿಗೂ ಬೆಚ್ಚಗಿನ ಬಿಸಿಲು ಸಿಗಲೆಂದು ಆನಂದಿ ಸೂರ್ಯನಿಗೆ ಹಳದಿ ಬಣ್ಣ ಬಿಟ್ಟಳು.',
      'Sharing kindness',
      89
    ),
    enFill(
      'ana-p89-q3',
      'Sharing makes everyone ____ brighter every day!',
      'ಹಂಚಿಕೊಳ್ಳುವುದರಿಂದ ಪ್ರತಿಯೊಬ್ಬರೂ ಪ್ರತಿದಿನ ಪ್ರಕಾಶಮಾನವಾಗಿ ____ (ಹೊಳೆಯುತ್ತಾರೆ)!',
      'shine',
      ['shine'],
      'Sharing makes nature and friendship shine brighter!',
      'ಹಂಚಿಕೊಳ್ಳುವುದು ಸ್ನೇಹವನ್ನು ಬೆಳಗುತ್ತದೆ (shine).',
      'Unit takeaway',
      89
    ),
    enMcq(
      'ana-p89-q4',
      'Which two lessons mark the start and end of our Class 1 English book celebrated on Page 89?',
      'ಪುಟ 89 ರಲ್ಲಿ ಸಂಭ್ರಮಿಸುವ ಒಂದನೇ ತರಗತಿಯ ಇಂಗ್ಲಿಷ್ ಪುಸ್ತಕದ ಮೊದಲ ಮತ್ತು ಕೊನೆಯ ಪಾಠಗಳು ಯಾವುವು?',
      [
        'Two Little Hands to Anandi’s Rainbow',
        'Only Alphabet Z',
        'Counting to 1000',
        'Space Travel',
      ],
      'Two Little Hands to Anandi’s Rainbow',
      'Congratulations! We explored every page from Two Little Hands to Anandi’s Rainbow!',
      'ಅಭಿನಂದನೆಗಳು! ನಾವು Two Little Hands ನಿಂದ Anandi’s Rainbow ವರೆಗೆ ಎಲ್ಲಾ ಪುಟಗಳನ್ನು ಕಲಿತಿದ್ದೇವೆ!',
      'Book journey',
      89
    ),
  ],
};
