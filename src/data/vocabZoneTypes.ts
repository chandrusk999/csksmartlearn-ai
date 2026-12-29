export type VocabCategoryId =
  | 'all'
  | 'body_parts'
  | 'action_words'
  | 'sense_organs'
  | 'daily_life'
  | 'alphabet'
  | 'picture_vocab'
  | 'sight_words'
  | 'favourites'
  | 'practice';

export type VocabWordGroup =
  | 'body_parts'
  | 'sense_action'
  | 'washing_hands'
  | 'alphabet'
  | 'sight_words';

export interface BilingualVocabWord {
  id: string;
  word: string;
  group: VocabWordGroup;
  /** Additional category tags so words appear cleanly in Sense Organs, Action Words, etc. */
  isSenseOrgan?: boolean;
  isActionWord?: boolean;
  isDailyLife?: boolean;
  isSightWord?: boolean;
  isNewWord?: boolean;
  letter?: string;
  pictureEmoji: string;
  imageUrl?: string;
  pdfPageRef?: number;
  englishMeaning: string;
  kannadaMeaning: string;
  exampleSentence: string;
  kannadaSentence: string;
  /** Terms inside exampleSentence to highlight visually */
  highlightTerms?: string[];
  accentBg?: string;
}

export interface VocabChapterConfig {
  chapterId: string;
  classLabel: string;
  subjectLabel: string;
  textbookLabel: string;
  unitLabel: string;
  chapterTitle: string;
  chapterTitleKn: string;
  pdfUrl: string;
  words: BilingualVocabWord[];
}
