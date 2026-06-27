import React from "react";
import { Compass, BookOpen, Layers, Award } from "lucide-react";

interface ManuscriptFrameProps {
  children: React.ReactNode;
  surahName?: string;
  surahNumber?: number;
  revelationType?: "Meccan" | "Medinan";
  ayahCount?: number;
  currentPageIndex?: number;
  juzNumber?: number;
  readingMode?: string;
}

export const ManuscriptFrame: React.FC<ManuscriptFrameProps> = ({
  children,
  surahName,
  surahNumber,
  revelationType,
  ayahCount,
  currentPageIndex = 0,
  juzNumber = 1,
  readingMode = "verticalFlip",
}) => {
  const isAlFatihah = surahNumber === 1;

  // Render the luxurious floral Mihrab/Arch and arabesque frame for Surah Al-Fatihah
  const renderFloralArabesqueFrame = () => {
    return (
      <div className="relative w-full bg-[#f5e9ce] text-[#1c1612] rounded-3xl p-4 md:p-8 border-4 border-[#331f0e] shadow-2xl overflow-hidden select-none transition-all duration-500">
        {/* Intricate Floral Arabesque Background/Borders */}
        {/* Top/Sides/Bottom patterned overlay */}
        <div className="absolute inset-0 border-[16px] md:border-[28px] border-double border-[#8b5a2b]/20 pointer-events-none rounded-3xl" />
        
        {/* Colorful Floral Corner Decorations */}
        <div className="absolute top-0 right-0 w-24 h-24 md:w-40 md:h-40 pointer-events-none z-20">
          <svg className="w-full h-full text-[#bf9a54]" viewBox="0 0 100 100" fill="none">
            {/* Blue and orange flowers from the image */}
            <circle cx="85" cy="15" r="8" fill="#1d4ed8" />
            <circle cx="70" cy="30" r="10" fill="#ea580c" />
            <circle cx="55" cy="15" r="6" fill="#eab308" />
            {/* Leaves and spirals */}
            <path d="M100,0 Q60,10 70,30 Q90,40 100,0" fill="#22c55e" opacity="0.3" />
            <path d="M100,0 Q40,40 30,70 Q70,90 100,0" stroke="#bf9a54" strokeWidth="2" strokeDasharray="2 1" />
            <circle cx="85" cy="15" r="4" fill="#ffffff" />
            <circle cx="70" cy="30" r="5" fill="#ffffff" />
          </svg>
        </div>
        <div className="absolute top-0 left-0 w-24 h-24 md:w-40 md:h-40 pointer-events-none z-20 transform -scale-x-100">
          <svg className="w-full h-full text-[#bf9a54]" viewBox="0 0 100 100" fill="none">
            <circle cx="85" cy="15" r="8" fill="#1d4ed8" />
            <circle cx="70" cy="30" r="10" fill="#ea580c" />
            <circle cx="55" cy="15" r="6" fill="#eab308" />
            <path d="M100,0 Q60,10 70,30 Q90,40 100,0" fill="#22c55e" opacity="0.3" />
            <circle cx="85" cy="15" r="4" fill="#ffffff" />
          </svg>
        </div>

        {/* Dynamic Floral Mihrab (Arch) at the top of Al-Fatihah */}
        <div className="w-full flex flex-col items-center justify-center mt-2 md:mt-4 mb-6 z-10 relative">
          <svg className="w-full max-w-[500px] h-32 md:h-48 drop-shadow-md" viewBox="0 0 500 180" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* outer ornamented dome */}
            <path d="M10 180 C10 80, 120 10, 250 10 C380 10, 490 80, 490 180 Z" fill="#221102" opacity="0.1" />
            
            {/* Multicolour Mihrab Arch Lines */}
            <path d="M20 180 C20 90, 125 20, 250 20 C375 20, 480 90, 480 180" stroke="#10b981" strokeWidth="6" strokeLinecap="round" />
            <path d="M32 180 C32 100, 132 32, 250 32 C368 32, 468 100, 468 180" stroke="#f59e0b" strokeWidth="4" />
            <path d="M44 180 C44 110, 139 44, 250 44 C361 44, 456 110, 456 180" stroke="#3b82f6" strokeWidth="5" />
            <path d="M56 180 C56 120, 146 56, 250 56 C354 56, 444 120, 444 180" stroke="#ef4444" strokeWidth="3" />

            {/* Intricate Golden Spirals and Flowers Inside the Arch */}
            {/* Center Rose/Mandalon */}
            <circle cx="250" cy="90" r="18" fill="#f59e0b" stroke="#3b82f6" strokeWidth="2" />
            <circle cx="250" cy="90" r="8" fill="#ef4444" />
            <circle cx="250" cy="90" r="3" fill="#ffffff" />

            {/* Blue Flowers */}
            <circle cx="160" cy="110" r="8" fill="#3b82f6" />
            <circle cx="160" cy="110" r="3" fill="#ffffff" />
            <circle cx="340" cy="110" r="8" fill="#3b82f6" />
            <circle cx="340" cy="110" r="3" fill="#ffffff" />

            {/* Red Flowers */}
            <circle cx="200" cy="80" r="7" fill="#ef4444" />
            <circle cx="200" cy="80" r="2.5" fill="#f59e0b" />
            <circle cx="300" cy="80" r="7" fill="#ef4444" />
            <circle cx="300" cy="80" r="2.5" fill="#f59e0b" />

            {/* Green Vines */}
            <path d="M120 170 Q160 130 200 150 Q230 160 250 130" stroke="#10b981" strokeWidth="2.5" fill="none" />
            <path d="M380 170 Q340 130 300 150 Q270 160 250 130" stroke="#10b981" strokeWidth="2.5" fill="none" />
            
            {/* Arabic script accent points */}
            <path d="M250 32 L250 48" stroke="#f59e0b" strokeWidth="2" />
          </svg>

          {/* Golden Surah Name Plate (سُورَة الفَاتِحَةِ) - Cartouche box with side medals */}
          <div className="relative mt-2 flex items-center justify-between w-full max-w-[460px] bg-[#f9f2e3] border-2 border-[#1c1612] px-6 py-2 rounded-lg shadow-sm">
            {/* Right Medallion (آياتها ٧) */}
            <div className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-stone-650 border border-stone-350 px-2 py-0.5 rounded bg-stone-100/50">
              <span className="font-sans">آيَاتُهَا</span>
              <span className="font-mono text-[#aa7a2c]">٧</span>
            </div>

            {/* Center Header */}
            <div className="text-center flex-1">
              <h1 className="font-kufi text-base md:text-lg font-bold text-[#422e11] tracking-wide leading-none">
                (١) سُورَةُ الْفَاتِحَةِ مَكِّيَّةٌ (٧)
              </h1>
            </div>

            {/* Left Medallion (ركوعاتها ١) */}
            <div className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-stone-650 border border-stone-350 px-2 py-0.5 rounded bg-stone-100/50">
              <span className="font-sans">رُكُوعُهَا</span>
              <span className="font-mono text-[#aa7a2c]">١</span>
            </div>
          </div>
        </div>

        {/* Inner Content Border Frame */}
        <div className="border border-[#1ca06c]/30 rounded-2xl p-2 md:p-4 bg-[#fdfaf2] shadow-inner relative">
          {children}
        </div>

        {/* Footer Page style */}
        <div className="mt-6 pt-3 border-t border-[#8b5a2b]/20 flex items-center justify-between text-[11px] text-[#8b5a2b] font-mono">
          <div>ورقة مذهبة مزخرفة • المصحف الشريف</div>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1ca06c]"></span>
            <span>الصفحة • الأولى (١)</span>
          </div>
        </div>
      </div>
    );
  };

  // Render the Traditional Ruled Frame with top Calligraphy headers and side margin notes
  const renderRuledTraditionalFrame = () => {
    return (
      <div className="relative w-full bg-[#f5e9ce] text-[#1c1612] rounded-3xl p-4 md:p-8 border-4 border-[#331f0e] shadow-2xl overflow-hidden select-none transition-all duration-500">
        
        {/* Top Header Row (Juz, Page number, Surah details) as in Image 2 */}
        <div className="w-full flex items-center justify-between px-3 md:px-5 pb-3 border-b-2 border-stone-900/10 mb-5 text-[13px] md:text-[15px] font-bold text-[#422e11] font-sans" dir="rtl">
          {/* Right Part: Juz details */}
          <div className="flex items-center gap-1 font-kufi">
            <span>الْجُزْءُ</span>
            <span className="font-mono text-[#aa7a2c] text-sm">{juzNumber}</span>
          </div>

          {/* Center Part: Beautiful Geometric Page Number Frame */}
          <div className="relative flex items-center justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-double border-[#8b5a2b] bg-[#f9f2e3] flex items-center justify-center font-mono text-xs font-black shadow-sm">
              {currentPageIndex + 1}
            </div>
          </div>

          {/* Left Part: Surah Name metadata */}
          <div className="flex items-center gap-1 font-kufi">
            <span>سُورَةُ {surahName}</span>
          </div>
        </div>

        {/* Outer classic thick black line with gold inline borders */}
        <div className="relative border-2 border-stone-900 rounded-2xl p-1 md:p-2 bg-[#fdfaf2]">
          
          {/* Side Margin ribbon with vertical writing as in Image 2 */}
          <div className="hidden lg:block absolute -right-12 top-10 text-[10px] font-bold font-sans text-stone-500 max-w-[20px] select-none text-center">
            <span className="[writing-mode:vertical-rl] leading-none select-none my-4 tracking-widest text-[#8b5a2b]/80 border-r border-[#8b5a2b]/20 pr-1">
              ـ ع م ـ حِزْبٌ دَوْرِيٌّ {Math.ceil(juzNumber * 2)}
            </span>
            <span className="[writing-mode:vertical-rl] leading-none select-none my-4 tracking-widest text-stone-500 border-r border-stone-350 pr-1 font-mono">
              ★ وَقْفـُ لَازِمـ
            </span>
          </div>

          <div className="hidden lg:block absolute -left-12 top-10 text-[10px] font-bold font-sans text-stone-500 max-w-[20px] select-none text-center">
            <span className="[writing-mode:vertical-rl] leading-none select-none my-4 tracking-widest text-[#8b5a2b]/80 border-l border-[#8b5a2b]/20 pl-1">
              رُكُوعَاتـ سُورَةُ {surahName}
            </span>
          </div>

          {/* Inner clean space */}
          <div className="border border-[#bf9a54]/20 rounded-xl p-3 md:p-6 bg-[#fcf9f0] shadow-inner">
            {children}
          </div>
        </div>

        {/* Ancient Bottom Metadata Footer */}
        <div className="mt-5 pt-3 border-t border-stone-900/10 flex items-center justify-between text-xs text-[#8b5a2b]/80 font-mono">
          <div>مُصْحَفـٌ مُسَطَّرٌ • سُورَةُ {surahName}</div>
          <div className="flex items-center gap-1 font-sans font-bold">
            <span>آيَاتُهَا {ayahCount}</span>
            <span>•</span>
            <span>{revelationType === "Meccan" ? "مكّيّة" : "مدنيّة"}</span>
          </div>
        </div>

      </div>
    );
  };

  return isAlFatihah ? renderFloralArabesqueFrame() : renderRuledTraditionalFrame();
};
