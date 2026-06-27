import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { X, Copy, Check, Type, BookOpen, Volume2, Globe, HelpCircle, ArrowRightLeft } from "lucide-react";

interface TafsirModalProps {
  isOpen: boolean;
  onClose: () => void;
  surahNumber: number;
  surahName: string;
  ayahNumberInSurah: number;
  ayahText: string;
  onPlayAudio?: () => void;
}

interface TafsirOption {
  id: string;
  name: string;
  author: string;
  primaryService: "quran-tafseer.com" | "quran.com" | "alquran.cloud";
  tafseerComId?: number; // the ID to query on api.quran-tafseer.com
  quranComId?: string;   // the ID to query on api.quran.com
  alquranCloudId?: string; // the ID to query on api.alquran.cloud
  desc: string;
}

const TAFSIR_OPTIONS: TafsirOption[] = [
  {
    id: "muyassar",
    name: "التفْسير الميَسَّر",
    author: "نخبة من العلماء",
    primaryService: "quran-tafseer.com",
    tafseerComId: 1,
    alquranCloudId: "ar.muyassar",
    quranComId: "165",
    desc: "تفسير مجمل، سهل العبارة، مباشر، يعرض معاني وتوجيهات الآيات باختصار دون إخلال."
  },
  {
    id: "saadi",
    name: "تفْسير السَّعْدي",
    author: "الشيخ عبد الرحمن السعدي",
    primaryService: "quran-tafseer.com",
    tafseerComId: 6,
    quranComId: "165",
    desc: "«تيسير الكريم الرحمن» تفسير تربوي، سهل الألفاظ، يركز على مقاصد الآيات والعبر الإيمانية."
  },
  {
    id: "ibnkathir",
    name: "تفْسير ابْن كَثِير",
    author: "الإمام الحافظ ابن كثير",
    primaryService: "quran-tafseer.com",
    tafseerComId: 2,
    quranComId: "169",
    desc: "«تفسير القرآن العظيم» أشهر تفاسير الأثر؛ يفسر القرآن بالقرآن، ثم بالحديث، ثم بأقوال الصحابة."
  },
  {
    id: "jalalayn",
    name: "تفْسير الجَلالَيْن",
    author: "المحلي والسيوطي",
    primaryService: "alquran.cloud",
    alquranCloudId: "ar.jalalayn",
    tafseerComId: 1,
    desc: "تفسير موجز جداً ودقيق، يبيّن معاني مفردات القرآن ومواقع إعرابها بعبارة رشيقة."
  },
  {
    id: "qurtubi",
    name: "تفْسير القُرْطُبِي",
    author: "الإمام أبو عبد الله القرطبي",
    primaryService: "quran-tafseer.com",
    tafseerComId: 3,
    quranComId: "170",
    desc: "«الجامع لأحكام القرآن» يركز على استنباط الأحكام الفقهية وتوضيح لغات وأشعار العرب."
  },
  {
    id: "tabari",
    name: "تفْسير الطَّبَرِي",
    author: "الإمام محمد بن جرير الطبري",
    primaryService: "quran-tafseer.com",
    tafseerComId: 4,
    quranComId: "168",
    desc: "«جامع البيان» شيخ المفسرين وإمامهم؛ يجمع الروايات المسندة، ويناقش القراءات والوجوه بدقة."
  },
  {
    id: "waseet",
    name: "تفسير الوسيط (طنطاوي)",
    author: "الشيخ محمد سيد طنطاوي",
    primaryService: "quran-tafseer.com",
    tafseerComId: 7,
    desc: "تفسير رائع يناسب مختلف الثقافات، يجمع بين دقة العبارة وسهولة اللفظ وبيان مقاصد الشريعة."
  },
  {
    id: "ashour",
    name: "تفسير ابن عاشور",
    author: "الشيخ محمد الطاهر بن عاشور",
    primaryService: "quran-tafseer.com",
    tafseerComId: 8,
    desc: "تفسير «التحرير والتنوير» من أعظم التفاسير البلاغية واللغوية؛ يعتني بالمقاصد وإعجاز القرآن."
  }
];

export const TafsirModal: React.FC<TafsirModalProps> = ({
  isOpen,
  onClose,
  surahNumber,
  surahName,
  ayahNumberInSurah,
  ayahText,
  onPlayAudio,
}) => {
  const [selectedTafsirId, setSelectedTafsirId] = useState<string>("muyassar");
  const [tafsirText, setTafsirText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [tafsirFontSize, setTafsirFontSize] = useState<number>(18);

  const selectedTafsir = TAFSIR_OPTIONS.find(t => t.id === selectedTafsirId) || TAFSIR_OPTIONS[0];

  useEffect(() => {
    if (!isOpen) return;

    const fetchTafsir = async () => {
      setIsLoading(true);
      setError(null);
      setTafsirText("");

      // Establish the URLs to try in sequence of preference
      const urlsToTry: Array<{ url: string; parser: (json: any) => string }> = [];

      // 1. If Tafseer.com ID is defined
      if (selectedTafsir.tafseerComId !== undefined) {
        urlsToTry.push({
          url: `https://api.quran-tafseer.com/tafseer/${selectedTafsir.tafseerComId}/${surahNumber}/${ayahNumberInSurah}`,
          parser: (json: any) => {
            if (json && json.text) {
              return json.text;
            }
            throw new Error("تنسيق قuran-tafseer.com غير متوقع.");
          }
        });
      }

      // 2. If Alquran.cloud ID is defined
      if (selectedTafsir.alquranCloudId) {
        urlsToTry.push({
          url: `https://api.alquran.cloud/v1/ayah/${surahNumber}:${ayahNumberInSurah}/${selectedTafsir.alquranCloudId}`,
          parser: (json: any) => {
            if (json && json.data && json.data.text) {
              return json.data.text;
            }
            throw new Error("تنسيق alquran.cloud غير متوقع.");
          }
        });
      }

      // 3. If Quran.com ID is defined
      if (selectedTafsir.quranComId) {
        urlsToTry.push({
          url: `https://api.quran.com/api/v4/tafsirs/${selectedTafsir.quranComId}/by_ayah/${surahNumber}:${ayahNumberInSurah}`,
          parser: (json: any) => {
            if (json && json.tafsir && json.tafsir.text) {
              return json.tafsir.text;
            } else if (json && json.tafsirs && Array.isArray(json.tafsirs) && json.tafsirs.length > 0) {
              return json.tafsirs[0].text || "";
            }
            throw new Error("تنسيق quran.com غير متوقع.");
          }
        });
      }

      // Adjust sequence based on primaryService preference
      if (selectedTafsir.primaryService === "alquran.cloud") {
        const cloudIdx = urlsToTry.findIndex(item => item.url.includes("alquran.cloud"));
        if (cloudIdx > 0) {
          const [cloudItem] = urlsToTry.splice(cloudIdx, 1);
          urlsToTry.unshift(cloudItem);
        }
      } else if (selectedTafsir.primaryService === "quran.com") {
        const quranIdx = urlsToTry.findIndex(item => item.url.includes("quran.com"));
        if (quranIdx > 0) {
          const [quranItem] = urlsToTry.splice(quranIdx, 1);
          urlsToTry.unshift(quranItem);
        }
      }

      let parsedText = "";

      for (const attempt of urlsToTry) {
        try {
          const response = await fetch(attempt.url);
          if (!response.ok) {
            throw new Error(`تعذر الاتصال بالخادم: ${response.status}`);
          }
          const json = await response.json();
          const result = attempt.parser(json);
          if (result && result.trim()) {
            parsedText = result.trim();
            break;
          }
        } catch (err: any) {
          console.warn(`Failed endpoint in tafsir load: ${attempt.url}`, err);
        }
      }

      if (parsedText) {
        let cleanText = parsedText;
        cleanText = cleanText.replace(/<p[^>]*>/g, "").replace(/<\/p>/g, "\n\n");
        cleanText = cleanText.replace(/<br\s*\/?>/g, "\n");
        cleanText = cleanText.replace(/<[^>]*>/g, "");
        setTafsirText(cleanText.trim());
      } else {
        setTafsirText(`نعتذر، لم نتمكن من جلب التفسير المطلق لـ "${selectedTafsir.name}" حالياً بسبب تعذر الاتصال بمزودي التفاسير الرقمية. 
        
يمكنك محاولة تحديد مصدر آخر للتفسير من القائمة المتاحة في الأعلى أو التأكد من اتصالك بالإنترنت.

موضع الآية: سورة ${surahName} • آية رقم ${ayahNumberInSurah}.`);
      }
      setIsLoading(false);
    };

    fetchTafsir();
  }, [isOpen, selectedTafsirId, surahNumber, ayahNumberInSurah]);

  if (!isOpen) return null;

  const handleCopy = () => {
    const textToCopy = `سورة ${surahName} (الآية ${ayahNumberInSurah}):\n"${ayahText}"\n\nتفسير المختار (${selectedTafsir.name}):\n${tafsirText}`;
    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 select-none">
      {/* Dark overlay backdrop with blur */}
      <div 
        className="absolute inset-0 bg-stone-950/80 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Main Luxury Tafsir Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: "spring", damping: 25, stiffness: 350 }}
        className="relative bg-[#fbf5e6] text-[#1c1612] w-full max-w-2xl h-[92vh] md:h-[85vh] rounded-3xl border-4 border-[#331f0e] shadow-2xl overflow-hidden flex flex-col z-10"
        id="tafsir-modal-container"
      >
        {/* Top gold/parchment header */}
        <div className="bg-[#f0e2c5] border-b-2 border-[#331f0e]/20 px-6 py-4 flex items-center justify-between" dir="rtl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#331f0e]/10 flex items-center justify-center border border-[#331f0e]/25">
              <BookOpen className="w-5 h-5 text-[#8b5a2b]" />
            </div>
            <div className="text-right">
              <h2 className="font-kufi text-base md:text-lg font-bold text-[#331f0e] leading-snug">تَفْسِيرُ القُرْآنِ الكَرِيمِ</h2>
              <p className="text-[11px] font-bold text-[#8b5a2b] font-mono">سورة {surahName} • الآية {ayahNumberInSurah}</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-stone-800/10 text-stone-700 transition-colors cursor-pointer"
            title="إغلاق التفسير"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 custom-scrollbar bg-transparent">
          
          {/* Active Ayah context representation */}
          <div className="bg-[#fcf9f0] border-2 border-dashed border-[#bf9a54]/40 rounded-2xl p-4 md:p-5 text-right relative shadow-inner" dir="rtl">
            <span className="absolute -top-3 right-6 px-3 py-0.5 bg-[#bf9a54] text-[#fbf5e6] text-[10px] font-bold rounded-full border border-[#331f0e]/20 shadow">الآية الكريمة</span>
            <p className="font-amiri text-lg md:text-xl lg:text-2xl text-[#000000] leading-loose text-center py-2 font-medium">
              {ayahText} 
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border-2 border-[#1c1612] bg-[#fbf5e6] text-xs font-mono font-bold mx-2 shadow-sm text-stone-900 pointer-events-none select-none">
                {ayahNumberInSurah}
              </span>
            </p>
            {onPlayAudio && (
              <div className="w-full flex justify-center mt-2">
                <button
                  onClick={onPlayAudio}
                  className="flex items-center gap-1.5 text-[11px] font-bold text-[#8b5a2b] hover:text-[#331f0e] bg-[#bf9a54]/10 hover:bg-[#bf9a54]/20 border border-[#bf9a54]/35 px-4 py-1.5 rounded-full shadow-sm transition-all cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>الاستماع لتلاوة الآية بصوت القارئ</span>
                </button>
              </div>
            )}
          </div>

          {/* Tafsir Source Selector Box */}
          <div className="space-y-2 text-right" dir="rtl">
            <label className="text-xs font-bold text-[#8b5a2b] flex items-center gap-1 justify-end font-sans">
              <span>اختر المصدر التفسيري المعتمد</span>
              <ArrowRightLeft className="w-3.5 h-3.5 rotate-90" />
            </label>
            
            {/* Elegant multi-columns selector for premium native feel */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {TAFSIR_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setSelectedTafsirId(option.id)}
                  className={`px-3 py-2.5 rounded-xl border text-right transition-all cursor-pointer flex flex-col justify-between ${
                    selectedTafsirId === option.id
                      ? "bg-[#331f0e] border-[#331f0e] text-[#fbf5e6] shadow-md"
                      : "bg-[#fcf9f0] border-stone-300 hover:border-[#bf9a54] hover:bg-stone-50/50 text-[#1c1612]"
                  }`}
                >
                  <span className="font-kufi text-[12px] font-bold leading-none">{option.name}</span>
                  <span className={`text-[10px] mt-1 truncate ${
                    selectedTafsirId === option.id ? "text-[#dfb260]/90" : "text-stone-500"
                  }`}>{option.author}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Explanation Banner containing the chosen Tafsir short intro description */}
          <div className="bg-[#f3ead4] p-3 rounded-xl border border-dashed border-[#8b5a2b]/20 text-[11px] text-stone-650 text-right" dir="rtl">
            <p className="font-sans leading-relaxed">
              <strong className="text-[#8b5a2b] font-bold font-kufi">عن هذا التفسير: </strong>
              {selectedTafsir.desc}
            </p>
          </div>

          {/* The Actual Tafsir Content Result Container */}
          <div className="relative bg-[#fcf9f0] border border-[#bf9a54]/25 rounded-2xl p-5 md:p-6 text-right shadow-inner min-h-[220px]" dir="rtl">
            
            {/* Micro toolbar for Tafsir pane text settings */}
            <div className="absolute top-3 left-4 flex items-center gap-1.5 bg-[#fbf5e6]/80 p-1 rounded-lg border border-stone-200 shadow-sm z-10" dir="ltr">
              <button 
                onClick={() => setTafsirFontSize(prev => Math.min(prev + 2, 30))}
                className="w-7 h-7 rounded flex items-center justify-center hover:bg-[#331f0e]/10 text-stone-700 font-sans font-bold cursor-pointer transition-all"
                title="تكبير حجم الخط"
              >
                +
              </button>
              <span className="text-[10px] text-stone-400 select-none"><Type className="w-3.5 h-3.5" /></span>
              <button 
                onClick={() => setTafsirFontSize(prev => Math.max(prev - 2, 12))}
                className="w-7 h-7 rounded flex items-center justify-center hover:bg-[#331f0e]/10 text-stone-700 font-sans font-bold cursor-pointer transition-all"
                title="تصغير حجم الخط"
              >
                -
              </button>
              <div className="w-[1px] h-4 bg-stone-300 mx-1"></div>
              <button
                onClick={handleCopy}
                className="w-7 h-7 rounded flex items-center justify-center hover:bg-[#331f0e]/10 text-stone-700 font-sans cursor-pointer transition-all"
                title="نسخ التفسير لتطبيقات التواصل"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-green-600 font-bold" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <span className="text-[10px] font-black text-[#bf9a54] uppercase tracking-wider block mb-4 border-b border-[#bf9a54]/10 pb-1.5">شرح الآية الكريمة</span>

            {isLoading ? (
              <div className="w-full h-40 flex flex-col items-center justify-center gap-3">
                <div className="w-10 h-10 border-4 border-[#bf9a54] border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs text-[#8e6e3e] font-sans font-bold">جاري تحميل التفسير الموثق من المركز الرقمي...</p>
              </div>
            ) : (
              <div 
                className="font-sans leading-relaxed text-[#000000] whitespace-pre-line overflow-y-auto"
                style={{ fontSize: `${tafsirFontSize}px` }}
              >
                {tafsirText || "لا يوجد تفسير متاح حالياً لهذه الآية."}
              </div>
            )}
          </div>

        </div>

        {/* Modal Bottom Footer Actions */}
        <div className="bg-[#f0e2c5] border-t-2 border-[#331f0e]/20 px-6 py-4 flex items-center justify-between" dir="rtl">
          <p className="text-[10px] text-stone-500 font-mono flex items-center gap-1 select-none">
            <Globe className="w-3.5 h-3.5 text-[#8b5a2b]" />
            <span>متصل مباشرة عبر منافذ التفسير الموثوقة</span>
          </p>

          <button
            onClick={onClose}
            className="bg-[#331f0e] hover:bg-[#523216] text-[#fbf5e6] px-6 py-2 rounded-xl text-xs font-kufi font-black tracking-wide cursor-pointer transition-all shadow-md"
          >
            إغلاق النافذة
          </button>
        </div>
      </motion.div>
    </div>
  );
};
