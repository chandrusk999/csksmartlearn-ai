import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eraser, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import type { FwpActivityKind } from '../../../data/funWithPicturesClassroomData';
import { speakEnglishText } from '../tlh/TlhAudioControls';
import imgFwpOnions from '../../../assets/images/fwp_s7_single_onions.jpg';
import imgFwpBrinjals from '../../../assets/images/fwp_s7_single_brinjals.jpg';
import imgFwpTomatoes from '../../../assets/images/fwp_s7_single_tomatoes.jpg';
import imgFwpCarrots from '../../../assets/images/fwp_s7_single_carrots.jpg';
import imgFwpMarigolds from '../../../assets/images/fwp_marigolds_basket_1798686107345.jpg';
import imgFwpPotatoes from '../../../assets/images/fwp_s7_single_potatoes.jpg';
import imgFwpOranges from '../../../assets/images/fwp_s7_single_oranges.jpg';
import imgFwpCauliflowers from '../../../assets/images/fwp_cauliflowers_basket_1798686170942.jpg';
import imgFwpOneCabbage from '../../../assets/images/fwp_one_cabbage_1798686171823.jpg';

interface Props {
  activityKind: FwpActivityKind;
}

const BRUSH_SIZES = [
  { id: 'thin', label: 'Thin', px: 4 },
  { id: 'medium', label: 'Medium', px: 10 },
  { id: 'thick', label: 'Thick', px: 20 },
] as const;

const PALETTE = [
  '#DC2626',
  '#EAB308',
  '#15803D',
  '#EA580C',
  '#7E22CE',
  '#7C2D12',
  '#2563EB',
  '#1F2937',
];

// ============================================================================
// 1. Session 1: Fruit vs Vegetable Sort (pp. 84–85)
// ============================================================================
const SORT_ITEMS = [
  { id: 'mango', label: 'Mango', emoji: '🥭', group: 'fruit' as const },
  { id: 'watermelon', label: 'Watermelon', emoji: '🍉', group: 'fruit' as const },
  { id: 'brinjal', label: 'Brinjal', emoji: '🍆', group: 'vegetable' as const },
  { id: 'carrot', label: 'Carrot', emoji: '🥕', group: 'vegetable' as const },
  { id: 'pineapple', label: 'Pineapple', emoji: '🍍', group: 'fruit' as const },
  { id: 'cauliflower', label: 'Cauliflower', emoji: '🥦', group: 'vegetable' as const },
  { id: 'grapes', label: 'Grapes', emoji: '🍇', group: 'fruit' as const },
  { id: 'tomato', label: 'Tomato', emoji: '🍅', group: 'vegetable' as const },
  { id: 'banana', label: 'Banana', emoji: '🍌', group: 'fruit' as const },
  { id: 'capsicum', label: 'Capsicum', emoji: '🫑', group: 'vegetable' as const },
];

function FruitVegSortActivity() {
  const [placed, setPlaced] = useState<Record<string, 'fruit' | 'vegetable'>>({});
  const [selectedId, setSelectedId] = useState<string>(SORT_ITEMS[0].id);
  const [feedback, setFeedback] = useState<string>('');

  const handleSort = (group: 'fruit' | 'vegetable') => {
    const item = SORT_ITEMS.find((x) => x.id === selectedId);
    if (!item) return;
    if (item.group === group) {
      const next = { ...placed, [item.id]: group };
      setPlaced(next);
      setFeedback(`Yes! ${item.label} is a ${group}.`);
      const nextPending = SORT_ITEMS.find((x) => !next[x.id]);
      if (nextPending) setSelectedId(nextPending.id);
    } else {
      setFeedback(`Try again! Is ${item.label} a fruit or a vegetable?`);
    }
  };

  const countDone = Object.keys(placed).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-extrabold text-[#0B3C7D]">
          Tap a food, then place it into the Fruits or Vegetables basket!
        </p>
        <span className="rounded-full bg-[#E3F6E7] px-3 py-1 text-xs font-extrabold text-[#14532D]">
          {countDone} / {SORT_ITEMS.length} sorted
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {SORT_ITEMS.map((item) => {
          const done = Boolean(placed[item.id]);
          const active = selectedId === item.id && !done;
          return (
            <button
              key={item.id}
              type="button"
              disabled={done}
              onClick={() => {
                setSelectedId(item.id);
              }}
              className={`rounded-2xl border-2 px-3 py-2 text-xs font-extrabold transition ${
                done
                  ? 'border-[#15803D]/30 bg-[#E3F6E7] text-[#14532D] opacity-70'
                  : active
                    ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-sm'
                    : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#F4F9FF]'
              }`}
            >
              {item.emoji} {item.label} {done ? '✓' : ''}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => handleSort('fruit')}
          className="rounded-3xl border-2 border-dashed border-[#EAB308] bg-[#FFFDF0] p-4 text-left transition hover:bg-[#FEF9C3]"
        >
          <p className="text-sm font-extrabold text-[#8A5A00]">🧺 Fruits Basket</p>
          <p className="mt-2 min-h-[28px] text-xs font-bold text-[#713F12]">
            {SORT_ITEMS.filter((x) => placed[x.id] === 'fruit')
              .map((x) => `${x.emoji} ${x.label}`)
              .join(' · ') || 'Tap here to add a fruit'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleSort('vegetable')}
          className="rounded-3xl border-2 border-dashed border-[#15803D] bg-[#F0FDF4] p-4 text-left transition hover:bg-[#DCFCE7]"
        >
          <p className="text-sm font-extrabold text-[#14532D]">🥕 Vegetables Basket</p>
          <p className="mt-2 min-h-[28px] text-xs font-bold text-[#14532D]">
            {SORT_ITEMS.filter((x) => placed[x.id] === 'vegetable')
              .map((x) => `${x.emoji} ${x.label}`)
              .join(' · ') || 'Tap here to add a vegetable'}
          </p>
        </button>
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-2xl bg-[#EEF5FF] px-4 py-2.5">
          <p className="text-xs font-extrabold text-[#0B3C7D]">{feedback}</p>
          {countDone === SORT_ITEMS.length && (
            <button
              type="button"
              onClick={() => {
                setPlaced({});
                setSelectedId(SORT_ITEMS[0].id);
                setFeedback('');
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-1 text-xs font-extrabold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Play Again
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 2. Session 2: 5-Finger Sharing Song Countdown (p. 86)
// ============================================================================
const SHARING_STEPS = [
  { who: 'Traveller', emoji: '🧳', place: 'who rests under the tree' },
  { who: 'Bird', emoji: '🐦', place: 'who nests on the tree' },
  { who: 'Squirrel', emoji: '🐿️', place: 'who runs up the tree' },
  { who: 'Rabbit', emoji: '🐰', place: 'who lives under the tree' },
  { who: 'You & Me', emoji: '🧒', place: 'to share together!' },
];

const LOCAL_FRUITS = [
  { id: 'mango', label: 'Five yellow mangoes', emoji: '🥭' },
  { id: 'apple', label: 'Five red apples', emoji: '🍎' },
  { id: 'guava', label: 'Five green guavas', emoji: '🍐' },
  { id: 'banana', label: 'Five yellow bananas', emoji: '🍌' },
];

function SharingSongCountActivity() {
  const [fruitIdx, setFruitIdx] = useState(0);
  const [givenCount, setGivenCount] = useState(0);
  const fruit = LOCAL_FRUITS[fruitIdx];
  const left = 5 - givenCount;

  const giveOne = () => {
    if (givenCount >= 5) return;
    setGivenCount((c) => c + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {LOCAL_FRUITS.map((f, i) => (
          <button
            key={f.id}
            type="button"
            onClick={() => {
              setFruitIdx(i);
              setGivenCount(0);
              void speakEnglishText(`${f.label} hanging on the tree!`);
            }}
            className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold ${
              i === fruitIdx
                ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            {f.emoji} {f.label}
          </button>
        ))}
      </div>

      <div className="rounded-3xl border-2 border-[#15803D]/30 bg-gradient-to-b from-[#F0FDF4] to-[#FFFBEB] p-5 text-center space-y-3">
        <p className="text-sm font-extrabold text-[#14532D]">
          {fruit.label} hanging on the tree — Fruits left: <span className="text-lg">{left}</span>
        </p>
        <div className="flex justify-center gap-3 text-4xl">
          {[0, 1, 2, 3, 4].map((idx) => (
            <span
              key={idx}
              className={`transition-all duration-300 ${
                idx < left ? 'scale-100 opacity-100' : 'scale-50 opacity-20 grayscale'
              }`}
            >
              {fruit.emoji}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {SHARING_STEPS.map((st, idx) => {
            const received = idx < givenCount;
            return (
              <div
                key={st.who}
                className={`rounded-2xl border-2 px-3 py-2 text-xs font-extrabold ${
                  received
                    ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#D9E6F5] bg-white text-[#5B6B85]'
                }`}
              >
                {st.emoji} {st.who} {received ? fruit.emoji : ''}
              </div>
            );
          })}
        </div>

        <div className="flex justify-center gap-2 pt-2">
          <button
            type="button"
            disabled={givenCount >= 5}
            onClick={giveOne}
            className="rounded-2xl bg-[#0B3C7D] px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-40"
          >
            {givenCount < 5 ? `Share Next → ${SHARING_STEPS[givenCount].who}` : 'All 5 Shared! 🎉'}
          </button>
          <button
            type="button"
            onClick={() => setGivenCount(0)}
            className="inline-flex items-center gap-1 rounded-2xl border-2 border-[#D9E6F5] bg-white px-4 py-2.5 text-xs font-extrabold text-[#0B3C7D]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. Session 3: Circle 'for' & 'on' + Fruit Chaat Steps (p. 87)
// ============================================================================
const POEM_WORDS_LINES = [
  ['Five', 'yellow', 'mangoes', 'hanging', 'on', 'the', 'tree,'],
  ['One', 'for', 'the', 'traveller', 'who', 'rests', 'under', 'the', 'tree.'],
  ['One', 'for', 'the', 'bird', 'who', 'nests', 'on', 'the', 'tree.'],
  ['One', 'for', 'the', 'squirrel', 'who', 'runs', 'up', 'the', 'tree.'],
  ['One', 'for', 'the', 'rabbit', 'who', 'lives', 'under', 'the', 'tree.'],
  ['One', 'for', 'you', 'to', 'share', 'with', 'me.'],
];

const CHAAT_ORDER = [
  { id: 'bring', label: '1. Bring one fruit', emoji: '🍎' },
  { id: 'wash', label: '2. Wash it well', emoji: '💧' },
  { id: 'cut', label: '3. Teacher cuts & mixes chaat', emoji: '🥣' },
  { id: 'share', label: '4. Sit in a circle & share', emoji: '🤝' },
];

function WordCircleChaatActivity() {
  const [circled, setCircled] = useState<Record<string, boolean>>({});
  const [chaatPicked, setChaatPicked] = useState<string[]>([]);

  const targetTotal = POEM_WORDS_LINES.flat().filter((w) => w === 'for' || w === 'on').length;
  const circledCount = Object.values(circled).filter(Boolean).length;

  const toggleWord = (key: string, word: string) => {
    const clean = word.toLowerCase();
    if (clean === 'for' || clean === 'on') {
      setCircled((c) => ({ ...c, [key]: true }));
    }
  };

  const pickChaat = (id: string, idx: number) => {
    if (chaatPicked.includes(id)) return;
    if (chaatPicked.length === idx) {
      setChaatPicked((p) => [...p, id]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-[#FFFDF4] p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#0B3C7D]">
            Part A: Tap to circle EVERY <strong>“for”</strong> and <strong>“on”</strong> in the poem!
          </p>
          <span className="rounded-full bg-[#FFC93C] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0B3C7D]">
            {circledCount} / {targetTotal} found
          </span>
        </div>
        <div className="space-y-1.5 pt-1">
          {POEM_WORDS_LINES.map((line, li) => (
            <div key={li} className="flex flex-wrap gap-1.5">
              {line.map((word, wi) => {
                const key = `${li}-${wi}`;
                const isDone = Boolean(circled[key]);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleWord(key, word)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold transition ${
                      isDone
                        ? 'border-2 border-[#DC2626] bg-[#FEE2E2] font-extrabold text-[#991B1B]'
                        : 'border border-transparent hover:bg-[#EEF5FF] text-[#1E293B]'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border-2 border-[#15803D]/30 bg-[#F0FDF4] p-4 space-y-2">
        <p className="text-xs font-extrabold text-[#14532D]">
          Part B: Tap the 4 Fruit Chaat steps in the right order (1 → 2 → 3 → 4)!
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {[CHAAT_ORDER[2], CHAAT_ORDER[0], CHAAT_ORDER[3], CHAAT_ORDER[1]].map((step) => {
            const origIdx = CHAAT_ORDER.findIndex((x) => x.id === step.id);
            const done = chaatPicked.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => pickChaat(step.id, origIdx)}
                className={`rounded-2xl border-2 px-3 py-2.5 text-left text-xs font-extrabold transition ${
                  done
                    ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#F4F9FF]'
                }`}
              >
                {step.emoji} {step.label} {done ? '✓' : ''}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. Session 4: Market Directions & 10 Sight Words (pp. 88–90)
// ============================================================================
const SIGHT_WORDS_P90 = [
  'his',
  'he',
  'them',
  'her',
  'around',
  'there',
  'those',
  'behind',
  'with',
  'these',
];

const STALL_QUIZ = [
  { clue: 'What large fruits are BEHIND the apples?', answer: 'Pineapples', options: ['Pineapples', 'Oranges', 'Watermelon'] },
  { clue: 'What fruits are kept on the RIGHT of the apples?', answer: 'Oranges', options: ['Pineapples', 'Oranges', 'Watermelon'] },
  { clue: 'What big green fruit is on the LEFT of the apples?', answer: 'Watermelon', options: ['Pineapples', 'Oranges', 'Watermelon'] },
  { clue: 'Which flowers does Mini’s mother make into a string?', answer: 'Jasmine', options: ['Roses', 'Marigolds', 'Jasmine'] },
];

function MarketDirectionsTalkActivity() {
  const [answers, setAnswers] = useState<Record<number, string>>({});

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2 rounded-3xl border-2 border-[#D9E6F5] bg-[#FFFDF4] p-3 text-center">
        <div className="rounded-2xl bg-[#DCFCE7] p-2.5">
          <div className="text-2xl">🍉</div>
          <p className="text-[11px] font-extrabold text-[#14532D]">LEFT</p>
          <p className="text-xs font-bold">Watermelon</p>
        </div>
        <div className="rounded-2xl bg-[#FEE2E2] p-2.5">
          <div className="text-2xl">🍍</div>
          <p className="text-[10px] font-extrabold text-[#991B1B]">BEHIND: Pineapples</p>
          <div className="mt-1 text-2xl">🍎</div>
          <p className="text-xs font-extrabold text-[#7F1D1D]">APPLES</p>
        </div>
        <div className="rounded-2xl bg-[#FFEDD5] p-2.5">
          <div className="text-2xl">🍊</div>
          <p className="text-[11px] font-extrabold text-[#9A3412]">RIGHT</p>
          <p className="text-xs font-bold">Oranges</p>
        </div>
      </div>

      <div className="space-y-2">
        {STALL_QUIZ.map((q, qi) => (
          <div key={qi} className="rounded-2xl border border-[#D9E6F5] bg-white p-3 space-y-2">
            <p className="text-xs font-extrabold text-[#0B3C7D]">
              {qi + 1}. {q.clue}
            </p>
            <div className="flex flex-wrap gap-2">
              {q.options.map((opt) => {
                const picked = answers[qi] === opt;
                const right = opt === q.answer;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setAnswers((a) => ({ ...a, [qi]: opt }));
                    }}
                    className={`rounded-xl border-2 px-3 py-1 text-xs font-extrabold ${
                      picked && right
                        ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                        : picked && !right
                          ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                          : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border-2 border-[#1B5FB0]/20 bg-[#EEF5FF] p-4 space-y-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Page 90 Sight Words — Tap any word to hear it!
        </p>
        <div className="flex flex-wrap gap-2">
          {SIGHT_WORDS_P90.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => void speakEnglishText(w)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#1B5FB0]/30 bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#0B3C7D] hover:text-white"
            >
              <Volume2 className="h-3 w-3" /> {w}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. Session 5: 14 Read-Aloud Foods + Rebus Picture Story (pp. 91–93)
// ============================================================================
const FOODS_14 = [
  { w: 'tomatoes', e: '🍅' }, { w: 'potatoes', e: '🥔' }, { w: 'oranges', e: '🍊' },
  { w: 'onions', e: '🧅' }, { w: 'brinjals', e: '🍆' }, { w: 'pineapples', e: '🍍' },
  { w: 'jackfruit', e: '🍈' }, { w: 'cauliflowers', e: '🥦' }, { w: 'mangoes', e: '🥭' },
  { w: 'radish', e: '🤍' }, { w: 'guava', e: '🍐' }, { w: 'carrots', e: '🥕' },
  { w: 'cabbages', e: '🥬' }, { w: 'peas', e: '🟢' },
];

const REBUS_BLANKS = [
  { id: 'b1', before: 'Today, my ', emoji: '👨', after: ' took me to the ', answer: 'father' },
  { id: 'b2', before: '', emoji: '🧺', after: '.', answer: 'market' },
  { id: 'b3', before: 'I saw many ', emoji: '🍎', after: ' and ', answer: 'fruits' },
  { id: 'b4', before: '', emoji: '🥦', after: ' there.', answer: 'vegetables' },
  { id: 'b5', before: 'I liked the ', emoji: '🍊', after: '.', answer: 'oranges' },
  { id: 'b6', before: 'My father bought me an ', emoji: '🍊', after: '.', answer: 'orange' },
  { id: 'b7', before: 'We bought ', emoji: '🥔', after: ' and ', answer: 'potatoes' },
  { id: 'b8', before: '', emoji: '🧅', after: '. We had a good dinner.', answer: 'onions' },
];

function RebusPictureReaderActivity() {
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4 space-y-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Part A (pp. 91–92): Tap any of the 14 market foods to read it aloud!
        </p>
        <div className="flex flex-wrap gap-2">
          {FOODS_14.map((f) => (
            <button
              key={f.w}
              type="button"
              onClick={() => void speakEnglishText(f.w)}
              className="rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#FFC93C]"
            >
              {f.e} {f.w}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border-2 border-[#FFC93C] bg-[#FFFDF4] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#8A5A00]">
            Part B (p. 93): Tap each picture badge to reveal its word and read aloud!
          </p>
          <button
            type="button"
            onClick={() =>
              void speakEnglishText(
                'Today, my father took me to the market. I saw many fruits and vegetables there. I liked the oranges. My father bought me an orange. We bought potatoes and onions. We had a good dinner.'
              )
            }
            className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-1 text-[11px] font-extrabold text-white"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#FFC93C]" /> Read Story
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold leading-relaxed text-[#1E293B]">
          {REBUS_BLANKS.map((rb) => {
            const shown = Boolean(revealed[rb.id]);
            return (
              <React.Fragment key={rb.id}>
                <span>{rb.before}</span>
                <button
                  type="button"
                  onClick={() => {
                    setRevealed((r) => ({ ...r, [rb.id]: true }));
                  }}
                  className={`rounded-xl border-2 px-2.5 py-0.5 text-xs font-extrabold transition ${
                    shown
                      ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                      : 'border-[#0B3C7D]/30 bg-white text-[#0B3C7D] hover:bg-[#EEF5FF]'
                  }`}
                >
                  {rb.emoji} {shown ? rb.answer : '___?'}
                </button>
                <span>{rb.after}</span>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 6. Session 6: Draw & Colour Canvas + 4-Line Copy Checklist (pp. 94–95)
// ============================================================================
const COLOUR_PHRASES = [
  'yellow mango',
  'red apple',
  'yellow banana',
  'green guava',
  'purple brinjal',
  'brown potato',
  'orange carrot',
  'white radish',
];

function DrawColourWriteActivity() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [color, setColor] = useState(PALETTE[0]);
  const [brushPx, setBrushPx] = useState<number>(BRUSH_SIZES[1].px);
  const [isEraser, setIsEraser] = useState(false);
  const [copied, setCopied] = useState<Record<string, boolean>>({});

  const resetCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Gentle fruit & veggie guide outlines
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    // Proper plump apple outline with stem & leaf
    ctx.beginPath();
    ctx.moveTo(130, 92);
    ctx.bezierCurveTo(116, 76, 82, 88, 86, 124);
    ctx.bezierCurveTo(88, 152, 114, 166, 125, 160);
    ctx.quadraticCurveTo(130, 156, 135, 160);
    ctx.bezierCurveTo(146, 166, 172, 152, 174, 124);
    ctx.bezierCurveTo(178, 88, 144, 76, 130, 92);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(129, 92);
    ctx.quadraticCurveTo(128, 76, 136, 66);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(131, 80);
    ctx.bezierCurveTo(140, 62, 162, 62, 166, 78);
    ctx.bezierCurveTo(154, 88, 140, 88, 131, 80);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(270, 120, 38, 52, 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(410, 68);
    ctx.lineTo(385, 168);
    ctx.lineTo(435, 168);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText('Apple', 112, 192);
    ctx.fillText('Mango / Brinjal', 226, 192);
    ctx.fillText('Carrot / Radish', 368, 192);
  };

  useEffect(() => {
    resetCanvas();
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * e.currentTarget.width) / rect.width,
      y: ((e.clientY - rect.top) * e.currentTarget.height) / rect.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushPx;
    ctx.strokeStyle = isEraser ? '#FFFFFF' : color;
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const handleUp = () => {
    drawingRef.current = false;
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#0B3C7D]">
            Draw & Colour Your Favourite Fruits and Vegetables! (p. 94)
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {BRUSH_SIZES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  setIsEraser(false);
                  setBrushPx(b.px);
                }}
                className={`rounded-lg border px-2 py-1 text-[11px] font-extrabold ${
                  !isEraser && brushPx === b.px
                    ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#0B3C7D]'
                }`}
              >
                {b.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setIsEraser((e) => !e)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-extrabold ${
                isEraser
                  ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                  : 'border-[#CBD5E1] bg-white text-[#0B3C7D]'
              }`}
            >
              <Eraser className="h-3 w-3" /> Eraser
            </button>
            <button
              type="button"
              onClick={resetCanvas}
              className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-1 text-[11px] font-extrabold text-[#0B3C7D]"
            >
              <RotateCcw className="h-3 w-3" /> Clear
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${c}`}
              onClick={() => {
                setIsEraser(false);
                setColor(c);
              }}
              className={`h-7 w-7 rounded-full border-2 transition ${
                !isEraser && color === c ? 'scale-110 border-[#0B3C7D]' : 'border-white shadow'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <canvas
          ref={canvasRef}
          width={520}
          height={210}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          className="w-full touch-none rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-white cursor-crosshair"
        />
      </div>

      <div className="rounded-3xl border-2 border-[#FFC93C] bg-[#FFFDF4] p-4 space-y-2">
        <p className="text-xs font-extrabold text-[#8A5A00]">
          Four-Line Copy Checklist (pp. 94–95) — Tap each phrase after writing it neatly!
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {COLOUR_PHRASES.map((phrase) => {
            const done = Boolean(copied[phrase]);
            return (
              <button
                key={phrase}
                type="button"
                onClick={() => {
                  setCopied((m) => ({ ...m, [phrase]: !m[phrase] }));
                  void speakEnglishText(phrase);
                }}
                className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 text-xs font-extrabold ${
                  done
                    ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
                }`}
              >
                <span>{phrase}</span>
                {done ? <CheckCircle2 className="h-4 w-4 text-[#15803D]" /> : <Sparkles className="h-3.5 w-3.5 text-[#94A3B8]" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. Session 7: Are These…? / Is This…? — Yes & No Quiz (pp. 96–97)
// ============================================================================
const YES_NO_ITEMS = [
  { imageUrl: imgFwpOnions, alt: 'Basket of many onions', plural: true, q: 'Are these onions?', ans: 'Yes', full: 'Yes, they are. These are onions.' },
  { imageUrl: imgFwpBrinjals, alt: 'Basket of many brinjals', plural: true, q: 'Are these tomatoes?', ans: 'No', full: 'No, they are not. These are brinjals.' },
  { imageUrl: imgFwpTomatoes, alt: 'Basket of many tomatoes', plural: true, q: 'Are these potatoes?', ans: 'No', full: 'No, they are not. These are tomatoes.' },
  { imageUrl: imgFwpCarrots, alt: 'Basket of many carrots', plural: true, q: 'Are these carrots?', ans: 'Yes', full: 'Yes, they are. These are carrots.' },
  { imageUrl: imgFwpMarigolds, alt: 'Basket of many bright orange and yellow marigolds', plural: true, q: 'Are these roses?', ans: 'No', full: 'No, they are not. These are marigolds.' },
  { imageUrl: imgFwpPotatoes, alt: 'Basket of many potatoes', plural: true, q: 'Are these pumpkins?', ans: 'No', full: 'No, they are not. These are potatoes.' },
  { imageUrl: imgFwpOranges, alt: 'Basket of many oranges', plural: true, q: 'Are these mangoes?', ans: 'No', full: 'No, they are not. These are oranges.' },
  { imageUrl: imgFwpCauliflowers, alt: 'Basket of many cauliflowers', plural: true, q: 'Are these cauliflower?', ans: 'Yes', full: 'Yes, they are. These are cauliflower.' },
  { imageUrl: imgFwpOneCabbage, alt: 'One single fresh green cabbage', plural: false, q: 'Is this a cabbage?', ans: 'Yes', full: 'Yes, it is. This is a cabbage.' },
];

function AreTheseYesNoActivity() {
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [pledged, setPledged] = useState(false);

  return (
    <div className="space-y-4">
      {/* Visual Guide: NEAR + MANY (THESE) vs FAR + MANY (THOSE) vs NEAR + ONE (THIS) */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border-2 border-[#86EFAC] bg-[#F0FDF4] p-3">
          <span className="text-2xl shrink-0" aria-hidden="true">👉</span>
          <img
            src={imgFwpMarigolds}
            alt="Marigolds basket near you"
            className="h-16 w-16 shrink-0 rounded-xl border border-[#86EFAC] bg-white object-cover"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#15803D]">
              Near · Many → THESE
            </p>
            <p className="text-xs font-extrabold text-[#0B3C7D]">These are marigolds.</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#FCD34D] bg-[#FFFBEB] p-3">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-2xl shrink-0" aria-hidden="true">👉</span>
            <span className="text-xs font-black tracking-widest text-[#92400E] shrink-0">····→</span>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#92400E]">
                Far · Many → THOSE
              </p>
              <p className="text-xs font-extrabold text-[#0B3C7D]">Those are oranges.</p>
            </div>
          </div>
          <img
            src={imgFwpOranges}
            alt="Oranges basket far away"
            className="h-11 w-11 shrink-0 rounded-lg border border-[#FCD34D] bg-white object-cover opacity-90"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {YES_NO_ITEMS.map((item, idx) => {
          const val = picked[idx];
          const ok = val === item.ans;
          return (
            <div key={idx} className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-3 space-y-2.5">
              <div className="relative overflow-hidden rounded-xl border border-[#D9E6F5] bg-[#FAFCFF] p-2">
                <img
                  src={item.imageUrl}
                  alt={item.alt}
                  className={`mx-auto rounded-lg object-contain ${
                    item.plural ? 'h-28 w-full max-w-[180px]' : 'h-28 w-full max-w-[150px]'
                  }`}
                />
                <span
                  className={`absolute left-2 top-2 rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
                    item.plural
                      ? 'bg-[#E3F6E7] text-[#14532D]'
                      : 'bg-[#EEF6FF] text-[#0B3C7D]'
                  }`}
                >
                  {item.plural ? '👉 Near · Many' : '☝️ Near · One'}
                </span>
              </div>
              <p className="text-sm font-extrabold text-[#0B3C7D]">{item.q}</p>
              <div className="flex gap-2">
                {(['Yes', 'No'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setPicked((p) => ({ ...p, [idx]: opt }));
                    }}
                    className={`rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold ${
                      val === opt && opt === item.ans
                        ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                        : val === opt && opt !== item.ans
                          ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                          : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {ok && <p className="text-xs font-bold text-[#14532D]">{item.full}</p>}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          setPledged(true);
        }}
        className={`w-full rounded-2xl border-2 px-4 py-3 text-sm font-extrabold transition ${
          pledged
            ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
            : 'border-[#15803D] bg-[#15803D] text-white hover:bg-[#166534]'
        }`}
      >
        {pledged
          ? '✅ Promise Made: Vegetables are good for health. We should eat them everyday!'
          : 'Tap to Pledge: "We should eat vegetables everyday!"'}
      </button>
    </div>
  );
}

// ============================================================================
// DISPATCHER
// ============================================================================
export function FunWithPicturesSceneActivities({ activityKind }: Props) {
  switch (activityKind) {
    case 'fruit_veg_sort':
      return <FruitVegSortActivity />;
    case 'sharing_song_count':
      return <SharingSongCountActivity />;
    case 'word_circle_chaat':
      return <WordCircleChaatActivity />;
    case 'market_directions_talk':
      return <MarketDirectionsTalkActivity />;
    case 'rebus_picture_reader':
      return <RebusPictureReaderActivity />;
    case 'draw_colour_write':
      return <DrawColourWriteActivity />;
    case 'are_these_yes_no':
      return <AreTheseYesNoActivity />;
    default:
      return <FruitVegSortActivity />;
  }
}
