import React, { useMemo, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { TWO_LITTLE_HANDS_VOCAB_WORDS } from '../../../data/twoLittleHandsVocabData';
import {
  speakEnglishText,
  speakHindiText,
  speakKannadaText,
  useTlhVoicePrefs,
} from './TlhAudioControls';

export interface WordGlossaryEntry {
  word: string;
  englishMeaning: string;
  kannadaMeaning: string;
  hindiMeaning: string;
  emoji: string;
  exampleSentence?: string;
}

const HINDI_BY_KEY: Record<string, string> = {
  hand: 'हाथ',
  hands: 'हाथ (दोनों)',
  leg: 'पैर / टाँग',
  legs: 'पैर / टाँगें',
  head: 'सिर',
  eye: 'आँख',
  eyes: 'आँखें',
  ear: 'कान',
  ears: 'कान (दोनों)',
  nose: 'नाक',
  mouth: 'मुँह',
  cheek: 'गाल',
  cheeks: 'गाल',
  tongue: 'जीभ',
  arm: 'बाँह',
  arms: 'बाँहें',
  foot: 'पाँव / पैर',
  feet: 'पाँव',
  shoulder: 'कंधा',
  shoulders: 'कंधे',
  knee: 'घुटना',
  knees: 'घुटने',
  toe: 'पैर की उँगली',
  toes: 'पैर की उँगलियाँ',
  finger: 'उँगली',
  fingers: 'उँगलियाँ',
  skin: 'त्वचा',
  two: 'दो',
  one: 'एक',
  little: 'छोटा / नन्हा',
  go: 'जाना / करना',
  goes: 'जाता है / हिलता है',
  clap: 'ताली बजाना',
  tap: 'थपथपाना',
  open: 'खुला हुआ',
  wide: 'बड़ा / चौड़ा',
  side: 'तरफ़ / बाजू',
  my: 'मेरा / मेरी',
  your: 'तुम्हारा / आपका',
  this: 'यह',
  these: 'ये',
  what: 'क्या',
  with: 'से / के साथ',
  song: 'गीत / गाना',
  flower: 'फूल',
  likes: 'पसंद करता है',
  like: 'पसंद करना',
  eat: 'खाना',
  see: 'देखना',
  hear: 'सुनना',
  smell: 'सूँघना',
  taste: 'चखना / स्वाद लेना',
  feel: 'महसूस करना',
  touch: 'छूना',
  point: 'इशारा करना',
  say: 'बोलना / कहना',
  word: 'शब्द',
  part: 'अंग / हिस्सा',
  palm: 'हथेली',
  place: 'रखना',
  centre: 'बीच में',
  box: 'डिब्बा / चौकोर जगह',
  draw: 'चित्र बनाना',
  outline: 'बाहरी रेखा',
  decorate: 'सजाना',
  colour: 'रंग',
  colours: 'रंग (अनेक)',
  bindis: 'बिंदियाँ',
  wet: 'गीला करना',
  clean: 'साफ़',
  water: 'पानी',
  rub: 'रगड़ना',
  soap: 'साबुन',
  wash: 'धोना',
  germs: 'कीटाणु',
  away: 'दूर',
  dry: 'सुखाना',
  towel: 'तौलिया',
  sing: 'गाना',
  know: 'जानना',
  look: 'देखना',
  carefully: 'ध्यान से',
  picture: 'चित्र / तस्वीर',
  find: 'ढूँढना',
  odd: 'अलग / भिन्न',
  different: 'अलग',
  ant: 'चींटी',
  apple: 'सेब',
  bag: 'बस्ता / थैला',
  bat: 'बल्ला',
  cap: 'टोपी',
  cat: 'बिल्ली',
  dog: 'कुत्ता',
  drum: 'ढोल / ड्रम',
  egg: 'अंडा',
  elephant: 'हाथी',
  fan: 'पंखा',
  goat: 'बकरी',
  hat: 'टोप',
  ink: 'स्याही',
  jug: 'जग',
  kite: 'पतंग',
  mug: 'मग / प्याला',
};

const EXTRA_GLOSSARY: WordGlossaryEntry[] = [
  { word: 'two', englishMeaning: 'The number 2 (a pair).', kannadaMeaning: 'ಎರಡು', hindiMeaning: 'दो', emoji: '2️⃣', exampleSentence: 'I have two little hands.' },
  { word: 'one', englishMeaning: 'The number 1 (a single one).', kannadaMeaning: 'ಒಂದು', hindiMeaning: 'एक', emoji: '1️⃣', exampleSentence: 'I have one little nose.' },
  { word: 'little', englishMeaning: 'Small in size.', kannadaMeaning: 'ಚಿಕ್ಕ / ಸಣ್ಣ', hindiMeaning: 'छोटा / नन्हा', emoji: '🤏', exampleSentence: 'Two little hands go clap.' },
  { word: 'go', englishMeaning: 'To move or make a sound/action.', kannadaMeaning: 'ಹೋಗು / ಮಾಡು', hindiMeaning: 'जाना / करना', emoji: '➡️', exampleSentence: 'Two little hands go clap.' },
  { word: 'goes', englishMeaning: 'Moves or does an action.', kannadaMeaning: 'ಹೋಗುತ್ತದೆ / ಅಲುಗಾಡುತ್ತದೆ', hindiMeaning: 'हिलता है / जाता है', emoji: '↔️', exampleSentence: 'One little head goes side to side.' },
  { word: 'wide', englishMeaning: 'Fully open; big from side to side.', kannadaMeaning: 'ಅಗಲವಾಗಿ / ಪೂರ್ತಿ ತೆರೆದ', hindiMeaning: 'पूरा खुला / बड़ा', emoji: '👀', exampleSentence: 'Two little eyes are open wide.' },
  { word: 'side', englishMeaning: 'Left or right edge/direction.', kannadaMeaning: 'ಬದಿ / ಕಡೆ', hindiMeaning: 'तरफ़ / बाजू', emoji: '↔️', exampleSentence: 'One little head goes side to side.' },
  { word: 'my', englishMeaning: 'Belonging to me.', kannadaMeaning: 'ನನ್ನ', hindiMeaning: 'मेरा / मेरी', emoji: '🙋', exampleSentence: 'This is my nose.' },
  { word: 'your', englishMeaning: 'Belonging to you.', kannadaMeaning: 'ನಿನ್ನ / ನಿಮ್ಮ', hindiMeaning: 'तुम्हारा / आपका', emoji: '👉', exampleSentence: 'Touch your head.' },
  { word: 'this', englishMeaning: 'Used for one thing that is near.', kannadaMeaning: 'ಇದು', hindiMeaning: 'यह', emoji: '☝️', exampleSentence: 'This is my nose.' },
  { word: 'these', englishMeaning: 'Used for more than one thing near us.', kannadaMeaning: 'ಇವು', hindiMeaning: 'ये', emoji: '✌️', exampleSentence: 'These are my shoulders.' },
  { word: 'what', englishMeaning: 'Asking word to know something.', kannadaMeaning: 'ಏನು', hindiMeaning: 'क्या', emoji: '❓', exampleSentence: 'What is this?' },
  { word: 'with', englishMeaning: 'Using something or together.', kannadaMeaning: 'ಜೊತೆ / ಇಂದ', hindiMeaning: 'से / के साथ', emoji: '🤝', exampleSentence: 'I clap with my hands.' },
  { word: 'song', englishMeaning: 'Words that we sing with music.', kannadaMeaning: 'ಹಾಡು', hindiMeaning: 'गीत / गाना', emoji: '🎵', exampleSentence: 'Let us sing a happy song.' },
  { word: 'flower', englishMeaning: 'A colourful part of a plant that smells nice.', kannadaMeaning: 'ಹೂವು', hindiMeaning: 'फूल', emoji: '🌸', exampleSentence: 'I smell a flower.' },
  { word: 'likes', englishMeaning: 'Enjoys doing something.', kannadaMeaning: 'ಇಷ್ಟಪಡುತ್ತದೆ', hindiMeaning: 'पसंद करता है', emoji: '❤️', exampleSentence: 'One little mouth that likes to eat.' },
  { word: 'like', englishMeaning: 'To enjoy or feel happy about.', kannadaMeaning: 'ಇಷ್ಟಪಡು', hindiMeaning: 'पसंद करना', emoji: '😊', exampleSentence: 'I like to sing.' },
  { word: 'eat', englishMeaning: 'To put food in the mouth and swallow.', kannadaMeaning: 'ತಿನ್ನು', hindiMeaning: 'खाना', emoji: '🍎', exampleSentence: 'I eat with my mouth.' },
  { word: 'see', englishMeaning: 'To look at things using eyes.', kannadaMeaning: 'ನೋಡು', hindiMeaning: 'देखना', emoji: '👀', exampleSentence: 'I see with my eyes.' },
  { word: 'hear', englishMeaning: 'To listen to sounds using ears.', kannadaMeaning: 'ಕೇಳು', hindiMeaning: 'सुनना', emoji: '👂', exampleSentence: 'I hear with my ears.' },
  { word: 'smell', englishMeaning: 'To sense a scent using the nose.', kannadaMeaning: 'ವಾಸನೆ ನೋಡು', hindiMeaning: 'सूँघना', emoji: '👃', exampleSentence: 'I smell with my nose.' },
  { word: 'feel', englishMeaning: 'To sense touch, hot, or cold.', kannadaMeaning: 'ಅನುಭವಿಸು / ಮುಟ್ಟಿ ತಿಳಿ', hindiMeaning: 'महसूस करना', emoji: '✋', exampleSentence: 'I feel with my skin.' },
  { word: 'touch', englishMeaning: 'To put your finger or hand on something.', kannadaMeaning: 'ಮುಟ್ಟು / ಸ್ಪರ್ಶಿಸು', hindiMeaning: 'छूना', emoji: '👆', exampleSentence: 'Touch your head.' },
  { word: 'point', englishMeaning: 'To show something with a finger.', kannadaMeaning: 'ತೋರಿಸು / ಬೆರಳು ತೋರಿಸು', hindiMeaning: 'इशारा करना', emoji: '👉', exampleSentence: 'Point to the part.' },
  { word: 'say', englishMeaning: 'To speak a word aloud.', kannadaMeaning: 'ಹೇಳು', hindiMeaning: 'बोलना / कहना', emoji: '🗣️', exampleSentence: 'Say the word.' },
  { word: 'word', englishMeaning: 'Letters together that have meaning.', kannadaMeaning: 'ಪದ', hindiMeaning: 'शब्द', emoji: '🔤', exampleSentence: 'Say the word.' },
  { word: 'part', englishMeaning: 'A piece of something bigger.', kannadaMeaning: 'ಭಾಗ', hindiMeaning: 'अंग / हिस्सा', emoji: '🧩', exampleSentence: 'Point to the body part.' },
  { word: 'palm', englishMeaning: 'The flat inner part of your hand.', kannadaMeaning: 'ಅಂಗೈ', hindiMeaning: 'हथेली', emoji: '🖐️', exampleSentence: 'Place one palm in the box.' },
  { word: 'place', englishMeaning: 'To put something carefully in a spot.', kannadaMeaning: 'ಇಡು', hindiMeaning: 'रखना', emoji: '📍', exampleSentence: 'Place one palm in the centre.' },
  { word: 'centre', englishMeaning: 'The middle spot.', kannadaMeaning: 'ಮಧ್ಯ ಭಾಗ', hindiMeaning: 'बीच में', emoji: '🎯', exampleSentence: 'In the centre of the box.' },
  { word: 'box', englishMeaning: 'A square space or container.', kannadaMeaning: 'ಪೆಟ್ಟಿಗೆ / ಚೌಕ', hindiMeaning: 'डिब्बा / चौकोर', emoji: '📦', exampleSentence: 'In the centre of the box.' },
  { word: 'draw', englishMeaning: 'To make a picture with a pencil or crayon.', kannadaMeaning: 'ಚಿತ್ರ ಬಿಡಿಸು', hindiMeaning: 'चित्र बनाना', emoji: '✏️', exampleSentence: 'Draw an outline of your hand.' },
  { word: 'outline', englishMeaning: 'A line drawn around the outside edge.', kannadaMeaning: 'ಹೊರ ರೇಖೆ / ಅಚ್ಚು', hindiMeaning: 'बाहरी रेखा', emoji: '🖊️', exampleSentence: 'Draw an outline of your hand.' },
  { word: 'decorate', englishMeaning: 'To make something look pretty with colours.', kannadaMeaning: 'ಅಲಂಕರಿಸು / ಸಿಂಗರಿಸು', hindiMeaning: 'सजाना', emoji: '🎨', exampleSentence: 'Decorate your hand with colours.' },
  { word: 'colours', englishMeaning: 'Red, blue, green, yellow and more.', kannadaMeaning: 'ಬಣ್ಣಗಳು', hindiMeaning: 'रंग', emoji: '🌈', exampleSentence: 'Decorate with colours.' },
  { word: 'colour', englishMeaning: 'A bright shade like red or blue.', kannadaMeaning: 'ಬಣ್ಣ', hindiMeaning: 'रंग', emoji: '🎨', exampleSentence: 'Pick your favourite colour.' },
  { word: 'bindis', englishMeaning: 'Small round colourful dots for decoration.', kannadaMeaning: 'ಬಿಂದಿಗಳು', hindiMeaning: 'बिंदियाँ', emoji: '🔴', exampleSentence: 'Decorate with colours and bindis.' },
  { word: 'wet', englishMeaning: 'Covered with water.', kannadaMeaning: 'ಒದ್ದೆ ಮಾಡು', hindiMeaning: 'गीला करना', emoji: '💧', exampleSentence: 'Wet your hands with clean water.' },
  { word: 'clean', englishMeaning: 'Free from dirt and germs.', kannadaMeaning: 'ಶುಚಿಯಾದ / ಸ್ವಚ್ಛ', hindiMeaning: 'साफ़ / स्वच्छ', emoji: '✨', exampleSentence: 'Wash with clean water.' },
  { word: 'water', englishMeaning: 'The clear liquid we drink and wash with.', kannadaMeaning: 'ನೀರು', hindiMeaning: 'पानी', emoji: '🚰', exampleSentence: 'Wet your hands with clean water.' },
  { word: 'rub', englishMeaning: 'To move hands back and forth together.', kannadaMeaning: 'ಉಜ್ಜು', hindiMeaning: 'रगड़ना', emoji: '🧼', exampleSentence: 'Rub soap on your hands.' },
  { word: 'soap', englishMeaning: 'Used with water to clean dirt and germs.', kannadaMeaning: 'ಸಾಬೂನು', hindiMeaning: 'साबुन', emoji: '🧼', exampleSentence: 'Rub soap on your hands.' },
  { word: 'wash', englishMeaning: 'To clean with water and soap.', kannadaMeaning: 'ತೊಳೆ / ಸ್ವಚ್ಛಗೊಳಿಸು', hindiMeaning: 'धोना', emoji: '🫧', exampleSentence: 'Wash away the germs.' },
  { word: 'germs', englishMeaning: 'Tiny invisible bugs that make us sick.', kannadaMeaning: 'ಸೂಕ್ಷ್ಮ ಕ್ರಿಮಿಗಳು', hindiMeaning: 'कीटाणु', emoji: '🦠', exampleSentence: 'Wash away the germs.' },
  { word: 'away', englishMeaning: 'To another place; gone.', kannadaMeaning: 'ದೂರ', hindiMeaning: 'दूर', emoji: '💨', exampleSentence: 'Wash away the germs.' },
  { word: 'dry', englishMeaning: 'To remove water so it is not wet.', kannadaMeaning: 'ಒಣಗಿಸು', hindiMeaning: 'सुखाना', emoji: '🧻', exampleSentence: 'Dry your hands with a towel.' },
  { word: 'towel', englishMeaning: 'A soft cloth used to dry hands or body.', kannadaMeaning: 'ಟವಲ್', hindiMeaning: 'तौलिया', emoji: '🧣', exampleSentence: 'Dry your hands with a clean towel.' },
  { word: 'sing', englishMeaning: 'To make music with your voice.', kannadaMeaning: 'ಹಾಡು', hindiMeaning: 'गाना', emoji: '🎤', exampleSentence: 'Will you sing with me?' },
  { word: 'know', englishMeaning: 'To understand and remember.', kannadaMeaning: 'ತಿಳಿದಿರು', hindiMeaning: 'जानना', emoji: '💡', exampleSentence: 'Now I know my ABCs.' },
  { word: 'look', englishMeaning: 'To turn your eyes and see carefully.', kannadaMeaning: 'ನೋಡು', hindiMeaning: 'देखना', emoji: '👁️', exampleSentence: 'Look carefully at each picture.' },
  { word: 'carefully', englishMeaning: 'With full attention.', kannadaMeaning: 'ಗಮನದಿಂದ', hindiMeaning: 'ध्यान से', emoji: '🔍', exampleSentence: 'Look carefully at each picture.' },
  { word: 'picture', englishMeaning: 'A drawing or photo.', kannadaMeaning: 'ಚಿತ್ರ', hindiMeaning: 'चित्र / तस्वीर', emoji: '🖼️', exampleSentence: 'Look at each picture.' },
  { word: 'find', englishMeaning: 'To look and discover something.', kannadaMeaning: 'ಹುಡುಕು / ಕಂಡುಹಿಡಿ', hindiMeaning: 'ढूँढना', emoji: '🔎', exampleSentence: 'Find the odd one out.' },
  { word: 'odd', englishMeaning: 'Different from the others in the group.', kannadaMeaning: 'ವಿಭಿನ್ನ', hindiMeaning: 'अलग / भिन्न', emoji: '⭐', exampleSentence: 'Find the odd one out.' },
  { word: 'different', englishMeaning: 'Not the same.', kannadaMeaning: 'ಬೇರೆ / ವಿಭಿನ್ನ', hindiMeaning: 'अलग', emoji: '🔄', exampleSentence: 'Say why it is different.' },
  { word: 'open', englishMeaning: 'Not closed.', kannadaMeaning: 'ತೆರೆದ', hindiMeaning: 'खुला हुआ', emoji: '📖', exampleSentence: 'Two little eyes are open wide.' },
  { word: 'clap', englishMeaning: 'To hit both hands together to make a sound.', kannadaMeaning: 'ಚಪ್ಪಾಳೆ ತಟ್ಟು', hindiMeaning: 'ताली बजाना', emoji: '👏', exampleSentence: 'I clap with my hands.' },
  { word: 'tap', englishMeaning: 'To hit gently with feet or fingers.', kannadaMeaning: 'ತಟ್ಟು', hindiMeaning: 'थपथपाना', emoji: '👣', exampleSentence: 'Two little legs go tap, tap, tap.' },
  { word: 'eyes', englishMeaning: 'Both body parts we use to see.', kannadaMeaning: 'ಕಣ್ಣುಗಳು', hindiMeaning: 'आँखें', emoji: '👀', exampleSentence: 'I see with my eyes.' },
  { word: 'ears', englishMeaning: 'Both body parts we use to hear.', kannadaMeaning: 'ಕಿವಿಗಳು', hindiMeaning: 'कान', emoji: '👂', exampleSentence: 'I hear with my ears.' },
  { word: 'feet', englishMeaning: 'Both bottom parts of our legs.', kannadaMeaning: 'ಪಾದಗಳು', hindiMeaning: 'पाँव', emoji: '🦶', exampleSentence: 'I tap with my feet.' },
  { word: 'shoulders', englishMeaning: 'Top parts of your arms below the neck.', kannadaMeaning: 'ಭುಜಗಳು', hindiMeaning: 'कंधे', emoji: '💪', exampleSentence: 'These are my shoulders.' },
  { word: 'knees', englishMeaning: 'Middle bending joints of your legs.', kannadaMeaning: 'ಮೊಣಕಾಲುಗಳು', hindiMeaning: 'घुटने', emoji: '🦵', exampleSentence: 'Head, shoulders, knees and toes.' },
  { word: 'toes', englishMeaning: 'Small digits at the front of your feet.', kannadaMeaning: 'ಕಾಲ್ಬೆರಳುಗಳು', hindiMeaning: 'पैर की उँगलियाँ', emoji: '🦶', exampleSentence: 'Knees and toes.' },
  { word: 'skin', englishMeaning: 'The soft covering of our whole body.', kannadaMeaning: 'ಚರ್ಮ', hindiMeaning: 'त्वचा', emoji: '✋', exampleSentence: 'I feel with my skin.' },
  { word: 'apple', englishMeaning: 'A sweet round red or green fruit.', kannadaMeaning: 'ಸೇಬು ಹಣ್ಣು', hindiMeaning: 'सेब', emoji: '🍎', exampleSentence: 'a is for apple.' },
  { word: 'ant', englishMeaning: 'A very tiny insect.', kannadaMeaning: 'ಇರುವೆ', hindiMeaning: 'चींटी', emoji: '🐜', exampleSentence: 'a is for ant.' },
  { word: 'bag', englishMeaning: 'Used to carry books and things.', kannadaMeaning: 'ಚೀಲ / ಬ್ಯಾಗ್', hindiMeaning: 'थैला / बस्ता', emoji: '🎒', exampleSentence: 'b is for bag.' },
  { word: 'bat', englishMeaning: 'Used to hit a ball in cricket.', kannadaMeaning: 'ಬ್ಯಾಟ್', hindiMeaning: 'बल्ला', emoji: '🏏', exampleSentence: 'b is for bat.' },
  { word: 'cap', englishMeaning: 'A soft hat worn on the head.', kannadaMeaning: 'ಟೋಪಿ', hindiMeaning: 'टोपी', emoji: '🧢', exampleSentence: 'c is for cap.' },
  { word: 'cat', englishMeaning: 'A small furry pet animal that meows.', kannadaMeaning: 'ಬೆಕ್ಕು', hindiMeaning: 'बिल्ली', emoji: '🐱', exampleSentence: 'c is for cat.' },
  { word: 'dog', englishMeaning: 'A friendly pet animal that barks.', kannadaMeaning: 'ನಾಯಿ', hindiMeaning: 'कुत्ता', emoji: '🐶', exampleSentence: 'd is for dog.' },
  { word: 'drum', englishMeaning: 'A round musical instrument we beat.', kannadaMeaning: 'ಡೋಲು / ಡ್ರಮ್', hindiMeaning: 'ढोल', emoji: '🥁', exampleSentence: 'd is for drum.' },
  { word: 'egg', englishMeaning: 'Oval food laid by a hen.', kannadaMeaning: 'ಮೊಟ್ಟೆ', hindiMeaning: 'अंडा', emoji: '🥚', exampleSentence: 'e is for egg.' },
  { word: 'elephant', englishMeaning: 'A very big grey animal with a long trunk.', kannadaMeaning: 'ಆನೆ', hindiMeaning: 'हाथी', emoji: '🐘', exampleSentence: 'e is for elephant.' },
  { word: 'fan', englishMeaning: 'A machine that blows cool air.', kannadaMeaning: 'ಫ್ಯಾನ್', hindiMeaning: 'पंखा', emoji: '🌀', exampleSentence: 'f is for fan.' },
  { word: 'goat', englishMeaning: 'A farm animal that gives milk.', kannadaMeaning: 'ಮೇಕೆ', hindiMeaning: 'बकरी', emoji: '🐐', exampleSentence: 'g is for goat.' },
  { word: 'hat', englishMeaning: 'A covering worn on the head.', kannadaMeaning: 'ಟೋಪಿ', hindiMeaning: 'टोप', emoji: '🎩', exampleSentence: 'h is for hat.' },
  { word: 'ink', englishMeaning: 'Coloured liquid used inside a pen.', kannadaMeaning: 'ಶಾಯಿ', hindiMeaning: 'स्याही', emoji: '🖋️', exampleSentence: 'i is for ink.' },
  { word: 'jug', englishMeaning: 'A container with a handle to pour water.', kannadaMeaning: 'ಜಗ್', hindiMeaning: 'जग', emoji: '🫗', exampleSentence: 'j is for jug.' },
  { word: 'kite', englishMeaning: 'A paper toy that flies in the sky.', kannadaMeaning: 'ಗಾಳಿಪಟ', hindiMeaning: 'पतंग', emoji: '🪁', exampleSentence: 'k is for kite.' },
  { word: 'mug', englishMeaning: 'A big cup with a handle.', kannadaMeaning: 'ಮಗ್', hindiMeaning: 'मग', emoji: '☕', exampleSentence: 'm is for mug.' },
];

let cachedGlossaryMap: Map<string, WordGlossaryEntry> | null = null;

function normalizeWord(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z']/g, '').trim();
}

export function getWordGlossaryMap(): Map<string, WordGlossaryEntry> {
  if (cachedGlossaryMap) return cachedGlossaryMap;
  const map = new Map<string, WordGlossaryEntry>();

  for (const v of TWO_LITTLE_HANDS_VOCAB_WORDS) {
    const key = normalizeWord(v.word);
    if (!key) continue;
    map.set(key, {
      word: v.word,
      englishMeaning: v.englishMeaning,
      kannadaMeaning: v.kannadaMeaning,
      hindiMeaning: HINDI_BY_KEY[key] || '',
      emoji: v.pictureEmoji || '📘',
      exampleSentence: v.exampleSentence,
    });
  }

  for (const e of EXTRA_GLOSSARY) {
    const key = normalizeWord(e.word);
    if (key && !map.has(key)) {
      map.set(key, e);
    } else if (key && map.has(key) && !map.get(key)!.hindiMeaning) {
      map.set(key, { ...map.get(key)!, hindiMeaning: e.hindiMeaning });
    }
  }

  cachedGlossaryMap = map;
  return map;
}

export function lookupWordMeaning(rawWord: string): WordGlossaryEntry | null {
  const map = getWordGlossaryMap();
  const clean = normalizeWord(rawWord);
  if (!clean) return null;
  if (map.has(clean)) return map.get(clean)!;
  if (clean.endsWith('s') && map.has(clean.slice(0, -1))) {
    return map.get(clean.slice(0, -1))!;
  }
  if (clean.endsWith('es') && map.has(clean.slice(0, -2))) {
    return map.get(clean.slice(0, -2))!;
  }
  return null;
}

const COMMON_BASIC_WORDS = new Set([
  'a', 'an', 'and', 'any', 'are', 'as', 'at', 'be', 'by', 'can', 'come', 'day',
  'do', 'for', 'from', 'get', 'go', 'goes', 'has', 'have', 'he', 'her', 'his',
  'i', 'in', 'is', 'it', 'let', 'like', 'likes', 'look', 'me', 'my', 'next',
  'no', 'not', 'now', 'of', 'on', 'one', 'or', 'our', 'out', 'put', 'say', 'she',
  'so', 'that', 'the', 'then', 'there', 'these', 'they', 'this', 'three', 'to',
  'too', 'two', 'up', 'us', 'very', 'we', 'what', 'when', 'which', 'who', 'will',
  'with', 'yes', 'you', 'your', 'all', 'also', 'am', 'big', 'but', 'each',
  'give', 'good', 'here', 'how', 'little', 'many', 'more', 'much', 'name',
  'new', 'oh', 'old', 'own', 'play', 'read', 'run', 'see', 'show', 'sing',
  'sit', 'some', 'stop', 'take', 'tell', 'them', 'time', 'turn', 'want', 'way',
  'well', 'were', 'why', 'word', 'words', 'work',
]);

interface TlhInteractiveReaderProps {
  text: string;
  activeWordIdx?: number;
  darkSurface?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Optional explicit list of new/focus words for the current session */
  newWords?: string[];
  className?: string;
}

export function TlhInteractiveReader({
  text,
  activeWordIdx = -1,
  darkSurface = false,
  size = 'lg',
  newWords,
  className = '',
}: TlhInteractiveReaderProps) {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [prefs] = useTlhVoicePrefs();
  const glossary = useMemo(() => getWordGlossaryMap(), []);

  const explicitNewWordSet = useMemo(() => {
    const s = new Set<string>();
    (newWords || []).forEach((w) => {
      const n = normalizeWord(w);
      if (n) s.add(n);
    });
    return s;
  }, [newWords]);

  const lineGroups = useMemo(() => {
    let globalIdx = 0;
    return text
      .trim()
      .split(/\n+/)
      .map((line) =>
        line
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((token) => ({ token, idx: globalIdx++ }))
      )
      .filter((group) => group.length > 0);
  }, [text]);
  const entry = useMemo(
    () => (selectedWord ? lookupWordMeaning(selectedWord) : null),
    [selectedWord]
  );

  const sizeClass =
    size === 'xl'
      ? 'text-xl sm:text-2xl leading-relaxed'
      : size === 'lg'
        ? 'text-lg sm:text-xl leading-relaxed'
        : size === 'md'
          ? 'text-base sm:text-lg leading-relaxed'
          : 'text-sm leading-relaxed';

  const isNewWord = (cleanKey: string): boolean => {
    if (!cleanKey || cleanKey.length <= 2) return false;
    const singular = cleanKey.endsWith('s') ? cleanKey.slice(0, -1) : '';
    const singularEs = cleanKey.endsWith('es') ? cleanKey.slice(0, -2) : '';

    if (
      explicitNewWordSet.has(cleanKey) ||
      (singular && explicitNewWordSet.has(singular)) ||
      (singularEs && explicitNewWordSet.has(singularEs))
    ) {
      return true;
    }

    if (COMMON_BASIC_WORDS.has(cleanKey)) return false;

    return (
      glossary.has(cleanKey) ||
      (Boolean(singular) && glossary.has(singular)) ||
      (Boolean(singularEs) && glossary.has(singularEs))
    );
  };

  const handleTapWord = (token: string) => {
    const clean = token.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '') || token;
    setSelectedWord((prev) => (prev === clean ? null : clean));
  };

  return (
    <div className={`space-y-2.5 ${className}`}>
      <div className={`space-y-1 font-extrabold ${sizeClass} ${darkSurface ? 'text-[#FFFDF5]' : 'text-[#0B3C7D]'}`}>
        {lineGroups.map((group, lineIdx) => (
          <p key={`line-${lineIdx}`}>
            {group.map(({ token, idx }) => {
              const cleanKey = normalizeWord(token);
              const clickableNewWord = isNewWord(cleanKey);
              const cleanDisplay = token.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '') || token;
              const isSelected = selectedWord === cleanDisplay;
              const isReading = idx === activeWordIdx;

              if (!clickableNewWord) {
                return (
                  <span
                    key={`${token}-${idx}`}
                    className={`mr-1.5 inline-block rounded-md px-0.5 py-0.5 transition ${
                      isReading ? 'bg-[#FFC93C] text-[#0B3C7D] scale-105' : ''
                    }`}
                  >
                    {token}
                  </span>
                );
              }

              return (
                <button
                  key={`${token}-${idx}`}
                  type="button"
                  onClick={() => handleTapWord(token)}
                  title="Tap for meaning"
                  className={`mr-1.5 inline-block rounded-md px-0.5 py-0.5 transition cursor-pointer ${
                    isReading
                      ? 'bg-[#FFC93C] text-[#0B3C7D] scale-105'
                      : isSelected
                        ? darkSurface
                          ? 'bg-[#FFC93C]/90 text-[#0B3C7D]'
                          : 'bg-[#0B3C7D] text-[#FFC93C]'
                        : darkSurface
                          ? 'border-b-2 border-dotted border-[#FFC93C] hover:bg-white/15'
                          : 'border-b-2 border-dotted border-[#1B5FB0] hover:bg-[#DCEBFF]'
                  }`}
                >
                  {token}
                </button>
              );
            })}
          </p>
        ))}
      </div>

      {selectedWord && (
        <div className="rounded-2xl border-2 border-[#FFC93C] bg-[#FFFBEB] p-3.5 text-[#0B3C7D] shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-2xl shadow-2xs">
                {entry?.emoji || '🔊'}
              </span>
              <div className="min-w-0">
                <p className="sh-display text-lg font-extrabold leading-tight text-[#0B3C7D]">
                  {entry?.word || selectedWord}
                </p>
                {entry ? (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm font-extrabold">
                    <span
                      className={`student-kn ${
                        prefs.explanationLang === 'kn' ? 'text-[#047857]' : 'text-[#5B6B85]'
                      }`}
                    >
                      ಕನ್ನಡ: {entry.kannadaMeaning}
                    </span>
                    {entry.hindiMeaning && (
                      <span
                        className={
                          prefs.explanationLang === 'hi' ? 'text-[#B45309]' : 'text-[#5B6B85]'
                        }
                      >
                        हिन्दी: {entry.hindiMeaning}
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-xs font-bold text-[#5B6B85]">Pronunciation ready</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedWord(null)}
              aria-label="Close word meaning"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white text-[#5B6B85] hover:bg-[#FEF3C7] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {entry && (
            <div className="mt-2.5 space-y-1 rounded-xl bg-white p-2.5 text-xs">
              <p className="font-bold text-[#1E3A5F]">
                <strong className="text-[#1B5FB0]">English Meaning:</strong> {entry.englishMeaning}
              </p>
              {entry.exampleSentence && (
                <p className="font-semibold text-[#5B6B85]">
                  <strong>Example:</strong> &ldquo;{entry.exampleSentence}&rdquo;
                </p>
              )}
            </div>
          )}

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => speakEnglishText(entry?.word || selectedWord, 0.8)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#B9D5F7] bg-[#EEF5FF] px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>English</span>
            </button>
            {entry?.kannadaMeaning && (
              <button
                type="button"
                onClick={() => speakKannadaText(entry.kannadaMeaning, 0.88)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-extrabold text-[#065F46] hover:bg-[#D1FAE5] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>ಕನ್ನಡ</span>
              </button>
            )}
            {entry?.hindiMeaning && (
              <button
                type="button"
                onClick={() => speakHindiText(entry.hindiMeaning, 0.88)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#FDE68A] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>हिन्दी</span>
              </button>
            )}
            {entry?.exampleSentence && (
              <button
                type="button"
                onClick={() => speakEnglishText(entry.exampleSentence!, 0.88)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D9E6F5] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] hover:bg-[#F4F9FF] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Sentence</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
