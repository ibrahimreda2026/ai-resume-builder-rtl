import React, { useState } from "react";
import { ResumeData } from "../../types";
import { 
  Code, User, Plus, X, Sparkles, Check, Edit2
} from "lucide-react";

interface SkillsEditorProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  isRtl: boolean;
}

export default function SkillsEditor({
  data,
  onChange,
  isRtl
}: SkillsEditorProps) {
  const [newSkill, setNewSkill] = useState("");
  const [newTechSkill, setNewTechSkill] = useState("");
  const [editingIndex, setEditingIndex] = useState<{ type: "soft" | "hard"; index: number } | null>(null);
  const [editingValue, setEditingValue] = useState("");

  const addSoftSkill = () => {
    const val = newSkill.trim();
    if (!val) return;
    if (data.skills.includes(val)) {
      setNewSkill("");
      return;
    }
    onChange({
      ...data,
      skills: [...data.skills, val],
      updatedAt: Date.now(),
    });
    setNewSkill("");
  };

  const addTechSkill = () => {
    const val = newTechSkill.trim();
    if (!val) return;
    if (data.technicalSkills.includes(val)) {
      setNewTechSkill("");
      return;
    }
    onChange({
      ...data,
      technicalSkills: [...data.technicalSkills, val],
      updatedAt: Date.now(),
    });
    setNewTechSkill("");
  };

  const removeSoftSkill = (index: number) => {
    onChange({
      ...data,
      skills: data.skills.filter((_, idx) => idx !== index),
      updatedAt: Date.now(),
    });
  };

  const removeTechSkill = (index: number) => {
    onChange({
      ...data,
      technicalSkills: data.technicalSkills.filter((_, idx) => idx !== index),
      updatedAt: Date.now(),
    });
  };

  const startEditing = (type: "soft" | "hard", index: number, value: string) => {
    setEditingIndex({ type, index });
    setEditingValue(value);
  };

  const saveEdit = () => {
    if (!editingIndex || !editingValue.trim()) return;
    const { type, index } = editingIndex;
    if (type === "soft") {
      const updated = [...data.skills];
      updated[index] = editingValue.trim();
      onChange({ ...data, skills: updated, updatedAt: Date.now() });
    } else {
      const updated = [...data.technicalSkills];
      updated[index] = editingValue.trim();
      onChange({ ...data, technicalSkills: updated, updatedAt: Date.now() });
    }
    setEditingIndex(null);
    setEditingValue("");
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
          <Code className="text-sky-400" size={18} />
          {isRtl ? "المهارات والخبرات التقنية" : "Skills & Competencies"}
        </h2>
        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
          {isRtl ? "أضف مهاراتك الناعمة والشخصية بالإضافة لمهاراتك الفنية والتقنية" : "Add both your interpersonal soft skills and hard technical competencies"}
        </p>
      </div>

      {/* 1. Technical Skills (Main body) */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-1.5">
          <Code size={14} className="text-sky-400" />
          {isRtl ? "المهارات التقنية والبرمجية (تظهر بالمنتصف)" : "Technical & Hard Skills"}
        </h3>

        <div className="flex gap-2">
          <input
            type="text"
            value={newTechSkill}
            onChange={(e) => setNewTechSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTechSkill();
              }
            }}
            className="flex-1 h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
            placeholder={isRtl ? "مثال: React.js، Node.js، Docker..." : "e.g., React.js, Node.js, Docker..."}
          />
          <button
            onClick={addTechSkill}
            className="px-4 py-1.5 bg-sky-400 hover:bg-sky-500 text-white rounded-[10px] text-xs font-bold transition shadow-sm shadow-sky-400/20"
          >
            {isRtl ? "إضافة" : "Add"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 p-3 bg-slate-50/50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 min-h-12 items-center">
          {data.technicalSkills.map((tech, idx) => {
            const isEditing = editingIndex?.type === "hard" && editingIndex?.index === idx;
            return (
              <div
                key={idx}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-[8px] border border-slate-200/80 dark:border-slate-700 shadow-sm hover:border-sky-300 transition-all duration-150"
              >
                {isEditing ? (
                  <input
                    type="text"
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                    className="text-xs font-medium focus:outline-none bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 px-1 rounded border border-slate-300 dark:border-slate-600 w-24"
                    autoFocus
                  />
                ) : (
                  <span
                    onDoubleClick={() => startEditing("hard", idx, tech)}
                    className="text-xs font-semibold cursor-pointer"
                    title={isRtl ? "انقر مرتين للتعديل" : "Double click to edit"}
                  >
                    {tech}
                  </span>
                )}
                
                <div className="flex items-center gap-1">
                  {isEditing ? (
                    <button onClick={saveEdit} className="text-emerald-500 hover:text-emerald-700 font-bold text-xs"><Check size={12} /></button>
                  ) : (
                    <button onClick={() => startEditing("hard", idx, tech)} className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition"><Edit2 size={10} /></button>
                  )}
                  <button
                    onClick={() => removeTechSkill(idx)}
                    className="text-slate-400 dark:text-slate-500 hover:text-rose-500 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 p-0.5 transition"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>
            );
          })}
          {data.technicalSkills.length === 0 && (
            <span className="text-xs text-slate-400 dark:text-slate-500 italic py-1">{isRtl ? "لا يوجد مهارات مضافة حالياً." : "No hard skills added yet."}</span>
          )}
        </div>
      </div>

      {/* 2. Soft/Personal Skills (Sidebar) */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 space-y-3 shadow-sm">
        <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-1.5">
          <User size={14} className="text-sky-400" />
          {isRtl ? "المهارات الشخصية والناعمة (تظهر بالعمود الجانبي)" : "Soft & Personal Skills"}
        </h3>

        <div className="flex gap-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSoftSkill();
              }
            }}
            className="flex-1 h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
            placeholder={isRtl ? "مثال: العمل الجماعي، حل المشكلات..." : "e.g., Teamwork, Problem Solving..."}
          />
          <button
            onClick={addSoftSkill}
            className="px-4 py-1.5 bg-sky-400 hover:bg-sky-500 text-white rounded-[10px] text-xs font-bold transition shadow-sm shadow-sky-400/20"
          >
            {isRtl ? "إضافة" : "Add"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 p-3 bg-slate-50/50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800 min-h-12 items-center">
          {data.skills.map((skill, idx) => {
            const isEditing = editingIndex?.type === "soft" && editingIndex?.index === idx;
            return (
              <div
                key={idx}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-[8px] border border-slate-200/80 dark:border-slate-700 shadow-sm hover:border-sky-300 transition-all duration-150"
              >
                {isEditing ? (
                  <input
                    type="text"
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                    className="text-xs font-medium focus:outline-none bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 px-1 rounded border border-slate-300 dark:border-slate-600 w-24"
                    autoFocus
                  />
                ) : (
                  <span
                    onDoubleClick={() => startEditing("soft", idx, skill)}
                    className="text-xs font-semibold cursor-pointer"
                    title={isRtl ? "انقر مرتين للتعديل" : "Double click to edit"}
                  >
                    {skill}
                  </span>
                )}
                
                <div className="flex items-center gap-1">
                  {isEditing ? (
                    <button onClick={saveEdit} className="text-emerald-500 hover:text-emerald-700 font-bold text-xs"><Check size={12} /></button>
                  ) : (
                    <button onClick={() => startEditing("soft", idx, skill)} className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition"><Edit2 size={10} /></button>
                  )}
                  <button
                    onClick={() => removeSoftSkill(idx)}
                    className="text-slate-400 dark:text-slate-500 hover:text-rose-500 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 p-0.5 transition"
                  >
                    <X size={12} />
                  </button>
                </div>
              </div>
            );
          })}
          {data.skills.length === 0 && (
            <span className="text-xs text-slate-400 dark:text-slate-500 italic py-1">{isRtl ? "لا يوجد مهارات مضافة حالياً." : "No soft skills added yet."}</span>
          )}
        </div>
      </div>
    </div>
  );
}
