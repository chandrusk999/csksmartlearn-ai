import type { LbaChapterWorkbook } from '../../types/lbaWorkbook';
import { TWO_LITTLE_HANDS_LBA, GREETINGS_LBA } from './unit1LbaData';
import { PICTURE_TIME_LBA, CAP_SELLER_LBA } from './unit2Part1LbaData';
import { A_FARM_LBA } from './unit2Part2LbaData';
import { FUN_WITH_PICTURES_LBA, FOOD_WE_EAT_LBA } from './unit3LbaData';
import { FOUR_SEASONS_LBA, ANANDIS_RAINBOW_LBA } from './unit4LbaData';

export const CLASS1_ENGLISH_LBA_WORKBOOKS: LbaChapterWorkbook[] = [
  TWO_LITTLE_HANDS_LBA,
  GREETINGS_LBA,
  PICTURE_TIME_LBA,
  CAP_SELLER_LBA,
  A_FARM_LBA,
  FUN_WITH_PICTURES_LBA,
  FOOD_WE_EAT_LBA,
  FOUR_SEASONS_LBA,
  ANANDIS_RAINBOW_LBA,
];

export function getClass1LbaWorkbook(
  sourceDocumentId?: string | null,
  titleEn?: string | null
): LbaChapterWorkbook | null {
  const docId = (sourceDocumentId || '').toLowerCase();
  const title = (titleEn || '').toLowerCase().trim();

  if (docId === 'curated-c1-eng-two-little-hands' || /two\s+little\s+hands/.test(title)) {
    return TWO_LITTLE_HANDS_LBA;
  }
  if (docId === 'curated-c1-eng-greetings' || /^greetings$/.test(title) || /\bgreetings\b/.test(title)) {
    return GREETINGS_LBA;
  }
  if (docId === 'curated-c1-eng-picture-time' || /picture\s*(time|reading)/.test(title)) {
    return PICTURE_TIME_LBA;
  }
  if (
    docId === 'curated-c1-eng-cap-seller' ||
    docId === 'curated-c1-eng-cap-seller-and-the-monkeys' ||
    /cap[\s-]*seller/.test(title)
  ) {
    return CAP_SELLER_LBA;
  }
  if (docId === 'curated-c1-eng-a-farm' || /\ba\s+farm\b/.test(title)) {
    return A_FARM_LBA;
  }
  if (docId === 'curated-c1-eng-fun-with-pictures' || /fun\s+with\s+pictures/.test(title)) {
    return FUN_WITH_PICTURES_LBA;
  }
  if (docId === 'curated-c1-eng-the-food-we-eat' || /food\s+we\s+eat/.test(title)) {
    return FOOD_WE_EAT_LBA;
  }
  if (docId === 'curated-c1-eng-the-four-seasons' || /four\s+seasons/.test(title)) {
    return FOUR_SEASONS_LBA;
  }
  if (docId === 'curated-c1-eng-anandis-rainbow' || /anandi'?s?\s+rainbow/.test(title)) {
    return ANANDIS_RAINBOW_LBA;
  }
  return null;
}

export function countWorkbookSubQuestions(wb: LbaChapterWorkbook): number {
  const count = (sections: LbaChapterWorkbook['partA']) =>
    sections.reduce((acc, s) => acc + s.items.length, 0);
  return count(wb.partA) + count(wb.partB);
}
