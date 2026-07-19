import React, { useState } from "react";
import { ResumeData, ExperienceItem } from "../../types";
import { 
  Briefcase, Plus, Trash2, Edit2, Sparkles, Languages, Calendar, MapPin, ArrowLeft
} from "lucide-react";

interface ExperienceEditorProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  isRtl: boolean;
  onImproveText: (id: string, currentText: string, field: "experience" | "education") => void;
  onTranslateText: (id: string, currentText: string, field: "experience" | "education") => void;
  aiLoadingMap: Record<string, boolean>;
}

export default function ExperienceEditor({
  data,
  onChange,
  isRtl,
  onImproveText,
  onTranslateText,
  aiLoadingMap
}: ExperienceEditorProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const addExperience = () => {
    const newItem: ExperienceItem = {
      id: "exp-" + Math.random().toString(36).substring(2, 9),
      role: "",
      company: "",
      period: "",
      location: "",
      description: "",
    };
    onChange({
      ...data,
      experience: [...data.experience, newItem],
      updatedAt: Date.now(),
    });
    setEditingId(newItem.id);
  };

  const deleteExperience = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    onChange({
      ...data,
      experience: data.experience.filter((item) => item.id !== id),
      updatedAt: Date.now(),
    });
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const updateExperience = (id: string, field: keyof ExperienceItem, value: string) => {
    onChange({
      ...data,
      experience: data.experience.map((item) => 
        item.id === id ? { ...item, [field]: value } : item
      ),
      updatedAt: Date.now(),
    });
  };

  const currentEditingItem = data.experience.find((item) => item.id === editingId);

  return (
    <div className="space-y-5">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Briefcase className="text-sky-400" size={18} />
            {isRtl ? "الخبرات والمسيرة المهنية" : "Work Experience"}
          </h2>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
            {isRtl ? "أضف خبراتك المهنية، أدوارك وإنجازاتك السابقة" : "Add your professional roles, responsibilities, and key achievements"}
          </p>
        </div>
        {!editingId && (
          <button
            onClick={addExperience}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-sky-400 hover:bg-sky-500 text-white rounded-[10px] text-xs font-semibold cursor-pointer transition shadow-sm shadow-sky-400/20 active:scale-95"
          >
            <Plus size={14} />
            {isRtl ? "إضافة خبرة" : "Add Experience"}
          </button>
        )}
      </div>

      {/* Editor Screen vs List Screen */}
      {editingId && currentEditingItem ? (
        <div className="space-y-4">
          {/* Back to list bar */}
          <button
            onClick={() => setEditingId(null)}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition py-0.5"
          >
            <ArrowLeft size={14} />
            {isRtl ? "العودة لقائمة الخبرات" : "Back to experience list"}
          </button>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 space-y-4 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "المسمى الوظيفي" : "Role / Position"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.role}
                  onChange={(e) => updateExperience(currentEditingItem.id, "role", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder={isRtl ? "مثال: مبرمج ويب أول" : "e.g., Senior Web Developer"}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "الجهة / الشركة" : "Company / Organization"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.company}
                  onChange={(e) => updateExperience(currentEditingItem.id, "company", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder={isRtl ? "أرامكو السعودية" : "e.g., Saudi Aramco"}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "فترة العمل" : "Employment Period"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.period}
                  onChange={(e) => updateExperience(currentEditingItem.id, "period", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder={isRtl ? "يناير 2020 - الآن" : "e.g., January 2020 - Present"}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "الموقع الجغرافي" : "Location"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.location || ""}
                  onChange={(e) => updateExperience(currentEditingItem.id, "location", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder={isRtl ? "الرياض" : "e.g., Riyadh"}
                />
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {isRtl ? "الوصف والمسؤوليات والإنجازات" : "Responsibilities & Achievements"}
                  </label>
                  
                  {/* AI Quick Controls */}
                  <div className="flex gap-1.5 no-print">
                    <button
                      onClick={() => onImproveText(currentEditingItem.id, currentEditingItem.description, "experience")}
                      disabled={aiLoadingMap[`improve-${currentEditingItem.id}`]}
                      className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/50 text-sky-500 dark:text-sky-400 hover:bg-sky-100 dark:hover:bg-sky-900/80 rounded-[6px] transition cursor-pointer"
                      title={isRtl ? "تحسين الصياغة المهنية" : "Polish and improve wording with AI"}
                    >
                      <Sparkles size={11} className={aiLoadingMap[`improve-${currentEditingItem.id}`] ? "animate-spin" : ""} />
                      <span>{isRtl ? "تحسين الصياغة" : "Improve Text"}</span>
                    </button>
                    <button
                      onClick={() => onTranslateText(currentEditingItem.id, currentEditingItem.description, "experience")}
                      disabled={aiLoadingMap[`translate-${currentEditingItem.id}`]}
                      className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 text-indigo-500 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 rounded-[6px] transition cursor-pointer"
                      title={isRtl ? "ترجمة السيرة الذاتية" : "Translate and localize text with AI"}
                    >
                      <Languages size={11} className={aiLoadingMap[`translate-${currentEditingItem.id}`] ? "animate-spin" : ""} />
                      <span>{isRtl ? "ترجمة ذكية" : "Translate"}</span>
                    </button>
                  </div>
                </div>

                <textarea
                  value={currentEditingItem.description}
                  onChange={(e) => updateExperience(currentEditingItem.id, "description", e.target.value)}
                  className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm min-h-40"
                  placeholder={isRtl ? "اكتب تفاصيل مهامك وإنجازاتك مقسمة في نقاط..." : "Write your responsibilities and achievements in bullet points..."}
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end border-t border-slate-50 dark:border-slate-800 pt-3">
              <button
                onClick={() => deleteExperience(currentEditingItem.id)}
                className="px-3.5 py-1.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-[10px] text-xs font-semibold transition"
              >
                {isRtl ? "حذف بالكامل" : "Delete Item"}
              </button>
              <button
                onClick={() => setEditingId(null)}
                className="px-5 py-1.5 bg-sky-400 hover:bg-sky-500 text-white rounded-[10px] text-xs font-bold transition shadow-sm shadow-sky-400/20"
              >
                {isRtl ? "حفظ واعتماد" : "Apply & Save"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {data.experience.map((item) => (
            <div
              key={item.id}
              onClick={() => setEditingId(item.id)}
              className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-sky-400 dark:hover:border-sky-500 hover:shadow-md transition-all duration-200 cursor-pointer flex justify-between items-center group relative overflow-hidden"
            >
              <div className="space-y-1.5 flex-1 pr-4">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">{item.role || (isRtl ? "مسمى غير محدد" : "Untitled Role")}</span>
                  {item.company && (
                    <span className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md font-semibold">
                      {item.company}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 dark:text-slate-500">
                  {item.period && (
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {item.period}
                    </span>
                  )}
                  {item.location && (
                    <span className="flex items-center gap-1">
                      <MapPin size={12} />
                      {item.location}
                    </span>
                  )}
                </div>
                {item.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 max-w-2xl">
                    {item.description.replace(/^[-\s*•]+/gm, "")}
                  </p>
                )}
              </div>
              
              <div className="flex gap-1.5 z-10 no-print">
                <button
                  onClick={(e) => { e.stopPropagation(); setEditingId(item.id); }}
                  className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 rounded-[8px] transition cursor-pointer"
                >
                  <Edit2 size={13} />
                </button>
                <button
                  onClick={(e) => deleteExperience(item.id, e)}
                  className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-[8px] transition cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}

          {data.experience.length === 0 && (
            <div className="p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 dark:text-slate-500 space-y-2">
              <p className="text-xs">{isRtl ? "لم يتم إضافة أي خبرات بعد." : "No work experiences added yet."}</p>
              <button
                onClick={addExperience}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 dark:bg-sky-950/40 text-sky-500 dark:text-sky-400 rounded-[10px] text-xs font-semibold hover:bg-sky-100 dark:hover:bg-sky-900/80 transition cursor-pointer"
              >
                <Plus size={13} />
                {isRtl ? "إضافة الخبرة الأولى" : "Add first experience"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
