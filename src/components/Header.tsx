import React, { useState } from "react";
import { ResumeData } from "../types";
import { 
  FileText, Plus, Copy, Trash2, Printer, 
  Languages, Edit3, Check, Sparkles, Sun, Moon 
} from "lucide-react";

interface HeaderProps {
  resumes: ResumeData[];
  selectedId: string;
  onSelect: (id: string) => void;
  onCreate: (lang: "ar" | "en") => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onRename: (newName: string) => void;
  onExportPdf: () => void;
  onPrint: () => void;
  onToggleLanguage: () => void;
  isGeneratingPdf: boolean;
  isDark: boolean;
  onToggleDarkMode: () => void;
}

export default function Header({
  resumes,
  selectedId,
  onSelect,
  onCreate,
  onDuplicate,
  onDelete,
  onRename,
  onExportPdf,
  onPrint,
  onToggleLanguage,
  isGeneratingPdf,
  isDark,
  onToggleDarkMode,
}: HeaderProps) {
  const currentResume = resumes.find(r => r.id === selectedId);
  const isRtl = currentResume?.language === "ar";
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState("");

  const handleStartRename = () => {
    if (currentResume) {
      setTempName(currentResume.personal.name ? currentResume.personal.name.trim() : currentResume.title);
      setIsEditingName(true);
    }
  };

  const handleSaveRename = () => {
    if (tempName.trim()) {
      onRename(tempName.trim());
      setIsEditingName(false);
    }
  };

  return (
    <header className="no-print w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 py-2 px-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3 select-none z-10">
      
      {/* Brand Logo & Name (Professional Polish) */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 bg-blue-700 rounded-lg flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
          R
        </div>
        <div>
          <h1 className="text-sm font-bold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-1.5 leading-tight">
            {isRtl ? "صانع السير الذاتية الذكي" : "Intelligent Resume Builder"}
            <span className="text-[9px] bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-sky-400 font-semibold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 border border-blue-200/50 dark:border-sky-500/20">
              <Sparkles size={8} />
              AI Polish
            </span>
          </h1>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
            {isRtl ? "سير ذاتية متطابقة واحترافية تماماً مثل ملفات PDF الرسمية" : "Pixel-perfect professional resumes optimized for recruiters"}
          </p>
        </div>
      </div>

      {/* Resume Management Dropdown, Rename and Language Toggle */}
      <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
        
        {/* Dark Mode Switcher */}
        <button
          onClick={onToggleDarkMode}
          className="flex items-center justify-center p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-[10px] transition cursor-pointer active:scale-95 shadow-sm"
          title={isRtl ? "تبديل الوضع الليلي / المضيء" : "Toggle Dark / Light Mode"}
        >
          {isDark ? (
            <Sun size={13} className="text-amber-400" />
          ) : (
            <Moon size={13} className="text-slate-500" />
          )}
        </button>

        {/* Language Quick Switcher */}
        <button
          onClick={onToggleLanguage}
          className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 active:scale-95 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-[10px] text-xs font-bold cursor-pointer transition shadow-sm"
        >
          <Languages size={12} className="text-slate-400" />
          <span>{isRtl ? "English (LTR)" : "العربية (RTL)"}</span>
        </button>

        {/* Resumes Dropdown */}
        <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 p-1 rounded-[10px] border border-slate-200 dark:border-slate-700 shadow-sm min-w-[160px] md:min-w-[200px]">
          <select
            value={selectedId}
            onChange={(e) => onSelect(e.target.value)}
            className="bg-transparent text-slate-800 dark:text-slate-100 text-xs font-extrabold px-2 py-0.5 focus:outline-none cursor-pointer w-full max-w-[220px]"
          >
            {resumes.map((r) => (
              <option key={r.id} value={r.id} className="text-slate-800 dark:text-slate-900 font-extrabold text-xs">
                {r.title} ({r.language === "ar" ? "عربي" : "EN"})
              </option>
            ))}
          </select>

          {/* Rename Trigger */}
          {isEditingName ? (
            <div className="flex items-center gap-1 bg-white dark:bg-slate-700 px-2 py-0.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100">
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="bg-transparent text-xs outline-none w-24 font-semibold text-slate-800 dark:text-slate-100"
                onKeyDown={(e) => e.key === "Enter" && handleSaveRename()}
                autoFocus
              />
              <button onClick={handleSaveRename} className="text-emerald-600 hover:text-emerald-700 font-bold cursor-pointer">
                <Check size={12} />
              </button>
            </div>
          ) : (
            <button
              onClick={handleStartRename}
              title={isRtl ? "تعديل المسمى الداخلي" : "Rename Resume Title"}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded cursor-pointer hover:bg-slate-200/50 dark:hover:bg-slate-700/50"
            >
              <Edit3 size={12} />
            </button>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1">
          
          {/* Create New Arabic */}
          <button
            onClick={() => onCreate("ar")}
            className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-[10px] text-xs font-semibold cursor-pointer transition active:scale-95 shadow-sm"
            title={isRtl ? "سيرة ذاتية جديدة باللغة العربية" : "New Arabic Resume"}
          >
            <Plus size={13} />
          </button>

          {/* Create New English */}
          <button
            onClick={() => onCreate("en")}
            className="p-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-[10px] text-xs font-semibold cursor-pointer transition active:scale-95 shadow-sm"
            title={isRtl ? "سيرة ذاتية جديدة باللغة الإنجليزية" : "New English Resume"}
          >
            <Plus size={13} />
          </button>

          {/* Duplicate Current */}
          <button
            onClick={onDuplicate}
            className="p-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-[10px] transition active:scale-95 cursor-pointer shadow-sm"
            title={isRtl ? "تكرار السيرة الحالية" : "Duplicate Current Resume"}
          >
            <Copy size={13} />
          </button>

          {/* Delete Current */}
          <button
            onClick={onDelete}
            disabled={resumes.length <= 1}
            className="p-1.5 bg-red-50 hover:bg-red-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 disabled:opacity-40 disabled:pointer-events-none text-red-600 dark:text-rose-400 border border-red-200 dark:border-rose-900/50 rounded-[10px] transition active:scale-95 cursor-pointer shadow-sm"
            title={isRtl ? "حذف هذه السيرة" : "Delete This Resume"}
          >
            <Trash2 size={13} />
          </button>
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 mx-0.5 hidden md:block"></div>

        {/* Primary Export Actions */}
        <div className="flex items-center gap-1.5">
          
          {/* Print button */}
          <button
            onClick={onPrint}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-[10px] text-xs font-bold cursor-pointer transition active:scale-95 shadow-sm"
          >
            <Printer size={12} className="text-slate-400" />
            <span>{isRtl ? "طباعة" : "Print"}</span>
          </button>
        </div>

      </div>

    </header>
  );
}
