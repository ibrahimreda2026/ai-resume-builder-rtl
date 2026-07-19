import { ResumeData } from "./types";

export const defaultArabicResume: ResumeData = {
  id: "ar-default",
  title: "سيرتي الذاتية باللغة العربية",
  updatedAt: Date.now(),
  language: "ar",
  personal: {
    name: "أحمد بن عبد الله العتيبي",
    jobTitle: "مهندس برمجيات أول",
    photo: "", // Empty to trigger default avatar
    phone: "+966 50 123 4567",
    email: "ahmed.alotaibi@email.com",
    address: "الرياض، المملكة العربية السعودية",
    dob: "15 مايو 1993",
    militaryStatus: "معافى من الخدمة العسكرية",
  },
  education: [
    {
      id: "edu-1",
      degree: "بكالوريوس في علوم الحاسب والمعلومات",
      institution: "جامعة الملك سعود",
      year: "2011 - 2015",
      location: "الرياض",
    },
    {
      id: "edu-2",
      degree: "دبلوم مهني في أمن الشبكات والأنظمة",
      institution: "معهد الإدارة العامة",
      year: "2015 - 2016",
      location: "الرياض",
    }
  ],
  experience: [
    {
      id: "exp-1",
      role: "مهندس برمجيات أول",
      company: "شركة الحلول الرقمية المتقدمة",
      period: "2020 - الحالي",
      location: "الرياض، السعودية",
      description: "• قيادة فريق تطوير مكون من 6 مهندسين لبناء وتحديث منصة الخدمات السحابية الحكومية.\n• تحسين أداء استعلامات قاعدة البيانات مما قلل من وقت استجابة النظام بنسبة 45%.\n• تصميم وتنفيذ بنية الخدمات المصغرة (Microservices) لضمان استقرار وتوسعية النظام.\n• توجيه المطورين المبتدئين وتطبيق أفضل ممارسات كتابة الكود البرمجي النظيف.",
    },
    {
      id: "exp-2",
      role: "مطور ويب كامل (Full-Stack Developer)",
      company: "شركة تكامل للحلول البرمجية",
      period: "2016 - 2020",
      location: "الدمام، السعودية",
      description: "• تطوير واجهات مستخدم تفاعلية باستخدام React و TypeScript مدمجة مع الواجهات الخلفية.\n• تصميم وبناء واجهات برمجة التطبيقات (RESTful APIs) باستخدام Node.js و Express.\n• تحويل التصاميم الرسومية المعقدة إلى صفحات ويب متجاوبة بالكامل لجميع الأجهزة والشاشات.\n• العمل عن كثب مع مدراء المنتجات لتحديد الأولويات البرمجية وضمان جودة التسليم.",
    }
  ],
  skills: [
    "العمل الجماعي وروح الفريق",
    "حل المشكلات واتخاذ القرار",
    "إدارة الوقت والالتزام بالمواعيد",
    "التواصل الفعال والتفاوض",
    "التفكير التحليلي والنقدي",
    "القدرة على العمل تحت الضغط",
  ],
  technicalSkills: [
    "JavaScript (ES6+) / TypeScript",
    "React.js / Redux Toolkit / Next.js",
    "Node.js (Express.js / NestJS)",
    "HTML5 / CSS3 / Tailwind CSS",
    "PostgreSQL / MySQL / MongoDB",
    "Git / GitHub / CI/CD Pipelines",
    "Docker / AWS Services",
  ],
  courses: [
    {
      id: "course-1",
      title: "مطور حلول معتمد من AWS (AWS Certified Solutions Architect)",
      provider: "Amazon Web Services",
      year: "2022",
    },
    {
      id: "course-2",
      title: "التصميم المتقدم لواجهات المستخدم (Advanced UI/UX Design)",
      provider: "مؤسسة Udacity العالمية",
      year: "2019",
    }
  ],
  languages: [
    {
      id: "lang-1",
      name: "العربية",
      level: "اللغة الأم",
    },
    {
      id: "lang-2",
      name: "الإنجليزية",
      level: "مستوى متقدم (C1)",
    }
  ],
};

export const defaultEnglishResume: ResumeData = {
  id: "en-default",
  title: "My English Resume",
  updatedAt: Date.now(),
  language: "en",
  personal: {
    name: "Ahmed bin Abdullah Al-Otaibi",
    jobTitle: "Senior Software Engineer",
    photo: "",
    phone: "+966 50 123 4567",
    email: "ahmed.alotaibi@email.com",
    address: "Riyadh, Saudi Arabia",
    dob: "May 15, 1993",
    militaryStatus: "Exempted from Military Service",
  },
  education: [
    {
      id: "edu-1",
      degree: "Bachelor of Science in Computer and Information Sciences",
      institution: "King Saud University",
      year: "2011 - 2015",
      location: "Riyadh",
    },
    {
      id: "edu-2",
      degree: "Professional Diploma in Network & Systems Security",
      institution: "Institute of Public Administration",
      year: "2015 - 2016",
      location: "Riyadh",
    }
  ],
  experience: [
    {
      id: "exp-1",
      role: "Senior Software Engineer",
      company: "Advanced Digital Solutions Co.",
      period: "2020 - Present",
      location: "Riyadh, KSA",
      description: "• Led a team of 6 engineers to build and modernize the cloud-based government services platform.\n• Optimized complex database queries, reducing overall system response time by 45%.\n• Designed and implemented microservices architecture to ensure scalability and system stability.\n• Mentored junior developers and instituted code review standards and clean code guidelines.",
    },
    {
      id: "exp-2",
      role: "Full-Stack Web Developer",
      company: "Takamul Software Solutions",
      period: "2016 - 2020",
      location: "Dammam, KSA",
      description: "• Created interactive, responsive frontends using React and TypeScript.\n• Built robust server-side APIs and RESTful services using Node.js and Express.\n• Collaborated with product owners to scope, estimate, and deploy critical portal updates.\n• Converted Figma mockups into accessible, pixel-perfect, and dynamic web experiences.",
    }
  ],
  skills: [
    "Teamwork & Collaboration",
    "Problem Solving & Critical Thinking",
    "Time Management",
    "Effective Communication",
    "Adaptability & Quick Learning",
    "Leadership & Mentorship",
  ],
  technicalSkills: [
    "JavaScript (ES6+) / TypeScript",
    "React.js / Redux Toolkit / Next.js",
    "Node.js (Express.js / NestJS)",
    "HTML5 / CSS3 / Tailwind CSS",
    "PostgreSQL / MySQL / MongoDB",
    "Git / GitHub / CI/CD Pipelines",
    "Docker / AWS Services",
  ],
  courses: [
    {
      id: "course-1",
      title: "AWS Certified Solutions Architect - Associate",
      provider: "Amazon Web Services",
      year: "2022",
    },
    {
      id: "course-2",
      title: "Advanced UI/UX Design and Prototyping",
      provider: "Udacity",
      year: "2019",
    }
  ],
  languages: [
    {
      id: "lang-1",
      name: "Arabic",
      level: "Native Speaker",
    },
    {
      id: "lang-2",
      name: "English",
      level: "Fluent (C1)",
    }
  ],
};
