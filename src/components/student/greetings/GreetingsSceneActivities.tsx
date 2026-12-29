import React, { useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, FlipHorizontal2, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import {
  GRT_ACTION_SENTENCE_MATCHES,
  GRT_BATHROOM_ITEMS,
  GRT_CROSSWORD_WORDS,
  GRT_DAILY_ACTION_MATCHES,
  GRT_FM_SORTER_WORDS,
  GRT_GREETING_CARDS,
  GRT_HOP_POEM_ACTIONS,
  GRT_LETTER_SOUNDS_FJ,
  GRT_LETTER_SOUNDS_KO,
  GRT_LETTER_SOUNDS_PT,
  GRT_LETTER_SOUNDS_UZ,
  GRT_LOUD_SOFT_ABC,
  GRT_MIRROR_LETTERS,
  GRT_MISSING_VOWELS,
  GRT_MY_FAMILY_STANZAS,
  GRT_ODD_ONE_KO,
  GRT_ODD_ONE_PT,
  GRT_ODD_ONE_UZ,
  GRT_SPARROW_STORY_STEPS,
  type GrtSceneData,
} from '../../../data/greetingsClassroomData';
import { SafeImage } from '../../SafeImage';
import { speakEnglishText, unlockTlhAudio } from '../tlh/TlhAudioControls';

interface Props {
  scene: GrtSceneData;
  onActivityAttempt?: (isCorrect: boolean) => void;
}

function say(text: string, rate = 0.9) {
  unlockTlhAudio();
  speakEnglishText(text, rate);
}

export function GreetingsSceneActivities({ scene, onActivityAttempt }: Props) {
  switch (scene.activityKind) {
    case 'greetings_time_picker':
      return <GreetingsTimePickerActivity />;
    case 'daily_actions_match':
      return <DailyActionsActivity onAttempt={onActivityAttempt} />;
    case 'alphabet_trace_gp':
      return <AlphabetCardsActivity letters={['Gg', 'Hh', 'Ii', 'Jj', 'Kk', 'Ll', 'Mm', 'Nn', 'Oo', 'Pp']} />;
    case 'letter_sounds_fj':
      return <LetterSoundsFjActivity onAttempt={onActivityAttempt} />;
    case 'hop_rhythm_board':
      return <HopRhythmActivity />;
    case 'playground_talk':
      return <PlaygroundTalkActivity scene={scene} />;
    case 'action_sentences_match':
      return <ActionSentencesActivity onAttempt={onActivityAttempt} />;
    case 'hopscotch_game':
      return <HopscotchGameActivity />;
    case 'vowels_crossword':
      return <MissingVowelsActivity onAttempt={onActivityAttempt} />;
    case 'letter_sounds_ko_odd':
      return <PhonicsAndOddActivity phonics={GRT_LETTER_SOUNDS_KO} odds={GRT_ODD_ONE_KO} onAttempt={onActivityAttempt} />;
    case 'alphabet_qz_mirror':
      return <MirrorLettersActivity phonics={GRT_LETTER_SOUNDS_PT} odds={GRT_ODD_ONE_PT} onAttempt={onActivityAttempt} />;
    case 'my_family_song':
      return <MyFamilySongActivity />;
    case 'sparrow_story_order':
      return <SparrowStoryOrderActivity onAttempt={onActivityAttempt} />;
    case 'fm_bathroom_water':
      return <FmAndBathroomActivity onAttempt={onActivityAttempt} />;
    case 'uz_loud_soft_abc':
      return <UzLoudSoftAbcActivity onAttempt={onActivityAttempt} />;
  }
}

function GreetingsTimePickerActivity() {
  const [selected, setSelected] = useState(GRT_GREETING_CARDS[0].id);
  const current = GRT_GREETING_CARDS.find((c) => c.id === selected) || GRT_GREETING_CARDS[0];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {GRT_GREETING_CARDS.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => {
              setSelected(card.id);
              say(`${card.when}, I say ${card.greeting}!`);
            }}
            className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2.5 text-center transition cursor-pointer ${
              selected === card.id
                ? 'border-[#0B3C7D] bg-[#EEF5FF] ring-2 ring-[#FFC93C]'
                : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]'
            }`}
          >
            <span className="text-2xl">{card.emoji}</span>
            <span className="text-xs font-extrabold text-[#0B3C7D]">{card.greeting}</span>
            <span className="text-[10px] font-bold text-[#5B6B85]">{card.when}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-3 rounded-2xl border border-[#D9E6F5] bg-white p-3.5 sm:grid-cols-[200px_1fr] sm:items-center">
        <div className="overflow-hidden rounded-xl border border-[#D9E6F5] bg-[#FFFDF7]">
          <SafeImage src={current.image} alt={current.greeting} className="aspect-[4/3] w-full object-cover" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#1B5FB0]">{current.when}</p>
          <p className="text-xl font-extrabold text-[#0B3C7D]">&ldquo;{current.greeting}!&rdquo;</p>
          <p className="text-xs font-bold text-[#334155]">{current.cue}</p>
          <p className="text-xs font-bold text-[#5B6B85]">{current.kn}</p>
          <button
            type="button"
            onClick={() => say(`${current.when}, I say ${current.greeting}!`)}
            className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Listen &amp; Repeat</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function DailyActionsActivity({ onAttempt }: { onAttempt?: (ok: boolean) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {GRT_DAILY_ACTION_MATCHES.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            setPicked(item.id);
            say(item.sentence);
            onAttempt?.(true);
          }}
          className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
            picked === item.id
              ? 'border-[#0B3C7D] bg-[#EEF5FF] ring-2 ring-[#FFC93C]'
              : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]'
          }`}
        >
          <span className="text-3xl">{item.emoji}</span>
          <div>
            <p className="text-xs font-extrabold text-[#0B3C7D]">{item.sentence}</p>
            <p className="text-[11px] font-bold text-[#1B5FB0]">Action word: {item.verb}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

function AlphabetCardsActivity({ letters }: { letters: string[] }) {
  const [active, setActive] = useState<string>(letters[0]);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
        {letters.map((pair) => (
          <button
            key={pair}
            type="button"
            onClick={() => {
              setActive(pair);
              say(`Capital ${pair[0]}, small ${pair[1]}`);
            }}
            className={`rounded-2xl border-2 py-3 text-center text-base font-extrabold transition cursor-pointer ${
              active === pair
                ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
            }`}
          >
            {pair}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between rounded-2xl border border-[#D9E6F5] bg-[#EEF5FF] px-4 py-3">
        <div>
          <p className="text-xs font-bold text-[#1B5FB0]">Trace in the air with your finger!</p>
          <p className="text-3xl font-extrabold text-[#0B3C7D]">{active}</p>
        </div>
        <button
          type="button"
          onClick={() => say(letters.map((p) => p[0]).join(', '))}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3 py-2 text-xs font-extrabold text-white cursor-pointer"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>Sing All</span>
        </button>
      </div>
    </div>
  );
}

function LetterSoundsFjActivity({ onAttempt }: { onAttempt?: (ok: boolean) => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  return (
    <div className="space-y-3">
      {GRT_LETTER_SOUNDS_FJ.map((row) => {
        const picked = answers[row.letter];
        const ok = picked === row.correctCircle;
        return (
          <div key={row.letter} className="rounded-2xl border border-[#D9E6F5] bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#0B3C7D] text-sm font-extrabold text-[#FFC93C]">
                  {row.letter}
                </span>
                <span className="text-xs font-bold text-[#334155]">
                  {row.words.join(' · ')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => say(`${row.letter}: ${row.words.join(', ')}`)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#EEF5FF] px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
              >
                <Volume2 className="h-3 w-3" /> Hear
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold text-[#5B6B85]">Tap the word starting with &ldquo;{row.letter}&rdquo;:</span>
              {row.circleOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setAnswers((prev) => ({ ...prev, [row.letter]: opt }));
                    onAttempt?.(opt === row.correctCircle);
                    say(opt);
                  }}
                  className={`rounded-xl border-2 px-3 py-1 text-xs font-extrabold cursor-pointer ${
                    picked === opt
                      ? ok
                        ? 'border-[#15803D] bg-[#F0FDF4] text-[#14532D]'
                        : 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                      : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function HopRhythmActivity() {
  const [idx, setIdx] = useState(0);
  const extras = ['run', 'walk', 'sit', 'stand', 'stretch'];
  return (
    <div className="space-y-3">
      <div className="grid gap-2.5 sm:grid-cols-2">
        {GRT_HOP_POEM_ACTIONS.map((a, i) => (
          <button
            key={a.line}
            type="button"
            onClick={() => {
              setIdx(i);
              say(a.line, 0.85);
            }}
            className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
              idx === i ? 'border-[#0B3C7D] bg-[#EEF5FF] ring-2 ring-[#FFC93C]' : 'border-[#D9E6F5] bg-white'
            }`}
          >
            <span className="text-3xl">{a.emoji}</span>
            <div>
              <p className="text-xs font-extrabold text-[#0B3C7D]">{a.line}</p>
              <p className="text-[11px] font-bold text-[#1B5FB0]">Act: {a.words.join(', ')}</p>
            </div>
          </button>
        ))}
      </div>
      <div className="rounded-2xl border border-[#D9E6F5] bg-[#FFFBEB] p-3">
        <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#92400E]">Extra Teacher Actions — Tap &amp; Do!</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {extras.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => say(`${ex} a little!`)}
              className="rounded-xl border border-[#FDE68A] bg-white px-3 py-1.5 text-xs font-extrabold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function PlaygroundTalkActivity({ scene }: { scene: GrtSceneData }) {
  const [checked, setChecked] = useState<string[]>([]);
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {scene.listenItems.map((q) => {
        const done = checked.includes(q.label);
        return (
          <button
            key={q.label}
            type="button"
            onClick={() => {
              say(q.text);
              setChecked((prev) => (prev.includes(q.label) ? prev : [...prev, q.label]));
            }}
            className={`rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
              done ? 'border-[#15803D] bg-[#F0FDF4]' : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]'
            }`}
          >
            <p className="text-[10px] font-extrabold uppercase text-[#1B5FB0]">{q.label}</p>
            <p className="mt-0.5 text-xs font-extrabold text-[#0B3C7D]">{q.text}</p>
            {done && <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#14532D]"><CheckCircle2 className="h-3 w-3" /> Discussed</p>}
          </button>
        );
      })}
    </div>
  );
}

function ActionSentencesActivity({ onAttempt }: { onAttempt?: (ok: boolean) => void }) {
  const [active, setActive] = useState<string | null>(null);
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {GRT_ACTION_SENTENCE_MATCHES.map((m) => (
        <button
          key={m.id}
          type="button"
          onClick={() => {
            setActive(m.id);
            say(m.sentence);
            onAttempt?.(true);
          }}
          className={`flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left transition cursor-pointer ${
            active === m.id ? 'border-[#0B3C7D] bg-[#EEF5FF] ring-2 ring-[#FFC93C]' : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]'
          }`}
        >
          <span className="text-2xl">{m.emoji}</span>
          <div>
            <p className="text-xs font-extrabold text-[#0B3C7D]">{m.sentence}</p>
            <p className="text-[10px] font-bold text-[#5B6B85]">Action: {m.action}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

function HopscotchGameActivity() {
  const [step, setStep] = useState(0);
  const target = step + 1;
  const rows: number[][] = [[7], [6], [4, 5], [3], [2], [1]];
  const finished = step >= 7;

  return (
    <div className="space-y-3 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          {finished ? 'Yay! You hopped all 7 boxes! Turn around and jump again!' : `Tap Box ${target} and hop on one foot!`}
        </p>
        <button
          type="button"
          onClick={() => setStep(0)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>
      <div className="mx-auto flex max-w-[260px] flex-col gap-1.5">
        {rows.map((r, ri) => (
          <div key={ri} className="flex justify-center gap-1.5">
            {r.map((n) => {
              const done = n <= step;
              const isNext = n === target;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    if (n === target) {
                      setStep(n);
                      say(n === 7 ? 'Seven! Turn around and cheer!' : String(n));
                    } else {
                      say(`Oops! Hop to number ${target} first!`);
                    }
                  }}
                  className={`grid h-12 w-16 place-items-center rounded-xl border-2 text-lg font-extrabold transition cursor-pointer ${
                    done
                      ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                      : isNext
                        ? 'border-[#0B3C7D] bg-[#FFC93C] text-[#0B3C7D] ring-2 ring-[#0B3C7D]/30'
                        : 'border-[#B9D5F7] bg-white text-[#0B3C7D]'
                  }`}
                >
                  {n}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function MissingVowelsActivity({ onAttempt }: { onAttempt?: (ok: boolean) => void }) {
  const vowels = ['a', 'e', 'i', 'o', 'u'];
  const [picks, setPicks] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      <div className="grid gap-2.5 sm:grid-cols-3">
        {GRT_MISSING_VOWELS.map((item) => {
          const picked = picks[item.id];
          const ok = picked === item.vowel;
          return (
            <div key={item.id} className="rounded-2xl border border-[#D9E6F5] bg-white p-3 text-center">
              <div className="text-2xl">{item.emoji}</div>
              <p className="mt-1 text-lg font-extrabold tracking-wider text-[#0B3C7D]">
                {item.before}
                <span className={`mx-0.5 inline-block min-w-[20px] border-b-2 ${ok ? 'border-[#15803D] text-[#15803D]' : 'border-[#1B5FB0] text-[#1B5FB0]'}`}>
                  {picked || '_'}
                </span>
                {item.after}
              </p>
              <div className="mt-2 flex justify-center gap-1">
                {vowels.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      setPicks((p) => ({ ...p, [item.id]: v }));
                      onAttempt?.(v === item.vowel);
                      say(v === item.vowel ? item.word : `Try again for ${item.word}`);
                    }}
                    className={`h-7 w-7 rounded-lg border text-xs font-extrabold cursor-pointer ${
                      picked === v
                        ? ok
                          ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                          : 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                        : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:bg-[#EEF5FF]'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="rounded-2xl border border-[#D9E6F5] bg-[#EEF5FF] p-3">
        <p className="text-[11px] font-extrabold uppercase text-[#0B3C7D]">Action Word Bank (Crossword Clues)</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {GRT_CROSSWORD_WORDS.map((cw) => (
            <button
              key={cw.word}
              type="button"
              onClick={() => say(`${cw.word}. ${cw.clue}`)}
              className="rounded-xl border border-[#B9D5F7] bg-white px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
            >
              {cw.word} <span className="font-semibold text-[#5B6B85]">· {cw.clue}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function PhonicsAndOddActivity({
  phonics,
  odds,
  onAttempt,
}: {
  phonics: Array<{ letter: string; words: string[] }>;
  odds: Array<{ id: string; sound: string; items: string[]; odd: string; note: string }>;
  onAttempt?: (ok: boolean) => void;
}) {
  const [picks, setPicks] = useState<Record<string, string>>({});
  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {phonics.map((p) => (
          <button
            key={p.letter}
            type="button"
            onClick={() => say(`${p.letter}: ${p.words.join(', ')}`)}
            className="rounded-2xl border border-[#D9E6F5] bg-white p-2.5 text-left hover:border-[#0B3C7D] cursor-pointer"
          >
            <span className="inline-grid h-7 w-7 place-items-center rounded-lg bg-[#0B3C7D] text-xs font-extrabold text-[#FFC93C]">
              {p.letter}
            </span>
            <p className="mt-1.5 text-[11px] font-bold text-[#334155]">{p.words.join(', ')}</p>
          </button>
        ))}
      </div>
      <div className="space-y-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">Tap the Odd One Out!</p>
        {odds.map((row) => {
          const picked = picks[row.id];
          const ok = picked === row.odd;
          return (
            <div key={row.id} className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-2.5">
              {row.items.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setPicks((p) => ({ ...p, [row.id]: item }));
                    onAttempt?.(item === row.odd);
                    say(item === row.odd ? `Correct! ${item} is the odd one out.` : `${item} starts with ${row.sound}.`);
                  }}
                  className={`rounded-xl border-2 px-3 py-1 text-xs font-extrabold cursor-pointer ${
                    picked === item
                      ? ok
                        ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                        : 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
                  }`}
                >
                  {item}
                </button>
              ))}
              {ok && <span className="text-[11px] font-bold text-[#14532D]">✓ {row.note}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MirrorLettersActivity({
  phonics,
  odds,
  onAttempt,
}: {
  phonics: Array<{ letter: string; words: string[] }>;
  odds: Array<{ id: string; sound: string; items: string[]; odd: string; note: string }>;
  onAttempt?: (ok: boolean) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#B9D5F7] bg-[#EEF5FF] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold text-[#0B3C7D]">Mirror Magic: H, B, A, C</p>
            <p className="text-[11px] font-bold text-[#1B5FB0]">Press Flip to see which letters look the same in a mirror!</p>
          </div>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-[#FFC93C] cursor-pointer"
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            {flipped ? 'Normal View' : 'Flip Like Mirror'}
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {GRT_MIRROR_LETTERS.map((ml) => (
            <div key={ml.letter} className="rounded-xl border border-[#D9E6F5] bg-white p-3 text-center">
              <div
                className="text-4xl font-extrabold text-[#0B3C7D] transition-transform duration-300"
                style={{ transform: flipped ? 'scaleX(-1)' : 'scaleX(1)' }}
              >
                {ml.letter}
              </div>
              <p className={`mt-1 text-[10px] font-extrabold ${ml.sameInMirror ? 'text-[#14532D]' : 'text-[#B45309]'}`}>
                {ml.sameInMirror ? 'Same in mirror!' : 'Flips!'}
              </p>
            </div>
          ))}
        </div>
      </div>
      <PhonicsAndOddActivity phonics={phonics} odds={odds} onAttempt={onAttempt} />
    </div>
  );
}

function MyFamilySongActivity() {
  const [idx, setIdx] = useState(0);
  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {GRT_MY_FAMILY_STANZAS.map((s, i) => (
        <button
          key={s.member}
          type="button"
          onClick={() => {
            setIdx(i);
            say(`${s.member}, ${s.action} Yes I shall, yes I shall, we are a family!`, 0.85);
          }}
          className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
            idx === i ? 'border-[#0B3C7D] bg-[#EEF5FF] ring-2 ring-[#FFC93C]' : 'border-[#D9E6F5] bg-white'
          }`}
        >
          <span className="text-2xl">{s.emoji}</span>
          <p className="text-xs font-extrabold text-[#0B3C7D]">{s.member}</p>
          <p className="text-xs font-bold text-[#1B5FB0]">{s.action}</p>
          <p className="text-[10px] font-bold text-[#5B6B85]">Yes, I shall! We are a family!</p>
        </button>
      ))}
    </div>
  );
}

function SparrowStoryOrderActivity({ onAttempt }: { onAttempt?: (ok: boolean) => void }) {
  const [items, setItems] = useState<string[]>([
    GRT_SPARROW_STORY_STEPS[2],
    GRT_SPARROW_STORY_STEPS[0],
    GRT_SPARROW_STORY_STEPS[3],
    GRT_SPARROW_STORY_STEPS[1],
    GRT_SPARROW_STORY_STEPS[5],
    GRT_SPARROW_STORY_STEPS[4],
  ]);
  const [checked, setChecked] = useState(false);
  const allCorrect = items.every((line, i) => line === GRT_SPARROW_STORY_STEPS[i]);

  function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const copy = [...items];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    setItems(copy);
    setChecked(false);
  }

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {items.map((line, i) => {
          const ok = line === GRT_SPARROW_STORY_STEPS[i];
          return (
            <div
              key={line}
              className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                checked ? (ok ? 'border-[#15803D] bg-[#F0FDF4]' : 'border-[#DC2626] bg-[#FEF2F2]') : 'border-[#D9E6F5] bg-white'
              }`}
            >
              <span className="text-[#0B3C7D]"><strong className="mr-1.5">{i + 1}.</strong>{line}</span>
              <div className="flex shrink-0 gap-1">
                <button type="button" onClick={() => move(i, -1)} className="grid h-7 w-7 place-items-center rounded-lg border border-[#D9E6F5] bg-[#F8FBFF] cursor-pointer" aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => move(i, 1)} className="grid h-7 w-7 place-items-center rounded-lg border border-[#D9E6F5] bg-[#F8FBFF] cursor-pointer" aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setChecked(true);
            onAttempt?.(allCorrect);
            say(allCorrect ? 'Wonderful! You put the Sparrow Family story in order!' : 'Try moving the red lines to the right order.');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-[#FFC93C] cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" /> Check Order
        </button>
        {checked && (
          <span className={`self-center text-xs font-extrabold ${allCorrect ? 'text-[#14532D]' : 'text-[#991B1B]'}`}>
            {allCorrect ? 'All 6 story steps are correct!' : 'Some steps are out of order — try again!'}
          </span>
        )}
      </div>
    </div>
  );
}

function FmAndBathroomActivity({ onAttempt }: { onAttempt?: (ok: boolean) => void }) {
  const [picks, setPicks] = useState<Record<string, 'f' | 'm' | 'other'>>({});
  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {GRT_FM_SORTER_WORDS.map((w) => {
          const picked = picks[w.word];
          const ok = picked === w.target;
          return (
            <div key={w.word} className="rounded-xl border border-[#D9E6F5] bg-white p-2.5 text-center">
              <p className="text-xs font-extrabold text-[#0B3C7D]">{w.word}</p>
              <div className="mt-1.5 flex justify-center gap-1">
                {(['f', 'm', 'other'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setPicks((p) => ({ ...p, [w.word]: t }));
                      onAttempt?.(t === w.target);
                      say(w.word);
                    }}
                    className={`rounded-lg border px-2 py-0.5 text-[10px] font-extrabold cursor-pointer ${
                      picked === t
                        ? ok
                          ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                          : 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                        : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D]'
                    }`}
                  >
                    {t === 'other' ? 'skip' : t}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="rounded-2xl border border-[#D9E6F5] bg-[#EEF5FF] p-3">
        <p className="text-xs font-extrabold text-[#0B3C7D]">Tap Bathroom Items to Hear &amp; Remember Water Saving!</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {GRT_BATHROOM_ITEMS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => say(item === 'tap' ? 'Close the tap to save water!' : item)}
              className="rounded-xl border border-[#B9D5F7] bg-white px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function UzLoudSoftAbcActivity({ onAttempt }: { onAttempt?: (ok: boolean) => void }) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-3">
        <p className="text-xs font-extrabold text-[#0B3C7D]">Loud CAPITAL Letters &amp; Soft small letters!</p>
        <p className="text-[11px] font-bold text-[#5B6B85]">Blue big badges = SAY LOUDLY · Soft sky badges = say softly</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {GRT_LOUD_SOFT_ABC.map((item) => (
            <button
              key={item.letter}
              type="button"
              onClick={() => say(item.isCapital ? `${item.letter}!` : item.letter, item.isCapital ? 1.0 : 0.78)}
              className={`grid place-items-center rounded-xl border font-extrabold cursor-pointer ${
                item.isCapital
                  ? 'h-10 w-10 border-[#0B3C7D] bg-[#0B3C7D] text-lg text-[#FFC93C]'
                  : 'h-8 w-8 border-[#B9D5F7] bg-white text-xs text-[#1B5FB0]'
              }`}
            >
              {item.letter}
            </button>
          ))}
        </div>
      </div>
      <PhonicsAndOddActivity phonics={GRT_LETTER_SOUNDS_UZ} odds={GRT_ODD_ONE_UZ} onAttempt={onAttempt} />
    </div>
  );
}
