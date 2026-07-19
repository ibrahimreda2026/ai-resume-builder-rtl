import React, { useState } from "react";
import { ResumeData, EducationItem } from "../../types";
import { 
  GraduationCap, Plus, Trash2, Edit2, Calendar, MapPin, ArrowLeft
} from "lucide-react";

interface EducationEditorProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  isRtl: boolean;
}

export default function EducationEditor({
  data,
  onChange,
  isRtl
}: EducationEditorProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const addEducation = () => {
    const newItem: EducationItem = {
      id: "edu-" + Math.random().toString(36).substring(2, 9),
      degree: "",
      institution: "",
      year: "",
      location: "",
    };
    onChange({
      ...data,
      education: [...data.education, newItem],
      updatedAt: Date.now(),
    });
    setEditingId(newItem.id);
  };

  const deleteEducation = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    onChange({
      ...data,
      education: data.education.filter((item) => item.id !== id),
      updatedAt: Date.now(),
    });
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const updateEducation = (id: string, field: keyof EducationItem, value: string) => {
    onChange({
      ...data,
      education: data.education.map((item) => 
        item.id === id ? { ...item, [field]: value } : item
      ),
      updatedAt: Date.now(),
    });
  };

  const currentEditingItem = data.education.find((item) => item.id === editingId);

  return (
    <div className="space-y-5">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <GraduationCap className="text-sky-400" size={18} />
            {isRtl ? "المؤهلات العلمية والدراسة" : "Education"}
          </h2>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
            {isRtl ? "أضف مؤهلاتك العلمية والدرجات الدراسية" : "Add your degrees, schools, and academic background"}
          </p>
        </div>
        {!editingId && (
          <button
            onClick={addEducation}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-sky-400 hover:bg-sky-500 text-white rounded-[10px] text-xs font-semibold cursor-pointer transition shadow-sm shadow-sky-400/20 active:scale-95"
          >
            <Plus size={14} />
            {isRtl ? "إضافة مؤهل" : "Add Education"}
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
            {isRtl ? "العودة لقائمة التعليم" : "Back to education list"}
          </button>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 space-y-4 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "الدرجة العلمية / التخصص" : "Degree / Field of Study"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.degree}
                  onChange={(e) => updateEducation(currentEditingItem.id, "degree", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder={isRtl ? "بكالوريوس في علوم الحاسب" : "Bachelor of Computer Science"}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "المدرسة / الجامعة" : "School / University"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.institution}
                  onChange={(e) => updateEducation(currentEditingItem.id, "institution", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder={isRtl ? "جامعة الملك سعود" : "King Saud University"}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "سنة الدراسة" : "Study Year / Period"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.year}
                  onChange={(e) => updateEducation(currentEditingItem.id, "year", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder="2015 - 2019"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "الموقع الجغرافي" : "Location"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.location || ""}
                  onChange={(e) => updateEducation(currentEditingItem.id, "location", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder={isRtl ? "الرياض" : "Riyadh"}
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end border-t border-slate-50 dark:border-slate-800 pt-3">
              <button
                onClick={() => deleteEducation(currentEditingItem.id)}
                className="px-3.5 py-1.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-[10px] text-xs font-semibold transition"
              >
                {isRtl ? "حذف بالكامل" : "Delete Item"}
              </button>
              <button
                onClick={() => setEditingId(null)}
                className="px-5 py-1.5 bg-sky-400 hover:bg-sky-500 text-white rounded-[10px] text-xs font-bold transition shadow-sm shadow-sky-400/20"
                type="button"
              >
                {isRtl ? "حفظ واعتماد" : "Apply & Save"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {data.education.map((item) => (
            <div
              key={item.id}
              onClick={() => setEditingId(item.id)}
              className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-sky-400 dark:hover:border-sky-500 hover:shadow-md transition-all duration-200 cursor-pointer flex justify-between items-center group"
            >
              <div className="space-y-1.5 flex-1 pr-4">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">{item.degree || (isRtl ? "مؤهل غير محدد" : "Untitled Degree")}</span>
                  {item.institution && (
                    <span className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md font-semibold">
                      {item.institution}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 dark:text-slate-500">
                  {item.year && (
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {item.year}
                    </span>
                  )}
                  {item.location && (
                    <span className="flex items-center gap-1">
                      <MapPin size={12} />
                      {item.location}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex gap-1.5 z-10 no-print">
                <button
                  onClick={(e) => { e.stopPropagation(); setEditingId(item.id); }}
                  className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 rounded-[8px] transition cursor-pointer"
                >
                  <Edit2 size={13} />
                </button>
                <button
                  onClick={(e) => deleteEducation(item.id, e)}
                  className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-[8px] transition cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}

          {data.education.length === 0 && (
            <div className="p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 dark:text-slate-500 space-y-2">
              <p className="text-xs">{isRtl ? "لم يتم إضافة أي مؤهلات تعليمية بعد." : "No education entries added yet."}</p>
              <button
                onClick={addEducation}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 dark:bg-sky-950/40 text-sky-500 dark:text-sky-400 rounded-[10px] text-xs font-semibold hover:bg-sky-100 dark:hover:bg-sky-900/80 transition cursor-pointer"
              >
                <Plus size={13} />
                {isRtl ? "إضافة المؤهل الأول" : "Add first education"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
