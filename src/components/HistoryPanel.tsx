import React from "react";
import { hijaziHistoryNotes } from "../data/quranUtils";
import { History, Milestone, Compass, Landmark } from "lucide-react";

export const HistoryPanel: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-[#1c1813] border-r border-[#bf9a54]/20 text-stone-200 p-5 overflow-y-auto quran-scroll">
      {/* Title */}
      <div className="flex items-center gap-3 mb-6 border-b border-[#bf9a54]/25 pb-4">
        <div className="w-9 h-9 rounded-lg bg-[#bf9a54]/15 flex items-center justify-center border border-[#bf9a54]/30">
          <History className="w-5 h-5 text-[#bf9a54]" />
        </div>
        <div>
          <h3 className="font-kufi text-lg font-bold text-stone-100">علوم المخطوطات والخط الحجازي</h3>
          <p className="text-xs text-stone-400">رحلة تطور كتابة الوحي الإلهي</p>
        </div>
      </div>

      {/* Intro paragraph with parchment flair */}
      <div className="bg-[#bf9a54]/5 border border-[#bf9a54]/20 rounded-xl p-4 mb-6 text-xs text-stone-300 leading-relaxed text-right" dir="rtl">
        <p>
          يعد <strong className="text-[#bf9a54]">الخط الحجازي</strong> أقدم شكل مكتوب تم العثور عليه لسور التنزيل الحكيم، حيث كُتبت به صحائف العهد النبوي الشريف ومصاحف الصحابة والتابعين قبل التنقيط والتشكيل. استمتع بقراءة الأركان التاريخية أدناه:
        </p>
      </div>

      {/* Historical Note List */}
      <div className="space-y-5" dir="rtl">
        {hijaziHistoryNotes.map((note, index) => {
          return (
            <div 
              key={index} 
              className="bg-[#24201a] border border-[#bf9a54]/10 hover:border-[#bf9a54]/30 transition-all rounded-xl p-4.5 group text-right"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xxs font-bold text-[#bf9a54] bg-[#bf9a54]/10 border border-[#bf9a54]/20 px-2 py-0.5 rounded-full font-mono">
                  {note.badge}
                </span>
                <span className="text-[#bf9a54] opacity-40 group-hover:opacity-100 transition-opacity">
                  {index === 0 ? <Milestone className="w-4 h-4" /> : index === 1 ? <Compass className="w-4 h-4" /> : index === 2 ? <Landmark className="w-4 h-4" /> : <History className="w-4 h-4" />}
                </span>
              </div>
              
              <h4 className="font-bold text-stone-100 group-hover:text-[#e2ca9c] transition-colors text-sm font-sans mb-2 leading-snug">
                {note.title}
              </h4>
              
              <p className="text-xs text-stone-400 leading-relaxed font-sans">
                {note.content}
              </p>

              {note.source && (
                <div className="mt-3 pt-2.5 border-t border-[#bf9a54]/5 text-xxs text-[#bf9a54]/60 font-mono flex items-center justify-end gap-1">
                  <span>المصدر: {note.source}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Callout box for Birmingham */}
      <div className="mt-6 border-2 border-dashed border-[#bf9a54]/20 rounded-xl p-4 text-center bg-[#bf9a54]/5">
        <p className="text-xxs text-stone-400 leading-normal mb-1">
          قال المستشرقون والخبراء عن مطابقة مخطوطة برمنغهام لمصحف اليوم:
        </p>
        <p className="text-xs italic text-[#bf9a54] leading-relaxed font-serif">
          &quot;إن النص المكتوب بتلك النسخة الأثرية يتطابق تماماً بنسبة مائة بالمائة مع القرآن الكريم الذي نقرأه اليوم في مشارق الأرض ومغاربها.&quot;
        </p>
      </div>
    </div>
  );
};
