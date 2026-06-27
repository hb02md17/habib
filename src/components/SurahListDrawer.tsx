import React, { useState } from "react";
import { surahsMetadata } from "../data/surahList";
import { SurahMetadata, Bookmark } from "../types";
import { Search, Compass, BookOpen, Layers, Bookmark as BookmarkIcon, Trash2 } from "lucide-react";

interface SurahListDrawerProps {
  activeSurahNumber: number;
  onSelectSurah: (num: number) => void;
  bookmarks: Bookmark[];
  onSelectBookmark: (bookmark: Bookmark) => void;
  onRemoveBookmark: (id: string, e?: React.MouseEvent) => void;
}

export const SurahListDrawer: React.FC<SurahListDrawerProps> = ({
  activeSurahNumber,
  onSelectSurah,
  bookmarks,
  onSelectBookmark,
  onRemoveBookmark,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"surahs" | "bookmarks">("surahs");

  const filteredSurahs = surahsMetadata.filter((surah) => {
    return (
      surah.name.includes(searchQuery) ||
      surah.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      surah.number.toString() === searchQuery
    );
  });

  return (
    <div className="flex flex-col h-full bg-[#1e1a14] border-l border-[#bf9a54]/20 text-stone-200">
      {/* Header Info */}
      <div className="p-5 border-b border-[#bf9a54]/20 bg-[#16130e]/80 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#bf9a54]/15 flex items-center justify-center border border-[#bf9a54]/30">
              <BookOpen className="w-5 h-5 text-[#bf9a54]" />
            </div>
            <div>
              <h3 className="font-kufi text-lg font-bold text-stone-100">فهرس المصحف الشريف</h3>
              <p className="text-xs text-stone-400">تصفح السور والفواصل المرجعية</p>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-1 bg-[#262119] p-1 rounded-xl border border-[#bf9a54]/15 text-xs">
          <button
            onClick={() => setActiveTab("surahs")}
            className={`py-2 rounded-lg cursor-pointer transition-all font-bold text-center flex items-center justify-center gap-1.5 ${
              activeTab === "surahs"
                ? "bg-[#bf9a54] text-[#1c140c] shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>السور والآيات</span>
          </button>
          <button
            onClick={() => setActiveTab("bookmarks")}
            className={`py-2 rounded-lg cursor-pointer transition-all font-bold text-center flex items-center justify-center gap-1.5 ${
              activeTab === "bookmarks"
                ? "bg-[#bf9a54] text-[#1c140c] shadow-sm"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <BookmarkIcon className="w-3.5 h-3.5" />
            <span>الفواصل المرجعية</span>
            {bookmarks.length > 0 && (
              <span className={`px-1.5 py-0.5 text-[10px] rounded-full font-sans font-bold ${activeTab === "bookmarks" ? "bg-[#1c140c] text-[#dfb260]" : "bg-[#bf9a54]/20 text-[#dfb260]"}`}>
                {bookmarks.length}
              </span>
            )}
          </button>
        </div>

        {/* Search Field (Only for Surahs Tab) */}
        {activeTab === "surahs" && (
          <div className="relative">
            <input
              type="text"
              placeholder="ابحث باسم السورة أو رقمها..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-right bg-[#262119] border border-[#bf9a54]/30 rounded-xl px-4 py-2.5 pr-10 text-stone-100 placeholder-stone-500 text-sm focus:outline-none focus:ring-1 focus:ring-[#bf9a54] focus:border-[#bf9a54] transition-all"
              dir="rtl"
            />
            <Search className="absolute right-3.5 top-3 w-4.5 h-4.5 text-stone-500 pointer-events-none" />
          </div>
        )}
      </div>

      {/* Surah List Scroll Container */}
      {activeTab === "surahs" ? (
        <div className="flex-1 overflow-y-auto quran-scroll divide-y divide-[#bf9a54]/10 bg-[#1e1a14]">
          {filteredSurahs.length > 0 ? (
            filteredSurahs.map((surah) => {
              const isActive = surah.number === activeSurahNumber;
              return (
                <button
                  key={surah.number}
                  onClick={() => onSelectSurah(surah.number)}
                  className={`w-full flex items-center justify-between p-4 transition-all duration-250 cursor-pointer text-right group ${
                    isActive
                      ? "bg-[#8e6e3e]/20 border-r-4 border-r-[#bf9a54]"
                      : "hover:bg-[#2c261d]"
                  }`}
                >
                  {/* Visual statistics on the left side of the row */}
                  <div className="flex flex-col items-start gap-1 text-left">
                    <span className="text-xs font-mono text-[#bf9a54] flex items-center gap-1">
                      <Layers className="w-3 h-3" />
                      <span>الجزء {surah.juzStart}</span>
                    </span>
                    <span className="text-xxs text-stone-500 font-sans tracking-wide">
                      {surah.englishName}
                    </span>
                  </div>

                  {/* Main Meta on the right */}
                  <div className="flex items-center gap-3.5">
                    <div className="text-right">
                      <h4 className="font-bold text-stone-200 group-hover:text-[#e2ca9c] transition-colors leading-tight font-sans">
                        {surah.name}
                      </h4>
                      <p className="text-xxs text-[#bf9a54]/80 mt-1 flex items-center gap-1 justify-end">
                        <span>{surah.numberOfAyahs} آية</span>
                        <span>•</span>
                        <span>{surah.revelationType === "Meccan" ? "مكية" : "مدنية"}</span>
                      </p>
                    </div>
                    
                    {/* Surah Index medallion */}
                    <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                      isActive 
                        ? "bg-[#bf9a54] text-[#1c140c] border-[#bf9a54]" 
                        : "bg-[#2c261e] text-stone-400 group-hover:text-[#bf9a54] group-hover:border-[#bf9a54]/50 border-stone-800"
                    }`}>
                      {surah.number}
                    </div>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-8 text-center text-sm text-stone-500 font-sans leading-relaxed">
              لم نجد سورة مطابقة لبحثك.
              <br />
              تأكد من كتابة الاسم الشائع أو الرقم بشكل صحيح.
            </div>
          )}
        </div>
      ) : (
        /* Bookmarks list */
        <div className="flex-1 overflow-y-auto quran-scroll divide-y divide-[#bf9a54]/10 bg-[#1e1a14]">
          {bookmarks.length > 0 ? (
            bookmarks.map((b) => (
              <div
                key={b.id}
                onClick={() => onSelectBookmark(b)}
                className="w-full flex items-center justify-between p-4 hover:bg-[#2c261d] transition-all duration-250 cursor-pointer text-right group"
              >
                {/* Delete button (Left) */}
                <button
                  onClick={(e) => onRemoveBookmark(b.id, e)}
                  className="p-1.5 rounded-lg text-stone-500 hover:text-red-400 hover:bg-[#3d1a1a]/30 transition-colors shrink-0 cursor-pointer"
                  title="حذف الفاصلة"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                {/* Bookmark details (Right) */}
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <h4 className="font-bold text-[#dfb260] group-hover:text-white transition-colors leading-tight font-sans text-sm">
                      {b.note}
                    </h4>
                    <p className="text-xxs text-stone-400 mt-1 flex items-center gap-1 justify-end">
                      <span>الصفحة {b.pageIndex + 1}</span>
                      <span>•</span>
                      <span>الآية {b.ayahNumberInSurah}</span>
                      <span>•</span>
                      <span>الجزء {b.juz}</span>
                    </p>
                  </div>
                  <div className="w-8.5 h-8.5 rounded-full bg-[#bf9a54]/10 border border-[#bf9a54]/20 flex items-center justify-center text-[#dfb260]">
                    <BookmarkIcon className="w-4.5 h-4.5 fill-current text-[#dfb260]" />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-xs text-stone-500 leading-relaxed max-w-xs mx-auto">
              لا توجد فواصل صفحات محفوظة حالياً.
              <br />
              <span className="text-stone-400 mt-2.5 block">
                اضغط على زر العلامة المرجعية 🔖 بجوار الآيات المفضلة لحفظ فواصل القراءة المرتبطة بوردك اليومي.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Footer Info */}
      <div className="p-4 bg-[#14120d] border-t border-[#bf9a54]/20 text-center text-xxs text-stone-500 flex items-center justify-center gap-1.5 font-mono">
        <Compass className="w-3.5 h-3.5 text-[#bf9a54]" />
        <span>١١٤ سورة كاملة متصلة بالرسم المائل</span>
      </div>
    </div>
  );
};
