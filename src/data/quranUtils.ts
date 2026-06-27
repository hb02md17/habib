import { ScriptMode } from "../types";

/**
 * Strips all Arabic diacritics (Harakat, Tashkeel, Sukun, Maddah, etc.)
 */
export function stripTashkeel(text: string): string {
  if (!text) return "";
  // Range of Arabic diacritics in Unicode
  return text.replace(/[\u064B-\u065F\u0670\u065E\u0640]/g, "");
}

/**
 * Converts standard Arabic text to authentic dotless Hijazi Rasm
 * (الرسم الحجازي القديم الخالي من الإعجام والنقاط بالكامل)
 * Matches characters closely with early 1th Hijri manuscripts like Birmingham Quran.
 */
export function convertToDotlessHijazi(text: string): string {
  if (!text) return "";
  
  // First, strip all diacritics (Tashkeel)
  let cleanText = stripTashkeel(text);
  
  // Replace Quranic dynamic symbols and glyph variations
  cleanText = cleanText
    .replace(/[ۗۘۙۚۛۜۤۥۦ۪ۭۧۨ۫۬]/g, "") // Strip stop marks and small signs
    .replace(/[٠١٢٣٤٥٦٧٨٩]/g, "");    // Strip Arabic numerals
    
  const words = cleanText.split(/\s+/);
  const processedWords = words.map(word => {
    let newWord = "";
    for (let i = 0; i < word.length; i++) {
      let char = word[i];
      const isLast = (i === word.length - 1);
      
      switch (char) {
        // Baa (ب), Taa (ت), Thaa (ث) -> Dotless Baa (ٮ / \u066E)
        case 'ب':
        case 'ت':
        case 'ث':
          char = 'ٮ';
          break;
          
        // Nun (ن) -> Dotless Nun at end (ں / \u06BA), Dotless Baa in middle (ٮ)
        case 'ن':
          char = isLast ? 'ں' : 'ٮ';
          break;
          
        // Ya (ي) -> Dotless Yeh at end (ى / \u0649), Dotless Baa in middle (ٮ)
        case 'ي':
          char = isLast ? 'ى' : 'ٮ';
          break;
          
        // Jeem (ج), Khaa (خ) -> Haa (ح)
        case 'ج':
        case 'خ':
          char = 'ح';
          break;
          
        // Dhal (ذ) -> Dal (د)
        case 'ذ':
          char = 'د';
          break;
          
        // Zay (ز) -> Ra (ر)
        case 'ز':
          char = 'ر';
          break;
          
        // Sheen (ش) -> Seen (س)
        case 'ش':
          char = 'س';
          break;
          
        // Dad (ض) -> Sad (ص)
        case 'ض':
          char = 'ص';
          break;
          
        // Zah (ظ) -> Tah (ط)
        case 'ظ':
          char = 'ط';
          break;
          
        // Ghayn (غ) -> Ayn (ع)
        case 'غ':
          char = 'ع';
          break;
          
        // Feh (ف) -> Dotless Feh (ڡ / \u06A1)
        case 'ف':
          char = 'ڡ';
          break;
          
        // Qaf (ق) -> Dotless Qaf (ٯ / \u066F)
        case 'ق':
          char = 'ٯ';
          break;
          
        default:
          break;
      }
      newWord += char;
    }
    return newWord;
  });
  
  return processedWords.join(" ");
}

/**
 * Returns text processed according to selected ScriptMode
 */
export function formatQuranText(text: string, mode: ScriptMode): string {
  switch (mode) {
    case "hijazi":
      return convertToDotlessHijazi(text);
    case "simple":
      return stripTashkeel(text);
    case "uthmani":
    default:
      return text;
  }
}

/**
 * Historical Educational notes and information about the Hijazi Arabic Script 
 */
export interface HistoryNote {
  title: string;
  badge: string;
  content: string;
  source?: string;
}

export const hijaziHistoryNotes: HistoryNote[] = [
  {
    title: "نشأة الخط الحجازي وأهميته التاريخية",
    badge: "القرن الأول الهجري",
    content: "يعتبر الخط الحجازي (الخط المائل) من أقدم الخطوط العربية التي كُتبت بها المصاحف الأولى في عصر الصدر الأول للإسلام والخلافة الراشدة والعهد الأموي. نشأ في منطقة الحجاز (مكة المكرمة والمدينة المنورة)، ويتميز بمرونته وعدم جموده وصعوبة حصر قواعده في بداياته مقارنة بالخط الكوفي الهندسي اللاحق."
  },
  {
    title: "أبرز السمات البصرية والفنية للخط الحجازي",
    badge: "الخصائص الجمالية",
    content: "يتميز الخط الحجازي بسمات متفردة تجعله عملاً فنيًا طليعيًا: 1) ميل الحروف العمودية (كالألف واللام) بشكل ملموس نحو اليمين. 2) المط الأفقي البديع للروابط بين الحروف (ما يُعرف بالـمَشْق) لتغطية المساحات الفارغة وموازنة السطور. 3) غياب النقاط (الإعجام) والتشكيل بالكلية في شكله الأصلي، حيث كان القراء يعتمدون على قوة حافظتهم وسليقتهم اللغوية العربية الفائقة."
  },
  {
    title: "مخطوطة برمنغهام القرآنية الأثرية",
    badge: "فخر الآثار الإسلامية",
    content: "تعد أوراق مصحف برمنغهام المحفوظة في جامعة برمنغهام بإنجلترا أحد أقدم الشواهد المكتوبة للقرآن الكريم في العالم. أثبتت الفحوصات بالكربون المشع (C-14) بدقة تقارب 95.4% أن الرق يعود للفترة بين عامي 568 و645 ميلادي (أي كُتب في حياة النبي محمد ﷺ أو في عهد الخلفاء الراشدين الأربعة رضي الله عنهم). كُتبت هذه الأوراق بالخط الحجازي الأصيل متطابقة تماماً مع النص القرآني المتواتر اليوم.",
    source: "جامعة برمنغهام - قسم المخطوطات النادرة"
  },
  {
    title: "رحلة تطور المصحف الشريف: من دمج الحروف إلى التنقيط",
    badge: "تيسير القراءة",
    content: "مع اتساع رقعة الدولة الإسلامية ودخول الأعاجم في الإسلام، ظهرت الحاجة لحماية النص القرآني من اللحن (خطأ القراءة). فقام أبو الأسود الدؤلي بابتكار نقط الإعراب (التشكيل بنقاط حمراء)، ثم قام نصر بن عاصم ويحيى بن يَعْمُر في عهد الخليفة عبد الملك بن مروان بإضافة نقط الإعجام لتمكين القارئ من التفريق بين الباء والتاء والثاء، وهكذا استقر المصحف على الرسم العثماني المنقوط والمشكول الذي نقرؤه اليوم بكل يسر."
  }
];
