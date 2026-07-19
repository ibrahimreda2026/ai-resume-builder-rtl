export function getLocalFallbackSummary(jobTitle: string, skills: string[], language: "ar" | "en"): string {
  const skillsList = skills && skills.length > 0 ? skills.slice(0, 5).join(", ") : "";
  const skillsListAr = skills && skills.length > 0 ? skills.slice(0, 5).join("، ") : "";
  
  if (language === "ar") {
    const isTech = /برمج|مطور|مهندس|تقني|حاسوب|شبكات|موقع|ويب|software|developer|engineer|tech/i.test(jobTitle);
    const isBusiness = /تسويق|مبيعات|إدارة|أعمال|مالي|محاسب|marketing|sales|manager|business|finance/i.test(jobTitle);
    
    if (isTech) {
      return `مهندس برمجيات ومطور حلول تقنية شغوف بخبرة متميزة في ${jobTitle}. يمتلك مهارات استثنائية في ${skillsListAr ? skillsListAr : "تطوير الأنظمة وتصميم قواعد البيانات وبناء واجهات المستخدم والعمل ضمن منهجيات العمل الرشيقة"}. يسعى جاهداً لتقديم برمجيات عالية الجودة والأداء تسهم في تحقيق الأهداف الاستراتيجية للمؤسسة ورفع كفاءة العمل التقني الرقمي.`;
    } else if (isBusiness) {
      return `أخصائي إداري ومالي محترف متخصص في ${jobTitle} مع سجل حافل في زيادة المبيعات وتطوير الأعمال وإدارة الفرق بكفاءة عالية. متمكن من أدوات ${skillsListAr ? skillsListAr : "التحليل الاستراتيجي ووضع الميزانيات والتسويق الرقمي وإدارة علاقات العملاء"}. يتميز بالقدرة على قيادة المشاريع وحل المشكلات المعقدة لتحقيق نمو مستدام.`;
    } else {
      return `محترف متطلع وطموح في مجال ${jobTitle} بخبرة ممتازة وقدرة مثبتة على الإنجاز والابتكار وتطوير أساليب العمل. لديه مهارات قوية في ${skillsListAr ? skillsListAr : "التواصل الفعال وحل المشكلات وإدارة الوقت والتفاعل المثمر مع فرق العمل"}. يسعى لتوظيف خبراته في بيئة عمل ديناميكية لتحقيق التميز المؤسسي والتطور المهني الدائم.`;
    }
  } else {
    const isTech = /developer|engineer|coder|programmer|tech|system|network|web|data|software/i.test(jobTitle);
    const isBusiness = /marketing|sales|manager|business|finance|accountant|admin|lead/i.test(jobTitle);
    
    if (isTech) {
      return `Innovative and results-driven ${jobTitle} with extensive experience designing, deploying, and optimizing robust software systems. Highly skilled in ${skillsList ? skillsList : "full-stack development, architectural design, database optimization, and agile methodologies"}. Proven track record of translating complex product requirements into scalable, clean, and high-performance applications that enhance user experience and drive business goals.`;
    } else if (isBusiness) {
      return `Dynamic and strategic ${jobTitle} with a proven track record of driving operational excellence, marketing growth, and team performance. Proficient in ${skillsList ? skillsList : "strategic planning, financial analysis, business development, and client relationship management"}. Adept at leading cross-functional teams, identifying market opportunities, and executing high-impact initiatives to accelerate revenue and organizational success.`;
    } else {
      return `Dedicated and highly motivated ${jobTitle} with a strong foundation in professional execution, project coordination, and teamwork. Skilled in ${skillsList ? skillsList : "problem-solving, effective communication, project management, and data-driven decision-making"}. Eager to bring value, innovative perspectives, and operational efficiency to a collaborative environment to achieve stellar organizational outcomes.`;
    }
  }
}

export function getLocalFallbackImprove(text: string, role: string, language: "ar" | "en"): string {
  const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);
  const enhancedLines: string[] = [];
  
  // English action verbs to prepend or enhance
  const verbs = ["Spearheaded", "Optimized", "Engineered", "Implemented", "Designed", "Executed", "Collaborated on", "Enhanced", "Formulated", "Supervised"];
  // Arabic action verbs to prepend or enhance
  const verbsAr = ["قيادة وتوجيه", "تحسين وتطوير", "تصميم وبناء", "تنفيذ وتطبيق", "إدارة وتنسيق", "تعزيز ورفع كفاءة", "صياغة وتخطيط", "متابعة وإشراف"];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    // Remove existing bullets
    line = line.replace(/^[\s•\-*+0-9.)]+/, "").trim();
    if (!line) continue;

    if (language === "ar") {
      const verb = verbsAr[i % verbsAr.length];
      // Make sure it starts with a strong verb, if not already starting with one
      if (!line.startsWith("تطوير") && !line.startsWith("إدارة") && !line.startsWith("تحسين") && !line.startsWith("قيادة") && !line.startsWith("تصميم") && !line.startsWith("تنفيذ")) {
        enhancedLines.push(`• ${verb} ${line.charAt(0).toLowerCase() + line.slice(1)}`);
      } else {
        enhancedLines.push(`• ${line}`);
      }
    } else {
      const verb = verbs[i % verbs.length];
      // Check if it already starts with an action verb (ends with 'ed')
      const firstWord = line.split(" ")[0] || "";
      if (!firstWord.endsWith("ed") && !firstWord.endsWith("ing") && firstWord !== "Led" && firstWord !== "Built" && firstWord !== "Ran") {
        enhancedLines.push(`• ${verb} ${line.charAt(0).toLowerCase() + line.slice(1)}`);
      } else {
        enhancedLines.push(`• ${line}`);
      }
    }
  }

  if (enhancedLines.length === 0) {
    if (language === "ar") {
      return `• قيادة وتطوير المهام الرئيسية المرتبطة بـ ${role} بمهنية عالية.\n• تحسين أساليب العمل اليومية لزيادة الإنتاجية وضمان جودة المخرجات.\n• العمل المشترك مع أعضاء الفريق لتبادل الخبرات وتحقيق التميز الوظيفي.`;
    } else {
      return `• Spearheaded core initiatives and daily operations related to ${role}.\n• Optimized workflows and procedures to increase productivity and efficiency.\n• Collaborated closely with cross-functional teams to deliver high-quality project outcomes.`;
    }
  }

  return enhancedLines.join("\n");
}

export function getLocalFallbackTranslate(text: string, targetLanguage: "ar" | "en"): string {
  const dictionary: { [key: string]: string } = {
    "software engineer": "مهندس برمجيات",
    "software developer": "مطور برمجيات",
    "frontend developer": "مطور واجهات أمامية",
    "backend developer": "مطور واجهات خلفية",
    "full stack developer": "مطور ويب متكامل",
    "project manager": "مدير مشاريع",
    "marketing specialist": "أخصائي تسويق",
    "sales executive": "مسؤول مبيعات",
    "data analyst": "محلل بيانات",
    "graphic designer": "مصمم جرافيك",
    "human resources": "الموارد البشرية",
    "customer service": "خدمة العملاء",
    "developed": "طوّر",
    "managed": "أدار",
    "led": "قاد",
    "implemented": "نفّذ",
    "optimized": "حسّن",
    "designed": "صمّم",
    "created": "أنشأ",
    "increased": "زاد",
    "improved": "حسّن",
    "collaborated with": "تعاون مع",
    "skills": "المهارات",
    "experience": "الخبرة",
    "education": "التعليم",
    "university": "جامعة",
    "college": "كلية",
    "degree": "درجة علمية",
    "bachelor": "بكالوريوس",
    "master": "ماجستير",
    "present": "الحالي",
    "remote": "عن بعد",
    "part-time": "دوام جزئي",
    "full-time": "دوام كامل",
  };

  const lines = text.split("\n");
  const translatedLines = lines.map(line => {
    if (targetLanguage === "ar") {
      let translated = line;
      for (const [eng, ara] of Object.entries(dictionary)) {
        const regex = new RegExp(`\\b${eng}\\b`, "gi");
        translated = translated.replace(regex, ara);
      }
      return translated;
    } else {
      let translated = line;
      for (const [eng, ara] of Object.entries(dictionary)) {
        translated = translated.split(ara).join(eng);
      }
      return translated;
    }
  });

  return translatedLines.join("\n");
}
