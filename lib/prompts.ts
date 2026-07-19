export function getSummaryPrompt(jobTitle: string, skills: string[], language: "ar" | "en"): string {
  if (language === "ar") {
    return `اكتب ملخصاً مهنياً موجزاً واحترافياً (يتراوح بين 3 إلى 4 أسطر) لملف سيرة ذاتية.
الوظيفة: ${jobTitle}
المهارات المراد تضمينها (إن وجدت): ${skills && skills.length > 0 ? skills.join("، ") : "لا يوجد"}
اكتب النص باللغة العربية بأسلوب احترافي وجذاب ومناسب للشركات الكبرى. لا تكتب أي مقدمات أو هوامش، فقط اكتب الملخص مباشرة.`;
  } else {
    return `Write a professional, concise summary/objective (3 to 4 lines) for a resume.
Job Title: ${jobTitle}
Skills to include (if any): ${skills && skills.length > 0 ? skills.join(", ") : "None"}
Write in English in a highly professional, result-oriented, and corporate tone. Do not write any intro or outro, output only the resume summary text directly.`;
  }
}

export function getImprovePrompt(text: string, role: string, language: "ar" | "en"): string {
  if (language === "ar") {
    return `قم بتحسين صياغة المهام والمسؤوليات المهنية التالية لتكون أكثر قوة وتأثيراً واحترافية في السيرة الذاتية. استخدم نقاطاً واضحة (Bullet points) تبدأ بأفعال قوية وموجهة نحو الإنجازات (مثال: تطوير، تحسين، قيادة).
المنصب الحالي: ${role || "موظف"}
المهام والمسؤوليات الحالية:
${text}

قم بإعادة صياغتها باللغة العربية باحترافية تامة. أخرج النص المحسن مباشرة بدون تعليق أو عنوان إضافي وبدون علامات تنصيص.`;
  } else {
    return `Enhance the following job duties and achievements to sound more professional, impactful, and results-oriented for a resume. Structure them as bullet points starting with strong action verbs (e.g., Developed, Optimized, Led, Engineered).
Role/Job Title: ${role || "Professional"}
Current description:
${text}

Provide the enhanced version in English directly. Do not include any chat commentary, intro, or quotation marks.`;
  }
}

export function getTranslatePrompt(text: string, targetLanguage: "ar" | "en"): string {
  if (targetLanguage === "ar") {
    return `ترجم النص التالي إلى لغة عربية فصحى احترافية ومناسبة تماماً للسير الذاتية المهنية. حافظ على الهيكل العام مثل النقاط (bullet points) والرموز.
النص الأصلي:
${text}

أخرج الترجمة العربية مباشرة بدون أي شروحات أو مقدمات.`;
  } else {
    return `Translate the following resume text into highly professional English, suitable for corporate hiring managers. Preserve the structure, such as bullet points and symbols.
Original text:
${text}

Output the English translation directly without any chat commentary or introductions.`;
  }
}
