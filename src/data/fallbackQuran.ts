import { SurahFullData } from "../types";

export interface AyahWithTranslation {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  translation?: string;
}

export interface SurahFullDataWithTranslation {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: "Meccan" | "Medinan";
  ayahs: AyahWithTranslation[];
}

export const fallbackSurahs: Record<number, SurahFullDataWithTranslation> = {
  1: {
    number: 1,
    name: "الفاتحة",
    englishName: "Al-Fatihah",
    englishNameTranslation: "The Opening",
    numberOfAyahs: 7,
    revelationType: "Meccan",
    ayahs: [
      { number: 1, text: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", numberInSurah: 1, juz: 1, translation: "In the name of Allah, the Entirely Merciful, the Especially Merciful." },
      { number: 2, text: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", numberInSurah: 2, juz: 1, translation: "[All] praise is [due] to Allah, Lord of the worlds -" },
      { number: 3, text: "الرَّحْمَٰنِ الرَّحِيمِ", numberInSurah: 3, juz: 1, translation: "The Entirely Merciful, the Especially Merciful," },
      { number: 4, text: "مَالِكِ يَوْمِ الدِّينِ", numberInSurah: 4, juz: 1, translation: "Sovereign of the Day of Recompense." },
      { number: 5, text: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", numberInSurah: 5, juz: 1, translation: "It is You we worship and You we ask for help." },
      { number: 6, text: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ", numberInSurah: 6, juz: 1, translation: "Guide us to the straight path -" },
      { number: 7, text: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ", numberInSurah: 7, juz: 1, translation: "The path of those upon whom You have bestowed favor, not of those who have earned [Your] anger or of those who are astray." }
    ]
  },
  108: {
    number: 108,
    name: "الكوثر",
    englishName: "Al-Kawthar",
    englishNameTranslation: "Abundance",
    numberOfAyahs: 3,
    revelationType: "Meccan",
    ayahs: [
      { number: 1, text: "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", numberInSurah: 1, juz: 30, translation: "Indeed, We have granted you, [O Muhammad], al-Kawthar." },
      { number: 2, text: "فَصَلِّ لِرَبِّكَ وَانْحَرْ", numberInSurah: 2, juz: 30, translation: "So pray to your Lord and sacrifice [to Him alone]." },
      { number: 3, text: "إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ", numberInSurah: 3, juz: 30, translation: "Indeed, your enemy is the one cut off." }
    ]
  },
  110: {
    number: 110,
    name: "النصر",
    englishName: "An-Nasr",
    englishNameTranslation: "Divine Support",
    numberOfAyahs: 3,
    revelationType: "Medinan",
    ayahs: [
      { number: 1, text: "إِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ", numberInSurah: 1, juz: 30, translation: "When the victory of Allah has come and the conquest," },
      { number: 2, text: "وَرَأَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ أَفْوَاجًا", numberInSurah: 2, juz: 30, translation: "And you see the people entering into the religion of Allah in multitudes," },
      { number: 3, text: "فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ ۚ إِنَّهُ كَانَ تَوَّابًا", numberInSurah: 3, juz: 30, translation: "Then exalt [Him] with praise of your Lord and ask forgiveness of Him. Indeed, He is ever Accepting of repentance." }
    ]
  },
  112: {
    number: 112,
    name: "الإخلاص",
    englishName: "Al-Ikhlas",
    englishNameTranslation: "Sincerity",
    numberOfAyahs: 4,
    revelationType: "Meccan",
    ayahs: [
      { number: 1, text: "قُلْ هُوَ اللَّهُ أَحَدٌ", numberInSurah: 1, juz: 30, translation: "Say, 'He is Allah, [who is] One.'" },
      { number: 2, text: "اللَّهُ الصَّمَدُ", numberInSurah: 2, juz: 30, translation: "Allah, the Eternal Refuge." },
      { number: 3, text: "لَمْ يَلِدْ وَلَمْ يُولَدْ", numberInSurah: 3, juz: 30, translation: "He neither begets nor is born," },
      { number: 4, text: "وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ", numberInSurah: 4, juz: 30, translation: "Nor is there to Him any equivalent." }
    ]
  },
  113: {
    number: 113,
    name: "الفلق",
    englishName: "Al-Falaq",
    englishNameTranslation: "The Daybreak",
    numberOfAyahs: 5,
    revelationType: "Meccan",
    ayahs: [
      { number: 1, text: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", numberInSurah: 1, juz: 30, translation: "Say, 'I seek refuge in the Lord of daybreak'" },
      { number: 2, text: "مِنْ شَرِّ مَا خَلَقَ", numberInSurah: 2, juz: 30, translation: "From the evil of that which He created," },
      { number: 3, text: "وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ", numberInSurah: 3, juz: 30, translation: "And from the evil of darkness when it settles," },
      { number: 4, text: "وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ", numberInSurah: 4, juz: 30, translation: "And from the evil of the blowers in knots," },
      { number: 5, text: "مِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ", numberInSurah: 5, juz: 30, translation: "And from the evil of an envier when he envies." }
    ]
  },
  114: {
    number: 114,
    name: "الناس",
    englishName: "An-Nas",
    englishNameTranslation: "Mankind",
    numberOfAyahs: 6,
    revelationType: "Meccan",
    ayahs: [
      { number: 1, text: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ", numberInSurah: 1, juz: 30, translation: "Say, 'I seek refuge in the Lord of mankind,'" },
      { number: 2, text: "مَلِكِ النَّاسِ", numberInSurah: 2, juz: 30, translation: "The Sovereign of mankind," },
      { number: 3, text: "إِلَٰهِ النَّاسِ", numberInSurah: 3, juz: 30, translation: "The God of mankind," },
      { number: 4, text: "مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", numberInSurah: 4, juz: 30, translation: "From the evil of the retreating whisperer -" },
      { number: 5, text: "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", numberInSurah: 5, juz: 30, translation: "Who whispers [evil] into the breasts of mankind -" },
      { number: 6, text: "مِنْ الْجِنَّةِ وَالنَّاسِ", numberInSurah: 6, juz: 30, translation: "From among the jinn and mankind." }
    ]
  }
};
