import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  Sparkles, 
  Compass, 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  Layers, 
  Volume2, 
  VolumeX, 
  History, 
  Settings, 
  Type, 
  HelpCircle, 
  AlertTriangle, 
  RotateCcw,
  Check,
  Search,
  BookOpenCheck,
  Bookmark as BookmarkIcon,
  Trash2
} from "lucide-react";
import { ScriptMode, TextFontClass, Bookmark } from "./types";
import { fallbackSurahs, SurahFullDataWithTranslation } from "./data/fallbackQuran";
import { formatQuranText } from "./data/quranUtils";
import { SurahListDrawer } from "./components/SurahListDrawer";
import { HistoryPanel } from "./components/HistoryPanel";
import { ManuscriptFrame } from "./components/ManuscriptFrame";
import { TajweedText } from "./components/TajweedText";
import { TafsirModal } from "./components/TafsirModal";

const pageVariants = {
  initial: (direction: number) => ({
    opacity: 0,
    y: direction > 0 ? 40 : -40,
  }),
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" }
  },
  exit: (direction: number) => ({
    opacity: 0,
    y: direction > 0 ? -40 : 40,
    transition: { duration: 0.25, ease: "easeIn" }
  })
};

export default function App() {
  // Quran structural States
  const [activeSurahNumber, setActiveSurahNumber] = useState<number>(1);
  const [activeSurah, setActiveSurah] = useState<SurahFullDataWithTranslation>(fallbackSurahs[1]);
  const [selectedAyahIndex, setSelectedAyahIndex] = useState<number | null>(0);
  
  // Custom Styles and Settings States
  const [scriptMode, setScriptMode] = useState<ScriptMode>("hijazi");
  const [fontSelection, setFontSelection] = useState<TextFontClass>("amiri");
  const [fontSize, setFontSize] = useState<number>(28);
  const [paperTheme, setPaperTheme] = useState<"parchment" | "camel" | "royal">("parchment");
  const [tajweedEnabled, setTajweedEnabled] = useState<boolean>(false);
  
  // Dynamic Loading States
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // App Layout Toggles
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isTafsirOpen, setIsTafsirOpen] = useState<boolean>(false);
  
  // Reading and Paging layout states for Vertical Paging flipping
  const AYAHS_PER_PAGE = 7;
  const [readingMode, setReadingMode] = useState<"verticalFlip" | "scroll">("verticalFlip");
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [pageDirection, setPageDirection] = useState<number>(1);
  const isScrollingRef = useRef<boolean>(false);
  const mainScrollRef = useRef<HTMLDivElement | null>(null);
  
  // Audio playback States
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isAutoplay, setIsAutoplay] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Bookmarking System for Reference Reading (فواصل القراءة المرجعية)
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => {
    try {
      const stored = localStorage.getItem("quran_bookmarks");
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });

  const [targetAyahToSelect, setTargetAyahToSelect] = useState<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem("quran_bookmarks", JSON.stringify(bookmarks));
    } catch (e) {
      console.error("Failed to save bookmarks", e);
    }
  }, [bookmarks]);

  const handleAddBookmark = (noteText: string = "") => {
    if (!activeSurah) return;
    const currentAyah = activeSurah.ayahs[selectedAyahIndex || 0];
    if (!currentAyah) return;

    const exists = bookmarks.some(
      (b) => b.surahNumber === activeSurah.number && b.ayahNumberInSurah === currentAyah.numberInSurah
    );
    if (exists) {
      // Toggle off
      setBookmarks(prev => prev.filter(
        (b) => !(b.surahNumber === activeSurah.number && b.ayahNumberInSurah === currentAyah.numberInSurah)
      ));
      return;
    }

    const newBookmark: Bookmark = {
      id: Date.now().toString(),
      surahNumber: activeSurah.number,
      surahName: activeSurah.name,
      pageIndex: currentPageIndex,
      ayahNumberInSurah: currentAyah.numberInSurah,
      juz: currentAyah.juz,
      note: noteText || `سورة ${activeSurah.name} • الآية ${currentAyah.numberInSurah}`,
      createdAt: new Date().toISOString()
    };

    setBookmarks(prev => [newBookmark, ...prev]);
  };

  const handleRemoveBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setBookmarks(prev => prev.filter(b => b.id !== id));
  };

  const handleSelectBookmark = (bookmark: Bookmark) => {
    if (activeSurahNumber === bookmark.surahNumber) {
      const targetIdx = bookmark.ayahNumberInSurah - 1;
      setSelectedAyahIndex(targetIdx);
      setCurrentPageIndex(Math.floor(targetIdx / AYAHS_PER_PAGE));
    } else {
      setTargetAyahToSelect(bookmark.ayahNumberInSurah - 1);
      setActiveSurahNumber(bookmark.surahNumber);
    }
  };

  // Helper to padd numbers for EveryAyah recitation CDN
  const padLeft = (num: number, size: number): string => {
    let s = num + "";
    while (s.length < size) s = "0" + s;
    return s;
  };

  // Generate direct static URL for the Mishary Alafasy audio
  const getAudioUrl = (surahNum: number, ayahInSurahNum: number): string => {
    return `https://everyayah.com/data/Alafasy_128kbps/${padLeft(surahNum, 3)}${padLeft(ayahInSurahNum, 3)}.mp3`;
  };

  // Load Quran surah (with robust local caching)
  const loadSurah = async (surahNum: number, targetAyahIdx: number = 0) => {
    setIsLoading(true);
    setError(null);
    setSelectedAyahIndex(targetAyahIdx);
    setCurrentPageIndex(Math.floor(targetAyahIdx / AYAHS_PER_PAGE));
    setPageDirection(1);
    // Stop any ongoing playbacks
    if (isPlaying) {
      handleStopAudio();
    }

    // Check if Surah requested is in our offline cache
    if (fallbackSurahs[surahNum]) {
      setActiveSurah(fallbackSurahs[surahNum]);
      setSelectedAyahIndex(targetAyahIdx);
      setCurrentPageIndex(Math.floor(targetAyahIdx / AYAHS_PER_PAGE));
      setIsLoading(false);
      return;
    }

    try {
      // Parallel fetch the Arabic Uthmani and the English interpretation text
      const [arabicRes, englishRes] = await Promise.all([
        fetch(`https://api.alquran.cloud/v1/surah/${surahNum}/quran-uthmani`),
        fetch(`https://api.alquran.cloud/v1/surah/${surahNum}/en.sahih`)
      ]);

      if (!arabicRes.ok || !englishRes.ok) {
        throw new Error(
          "فشل الاتصال بخوادم المصحف الشريف الرقمية. يرجى التحقق من اتصال شبكة الإنترنت الخاصة بك."
        );
      }

      const arabicJSON = await arabicRes.json();
      const englishJSON = await englishRes.json();

      if (arabicJSON.code === 200 && englishJSON.code === 200) {
        const mappedAyahs = arabicJSON.data.ayahs.map((ayah: any, index: number) => ({
          number: ayah.number,
          text: ayah.text,
          numberInSurah: ayah.numberInSurah,
          juz: ayah.juz,
          translation: englishJSON.data.ayahs[index]?.text || "Translation translation was not loaded."
        }));

        setActiveSurah({
          number: arabicJSON.data.number,
          name: arabicJSON.data.name.replace("سُورَةُ ", ""), // clean surah headers
          englishName: arabicJSON.data.englishName,
          englishNameTranslation: arabicJSON.data.englishNameTranslation,
          numberOfAyahs: arabicJSON.data.numberOfAyahs,
          revelationType: arabicJSON.data.revelationType,
          ayahs: mappedAyahs
        });
      } else {
        throw new Error("تنسيق بيانات المصحف المسترجعة غير صحيح.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "حدث خطأ غير متوقع أثناء تحميل السورة.");
      // Auto-fallback to Al-Fatihah safely
      setActiveSurah(fallbackSurahs[1]);
      setActiveSurahNumber(1);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const targetIdx = targetAyahToSelect !== null ? targetAyahToSelect : 0;
    loadSurah(activeSurahNumber, targetIdx);
    setTargetAyahToSelect(null);
  }, [activeSurahNumber]);

  // Audio system handling
  useEffect(() => {
    // Sync muted state
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Handles playing audio for active selected indexed verse
  const handlePlayAudio = () => {
    if (selectedAyahIndex === null || !activeSurah) return;
    
    const activeAyah = activeSurah.ayahs[selectedAyahIndex];
    if (!activeAyah) return;

    const audioUrl = getAudioUrl(activeSurah.number, activeAyah.numberInSurah);

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(audioUrl);
    audio.muted = isMuted;
    audioRef.current = audio;

    audio.onended = () => {
      if (isAutoplay && selectedAyahIndex < activeSurah.ayahs.length - 1) {
        // Go next automatically
        const nextIndex = selectedAyahIndex + 1;
        setSelectedAyahIndex(nextIndex);
      } else {
        setIsPlaying(false);
      }
    };

    audio.onerror = () => {
      console.error("Audio playback error");
      setIsPlaying(false);
    };

    setIsPlaying(true);
    audio.play().catch(err => {
      console.error("Audio playback failed", err);
      setIsPlaying(false);
    });
  };

  const handleStopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  };

  // Auto trigger audio play when indexing moves in play-mode
  useEffect(() => {
    if (isPlaying) {
      handlePlayAudio();
    }
  }, [selectedAyahIndex]);

  // Synchronize currentPageIndex when selectedAyahIndex moves, keeping the view updated with audio & manual list selections
  useEffect(() => {
    if (selectedAyahIndex !== null && activeSurah) {
      const parentPage = Math.floor(selectedAyahIndex / AYAHS_PER_PAGE);
      if (parentPage !== currentPageIndex) {
        setPageDirection(parentPage > currentPageIndex ? 1 : -1);
        setCurrentPageIndex(parentPage);
      }
    }
  }, [selectedAyahIndex]);

  const handleNextPage = () => {
    if (!activeSurah) return;
    const totalPages = Math.ceil(activeSurah.ayahs.length / AYAHS_PER_PAGE);
    if (currentPageIndex < totalPages - 1) {
      setPageDirection(1);
      setCurrentPageIndex(prev => prev + 1);
      const targetAyahIdx = (currentPageIndex + 1) * AYAHS_PER_PAGE;
      if (targetAyahIdx < activeSurah.ayahs.length) {
        setSelectedAyahIndex(targetAyahIdx);
      }
      // Scroll the central viewport back to top
      mainScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevPage = () => {
    if (!activeSurah) return;
    if (currentPageIndex > 0) {
      setPageDirection(-1);
      setCurrentPageIndex(prev => prev - 1);
      const targetAyahIdx = (currentPageIndex - 1) * AYAHS_PER_PAGE;
      setSelectedAyahIndex(targetAyahIdx);
      // Scroll the central viewport back to top
      mainScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Wheel Scroll handler for Vertical Page Turning
  const handlePageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (readingMode !== "verticalFlip" || isScrollingRef.current || !activeSurah) return;
    
    // Check vertical scroll threshold
    if (e.deltaY > 60) {
      const totalPages = Math.ceil(activeSurah.ayahs.length / AYAHS_PER_PAGE);
      if (currentPageIndex < totalPages - 1) {
        isScrollingRef.current = true;
        handleNextPage();
        setTimeout(() => {
          isScrollingRef.current = false;
        }, 500); // debounce time for transition
      }
    } else if (e.deltaY < -60) {
      if (currentPageIndex > 0) {
        isScrollingRef.current = true;
        handlePrevPage();
        setTimeout(() => {
          isScrollingRef.current = false;
        }, 500);
      }
    }
  };

  // Keyboard navigation for Vertical Turning
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (readingMode !== "verticalFlip" || !activeSurah) return;
      
      if (e.key === "ArrowDown") {
        e.preventDefault();
        handleNextPage();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        handlePrevPage();
      }
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [readingMode, currentPageIndex, activeSurah]);

  // Font class switcher mapped with CSS skew
  const getFontClass = (): string => {
    switch (fontSelection) {
      case "hijazi":
        return "font-hijazi";
      case "kufi":
        return scriptMode === "hijazi" ? "hijazi-slant-kufi" : "font-kufi";
      case "ruqaa":
        return scriptMode === "hijazi" ? "hijazi-slant-ruqaa" : "font-ruqaa";
      case "amiri":
      default:
        return scriptMode === "hijazi" ? "hijazi-slant" : "font-amiri";
    }
  };

  // Theme paper mapping
  const getPaperThemeClass = () => {
    switch (paperTheme) {
      case "camel":
        return "bg-[#ecd9b8] text-[#000000]";
      case "royal":
        return "bg-[#1f1b13] text-[#ebd2ab] border-[#bf9a54]/50 shadow-inner";
      case "parchment":
      default:
        return "bg-[#f6ebd4] text-[#000000]";
    }
  };

  const displayedAyahs = readingMode === "verticalFlip"
    ? activeSurah?.ayahs.slice(currentPageIndex * AYAHS_PER_PAGE, (currentPageIndex + 1) * AYAHS_PER_PAGE) || []
    : activeSurah?.ayahs || [];

  return (
    <div className="min-h-screen bg-[#110e0a] text-stone-100 font-sans flex flex-col overflow-x-hidden antialiased">
      {/* Invisible HTML5 Audio Tag */}
      <audio ref={audioRef} className="hidden" />

      {/* Top Beautiful Vintage Bar Header */}
      <header className="border-b border-[#bf9a54]/25 bg-[#17130f] px-4 py-3.5 md:px-8 flex items-center justify-between sticky top-0 z-50">
        {/* Title Logo Group */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#dfb260] to-[#9c7128] p-[1.5px] flex items-center justify-center shadow-lg">
            <div className="w-full h-full bg-[#1c140e] rounded-full flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#dfb260]" />
            </div>
          </div>
          <div className="text-left">
            <h1 className="text-sm md:text-base font-bold font-kufi tracking-wide text-stone-100 flex items-center gap-1.5">
              <span>مصحف المخطوطة الحجازية الأثرية</span>
              <span className="text-[10px] md:text-xxs px-2 py-0.5 rounded bg-[#bf9a54]/15 text-[#bf9a54] border border-[#bf9a54]/20 font-normal">تجريبي</span>
            </h1>
            <p className="text-[10px] md:text-xs text-stone-400 font-mono">The Ancient Hijazi Script Quranic Manuscript</p>
          </div>
        </div>

        {/* Global Toolbar Quick Controls */}
        <div className="flex items-center gap-1 md:gap-2.5">
          {/* Font Resizers */}
          <div className="flex items-center bg-[#241e17] border border-[#bf9a54]/20 rounded-xl px-1.5 py-1 text-xs text-stone-300">
            <button 
              onClick={() => setFontSize(prev => Math.max(20, prev - 2))} 
              className="p-1 px-2.5 hover:text-[#bf9a54] rounded hover:bg-[#342b21] transition-colors font-bold cursor-pointer"
              title="تصغير الخط"
            >
              أ-
            </button>
            <span className="px-2 font-mono text-[10px] text-stone-400 border-x border-[#bf9a54]/10">{fontSize}px</span>
            <button 
              onClick={() => setFontSize(prev => Math.min(48, prev + 2))} 
              className="p-1 px-2.5 hover:text-[#bf9a54] rounded hover:bg-[#342b21] transition-colors font-bold cursor-pointer"
              title="تكبير الخط"
            >
              أ+
            </button>
          </div>

          {/* Core Panel Toggles */}
          <button
            onClick={() => {
              setIsHistoryOpen(false);
              setIsSidebarOpen(!isSidebarOpen);
            }}
            className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center gap-1.5 text-xs font-sans ${
              isSidebarOpen 
                ? "bg-[#bf9a54]/15 border-[#bf9a54]/40 text-[#dfb260]" 
                : "bg-[#241e17] border-stone-800 text-stone-400 hover:text-stone-200"
            }`}
            title="فهرس السور"
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline font-bold">الفهرس</span>
          </button>

          <button
            onClick={() => {
              setIsSidebarOpen(false);
              setIsHistoryOpen(!isHistoryOpen);
            }}
            className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center gap-1.5 text-xs font-sans ${
              isHistoryOpen 
                ? "bg-[#bf9a54]/15 border-[#bf9a54]/40 text-[#dfb260]" 
                : "bg-[#241e17] border-stone-800 text-stone-400 hover:text-stone-200"
            }`}
            title="تاريخ الخط والعلوم"
          >
            <History className="w-4 h-4" />
            <span className="hidden sm:inline font-bold">علوم الخط</span>
          </button>
        </div>
      </header>

      {/* Main Stack Content Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left Drawer Container: 114 Surahs */}
        <div className={`hidden md:block transition-all duration-300 ${
          isSidebarOpen ? "w-80 border-r border-[#bf9a54]/15" : "w-0 overflow-hidden"
        }`}>
          <SurahListDrawer 
            activeSurahNumber={activeSurahNumber} 
            onSelectSurah={(num) => {
              setActiveSurahNumber(num);
              // On mobile, auto slide it shut upon clicking selection
              if (window.innerWidth < 768) {
                setIsSidebarOpen(false);
              }
            }} 
            bookmarks={bookmarks}
            onSelectBookmark={handleSelectBookmark}
            onRemoveBookmark={handleRemoveBookmark}
          />
        </div>

        {/* Dynamic Mobile Slide-ins */}
        {isSidebarOpen && (
          <div className="md:hidden absolute inset-y-0 left-0 z-40 w-full sm:w-80">
            <div className="fixed inset-0 bg-[#000]/60" onClick={() => setIsSidebarOpen(false)}></div>
            <div className="relative h-full w-full max-w-[320px] shadow-2xl">
              <SurahListDrawer 
                activeSurahNumber={activeSurahNumber} 
                onSelectSurah={(num) => {
                  setActiveSurahNumber(num);
                  setIsSidebarOpen(false);
                }} 
                bookmarks={bookmarks}
                onSelectBookmark={(b) => {
                  handleSelectBookmark(b);
                  setIsSidebarOpen(false);
                }}
                onRemoveBookmark={handleRemoveBookmark}
              />
            </div>
          </div>
        )}

        {isHistoryOpen && (
          <div className="md:hidden absolute inset-y-0 right-0 z-40 w-full sm:w-80">
            <div className="fixed inset-0 bg-[#000]/60" onClick={() => setIsHistoryOpen(false)}></div>
            <div className="relative h-full w-full max-w-[320px] ml-auto swap-x-right shadow-2xl">
              <HistoryPanel />
            </div>
          </div>
        )}

        {/* Central Display Column (The Manuscript Stage) */}
        <main 
          ref={mainScrollRef} 
          onWheel={handlePageWheel}
          className="flex-1 relative overflow-y-auto bg-[#14120f] quran-scroll px-4 md:px-8 py-6 md:py-10 flex flex-col items-center justify-start"
        >
          <div className="w-full max-w-4xl flex flex-col gap-6">
            
            {/* Control Panel: Choosing Scripts, Fonts and Text options */}
            <div className="bg-[#1c1712] border border-[#bf9a54]/20 rounded-2xl p-4.5 shadow-md flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              
              {/* Typeface Toggle Options (حجازي غير منقوط / عثماني مبسط / مشكول) */}
              <div className="flex flex-col gap-1.5 flex-1 min-w-[280px]">
                <span className="text-[11px] font-bold text-[#bf9a54] text-right font-sans tracking-wide">الرسم والضبط الإعجامي والمشاق</span>
                <div className="grid grid-cols-3 gap-1 bg-[#28211a] p-1.5 rounded-xl border border-[#bf9a54]/10 text-xs">
                  <button
                    onClick={() => setScriptMode("hijazi")}
                    className={`py-2 rounded-lg cursor-pointer transition-all font-bold text-center ${
                      scriptMode === "hijazi"
                        ? "bg-[#bf9a54] text-[#1c140c] shadow-sm"
                        : "text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    رسم حجازي أثري
                    <span className="block text-[8px] opacity-75 font-normal">خالٍ من النقاط والتشكيل</span>
                  </button>
                  <button
                    onClick={() => setScriptMode("simple")}
                    className={`py-2 rounded-lg cursor-pointer transition-all font-bold text-center ${
                      scriptMode === "simple"
                        ? "bg-[#bf9a54] text-[#1c140c] shadow-sm"
                        : "text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    عثماني مبسط
                    <span className="block text-[8px] opacity-75 font-normal">بالنقاط بدون تشكيل</span>
                  </button>
                  <button
                    onClick={() => setScriptMode("uthmani")}
                    className={`py-2 rounded-lg cursor-pointer transition-all font-bold text-center ${
                      scriptMode === "uthmani"
                        ? "bg-[#bf9a54] text-[#1c140c] shadow-sm"
                        : "text-stone-400 hover:text-stone-200"
                    }`}
                  >
                    المصحف بالتشكيل
                    <span className="block text-[8px] opacity-75 font-normal">بالتشكيل والنقاط الكاملة</span>
                  </button>
                </div>
              </div>

              {/* Other settings group */}
              <div className="flex flex-wrap items-center gap-4">
                {/* Font Family selector */}
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[11px] text-[#bf9a54]/85 font-sans font-bold">قلم الكتابة</span>
                  <div className="flex bg-[#28211a] border border-[#bf9a54]/10 rounded-xl p-1 text-xs">
                    <button
                      onClick={() => setFontSelection("amiri")}
                      className={`px-3 py-1.5 rounded-lg cursor-pointer font-bold ${
                        fontSelection === "amiri" ? "bg-[#bf9a54]/20 text-[#dfb260] border border-[#bf9a54]/30" : "text-stone-400 hover:text-stone-100"
                      }`}
                    >
                      أَمِيرِي
                    </button>
                    <button
                      onClick={() => setFontSelection("kufi")}
                      className={`px-3 py-1.5 rounded-lg cursor-pointer font-bold ${
                        fontSelection === "kufi" ? "bg-[#bf9a54]/20 text-[#dfb260] border border-[#bf9a54]/30" : "text-stone-400 hover:text-stone-100"
                      }`}
                    >
                      كُوفِي
                    </button>
                    <button
                      onClick={() => setFontSelection("ruqaa")}
                      className={`px-3 py-1.5 rounded-lg cursor-pointer font-bold ${
                        fontSelection === "ruqaa" ? "bg-[#bf9a54]/20 text-[#dfb260] border border-[#bf9a54]/30" : "text-stone-400 hover:text-stone-100"
                      }`}
                    >
                      رُقْعَة
                    </button>
                    <button
                      onClick={() => setFontSelection("hijazi")}
                      className={`px-3 py-1.5 rounded-lg cursor-pointer font-bold ${
                        fontSelection === "hijazi" ? "bg-[#bf9a54]/20 text-[#dfb260] border border-[#bf9a54]/30" : "text-stone-400 hover:text-stone-100"
                      }`}
                      title="الخط الحجازي المائل الأثري من العصر النبوي الشريف"
                    >
                      حِجَازِي 🕋
                    </button>
                  </div>
                </div>

                {/* Reading Mode selector for Vertical Page Turning */}
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[11px] text-[#bf9a54]/85 font-sans font-bold">بوابة تصفح السور</span>
                  <div className="flex bg-[#28211a] border border-[#bf9a54]/10 rounded-xl p-1 text-xs">
                    <button
                      onClick={() => {
                        setReadingMode("verticalFlip");
                        setCurrentPageIndex(Math.floor((selectedAyahIndex || 0) / AYAHS_PER_PAGE));
                      }}
                      className={`px-3 py-1.5 rounded-lg cursor-pointer font-bold flex items-center gap-1.5 transition-colors ${
                        readingMode === "verticalFlip" ? "bg-[#bf9a54]/20 text-[#dfb260] border border-[#bf9a54]/30" : "text-stone-400 hover:text-stone-100"
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>صفحات عمودية ↕</span>
                    </button>
                    <button
                      onClick={() => setReadingMode("scroll")}
                      className={`px-3 py-1.5 rounded-lg cursor-pointer font-bold flex items-center gap-1.5 transition-colors ${
                        readingMode === "scroll" ? "bg-[#bf9a54]/20 text-[#dfb260] border border-[#bf9a54]/30" : "text-stone-400 hover:text-stone-100"
                      }`}
                    >
                      <BookOpenCheck className="w-3.5 h-3.5" />
                      <span>سرد مستمر 📜</span>
                    </button>
                  </div>
                </div>

                {/* Tajweed Mode selector */}
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[11px] text-[#bf9a54]/85 font-sans font-bold">ملونات أحكام التجويد 🎨</span>
                  <div className="flex bg-[#28211a] border border-[#bf9a54]/10 rounded-xl p-1 text-xs">
                    <button
                      onClick={() => {
                        setTajweedEnabled(true);
                        setScriptMode("uthmani");
                      }}
                      className={`px-3 py-1.5 rounded-lg cursor-pointer font-bold flex items-center gap-1 transition-colors ${
                        tajweedEnabled ? "bg-[#bf9a54]/20 text-[#dfb260] border border-[#bf9a54]/30" : "text-stone-400 hover:text-stone-100"
                      }`}
                      title="قراءة التجويد: تفعيل تلوين الحروف والمدود والغنن"
                    >
                      <span>تجويد ملوّن ✨</span>
                    </button>
                    <button
                      onClick={() => setTajweedEnabled(false)}
                      className={`px-3 py-1.5 rounded-lg cursor-pointer font-bold flex items-center gap-1 transition-colors ${
                        !tajweedEnabled ? "bg-[#bf9a54]/20 text-[#dfb260] border border-[#bf9a54]/30" : "text-stone-400 hover:text-stone-100"
                      }`}
                      title="إيقاف تلوين أحكام التجويد"
                    >
                      <span>إيقاف ⚪</span>
                    </button>
                  </div>
                </div>

                {/* Sepia tone papers */}
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[11px] text-[#bf9a54]/85 font-sans font-bold">خامة الرق الأثرية</span>
                  <div className="flex gap-2.5 bg-[#28211a] border border-[#bf9a54]/10 rounded-xl p-1">
                    <button
                      onClick={() => setPaperTheme("parchment")}
                      className={`w-7 h-7 rounded-lg cursor-pointer bg-[#f6ebd4] border-2 transition-all ${
                        paperTheme === "parchment" ? "border-[#bf9a54] ring-2 ring-[#bf9a54]/30" : "border-stone-800"
                      }`}
                      title="رق الغزال الشاحب"
                    />
                    <button
                      onClick={() => setPaperTheme("camel")}
                      className={`w-7 h-7 rounded-lg cursor-pointer bg-[#ecd9b8] border-2 transition-all ${
                        paperTheme === "camel" ? "border-[#bf9a54] ring-2 ring-[#bf9a54]/30" : "border-stone-800"
                      }`}
                      title="جلد الجمل العتيق"
                    />
                    <button
                      onClick={() => setPaperTheme("royal")}
                      className={`w-7 h-7 rounded-lg cursor-pointer bg-[#1f1b13] border-2 transition-all ${
                        paperTheme === "royal" ? "border-[#bf9a54] ring-2 ring-[#bf9a54]/40" : "border-stone-800"
                      }`}
                      title="مصحف أموي ملكي داكن"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* General Search for Verses inside Active Surah */}
            <div className="md:hidden flex items-center gap-2">
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#241e17] border border-[#bf9a54]/25 text-xs text-stone-200 hover:text-white flex items-center justify-center gap-2 cursor-pointer font-sans"
              >
                <Compass className="w-4 h-4 text-[#bf9a54]" />
                <span>المصحف الشريف: تصفح ١١٤ سورة</span>
              </button>
            </div>

            {/* Error Display Bar */}
            {error && (
              <div className="bg-[#cc3a3a]/15 border border-[#cc3a3a]/40 text-[#fca3a3] rounded-2xl p-4 flex items-start gap-3.5 text-xs" dir="rtl">
                <AlertTriangle className="w-5 h-5 text-[#cc3a3a] shrink-0 mt-0.5" />
                <div className="flex-1 text-right">
                  <p className="font-bold">عذراً، تعذر الوصول إلى السورة المطلوبة</p>
                  <p className="mt-1 text-[#fca3a3]/80">{error}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <button 
                      onClick={() => {
                        setError(null);
                        loadSurah(activeSurahNumber);
                      }}
                      className="px-3.5 py-1.5 bg-[#cc3a3a]/25 hover:bg-[#cc3a3a]/40 border border-[#cc3a3a]/30 rounded-lg text-[11px] font-bold transition-all cursor-pointer"
                    >
                      إعادة المحاولة
                    </button>
                    <button 
                      onClick={() => {
                        setError(null);
                        setActiveSurahNumber(1);
                      }}
                      className="px-3.5 py-1.5 text-[#fca3a3] hover:underline text-[11px] font-bold"
                    >
                      تصفح سورة الفاتحة محلّيًا
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Loading Ring State */}
            {isLoading ? (
              <div className="parchment-paper rounded-2xl parchment-border min-h-[500px] flex flex-col items-center justify-center p-12 text-stone-800">
                <div className="w-12 h-12 border-4 border-[#bf9a54]/30 border-t-[#8e6e3e] rounded-full animate-spin mb-4"></div>
                <h4 className="font-kufi text-lg font-bold text-[#8e6e3e]">جاري خطَّ رِق المخطوطة الأثرية...</h4>
                <p className="text-xs text-stone-500 mt-1.5 font-mono">Drawing Arabic Glyph representations</p>
              </div>
            ) : (
              /* Holy Mushaf Interactive Page Content */
              <ManuscriptFrame 
                surahName={activeSurah?.name}
                surahNumber={activeSurah?.number}
                revelationType={activeSurah?.revelationType}
                ayahCount={activeSurah?.numberOfAyahs}
                currentPageIndex={currentPageIndex}
                juzNumber={activeSurah?.ayahs[currentPageIndex * AYAHS_PER_PAGE]?.juz || 1}
                readingMode={readingMode}
              >
                {/* Visual Bismillah Seal at the top (unless it is Surah At-Tawbah 9, or Surah 1 Al-Fatihah which has Bismillah as Ayah 1) */}
                {activeSurah && activeSurah.number !== 9 && activeSurah.number !== 1 && (
                  <div className="flex flex-col items-center justify-center my-6 text-center text-stone-800 w-full max-w-[420px] mx-auto select-none">
                    <div className="relative py-3.5 px-8 bg-[#f9f2e3] border-2 border-stone-800 rounded-xl w-full flex items-center justify-center shadow-sm">
                      <span className="absolute left-3 text-stone-500 text-xs">❖</span>
                      <span 
                        className={getFontClass()}
                        style={{ fontSize: `${fontSize - 6}px` }}
                      >
                        {formatQuranText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", scriptMode)}
                      </span>
                      <span className="absolute right-3 text-stone-500 text-xs">❖</span>
                    </div>
                  </div>
                )}

                {/* If Al-Fatihah, render custom Bismillah banner matching Image 1 */}
                {activeSurah && activeSurah.number === 1 && (
                  <div className="flex flex-col items-center justify-center mb-6 mt-1 text-center text-stone-800 w-full max-w-[420px] mx-auto select-none">
                    <div className="relative py-3.5 px-8 bg-[#fdfaf2] border-2 border-stone-800 rounded-xl w-full flex items-center justify-center shadow-sm">
                      <span className="absolute left-3.5 text-stone-500 text-xs">❖</span>
                      <span 
                        className={getFontClass()}
                        style={{ fontSize: `${fontSize - 4}px`, color: "#1c1612" }}
                      >
                        {formatQuranText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", scriptMode)}
                      </span>
                      <span className="absolute right-3.5 text-stone-500 text-xs">❖</span>
                    </div>
                  </div>
                )}

                {/* Main scrollable text block wrapping with animated page flipping (Ruled Layout) */}
                <div 
                  className={`w-full text-right ${getPaperThemeClass()} rounded-2xl overflow-hidden transition-colors duration-400 select-text`}
                  dir="rtl"
                >
                  <AnimatePresence custom={pageDirection} mode="wait">
                    <motion.div
                      key={readingMode === "verticalFlip" ? `${activeSurah?.number}-page-${currentPageIndex}` : `${activeSurah?.number}-scroll`}
                      custom={pageDirection}
                      variants={pageVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="w-full flex flex-col divide-y divide-[#1c1612]/15 border-t border-b border-[#1c1612]/15 bg-transparent"
                    >
                      {displayedAyahs.map((ayah, idx) => {
                        const absoluteIdx = readingMode === "verticalFlip" ? (currentPageIndex * AYAHS_PER_PAGE + idx) : idx;
                        const isSelected = selectedAyahIndex === absoluteIdx;
                        
                        // Process text for the specific verse rendering
                        // Exception handling: Al-Fatihah (1) Ayah 1 is already Bismillah, clean presentation:
                        let verseText = ayah.text;
                        if (activeSurah && activeSurah.number !== 1 && ayah.numberInSurah === 1) {
                          // Strip Al-Basmalah prefix if it is appended to first ayah by Alquran API text
                          const bismillahPrefix = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ";
                          const cleanBismillahPrefix = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ";
                          if (verseText.startsWith(bismillahPrefix)) {
                            verseText = verseText.substring(bismillahPrefix.length);
                          } else if (verseText.startsWith(cleanBismillahPrefix)) {
                            verseText = verseText.substring(cleanBismillahPrefix.length);
                          }
                        }

                        const renderedText = formatQuranText(verseText, scriptMode);

                        return (
                          <div 
                            key={ayah.number}
                            onClick={() => {
                              setSelectedAyahIndex(absoluteIdx);
                              setIsTafsirOpen(true);
                            }}
                            className={`w-full flex items-center justify-between py-4.5 px-3 md:px-6 transition-all duration-300 cursor-pointer select-text gap-4 relative group ${
                              isSelected 
                                ? "bg-[#bf9a54]/15 border-r-4 border-r-[#8e6e3e]" 
                                : "hover:bg-[#bf9a54]/5"
                            }`}
                            title="انقر لقراءة تفسير هذه الآية واكتشاف أسرارها"
                          >
                            {/* The Arabic Quranic Text (fully responsive flex item) */}
                            <div className={`flex-1 text-right ${paperTheme === "royal" ? "text-[#ebd2ab]" : "text-black"}`}>
                              <TajweedText 
                                text={renderedText}
                                fontClass={`${getFontClass()} block`}
                                fontSize={fontSize}
                                enabled={tajweedEnabled}
                                isDark={paperTheme === "royal"}
                              />
                            </div>

                            {/* Traditional Verse End Circle Identifier (drawn beautifully as in pictures) */}
                            <div className="flex items-center justify-center shrink-0" dir="ltr">
                              <span className="islamic-divider font-mono select-none" title={`آية ${ayah.numberInSurah}`}>
                                {ayah.numberInSurah}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Page turning indicators for vertical flipping */}
                {readingMode === "verticalFlip" && activeSurah && (
                  <div className="flex items-center justify-between mt-4 px-2" dir="rtl">
                    <button
                      onClick={handlePrevPage}
                      disabled={currentPageIndex === 0}
                      className="px-4 py-2 bg-[#bf9a54]/10 hover:bg-[#bf9a54]/25 disabled:opacity-40 disabled:pointer-events-none border border-[#bf9a54]/20 rounded-xl text-xs font-bold text-[#dfb260] cursor-pointer transition-colors flex items-center gap-1"
                    >
                      <ChevronRight className="w-4 h-4" />
                      <span>الصفحة السابقة</span>
                    </button>
                    
                    <span className="text-xs font-bold text-stone-400 font-sans">
                      الصفحة <span className="text-[#dfb260]">{currentPageIndex + 1}</span> من <span className="text-[#dfb260]">{Math.ceil(activeSurah.ayahs.length / AYAHS_PER_PAGE)}</span>
                    </span>

                    <button
                      onClick={handleNextPage}
                      disabled={currentPageIndex === Math.ceil(activeSurah.ayahs.length / AYAHS_PER_PAGE) - 1}
                      className="px-4 py-2 bg-[#bf9a54]/10 hover:bg-[#bf9a54]/25 disabled:opacity-40 disabled:pointer-events-none border border-[#bf9a54]/20 rounded-xl text-xs font-bold text-[#dfb260] cursor-pointer transition-colors flex items-center gap-1"
                    >
                      <span>الصفحة التالية</span>
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Subtitle / Active Focused Ayah Interactive Translator Card */}
                {selectedAyahIndex !== null && activeSurah && activeSurah.ayahs[selectedAyahIndex] && (
                  <div className="mt-10 bg-[#bf9a54]/8 rounded-2xl border border-[#bf9a54]/30 p-5 md:p-6 text-stone-800 dark:text-stone-200 transition-all shadow-inner relative overflow-hidden">
                    <div className="absolute top-0 left-0 bg-[#bf9a54]/10 px-4 py-1.5 rounded-br-xl text-xxs text-[#8e6e3e] font-mono select-none border-r border-b border-[#bf9a54]/20 font-bold">
                      الجزء {activeSurah.ayahs[selectedAyahIndex].juz} • سورة {activeSurah.name}:{activeSurah.ayahs[selectedAyahIndex].numberInSurah}
                    </div>

                    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-5 mt-4" dir="rtl">
                      {/* Controls and Audio triggers */}
                      <div className="flex flex-col gap-2.5 min-w-[200px]" dir="rtl">
                        <span className="text-right text-xxs tracking-wider text-[#8e6e3e] font-bold font-sans">تسميع التلاوة ومقارنة الحروف</span>
                        <div className="flex items-center gap-2">
                          {/* Play recitation trigger */}
                          {isPlaying ? (
                            <button
                              onClick={handleStopAudio}
                              className="px-4.5 py-2.5 rounded-xl bg-[#cc3a3a] hover:bg-[#b02c2c] text-white flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-colors shadow-sm"
                            >
                              <Pause className="w-4 h-4 fill-current" />
                              <span>إيقاف التلاوة</span>
                            </button>
                          ) : (
                            <button
                              onClick={handlePlayAudio}
                              className="px-4.5 py-2.5 rounded-xl bg-[#8e6e3e] hover:bg-[#73572b] text-white flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-colors shadow-sm"
                            >
                              <Play className="w-4 h-4 fill-current text-white" />
                              <span>استماع للآية</span>
                            </button>
                          )}

                          {/* Autoplay checklist */}
                          <label className="flex items-center gap-2 cursor-pointer bg-[#bf9a54]/10 hover:bg-[#bf9a54]/20 border border-[#bf9a54]/20 px-3.5 py-2.5 rounded-xl transition-all">
                            <input
                              type="checkbox"
                              checked={isAutoplay}
                              onChange={(e) => setIsAutoplay(e.target.checked)}
                              className="w-4 h-4 rounded text-[#8e6e3e] border-[#bf9a54]/40 focus:ring-[#8e6e3e]"
                            />
                            <span className="text-xxs font-bold text-stone-700 dark:text-stone-300">التلاوة المستمرة</span>
                          </label>

                          {/* Mute button */}
                          <button
                            onClick={() => setIsMuted(!isMuted)}
                            className="p-3 rounded-xl bg-[#bf9a54]/10 border border-[#bf9a54]/20 hover:bg-[#bf9a54]/20 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                            title={isMuted ? "إلغاء الكتم" : "كتم الصوت"}
                          >
                            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                          </button>

                          {/* Bookmark button */}
                          {activeSurah && (
                            <button
                              onClick={() => handleAddBookmark()}
                              className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                                bookmarks.some(b => b.surahNumber === activeSurah.number && b.ayahNumberInSurah === activeSurah.ayahs[selectedAyahIndex || 0]?.numberInSurah)
                                  ? "bg-[#bf9a54] text-[#1c140c] border-[#bf9a54]"
                                  : "bg-[#bf9a54]/10 border-[#bf9a54]/20 hover:bg-[#bf9a54]/20 text-stone-700 dark:text-stone-300"
                              }`}
                              title={
                                bookmarks.some(b => b.surahNumber === activeSurah.number && b.ayahNumberInSurah === activeSurah.ayahs[selectedAyahIndex || 0]?.numberInSurah)
                                  ? "إزالة الفاصلة المرجعية"
                                  : "وضع فاصلة مرجعية لهذه الصفحة"
                              }
                            >
                              <BookmarkIcon className={`w-4 h-4 ${
                                bookmarks.some(b => b.surahNumber === activeSurah.number && b.ayahNumberInSurah === activeSurah.ayahs[selectedAyahIndex || 0]?.numberInSurah)
                                  ? "fill-current"
                                  : ""
                              }`} />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Translations content & text */}
                      <div className="flex-1 text-right border-r-2 border-[#bf9a54]/30 pr-5">
                        <span className="text-[10px] text-[#8e6e3e] font-sans font-bold block mb-1">الترجمة الإنجليزية المعتمدة (English Translation)</span>
                        <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed font-sans" dir="ltr">
                          {activeSurah.ayahs[selectedAyahIndex].translation || "Historical translations was not loaded for this surah."}
                        </p>
                      </div>
                    </div>

                    {/* Step selectors to jump between verses manually */}
                    <div className="mt-5 pt-4 border-t border-[#bf9a54]/15 flex items-center justify-between text-xs text-[#8e6e3e] select-none">
                      <button 
                        onClick={() => setSelectedAyahIndex(prev => prev !== null && prev < activeSurah.ayahs.length - 1 ? prev + 1 : prev)}
                        disabled={selectedAyahIndex === activeSurah.ayahs.length - 1}
                        className="flex items-center gap-1 hover:text-[#73572b] disabled:opacity-45 disabled:pointer-events-none cursor-pointer p-1 font-bold font-sans"
                      >
                        <ChevronRight className="w-4 h-4" />
                        <span>الآية التالية</span>
                      </button>

                      <button 
                        onClick={() => setSelectedAyahIndex(prev => prev !== null && prev > 0 ? prev - 1 : prev)}
                        disabled={selectedAyahIndex === 0}
                        className="flex items-center gap-1 hover:text-[#73572b] disabled:opacity-45 disabled:pointer-events-none cursor-pointer p-1 font-bold font-sans"
                      >
                        <span>الآية السابقة</span>
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </ManuscriptFrame>
            )}

            {/* Hijazi Tajweed color guides (Legends of colors used in recitation) */}
            {tajweedEnabled && (
              <div className="bg-[#1c1712]/50 border border-[#bf9a54]/20 rounded-2xl p-4 md:p-5 text-right w-full select-none" dir="rtl">
                <span className="text-xs font-bold text-[#bf9a54] block mb-3 font-sans">دليل ألوان أحكام التجويد (الرموز الملونة للمصحف):</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="flex items-center gap-2.5 bg-[#28211a]/50 p-2.5 rounded-xl border border-[#bf9a54]/10">
                    <span className="w-4 h-4 rounded-full bg-[#df3b3b] shadow-[0_0_8px_rgba(223,59,59,0.5)] shrink-0"></span>
                    <div>
                      <p className="font-bold text-stone-200">المدود الطويلة</p>
                      <p className="text-[10px] text-stone-400 mt-0.5">مدود بمقدار ٤ - ٦ حركات</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 bg-[#28211a]/50 p-2.5 rounded-xl border border-[#bf9a54]/10">
                    <span className="w-4 h-4 rounded-full bg-[#df8e2b] shadow-[0_0_8px_rgba(223,142,43,0.5)] shrink-0"></span>
                    <div>
                      <p className="font-bold text-stone-200">المدود الخفيفة</p>
                      <p className="text-[10px] text-stone-400 mt-0.5">مد طبيعي أو صغير حركتان</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 bg-[#28211a]/50 p-2.5 rounded-xl border border-[#bf9a54]/10">
                    <span className="w-4 h-4 rounded-full bg-[#2ea069] shadow-[0_0_8px_rgba(46,160,105,0.5)] shrink-0"></span>
                    <div>
                      <p className="font-bold text-stone-200">الغنة والإخفاء</p>
                      <p className="text-[10px] text-stone-400 mt-0.5">غنة النون والميم المشددتين والتنوين</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 bg-[#28211a]/50 p-2.5 rounded-xl border border-[#bf9a54]/10">
                    <span className="w-4 h-4 rounded-full bg-[#1d4ed8] shadow-[0_0_8px_rgba(29,78,216,0.5)] shrink-0"></span>
                    <div>
                      <p className="font-bold text-stone-200">التفخيم والقلقلة</p>
                      <p className="text-[10px] text-stone-400 mt-0.5">اهتزاز الحروف الساكنة والتفخيم</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Educational Fact Banner */}
            <div className="bg-[#1c1712]/70 border border-[#bf9a54]/15 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3 text-right" dir="rtl">
                <div className="w-8 h-8 rounded-full bg-[#bf9a54]/10 flex items-center justify-center shrink-0">
                  <HelpCircle className="w-4.5 h-4.5 text-[#bf9a54]" />
                </div>
                <div>
                  <h5 className="font-bold text-stone-200">لماذا يخلو الرسم الحجازي من النقاط والتشكيل؟</h5>
                  <p className="text-[#bf9a54]/80 mt-0.5 leading-relaxed">
                    لأن عرب الصدر الأول كانوا يقرأون السور بسليقتهم العربية الفصيحة وحفظهم الراسخ في الصدور قبل أن تظهر علامات التنقيط لتيسير الأمر للأعاجم.
                  </p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setIsSidebarOpen(false);
                  setIsHistoryOpen(true);
                }}
                className="px-4 py-2 bg-[#bf9a54]/15 hover:bg-[#bf9a54]/25 border border-[#bf9a54]/30 rounded-xl text-[11px] font-bold text-[#dfb260] cursor-pointer transition-colors whitespace-nowrap font-sans"
              >
                اقرأ قصة الخط كاملاً
              </button>
            </div>

          </div>
        </main>

        {/* Right Drawer Container: Scientific History facts */}
        <div className={`hidden md:block transition-all duration-300 ${
          isHistoryOpen ? "w-80 border-l border-[#bf9a54]/15" : "w-0 overflow-hidden"
        }`}>
          <HistoryPanel />
        </div>

      </div>

      {/* Persistent Audio Indicator & Player Controls Bar at the very bottom (sticky indicator) */}
      <footer className="bg-[#0e0c09] border-t border-[#bf9a54]/25 py-3 px-6 text-stone-400 text-xxs md:text-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-center">
        <div>مخطوطة المصحف الشريف المصورة والمنسقة حاسوبياً تحت رعاية رقائق برمنغهام وتحقيق التاريخ الرقمي العربي</div>
        <div className="flex items-center gap-2 text-[#bf9a54]/80 font-mono">
          <BookOpenCheck className="w-3.5 h-3.5 text-[#bf9a54]" />
          <span>القرآن الكريم متواتر • مصرح ومعتمد برسم المصاحف العثمانية</span>
        </div>
      </footer>

      {/* Exegesis / Tafsir Dialog Modal with multiple Tafsir sources */}
      <TafsirModal
        isOpen={isTafsirOpen}
        onClose={() => setIsTafsirOpen(false)}
        surahNumber={activeSurah?.number || 1}
        surahName={activeSurah?.name || ""}
        ayahNumberInSurah={activeSurah?.ayahs[selectedAyahIndex !== null ? selectedAyahIndex : 0]?.numberInSurah || 1}
        ayahText={activeSurah?.ayahs[selectedAyahIndex !== null ? selectedAyahIndex : 0]?.text || ""}
        onPlayAudio={handlePlayAudio}
      />
    </div>
  );
}
