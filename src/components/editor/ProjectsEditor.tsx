import React, { useState } from "react";
import { ResumeData, ExperienceItem } from "../../types";
import { 
  FolderGit2, Plus, Sparkles, ArrowRight, Code
} from "lucide-react";

interface ProjectsEditorProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  isRtl: boolean;
  onNavigateToSection: (section: string) => void;
}

export default function ProjectsEditor({
  data,
  onChange,
  isRtl,
  onNavigateToSection
}: ProjectsEditorProps) {
  const [projectTitle, setProjectTitle] = useState("");
  const [techUsed, setTechUsed] = useState("");

  const handleCreateProjectAsExperience = () => {
    const title = projectTitle.trim() || (isRtl ? "مشروع تخرج" : "Independent Project");
    const tech = techUsed.trim() ? ` (${techUsed.trim()})` : "";
    
    const newProjectExp: ExperienceItem = {
      id: "exp-" + Math.random().toString(36).substring(2, 9),
      role: `${title}${tech}`,
      company: isRtl ? "مشروع شخصي / مستقل" : "Personal / Independent Project",
      period: "",
      location: "",
      description: isRtl 
        ? "- صممت وطورت الحل البرمجي المتكامل لحل مشكلة محددة.\n- استخدمت أفضل الممارسات البرمجية والتقنيات الحديثة.\n- نشرت المشروع بنجاح وحققت أداء وموثوقية عالية."
        : "- Designed and architected the full-stack system solving a real-world user pain point.\n- Adopted software engineering best practices, version control, and modular structure.\n- Successfully deployed the live application with high reliability and clean performance.",
    };

    onChange({
      ...data,
      experience: [...data.experience, newProjectExp],
      updatedAt: Date.now(),
    });

    setProjectTitle("");
    setTechUsed("");
    onNavigateToSection("experience");
  };

  return (
    <div className="space-y-5">
      {/* Title */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
          <FolderGit2 className="text-sky-400" size={18} />
          {isRtl ? "المشاريع البرمجية والشخصية" : "Projects & Portfolios"}
        </h2>
        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
          {isRtl ? "أفضل طريقة لعرض مشاريعك هي دمجها كخبرات مهنية مستقلة ومميزة" : "Optimize how recruiters view your personal and independent engineering projects"}
        </p>
      </div>

      {/* Guide Card */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-850 text-white rounded-xl p-4 shadow-xl border border-slate-800 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="text-sky-400 animate-pulse" size={16} />
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
            {isRtl ? "نصيحة خبراء التوظيف" : "Recruiter Best Practice"}
          </span>
        </div>
        
        <p className="text-xs text-slate-300 leading-relaxed">
          {isRtl 
            ? "يقوم مسؤولو التوظيف وأنظمة الفرز التلقائي (ATS) بفحص السير الذاتية بحثاً عن الخبرات العملية المباشرة. لعرض مشاريعك بأقوى تأثير، نوصي بشدة بإضافتها كإدخالات في قسم 'الخبرات والمسيرة المهنية' مع تحديد المسمى كـ 'مشروع مستقل' أو 'مشروع تخرج'."
            : "Recruiters and ATS scanners prioritize structured timeline-based experience. To display your personal projects with the highest impact, our expert system integrates them into your 'Work Experience' timeline so they are indexed perfectly."}
        </p>
      </div>

      {/* Interactive Project Creator */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 space-y-4 shadow-sm">
        <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-2">
          <Code size={14} className="text-sky-400" />
          {isRtl ? "مولد المشاريع السريع" : "Quick Project Creator"}
        </h3>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isRtl ? "اسم المشروع" : "Project Name"}
            </label>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
              placeholder={isRtl ? "مثال: متجر إلكتروني متكامل" : "e.g., E-commerce Full-Stack Platform"}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isRtl ? "التقنيات المستخدمة (اختياري)" : "Technologies Used (Optional)"}
            </label>
            <input
              type="text"
              value={techUsed}
              onChange={(e) => setTechUsed(e.target.value)}
              className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
              placeholder={isRtl ? "مثال: React, Next.js, Node.js" : "e.g., React, Next.js, Node.js"}
            />
          </div>

          <button
            onClick={handleCreateProjectAsExperience}
            className="w-full h-10 bg-sky-400 hover:bg-sky-500 text-white rounded-[10px] text-xs font-bold transition shadow-sm shadow-sky-400/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus size={14} />
            <span>{isRtl ? "إضافة المشروع كخبرة مهنية فوراً" : "Add Project as Work Experience Entry"}</span>
            <ArrowRight size={14} className={isRtl ? "rotate-180" : ""} />
          </button>
        </div>
      </div>
    </div>
  );
}
