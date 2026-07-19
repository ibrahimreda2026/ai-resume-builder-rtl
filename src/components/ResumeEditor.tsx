import React, { useState } from "react";
import { ResumeData } from "../types";
import { 
  User, Briefcase, GraduationCap, Code, Globe, Award, Shield, FolderGit2, Settings as SettingsIcon,
  ChevronLeft, ChevronRight, Sparkles, Check, Loader2, ArrowLeftRight
} from "lucide-react";

import PersonalEditor from "./editor/PersonalEditor";
import ExperienceEditor from "./editor/ExperienceEditor";
import EducationEditor from "./editor/EducationEditor";
import SkillsEditor from "./editor/SkillsEditor";
import CoursesEditor from "./editor/CoursesEditor";
import LanguagesEditor from "./editor/LanguagesEditor";
import ProjectsEditor from "./editor/ProjectsEditor";
import SettingsEditor from "./editor/SettingsEditor";

interface ResumeEditorProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  saveStatus?: "saved" | "saving" | "idle";
}

export default function ResumeEditor({
  data,
  onChange,
  saveStatus = "saved"
}: ResumeEditorProps) {
  const isRtl = data.language === "ar";
  
  // Dashboard Navigation States
  const [activeSection, setActiveSection] = useState<string>("personal");
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  // AI Assistant States
  const [loadingAI, setLoadingAI] = useState<Record<string, boolean>>({});
  const [aiResponseText, setAiResponseText] = useState<string | null>(null);

  // Sidebar Menu Items
  const menuItems = [
    { id: "personal", label: isRtl ? "البيانات الشخصية" : "Personal Info", icon: User },
    { id: "experience", label: isRtl ? "الخبرات والعمل" : "Work Experience", icon: Briefcase },
    { id: "education", label: isRtl ? "المؤهلات التعليمية" : "Education", icon: GraduationCap },
    { id: "skills", label: isRtl ? "المهارات والقدرات" : "Skills", icon: Code },
    { id: "languages", label: isRtl ? "اللغات" : "Languages", icon: Globe },
    { id: "courses", label: isRtl ? "الدورات التدريبية" : "Training Courses", icon: Award },
    { id: "certifications", label: isRtl ? "الشهادات والاعتمادات" : "Certifications", icon: Shield },
    { id: "projects", label: isRtl ? "المشاريع الشخصية" : "Projects", icon: FolderGit2 },
    { id: "settings", label: isRtl ? "إعدادات السيرة" : "Settings", icon: SettingsIcon },
  ];

  // AI Actions: Generate summary based on Job Title & Skills
  const handleGenerateAiSummary = async () => {
    if (!data.personal.jobTitle) {
      setAiResponseText(
        isRtl 
          ? "الرجاء كتابة المسمى الوظيفي أولاً للحصول على الملخص المناسب." 
          : "Please write a Job Title first to generate a professional summary."
      );
      return;
    }

    setLoadingAI(prev => ({ ...prev, summary: true }));
    setAiResponseText(null);

    try {
      const response = await fetch("/api/ai/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: data.personal.jobTitle,
          skills: data.technicalSkills,
          language: data.language,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate summary");
      }

      const resData = await response.json();
      if (resData.text) {
        setAiResponseText(resData.text);
      }
    } catch (err: any) {
      setAiResponseText(
        isRtl 
          ? `فشل التوليد: ${err.message || "تأكد من إعداد مفتاح GEMINI_API_KEY بشكل صحيح."}`
          : `Generation failed: ${err.message || "Make sure GEMINI_API_KEY is properly set up."}`
      );
    } finally {
      setLoadingAI(prev => ({ ...prev, summary: false }));
    }
  };

  // AI Actions: Improve wording for a specific experience entry
  const handleImproveExperience = async (id: string, currentText: string, field: "experience" | "education") => {
    if (!currentText.trim()) return;
    setLoadingAI(prev => ({ ...prev, [`improve-${id}`]: true }));
    setAiResponseText(null);

    const expItem = data.experience.find(e => e.id === id);
    const role = expItem?.role || data.personal.jobTitle || "";

    try {
      const response = await fetch("/api/ai/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: currentText,
          language: data.language,
          role: role,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to improve");
      }

      const resData = await response.json();
      if (resData.text) {
        onChange({
          ...data,
          experience: data.experience.map(e => 
            e.id === id ? { ...e, description: resData.text } : e
          ),
          updatedAt: Date.now()
        });
      }
    } catch (err: any) {
      setAiResponseText(err.message || "AI Enhancement failed.");
    } finally {
      setLoadingAI(prev => ({ ...prev, [`improve-${id}`]: false }));
    }
  };

  // AI Actions: Translate text for a specific experience entry
  const handleTranslateExperience = async (id: string, currentText: string, field: "experience" | "education") => {
    if (!currentText.trim()) return;
    setLoadingAI(prev => ({ ...prev, [`translate-${id}`]: true }));
    setAiResponseText(null);

    try {
      const response = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: currentText,
          targetLanguage: data.language,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to translate");
      }

      const resData = await response.json();
      if (resData.text) {
        onChange({
          ...data,
          experience: data.experience.map(e => 
            e.id === id ? { ...e, description: resData.text } : e
          ),
          updatedAt: Date.now()
        });
      }
    } catch (err: any) {
      setAiResponseText(err.message || "AI Translation failed.");
    } finally {
      setLoadingAI(prev => ({ ...prev, [`translate-${id}`]: false }));
    }
  };

  return (
    <div className="w-full h-full flex overflow-hidden bg-slate-50 dark:bg-slate-950 no-print" dir={isRtl ? "rtl" : "ltr"}>
      
      {/* 1. Left Sidebar Navigation */}
      <aside 
        className={`h-full flex flex-col bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 select-none transition-all duration-300 relative z-20 shrink-0 ${
          isRtl ? "border-l" : "border-r"
        } ${sidebarCollapsed ? "w-18" : "w-60"}`}
      >
        {/* Workspace Brand Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 bg-sky-400 rounded-lg flex items-center justify-center text-white font-black text-md shadow-sm">
                R
              </div>
              <div>
                <h4 className="text-[10px] font-bold text-slate-800 dark:text-slate-200 tracking-wide uppercase leading-none">
                  {isRtl ? "قسم التحرير" : "EDITOR WORKSPACE"}
                </h4>
                <p className="text-[9px] text-slate-400 dark:text-slate-500 font-bold mt-1 leading-none">
                  {isRtl ? "تعديل فوري وسلس" : "Premium Flow Control"}
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto w-7 h-7 bg-sky-400 rounded-lg flex items-center justify-center text-white font-black text-md shadow-sm">
              R
            </div>
          )}
        </div>

        {/* Menu Items List */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] text-[11px] font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-sky-50 dark:bg-sky-950/40 text-sky-500 shadow-sm border border-sky-100/50 dark:border-sky-500/20"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50/50 dark:hover:bg-slate-850/30"
                } ${sidebarCollapsed ? "justify-center" : ""}`}
                title={item.label}
              >
                <IconComponent 
                  size={14} 
                  className={`shrink-0 ${isActive ? "text-sky-500" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300"}`} 
                />
                {!sidebarCollapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Toggle Collapse Bar */}
        <div className="p-2 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-full py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 rounded-[10px] flex items-center justify-center gap-2 cursor-pointer transition text-[11px] font-bold shadow-inner"
          >
            {sidebarCollapsed ? (
              isRtl ? <ChevronLeft size={14} /> : <ChevronRight size={14} />
            ) : (
              <>
                {isRtl ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
                <span>{isRtl ? "طي القائمة" : "Collapse Sidebar"}</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <main className="flex-1 h-full overflow-y-auto bg-[#F8FAFC] dark:bg-slate-950 p-4 md:p-8 relative">
        
        <div className="max-w-[840px] mx-auto w-full space-y-5 pb-8">
          
          {/* Quick Saving & Status Bar */}
          <div className="flex justify-between items-center bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-2.5 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {isRtl ? `تعديل سيرة: ${data.title}` : `Workspace: ${data.title}`}
              </span>
            </div>

            {/* Autosave Indicator */}
            <div className="flex items-center gap-1.5 text-xs font-bold select-none">
              {saveStatus === "saving" ? (
                <span className="text-amber-500 flex items-center gap-1">
                  <Loader2 size={12} className="animate-spin text-amber-500" />
                  {isRtl ? "جاري الحفظ..." : "Saving..."}
                </span>
              ) : (
                <span className="text-emerald-500 flex items-center gap-1">
                  <Check size={12} className="stroke-[3]" />
                  {isRtl ? "تم الحفظ تلقائياً" : "✓ Saved"}
                </span>
              )}
            </div>
          </div>

          {/* AI Response Overlay / Box */}
          {aiResponseText && (
            <div className="p-4 bg-sky-50 dark:bg-sky-950/20 border border-sky-100/50 dark:border-sky-500/10 rounded-xl text-slate-700 dark:text-slate-300 relative">
              <div className="flex items-center gap-2 border-b border-sky-100/50 dark:border-sky-500/10 pb-2 mb-3">
                <Sparkles size={14} className="text-sky-500 animate-pulse" />
                <span className="text-xs font-black uppercase text-sky-500 tracking-wider">
                  {isRtl ? "مساعد السيرة الذاتية الذكي" : "AI Resume Assistant Response"}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{aiResponseText}</p>
              
              <div className="flex justify-end gap-2 mt-3 pt-2 border-t border-sky-100/30 dark:border-sky-500/10">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(aiResponseText);
                    alert(isRtl ? "تم نسخ النص!" : "Copied to clipboard!");
                  }}
                  className="px-3 py-1.5 bg-white dark:bg-slate-850 border border-sky-200 dark:border-sky-800 text-sky-500 rounded-[10px] text-[10px] font-bold hover:bg-sky-50 dark:hover:bg-sky-900/20 transition cursor-pointer shadow-sm"
                >
                  {isRtl ? "نسخ النص" : "Copy Text"}
                </button>
                <button
                  onClick={() => setAiResponseText(null)}
                  className="px-3 py-1.5 bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-300 rounded-[10px] text-[10px] font-bold hover:bg-sky-200 dark:hover:bg-sky-900/50 transition cursor-pointer"
                >
                  {isRtl ? "إغلاق" : "Dismiss"}
                </button>
              </div>
            </div>
          )}

          {/* 3. Section Render Engine */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-[14px] p-5 shadow-sm">
            {activeSection === "personal" && (
              <PersonalEditor 
                data={data}
                onChange={onChange}
                isRtl={isRtl}
                generateAiSummary={handleGenerateAiSummary}
                loadingSummary={!!loadingAI.summary}
              />
            )}

            {activeSection === "experience" && (
              <ExperienceEditor 
                data={data}
                onChange={onChange}
                isRtl={isRtl}
                onImproveText={handleImproveExperience}
                onTranslateText={handleTranslateExperience}
                aiLoadingMap={loadingAI}
              />
            )}

            {activeSection === "education" && (
              <EducationEditor 
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
            )}

            {activeSection === "skills" && (
              <SkillsEditor 
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
            )}

            {activeSection === "languages" && (
              <LanguagesEditor 
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
            )}

            {activeSection === "courses" && (
              <CoursesEditor 
                data={data}
                onChange={onChange}
                isRtl={isRtl}
                isCert={false}
              />
            )}

            {activeSection === "certifications" && (
              <CoursesEditor 
                data={data}
                onChange={onChange}
                isRtl={isRtl}
                isCert={true}
              />
            )}

            {activeSection === "projects" && (
              <ProjectsEditor 
                data={data}
                onChange={onChange}
                isRtl={isRtl}
                onNavigateToSection={setActiveSection}
              />
            )}

            {activeSection === "settings" && (
              <SettingsEditor 
                data={data}
                onChange={onChange}
                isRtl={isRtl}
              />
            )}
          </div>

        </div>
      </main>

    </div>
  );
}
