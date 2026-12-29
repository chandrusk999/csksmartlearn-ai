import type { FiveEStageId } from './twoLittleHands5EPlanData';

export interface DialogueTurn {
  speaker: 'teacher' | 'children' | 'childA' | 'childB';
  en: string;
  kn: string;
  hi: string;
  action?: string;
}

export type ResponseSituationId =
  | 'correct'
  | 'wrong'
  | 'no_response'
  | 'few_participate'
  | 'pair_group';

export interface ResponseSituationGuide {
  id: ResponseSituationId;
  label: string;
  labelKn: string;
  labelHi: string;
  toneClass: string;
  turns: DialogueTurn[];
}

export interface StageConversationBundle {
  turns: DialogueTurn[];
  situations: Record<ResponseSituationId, ResponseSituationGuide>;
}

const DEFAULT_SITUATIONS_BY_SCENE: Record<string, { topicEn: string; correctAns: string; wrongGuess: string; pairQ: string; pairA: string; hintEn: string; topicKn: string; topicHi: string }> = {
  'tlh-s1': {
    topicEn: 'hands',
    topicKn: 'ಕೈಗಳು',
    topicHi: 'हाथ',
    correctAns: 'Two hands!',
    wrongGuess: 'One hand!',
    pairQ: 'How many hands do you have?',
    pairA: 'I have two little hands.',
    hintEn: 'Count with me: one, two!',
  },
  'tlh-s2': {
    topicEn: 'head',
    topicKn: 'ತಲೆ',
    topicHi: 'सिर',
    correctAns: 'Head!',
    wrongGuess: 'Knees!',
    pairQ: 'Touch your shoulders!',
    pairA: 'These are my shoulders.',
    hintEn: 'It is at the very top of your body!',
  },
  'tlh-s3': {
    topicEn: 'nose and shoulders',
    topicKn: 'ಮೂಗು ಮತ್ತು ಭುಜಗಳು',
    topicHi: 'नाक और कंधे',
    correctAns: 'These are my shoulders!',
    wrongGuess: 'This is my shoulders!',
    pairQ: 'What is this?',
    pairA: 'This is my nose.',
    hintEn: 'Remember: two means "These are"!',
  },
  'tlh-s4': {
    topicEn: 'tongue',
    topicKn: 'ನಾಲಿಗೆ',
    topicHi: 'जीभ',
    correctAns: 'Tongue!',
    wrongGuess: 'Cheek!',
    pairQ: 'Where is your arm?',
    pairA: 'Here is my arm!',
    hintEn: 'It is inside your mouth and helps you taste.',
  },
  'tlh-s5': {
    topicEn: 'eyes',
    topicKn: 'ಕಣ್ಣುಗಳು',
    topicHi: 'आँखें',
    correctAns: 'Eyes!',
    wrongGuess: 'Ears!',
    pairQ: 'What do you do with your nose?',
    pairA: 'I smell with my nose.',
    hintEn: 'We use them to see pictures!',
  },
  'tlh-s6': {
    topicEn: 'palm',
    topicKn: 'ಅಂಗೈ',
    topicHi: 'हथेली',
    correctAns: 'Five fingers!',
    wrongGuess: 'Three fingers!',
    pairQ: 'Which colour do you like?',
    pairA: 'I like red and blue!',
    hintEn: 'Open one hand and count together.',
  },
  'tlh-s7': {
    topicEn: 'soap and water',
    topicKn: 'ಸಾಬೂನು ಮತ್ತು ನೀರು',
    topicHi: 'साबुन और पानी',
    correctAns: 'Rub soap!',
    wrongGuess: 'Dry hands!',
    pairQ: 'When do you wash your hands?',
    pairA: 'Before eating food!',
    hintEn: 'After water comes bubbles!',
  },
  'tlh-s8': {
    topicEn: 'small b',
    topicKn: 'ಚಿಕ್ಕ ಅಕ್ಷರ b',
    topicHi: 'छोटा अक्षर b',
    correctAns: 'Small b!',
    wrongGuess: 'Small d!',
    pairQ: 'Which letter comes after C?',
    pairA: 'Letter D comes after C!',
    hintEn: 'Look at the belly facing right.',
  },
  'tlh-s9': {
    topicEn: 'kite',
    topicKn: 'ಗಾಳಿಪಟ',
    topicHi: 'पतंग',
    correctAns: 'K is for kite!',
    wrongGuess: 'M is for kite!',
    pairQ: 'What is "m" for?',
    pairA: '"m" is for mug!',
    hintEn: 'Listen to the first sound: k-k-kite!',
  },
  'tlh-s10': {
    topicEn: 'elephant',
    topicKn: 'ಆನೆ',
    topicHi: 'हाथी',
    correctAns: 'Letter e!',
    wrongGuess: 'Letter a!',
    pairQ: 'Say one word starting with b!',
    pairA: 'Bag! Bat!',
    hintEn: 'Listen: eh-eh-elephant!',
  },
  'tlh-s11': {
    topicEn: 'odd one out',
    topicKn: 'ವಿಭಿನ್ನ ಚಿತ್ರ',
    topicHi: 'अलग चित्र',
    correctAns: 'The different one!',
    wrongGuess: 'The first one!',
    pairQ: 'Why is this odd?',
    pairA: 'Because it is different from the others!',
    hintEn: 'Find which one does not belong to the group.',
  },
};

function buildSituations(sceneId: string): Record<ResponseSituationId, ResponseSituationGuide> {
  const ctx = DEFAULT_SITUATIONS_BY_SCENE[sceneId] || DEFAULT_SITUATIONS_BY_SCENE['tlh-s1'];
  return {
    correct: {
      id: 'correct',
      label: 'Correct Answer',
      labelKn: 'ಸರಿಯಾದ ಉತ್ತರ',
      labelHi: 'सही उत्तर',
      toneClass: 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]',
      turns: [
        { speaker: 'children', en: ctx.correctAns, kn: 'ಮಕ್ಕಳು ಸರಿಯಾದ ಉತ್ತರ ನೀಡುತ್ತಾರೆ.', hi: 'बच्चे सही उत्तर देते हैं।', action: 'Smile happily' },
        { speaker: 'teacher', en: `Very good! Excellent! That's correct!`, kn: 'ಬಹಳ ಒಳ್ಳೆಯದು! ಅದ್ಭುತ! ಅದು ಸರಿ!', hi: 'बहुत अच्छा! शाबाश! बिल्कुल सही!', action: 'Give a thumbs-up' },
        { speaker: 'teacher', en: 'Well done! Can you tell me one more thing?', kn: 'ಚೆನ್ನಾಗಿ ಹೇಳಿದಿರಿ! ಇನ್ನೊಂದು ವಿಷಯ ಹೇಳಬಲ್ಲಿರಾ?', hi: 'शाबाश! क्या आप एक और बात बता सकते हैं?', action: 'Encourage more sharing' },
      ],
    },
    wrong: {
      id: 'wrong',
      label: 'Wrong Answer',
      labelKn: 'ತಪ್ಪಾದ ಉತ್ತರ',
      labelHi: 'गलत उत्तर',
      toneClass: 'border-[#FDE68A] bg-[#FFFBEB] text-[#78350F]',
      turns: [
        { speaker: 'children', en: ctx.wrongGuess, kn: 'ಮಕ್ಕಳು ಬೇರೆ ಉತ್ತರ ಹೇಳಿದಾಗ.', hi: 'जब बच्चे गलत उत्तर दें।', action: 'Stay warm and polite' },
        { speaker: 'teacher', en: `Good try! Let's look at the picture again.`, kn: 'ಒಳ್ಳೆಯ ಪ್ರಯತ್ನ! ಚಿತ್ರವನ್ನು ಮತ್ತೊಮ್ಮೆ ನೋಡೋಣ.', hi: 'अच्छी कोशिश! चलो चित्र को फिर से देखते हैं।', action: 'Point gently to the picture' },
        { speaker: 'teacher', en: `Let's find the correct answer together. ${ctx.hintEn}`, kn: `ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಒಟ್ಟಿಗೆ ಹುಡುಕೋಣ.`, hi: `चलो सही उत्तर साथ मिलकर ढूँढते हैं।`, action: 'Smile and guide kindly' },
        { speaker: 'children', en: ctx.correctAns, kn: 'ಮಕ್ಕಳು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಹೇಳುತ್ತಾರೆ.', hi: 'बच्चे दोबारा सही उत्तर देते हैं।' },
      ],
    },
    no_response: {
      id: 'no_response',
      label: 'No Answer / Shy',
      labelKn: 'ಉತ್ತರಿಸದಿದ್ದರೆ',
      labelHi: 'उत्तर न देने पर',
      toneClass: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E3A8A]',
      turns: [
        { speaker: 'teacher', en: `Don't worry. Let's try together.`, kn: 'ಚಿಂತೆ ಬೇಡ. ನಾವು ಒಟ್ಟಿಗೆ ಪ್ರಯತ್ನಿಸೋಣ.', hi: 'चिंता मत करो। चलो साथ में कोशिश करते हैं।', action: 'Keep voice soft and welcoming' },
        { speaker: 'teacher', en: `Can you point to ${ctx.topicEn}? ${ctx.hintEn}`, kn: `ನೀವು ${ctx.topicKn} ಕಡೆ ಬೆರಳು ತೋರಿಸಬಲ್ಲಿರಾ?`, hi: `क्या आप ${ctx.topicHi} की ओर इशारा कर सकते हैं?`, action: 'Give a visual hint' },
        { speaker: 'children', en: 'Points or says softly.', kn: 'ಮಕ್ಕಳು ತೋರಿಸುತ್ತಾರೆ ಅಥವಾ ನಿಧಾನವಾಗಿ ಹೇಳುತ್ತಾರೆ.', hi: 'बच्चे इशारा करते हैं या धीरे से बोलते हैं।' },
        { speaker: 'teacher', en: 'Wonderful! Would you like to say it loudly with me?', kn: 'ಅದ್ಭುತ! ನನ್ನ ಜೊತೆ ಜೋರಾಗಿ ಹೇಳುತ್ತೀರಾ?', hi: 'बहुत बढ़िया! क्या मेरे साथ ज़ोर से बोलोगे?' },
      ],
    },
    few_participate: {
      id: 'few_participate',
      label: 'Few Participate',
      labelKn: 'ಕೆಲವರು ಮಾತ್ರ ಭಾಗವಹಿಸಿದರೆ',
      labelHi: 'कम बच्चे भाग लें तो',
      toneClass: 'border-[#DDD6FE] bg-[#F5F3FF] text-[#5B21B6]',
      turns: [
        { speaker: 'teacher', en: 'Everyone, look here! Eyes on me.', kn: 'ಎಲ್ಲರೂ ಇಲ್ಲಿ ನೋಡಿ!', hi: 'सब बच्चे इधर देखें!', action: 'Clap twice to gather focus' },
        { speaker: 'teacher', en: `Let's say it together: ${ctx.correctAns}`, kn: 'ಎಲ್ಲರೂ ಒಟ್ಟಿಗೆ ಹೇಳೋಣ!', hi: 'चलो सब एक साथ बोलते हैं!', action: 'Wave both arms gently' },
        { speaker: 'children', en: ctx.correctAns, kn: 'ಪೂರ್ಣ ತರಗತಿ ಒಟ್ಟಿಗೆ ಹೇಳುತ್ತದೆ.', hi: 'पूरी कक्षा साथ बोलती है।' },
        { speaker: 'teacher', en: `Now, let's hear from the back row! One by one.`, kn: 'ಈಗ ಹಿಂದಿನ ಸಾಲಿನವರಿಂದ ಕೇಳೋಣ! ಒಬ್ಬೊಬ್ಬರಾಗಿ.', hi: 'अब पीछे वाली पंक्ति से सुनते हैं! एक-एक करके।' },
      ],
    },
    pair_group: {
      id: 'pair_group',
      label: 'Pair / Group Talk',
      labelKn: 'ಜೋಡಿ / ಗುಂಪು ಸಂಭಾಷಣೆ',
      labelHi: 'जोड़ी / समूह संवाद',
      toneClass: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]',
      turns: [
        { speaker: 'teacher', en: `Turn to your partner. Ask your friend, "${ctx.pairQ}"`, kn: 'ನಿಮ್ಮ ಸ್ನೇಹಿತರ ಕಡೆ ತಿರುಗಿ ಪ್ರಶ್ನೆ ಕೇಳಿ.', hi: 'अपने साथी की ओर मुड़ें और प्रश्न पूछें।', action: 'Form pairs quickly' },
        { speaker: 'childA', en: ctx.pairQ, kn: 'ಮಗು A ಪ್ರಶ್ನೆ ಕೇಳುತ್ತದೆ.', hi: 'बच्चा A सवाल पूछता है।' },
        { speaker: 'childB', en: ctx.pairA, kn: 'ಮಗು B ಉತ್ತರಿಸುತ್ತದೆ.', hi: 'बच्चा B जवाब देता है।' },
        { speaker: 'teacher', en: 'Very good! Now change your roles.', kn: 'ಬಹಳ ಒಳ್ಳೆಯದು! ಈಗ ಪಾತ್ರಗಳನ್ನು ಬದಲಾಯಿಸಿ.', hi: 'बहुत अच्छा! अब अपनी बारी बदलें।', action: 'Walk around and cheer pairs' },
      ],
    },
  };
}

function makeSceneStageTurns(sceneId: string, stage: FiveEStageId): DialogueTurn[] {
  const ctx = DEFAULT_SITUATIONS_BY_SCENE[sceneId] || DEFAULT_SITUATIONS_BY_SCENE['tlh-s1'];

  if (stage === 'engage') {
    return [
      { speaker: 'teacher', en: 'Good morning, children!', kn: 'ಶುಭೋದಯ ಮಕ್ಕಳೇ!', hi: 'सुप्रभात बच्चों!', action: 'Wave and smile warmly' },
      { speaker: 'children', en: 'Good morning, teacher!', kn: 'ಶುಭೋದಯ ಶಿಕ್ಷಕರೇ!', hi: 'सुप्रभात टीचर!', action: 'Stand and greet' },
      { speaker: 'teacher', en: 'How are you today?', kn: 'ಇಂದು ನೀವು ಹೇಗಿದ್ದೀರಿ?', hi: 'आज आप सब कैसे हैं?' },
      { speaker: 'children', en: 'We are fine, teacher.', kn: 'ನಾವು ಚೆನ್ನಾಗಿದ್ದೇವೆ, ಶಿಕ್ಷಕರೇ.', hi: 'हम ठीक हैं, टीचर।' },
      { speaker: 'teacher', en: 'Very good! Are you ready to learn something fun today?', kn: 'ಬಹಳ ಒಳ್ಳೆಯದು! ಇಂದು ಹೊಸದನ್ನು ಕಲಿಯಲು ಸಿದ್ಧರಾಗಿದ್ದೀರಾ?', hi: 'बहुत अच्छा! क्या आज कुछ मज़ेदार सीखने के लिए तैयार हैं?' },
      { speaker: 'children', en: 'Yes, teacher!', kn: 'ಹೌದು, ಶಿಕ್ಷಕರೇ!', hi: 'हाँ, टीचर!', action: 'Cheer softly' },
    ];
  }

  if (stage === 'explore') {
    return [
      { speaker: 'teacher', en: 'Look at this Big Book picture carefully. What can you see?', kn: 'ಈ Big Book ಚಿತ್ರವನ್ನು ಗಮನಿಸಿ ನೋಡಿ. ನಿಮಗೆ ಏನು ಕಾಣಿಸುತ್ತಿದೆ?', hi: 'इस बिग बुक चित्र को ध्यान से देखें। आपको क्या दिख रहा है?', action: 'Point to the picture' },
      { speaker: 'children', en: `${ctx.correctAns}`, kn: `ಮಕ್ಕಳು ಚಿತ್ರ ನೋಡಿ ಉತ್ತರಿಸುತ್ತಾರೆ.`, hi: 'बच्चे चित्र देखकर उत्तर देते हैं।' },
      { speaker: 'teacher', en: `Excellent! Point to ${ctx.topicEn} in the picture.`, kn: `ಅದ್ಭುತ! ಚಿತ್ರದಲ್ಲಿ ${ctx.topicKn} ತೋರಿಸಿ.`, hi: `बहुत बढ़िया! चित्र में ${ctx.topicHi} दिखाएँ।`, action: 'Invite 2 children to the board/screen' },
      { speaker: 'children', en: 'Children point eagerly.', kn: 'ಮಕ್ಕಳು ಉತ್ಸಾಹದಿಂದ ತೋರಿಸುತ್ತಾರೆ.', hi: 'बच्चे उत्साह से इशारा करते हैं।' },
      { speaker: 'teacher', en: 'Wonderful observation! Now let us learn more together.', kn: 'ಅದ್ಭುತ ವೀಕ್ಷಣೆ! ಈಗ ಇನ್ನೂ ಚೆನ್ನಾಗಿ ಕಲಿಯೋಣ.', hi: 'शानदार! अब मिलकर और सीखते हैं।' },
    ];
  }

  if (stage === 'explain') {
    return [
      { speaker: 'teacher', en: 'Listen carefully while I read and show you.', kn: 'ನಾನು ಓದಿ ತೋರಿಸುವುದನ್ನು ಗಮನವಿಟ್ಟು ಕೇಳಿ.', hi: 'ध्यान से सुनिए जब मैं पढ़कर दिखाऊँ।', action: 'Use clear Indian English voice or AI Teacher' },
      { speaker: 'teacher', en: `Repeat after me clearly: ${ctx.pairA}`, kn: 'ನನ್ನ ನಂತರ ಸ್ಪಷ್ಟವಾಗಿ ಪುನರಾವರ್ತಿಸಿ.', hi: 'मेरे बाद साफ़-साफ़ दोहराएँ।' },
      { speaker: 'children', en: ctx.pairA, kn: 'ಮಕ್ಕಳು ಒಟ್ಟಿಗೆ ಪುನರಾವರ್ತಿಸುತ್ತಾರೆ.', hi: 'बच्चे साथ मिलकर दोहराते हैं।', action: 'Choral speaking' },
      { speaker: 'teacher', en: 'If any word is new, tap it on the screen to see its meaning!', kn: 'ಯಾವುದೇ ಹೊಸ ಪದ ಇದ್ದರೆ, ಅರ್ಥಕ್ಕಾಗಿ ಆ ಪದದ ಮೇಲೆ ಟ್ಯಾಪ್ ಮಾಡಿ.', hi: 'अगर कोई शब्द नया लगे, तो अर्थ देखने के लिए उस पर टैप करें।', action: 'Tap 1–2 highlighted words' },
      { speaker: 'teacher', en: 'Very good! Now show me the action together.', kn: 'ಬಹಳ ಒಳ್ಳೆಯದು! ಈಗ ಎಲ್ಲರೂ ಅಭಿನಯ ಮಾಡಿ ತೋರಿಸಿ.', hi: 'बहुत अच्छा! अब सब मिलकर अभिनय करके दिखाएँ।' },
    ];
  }

  if (stage === 'elaborate') {
    return [
      { speaker: 'teacher', en: 'Now it is activity time! Turn to your partner.', kn: 'ಈಗ ಚಟುವಟಿಕೆಯ ಸಮಯ! ನಿಮ್ಮ ಸ್ನೇಹಿತರ ಕಡೆ ತಿರುಗಿ.', hi: 'अब गतिविधि का समय है! अपने साथी की ओर मुड़ें।', action: 'Arrange children in pairs' },
      { speaker: 'childA', en: ctx.pairQ, kn: 'ಮಗು A ಪ್ರಶ್ನೆ ಕೇಳುತ್ತದೆ.', hi: 'बच्चा A सवाल पूछता है।' },
      { speaker: 'childB', en: ctx.pairA, kn: 'ಮಗು B ಉತ್ತರ ನೀಡುತ್ತದೆ.', hi: 'बच्चा B जवाब देता है।' },
      { speaker: 'teacher', en: 'Well done, pairs! Now swap roles and try once more.', kn: 'ಶಹಬ್ಬಾಸ್! ಈಗ ಪಾತ್ರ ಬದಲಾಯಿಸಿ ಮತ್ತೆ ಮಾಡಿ.', hi: 'शाबाश! अब भूमिका बदलें और फिर से करें।', action: 'Praise active pairs' },
      { speaker: 'children', en: 'We did it, teacher!', kn: 'ನಾವು ಮಾಡಿದೆವು, ಶಿಕ್ಷಕರೇ!', hi: 'हमने कर लिया, टीचर!' },
    ];
  }

  return [
    { speaker: 'teacher', en: `Let's do a quick check! ${ctx.pairQ}`, kn: 'ತ್ವರಿತ ಪರೀಕ್ಷೆ ಮಾಡೋಣ!', hi: 'चलो एक त्वरित जाँच करते हैं!', action: 'Pause 3 seconds for thinking' },
    { speaker: 'children', en: ctx.correctAns, kn: 'ಮಕ್ಕಳು ಉತ್ತರ ಹೇಳುತ್ತಾರೆ.', hi: 'बच्चे उत्तर देते हैं।' },
    { speaker: 'teacher', en: 'Fantastic! You all learned so well today.', kn: 'ಅದ್ಭುತ! ನೀವೆಲ್ಲರೂ ಇಂದು ತುಂಬಾ ಚೆನ್ನಾಗಿ ಕಲಿತಿದ್ದೀರಿ.', hi: 'शानदार! आज आप सबने बहुत अच्छे से सीखा।' },
    { speaker: 'teacher', en: 'Give yourself a big clap! One, two, three!', kn: 'ನಿಮಗೆ ನೀವೇ ದೊಡ್ಡ ಚಪ್ಪಾಳೆ ತಟ್ಟಿಕೊಳ್ಳಿ! ಒಂದು, ಎರಡು, ಮೂರು!', hi: 'अपने लिए ज़ोरदार ताली बजाएँ! एक, दो, तीन!', action: 'Clap together to end the 40-min period' },
    { speaker: 'children', en: 'Clap, clap, clap! Thank you, teacher!', kn: 'ಚಪ್ಪಾಳೆ! ಧನ್ಯವಾದಗಳು ಶಿಕ್ಷಕರೇ!', hi: 'ताली! धन्यवाद टीचर!' },
  ];
}

export function getStageConversation(
  sceneId: string,
  stage: FiveEStageId
): StageConversationBundle {
  return {
    turns: makeSceneStageTurns(sceneId, stage),
    situations: buildSituations(sceneId),
  };
}
