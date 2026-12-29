export interface MatchPairItem {
  left: string;
  right: string;
}

export interface BaseCheckQuestion {
  id: string;
  format?: string;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  teacherExplanation?: string;
  explanation?: string;
  hint?: string;
  emoji?: string;
  promptKn?: string;
  /** Optional real picture shown right inside the E5 question card (required for "This is my ___" / picture questions). */
  imageUrl?: string;
  imageAlt?: string;
  /** Optional clickable word bank chips for Class 1 fill-in-the-blank items. */
  wordBank?: string[];
  /** Interactive pairs for format: 'match_pairs'. */
  matchPairs?: MatchPairItem[];
}

interface SessionSource {
  id: string;
  title: string;
  keyWords?: string[];
  importantSentences?: string[];
  teachingSteps?: Array<{ englishContent: string; label?: string }>;
  bigBookSlides?: Array<{
    title: string;
    word?: string;
    sentence?: string;
    question?: string;
    imageUrl?: string;
  }>;
}

const DISTRACTOR_POOL = [
  'table',
  'chair',
  'pencil',
  'school bag',
  'window',
  'clock',
  'flower',
  'star',
  'cloud',
  'river',
  'bicycle',
  'umbrella',
];

const UNSAFE_BLANK_PATTERNS = [
  /^(this|that)\s+is\s+(my|a|the)\s+_+[\.\!\?]*$/i,
  /^(these|those)\s+are\s+(my|the)\s+_+[\.\!\?]*$/i,
  /^match\s+the\b/i,
  /^tap\s+the\b/i,
  /^look\s+at\b/i,
  /^point\s+to\b/i,
  /^touch\s+your\b/i,
  /^new\s+words\s*:/i,
  /^sight\s+words\s*:/i,
];

function cleanStr(s: string | undefined): string {
  return (s || '').replace(/\s+/g, ' ').trim();
}

function normPrompt(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function pickDistractors(correct: string, pool: string[], count = 2): string[] {
  const target = correct.toLowerCase();
  const out: string[] = [];
  for (const raw of [...pool, ...DISTRACTOR_POOL]) {
    const val = cleanStr(raw);
    if (!val) continue;
    if (val.toLowerCase() === target) continue;
    if (out.some((x) => x.toLowerCase() === val.toLowerCase())) continue;
    out.push(val);
    if (out.length >= count) break;
  }
  return out;
}

function deterministicShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (seed * 31 + i * 17) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isSafeStandaloneBlank(blankedSentence: string): boolean {
  const trimmed = cleanStr(blankedSentence);
  if (trimmed.length < 16) return false;
  if (UNSAFE_BLANK_PATTERNS.some((rx) => rx.test(trimmed))) return false;
  // Must keep at least 3 meaningful context words besides the blank
  const words = trimmed.replace(/_+/g, '').split(/\s+/).filter((w) => w.length >= 2);
  if (words.length < 3) return false;
  // Never blank out generic pronouns/articles or verbs in ambiguous templates
  if (/^(this|these)\s+(is|are)\s+my\s+_+[\.\!\?]*$/i.test(trimmed)) return false;
  return true;
}

function sanitizeExistingQuestion<T extends BaseCheckQuestion>(q: T): T | null {
  const prompt = cleanStr(q.prompt);
  if (!prompt) return null;

  const fmt = (q.format || 'mcq').toLowerCase();

  // Drop empty/broken "match" prompts that have neither options nor matchPairs
  if (
    fmt === 'match_pairs' &&
    (!q.matchPairs || q.matchPairs.length < 2)
  ) {
    return null;
  }
  if (
    /^match\s+the\b/i.test(prompt) &&
    (!q.matchPairs || q.matchPairs.length < 2) &&
    (!q.options || q.options.length < 2)
  ) {
    return null;
  }

  // Ensure true_false prompts read unmistakably as a True/False question
  if (fmt === 'true_false') {
    const alreadyLabeled = /^true\s+or\s+false\s*:/i.test(prompt);
    const fixedPrompt = alreadyLabeled
      ? prompt
      : `True or False: ${prompt}`;
    return {
      ...q,
      prompt: fixedPrompt,
      options: q.options && q.options.length >= 2 ? q.options : ['True', 'False'],
    };
  }

  // Ensure yes_no prompts have Yes/No options and end with '?'
  if (fmt === 'yes_no') {
    const fixedPrompt = prompt.endsWith('?') ? prompt : `${prompt.replace(/\.+$/, '')}?`;
    return {
      ...q,
      prompt: fixedPrompt,
      options: q.options && q.options.length >= 2 ? q.options : ['Yes', 'No'],
    };
  }

  // Ensure fill_blank questions always show a visible blank and never ask "This is my ___" without an image
  if (
    fmt === 'fill_blank' &&
    /^(this|these)\s+(is|are)\s+my\s*(_+|\.+)/i.test(prompt) &&
    !q.imageUrl
  ) {
    return null;
  }

  return q;
}

/**
 * Ensures every 5E Evaluate stage has 5–7 properly framed, self-contained,
 * Class 1-appropriate questions with real visual/matching support and zero broken fillers.
 */
export function ensureMinE5Questions<T extends BaseCheckQuestion>(
  existing: T[],
  source: SessionSource,
  minCount = 5,
  maxCount = 7
): T[] {
  const list: T[] = [];
  const seen = new Set<string>();

  for (const raw of existing.slice(0, maxCount)) {
    const cleaned = sanitizeExistingQuestion(raw);
    if (!cleaned) continue;
    const key = normPrompt(cleaned.prompt);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    list.push(cleaned);
  }

  const keyWords = Array.from(
    new Set(
      (source.keyWords || [])
        .map(cleanStr)
        .filter((w) => w.length >= 2 && w.length <= 28 && !/^new words|^sight words/i.test(w))
    )
  );
  const slides = source.bigBookSlides || [];
  const sentences = Array.from(
    new Set(
      [
        ...(source.importantSentences || []),
        ...(source.teachingSteps || []).map((t) => t.englishContent),
        ...slides.map((b) => b.sentence || ''),
      ]
        .map(cleanStr)
        .filter(
          (s) =>
            s.length >= 16 &&
            s.length <= 95 &&
            !/^(new words|sight words|match the|tap the|look at page)/i.test(s)
        )
    )
  );

  const pushIfNew = (item: BaseCheckQuestion) => {
    if (list.length >= minCount || list.length >= maxCount) return;
    const key = normPrompt(item.prompt);
    if (!key || seen.has(key)) return;
    seen.add(key);
    list.push(item as T);
  };

  // 1. Visual "Look at the picture" MCQ only when a Big Book slide has a real concrete picture + word
  // (never generic labels like "Alphabet", warm-up charts, collages, or letter ranges like "Gg – Pp")
  const GENERIC_SLIDE_WORD_RX =
    /^(alphabet|letters?|abc|warm[\s-]*up|review|revision|practice|write|writing|trace|tracing|song|rhyme|story|poem|page|chart|collage|activity|exercise|lesson|session|sounds?|phonics|greetings?|words?|reading|picture|fun\s+with\s+pictures)$/i;
  const GENERIC_SLIDE_TITLE_RX =
    /\b(warm[\s-]*up|abc\b|alphabet|chart|collage|revision|review|let us write|mirror letters)\b/i;
  const RANGE_WORD_RX = /[–\-]|(\bto\b)|^([a-z]\s+){2,}[a-z]$/i;

  const isConcreteVisualSlide = (s: { title: string; word?: string; imageUrl?: string }) => {
    if (!s.imageUrl || !s.word) return false;
    const w = cleanStr(s.word);
    if (w.length < 3 || w.length > 24) return false;
    if (GENERIC_SLIDE_WORD_RX.test(w)) return false;
    if (RANGE_WORD_RX.test(w)) return false;
    if (GENERIC_SLIDE_TITLE_RX.test(s.title || '')) return false;
    return true;
  };

  const visualSlides = slides.filter(isConcreteVisualSlide);
  const visualWordPool = visualSlides.map((s) => cleanStr(s.word));
  const safeKeyWordDistractors = keyWords.filter(
    (kw) =>
      kw.length >= 3 &&
      !GENERIC_SLIDE_WORD_RX.test(kw) &&
      !RANGE_WORD_RX.test(kw) &&
      !/^[A-Z][a-z]$/.test(kw)
  );
  visualSlides.forEach((sl, idx) => {
    if (list.length >= minCount || idx >= 2) return;
    const word = cleanStr(sl.word);
    const pool = visualWordPool.length >= 3 ? visualWordPool : [...visualWordPool, ...safeKeyWordDistractors];
    const opts = deterministicShuffle(
      [word, ...pickDistractors(word, pool, 2)],
      idx + 7
    );
    pushIfNew({
      id: `${source.id}-auto-pic-${idx}`,
      format: 'mcq',
      prompt: `Look at the picture. Which word matches it?`,
      imageUrl: sl.imageUrl,
      imageAlt: sl.title || word,
      options: opts,
      correctAnswer: word,
      teacherExplanation: `This picture shows "${word}". ${sl.sentence || ''}`.trim(),
      explanation: `This picture shows "${word}".`,
    });
  });

  // 2. Starting-letter phonics MCQ (clear, objective, self-contained!)
  const letterWords = keyWords.filter((w) => /^[A-Za-z]{3,14}$/.test(w));
  letterWords.slice(0, 2).forEach((lw, idx) => {
    if (list.length >= minCount) return;
    const first = lw[0].toUpperCase();
    const otherLetters = ['B', 'M', 'S', 'T', 'P', 'R', 'C', 'D'].filter((l) => l !== first).slice(0, 2);
    pushIfNew({
      id: `${source.id}-auto-letter-${idx}`,
      format: 'mcq',
      prompt: `Which letter does the word "${lw}" begin with?`,
      options: deterministicShuffle([first, ...otherLetters], lw.length + idx),
      correctAnswer: first,
      teacherExplanation: `"${lw}" starts with the letter ${first}.`,
      explanation: `"${lw}" starts with the letter ${first}.`,
    });
  });

  // 3. Strictly filtered sentence fill-in-the-blank (NEVER ambiguous "This is my ___")
  sentences.forEach((sent, idx) => {
    if (list.length >= minCount) return;
    const matched = keyWords.find((w) =>
      w.length >= 3 &&
      new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(sent)
    );
    if (!matched) return;
    const blanked = sent.replace(
      new RegExp(`\\b${matched.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
      '_____'
    );
    if (blanked === sent || !isSafeStandaloneBlank(blanked)) return;
    const opts = deterministicShuffle([matched, ...pickDistractors(matched, keyWords, 2)], idx + 11);
    pushIfNew({
      id: `${source.id}-auto-sent-${idx}`,
      format: 'mcq',
      prompt: `Choose the missing word to complete the sentence: "${blanked}"`,
      options: opts,
      correctAnswer: matched,
      teacherExplanation: `The complete sentence is: "${sent}"`,
      explanation: `The complete sentence is: "${sent}"`,
    });
  });

  // 4. Clean Odd-One-Out phonics check (when >= 2 words share a starting letter)
  if (list.length < minCount && letterWords.length >= 2) {
    const byFirst: Record<string, string[]> = {};
    for (const w of letterWords) {
      const k = w[0].toLowerCase();
      byFirst[k] = byFirst[k] || [];
      if (!byFirst[k].some((x) => x.toLowerCase() === w.toLowerCase())) {
        byFirst[k].push(w);
      }
    }
    const pairEntry = Object.entries(byFirst).find(([, arr]) => arr.length >= 2);
    if (pairEntry) {
      const [sharedLetter, pair] = pairEntry;
      const odd =
        DISTRACTOR_POOL.find((d) => d[0].toLowerCase() !== sharedLetter) || 'clock';
      pushIfNew({
        id: `${source.id}-auto-odd`,
        format: 'odd_one',
        prompt: `Odd One Out: Which word does NOT start with the "${sharedLetter.toUpperCase()}" sound?`,
        options: deterministicShuffle([pair[0], pair[1], odd], 9),
        correctAnswer: odd,
        teacherExplanation: `"${pair[0]}" and "${pair[1]}" start with "${sharedLetter.toUpperCase()}"; "${odd}" starts with "${odd[0].toUpperCase()}".`,
        explanation: `"${pair[0]}" and "${pair[1]}" start with "${sharedLetter.toUpperCase()}"; "${odd}" starts with a different letter.`,
      });
    }
  }

  // 5. Real True / False conceptual check (properly prefixed!)
  if (list.length < minCount && keyWords.length > 0) {
    const w = keyWords[0];
    pushIfNew({
      id: `${source.id}-auto-tf-true`,
      format: 'true_false',
      prompt: `True or False: In "${source.title}", we practiced the word "${w}".`,
      options: ['True', 'False'],
      correctAnswer: 'True',
      teacherExplanation: `Yes! "${w}" is an important word from "${source.title}".`,
      explanation: `Yes! "${w}" is an important word from "${source.title}".`,
    });
  }

  if (list.length < minCount) {
    const fakeWord =
      DISTRACTOR_POOL.find(
        (d) => !keyWords.some((k) => k.toLowerCase() === d.toLowerCase())
      ) || 'spaceship';
    pushIfNew({
      id: `${source.id}-auto-tf-false`,
      format: 'true_false',
      prompt: `True or False: Today's lesson "${source.title}" is mainly about a "${fakeWord}".`,
      options: ['True', 'False'],
      correctAnswer: 'False',
      teacherExplanation: `No! Today's lesson is about "${source.title}".`,
      explanation: `No! Today's lesson is about "${source.title}".`,
    });
  }

  // 6. Clean Lesson Recall MCQ
  if (list.length < minCount) {
    const wrongTitles = ['Toy Train Ride', 'Rainy Day Boat', 'Counting Stars'].filter(
      (t) => t.toLowerCase() !== source.title.toLowerCase()
    );
    pushIfNew({
      id: `${source.id}-auto-title`,
      format: 'mcq',
      prompt: `Which topic did we learn in today's class?`,
      options: deterministicShuffle([source.title, ...wrongTitles.slice(0, 2)], 5),
      correctAnswer: source.title,
      teacherExplanation: `Today we learned "${source.title}".`,
      explanation: `Today we learned "${source.title}".`,
    });
  }

  return list;
}
