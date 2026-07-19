import React from "react";
import { ResumeData } from "../../types";
import { 
  Settings, Check, Globe, Eye
} from "lucide-react";

interface SettingsEditorProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  isRtl: boolean;
}

export default function SettingsEditor({
  data,
  onChange,
  isRtl
}: SettingsEditorProps) {
  const updateTitle = (val: string) => {
    onChange({
      ...data,
      title: val,
      updatedAt: Date.now()
    });
  };

  const updateLanguage = (lang: "ar" | "en") => {
    onChange({
      ...data,
      language: lang,
      updatedAt: Date.now()
    });
  };

  const updateShowPhoto = (checked: boolean) => {
    onChange({
      ...data,
      personal: {
        ...data.personal,
        showPhoto: checked
      },
      updatedAt: Date.now()
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
          <Settings className="text-sky-400" size={18} />
          {isRtl ? "إعدادات المستند والخيارات" : "Document Settings"}
        </h2>
        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
          {isRtl ? "اضبط لغة السيرة الذاتية، التسمية الداخلية وإعدادات الطباعة" : "Configure document title, output language, and print settings"}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-4 space-y-4 shadow-sm">
        {/* Internal Title */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isRtl ? "عنوان السيرة الذاتية الداخلي (للتنظيم)" : "Internal Resume Label (Organization)"}
          </label>
          <input
            type="text"
            value={data.title}
            onChange={(e) => updateTitle(e.target.value)}
            className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
            placeholder={isRtl ? "مثال: سيرة مهندس برمجيات" : "e.g., Software Engineer Resume"}
          />
        </div>

        {/* Language Selection */}
        <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800">
          <div className="space-y-0.5">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">{isRtl ? "لغة المستند والاتجاه" : "Document Language & Direction"}</h4>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">{isRtl ? "تبديل المحاذاة واتجاه النص بالكامل" : "Toggle global document alignment and flow"}</p>
          </div>
          <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-[10px] border border-slate-200/50 dark:border-slate-700/50">
            <button
              onClick={() => updateLanguage("ar")}
              className={`px-3.5 py-1 text-xs font-bold rounded-[8px] transition-all duration-150 cursor-pointer ${data.language === "ar" ? "bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm" : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"}`}
            >
              عربي
            </button>
            <button
              onClick={() => updateLanguage("en")}
              className={`px-3.5 py-1 text-xs font-bold rounded-[8px] transition-all duration-150 cursor-pointer ${data.language === "en" ? "bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm" : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"}`}
            >
              English
            </button>
          </div>
        </div>

        {/* Profile Photo Toggle */}
        <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800">
          <div className="space-y-0.5">
            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">{isRtl ? "إظهار الصورة الشخصية" : "Show Profile Picture"}</h4>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">{isRtl ? "تفعيل أو تعطيل ظهور صورتك على السيرة المطبوعة" : "Show or hide your profile photo on the printed A4 template"}</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer select-none">
            <input 
              type="checkbox" 
              checked={data.personal.showPhoto !== false}
              onChange={(e) => updateShowPhoto(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:after:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-400"></div>
          </label>
        </div>
      </div>
    </div>
  );
}
