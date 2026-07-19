export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  year: string;
  location?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string; // e.g. "2022 - Present"
  location?: string;
  description: string; // supports multiline or bullet points
}

export interface CourseItem {
  id: string;
  title: string;
  provider: string;
  year: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string; // e.g., "Fluent", "Native", "Intermediate"
}

export interface ResumeData {
  id: string;
  title: string; // For local organization, e.g., "My Arabic CV"
  updatedAt: number;
  language: "ar" | "en";
  personal: {
    name: string;
    jobTitle: string;
    photo: string; // Base64 string or empty
    showPhoto?: boolean; // Optional flag to toggle photo visibility
    photoIsPortrait?: boolean;
    photoIsTightlyCropped?: boolean;
    phone: string;
    email: string;
    address: string;
    dob: string;
    militaryStatus: string; // Arabic: "معفى من الخدمة", "أدى الخدمة" etc.
  };
  education: EducationItem[];
  experience: ExperienceItem[];
  skills: string[]; // General skills (sidebar)
  technicalSkills: string[]; // Tech skills (left/main area)
  courses: CourseItem[];
  languages: LanguageItem[];
}
