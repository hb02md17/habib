import React from "react";

interface TajweedTextProps {
  text: string;
  fontClass: string;
  fontSize: number;
  enabled: boolean;
  isDark?: boolean;
}

interface ClusterColor {
  colorClass: string;
  label: string;
  id: string;
}

export const TajweedText: React.FC<TajweedTextProps> = ({
  text,
  fontClass,
  fontSize,
  enabled,
  isDark = false,
}) => {
  if (!enabled || !text) {
    return (
      <span className={`${fontClass} ${isDark ? "text-[#ebd2ab]" : "text-[#000000]"}`} style={{ fontSize: `${fontSize}px` }}>
        {text}
      </span>
    );
  }

  // Tokenize the Arabic text into grapheme clusters (one base character + all its mark/diacritics)
  const combiningMarksRegex = /[\u064B-\u065F\u0670\u06DF-\u06ED\u06E2\u06E4\u06E3\u06E5\u06E6\u06E7\u06E8\u06EA\u06EB\u06EC\u06ED]/;
  
  // Custom segmenter dividing the verse into standard words/spaces
  const tokens = text.split(/(\s+)/);

  return (
    <span className={`${fontClass} inline-block`} style={{ fontSize: `${fontSize}px` }} dir="rtl">
      {tokens.map((token, tokenIdx) => {
        // Render spaces as simple text nodes
        if (/^\s+$/.test(token)) {
          return <span key={tokenIdx}>{token}</span>;
        }

        // Segment the word into grapheme clusters
        const clusters: string[] = [];
        let currentCluster = "";

        for (let i = 0; i < token.length; i++) {
          const char = token[i];
          if (combiningMarksRegex.test(char)) {
            currentCluster += char;
          } else {
            if (currentCluster) {
              clusters.push(currentCluster);
            }
            currentCluster = char;
          }
        }
        if (currentCluster) {
          clusters.push(currentCluster);
        }

        // Render each grapheme cluster with Tajweed coloring
        return (
          <span key={tokenIdx} className="inline-block hover:bg-stone-500/5 px-[0.5px] rounded transition-colors" dir="rtl">
            {clusters.map((cluster, clusterIdx) => {
              const baseLetter = cluster[0];
              const marks = cluster.slice(1);

              let colorClass = isDark ? "text-[#ebd2ab]" : "text-[#000000]"; // default color
              let ruleApplied = "default";

              // -------------------------------------------------------------
              // Tajweed Logic: Matches traditional colors
              // -------------------------------------------------------------

              // Rule 1: Mad 4-6 beats (المد الطويل - الأحمر)
              // Contains Maddah mark \u0653 (ٓ) or \u06E4 (small high mad)
              const hasMaddah = marks.includes("\u0653") || marks.includes("\u06E4") || baseLetter === "آ";
              
              // Rule 2: Light/Short Mad 2 beats (المد الخفيف - البرتقالي)
              // Contains Alif Khanjariyah \u0670 (ٰ) or contains small indicators like \u06E5, \u06E6 (ۥ, ۦ)
              const hasKhanjariyah = marks.includes("\u0670") || marks.includes("\u06E5") || marks.includes("\u06E6");
              
              // Rule 3: Ghunnah, Iqlaab, Ikhfaa, Idghaam, Tanween (الغنة - الأخضر)
              // Shaddah \u0651 on Noon or Meem
              const isGhunnahLetter = (baseLetter === "ن" || baseLetter === "م") && marks.includes("\u0651");
              // Contains Tanween \u064B (ً), \u064C (ٌ), \u064D (ٍ)
              const hasTanween = marks.includes("\u064B") || marks.includes("\u064C") || marks.includes("\u064D");
              // Contains Iqlaab sign \u06E2 (small high meem ۢ) or \u06ED (small low meem ۭ)
              const hasIqlaab = marks.includes("\u06E2") || marks.includes("\u06ED");
              // Silent/unvowelled Noon followed by nothing (implies Tajweed rules of concealing/merging)
              const isSilentNoon = baseLetter === "ن" && (marks.length === 0 || marks.includes("\u0652"));

              // Rule 4: Qalqalah (باطراد قطب جد مع السكون - الأزرق)
              const isQalqalahLetter = ["ق", "ط", "ب", "ج", "د"].includes(baseLetter);
              const hasSukun = marks.includes("\u0652");

              // Rule 5: Tafkheem (تفخيم الحروف المستعلية خص ضغط قظ - الأزرق الفاتح / الداكن)
              const isTafkheemLetter = ["خ", "ص", "ض", "غ", "ط", "ق", "ظ"].includes(baseLetter);

              // Prioritized Assignments
              if (hasMaddah) {
                // Red color for heavy Mad
                colorClass = "text-[#df3b3b] font-bold drop-shadow-[0_1px_1px_rgba(223,59,59,0.1)]";
                ruleApplied = "heavyMad";
              } else if (hasKhanjariyah) {
                // Orange gold for light Mad
                colorClass = "text-[#df8e2b] font-bold drop-shadow-[0_1px_1px_rgba(223,142,43,0.1)]";
                ruleApplied = "lightMad";
              } else if (isGhunnahLetter || hasTanween || hasIqlaab || (isSilentNoon && hasTanween)) {
                // Green for Ghunnah, Iqlaab, and nasalization rules
                colorClass = "text-[#2ea069] font-bold drop-shadow-[0_1px_1px_rgba(46,160,105,0.1)]";
                ruleApplied = "ghunnah";
              } else if (isQalqalahLetter && hasSukun) {
                // Premium Blue for Qalqalah bouncing sound
                colorClass = "text-[#1d4ed8] font-bold drop-shadow-[0_1px_1px_rgba(29,78,216,0.15)]";
                ruleApplied = "qalqalah";
              } else if (isTafkheemLetter) {
                // Celestial cyan-blue color for heavy/elevated pronunciations
                colorClass = "text-[#2b76df] font-medium";
                ruleApplied = "tafkheem";
              }

              return (
                <span 
                  key={clusterIdx} 
                  className={`${colorClass} transition-colors duration-300`}
                  title={
                    ruleApplied === "heavyMad" ? "مد طويل (٤-٦ حركات)" :
                    ruleApplied === "lightMad" ? "مد خفيف طبيعي" :
                    ruleApplied === "ghunnah" ? "غنة وإخفاء وإدغام" :
                    ruleApplied === "qalqalah" ? "قلقلة (اهتزاز الحرف الساكن)" :
                    ruleApplied === "tafkheem" ? "حرف مفخم مستعلي" : undefined
                  }
                >
                  {cluster}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
};
