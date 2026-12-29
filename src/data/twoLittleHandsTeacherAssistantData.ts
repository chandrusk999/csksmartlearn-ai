export interface TeacherEnglishPhrase {
  en: string;
  kn: string;
  whenToUse: string;
}

export interface ClassroomEnglishCategory {
  id: 'starting' | 'instructions' | 'questions' | 'encouraging';
  titleEn: string;
  titleKn: string;
  phrases: TeacherEnglishPhrase[];
}

export interface ResponseHandlingItem {
  id: 'correct' | 'wrong' | 'no_response';
  titleEn: string;
  titleKn: string;
  toneClass: string;
  sayEn: string[];
  guidanceKn: string;
}

export interface ConversationScriptStep {
  stepTitle: string;
  teacherActionKn: string;
  teacherInstructionKn: string;
  teacherSaysEn: string[];
  expectedStudentResponse: string;
  followUpEn: string;
  visualDemoKn: string;
  positiveFeedbackEn: string;
  ifNoResponseEn: string;
  ifNoResponseKn: string;
}

export interface BigBookPageScript {
  slideId: string;
  teacherSaysEn: string[];
  childrenActionKn: string;
  answerEn: string;
}

export interface SceneTeacherGuide {
  sceneId: string;
  sceneNumber: number;
  sceneIntroKn: string;
  beforeYouTeach: {
    preparationKn: string[];
    materialsNeeded: string[];
    firstImages: string;
    firstWords: string[];
    firstAudio: string;
    firstQuestions: string[];
  };
  howToStartKn: string;
  whatToSayEn: TeacherEnglishPhrase[];
  howToDemonstrateKn: string;
  howToInteractKn: string;
  interactionTechniques: string[];
  expectedResponsesEn: string[];
  ifNoResponse: {
    teacherSaysEn: string[];
    teacherTipKn: string;
  };
  additionalTeachingTipsKn: string[];
  howToConcludeKn: string;
  textbookTeacherInstructions: {
    hasOfficialNote: boolean;
    officialNoteText?: string;
    howToImplementKn: string;
    teacherEnglishScript: string[];
    expectedResponse: string;
  };
  conversationScript: ConversationScriptStep[];
  teacherReflectionChecklistKn: string[];
  bigBookScripts: BigBookPageScript[];
}

export const COMMON_CLASSROOM_ENGLISH_BANK: ClassroomEnglishCategory[] = [
  {
    id: 'starting',
    titleEn: 'Starting the Class',
    titleKn: 'ತರಗತಿ ಆರಂಭಿಸುವಾಗ',
    phrases: [
      { en: 'Good morning, children!', kn: 'ಶುಭೋದಯ ಮಕ್ಕಳೇ!', whenToUse: 'When entering the class' },
      { en: 'How are you today?', kn: 'ಇಂದು ನೀವು ಹೇಗಿದ್ದೀರಿ?', whenToUse: 'To greet cheerfully' },
      { en: 'Are you ready to learn?', kn: 'ಕಲಿಯಲು ಸಿದ್ಧರಿದ್ದೀರಾ?', whenToUse: 'Before starting a scene' },
      { en: 'Let us start.', kn: 'ಈಗ ಆರಂಭಿಸೋಣ.', whenToUse: 'Right before the first picture' },
    ],
  },
  {
    id: 'instructions',
    titleEn: 'Giving Instructions',
    titleKn: 'ಸೂಚನೆ ನೀಡುವಾಗ',
    phrases: [
      { en: 'Look at the picture.', kn: 'ಚಿತ್ರವನ್ನು ನೋಡಿ.', whenToUse: 'Showing a Big Book page' },
      { en: 'Listen carefully.', kn: 'ಗಮನವಿಟ್ಟು ಕೇಳಿ.', whenToUse: 'Before playing audio' },
      { en: 'Repeat after me.', kn: 'ನನ್ನ ನಂತರ ಹೇಳಿ.', whenToUse: 'Choral word practice' },
      { en: 'Say it aloud.', kn: 'ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ.', whenToUse: 'Encouraging shy learners' },
      { en: 'Show me your hands.', kn: 'ನಿಮ್ಮ ಕೈಗಳನ್ನು ತೋರಿಸಿ.', whenToUse: 'Action rhyme check' },
      { en: 'Point to your nose.', kn: 'ನಿಮ್ಮ ಮೂಗನ್ನು ತೋರಿಸಿ.', whenToUse: 'Body parts practice' },
      { en: 'Stand up.', kn: 'ಎದ್ದು ನಿಲ್ಲಿ.', whenToUse: 'Before action songs' },
      { en: 'Sit down.', kn: 'ಕುಳಿತುಕೊಳ್ಳಿ.', whenToUse: 'After action songs' },
      { en: 'Very good!', kn: 'ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!', whenToUse: 'Right after following instructions' },
    ],
  },
  {
    id: 'questions',
    titleEn: 'Asking Questions',
    titleKn: 'ಪ್ರಶ್ನೆ ಕೇಳುವಾಗ',
    phrases: [
      { en: 'What can you see?', kn: 'ನೀವು ಏನು ನೋಡುತ್ತಿದ್ದೀರಿ?', whenToUse: 'Opening a new picture' },
      { en: 'What is this?', kn: 'ಇದು ಏನು?', whenToUse: 'Pointing to one object/part' },
      { en: 'What are these?', kn: 'ಇವು ಏನು?', whenToUse: 'Pointing to two or more parts' },
      { en: 'How many do you see?', kn: 'ಎಷ್ಟು ಕಾಣುತ್ತಿವೆ?', whenToUse: 'Counting hands, legs, eyes' },
      { en: 'Can you say it?', kn: 'ನೀವು ಹೇಳಬಲ್ಲಿರಾ?', whenToUse: 'Inviting a child to answer' },
      { en: 'Who can answer?', kn: 'ಯಾರು ಉತ್ತರಿಸಬಲ್ಲರು?', whenToUse: 'Open class question' },
      { en: 'Shall we try again?', kn: 'ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸೋಣವೇ?', whenToUse: 'When a child needs another try' },
    ],
  },
  {
    id: 'encouraging',
    titleEn: 'Encouraging Children',
    titleKn: 'ಮಕ್ಕಳನ್ನು ಪ್ರೋತ್ಸಾಹಿಸುವಾಗ',
    phrases: [
      { en: 'Good try!', kn: 'ಒಳ್ಳೆಯ ಪ್ರಯತ್ನ!', whenToUse: 'When the child attempts' },
      { en: 'Well done!', kn: 'ಭಲೆ, ಚೆನ್ನಾಗಿ ಮಾಡಿದಿರಿ!', whenToUse: 'After a correct answer' },
      { en: 'Excellent!', kn: 'ಅದ್ಭುತ!', whenToUse: 'When a child speaks clearly' },
      { en: "That's right!", kn: 'ಅದು ಸರಿ!', whenToUse: 'Confirming a student answer' },
      { en: 'Very nice!', kn: 'ತುಂಬಾ ಸುಂದರ!', whenToUse: 'Praising drawing or reading' },
      { en: "Don't worry. Try again.", kn: 'ಚಿಂತಿಸಬೇಡಿ, ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.', whenToUse: 'Supporting a wrong answer' },
      { en: "Let's say it together.", kn: 'ಎಲ್ಲರೂ ಒಟ್ಟಾಗಿ ಹೇಳೋಣ.', whenToUse: 'Helping hesitant children' },
    ],
  },
];

export const RESPONSE_HANDLING_GUIDE: ResponseHandlingItem[] = [
  {
    id: 'correct',
    titleEn: 'If the Child Answers Correctly',
    titleKn: 'ಮಗು ಸರಿಯಾಗಿ ಉತ್ತರಿಸಿದರೆ',
    toneClass: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    sayEn: ['Excellent!', 'Very good!', 'Can you say it again?'],
    guidanceKn: 'ನಗುಮುಖದಿಂದ ಮೆಚ್ಚುಗೆ ಸೂಚಿಸಿ, ಇಡೀ ತರಗತಿಗೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಲು ಹೇಳಿ.',
  },
  {
    id: 'wrong',
    titleEn: 'If the Child Answers Incorrectly',
    titleKn: 'ಮಗು ತಪ್ಪು ಉತ್ತರ ನೀಡಿದರೆ',
    toneClass: 'border-amber-200 bg-amber-50 text-amber-900',
    sayEn: ['Good try!', 'Look at the picture again.', 'Let us try together.'],
    guidanceKn: 'ಮಗುವನ್ನು ಎಂದಿಗೂ ಬೈಯಬೇಡಿ ಅಥವಾ ನಗಬೇಡಿ. ಚಿತ್ರ ತೋರಿಸಿ ಮೆಲ್ಲನೆ ಸಹಾಯ ಮಾಡಿ.',
  },
  {
    id: 'no_response',
    titleEn: 'If the Child Does Not Respond',
    titleKn: 'ಮಗು ಉತ್ತರಿಸದೆ ಮೌನವಾಗಿದ್ದರೆ',
    toneClass: 'border-sky-200 bg-sky-50 text-sky-900',
    sayEn: ["That's okay.", 'Listen to me.', 'Let us say it together.'],
    guidanceKn: 'ಮೊದಲು ಶಿಕ್ಷಕರೇ ಅಭಿನಯದೊಂದಿಗೆ ಉತ್ತರಿಸಿ, ನಂತರ ಮಗುವಿಗೆ ಒಟ್ಟಾಗಿ ಹೇಳಲು ಅವಕಾಶ ನೀಡಿ.',
  },
];

export const SCENE_TEACHER_GUIDES: Record<string, SceneTeacherGuide> = {
  // SCENE 1
  'tlh-s1': {
    sceneId: 'tlh-s1',
    sceneNumber: 1,
    sceneIntroKn:
      'ಈ Scene ನಲ್ಲಿ ಮಕ್ಕಳು "Two Little Hands" ಹಾಡನ್ನು ಅಭಿನಯದೊಂದಿಗೆ ಕಲಿಯುತ್ತಾರೆ. hands, legs, eyes, head, ears, nose, mouth ಪದಗಳನ್ನು ಸಂತೋಷದಿಂದ ಪರಿಚಯಿಸೋಣ.',
    beforeYouTeach: {
      preparationKn: [
        'ಮಕ್ಕಳನ್ನು ಶಿಕ್ಷಕರ ಕಡೆಗೆ ಗಮನ ಹರಿಸುವಂತೆ ಅರ್ಧವೃತ್ತದಲ್ಲಿ ಕುಳ್ಳಿರಿಸಿ.',
        'ದೊಡ್ಡ ಪರದೆಯಲ್ಲಿ ಎರಡು ಕೈಗಳ Big Book ಚಿತ್ರ ತೆರೆಯಲು ಸಿದ್ಧರಾಗಿ.',
        'ಹಾಡನ್ನು ಅಭಿನಯದೊಂದಿಗೆ ಹಾಡಲು ಸ್ವತಃ ಒಂದು ಬಾರಿ ತಾಲೀಮು ಮಾಡಿ.',
      ],
      materialsNeeded: ['Big Book (Pages 1–2)', 'Audio Player', 'Your own hands, eyes, ears, nose & mouth for actions!'],
      firstImages: 'Two Little Hands textbook illustration & individual body part Big Book cards',
      firstWords: ['hands', 'legs', 'eyes', 'head', 'ears', 'nose', 'mouth'],
      firstAudio: 'Listen & Repeat → "Two little hands go clap, clap, clap." (Slow → Normal)',
      firstQuestions: ['What can you see?', 'How many hands do you have?', 'What helps us see?'],
    },
    howToStartKn:
      'ನಗುಮುಖದಿಂದ "Good morning, children!" ಎಂದು ಶುರುಮಾಡಿ. ನಿಮ್ಮ ಎರಡು ಕೈಗಳನ್ನು ಮೇಲಕ್ಕೆ ಎತ್ತಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಮಕ್ಕಳ ಗಮನ ಸೆಳೆಯಿರಿ.',
    whatToSayEn: [
      { en: 'Good morning, children!', kn: 'ಶುಭೋದಯ ಮಕ್ಕಳೇ!', whenToUse: 'Greeting' },
      { en: 'Look at this picture.', kn: 'ಈ ಚಿತ್ರವನ್ನು ನೋಡಿ.', whenToUse: 'Showing Big Book' },
      { en: 'Show me your two hands.', kn: 'ನಿಮ್ಮ ಎರಡು ಕೈಗಳನ್ನು ತೋರಿಸಿ.', whenToUse: 'Warm-up' },
      { en: 'How many hands do you have?', kn: 'ನಿಮಗೆ ಎಷ್ಟು ಕೈಗಳಿವೆ?', whenToUse: 'Asking' },
      { en: 'Let us clap our hands.', kn: 'ನಾವೆಲ್ಲರೂ ಚಪ್ಪಾಳೆ ತಟ್ಟೋಣ.', whenToUse: 'Action' },
      { en: 'Two little hands go clap, clap, clap.', kn: 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತವೆ.', whenToUse: 'Rhyme singing' },
    ],
    howToDemonstrateKn:
      'ಪ್ರತಿ ಸಾಲಿಗೂ ನಿಮ್ಮ ದೇಹದ ಭಾಗವನ್ನು ತೋರಿಸಿ ಅಭಿನಯ ಮಾಡಿ: clap (ಚಪ್ಪಾಳೆ), tap (ಪಾದ ತಟ್ಟಿ), open wide (ಕಣ್ಣು ಅಗಲಿಸಿ), side to side (ತಲೆ ಅಲ್ಲಾಡಿಸಿ).',
    howToInteractKn:
      'ಮೊದಲು ಶಿಕ್ಷಕರು ಹಾಡಿ ತೋರಿಸಿ. ನಂತರ ಮಕ್ಕಳನ್ನು ಒಟ್ಟಾಗಿ ಹಾಡಿಸಿ. ಕೊನೆಗೆ ಒಬ್ಬೊಬ್ಬ ಮಗುವನ್ನು ಎದ್ದು ನಿಲ್ಲಿಸಿ ಕೈ ಅಥವಾ ಮೂಗು ತೋರಿಸಲು ಹೇಳಿ.',
    interactionTechniques: ['Teacher to Whole Class', 'Action and Response', 'Listen and Repeat', 'Picture Discussion'],
    expectedResponsesEn: ['Hands.', 'Two hands.', 'Two legs.', 'Clap, clap, clap!', 'Eyes / Ears / Nose / Mouth.'],
    ifNoResponse: {
      teacherSaysEn: ['Look at my hands.', 'One, two.', 'Now show me your hands.'],
      teacherTipKn: 'ಮಕ್ಕಳು ನಾಚಿಕೆಪಟ್ಟರೆ ನೀವೇ ಮೊದಲು 1, 2 ಎಂದು ಎಣಿಸಿ ಕೈ ಎತ್ತಿ ತೋರಿಸಿ. ನಂತರ ಒಟ್ಟಾಗಿ ಮಾಡಿಸಿ.',
    },
    additionalTeachingTipsKn: [
      'Additional Teaching Tip: "little" ಪದ ಹೇಳುವಾಗ ಕೈಬೆರಳಿನಿಂದ ಚಿಕ್ಕದಾಗಿ ತೋರಿಸಿ — ಮಕ್ಕಳಿಗೆ ಅರ್ಥ ತಕ್ಷಣ ಹಿಡಿಯುತ್ತದೆ.',
      'Additional Teaching Tip: ಹಾಡಿನ ವೇಗವನ್ನು ಮೊದಲ ಬಾರಿ ನಿಧಾನವಾಗಿ ಇಡಿ, ಎರಡನೇ ಬಾರಿ ಖುಷಿಯಿಂದ ಸ್ವಲ್ಪ ವೇಗವಾಗಿ ಹಾಡಿಸಿ.',
    ],
    howToConcludeKn:
      'ಕೊನೆಯಲ್ಲಿ ಎಲ್ಲಾ 7 ಪದಗಳನ್ನು (hands, legs, eyes, head, ears, nose, mouth) ಒಟ್ಟಾಗಿ ಹೇಳಿಸಿ, ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಮಕ್ಕಳನ್ನು ಅಭಿನಂದಿಸಿ.',
    textbookTeacherInstructions: {
      hasOfficialNote: false,
      howToImplementKn:
        'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 1–2 ರ "Let us sing" ಹಾಡನ್ನು ಅಭಿನಯದೊಂದಿಗೆ ಮಕ್ಕಳಿಗೆ ಕಲಿಸಿ. New Words ಮತ್ತು Sight Words ("one", "to") ಅನ್ನು ಬೆರಳಿಟ್ಟು ಓದಿಸಿ.',
      teacherEnglishScript: [
        'Let us sing together!',
        'Repeat after me: Two little hands go clap, clap, clap.',
        'Point to the word "one".',
      ],
      expectedResponse: 'Children sing with actions and point to "one" and "to".',
    },
    conversationScript: [
      {
        stepTitle: '1. Greeting & Hands Introduction',
        teacherActionKn: 'ಶಿಕ್ಷಕರು ನಗುತ್ತಾ ತಮ್ಮ ಎರಡು ಕೈಗಳನ್ನು ತೋರಿಸಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಬೇಕು.',
        teacherInstructionKn: 'ಮಕ್ಕಳಿಗೆ ತಮ್ಮ ಎರಡು ಕೈಗಳನ್ನು ತೋರಿಸಲು ಹೇಳಿ.',
        teacherSaysEn: ['Good morning, children!', 'Are you ready?', 'Look at your hands.', 'Show me your two hands.', 'How many hands do you have?'],
        expectedStudentResponse: 'Two hands.',
        followUpEn: 'Excellent! These are your hands. Let us clap our hands.',
        visualDemoKn: 'Big Book ನ "Two Little Hands" ಚಿತ್ರವನ್ನು ದೊಡ್ಡದಾಗಿ ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Very good! Two little hands go clap, clap, clap!',
        ifNoResponseEn: 'Look at my hands. One, two. Now show me your hands.',
        ifNoResponseKn: 'ನೀವೇ ಕೈಗಳನ್ನು ಎಣಿಸಿ ತೋರಿಸಿ ಮಕ್ಕಳನ್ನು ಅನುಸರಿಸಲು ಹೇಳಿ.',
      },
      {
        stepTitle: '2. Legs & Eyes Rhyme Lines',
        teacherActionKn: 'ಶಿಕ್ಷಕರು ಪಾದಗಳಿಂದ ಟ್ಯಾಪ್ ಮಾಡಿ, ನಂತರ ಕಣ್ಣುಗಳನ್ನು ಅಗಲವಾಗಿ ತೆರೆದು ತೋರಿಸಿ.',
        teacherInstructionKn: 'legs ಮತ್ತು eyes ಚಿತ್ರಗಳನ್ನು ತೋರಿಸಿ ಹಾಡಿನ ಸಾಲು ಹೇಳಿಸಿ.',
        teacherSaysEn: ['Look at these legs.', 'Let us tap our feet.', 'Two little legs go tap, tap, tap.', 'Now open your eyes wide!'],
        expectedStudentResponse: 'Tap, tap, tap! / Eyes!',
        followUpEn: 'What helps us look around?',
        visualDemoKn: 'Big Book ಪುಟ 3 (Legs) ಮತ್ತು 4 (Eyes) ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Well done! Two little eyes are open wide.',
        ifNoResponseEn: 'Point to your eyes. Say eyes with me.',
        ifNoResponseKn: 'ನಿಮ್ಮ ಕಣ್ಣುಗಳನ್ನು ತೋರಿಸಿ ಮಕ್ಕಳಿಂದ "eyes" ಎಂದು ಹೇಳಿಸಿ.',
      },
      {
        stepTitle: '3. Head, Ears, Nose & Mouth',
        teacherActionKn: 'ತಲೆ ಅಲ್ಲಾಡಿಸಿ, ಕಿವಿ, ಮೂಗು ಮತ್ತು ಬಾಯಿ ಒಂದೊಂದಾಗಿ ಮುಟ್ಟಿ ತೋರಿಸಿ.',
        teacherInstructionKn: 'ಪ್ರತಿ ದೇಹದ ಭಾಗಕ್ಕೆ ಚಿತ್ರ → ಪದ → ಅಭಿನಯ ಕ್ರಮ ಅನುಸರಿಸಿ.',
        teacherSaysEn: ['One little head goes side to side.', 'Two little ears to hear any sound.', 'One little nose to smell and breathe.', 'One little mouth that likes to eat.'],
        expectedStudentResponse: 'Children touch head, ears, nose, and mouth.',
        followUpEn: 'I have a little body that belongs to...?',
        visualDemoKn: 'Big Book ನ Head, Ears, Nose, Mouth ಪುಟಗಳನ್ನು ಒಂದೊಂದಾಗಿ ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Super! Everyone sang so nicely!',
        ifNoResponseEn: 'Touch your nose with me. Say: nose.',
        ifNoResponseKn: 'ಒಟ್ಟಿಗೆ ನಿಧಾನವಾಗಿ ಒಂದು ಪದ ಹೇಳಿಸಿ.',
      },
    ],
    teacherReflectionChecklistKn: [
      'ಬಹುತೇಕ ಮಕ್ಕಳು hands, legs, eyes, nose ಪದಗಳನ್ನು ಗುರುತಿಸಿದರೇ?',
      'ಮಕ್ಕಳು ಹಾಡಿಗೆ ತಕ್ಕಂತೆ ಅಭಿನಯ ಮಾಡಿದರೇ?',
      'ಮೌನವಾಗಿದ್ದ ಮಕ್ಕಳಿಗೆ ಮತ್ತೊಮ್ಮೆ ಅವಕಾಶ ನೀಡಿದಿರಾ?',
    ],
    bigBookScripts: [
      { slideId: 's1-bb-p1', teacherSaysEn: ['Children, look at textbook page 1.', 'What are the children doing?', 'Let us sing together!'], childrenActionKn: 'ಮಕ್ಕಳು ಚಿತ್ರ ನೋಡಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಹಾಡಬೇಕು.', answerEn: 'They are clapping their hands and singing.' },
      { slideId: 's1-bb-p2', teacherSaysEn: ['Look at our eyes, ears, nose, and mouth.', 'Can you find the sight words "one" and "to"?'], childrenActionKn: 'ಮಕ್ಕಳು ಕಣ್ಣು, ಕಿವಿ, ಮೂಗು, ಬಾಯಿ ತೋರಿಸಿ "one", "to" ಓದಬೇಕು.', answerEn: 'Sight words: one, to.' },
      { slideId: 's1-bb-hands', teacherSaysEn: ['Children, look at this picture.', 'What can you see?', 'How many hands?', 'Let us clap our hands!'], childrenActionKn: 'ಎರಡು ಕೈಗಳನ್ನು ಎತ್ತಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಹಾಡಬೇಕು.', answerEn: 'Two hands!' },
      { slideId: 's1-bb-legs', teacherSaysEn: ['Look at these legs.', 'How many legs do you have?', 'Let us tap our feet!'], childrenActionKn: 'ಪಾದಗಳಿಂದ ಟ್ಯಾಪ್, ಟ್ಯಾಪ್, ಟ್ಯಾಪ್ ಮಾಡಬೇಕು.', answerEn: 'We tap and walk with our legs.' },
      { slideId: 's1-bb-eyes', teacherSaysEn: ['Look at these two eyes.', 'Open your eyes wide!', 'What helps us look around?'], childrenActionKn: 'ಕಣ್ಣುಗಳನ್ನು ಅಗಲವಾಗಿ ತೆರೆದು ತೋರಿಸಬೇಕು.', answerEn: 'Our eyes help us look around.' },
      { slideId: 's1-bb-head', teacherSaysEn: ['One little head goes side to side.', 'How many heads do you have?'], childrenActionKn: 'ತಲೆಯನ್ನು ನಿಧಾನವಾಗಿ ಅತ್ತಿಂದಿತ್ತ ಅಲ್ಲಾಡಿಸಬೇಕು.', answerEn: 'One head.' },
      { slideId: 's1-bb-ears', teacherSaysEn: ['Two little ears to hear any sound.', 'Which part hears music?'], childrenActionKn: 'ಎರಡು ಕಿವಿಗಳನ್ನು ಮುಟ್ಟಿ ತೋರಿಸಬೇಕು.', answerEn: 'Ears hear music and sounds.' },
      { slideId: 's1-bb-nose', teacherSaysEn: ['One little nose to smell and breathe.', 'What helps us smell a flower?'], childrenActionKn: 'ಮೂಗು ಮುಟ್ಟಿ ದೀರ್ಘ ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಬೇಕು.', answerEn: 'Our nose.' },
      { slideId: 's1-bb-mouth', teacherSaysEn: ['One little mouth that likes to eat.', 'What do we use to eat and talk?'], childrenActionKn: 'ಬಾಯಿ ತೋರಿಸಿ ನಗುಮುಖ ಮಾಡಬೇಕು.', answerEn: 'Our mouth.' },
    ],
  },

  // SCENE 2
  'tlh-s2': {
    sceneId: 'tlh-s2',
    sceneNumber: 2,
    sceneIntroKn:
      'ಈ Scene ನಲ್ಲಿ "Head, shoulders, knees and toes" ಹಾಡಿನ ಮೂಲಕ ಮಕ್ಕಳು ತಮ್ಮ ದೇಹದ ಭಾಗಗಳನ್ನು ಮುಟ್ಟಿ ಗುರುತಿಸುವುದನ್ನು ಕಲಿಯುತ್ತಾರೆ.',
    beforeYouTeach: {
      preparationKn: [
        'ಮಕ್ಕಳಿಗೆ ಎದ್ದು ನಿಂತು ಚಲಿಸಲು ಸ್ವಲ್ಪ ಜಾಗ ಬಿಡಿ.',
        'Big Book ನಲ್ಲಿ ದೇಹದ ಭಾಗಗಳ ಚಾರ್ಟ್ ತೆರೆದಿಡಿ.',
      ],
      materialsNeeded: ['Big Book Body Parts chart', 'Classroom space to stand and touch body parts'],
      firstImages: 'Parts of the Body illustration showing children touching head, shoulders, knees, toes',
      firstWords: ['head', 'shoulders', 'knees', 'toes', 'eyes', 'ears', 'mouth', 'nose'],
      firstAudio: 'Play "Head, shoulders, knees and toes"',
      firstQuestions: ['Where is your nose?', 'Can you touch your shoulders?', 'Which body part is at the top?'],
    },
    howToStartKn:
      'ಮಕ್ಕಳಿಗೆ "Stand up, children!" ಎಂದು ಹೇಳಿ. ಎಲ್ಲರೂ ಸಿದ್ಧವಾದ ಮೇಲೆ ತಲೆಯ ಮೇಲೆ ಎರಡು ಕೈ ಇಟ್ಟು ಆಟ ಶುರುಮಾಡಿ.',
    whatToSayEn: [
      { en: 'Children, look at me.', kn: 'ಮಕ್ಕಳೇ, ನನ್ನ ಕಡೆ ನೋಡಿ.', whenToUse: 'Starting' },
      { en: 'Touch your head.', kn: 'ನಿಮ್ಮ ತಲೆಯನ್ನು ಮುಟ್ಟಿ.', whenToUse: 'Action cue' },
      { en: 'Touch your shoulders.', kn: 'ನಿಮ್ಮ ಭುಜಗಳನ್ನು ಮುಟ್ಟಿ.', whenToUse: 'Action cue' },
      { en: 'Touch your knees.', kn: 'ನಿಮ್ಮ ಮಂಡಿಗಳನ್ನು ಮುಟ್ಟಿ.', whenToUse: 'Action cue' },
      { en: 'Touch your toes.', kn: 'ನಿಮ್ಮ ಕಾಲಿನ ಬೆರಳುಗಳನ್ನು ಮುಟ್ಟಿ.', whenToUse: 'Action cue' },
      { en: 'Where is your nose?', kn: 'ನಿಮ್ಮ ಮೂಗು ಎಲ್ಲಿದೆ?', whenToUse: 'Checking' },
      { en: 'Now, let us sing together.', kn: 'ಈಗ ನಾವೆಲ್ಲರೂ ಒಟ್ಟಾಗಿ ಹಾಡೋಣ.', whenToUse: 'Song time' },
    ],
    howToDemonstrateKn:
      'ಶಿಕ್ಷಕರು ನಿಂತು ತಲೆ → ಭುಜ → ಮಂಡಿ → ಕಾಲಿನ ಬೆರಳು ಕ್ರಮದಲ್ಲಿ ಎರಡು ಕೈಗಳಿಂದ ಮುಟ್ಟಿ ತೋರಿಸಿ.',
    howToInteractKn:
      'ಮೊದಲು ನಿಧಾನವಾಗಿ ಆಟವಾಡಿ. ನಂತರ "Show me your ears!" ಎಂದು ಅಡ್ಡಾದಿಡ್ಡಿ ಕೇಳಿ ಮಕ್ಕಳ ಗಮನ ಹೆಚ್ಚಿಸಿ.',
    interactionTechniques: ['Teacher to Whole Class', 'Action and Response', 'Teacher to Individual Child', 'Group Response'],
    expectedResponsesEn: ['Children touch head, shoulders, knees, toes.', 'Here is my nose!', 'Head!'],
    ifNoResponse: {
      teacherSaysEn: ['Look at my head. Touch your head like me!', 'Good! Now shoulders.'],
      teacherTipKn: 'ಪದ ಅರ್ಥವಾಗದಿದ್ದರೆ ಕನ್ನಡದಲ್ಲಿ ಹೇಳುವ ಮೊದಲು ನಿಮ್ಮ ದೇಹದ ಭಾಗವನ್ನು ಮುಟ್ಟಿ ತೋರಿಸಿ.',
    },
    additionalTeachingTipsKn: [
      'Additional Teaching Tip: Scene 2 ರ Body Explorer ನಲ್ಲಿರುವ 11 ಪದಗಳನ್ನು ಮಕ್ಕಳಿಗೆ ಒಂದೊಂದಾಗಿ ಮುಟ್ಟಿ ಕೇಳಲು ಅವಕಾಶ ನೀಡಿ.',
    ],
    howToConcludeKn:
      'ಎಲ್ಲಾ ಮಕ್ಕಳಿಗೆ "Sit down, children. Very good!" ಎಂದು ಹೇಳಿ head, shoulders, knees, toes ಪುನರಾವರ್ತಿಸಿ.',
    textbookTeacherInstructions: {
      hasOfficialNote: false,
      howToImplementKn:
        'ಪಠ್ಯಪುಸ್ತಕದ Parts of the Body ಹಾಡನ್ನು ಶಿಕ್ಷಕರು ಮೊದಲು ಹಾಡಿ, ನಂತರ ಮಕ್ಕಳಿಂದ ಅಭಿನಯದೊಂದಿಗೆ ಹಾಡಿಸಿ.',
      teacherEnglishScript: ['Stand up and sing with me!', 'Head, shoulders, knees and toes!'],
      expectedResponse: 'Children touch every body part accurately while singing.',
    },
    conversationScript: [
      {
        stepTitle: '1. Touch Game',
        teacherActionKn: 'ಶಿಕ್ಷಕರು ಮುಂದೆ ನಿಂತು ತಲೆ, ಭುಜ, ಮಂಡಿ, ಕಾಲಿನ ಬೆರಳುಗಳನ್ನು ಮುಟ್ಟಿ ತೋರಿಸಿ.',
        teacherInstructionKn: 'ಮಕ್ಕಳು ಶಿಕ್ಷಕರನ್ನು ನೋಡಿ ಅದೇ ಭಾಗಗಳನ್ನು ಮುಟ್ಟಬೇಕು.',
        teacherSaysEn: ['Children, look at me.', 'Touch your head.', 'Touch your shoulders.', 'Touch your knees.', 'Touch your toes.'],
        expectedStudentResponse: 'Children touch each body part.',
        followUpEn: 'Where is your nose? Show me your nose.',
        visualDemoKn: 'Big Book ದೇಹದ ಭಾಗಗಳ ಚಿತ್ರ ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Very good! You are so fast!',
        ifNoResponseEn: 'Watch me! This is my head. Touch your head.',
        ifNoResponseKn: 'ನೀವೇ ಕೈ ಹಿಡಿದು ಅಥವಾ ನಿಧಾನವಾಗಿ ತೋರಿಸಿ ಪ್ರೋತ್ಸಾಹಿಸಿ.',
      },
      {
        stepTitle: '2. Sing Together',
        teacherActionKn: 'ಹಾಡುತ್ತಾ ಎರಡು ಬಾರಿ ಅಭಿನಯ ಮಾಡಿ.',
        teacherInstructionKn: 'ಮೊದಲು ಶಿಕ್ಷಕರು ಹಾಡಿ, ನಂತರ ಮಕ್ಕಳೊಂದಿಗೆ ಹಾಡಿ.',
        teacherSaysEn: ['Now, let us sing together.', 'Head, shoulders, knees and toes.', 'Eyes and ears, mouth and nose!'],
        expectedStudentResponse: 'Children sing along happily.',
        followUpEn: 'Which body part is at the top?',
        visualDemoKn: 'ತಲೆಯನ್ನು ತೋರಿಸಿ "Head" ಎಂದು ಹೇಳಿಸಿ.',
        positiveFeedbackEn: 'Excellent singing, children!',
        ifNoResponseEn: 'Let us sing slowly together.',
        ifNoResponseKn: 'ವೇಗ ಕಡಿಮೆ ಮಾಡಿ ಒಟ್ಟಾಗಿ ಹಾಡಿಸಿ.',
      },
    ],
    teacherReflectionChecklistKn: [
      'ಮಕ್ಕಳು shoulders, knees, toes ನಡುವಿನ ವ್ಯತ್ಯಾಸ ಗುರುತಿಸಿದರೇ?',
      'ಎಲ್ಲಾ ಮಕ್ಕಳು ಹಾಡಿನಲ್ಲಿ ಸಕ್ರಿಯವಾಗಿ ಭಾಗವಹಿಸಿದರೇ?',
    ],
    bigBookScripts: [
      { slideId: 's2-bb-p3', teacherSaysEn: ['Look at these happy children.', 'They are touching their body parts.', 'Which body part is at the top?'], childrenActionKn: 'ತಮ್ಮ ತಲೆಯನ್ನು ಮುಟ್ಟಿ "Head!" ಎಂದು ಹೇಳಬೇಕು.', answerEn: 'Head is at the top.' },
      { slideId: 's2-bb-diag', teacherSaysEn: ['Point to the shoulders on the chart.', 'Now touch your own shoulders!'], childrenActionKn: 'ತಮ್ಮ ಭುಜಗಳನ್ನು ಮುಟ್ಟಿ ತೋರಿಸಬೇಕು.', answerEn: 'These are my shoulders.' },
    ],
  },

  // SCENE 3
  'tlh-s3': {
    sceneId: 'tlh-s3',
    sceneNumber: 3,
    sceneIntroKn:
      'ಈ Scene ಅತ್ಯಂತ ಮುಖ್ಯ — ಮಕ್ಕಳು "What is this? This is my nose." ಮತ್ತು "What are these? These are my hands." ಎಂದು ಮಾತನಾಡಲು ಕಲಿಯುತ್ತಾರೆ.',
    beforeYouTeach: {
      preparationKn: [
        'ಒಂದು ಭಾಗಕ್ಕೆ "This is" ಮತ್ತು ಎರಡು ಭಾಗಗಳಿಗೆ "These are" ವ್ಯತ್ಯಾಸವನ್ನು ಮನಸ್ಸಿನಲ್ಲಿ ಸ್ಪಷ್ಟಪಡಿಸಿಕೊಳ್ಳಿ.',
        'Role play ಮಾಡಲು ಇಬ್ಬರು ಉತ್ಸಾಹೀ ಮಕ್ಕಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
      ],
      materialsNeeded: ['Big Book (Pages 4–5)', 'Your own body parts for pointing'],
      firstImages: 'Nitin and Neha talking in pairs illustration',
      firstWords: ['this', 'these', 'is', 'are', 'nose', 'hands', 'shoulders', 'ears', 'legs'],
      firstAudio: 'Play: "What is this? This is my nose." / "What are these? These are my hands."',
      firstQuestions: ['What is this?', 'What are these?'],
    },
    howToStartKn:
      'ನಿಮ್ಮ ಮೂಗನ್ನು (1) ತೋರಿಸಿ "What is this?" ಎಂದು ಕೇಳಿ. ನಂತರ ಎರಡು ಕೈಗಳನ್ನು (2) ತೋರಿಸಿ "What are these?" ಎಂದು ಕೇಳಿ.',
    whatToSayEn: [
      { en: 'What is this?', kn: 'ಇದು ಏನು?', whenToUse: 'One body part' },
      { en: 'This is my nose.', kn: 'ಇದು ನನ್ನ ಮೂಗು.', whenToUse: 'Answer for one' },
      { en: 'What are these?', kn: 'ಇವು ಏನು?', whenToUse: 'Two or more parts' },
      { en: 'These are my hands.', kn: 'ಇವು ನನ್ನ ಕೈಗಳು.', whenToUse: 'Answer for many' },
      { en: 'Repeat after me.', kn: 'ನನ್ನ ನಂತರ ಹೇಳಿ.', whenToUse: 'Choral drill' },
      { en: 'Talk to your partner.', kn: 'ನಿಮ್ಮ ಪಕ್ಕದ ಗೆಳೆಯರೊಂದಿಗೆ ಮಾತನಾಡಿ.', whenToUse: 'Pair work' },
    ],
    howToDemonstrateKn:
      'ಒಂದು ಬೆರಳು ತೋರಿಸಿ "This is my nose." ಎಂದು, ಎರಡು ಬೆರಳು ತೋರಿಸಿ "These are my hands." ಎಂದು ನಿಧಾನವಾಗಿ ಪ್ರದರ್ಶಿಸಿ.',
    howToInteractKn:
      'ಮೊದಲು ಶಿಕ್ಷಕರು ಮತ್ತು ಇಡೀ ತರಗತಿ. ನಂತರ ಶಿಕ್ಷಕರು ಮತ್ತು ಒಬ್ಬ ಮಗು. ಕೊನೆಗೆ ಇಬ್ಬರು ಮಕ್ಕಳನ್ನು ಮುಂದೆ ಕರೆದು Role Play ಮಾಡಿಸಿ.',
    interactionTechniques: ['Teacher to Whole Class', 'Teacher to Individual Child', 'Pair Work', 'Ask and Answer'],
    expectedResponsesEn: ['This is my nose.', 'These are my hands.', 'These are my shoulders.', 'These are my ears.'],
    ifNoResponse: {
      teacherSaysEn: ['Say after me: This is my nose.', 'Now your turn!'],
      teacherTipKn: 'ಒಂದಕ್ಕೆ "This is" — ಎರಡಕ್ಕೆ "These are" ಎಂದು ಕೈಬೆರಳಿನಲ್ಲಿ 1 ಮತ್ತು 2 ತೋರಿಸುತ್ತಾ ನೆನಪಿಸಿ.',
    },
    additionalTeachingTipsKn: [
      'Additional Teaching Tip: Action Sentences ("I clap with my hands", "I tap with my feet") ಹೇಳುವಾಗ ಕ್ರಿಯೆಯೊಂದಿಗೆ ಹೇಳಿಸಿ.',
    ],
    howToConcludeKn:
      'Role Play ಮಾಡಿದ ಜೋಡಿಗೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ, ಎಲ್ಲಾ ಮಕ್ಕಳಿಂದ "This is my nose. These are my hands." ಒಮ್ಮೆ ಹೇಳಿಸಿ.',
    textbookTeacherInstructions: {
      hasOfficialNote: false,
      howToImplementKn:
        'ಪುಟ 4 ರ ವಾಕ್ಯಗಳನ್ನು ಶಿಕ್ಷಕರ ನಂತರ ಹೇಳಿಸಿ. ಪುಟ 5 ರಲ್ಲಿ ಇಬ್ಬರು ಮಕ್ಕಳನ್ನು ಜೋಡಿಯಾಗಿ "What is this / What are these?" ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.',
      teacherEnglishScript: [
        'Teacher: What is this? (point to nose)',
        'Student: This is my nose.',
        'Teacher: What are these? (show hands)',
        'Student: These are my hands.',
      ],
      expectedResponse: 'Pairs ask and answer using "This is" and "These are".',
    },
    conversationScript: [
      {
        stepTitle: '1. One vs Many Demonstration',
        teacherActionKn: 'ಶಿಕ್ಷಕರು ಮೂಗು ತೋರಿಸಿ "1", ಎರಡು ಕೈ ತೋರಿಸಿ "2" ಎಂದು ಹೇಳಿ.',
        teacherInstructionKn: 'This is (ಒಂದು) ಮತ್ತು These are (ಎರಡು) ವ್ಯತ್ಯಾಸವನ್ನು ಅಭಿನಯದಿಂದ ತೋರಿಸಿ.',
        teacherSaysEn: ['What is this?', 'This is my nose.', 'What are these?', 'These are my hands.'],
        expectedStudentResponse: 'This is my nose. / These are my hands.',
        followUpEn: 'Now you ask me! Point to your ears.',
        visualDemoKn: 'Big Book ನಲ್ಲಿ ನಿತಿನ್-ನೇಹಾ ಸಂಭಾಷಣೆ ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Very good! Great speaking!',
        ifNoResponseEn: 'Say slowly with me: These are my hands.',
        ifNoResponseKn: 'ನಿಧಾನವಾಗಿ ಎರಡು ಬಾರಿ ಹೇಳಿಸಿ, ನಂತರ ಮಗುವನ್ನು ಪ್ರಯತ್ನಿಸಲು ಹೇಳಿ.',
      },
      {
        stepTitle: '2. Pair Role Play',
        teacherActionKn: 'ಇಬ್ಬರು ಮಕ್ಕಳನ್ನು ಮುಂದೆ ಕರೆದು ಒಬ್ಬರಿಗೆ ಪ್ರಶ್ನೆ, ಇನ್ನೊಬ್ಬರಿಗೆ ಉತ್ತರ ಹೇಳಲು ಸೂಚಿಸಿ.',
        teacherInstructionKn: 'ಒಬ್ಬರು Teacher ಪಾತ್ರ, ಇನ್ನೊಬ್ಬರು Student ಪಾತ್ರ ಮಾಡಲಿ.',
        teacherSaysEn: ['Come here, two friends.', 'Ask your friend: What is this?', 'Good! Now ask: What are these?'],
        expectedStudentResponse: 'This is my nose. / These are my shoulders.',
        followUpEn: 'Clap for your friends! Now everyone try with your partner.',
        visualDemoKn: 'ಮಕ್ಕಳು ತಮ್ಮ ಭುಜ, ಕಿವಿ, ಕೈ, ಕಾಲುಗಳನ್ನು ತೋರಿಸಲಿ.',
        positiveFeedbackEn: 'Excellent role play! Well done!',
        ifNoResponseEn: "Don't worry. I will help you. Say: What is this?",
        ifNoResponseKn: 'ಶಿಕ್ಷಕರು ಮೊದಲ ಪದ ಪಿಸುಗುಟ್ಟಿ ಆತ್ಮವಿಶ್ವಾಸ ತುಂಬಿ.',
      },
    ],
    teacherReflectionChecklistKn: [
      'ಮಕ್ಕಳು ಒಂದಕ್ಕೆ "This is" ಎಂದು ಸರಿಯಾಗಿ ಬಳಸಿದರೇ?',
      'ಎರಡು ಭಾಗಗಳಿಗೆ "These are" ಎಂದು ಬಳಸಲು ಪ್ರಯತ್ನಿಸಿದರೇ?',
    ],
    bigBookScripts: [
      { slideId: 's3-bb-p4', teacherSaysEn: ['Repeat after me.', 'I clap with my hands.', 'I tap with my feet.', 'I look with my eyes.', 'I walk with my legs.'], childrenActionKn: 'ಪ್ರತಿ ವಾಕ್ಯಕ್ಕೆ ತಕ್ಕಂತೆ ಚಪ್ಪಾಳೆ, ಟ್ಯಾಪ್, ನೋಟ, ನಡಿಗೆ ಅಭಿನಯ ಮಾಡಿ.', answerEn: 'We look with our eyes.' },
      { slideId: 's3-bb-p5', teacherSaysEn: ['Look at Nitin and Neha talking.', 'What are these? These are my shoulders!'], childrenActionKn: 'ಪಕ್ಕದ ಗೆಳೆಯರೊಂದಿಗೆ "What is this / these?" ಎಂದು ಕೇಳಿ.', answerEn: 'These are (for two ears).' },
      { slideId: 's3-bb-hop', teacherSaysEn: ['Show me: I tap with my feet!', 'Now show me: I walk with my legs!'], childrenActionKn: 'ಸ್ಥಳದಲ್ಲೇ ಕಾಲು ತಟ್ಟಿ ನಡೆದು ತೋರಿಸಿ.', answerEn: 'Children perform the actions!' },
    ],
  },

  // SCENE 4
  'tlh-s4': {
    sceneId: 'tlh-s4',
    sceneNumber: 4,
    sceneIntroKn:
      'ಈ Scene ನಲ್ಲಿ ಮಕ್ಕಳು 11 ದೇಹದ ಭಾಗಗಳ ಚಿತ್ರಗಳನ್ನು ಮುಟ್ಟಿ ಆ English ಪದವನ್ನು ನೋಡುತ್ತಾರೆ ಮತ್ತು ಕೇಳುತ್ತಾರೆ.',
    beforeYouTeach: {
      preparationKn: [
        'Big Book ನಲ್ಲಿ Page 6 ಚಿತ್ರವನ್ನು ತೆರೆಯಿರಿ — ಅದರಲ್ಲಿ 11 ಭಾಗಗಳನ್ನು ಮುಟ್ಟಿದಾಗ ಪದ ತೆರೆಯುತ್ತದೆ.',
      ],
      materialsNeeded: ['Big Book Page 6 (Interactive 11 Parts)'],
      firstImages: 'Original Page 6 body parts matching illustration',
      firstWords: ['Head', 'Nose', 'Eye', 'Ear', 'Cheek', 'Hand', 'Tongue', 'Arm', 'Mouth', 'Foot', 'Leg'],
      firstAudio: 'Tap any body part circle on Page 6 to hear its word',
      firstQuestions: ['Can you find the head?', 'Where is the tongue?', 'Point to the cheek.'],
    },
    howToStartKn:
      'ದೊಡ್ಡ ಪರದೆಯಲ್ಲಿ ಚಿತ್ರ ತೋರಿಸಿ "Look at the picture. Can you find the head?" ಎಂದು ಕೇಳಿ.',
    whatToSayEn: [
      { en: 'Look at the picture.', kn: 'ಚಿತ್ರವನ್ನು ನೋಡಿ.', whenToUse: 'Opening' },
      { en: 'Can you find the head?', kn: 'ತಲೆಯನ್ನು ಹುಡುಕಬಲ್ಲಿರಾ?', whenToUse: 'Activity cue' },
      { en: 'Point to the head.', kn: 'ತಲೆಯನ್ನು ತೋರಿಸಿ.', whenToUse: 'Checking' },
      { en: 'Now, find the nose.', kn: 'ಈಗ ಮೂಗನ್ನು ಹುಡುಕಿ.', whenToUse: 'Next part' },
      { en: 'Tap the picture to see the word.', kn: 'ಪದ ನೋಡಲು ಚಿತ್ರದ ಮೇಲೆ ಮುಟ್ಟಿ.', whenToUse: 'Interactive Page 6' },
    ],
    howToDemonstrateKn:
      'ಮೊದಲು ಶಿಕ್ಷಕರು "Head" ವೃತ್ತದ ಮೇಲೆ ಒತ್ತಿ ಪದ ತೆರೆದು ತೋರಿಸಿ. ನಂತರ ಮಕ್ಕಳನ್ನು ಬಂದು ಒಂದೊಂದಾಗಿ ಒತ್ತಲು ಕರೆಯಿರಿ.',
    howToInteractKn:
      'ಒಬ್ಬ ಮಗುವನ್ನು ಪರದೆಯ ಬಳಿ ಕರೆದು "Find the tongue" ಎಂದು ಹೇಳಿ. ಉಳಿದ ಮಕ್ಕಳು ತಮ್ಮ ಸ್ವಂತ ದೇಹದ ಭಾಗವನ್ನು ಮುಟ್ಟಿ ಬೆಂಬಲಿಸಲಿ.',
    interactionTechniques: ['Teacher to Individual Child', 'Picture Discussion', 'Action and Response'],
    expectedResponsesEn: ['Head!', 'Nose!', 'Tongue!', 'Cheek!', 'Arm!', 'Foot!'],
    ifNoResponse: {
      teacherSaysEn: ['Look here. This is the cheek. Touch your cheek!'],
      teacherTipKn: 'cheek, tongue, arm ಪದಗಳನ್ನು ಮಕ್ಕಳು ಮೊದಲು ಕೇಳಿಲ್ಲದಿರಬಹುದು — ನಿಧಾನವಾಗಿ 2–3 ಬಾರಿ ಹೇಳಿಸಿ.',
    },
    additionalTeachingTipsKn: [
      'Additional Teaching Tip: "Open All 11 Words" ಬಟನ್ ಒತ್ತಿ ಕೊನೆಯಲ್ಲಿ ಎಲ್ಲಾ 11 ಪದಗಳನ್ನು ಒಮ್ಮೆ ಓದಿಸಿ.',
    ],
    howToConcludeKn:
      'ಎಲ್ಲಾ 11 ಪದಗಳನ್ನು ಒಟ್ಟಾಗಿ ಹೇಳಿಸಿ — "You found all 11 parts! Well done!"',
    textbookTeacherInstructions: {
      hasOfficialNote: false,
      howToImplementKn:
        'ಮಕ್ಕಳು ಚಿತ್ರ ನೋಡಿ ದೇಹದ ಭಾಗಗಳ ಹೆಸರನ್ನು ಗುರುತಿಸಿ, ಗೆರೆ ಎಳೆಯುವ ಅಥವಾ ಹೊಂದಿಸುವ ಮೂಲಕ ಕಲಿಯಬೇಕು.',
      teacherEnglishScript: ['Point to the arm.', 'Match the word with the picture.'],
      expectedResponse: 'Children identify and read all 11 body part words.',
    },
    conversationScript: [
      {
        stepTitle: '1. Find & Touch on Page 6',
        teacherActionKn: 'ಶಿಕ್ಷಕರು Smart Board / ಪರದೆಯಲ್ಲಿ Page 6 ತೋರಿಸಿ.',
        teacherInstructionKn: 'ಮಕ್ಕಳನ್ನು ಒಬ್ಬೊಬ್ಬರಾಗಿ ಕರೆದು ದೇಹದ ಭಾಗ ಹುಡುಕಲು ಹೇಳಿ.',
        teacherSaysEn: ['Look at the picture.', 'Can you find the head?', 'Point to the head.', 'Very good! Now, find the nose.'],
        expectedStudentResponse: 'Child points to head / nose and says the word.',
        followUpEn: 'Now touch your own cheek and say: cheek!',
        visualDemoKn: 'Page 6 ನಲ್ಲಿ ವೃತ್ತದ ಮೇಲೆ ಒತ್ತಿದಾಗ ಪದ ತೆರೆಯುತ್ತದೆ.',
        positiveFeedbackEn: 'Awesome! That is right!',
        ifNoResponseEn: 'Look near the face. Here is the nose!',
        ifNoResponseKn: 'ಚಿತ್ರದ ಹತ್ತಿರ ಬೆರಳು ತೋರಿಸಿ ಸಣ್ಣ ಸುಳಿವು ನೀಡಿ.',
      },
    ],
    teacherReflectionChecklistKn: [
      'ಮಕ್ಕಳು cheek, tongue, arm, foot ಪದಗಳನ್ನು ಗುರುತಿಸಿದರೇ?',
      'ಮಕ್ಕಳು ಉತ್ಸಾಹದಿಂದ ಚಿತ್ರಗಳನ್ನು ಮುಟ್ಟಿ ಕಲಿತರೇ?',
    ],
    bigBookScripts: [
      { slideId: 's4-bb-p6', teacherSaysEn: ['Look at this big picture.', 'Tap any circle to open the word!', 'Which picture shows the tongue?'], childrenActionKn: 'ಮಕ್ಕಳು ಒಬ್ಬೊಬ್ಬರಾಗಿ ಬಂದು ವೃತ್ತ ಒತ್ತಿ ಪದ ಓದಬೇಕು.', answerEn: 'Tongue is inside our mouth.' },
      { slideId: 's4-bb-parts', teacherSaysEn: ['Read each word with me.', 'Where is your arm?'], childrenActionKn: 'ತಮ್ಮ ತೋಳನ್ನು ಎತ್ತಿ "Arm!" ಎಂದು ಹೇಳಬೇಕು.', answerEn: 'Here is my arm.' },
    ],
  },

  // SCENE 5
  'tlh-s5': {
    sceneId: 'tlh-s5',
    sceneNumber: 5,
    sceneIntroKn:
      'ಈ Scene ನಲ್ಲಿ ಮಕ್ಕಳು ಪಂಚೇಂದ್ರಿಯಗಳ 5 ಸರಳ ಇಂಗ್ಲಿಷ್ ವಾಕ್ಯಗಳನ್ನು ("I see with my eyes..." ಇತ್ಯಾದಿ) ಚಿತ್ರ ನೋಡಿ ಓದಲು ಕಲಿಯುತ್ತಾರೆ.',
    beforeYouTeach: {
      preparationKn: ['5 ವಾಕ್ಯಗಳ Big Book ಸ್ಲೈಡ್ ಸಿದ್ಧಪಡಿಸಿಕೊಳ್ಳಿ.'],
      materialsNeeded: ['Big Book Page 7', 'Five Sense Organs chart'],
      firstImages: 'Eyes, Ears, Nose, Mouth, Skin reading picture cards',
      firstWords: ['eyes', 'ears', 'nose', 'mouth', 'skin', 'see', 'hear', 'smell', 'eat', 'feel'],
      firstAudio: 'Play each of the 5 sense sentences clearly',
      firstQuestions: ['What do we do with our eyes?', 'What do we do with our skin?'],
    },
    howToStartKn:
      'ಕಣ್ಣುಗಳನ್ನು ತೋರಿಸಿ "Look at the eyes. I see with my eyes. Repeat after me." ಎಂದು ಆರಂಭಿಸಿ.',
    whatToSayEn: [
      { en: 'Look at the eyes.', kn: 'ಕಣ್ಣುಗಳನ್ನು ನೋಡಿ.', whenToUse: 'Demonstrating' },
      { en: 'I see with my eyes.', kn: 'ನಾನು ನನ್ನ ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇನೆ.', whenToUse: 'Reading aloud' },
      { en: 'I hear with my ears.', kn: 'ನಾನು ನನ್ನ ಕಿವಿಗಳಿಂದ ಕೇಳುತ್ತೇನೆ.', whenToUse: 'Reading aloud' },
      { en: 'I smell with my nose.', kn: 'ನಾನು ನನ್ನ ಮೂಗಿನಿಂದ ವಾಸನೆ ನೋಡುತ್ತೇನೆ.', whenToUse: 'Reading aloud' },
      { en: 'I eat with my mouth.', kn: 'ನಾನು ನನ್ನ ಬಾಯಿಯಿಂದ ತಿನ್ನುತ್ತೇನೆ.', whenToUse: 'Reading aloud' },
      { en: 'I feel with my skin.', kn: 'ನಾನು ನನ್ನ ಚರ್ಮದಿಂದ ಅನುಭವಿಸುತ್ತೇನೆ.', whenToUse: 'Reading aloud' },
    ],
    howToDemonstrateKn:
      'ಪ್ರತಿ ವಾಕ್ಯ ಓದುವಾಗ ಪದದ ಕೆಳಗೆ ಬೆರಳಿಟ್ಟು ತೋರಿಸಿ, ಜೊತೆಗೆ ಅಭಿನಯ ಮಾಡಿ (ಹೂವು ವಾಸನೆ ನೋಡುವಂತೆ, ಚಪ್ಪಾಳೆ ಕೇಳುವಂತೆ, ಊಟ ಮಾಡುವಂತೆ).',
    howToInteractKn:
      '5 ಮಕ್ಕಳನ್ನು ನಿಲ್ಲಿಸಿ ಒಬ್ಬೊಬ್ಬರಿಗೆ ಒಂದೊಂದು ವಾಕ್ಯ ಓದಿಸಿ. ನಂತರ "I ___ with my nose" ಎಂದು ಕೇಳಿ ಖಾಲಿ ಪದ ಹೇಳಿಸಿ.',
    interactionTechniques: ['Listen and Repeat', 'Picture Discussion', 'Action and Response', 'Teacher to Individual Child'],
    expectedResponsesEn: ['I see with my eyes.', 'I hear with my ears.', 'I smell with my nose.', 'I eat with my mouth.', 'I feel with my skin.'],
    ifNoResponse: {
      teacherSaysEn: ['Look at my nose. Smell... smell. Say: I smell with my nose.'],
      teacherTipKn: 'skin ಎಂದರೆ ಚರ್ಮ — ತಂಪಾದ ನೀರು ಅಥವಾ ಮೃದುವಾದ ಬಟ್ಟೆ ಮುಟ್ಟಿದ ಅನುಭವ ಉದಾಹರಣೆಯಾಗಿ ಕೊಡಿ.',
    },
    additionalTeachingTipsKn: [
      'Additional Teaching Tip: ಪದದ ಕೆಳಗೆ ಬೆರಳು ಇಟ್ಟು ನಿಧಾನವಾಗಿ ಓದುವುದರಿಂದ ಮಕ್ಕಳಿಗೆ ಓದುವ ಆತ್ಮವಿಶ್ವಾಸ ಬೆಳೆಯುತ್ತದೆ.',
    ],
    howToConcludeKn:
      '5 ವಾಕ್ಯಗಳನ್ನೂ ಒಟ್ಟಾಗಿ ಅಭಿನಯದೊಂದಿಗೆ ಓದಿ ಮುಗಿಸಿ.',
    textbookTeacherInstructions: {
      hasOfficialNote: false,
      howToImplementKn:
        'ಚಿತ್ರ ನೋಡಿ, ಮೊದಲು ಪದ ಓದಿ, ನಂತರ ಪೂರ್ಣ ವಾಕ್ಯವನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದುವ ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.',
      teacherEnglishScript: ['Look at the picture.', 'Read the word: Eyes.', 'Read the sentence: I see with my eyes.'],
      expectedResponse: 'Children read all five short sentences aloud.',
    },
    conversationScript: [
      {
        stepTitle: '1. Five Sense Reading Chain',
        teacherActionKn: 'ಕಣ್ಣು, ಕಿವಿ, ಮೂಗು, ಬಾಯಿ, ಚರ್ಮದ ಚಿತ್ರ ತೋರಿಸುತ್ತಾ ಒಂದೊಂದಾಗಿ ಓದಿ.',
        teacherInstructionKn: 'ಪ್ರತಿ ವಾಕ್ಯವನ್ನು ಮೊದಲು ಶಿಕ್ಷಕರು ಓದಿ ನಂತರ ಮಕ್ಕಳಿಂದ Repeat ಮಾಡಿಸಿ.',
        teacherSaysEn: ['Look at the eyes.', 'We see with our eyes.', 'Repeat after me.', 'I see with my eyes.'],
        expectedStudentResponse: 'I see with my eyes.',
        followUpEn: 'Now tell me: what do we do with our ears?',
        visualDemoKn: 'Big Book ನ Five Senses ಚಿತ್ರವನ್ನು ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Wonderful reading! Very good!',
        ifNoResponseEn: 'Let us read slowly word by word.',
        ifNoResponseKn: 'Word-by-Word ಆಡಿಯೋ ಬಳಸಿ ಒಂದೊಂದು ಪದವನ್ನು ಓದಿಸಿ.',
      },
    ],
    teacherReflectionChecklistKn: [
      'ಮಕ್ಕಳು see, hear, smell, eat, feel ಪದಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡರೇ?',
      'ಕನಿಷ್ಠ 3–4 ವಾಕ್ಯಗಳನ್ನು ಸ್ವತಃ ಓದಲು ಪ್ರಯತ್ನಿಸಿದರೇ?',
    ],
    bigBookScripts: [
      { slideId: 's5-bb-p7', teacherSaysEn: ['Look at each picture.', 'Read the word first, then the sentence!'], childrenActionKn: 'ಬೆರಳಿಟ್ಟು 5 ವಾಕ್ಯಗಳನ್ನು ಓದಬೇಕು.', answerEn: 'I feel with my skin.' },
      { slideId: 's5-bb-senses', teacherSaysEn: ['Which organ helps us feel cold water?'], childrenActionKn: 'ತಮ್ಮ ಕೈಯ ಚರ್ಮವನ್ನು ಮುಟ್ಟಿ "Skin!" ಎಂದು ಹೇಳಬೇಕು.', answerEn: 'Our skin!' },
    ],
  },

  // SCENE 6
  'tlh-s6': {
    sceneId: 'tlh-s6',
    sceneNumber: 6,
    sceneIntroKn:
      'ಈ Scene ಒಂದು ಖುಷಿಯ ಕಲಾ ಚಟುವಟಿಕೆ! ಮಕ್ಕಳು ತಮ್ಮ ನೋಟ್‌ಬುಕ್ ಅಥವಾ ಪರದೆಯಲ್ಲಿ ಅಂಗೈ ಅಚ್ಚು ಬಿಡಿಸಿ, ಬಣ್ಣ ತುಂಬಿ, ಗೆಳೆಯರಿಗೆ ತೋರಿಸುತ್ತಾರೆ.',
    beforeYouTeach: {
      preparationKn: ['ನೋಟ್‌ಬುಕ್, ಪೆನ್ಸಿಲ್ ಮತ್ತು ಬಣ್ಣದ ಪೆನ್ಸಿಲ್/ಕ್ರಯಾನ್ಸ್ ಸಿದ್ಧವಾಗಿಟ್ಟುಕೊಳ್ಳಿ.'],
      materialsNeeded: ['Notebook / Drawing sheet', 'Pencil', 'Colours / Crayons / Bindis'],
      firstImages: 'My Hand activity box illustration',
      firstWords: ['palm', 'outline', 'colours', 'hand', 'fingers', 'friend'],
      firstAudio: 'Play: "Place your hand on the page. Draw around your hand."',
      firstQuestions: ['How many fingers do you have?', 'Which colour is your favourite?'],
    },
    howToStartKn:
      'ಒಂದು ಖಾಲಿ ಹಾಳೆ ಮೇಲೆ ನಿಮ್ಮ ಅಂಗೈ ಇಟ್ಟು ಮಕ್ಕಳಿಗೆ ತೋರಿಸುತ್ತಾ "Take your notebook." ಎಂದು ಪ್ರಾರಂಭಿಸಿ.',
    whatToSayEn: [
      { en: 'Take your notebook.', kn: 'ನಿಮ್ಮ ನೋಟ್‌ಬುಕ್ ತೆಗೆದುಕೊಳ್ಳಿ.', whenToUse: 'Preparation' },
      { en: 'Place your hand on the page.', kn: 'ನಿಮ್ಮ ಕೈಯನ್ನು ಪುಟದ ಮೇಲೆ ಇಡಿ.', whenToUse: 'Step 1' },
      { en: 'Draw around your hand.', kn: 'ನಿಮ್ಮ ಕೈಯ ಸುತ್ತಲೂ ರೇಖೆ ಎಳೆಯಿರಿ.', whenToUse: 'Step 2' },
      { en: 'Use your colours.', kn: 'ನಿಮ್ಮ ಬಣ್ಣಗಳನ್ನು ಬಳಸಿ.', whenToUse: 'Step 3' },
      { en: 'Show your drawing to your friend.', kn: 'ನಿಮ್ಮ ಚಿತ್ರವನ್ನು ಗೆಳೆಯರಿಗೆ ತೋರಿಸಿ.', whenToUse: 'Sharing' },
    ],
    howToDemonstrateKn:
      'ಬೋರ್ಡ್ ಮೇಲೆ ಅಥವಾ ಹಾಳೆಯ ಮೇಲೆ ಎಡಗೈ ಇಟ್ಟು ಬಲಗೈ ಪೆನ್ಸಿಲ್‌ನಿಂದ ನಿಧಾನವಾಗಿ ಬೆರಳುಗಳ ಸುತ್ತ ರೇಖೆ ಎಳೆದು ತೋರಿಸಿ.',
    howToInteractKn:
      'ಮಕ್ಕಳು ಚಿತ್ರ ಬಿಡಿಸುವಾಗ ತರಗತಿಯಲ್ಲಿ ಸುತ್ತಾಡಿ ಪ್ರೋತ್ಸಾಹಿಸಿ. ನಂತರ 1-2-3-4-5 ಬೆರಳುಗಳನ್ನು ಎಣಿಸಿ, ಪಕ್ಕದ ಗೆಳೆಯರ ಕೈಯೊಂದಿಗೆ ಹೋಲಿಸಿ ನೋಡಿ.',
    interactionTechniques: ['Action and Response', 'Pair Work', 'Teacher to Individual Child'],
    expectedResponsesEn: ['Five fingers!', 'Red / Blue / Yellow!', 'My hand is big / small!'],
    ifNoResponse: {
      teacherSaysEn: ['Put your hand flat like this. I will help you draw.'],
      teacherTipKn: 'ಪುಟ್ಟ ಮಕ್ಕಳಿಗೆ ರೇಖೆ ಎಳೆಯಲು ಕಷ್ಟವಾಗಿದ್ದರೆ ಗೆಳೆಯರ ಸಹಾಯ ಅಥವಾ ಶಿಕ್ಷಕರ ಮೆಲ್ಲನೆ ಮಾರ್ಗದರ್ಶನ ನೀಡಿ.',
    },
    additionalTeachingTipsKn: [
      'Additional Teaching Tip: ಅಲಂಕಾರ ಮಾಡಿದ ನಂತರ ಬಣ್ಣಗಳ ಹೆಸರುಗಳನ್ನು (red, yellow, blue, green) ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹೇಳಿಸಿ.',
    ],
    howToConcludeKn:
      'ಎಲ್ಲಾ ಮಕ್ಕಳು ತಮ್ಮ ಚಿತ್ರಗಳನ್ನು ಎತ್ತಿ ಹಿಡಿಯುವಂತೆ ಹೇಳಿ "Very nice! Beautiful hands!" ಎಂದು ಚಪ್ಪಾಳೆ ತಟ್ಟಿ.',
    textbookTeacherInstructions: {
      hasOfficialNote: false,
      howToImplementKn:
        'ಪೆಟ್ಟಿಗೆಯ ಮಧ್ಯದಲ್ಲಿ ಅಂಗೈ ಇಟ್ಟು ರೇಖೆ ಎಳೆಸಿ, ಬಣ್ಣ, ಕಾಗದದ ತುಂಡು ಅಥವಾ ಬಿಂದಿಗಳಿಂದ ಅಲಂಕರಿಸಿ ಗೆಳೆಯರ ಚಿತ್ರದೊಂದಿಗೆ ಹೋಲಿಸಲು ಹೇಳಿ.',
      teacherEnglishScript: ['Place one palm in the box.', 'Draw an outline.', 'Decorate your hand!', 'Compare with your friend.'],
      expectedResponse: 'Children trace, colour, count 5 fingers, and share with friends.',
    },
    conversationScript: [
      {
        stepTitle: '1. Tracing & Decorating My Hand',
        teacherActionKn: 'ಶಿಕ್ಷಕರು ತಮ್ಮ ಕೈಯ ಸುತ್ತಲೂ ನಿಧಾನವಾಗಿ ರೇಖೆ ಎಳೆದು ತೋರಿಸಿ.',
        teacherInstructionKn: 'ಹಂತ-ಹಂತವಾಗಿ ಸೂಚನೆ ನೀಡಿ ಮಕ್ಕಳಿಂದ ಅನುಸರಿಸಿ.',
        teacherSaysEn: ['Take your notebook.', 'Place your hand on the page.', 'Draw around your hand.', 'Use your colours.'],
        expectedStudentResponse: 'Children trace and colour their hand.',
        followUpEn: 'Show your drawing to your friend. Let us count: 1, 2, 3, 4, 5!',
        visualDemoKn: 'Big Book ನ My Hand ಚಿತ್ರವನ್ನು ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Very nice! Lovely colours!',
        ifNoResponseEn: 'Spread your fingers wide. Good!',
        ifNoResponseKn: 'ಮಕ್ಕಳ ಕೈಯನ್ನು ಸರಿಯಾಗಿ ಇರಿಸಿ ಮೆಲ್ಲನೆ ಸಹಾಯ ಮಾಡಿ.',
      },
    ],
    teacherReflectionChecklistKn: [
      'ಪ್ರತಿ ಮಗು ತಮ್ಮ ಅಂಗೈಯ ರೇಖೆ ಎಳೆದು ಬಣ್ಣ ತುಂಬಿತೇ?',
      'ಮಕ್ಕಳು 1–5 ಬೆರಳುಗಳನ್ನು ಎಣಿಸಿದರೇ?',
    ],
    bigBookScripts: [
      { slideId: 's6-bb-p8', teacherSaysEn: ['Place one palm in the centre.', 'Draw an outline around your hand!'], childrenActionKn: 'ತಮ್ಮ ಅಂಗೈಯನ್ನು ನೋಟ್‌ಬುಕ್/ಪರದೆಯಲ್ಲಿ ಇಟ್ಟು ರೇಖೆ ಎಳೆಯಬೇಕು.', answerEn: 'Colours, paper bits, or bindis.' },
      { slideId: 's6-bb-art', teacherSaysEn: ['Which colour is your favourite?'], childrenActionKn: 'ತಮ್ಮ ಇಷ್ಟದ ಬಣ್ಣದ ಹೆಸರು ಹೇಳಬೇಕು.', answerEn: 'Red / Blue / Green / Yellow!' },
    ],
  },

  // SCENE 7
  'tlh-s7': {
    sceneId: 'tlh-s7',
    sceneNumber: 7,
    sceneIntroKn:
      'ಈ Scene ನಲ್ಲಿ ಮಕ್ಕಳು ಕೈ ತೊಳೆಯುವ 4 ಆರೋಗ್ಯಕರ ಹಂತಗಳನ್ನು ಸರಳ ಇಂಗ್ಲಿಷ್ ವಾಕ್ಯಗಳು ಮತ್ತು ಅಭಿನಯದೊಂದಿಗೆ ಕಲಿಯುತ್ತಾರೆ.',
    beforeYouTeach: {
      preparationKn: ['Big Book ನ Washing Hands 4 ಹಂತಗಳ ಚಿತ್ರ ತೆರೆಯಿರಿ.'],
      materialsNeeded: ['Big Book Page 9', 'Optional: soap bar/picture for demo'],
      firstImages: '4-step Washing Hands picture sequence',
      firstWords: ['tap', 'water', 'soap', 'fingers', 'wash', 'rinse'],
      firstAudio: 'Play the 4 handwashing step sentences',
      firstQuestions: ['What comes after rubbing soap?', 'When should we wash our hands?'],
    },
    howToStartKn:
      'ಕೈಗಳನ್ನು ಮುಂದೆ ಚಾಚಿ "Let us wash our hands!" ಎಂದು ಹೇಳಿ ನಲ್ಲಿ ತಿರುಗಿಸುವ ಅಭಿನಯ ಮಾಡಿ.',
    whatToSayEn: [
      { en: 'Open the tap.', kn: 'ನಲ್ಲಿಯನ್ನು ತೆರೆಯಿರಿ.', whenToUse: 'Step 1' },
      { en: 'Wet your hands.', kn: 'ಕೈಗಳನ್ನು ಒದ್ದೆ ಮಾಡಿ.', whenToUse: 'Step 1' },
      { en: 'Rub the soap.', kn: 'ಸೋಪು ಹಚ್ಚಿ ಉಜ್ಜಿ.', whenToUse: 'Step 2' },
      { en: 'Wash between your fingers.', kn: 'ಬೆರಳುಗಳ ನಡುವೆ ತೊಳೆಯಿರಿ.', whenToUse: 'Step 3' },
      { en: 'Rinse your hands.', kn: 'ಕೈಗಳನ್ನು ಮತ್ತೆ ನೀರಿನಿಂದ ತೊಳೆಯಿರಿ.', whenToUse: 'Step 4' },
    ],
    howToDemonstrateKn:
      'ಶಿಕ್ಷಕರು 1→2→3→4 ಕ್ರಮದಲ್ಲಿ ನಲ್ಲಿ ತೆರೆಯುವುದು, ಸೋಪು ಉಜ್ಜುವುದು, ಬೆರಳುಗಳ ನಡುವೆ ತಿಕ್ಕುವುದು ಮತ್ತು ನೀರಿನಿಂದ ತೊಳೆಯುವುದು — ಎಲ್ಲವನ್ನೂ ಅಭಿನಯಿಸಿ ತೋರಿಸಿ.',
    howToInteractKn:
      'ನೀವು "Step 1!" ಎಂದು ಹೇಳಿದಾಗ ಮಕ್ಕಳು ಅಭಿನಯಿಸಲಿ. ಕೊನೆಗೆ "Before eating, what should we do?" ಎಂದು ಕೇಳಿ.',
    interactionTechniques: ['Action and Response', 'Listen and Repeat', 'Teacher to Whole Class'],
    expectedResponsesEn: ['Wash our hands!', 'Rub the soap!', 'Wash between fingers!', 'Rinse!'],
    ifNoResponse: {
      teacherSaysEn: ['Watch my hands. Rub, rub, rub! Now you try!'],
      teacherTipKn: 'ಪದಗಳಿಗಿಂತ ಮೊದಲು ಅಭಿನಯವನ್ನು 2 ಬಾರಿ ಮಾಡಿಸಿ — ಮಕ್ಕಳು ತಕ್ಷಣ ನೆನಪಿಟ್ಟುಕೊಳ್ಳುತ್ತಾರೆ.',
    },
    additionalTeachingTipsKn: [
      'Additional Teaching Tip: ಕೈ ತೊಳೆದ ನಂತರ ನಲ್ಲಿಯನ್ನು ಮುಚ್ಚುವ (Close the tap) ನೀರು ಉಳಿಸುವ ಅಭ್ಯಾಸವನ್ನೂ ಹೇಳಿಕೊಡಿ.',
    ],
    howToConcludeKn:
      'ಎಲ್ಲಾ 4 ಹಂತಗಳನ್ನು ಒಟ್ಟಾಗಿ ಅಭಿನಯಿಸಿ, "Clean hands keep us healthy!" ಎಂದು ಮುಗಿಸಿ.',
    textbookTeacherInstructions: {
      hasOfficialNote: true,
      officialNoteText:
        'Note to the teacher: Let the students listen to the instructions one by one and mime each step accordingly.',
      howToImplementKn:
        'ಶಿಕ್ಷಕರು 4 ಸೂಚನೆಗಳನ್ನು ಒಂದೊಂದಾಗಿ ನಿಧಾನವಾಗಿ ಓದಬೇಕು. ಪ್ರತಿ ಸೂಚನೆ ಕೇಳಿದಾಗ ಮಕ್ಕಳು ಆ ಹಂತದ ಅಭಿನಯ ಮಾಡಬೇಕು.',
      teacherEnglishScript: [
        '1. Open the tap or pour water on your hands.',
        '2. Rub soap on your hands.',
        '3. Wash between the fingers.',
        '4. Rinse your hands again.',
      ],
      expectedResponse: 'Children mime each handwashing step in exact order 1 to 4.',
    },
    conversationScript: [
      {
        stepTitle: '1. Mime All 4 Washing Hands Steps',
        teacherActionKn: 'ಶಿಕ್ಷಕರು ಒಂದೊಂದೇ ಹಂತವನ್ನು ಹೇಳಿ ಅಭಿನಯ ಮಾಡಿ ತೋರಿಸಿ.',
        teacherInstructionKn: 'ಪಠ್ಯಪುಸ್ತಕದ Teacher Note ಪ್ರಕಾರ ಒಂದೊಂದೇ ಸೂಚನೆ ಹೇಳಿ ಅಭಿನಯ ಮಾಡಿಸಿ.',
        teacherSaysEn: ['Open the tap.', 'Wet your hands.', 'Rub the soap.', 'Wash between your fingers.', 'Rinse your hands.'],
        expectedStudentResponse: 'Children mime every step in order.',
        followUpEn: 'When should we wash our hands?',
        visualDemoKn: 'Big Book ನ Washing Hands 4 ಚಿತ್ರಗಳನ್ನು ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Excellent! Clean hands keep germs away!',
        ifNoResponseEn: 'Do it with me! Rub the soap.',
        ifNoResponseKn: 'ನೀವೇ ಕೈ ಉಜ್ಜಿ ತೋರಿಸಿ ಮಕ್ಕಳನ್ನು ಜೊತೆಗೆ ಸೇರಿಸಿಕೊಳ್ಳಿ.',
      },
    ],
    teacherReflectionChecklistKn: [
      'ಮಕ್ಕಳು 4 ಹಂತಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಅಭಿನಯಿಸಿದರೇ?',
      'ಊಟಕ್ಕೆ ಮೊದಲು ಕೈ ತೊಳೆಯಬೇಕು ಎಂದು ತಿಳಿದರೇ?',
    ],
    bigBookScripts: [
      { slideId: 's7-bb-p9', teacherSaysEn: ['Look at steps 1, 2, 3, and 4.', 'What comes right after rubbing soap?'], childrenActionKn: 'ಬೆರಳುಗಳ ನಡುವೆ ತೊಳೆಯುವ ಅಭಿನಯ ಮಾಡಬೇಕು.', answerEn: 'Wash between the fingers.' },
      { slideId: 's7-bb-clean', teacherSaysEn: ['When should we wash our hands?'], childrenActionKn: 'ಊಟಕ್ಕೆ ಮೊದಲು ಮತ್ತು ಆಟದ ನಂತರ ಎಂದು ಹೇಳಬೇಕು.', answerEn: 'Before eating and after playing!' },
    ],
  },

  // SCENE 8
  'tlh-s8': {
    sceneId: 'tlh-s8',
    sceneNumber: 8,
    sceneIntroKn:
      'ಈ Scene ನಲ್ಲಿ ಮಕ್ಕಳು Alphabet Song ಹಾಡುತ್ತಾರೆ ಮತ್ತು ದೊಡ್ಡ/ಸಣ್ಣ ಅಕ್ಷರಗಳಾದ Aa, Bb, Cc, Dd, Ee, Ff ಬರೆಯಲು ಕಲಿಯುತ್ತಾರೆ.',
    beforeYouTeach: {
      preparationKn: ['Aa–Ff ಅಕ್ಷರಗಳ ಫ್ಲ್ಯಾಶ್ ಕಾರ್ಡ್ ಅಥವಾ Big Book ತೆರೆದಿಡಿ.'],
      materialsNeeded: ['Big Book Page 10', 'Letter cards Aa–Ff (if available)', 'Board/notebook for tracing'],
      firstImages: 'Alphabet Song & Aa–Ff stroke tracing page',
      firstWords: ['A', 'B', 'C', 'D', 'E', 'F', 'capital', 'small'],
      firstAudio: 'Play Alphabet Song slowly → normal',
      firstQuestions: ['What is the small letter for B?', 'Which letter comes after D?'],
    },
    howToStartKn:
      'ಖುಷಿಯಿಂದ "Let us sing the A B C song!" ಎಂದು ಹಾಡಿ ಆರಂಭಿಸಿ.',
    whatToSayEn: [
      { en: 'Look at the letter A.', kn: 'A ಅಕ್ಷರವನ್ನು ನೋಡಿ.', whenToUse: 'Introducing' },
      { en: 'This is capital A.', kn: 'ಇದು ದೊಡ್ಡ A.', whenToUse: 'Upper case' },
      { en: 'This is small a.', kn: 'ಇದು ಸಣ್ಣ a.', whenToUse: 'Lower case' },
      { en: 'Say A.', kn: 'A ಎಂದು ಹೇಳಿ.', whenToUse: 'Repeat' },
      { en: 'Now trace the letter.', kn: 'ಈಗ ಅಕ್ಷರದ ಮೇಲೆ ತಿದ್ದಿ ಬರೆಯಿರಿ.', whenToUse: 'Writing' },
      { en: 'Write it carefully.', kn: 'ಜಾಗ್ರತೆಯಿಂದ ಅಂದವಾಗಿ ಬರೆಯಿರಿ.', whenToUse: 'Practice' },
    ],
    howToDemonstrateKn:
      'ಬೆರಳಿನಿಂದ ಗಾಳಿಯಲ್ಲಿ ದೊಡ್ಡ A, ಸಣ್ಣ a ಬರೆದು ತೋರಿಸಿ. ಬಾಣದ ಗುರುತುಗಳ (stroke arrows) ದಿಕ್ಕನ್ನು ಗಮನಿಸಲು ಹೇಳಿ.',
    howToInteractKn:
      'ಮೊದಲು ಹಾಡನ್ನು ಒಟ್ಟಾಗಿ ಹಾಡಿಸಿ. ನಂತರ ಮಕ್ಕಳನ್ನು ಗಾಳಿಯಲ್ಲಿ Aa ಇಂದ Ff ಬರೆಯಿಸಿ, ಆಮೇಲೆ ನೋಟ್‌ಬುಕ್‌ನಲ್ಲಿ ಬರೆಯಿಸಿ.',
    interactionTechniques: ['Teacher to Whole Class', 'Listen and Repeat', 'Action and Response'],
    expectedResponsesEn: ['A, B, C, D, E, F!', 'Sugar on bread!', 'Capital A, small a!'],
    ifNoResponse: {
      teacherSaysEn: ['Hold up your finger. Write A in the air with me!'],
      teacherTipKn: 'ಒಂದೇ ದಿನಕ್ಕೆ ಹೆಚ್ಚು ಅಕ್ಷರ ಒತ್ತಡ ಬೇಡ — Aa, Bb, Cc ಚೆನ್ನಾಗಿ ಬಂದ ನಂತರ Dd, Ee, Ff ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.',
    },
    additionalTeachingTipsKn: [
      'Additional Teaching Tip: "X Y Z, sugar on bread!" ಸಾಲಿನಲ್ಲಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿದರೆ ಮಕ್ಕಳು ತುಂಬಾ ಖುಷಿಯಿಂದ ಹಾಡುತ್ತಾರೆ.',
    ],
    howToConcludeKn:
      'Aa–Ff ಅಕ್ಷರಗಳನ್ನು ಕ್ರಮವಾಗಿ ಓದಿಸಿ ಮತ್ತು ಸುಂದರವಾಗಿ ಬರೆದ ಮಕ್ಕಳನ್ನು ಪ್ರೋತ್ಸಾಹಿಸಿ.',
    textbookTeacherInstructions: {
      hasOfficialNote: true,
      officialNoteText:
        'Note to the teacher: Use letter flash cards to indicate stroke directions when tracing. Provide extra practice if needed.',
      howToImplementKn:
        'ಅಕ್ಷರಗಳನ್ನು ಬರೆಯುವ ದಿಕ್ಕು (stroke directions) ತೋರಿಸಲು ಕಾರ್ಡ್ ಅಥವಾ ಬೋರ್ಡ್ ಬಳಸಿ. ಅಗತ್ಯವಿದ್ದ ಮಕ್ಕಳಿಗೆ ಹೆಚ್ಚುವರಿ ಬರವಣಿಗೆ ಅಭ್ಯಾಸ ನೀಡಿ.',
      teacherEnglishScript: ['Look at the letter A.', 'Follow the arrow.', 'Trace Aa, Bb, Cc, Dd, Ee, Ff carefully.'],
      expectedResponse: 'Children sing A–Z and trace letters Aa–Ff in the right direction.',
    },
    conversationScript: [
      {
        stepTitle: '1. Capital & Small Letter Tracing',
        teacherActionKn: 'ಬೋರ್ಡ್ ಮೇಲೆ ದೊಡ್ಡ A ಮತ್ತು ಸಣ್ಣ a ಅನ್ನು ನಿಧಾನವಾಗಿ ಬರೆದು ತೋರಿಸಿ.',
        teacherInstructionKn: 'ಪಠ್ಯಪುಸ್ತಕದ ಬಾಣದ ಗುರುತುಗಳ ಪ್ರಕಾರ ಗಾಳಿಯಲ್ಲಿ ಬರೆಯಿಸಿ.',
        teacherSaysEn: ['Look at the letter A.', 'This is capital A.', 'This is small a.', 'Say A.', 'Now trace the letter.', 'Write it carefully.'],
        expectedStudentResponse: 'A! Children air-trace and write Aa–Ff.',
        followUpEn: 'Very nice! Now let us try capital B and small b.',
        visualDemoKn: 'Big Book Page 10 ನ ಬಾಣದ ಗುರುತುಗಳನ್ನು ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Well done! Neat writing!',
        ifNoResponseEn: 'Trace with your finger first. Look at the arrow.',
        ifNoResponseKn: 'ಮಕ್ಕಳ ನೋಟ್‌ಬುಕ್‌ನಲ್ಲಿ ಚುಕ್ಕೆ ಇಟ್ಟು ಸಹಾಯ ಮಾಡಿ.',
      },
    ],
    teacherReflectionChecklistKn: [
      'ಮಕ್ಕಳು capital ಮತ್ತು small ಅಕ್ಷರಗಳ ವ್ಯತ್ಯಾಸ ಗುರುತಿಸಿದರೇ?',
      'ಸರಿಯಾದ ದಿಕ್ಕಿನಲ್ಲಿ Aa–Ff ಬರೆಯಲು ಪ್ರಯತ್ನಿಸಿದರೇ?',
    ],
    bigBookScripts: [
      { slideId: 's8-bb-p10', teacherSaysEn: ['Sing the Alphabet Song!', 'Now look at the arrows for Aa–Ff.', 'What is the small letter for B?'], childrenActionKn: 'ಗಾಳಿಯಲ್ಲಿ A ಇಂದ F ಬರೆಯಬೇಕು.', answerEn: 'Small letter b.' },
      { slideId: 's8-bb-af', teacherSaysEn: ['Which letter comes after D?'], childrenActionKn: 'E ಎಂದು ಜೋರಾಗಿ ಹೇಳಬೇಕು.', answerEn: 'Letter E.' },
    ],
  },

  // SCENE 9
  'tlh-s9': {
    sceneId: 'tlh-s9',
    sceneNumber: 9,
    sceneIntroKn:
      'ಈ Scene ನಲ್ಲಿ ಮಕ್ಕಳು A ಇಂದ Z ವರೆಗಿನ ಪ್ರತಿಯೊಂದು ಅಕ್ಷರಕ್ಕೂ ಒಂದು ಚಿತ್ರ ಮತ್ತು ಪದವನ್ನು (A for ant ... Z for zebra) ಹಾಡಿನ ಮೂಲಕ ಕಲಿಯುತ್ತಾರೆ.',
    beforeYouTeach: {
      preparationKn: ['Pages 11–12 Big Book ತೆರೆದು ಮೊದಲ ಧ್ವನಿಗಳನ್ನು (a.. ant, b.. bag) ಒಂದು ಬಾರಿ ಅಭ್ಯಾಸ ಮಾಡಿ.'],
      materialsNeeded: ['Big Book Pages 11–12', 'Phonics audio controls'],
      firstImages: 'Phonics song illustrations a–m and n–z',
      firstWords: ['ant', 'bag', 'cat', 'dog', 'egg', 'fish', 'mango', 'nose', 'sun', 'umbrella', 'zebra'],
      firstAudio: 'Play Phonics Song slowly word-by-word',
      firstQuestions: ['What is A for?', 'What is M for?', 'What is U for?'],
    },
    howToStartKn:
      'A ಚಿತ್ರ ತೋರಿಸಿ "Look at the letter A. A for Ant." ಎಂದು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ ಆರಂಭಿಸಿ.',
    whatToSayEn: [
      { en: 'Look at the letter A.', kn: 'A ಅಕ್ಷರವನ್ನು ನೋಡಿ.', whenToUse: 'Show letter' },
      { en: 'A for Ant.', kn: 'A ಎಂದರೆ Ant (ಇರುವೆ).', whenToUse: 'Pronounce word' },
      { en: 'Can you say Ant?', kn: 'ನೀವು Ant ಎಂದು ಹೇಳಬಲ್ಲಿರಾ?', whenToUse: 'Check response' },
      { en: 'What is "m" for?', kn: 'm ಅಕ್ಷರಕ್ಕೆ ಯಾವ ಪದ?', whenToUse: 'Question' },
      { en: 'Say the first sound.', kn: 'ಮೊದಲ ಧ್ವನಿಯನ್ನು ಹೇಳಿ.', whenToUse: 'Phonics focus' },
    ],
    howToDemonstrateKn:
      'ಪ್ರತಿ ಅಕ್ಷರಕ್ಕೂ ಒಂದೇ ಕ್ರಮ ಅನುಸರಿಸಿ: ಅಕ್ಷರ ತೋರಿಸಿ → ಉಚ್ಚರಿಸಿ → ಚಿತ್ರ ತೋರಿಸಿ → ಪದ ಹೇಳಿ → ಮಕ್ಕಳು ಪುನರಾವರ್ತಿಸಲಿ → ಪ್ರಶ್ನೆ ಕೇಳಿ.',
    howToInteractKn:
      'ಎರಡು ದಿನಗಳಲ್ಲಿ ವಿಭಜಿಸಿ ಕಲಿಸಬಹುದು: Day 1 (a–m), Day 2 (n–z). ಮಕ್ಕಳು ಚಿತ್ರ ನೋಡಿ ಸ್ವತಃ ಪದ ಹೇಳಲು ಅವಕಾಶ ನೀಡಿ.',
    interactionTechniques: ['Teacher to Whole Class', 'Listen and Repeat', 'Picture Discussion', 'Ask and Answer'],
    expectedResponsesEn: ['Ant!', 'Bag!', 'Mango!', 'Umbrella!', 'Zebra!'],
    ifNoResponse: {
      teacherSaysEn: ['Listen: a... a... ant. Say with me: ant!'],
      teacherTipKn: 'ಮೊದಲ ಧ್ವನಿಯನ್ನು ಸ್ವಲ್ಪ ಒತ್ತಿ ಹೇಳಿ (f.. fish, s.. sun, z.. zebra).',
    },
    additionalTeachingTipsKn: [
      'Additional Teaching Tip: "i" for ice-cube (ತಂಪಾದ ನಡುಕ), "l" for lion (ಮೆಲ್ಲಗೆ ಗರ್ಜನೆ), "u" for umbrella (ಕೊಡೆ ಹಿಡಿಯುವ ಅಭಿನಯ) — ಅಭಿನಯ ಸೇರಿಸಿದರೆ ಮಕ್ಕಳು ಮರೆಯುವುದೇ ಇಲ್ಲ.',
    ],
    howToConcludeKn:
      '3–4 ಚಿತ್ರಗಳನ್ನು ಅಡ್ಡಾದಿಡ್ಡಿ ತೋರಿಸಿ ಮಕ್ಕಳಿಂದ ಪದಗಳನ್ನು ಹೇಳಿಸಿ.',
    textbookTeacherInstructions: {
      hasOfficialNote: true,
      officialNoteText:
        'Note to the teacher: Draw attention to the initial sound of each word. Help every child say the word aloud.',
      howToImplementKn:
        'ಪ್ರತಿ ಪದದ ಮೊದಲ ಧ್ವನಿಯ ಕಡೆ ಮಕ್ಕಳ ಗಮನ ಸೆಳೆಯಿರಿ. ತರಗತಿಯ ಪ್ರತಿಯೊಂದು ಮಗುವೂ ಪದವನ್ನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳುವಂತೆ ಸಹಾಯ ಮಾಡಿ.',
      teacherEnglishScript: ['Listen to the first sound: a.. ant.', 'Now you say it aloud!'],
      expectedResponse: 'Every child says the phonics word aloud focusing on the initial sound.',
    },
    conversationScript: [
      {
        stepTitle: '1. Show → Pronounce → Repeat → Ask (A–Z)',
        teacherActionKn: 'ಅಕ್ಷರ ಮತ್ತು ಚಿತ್ರ ತೋರಿಸಿ ಮೊದಲ ಧ್ವನಿಯನ್ನು ಒತ್ತಿ ಹೇಳಿ.',
        teacherInstructionKn: 'ಪಠ್ಯಪುಸ್ತಕದ a–z ಪದಗಳನ್ನು ಇದೇ ಮಾದರಿಯಲ್ಲಿ ಬೋಧಿಸಿ.',
        teacherSaysEn: ['Look at the letter A.', 'A for Ant.', 'Can you say Ant?'],
        expectedStudentResponse: 'Ant!',
        followUpEn: 'Very good! Now look at M — M for Mango!',
        visualDemoKn: 'Big Book ನ Page 11 (a–m) ಮತ್ತು Page 12 (n–z) ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Very good! Great sound!',
        ifNoResponseEn: 'Say with me slowly: a.. ant.',
        ifNoResponseKn: 'ನಿಧಾನವಾಗಿ ಎರಡು ಬಾರಿ ಹೇಳಿ ಮಕ್ಕಳೊಂದಿಗೆ ಒಟ್ಟಾಗಿ ಹೇಳಿಸಿ.',
      },
    ],
    teacherReflectionChecklistKn: [
      'ಮಕ್ಕಳು ಪ್ರತಿ ಪದದ ಮೊದಲ ಧ್ವನಿಯನ್ನು ಗಮನಿಸಿದರೇ?',
      'ಕಷ್ಟದ ಅಕ್ಷರಗಳನ್ನು (q, v, w, x, y, z) ಪುನರಾವರ್ತಿಸಿದಿರಾ?',
    ],
    bigBookScripts: [
      { slideId: 's9-bb-p11', teacherSaysEn: ['Let us sing a to m!', 'What is m for?'], childrenActionKn: 'ಚಿತ್ರ ನೋಡಿ "m for mango!" ಎಂದು ಹೇಳಬೇಕು.', answerEn: 'Mango!' },
      { slideId: 's9-bb-p12', teacherSaysEn: ['Now n to z!', 'What is u for?'], childrenActionKn: 'ಕೊಡೆ ಹಿಡಿದಂತೆ ಅಭಿನಯ ಮಾಡಿ "Umbrella!" ಎನ್ನಬೇಕು.', answerEn: 'Umbrella!' },
      { slideId: 's9-bb-fun', teacherSaysEn: ['Can you find a word starting with s?'], childrenActionKn: 'ಸೂರ್ಯನ ಚಿತ್ರ ತೋರಿಸಿ "Sun!" ಎಂದು ಹೇಳಬೇಕು.', answerEn: 'Sun!' },
    ],
  },

  // SCENE 10
  'tlh-s10': {
    sceneId: 'tlh-s10',
    sceneNumber: 10,
    sceneIntroKn:
      'ಈ Scene ನಲ್ಲಿ ಮಕ್ಕಳು a, b, c, d, e ಅಕ್ಷರಗಳ ಆರಂಭಿಕ ಧ್ವನಿಯನ್ನು (Beginning Sound) 3–3 ಉದಾಹರಣೆಗಳ ಮೂಲಕ ಗುರುತಿಸುತ್ತಾರೆ.',
    beforeYouTeach: {
      preparationKn: ['ಪುಟ 13 ರ 5 ಅಕ್ಷರ ಗುಂಪುಗಳನ್ನು (a, b, c, d, e) ಗಮನಿಸಿಟ್ಟುಕೊಳ್ಳಿ.'],
      materialsNeeded: ['Big Book Page 13'],
      firstImages: 'Page 13 picture columns for a, b, c, d, e',
      firstWords: ['axe', 'ant', 'arm', 'bag', 'bee', 'boy', 'cart', 'cap', 'cat', 'den', 'door', 'dog', 'egg', 'ear', 'elephant'],
      firstAudio: 'Play word-by-word sound groups',
      firstQuestions: ['What is the first sound in ant?', 'Which letter starts door and den?'],
    },
    howToStartKn:
      'ಎಲ್ಲರನ್ನೂ ಗಮನವಿಟ್ಟು ಕೇಳಲು ಹೇಳಿ "Listen carefully. Ant. What is the first sound?" ಎಂದು ಪ್ರಾರಂಭಿಸಿ.',
    whatToSayEn: [
      { en: 'Listen carefully.', kn: 'ಗಮನವಿಟ್ಟು ಕೇಳಿ.', whenToUse: 'Opening' },
      { en: 'Ant.', kn: 'Ant (ಇರುವೆ).', whenToUse: 'Say word clearly' },
      { en: 'What is the first sound?', kn: 'ಮೊದಲ ಧ್ವನಿ ಯಾವುದು?', whenToUse: 'Sound check' },
      { en: 'Let us say A.', kn: 'ನಾವೆಲ್ಲರೂ A ಎಂದು ಹೇಳೋಣ.', whenToUse: 'Chorus' },
      { en: 'Tell one more word.', kn: 'ಇನ್ನೊಂದು ಪದ ಹೇಳಿ.', whenToUse: 'Extension' },
    ],
    howToDemonstrateKn:
      'a.. axe, a.. ant, a.. arm ಎಂದು ಮೂರು ಪದಗಳನ್ನು ಒಟ್ಟಿಗೆ ಹೇಳಿ, ಮೂರರಲ್ಲೂ ಒಂದೇ ಮೊದಲ ಧ್ವನಿ ಇರುವುದನ್ನು ತೋರಿಸಿ.',
    howToInteractKn:
      'ಪದ ಹೇಳಿ, ಮಕ್ಕಳು ಮೊದಲ ಅಕ್ಷರವನ್ನು ಬೆರಳಿನಿಂದ ಗಾಳಿಯಲ್ಲಿ ಬರೆಯಲಿ ಅಥವಾ ಜೋರಾಗಿ ಹೇಳಲಿ.',
    interactionTechniques: ['Listen and Repeat', 'Group Response', 'Ask and Answer'],
    expectedResponsesEn: ['A!', 'B!', 'C!', 'D!', 'E!', 'Ball / Boy / Cat / Dog!'],
    ifNoResponse: {
      teacherSaysEn: ['Listen again: d.. d.. dog. d.. d.. door. Same sound — D!'],
      teacherTipKn: 'ಮೊದಲ ಅಕ್ಷರವನ್ನು ಸ್ವಲ್ಪ ದೀರ್ಘವಾಗಿ ಒತ್ತಿ ಹೇಳಿದರೆ ಮಕ್ಕಳಿಗೆ ತಕ್ಷಣ ಹೊಳೆಯುತ್ತದೆ.',
    },
    additionalTeachingTipsKn: [
      'Additional Teaching Tip: ಮಕ್ಕಳಿಗೆ ತರಗತಿಯಲ್ಲಿ ಕಾಣುವ ವಸ್ತುಗಳಿಂದಲೂ b (bag, book), d (door, desk) ಹುಡುಕಲು ಹೇಳಿ.',
    ],
    howToConcludeKn:
      '5 ಗುಂಪುಗಳನ್ನೂ (a, b, c, d, e) ವೇಗವಾಗಿ ಒಮ್ಮೆ ಪುನರಾವರ್ತಿಸಿ.',
    textbookTeacherInstructions: {
      hasOfficialNote: false,
      howToImplementKn:
        'ಪ್ರತಿ ಅಕ್ಷರದ 3 ಚಿತ್ರ ಪದಗಳನ್ನು ಮಕ್ಕಳಿಂದ ಜೋರಾಗಿ ಹೇಳಿಸಿ, ಮೊದಲ ಧ್ವನಿಯ ಮೇಲೆ ಗಮನ ಕೇಂದ್ರೀಕರಿಸಿ.',
      teacherEnglishScript: ['Say aloud: axe, ant, arm.', 'What is the first sound?'],
      expectedResponse: 'Children identify initial sounds a, b, c, d, e clearly.',
    },
    conversationScript: [
      {
        stepTitle: '1. Beginning Sound Discovery (a–e)',
        teacherActionKn: 'ಒಂದೊಂದು ಗುಂಪಿನ 3 ಪದಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ.',
        teacherInstructionKn: 'ಮಕ್ಕಳು ಮೊದಲ ಧ್ವನಿ ಕೇಳಿ ಸರಿಯಾದ ಅಕ್ಷರ ಹೇಳಲಿ.',
        teacherSaysEn: ['Listen carefully.', 'Ant.', 'What is the first sound?', 'Let us say A.'],
        expectedStudentResponse: 'A!',
        followUpEn: 'Now listen: bag, bee, boy. What is the first sound?',
        visualDemoKn: 'Big Book Page 13 ಕಾಲಂಗಳನ್ನು ಒಂದೊಂದಾಗಿ ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Excellent listening! Very good!',
        ifNoResponseEn: 'Say with me: b.. b.. bag. Letter B!',
        ifNoResponseKn: 'ಮೊದಲ ಧ್ವನಿಯನ್ನು 2 ಬಾರಿ ಪುನರಾವರ್ತಿಸಿ ಸುಳಿವು ನೀಡಿ.',
      },
    ],
    teacherReflectionChecklistKn: [
      'ಮಕ್ಕಳು a, b, c, d, e ಮೊದಲ ಧ್ವನಿಗಳನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ ಗುರುತಿಸಿದರೇ?',
      'ಕೊನೆಯ ಪ್ರಶ್ನೆಗೆ ಹೊಸದೊಂದು ಪದ ಹೇಳಲು ಪ್ರಯತ್ನಿಸಿದರೇ?',
    ],
    bigBookScripts: [
      { slideId: 's10-bb-p13', teacherSaysEn: ['Listen to the first sound of each group.', 'Which letter starts door and den?'], childrenActionKn: 'D ಎಂದು ಜೋರಾಗಿ ಹೇಳಬೇಕು.', answerEn: 'Letter D!' },
      { slideId: 's10-bb-rhc', teacherSaysEn: ['Tell one more word that starts with b!'], childrenActionKn: 'bag, book, ball, boy ಮುಂತಾದ ಪದ ಹೇಳಬೇಕು.', answerEn: 'bag / ball / bat / boy!' },
    ],
  },

  // SCENE 11
  'tlh-s11': {
    sceneId: 'tlh-s11',
    sceneNumber: 11,
    sceneIntroKn:
      'ಈ ಕೊನೆಯ Scene ನಲ್ಲಿ ಮಕ್ಕಳು 3 ಪದಗಳನ್ನು ಕೇಳಿ, ಬೇರೆ ಮೊದಲ ಧ್ವನಿ ಇರುವ "Odd One Out" ಪದವನ್ನು ಹುಡುಕುತ್ತಾರೆ!',
    beforeYouTeach: {
      preparationKn: ['3 ಸಾಲುಗಳ ಪದಗಳನ್ನು ಮನಸ್ಸಿನಲ್ಲಿ ಸಿದ್ಧಪಡಿಸಿ: (bag, cap, balloon), (apple, ant, clock), (egg, dog, drum).'],
      materialsNeeded: ['Big Book Page 14'],
      firstImages: 'Page 14 Odd One Out picture rows',
      firstWords: ['bag', 'cap', 'balloon', 'apple', 'ant', 'clock', 'egg', 'dog', 'drum'],
      firstAudio: 'Play each set of 3 words clearly',
      firstQuestions: ['Which one is different?', 'Why is egg the odd one out?'],
    },
    howToStartKn:
      'ಮೂರು ಚಿತ್ರಗಳನ್ನು ತೋರಿಸಿ "Look at these three pictures. Bag, cap, balloon." ಎಂದು ಆರಂಭಿಸಿ.',
    whatToSayEn: [
      { en: 'Look at these three pictures.', kn: 'ಈ ಮೂರು ಚಿತ್ರಗಳನ್ನು ನೋಡಿ.', whenToUse: 'Opening' },
      { en: 'Bag, cap, balloon.', kn: 'bag, cap, balloon.', whenToUse: 'Say all 3' },
      { en: 'Say the words.', kn: 'ಪದಗಳನ್ನು ಹೇಳಿ.', whenToUse: 'Student turn' },
      { en: 'Listen to the first sound.', kn: 'ಮೊದಲ ಧ್ವನಿಯನ್ನು ಕೇಳಿ.', whenToUse: 'Phonics clue' },
      { en: 'Which one is different?', kn: 'ಯಾವುದು ಭಿನ್ನವಾಗಿದೆ?', whenToUse: 'Main question' },
    ],
    howToDemonstrateKn:
      'ಬೋರ್ಡ್ ಮೇಲೆ ಮೊದಲ ಅಕ್ಷರ ಬರೆಯಿರಿ: b (bag), c (cap), b (balloon). ಯಾವುದು ಬೇರೆ? c (cap)!',
    howToInteractKn:
      'ಮಕ್ಕಳು ಮೊದಲು ಸ್ವತಃ ಊಹಿಸಲಿ. ತಪ್ಪು ಹೇಳಿದರೂ ನಗದೆ, ಮೊದಲ ಧ್ವನಿಯನ್ನು ಮತ್ತೆ ಹೇಳಿಸಿ ಸರಿಯಾದ ಉತ್ತರಕ್ಕೆ ಕರೆದೊಯ್ಯಿರಿ.',
    interactionTechniques: ['Picture Discussion', 'Ask and Answer', 'Teacher to Whole Class'],
    expectedResponsesEn: ['Cap!', 'Clock!', 'Egg!'],
    ifNoResponse: {
      teacherSaysEn: ['Listen: b-bag, c-cap, b-balloon. Which sound is different?'],
      teacherTipKn: 'ಒಂದೇ ಧ್ವನಿ ಇರುವ ಎರಡು ಪದಗಳ ಕಡೆ ಬೆರಳು ತೋರಿಸಿ, ಉಳಿದ ಒಂದನ್ನು ಮಕ್ಕಳಿಂದ ಹೇಳಿಸಿ.',
    },
    additionalTeachingTipsKn: [
      'Additional Teaching Tip: Chapter 1 ಪೂರ್ಣಗೊಂಡಿದ್ದಕ್ಕೆ ಎಲ್ಲಾ ಮಕ್ಕಳಿಂದ ಜೋರಾದ ಚಪ್ಪಾಳೆ ತಟ್ಟಿಸಿ ಸಂಭ್ರಮಿಸಿ!',
    ],
    howToConcludeKn:
      'ಇಡೀ ಪಾಠದಲ್ಲಿ ಮಕ್ಕಳಿಗೆ ಇಷ್ಟವಾದ Scene ಯಾವುದು ಎಂದು ಕೇಳಿ, "Great job! Chapter 1 Complete!" ಎಂದು ಅಭಿನಂದಿಸಿ.',
    textbookTeacherInstructions: {
      hasOfficialNote: false,
      howToImplementKn:
        'ಪ್ರತಿ ಸಾಲಿನ 3 ಚಿತ್ರಗಳ ಹೆಸರನ್ನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿಸಿ, ಬೇರೆ ಮೊದಲ ಧ್ವನಿ ಇರುವ ಚಿತ್ರವನ್ನು ಮಕ್ಕಳಿಂದ ಗುರುತಿಸಿ ವೃತ್ತ ಹಾಕಿಸಿ.',
      teacherEnglishScript: ['Say: bag, cap, balloon.', 'Listen to the first sound.', 'Which one is different?'],
      expectedResponse: 'Children spot cap, clock, and egg as the odd ones out.',
    },
    conversationScript: [
      {
        stepTitle: '1. Find the Different Sound',
        teacherActionKn: 'ಮೂರು ಚಿತ್ರಗಳನ್ನು ತೋರಿಸುತ್ತಾ ಒಂದೊಂದಾಗಿ ಹೆಸರು ಹೇಳಿ.',
        teacherInstructionKn: 'ಮಕ್ಕಳು ಸ್ವತಃ ಮೊದಲ ಧ್ವನಿ ಹೋಲಿಸಿ ಉತ್ತರ ಹುಡುಕಲಿ.',
        teacherSaysEn: ['Look at these three pictures.', 'Bag, cap, balloon.', 'Say the words.', 'Listen to the first sound.', 'Which one is different?'],
        expectedStudentResponse: 'Cap!',
        followUpEn: 'Why? Because bag and balloon start with B, and cap starts with C!',
        visualDemoKn: 'Big Book Page 14 ಚಿತ್ರಗಳನ್ನು ದೊಡ್ಡದಾಗಿ ತೋರಿಸಿ.',
        positiveFeedbackEn: 'Well done! You found the odd one out!',
        ifNoResponseEn: 'Listen: b-bag, b-balloon, c-cap. Cap is different!',
        ifNoResponseKn: 'ಮೊದಲ ಅಕ್ಷರವನ್ನು ಬೋರ್ಡ್ ಮೇಲೆ ಬರೆದು ತೋರಿಸಿ.',
      },
    ],
    teacherReflectionChecklistKn: [
      'ಮಕ್ಕಳು ಮೂರೂ ಸಾಲುಗಳಲ್ಲಿ Odd One Out ಗುರುತಿಸಿದರೇ?',
      'ಮಕ್ಕಳು "ಏಕೆ ಅದು ಭಿನ್ನ?" ಎಂದು ಸರಳವಾಗಿ ಹೇಳಲು ಪ್ರಯತ್ನಿಸಿದರೇ?',
    ],
    bigBookScripts: [
      { slideId: 's11-bb-p14', teacherSaysEn: ['Say the words in Row 3: egg, dog, drum.', 'Why is egg the odd one out?'], childrenActionKn: 'ಮಕ್ಕಳು dog/drum (d) ಮತ್ತು egg (e) ಎಂದು ಹೇಳಬೇಕು.', answerEn: 'Dog and drum start with d; egg starts with e.' },
      { slideId: 's11-bb-end', teacherSaysEn: ['Great job! You finished Two Little Hands!', 'Which scene was your favourite?'], childrenActionKn: 'ತಮ್ಮ ಮೆಚ್ಚಿನ ಹಾಡು ಅಥವಾ ಚಿತ್ರವನ್ನು ಹೇಳಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಬೇಕು.', answerEn: 'Any favourite scene shared by children!' },
    ],
  },
};

export function getTeacherGuideForScene(sceneId: string): SceneTeacherGuide {
  return SCENE_TEACHER_GUIDES[sceneId] || SCENE_TEACHER_GUIDES['tlh-s1'];
}
