import React, { useState } from "react";
import { ResumeData, CourseItem } from "../../types";
import { 
  Award, Plus, Trash2, Edit2, Check, Calendar, ArrowLeft, Shield
} from "lucide-react";

interface CoursesEditorProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  isRtl: boolean;
  isCert: boolean; // True if active section is Certifications
}

export default function CoursesEditor({
  data,
  onChange,
  isRtl,
  isCert
}: CoursesEditorProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const addCourse = () => {
    const newItem: CourseItem = {
      id: "course-" + Math.random().toString(36).substring(2, 9),
      title: "",
      year: "",
      provider: "",
    };
    onChange({
      ...data,
      courses: [...data.courses, newItem],
      updatedAt: Date.now(),
    });
    setEditingId(newItem.id);
  };

  const deleteCourse = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    onChange({
      ...data,
      courses: data.courses.filter((item) => item.id !== id),
      updatedAt: Date.now(),
    });
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const updateCourse = (id: string, field: keyof CourseItem, value: string) => {
    onChange({
      ...data,
      courses: data.courses.map((item) => 
        item.id === id ? { ...item, [field]: value } : item
      ),
      updatedAt: Date.now(),
    });
  };

  const currentEditingItem = data.courses.find((item) => item.id === editingId);

  return (
    <div className="space-y-5">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            {isCert ? <Shield className="text-sky-400" size={18} /> : <Award className="text-sky-400" size={18} />}
            {isCert 
              ? (isRtl ? "الشهادات والاعتمادات" : "Certifications")
              : (isRtl ? "الدورات والبرامج التدريبية" : "Training Courses")}
          </h2>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
            {isCert 
              ? (isRtl ? "أضف الشهادات المهنية، الاعتمادات والرخص الفنية" : "Add your professional credentials, licenses, and official certifications")
              : (isRtl ? "أضف الدورات التدريبية والتطويرية التي أتممتها" : "Add professional development programs and courses you've completed")}
          </p>
        </div>
        {!editingId && (
          <button
            onClick={addCourse}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-sky-400 hover:bg-sky-500 text-white rounded-[10px] text-xs font-semibold cursor-pointer transition shadow-sm shadow-sky-400/20 active:scale-95"
          >
            <Plus size={14} />
            {isCert ? (isRtl ? "إضافة شهادة" : "Add Certification") : (isRtl ? "إضافة دورة" : "Add Course")}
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
            {isCert 
              ? (isRtl ? "العودة لقائمة الشهادات" : "Back to certifications list")
              : (isRtl ? "العودة لقائمة الدورات" : "Back to courses list")}
          </button>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 space-y-4 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isCert 
                    ? (isRtl ? "اسم الشهادة المهنية" : "Certification Title / Name")
                    : (isRtl ? "عنوان البرنامج التدريبي" : "Course / Training Title")}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.title}
                  onChange={(e) => updateCourse(currentEditingItem.id, "title", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder={isCert 
                    ? (isRtl ? "مثال: شهادة ممارس إدارة مشاريع (PMP)" : "e.g., Project Management Professional (PMP)")
                    : (isRtl ? "مثال: تطوير تطبيقات الويب باستخدام React" : "e.g., React Web Development Bootcamp")}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "الجهة المانحة / المصدر" : "Issuer / Provider"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.provider}
                  onChange={(e) => updateCourse(currentEditingItem.id, "provider", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder={isCert ? "PMI" : "Udemy"}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "سنة الحصول عليها" : "Year"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.year}
                  onChange={(e) => updateCourse(currentEditingItem.id, "year", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder="2023"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end border-t border-slate-50 dark:border-slate-800 pt-3">
              <button
                onClick={() => deleteCourse(currentEditingItem.id)}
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
          {data.courses.map((item) => (
            <div
              key={item.id}
              onClick={() => setEditingId(item.id)}
              className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-sky-400 dark:hover:border-sky-500 hover:shadow-md transition-all duration-200 cursor-pointer flex justify-between items-center group"
            >
              <div className="space-y-1.5 flex-1 pr-4">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">{item.title || (isRtl ? "عنوان غير محدد" : "Untitled Entry")}</span>
                  {item.provider && (
                    <span className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md font-semibold">
                      {item.provider}
                    </span>
                  )}
                </div>
                {item.year && (
                  <div className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                    <Calendar size={12} />
                    {item.year}
                  </div>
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
                  onClick={(e) => deleteCourse(item.id, e)}
                  className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-[8px] transition cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}

          {data.courses.length === 0 && (
            <div className="p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 dark:text-slate-500 space-y-2">
              <p className="text-xs">
                {isCert 
                  ? (isRtl ? "لم يتم إضافة أي شهادات مهنية بعد." : "No certifications added yet.")
                  : (isRtl ? "لم يتم إضافة أي دورات تدريبية بعد." : "No training courses added yet.")}
              </p>
              <button
                onClick={addCourse}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 dark:bg-sky-950/40 text-sky-500 dark:text-sky-400 rounded-[10px] text-xs font-semibold hover:bg-sky-100 dark:hover:bg-sky-900/80 transition cursor-pointer"
              >
                <Plus size={13} />
                {isCert ? (isRtl ? "إضافة شهادة أولى" : "Add first certification") : (isRtl ? "إضافة دورة أولى" : "Add first course")}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
