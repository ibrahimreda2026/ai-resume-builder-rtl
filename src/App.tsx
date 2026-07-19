import React, { useState, useEffect, useRef } from "react";
import Header from "./components/Header";
import ResumeEditor from "./components/ResumeEditor";
import { ResumePreview } from "./components/ResumePreview";
import { ResumeData } from "./types";
import { defaultArabicResume, defaultEnglishResume } from "./defaultData";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { 
  ZoomIn, ZoomOut, Maximize2, Sparkles, Check, Info, 
  HelpCircle, MessageSquare, AlertTriangle, Terminal, BookOpen,
  X, Printer
} from "lucide-react";

const STORAGE_KEY = "ai_resume_builder_resumes";
const ACTIVE_ID_KEY = "ai_resume_builder_active_id";

// Cache and canvas context for lightning-fast modern color conversion (oklch, oklab, lab, lch, color)
const colorCache = new Map<string, string>();
let tempCanvas: HTMLCanvasElement | null = null;
let tempCtx: CanvasRenderingContext2D | null = null;

const convertSingleColorToRgb = (colorStr: string): string => {
  if (!colorStr) return colorStr;
  const trimmed = colorStr.trim();
  if (colorCache.has(trimmed)) {
    return colorCache.get(trimmed)!;
  }

  try {
    if (!tempCanvas) {
      tempCanvas = document.createElement("canvas");
      tempCanvas.width = 1;
      tempCanvas.height = 1;
    }
    if (!tempCtx) {
      tempCtx = tempCanvas.getContext("2d", { willReadFrequently: true });
    }

    if (tempCtx) {
      tempCtx.clearRect(0, 0, 1, 1);
      tempCtx.fillStyle = "rgba(0,0,0,0)";
      tempCtx.fillStyle = trimmed;
      tempCtx.fillRect(0, 0, 1, 1);
      
      const imgData = tempCtx.getImageData(0, 0, 1, 1).data;
      const r = imgData[0];
      const g = imgData[1];
      const b = imgData[2];
      const a = imgData[3] / 255;

      const rgbStr = a === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${a})`;
      colorCache.set(trimmed, rgbStr);
      return rgbStr;
    }
  } catch (e) {
    console.warn("Canvas color conversion failed for:", colorStr, e);
  }

  // Fallback parser for oklch, oklab, lab, lch, color in case canvas rendering is restricted
  if (trimmed.startsWith("oklch")) {
    const match = trimmed.match(/oklch\(([^)]+)\)/);
    if (match) {
      const parts = match[1].trim().split(/[\s/]+/);
      const l = parseFloat(parts[0]);
      const c = parseFloat(parts[1]) || 0;
      const h = parseFloat(parts[2]) || 0;
      const opacity = parts[3] !== undefined ? parseFloat(parts[3]) : 1;

      if (l >= 0.9) return opacity < 1 ? `rgba(255, 255, 255, ${opacity})` : "#ffffff";
      if (l >= 0.8) return opacity < 1 ? `rgba(241, 245, 249, ${opacity})` : "#f1f5f9";
      if (l <= 0.3) return opacity < 1 ? `rgba(15, 23, 42, ${opacity})` : "#0f172a";
      if (l <= 0.5) {
        if (h > 220 && h < 280) return opacity < 1 ? `rgba(30, 58, 138, ${opacity})` : "#1e3a8a";
        return opacity < 1 ? `rgba(30, 41, 59, ${opacity})` : "#1e293b";
      }
      if (h > 220 && h < 280) return opacity < 1 ? `rgba(59, 130, 246, ${opacity})` : "#3b82f6";
      return opacity < 1 ? `rgba(100, 116, 139, ${opacity})` : "#64748b";
    }
  }

  if (trimmed.includes("white") || trimmed.includes("0.9") || trimmed.includes("1")) {
    return "#ffffff";
  }
  return "#0f172a";
};

const replaceUnsupportedColorsWithRgb = (val: string): string => {
  if (!val || typeof val !== "string") return val;
  // Matches oklch(...), oklab(...), lab(...), lch(...), color(...)
  const regex = /(oklch|oklab|lab|lch|color)\(([^)]+)\)/g;
  if (!regex.test(val)) return val;
  
  regex.lastIndex = 0;
  return val.replace(regex, (match) => {
    return convertSingleColorToRgb(match);
  });
};

export default function App() {
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [scale, setScale] = useState<number>(0.9); // Default zoom/scale for desktop preview fit
  const [activePage, setActivePage] = useState<"editor" | "preview">("editor");
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "idle">("idle");
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem("workspace-dark-mode") === "true";
  });

  const toggleDarkMode = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    localStorage.setItem("workspace-dark-mode", String(nextDark));
  };

  const previewRef = useRef<HTMLDivElement>(null);

  // 1. Initial Load from LocalStorage
  useEffect(() => {
    const savedResumes = localStorage.getItem(STORAGE_KEY);
    const savedActiveId = localStorage.getItem(ACTIVE_ID_KEY);

    if (savedResumes) {
      try {
        const parsed = JSON.parse(savedResumes);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setResumes(parsed);
          setSelectedId(savedActiveId && parsed.some(r => r.id === savedActiveId) ? savedActiveId : parsed[0].id);
          return;
        }
      } catch (e) {
        console.error("Error loading resumes from localStorage", e);
      }
    }

    // Default templates if no cache
    const initialList = [
      { ...defaultArabicResume, id: "ar-default-" + Date.now(), updatedAt: Date.now() },
      { ...defaultEnglishResume, id: "en-default-" + Date.now(), updatedAt: Date.now() }
    ];
    setResumes(initialList);
    setSelectedId(initialList[0].id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialList));
    localStorage.setItem(ACTIVE_ID_KEY, initialList[0].id);
  }, []);

  // 1b. Handle automatic printing if requested via URL query string
  useEffect(() => {
    if (resumes.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("print") === "true") {
      // Remove print parameter from URL history so refreshes don't auto-print
      try {
        const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
        window.history.replaceState({ path: cleanUrl }, "", cleanUrl);
      } catch (e) {
        console.warn("Could not clean URL history", e);
      }

      const triggerPrint = async () => {
        try {
          if (document.fonts) {
            await document.fonts.ready;
          }
        } catch (e) {
          console.warn("Fonts loading check failed", e);
        }
        setTimeout(() => {
          window.print();
        }, 1000); // 1-second delay to guarantee layouts and fonts are perfectly loaded and settled
      };

      triggerPrint();
    }
  }, [resumes]);

  // 2. Auto-save on resume change
  const handleResumeChange = (updatedResume: ResumeData) => {
    setSaveStatus("saving");
    
    // Auto-update document title to candidate's name if the name changed and the title is a default placeholder
    const oldResume = resumes.find(r => r.id === updatedResume.id);
    let finalTitle = updatedResume.title;
    
    const isDefaultTitle = !oldResume || 
      oldResume.title === "سيرتي الذاتية باللغة العربية" ||
      oldResume.title === "My English Resume" ||
      oldResume.title === "My Resume (EN)" ||
      oldResume.title === "سيرتي الذاتية (عربي)" ||
      oldResume.title.startsWith("سيرة جديدة رقم") ||
      oldResume.title.startsWith("New CV #") ||
      oldResume.title === (oldResume.personal.name || "").trim();
      
    if (isDefaultTitle && updatedResume.personal.name && updatedResume.personal.name.trim()) {
      finalTitle = updatedResume.personal.name.trim();
    }
    
    const finalResume = { ...updatedResume, title: finalTitle };
    const updatedList = resumes.map((r) => (r.id === finalResume.id ? finalResume : r));
    setResumes(updatedList);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
    
    setTimeout(() => {
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    }, 400);
  };

  const currentResume = resumes.find((r) => r.id === selectedId);
  const isRtl = currentResume?.language === "ar";

  // 3. Document Action Handlers
  const handleSelectResume = (id: string) => {
    setSelectedId(id);
    localStorage.setItem(ACTIVE_ID_KEY, id);
  };

  const handleCreateResume = (lang: "ar" | "en") => {
    const newId = `resume-${Date.now()}`;
    const baseTemplate = lang === "ar" ? defaultArabicResume : defaultEnglishResume;
    
    const newResume: ResumeData = {
      ...baseTemplate,
      id: newId,
      title: lang === "ar" ? `سيرة جديدة رقم ${resumes.length + 1}` : `New CV #${resumes.length + 1}`,
      updatedAt: Date.now(),
    };

    const newList = [newResume, ...resumes];
    setResumes(newList);
    setSelectedId(newId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newList));
    localStorage.setItem(ACTIVE_ID_KEY, newId);
  };

  const handleDuplicateResume = () => {
    if (!currentResume) return;

    const newId = `resume-dup-${Date.now()}`;
    const duplicated: ResumeData = {
      ...currentResume,
      id: newId,
      title: isRtl ? `${currentResume.title} (نسخة)` : `${currentResume.title} (Copy)`,
      updatedAt: Date.now(),
    };

    const newList = [...resumes];
    const index = newList.findIndex(r => r.id === selectedId);
    newList.splice(index + 1, 0, duplicated);

    setResumes(newList);
    setSelectedId(newId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newList));
    localStorage.setItem(ACTIVE_ID_KEY, newId);
  };

  const handleDeleteResume = () => {
    if (resumes.length <= 1) return;

    const newList = resumes.filter((r) => r.id !== selectedId);
    setResumes(newList);
    const nextSelected = newList[0].id;
    setSelectedId(nextSelected);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newList));
    localStorage.setItem(ACTIVE_ID_KEY, nextSelected);
  };

  const handleRenameResume = (newName: string) => {
    if (!currentResume) return;
    const updated = { ...currentResume, title: newName, updatedAt: Date.now() };
    handleResumeChange(updated);
  };

  const handleToggleLanguage = () => {
    if (!currentResume) return;
    const targetLang = currentResume.language === "ar" ? "en" : "ar";
    
    // Switch document config while keeping main data
    const updated: ResumeData = {
      ...currentResume,
      language: targetLang,
      title: targetLang === "ar" ? "سيرتي الذاتية (عربي)" : "My Resume (EN)",
      updatedAt: Date.now(),
    };
    handleResumeChange(updated);
  };

  // 4. PDF Generation (A4 High Resolution vector via Browser Print)
  const handleExportPdf = () => {
    setShowPrintModal(true);
  };

  // 5. Native Browser Print
  const handlePrint = () => {
    setShowPrintModal(true);
  };

  // Zoom control helpers
  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.1, 1.3));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.1, 0.5));
  const handleZoomReset = () => setScale(0.9);

  return (
    <div className={`min-h-screen flex flex-col font-sans antialiased ${isDark ? "dark bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"}`}>
      
      {/* 1. Header Navigation and Controls */}
      <Header
        resumes={resumes}
        selectedId={selectedId}
        onSelect={handleSelectResume}
        onCreate={handleCreateResume}
        onDuplicate={handleDuplicateResume}
        onDelete={handleDeleteResume}
        onRename={handleRenameResume}
        onExportPdf={handleExportPdf}
        onPrint={handlePrint}
        onToggleLanguage={handleToggleLanguage}
        isGeneratingPdf={isGeneratingPdf}
        isDark={isDark}
        onToggleDarkMode={toggleDarkMode}
      />

      {/* Page Selector Navigation Bar */}
      {currentResume && (
        <div className="no-print w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-3 px-6 flex justify-center items-center shadow-sm select-none">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 max-w-md w-full sm:w-auto">
            <button
              onClick={() => setActivePage("editor")}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2 rounded-lg text-xs font-extrabold transition-all duration-200 cursor-pointer ${
                activePage === "editor"
                  ? "bg-blue-700 text-white shadow-md shadow-blue-700/10"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <span className="text-sm leading-none">✏️</span>
              <span>{isRtl ? "لوحة التحرير والكتابة" : "Resume Editor Sheet"}</span>
            </button>
            <button
              onClick={() => setActivePage("preview")}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2 rounded-lg text-xs font-extrabold transition-all duration-200 cursor-pointer ${
                activePage === "preview"
                  ? "bg-blue-700 text-white shadow-md shadow-blue-700/10"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <span className="text-sm leading-none">📄</span>
              <span>{isRtl ? "معاينة وتصدير A4" : "Preview & Export A4"}</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. Interactive Workspace Pane */}
      {currentResume ? (
        <div className="flex-1 flex flex-col overflow-hidden relative no-print">
          
          {/* PAGE 1: RESUME EDITOR (Full available width) */}
          {activePage === "editor" && (
            <div className="flex-1 flex overflow-hidden bg-slate-50 dark:bg-slate-950">
              <ResumeEditor 
                data={currentResume} 
                onChange={handleResumeChange} 
                saveStatus={saveStatus}
              />
            </div>
          )}

          {/* PAGE 2: RESUME PREVIEW (Dedicated view for Preview & Print only) */}
          {activePage === "preview" && (
            <div className="flex-1 bg-slate-100 dark:bg-slate-950 flex flex-col items-center justify-start p-4 lg:p-8 overflow-y-auto">
              
              {/* Toolbar above preview */}
              <div className="no-print w-full max-w-[794px] flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-3 mb-6 shadow-sm select-none text-slate-500 dark:text-slate-400 text-xs">
                <div className="flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left">
                  <span className="font-extrabold uppercase tracking-wider text-[10px] text-slate-400 dark:text-slate-500">
                    {isRtl ? "معاينة جاهزة للطباعة والتصدير" : "PRINT-READY VECTOR PREVIEW"}
                  </span>
                  <span className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md font-bold">
                    {isRtl ? "أبعاد A4 القياسية" : "A4 Standard Dimensions"}
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  {/* Export / Print Buttons */}
                  <button
                    onClick={handlePrint}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#0d3a68] dark:bg-sky-600 hover:opacity-90 text-white rounded-xl text-xs font-bold cursor-pointer transition shadow-sm"
                  >
                    <Printer size={14} />
                    <span>{isRtl ? "طباعة وحفظ كـ PDF" : "Print & Save to PDF"}</span>
                  </button>

                  {/* Zoom Controls */}
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1">
                    <button
                      onClick={handleZoomOut}
                      className="p-1 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-200 rounded transition cursor-pointer"
                      title={isRtl ? "تصغير المعاينة" : "Zoom Out"}
                    >
                      <ZoomOut size={13} />
                    </button>
                    <button
                      onClick={handleZoomReset}
                      className="text-[10px] font-bold px-1.5 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-200 rounded transition cursor-pointer"
                      title={isRtl ? "الحجم الطبيعي" : "Reset Zoom"}
                    >
                      {Math.round(scale * 100)}%
                    </button>
                    <button
                      onClick={handleZoomIn}
                      className="p-1 hover:bg-white dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-200 rounded transition cursor-pointer"
                      title={isRtl ? "تكبير المعاينة" : "Zoom In"}
                    >
                      <ZoomIn size={13} />
                    </button>
                  </div>
                </div>
              </div>

              {/* A4 Sheet scaling wrapper */}
              <div 
                className="flex justify-center origin-top transition-transform duration-150 mb-12"
                style={{ transform: `scale(${scale})` }}
              >
                <ResumePreview 
                  data={currentResume} 
                  ref={previewRef}
                />
              </div>
            </div>
          )}

        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-12 bg-slate-50 text-slate-400 no-print">
          <Terminal size={48} className="stroke-[1.5] mb-4 text-slate-300 animate-bounce" />
          <p className="text-sm font-semibold">{isRtl ? "جاري تحميل السيرة الذاتية..." : "Booting up resume workspace..."}</p>
        </div>
      )}

      {/* Media print container directly in DOM for perfect native browser printing */}
      {currentResume && (
        <div className="hidden print:block print-only-resume" dir={isRtl ? "rtl" : "ltr"}>
          <ResumePreview data={currentResume} />
        </div>
      )}

      {/* 3. Print & PDF Guide Modal */}
      {showPrintModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print animate-fade-in">
          <div 
            className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100 flex flex-col"
            dir={isRtl ? "rtl" : "ltr"}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Printer size={16} />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  {isRtl ? "تصدير السيرة الذاتية بجودة فائقة (Vector PDF)" : "Export Resume as High Fidelity Vector PDF"}
                </h3>
              </div>
              <button 
                onClick={() => setShowPrintModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-xs leading-relaxed text-slate-600">
              <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 text-blue-800 flex items-start gap-3">
                <Info size={16} className="shrink-0 mt-0.5 text-blue-600" />
                <div>
                  <p className="font-bold mb-1">
                    {isRtl ? "لماذا نستخدم طباعة المتصفح للحفظ كـ PDF؟" : "Why use browser print to save as PDF?"}
                  </p>
                  <p>
                    {isRtl 
                      ? "تقنية تحويل الصور (canvas) التقليدية تشوه الحروف العربية وتجعلها متداخلة. استخدام ميزة الحفظ كـ PDF المدمجة في المتصفح يضمن لك ملفاً بجودة متجهة (Vector) بالكامل، نصوصاً حادة وقابلة للتحديد والبحث، وتطابقاً تاماً بنسبة 100% مع المعاينة."
                      : "Traditional canvas rendering distorts Arabic letters and metrics. Using the browser's built-in print-to-PDF feature guarantees a 100% pixel-perfect vector file, sharp selectable text, and absolute fidelity."}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <p className="font-extrabold text-slate-800 text-xs">
                  {isRtl ? "يرجى اتباع الخطوات البسيطة التالية:" : "Please follow these simple steps:"}
                </p>
                
                <div className="space-y-2.5">
                  <div className="flex gap-2.5 items-start">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-700 font-extrabold flex items-center justify-center text-[10px] shrink-0 mt-0.5">1</span>
                    <p>
                      {isRtl 
                        ? "اضغط على زر " : "Click the "}
                      <strong className="text-blue-700 font-bold">{isRtl ? "«فتح نافذة الطباعة»" : "“Open Print Window”"}</strong>
                      {isRtl ? " أدناه." : " button below."}
                    </p>
                  </div>

                  <div className="flex gap-2.5 items-start">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-700 font-extrabold flex items-center justify-center text-[10px] shrink-0 mt-0.5">2</span>
                    <p>
                      {isRtl 
                        ? "في نافذة الطباعة، غيّر خيار " : "In the print dialog, change the "}
                      <strong className="text-slate-800 font-bold">{isRtl ? "«الوجهة»" : "“Destination”"}</strong>
                      {isRtl ? " إلى " : " option to "}
                      <strong className="text-emerald-700 font-bold">{isRtl ? "«حفظ بتنسيق PDF»" : "“Save as PDF”"}</strong>.
                    </p>
                  </div>

                  <div className="flex gap-2.5 items-start">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-700 font-extrabold flex items-center justify-center text-[10px] shrink-0 mt-0.5">3</span>
                    <p>
                      {isRtl 
                        ? "افتح " : "Expand "}
                      <strong className="text-slate-800 font-bold">{isRtl ? "«المزيد من الإعدادات»" : "“More settings”"}</strong>
                      {isRtl ? " وتأكد من تفعيل خيار " : " and ensure that "}
                      <strong className="text-indigo-700 font-bold">{isRtl ? "«رسومات الخلفية»" : "“Background graphics”"}</strong>
                      {isRtl ? " ليظهر تصميم السيرة الذاتية بألوانه الكاملة." : " is checked to display the resume's exact colors."}
                    </p>
                  </div>

                  <div className="flex gap-2.5 items-start">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-700 font-extrabold flex items-center justify-center text-[10px] shrink-0 mt-0.5">4</span>
                    <p>
                      {isRtl 
                        ? "تأكد من إلغاء تفعيل " : "Make sure to uncheck "}
                      <strong className="text-slate-800 font-bold">{isRtl ? "«الرؤوس والتذييلات»" : "“Headers and footers”"}</strong>
                      {isRtl ? " لإخفاء أي تفاصيل غير مرغوب فيها مثل عنوان الويب وتاريخ اليوم." : " to hide browser URLs and page numbers."}
                    </p>
                  </div>

                  <div className="flex gap-2.5 items-start">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-700 font-extrabold flex items-center justify-center text-[10px] shrink-0 mt-0.5">5</span>
                    <p>
                      {isRtl 
                        ? "اضغط على " : "Finally, click "}
                      <strong className="text-emerald-700 font-bold">{isRtl ? "«حفظ»" : "“Save”"}</strong>
                      {isRtl ? " لاختيار موقع حفظ الملف على جهازك." : " to save the pixel-perfect file to your machine."}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row gap-3 justify-end">
              <button
                onClick={() => setShowPrintModal(false)}
                className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-xl transition cursor-pointer"
              >
                {isRtl ? "إلغاء" : "Cancel"}
              </button>
              {window.self !== window.top ? (
                <a
                  href={`${window.location.protocol}//${window.location.host}${window.location.pathname}?print=true`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShowPrintModal(false)}
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white font-extrabold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-blue-700/10 active:scale-95 text-center text-xs"
                >
                  <Printer size={14} />
                  <span>{isRtl ? "فتح السيرة الذاتية في علامة تبويب جديدة للطباعة" : "Open in New Tab to Print"}</span>
                </a>
              ) : (
                <button
                  onClick={() => {
                    setShowPrintModal(false);
                    setTimeout(() => {
                      window.print();
                    }, 150);
                  }}
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-800 text-white font-extrabold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-blue-700/10 active:scale-95"
                >
                  <Printer size={14} />
                  <span>{isRtl ? "فتح نافذة الطباعة الآن" : "Open Print Window Now"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
