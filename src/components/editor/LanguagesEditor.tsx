import React, { useState } from "react";
import { ResumeData, LanguageItem } from "../../types";
import { 
  Languages, Plus, Trash2, Edit2, Check, ArrowLeft, Globe
} from "lucide-react";

interface LanguagesEditorProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  isRtl: boolean;
}

export default function LanguagesEditor({
  data,
  onChange,
  isRtl
}: LanguagesEditorProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const addLanguage = () => {
    const newItem: LanguageItem = {
      id: "lang-" + Math.random().toString(36).substring(2, 9),
      name: "",
      level: "",
    };
    onChange({
      ...data,
      languages: [...data.languages, newItem],
      updatedAt: Date.now(),
    });
    setEditingId(newItem.id);
  };

  const deleteLanguage = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    onChange({
      ...data,
      languages: data.languages.filter((item) => item.id !== id),
      updatedAt: Date.now(),
    });
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const updateLanguage = (id: string, field: keyof LanguageItem, value: string) => {
    onChange({
      ...data,
      languages: data.languages.map((item) => 
        item.id === id ? { ...item, [field]: value } : item
      ),
      updatedAt: Date.now(),
    });
  };

  const currentEditingItem = data.languages.find((item) => item.id === editingId);

  return (
    <div className="space-y-5">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Globe className="text-sky-400" size={18} />
            {isRtl ? "اللغات ومستوى الإتقان" : "Languages"}
          </h2>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
            {isRtl ? "أضف اللغات التي تتقنها ومستوى مهاراتك بها" : "Add the languages you speak and your proficiency level"}
          </p>
        </div>
        {!editingId && (
          <button
            onClick={addLanguage}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-sky-400 hover:bg-sky-500 text-white rounded-[10px] text-xs font-semibold cursor-pointer transition shadow-sm shadow-sky-400/20 active:scale-95"
          >
            <Plus size={14} />
            {isRtl ? "إضافة لغة" : "Add Language"}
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
            {isRtl ? "العودة لقائمة اللغات" : "Back to languages list"}
          </button>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 space-y-4 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "اللغة" : "Language Name"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.name}
                  onChange={(e) => updateLanguage(currentEditingItem.id, "name", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder={isRtl ? "مثال: الإنجليزية" : "e.g., English"}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {isRtl ? "مستوى الإتقان" : "Proficiency Level"}
                </label>
                <input
                  type="text"
                  value={currentEditingItem.level}
                  onChange={(e) => updateLanguage(currentEditingItem.id, "level", e.target.value)}
                  className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
                  placeholder={isRtl ? "مثال: ممتار، اللغة الأم، متوسط" : "e.g., Native, Fluent, Intermediate"}
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end border-t border-slate-50 dark:border-slate-800 pt-3">
              <button
                onClick={() => deleteLanguage(currentEditingItem.id)}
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
          {data.languages.map((item) => (
            <div
              key={item.id}
              onClick={() => setEditingId(item.id)}
              className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-sky-400 dark:hover:border-sky-500 hover:shadow-md transition-all duration-200 cursor-pointer flex justify-between items-center group"
            >
              <div className="space-y-1.5 flex-1 pr-4">
                <span className="font-bold text-slate-800 dark:text-slate-100 text-sm block">{item.name || (isRtl ? "لغة غير محددة" : "Untitled Language")}</span>
                {item.level && (
                  <span className="text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md font-bold inline-block mt-1">
                    {item.level}
                  </span>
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
                  onClick={(e) => deleteLanguage(item.id, e)}
                  className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-[8px] transition cursor-pointer"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}

          {data.languages.length === 0 && (
            <div className="p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 dark:text-slate-500 space-y-2">
              <p className="text-xs">{isRtl ? "لم يتم إضافة أي لغات بعد." : "No languages added yet."}</p>
              <button
                onClick={addLanguage}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-50 dark:bg-sky-950/40 text-sky-500 dark:text-sky-400 rounded-[10px] text-xs font-semibold hover:bg-sky-100 dark:hover:bg-sky-900/80 transition cursor-pointer"
              >
                <Plus size={13} />
                {isRtl ? "إضافة لغة أولى" : "Add first language"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
