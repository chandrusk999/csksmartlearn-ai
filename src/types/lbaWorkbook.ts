export const LBA_PDF_URL = '/assets/aistudio/1stEnglishLBARevised_1749ef33.pdf';

export type LbaSubQuestionType =
  | 'mcq'
  | 'true_false'
  | 'fill_blank'
  | 'matching'
  | 'odd_one_out'
  | 'short_answer'
  | 'oral'
  | 'missing_letters'
  | 'jumbled_sentence'
  | 'sequencing'
  | 'colour_letters'
  | 'drawing'
  | 'syllable_count'
  | 'classify_table'
  | 'dialogue_fill'
  | 'copy_words'
  | 'poem_sing'
  | 'create_stanza'
  | 'label_picture';

export interface LbaMatchPair {
  left: string;
  right: string;
  emoji?: string;
}

export interface LbaClassifyWord {
  word: string;
  column: string;
}

export interface LbaDialogueLine {
  speaker: string;
  text: string; // use ___ where a blank is filled
  blankAnswer?: string;
  blankHint?: string;
}

export interface LbaVisualCrop {
  page: number; // 1-indexed PDF page in LBA_PDF_URL
  x: number; // 0..1 left fraction
  y: number; // 0..1 top fraction
  w: number; // 0..1 width fraction
  h: number; // 0..1 height fraction
  caption?: string;
  maxWidth?: number;
}

export interface LbaSubQuestion {
  id: string;
  qNo: string;
  type: LbaSubQuestionType;
  prompt: string;
  promptKn?: string;
  options?: string[];
  wordBank?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  hint: string;
  hintKn?: string;
  marks?: number;
  objectiveTag?: string;
  blanksTemplate?: string;
  matchPairs?: LbaMatchPair[];
  sequenceItems?: string[]; // correct order
  scrambleTokens?: string[]; // shuffled or initial word chips
  syllableTarget?: number;
  classifyColumns?: string[];
  classifyWords?: LbaClassifyWord[];
  colourTargetLetters?: string[];
  dialogueLines?: LbaDialogueLine[];
  guideTemplate?: 'hands' | 'face' | 'greeting_card' | 'rainbow' | 'apple' | 'free';
  pdfPage?: number;
  answerPdfPage?: number;
  visualEmoji?: string;
  visualCrop?: LbaVisualCrop;
}

export interface LbaMainSection {
  id: string;
  part: 'A' | 'B';
  roman: string;
  qLabel: string; // e.g. 'Q.No 1'
  shortTabLabel: string; // compact label for Part B tabs
  title: string;
  instructions: string;
  instructionsKn?: string;
  marksPerItem?: string;
  objectiveTag?: string;
  passage?: string;
  wordBox?: string[];
  pdfPage?: number;
  answerPdfPage?: number;
  visualCrop?: LbaVisualCrop;
  visualImageUrl?: string;
  visualCaption?: string;
  visualMaxWidth?: number;
  items: LbaSubQuestion[];
}

export interface LbaBlueprint {
  knowledge: number;
  comprehension: number;
  expression: number;
  appreciation: number;
  easy: number;
  average: number;
  difficult: number;
  total: number;
}

export interface LbaChapterWorkbook {
  lessonKey: string;
  unitNumber: number;
  unitTitle: string;
  chapterNumber: number;
  chapterTitle: string;
  blueprint: LbaBlueprint;
  questionPagesLabel: string;
  answerPagesLabel: string;
  questionStartPdfPage: number;
  answerStartPdfPage: number;
  answerEndPdfPage: number;
  partATitle: string;
  partBTitle: string;
  partA: LbaMainSection[];
  partB: LbaMainSection[];
}
