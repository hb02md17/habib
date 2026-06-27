/**
 * Interface representing all Surah names and generic structural data
 */
export interface SurahMetadata {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: "Meccan" | "Medinan";
  juzStart: number;
}

export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
}

export interface SurahFullData {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: "Meccan" | "Medinan";
  ayahs: Ayah[];
}

export type ScriptMode = "hijazi" | "uthmani" | "simple";
export type TextFontClass = "amiri" | "kufi" | "ruqaa" | "hijazi";

export interface Bookmark {
  id: string;
  surahNumber: number;
  surahName: string;
  pageIndex: number; // For verticalFlip mode
  ayahNumberInSurah: number;
  juz: number;
  note: string;
  createdAt: string;
}
