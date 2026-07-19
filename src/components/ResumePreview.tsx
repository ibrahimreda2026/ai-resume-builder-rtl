import React, { forwardRef, useLayoutEffect, useRef, useState } from "react";
import { ResumeData } from "../types";
import { Mail, Phone, MapPin, Calendar } from "lucide-react";
import { motion } from "motion/react";

interface ResumePreviewProps {
  data: ResumeData;
  activePage?: number;
}

export const ResumePreview = forwardRef<HTMLDivElement, ResumePreviewProps>(
  ({ data, activePage }, ref) => {
    const isRtl = data.language === "ar";
    const primaryColor = "#38BDF8"; // Modern Professional Sky Blue
    const accentColor = "#38BDF8";  // Accent sky blue color
    const primaryTextColor = "#000000"; // Black instead of slate
    const secondaryTextColor = "#000000"; // Black instead of gray
    const borderDividerColor = "#000000"; // Black instead of gray
    const hasPhoto = !!data.personal.photo && data.personal.showPhoto !== false;

    const measurerRef = useRef<HTMLDivElement>(null);
    const [pageStructure, setPageStructure] = useState<{
      leftPages: any[][];
      rightPages: any[][];
    } | null>(null);

    // Helper to format text with newlines to bullet points or paragraphs
    const renderMultilineText = (text: string) => {
      if (!text) return null;
      return text.split("\n").map((line, index) => {
        const trimmed = line.trim();
        if (trimmed.startsWith("•") || trimmed.startsWith("-") || trimmed.startsWith("*")) {
          // It's a bullet point
          return (
            <div key={index} className="flex items-start gap-2 mt-1.5 text-[10px] font-medium leading-relaxed" style={{ color: secondaryTextColor }}>
              <span className="text-[#38BDF8] mt-1 font-extrabold">•</span>
              <span className="flex-1">{trimmed.substring(1).trim()}</span>
            </div>
          );
        }
        return (
          <p key={index} className="text-[10px] font-medium mt-1.5 leading-relaxed" style={{ color: secondaryTextColor }}>
            {trimmed}
          </p>
        );
      });
    };

    // --- REUSABLE RENDERING BLOCKS ---
    const renderMainHeader = (isMeasurer = false) => {
      return (
        <div 
          id={isMeasurer ? "m-left-header" : undefined}
          className="mb-8 border-b-[0.5px] pb-5" 
          style={{ borderColor: borderDividerColor }}
        >
          <h1 
            className="text-3xl font-extrabold tracking-tight"
            style={{ color: primaryTextColor }}
          >
            {data.personal.name || (isRtl ? "أحمد بن عبد الله" : "John Doe")}
          </h1>
          <p 
            className="text-sm font-bold mt-1.5 uppercase tracking-wider"
            style={{ color: primaryColor }}
          >
            {data.personal.jobTitle || (isRtl ? "مسمى وظيفي" : "Job Title")}
          </p>
        </div>
      );
    };

    const renderExperienceHeader = (isMeasurer = false) => {
      return (
        <div id={isMeasurer ? "m-left-exp-header" : undefined} className="flex items-center gap-2.5 mb-4">
          <h3 className="font-bold text-[14px] uppercase tracking-wider shrink-0" style={{ color: primaryColor }}>
            {isRtl ? "الخبرة العملية" : "Work Experience"}
          </h3>
          <div className="flex-1 h-[0.5px]" style={{ backgroundColor: primaryColor }}></div>
        </div>
      );
    };

    const renderExperienceItem = (exp: any, isMeasurer = false) => {
      return (
        <div 
          key={exp.id} 
          id={isMeasurer ? `m-left-exp-${exp.id}` : undefined}
          className={`relative pb-4 last:pb-0 ${
            isRtl ? "pr-4 border-r-[0.5px]" : "pl-4 border-l-[0.5px]"
          }`}
          style={{ borderColor: primaryColor }}
        >
          {/* Accent Bullet Node */}
          <div 
            className={`absolute top-1.5 w-2 h-2 rounded-full border-2 border-white shadow-sm`}
            style={{ 
               backgroundColor: accentColor,
               right: isRtl ? "-5px" : "auto",
               left: isRtl ? "auto" : "-5px"
            }}
          ></div>
          
          <div className="flex justify-between items-start mb-1">
            <h4 className="text-[13px] font-bold" style={{ color: primaryTextColor }}>{exp.role}</h4>
            <span className="text-[11px] font-medium italic shrink-0" style={{ color: secondaryTextColor }}>
              {exp.period}
            </span>
          </div>
          <div className="flex justify-between items-baseline mb-2 text-[11px] font-semibold" style={{ color: primaryTextColor }}>
            <span>{exp.company}</span>
            {exp.location && <span className="font-medium shrink-0" style={{ color: secondaryTextColor }}>{exp.location}</span>}
          </div>

          <div className="pl-0.5">
            {renderMultilineText(exp.description)}
          </div>
        </div>
      );
    };

    const renderTechnicalSkills = (isMeasurer = false) => {
      return (
        <div id={isMeasurer ? "m-left-tech-skills" : undefined} className="mb-7">
          <div className="flex items-center gap-2.5 mb-4">
            <h3 className="font-bold text-[14px] uppercase tracking-wider shrink-0" style={{ color: primaryColor }}>
              {isRtl ? "المهارات التقنية" : "Technical Skills"}
            </h3>
            <div className="flex-1 h-[0.5px]" style={{ backgroundColor: primaryColor }}></div>
          </div>

          {data.technicalSkills.length > 0 ? (
            <div className="grid grid-cols-2 gap-y-2 gap-x-4">
              {data.technicalSkills.map((tech, idx) => {
                const percentage = 75 + (idx * 8) % 26; // Stable range [75% - 100%]
                return (
                  <div key={idx} className="flex justify-between items-center py-1">
                    <span className="text-[11px] font-medium truncate max-w-[140px]" style={{ color: primaryTextColor }}>{tech}</span>
                    <div className="w-16 h-1 bg-[#F8FAFC] rounded-full overflow-hidden shrink-0 border-[0.5px]" style={{ borderColor: borderDividerColor }}>
                      <div 
                        className="h-full rounded-full" 
                        style={{ width: `${percentage}%`, backgroundColor: primaryColor }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-[10px] font-medium italic" style={{ color: secondaryTextColor }}>
              {isRtl ? "لم يتم إضافة مهارات تقنية بعد." : "No technical skills added yet."}
            </p>
          )}
        </div>
      );
    };

    const renderCoursesHeader = (isMeasurer = false) => {
      return (
        <div id={isMeasurer ? "m-left-courses-header" : undefined} className="flex items-center gap-2.5 mb-4">
          <h3 className="font-bold text-[14px] uppercase tracking-wider shrink-0" style={{ color: primaryColor }}>
            {isRtl ? "الدورات التدريبية" : "Training Courses"}
          </h3>
          <div className="flex-1 h-[0.5px]" style={{ backgroundColor: primaryColor }}></div>
        </div>
      );
    };

    const renderCourseItem = (course: any, isMeasurer = false) => {
      return (
        <div key={course.id} id={isMeasurer ? `m-left-course-${course.id}` : undefined} className="text-[11px] mb-3 last:mb-0">
          <div className="flex justify-between items-start">
            <h4 className="font-bold" style={{ color: primaryTextColor }}>{course.title}</h4>
            <span className="text-[11px] font-medium shrink-0" style={{ color: secondaryTextColor }}>
              {course.year}
            </span>
          </div>
          <p className="text-[11px] font-medium mt-0.5" style={{ color: secondaryTextColor }}>{course.provider}</p>
        </div>
      );
    };

    const renderProfilePhoto = (isMeasurer = false) => {
      if (!hasPhoto) return null;

      const isPortrait = !!data.personal.photoIsPortrait;
      const isTightlyCropped = !!data.personal.photoIsTightlyCropped;

      let transformStyle = "scale(1.20) translateY(-8px)";
      if (isTightlyCropped) {
        transformStyle = "scale(1.15) translateY(-5px)";
      } else if (isPortrait) {
        transformStyle = "scale(1.25) translateY(-9px)";
      }

      if (isMeasurer) {
        return (
          <div id="m-right-photo" className="flex justify-center mb-6 w-full pt-4 mt-6 overflow-visible">
            <div 
              className="w-36 h-36 relative"
              style={{ 
                width: "144px", 
                height: "144px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {/* Layer 1: Background circle */}
              <div 
                className="absolute inset-0 rounded-full bg-white"
                style={{ 
                  borderRadius: "50%",
                  zIndex: 1
                }}
              />

              {/* Layer 2: Clipped Body Image (Inside the circle) */}
              <div 
                className="absolute inset-[4px] rounded-full overflow-hidden"
                style={{ 
                  borderRadius: "50%",
                  zIndex: 2
                }}
              >
                <img
                  src={data.personal.photo}
                  alt="Profile Body"
                  className="w-full h-full object-cover"
                  style={{ 
                    width: "100%", 
                    height: "100%", 
                    objectFit: "cover", 
                    objectPosition: "center",
                    transform: transformStyle
                  }}
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Layer 3: Circular Border on top of the body image */}
              <div 
                className="absolute inset-0 rounded-full border-[4px]"
                style={{ 
                  borderColor: primaryColor, 
                  boxShadow: "0 4px 12px rgba(56, 189, 248, 0.2)",
                  borderRadius: "50%",
                  zIndex: 3,
                  pointerEvents: "none"
                }}
              />

              {/* Layer 4: Pop-out Head Image (Draws in front of top border, clipped at bottom) */}
              <div 
                className="absolute inset-[4px]"
                style={{ 
                  zIndex: 4,
                  pointerEvents: "none"
                }}
              >
                <img
                  src={data.personal.photo}
                  alt="Profile Head"
                  className="w-full h-full object-cover"
                  style={{ 
                    width: "100%", 
                    height: "100%", 
                    objectFit: "cover", 
                    objectPosition: "center",
                    transform: transformStyle,
                    clipPath: "polygon(-100% -100%, 200% -100%, 200% 45%, -100% 45%)"
                  }}
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        );
      }
      return (
        <motion.div 
          id="m-right-photo" 
          className="flex justify-center overflow-visible w-full pt-4 mt-6"
          initial={{ height: 0, opacity: 0, scale: 0.8, marginBottom: 0 }}
          animate={{ height: "auto", opacity: 1, scale: 1, marginBottom: 24 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
        >
          <div 
            className="w-36 h-36 relative"
            style={{ 
              width: "144px", 
              height: "144px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            {/* Layer 1: Background circle */}
            <div 
              className="absolute inset-0 rounded-full bg-white"
              style={{ 
                borderRadius: "50%",
                zIndex: 1
              }}
            />

            {/* Layer 2: Clipped Body Image (Inside the circle) */}
            <div 
              className="absolute inset-[4px] rounded-full overflow-hidden"
              style={{ 
                borderRadius: "50%",
                zIndex: 2
              }}
            >
              <img
                src={data.personal.photo}
                alt="Profile Body"
                className="w-full h-full object-cover"
                style={{ 
                  width: "100%", 
                  height: "100%", 
                  objectFit: "cover", 
                  objectPosition: "center",
                  transform: transformStyle
                }}
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Layer 3: Circular Border on top of the body image */}
            <div 
              className="absolute inset-0 rounded-full border-[4px]"
              style={{ 
                borderColor: primaryColor, 
                boxShadow: "0 4px 12px rgba(56, 189, 248, 0.2)",
                borderRadius: "50%",
                zIndex: 3,
                pointerEvents: "none"
              }}
            />

            {/* Layer 4: Pop-out Head Image (Draws in front of top border, clipped at bottom) */}
            <div 
              className="absolute inset-[4px]"
              style={{ 
                zIndex: 4,
                pointerEvents: "none"
              }}
            >
              <img
                src={data.personal.photo}
                alt="Profile Head"
                className="w-full h-full object-cover"
                style={{ 
                  width: "100%", 
                  height: "100%", 
                  objectFit: "cover", 
                  objectPosition: "center",
                  transform: transformStyle,
                  clipPath: "polygon(-100% -100%, 200% -100%, 200% 45%, -100% 45%)"
                }}
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </motion.div>
      );
    };

    const renderContactInfo = (isMeasurer = false) => {
      return (
        <div id={isMeasurer ? "m-right-contact" : undefined} className="mb-6">
          <h3 
            className="font-bold text-[12px] border-b-[0.5px] pb-1 mb-3 uppercase tracking-wider" 
            style={{ color: primaryColor, borderColor: borderDividerColor }}
          >
            {isRtl ? "معلومات الاتصال" : "Contact Information"}
          </h3>
          <div className="space-y-2 text-[11px] font-medium" style={{ color: secondaryTextColor }}>
            {data.personal.phone && (
              <div className="flex items-center gap-2">
                <Phone size={12} style={{ color: primaryColor }} className="flex-shrink-0" />
                <span className="truncate">{data.personal.phone}</span>
              </div>
            )}
            {data.personal.email && (
              <div className="flex items-center gap-2">
                <Mail size={12} style={{ color: primaryColor }} className="flex-shrink-0" />
                <span className="truncate underline">{data.personal.email}</span>
              </div>
            )}
            {data.personal.address && (
              <div className="flex items-center gap-2">
                <MapPin size={12} style={{ color: primaryColor }} className="flex-shrink-0" />
                <span className="line-clamp-2">{data.personal.address}</span>
              </div>
            )}
            {data.personal.dob && (
              <div className="flex items-center gap-2">
                <Calendar size={12} style={{ color: primaryColor }} className="flex-shrink-0" />
                <span>{data.personal.dob}</span>
              </div>
            )}
          </div>
        </div>
      );
    };

    const renderEducationHeader = (isMeasurer = false) => {
      return (
        <h3 
          id={isMeasurer ? "m-right-edu-header" : undefined}
          className="font-bold text-[12px] border-b-[0.5px] pb-1 mb-3 uppercase tracking-wider" 
          style={{ color: primaryColor, borderColor: borderDividerColor }}
        >
          {isRtl ? "التعليم" : "Education"}
        </h3>
      );
    };

    const renderEducationItem = (edu: any, isMeasurer = false) => {
      return (
        <div key={edu.id} id={isMeasurer ? `m-right-edu-${edu.id}` : undefined} className="text-[11px] mb-3 last:mb-0">
          <h4 className="font-bold" style={{ color: primaryTextColor }}>{edu.degree}</h4>
          <p className="text-[10px] font-medium mt-0.5" style={{ color: secondaryTextColor }}>{edu.institution}</p>
          <div className="flex justify-between text-[10px] font-medium mt-0.5" style={{ color: secondaryTextColor }}>
            <span>{edu.year}</span>
            {edu.location && <span className="shrink-0">{edu.location}</span>}
          </div>
        </div>
      );
    };

    const renderSkillsSection = (isMeasurer = false) => {
      return (
        <div id={isMeasurer ? "m-right-skills" : undefined} className="mb-6">
          <h3 
            className="font-bold text-[12px] border-b-[0.5px] pb-1 mb-3 uppercase tracking-wider" 
            style={{ color: primaryColor, borderColor: borderDividerColor }}
          >
            {isRtl ? "المهارات" : "Skills"}
          </h3>
          {data.skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {data.skills.map((skill, idx) => (
                <span 
                  key={idx} 
                  className="text-[10px] px-2.5 py-1 bg-white border-[0.5px] font-medium shadow-sm rounded-[10px]"
                  style={{ borderColor: borderDividerColor, color: secondaryTextColor }}
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[11px] font-medium italic" style={{ color: secondaryTextColor }}>
              {isRtl ? "لم يتم إضافة مهارات شخصية." : "No personal skills added."}
            </p>
          )}
        </div>
      );
    };

    const renderLanguagesSection = (isMeasurer = false) => {
      return (
        <div id={isMeasurer ? "m-right-languages" : undefined} className="mb-6">
          <h3 
            className="font-bold text-[12px] border-b-[0.5px] pb-1 mb-3 uppercase tracking-wider" 
            style={{ color: primaryColor, borderColor: borderDividerColor }}
          >
            {isRtl ? "اللغات" : "Languages"}
          </h3>
          <div className="space-y-1.5 text-[11px]">
            {data.languages.length > 0 ? (
              data.languages.map((lang) => (
                <div key={lang.id} className="flex justify-between items-center font-medium" style={{ color: secondaryTextColor }}>
                  <span className="font-bold" style={{ color: primaryTextColor }}>{lang.name}</span>
                  <span className="text-[10px] font-medium shrink-0" style={{ color: secondaryTextColor }}>
                    {lang.level}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-[11px] font-medium italic" style={{ color: secondaryTextColor }}>
                {isRtl ? "لم يتم إضافة لغات بعد." : "No languages added yet."}
              </p>
            )}
          </div>
        </div>
      );
    };

    const renderMilitarySection = (isMeasurer = false) => {
      if (!data.personal.militaryStatus) return null;
      return (
        <div id={isMeasurer ? "m-right-military" : undefined}>
          <h3 
            className="font-bold text-[12px] border-b-[0.5px] pb-1 mb-3 uppercase tracking-wider" 
            style={{ color: primaryColor, borderColor: borderDividerColor }}
          >
            {isRtl ? "الخدمة العسكرية" : "Military Service"}
          </h3>
          <div className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: secondaryTextColor }}>
            <span>{data.personal.militaryStatus}</span>
          </div>
        </div>
      );
    };

    // --- MEASUREMENT AND DYNAMIC BIN-PACKING ENGINE ---
    useLayoutEffect(() => {
      if (!measurerRef.current) return;

      const getElHeight = (id: string): number => {
        const el = measurerRef.current?.querySelector(`#${id}`);
        if (!el) return 0;
        return el.getBoundingClientRect().height;
      };

      // 1. Measure Left Column Elements
      const mainHeaderHeight = getElHeight("m-left-header") || 140;
      const experienceHeaderHeight = getElHeight("m-left-exp-header") || 40;
      const experiencesHeights: Record<string, number> = {};
      data.experience.forEach((exp) => {
        experiencesHeights[exp.id] = getElHeight(`m-left-exp-${exp.id}`) || 120;
      });

      const technicalSkillsHeight = getElHeight("m-left-tech-skills") || 150;
      const coursesHeaderHeight = getElHeight("m-left-courses-header") || 40;
      const coursesHeights: Record<string, number> = {};
      data.courses.forEach((course) => {
        coursesHeights[course.id] = getElHeight(`m-left-course-${course.id}`) || 60;
      });

      // 2. Measure Right Column Elements
      const profilePhotoHeight = hasPhoto ? (getElHeight("m-right-photo") || 130) : 0;
      const contactInfoHeight = getElHeight("m-right-contact") || 160;
      const educationHeaderHeight = getElHeight("m-right-edu-header") || 30;
      const educationHeights: Record<string, number> = {};
      data.education.forEach((edu) => {
        educationHeights[edu.id] = getElHeight(`m-right-edu-${edu.id}`) || 80;
      });
      const skillsHeight = getElHeight("m-right-skills") || 140;
      const languagesHeight = getElHeight("m-right-languages") || 120;
      const militaryServiceHeight = getElHeight("m-right-military") || 60;

      // --- BIN PACK LEFT COLUMN ---
      const leftPages: any[][] = [[]];
      let leftPageIdx = 0;
      let leftBudget = 1027; // Page 1 available: 1123px - 64px (padding) - 32px (footer)

      // Main Header always on Page 1
      leftPages[0].push({ type: "header" });
      leftBudget -= mainHeaderHeight;

      // Pack Work Experience
      if (data.experience.length > 0) {
        const firstExpId = data.experience[0].id;
        const firstExpHeight = experiencesHeights[firstExpId] || 120;
        const needed = experienceHeaderHeight + firstExpHeight;

        if (leftBudget >= needed || leftPages[leftPageIdx].length === 0) {
          leftPages[leftPageIdx].push({ type: "experience_section_header" });
          leftPages[leftPageIdx].push({ type: "experience_item", data: data.experience[0] });
          leftBudget -= needed;
        } else {
          leftPages.push([]);
          leftPageIdx++;
          leftBudget = 982; // Page 2+ available: 1123px - 64px (padding) - 32px (footer) - 45px (header line)
          leftPages[leftPageIdx].push({ type: "experience_section_header" });
          leftPages[leftPageIdx].push({ type: "experience_item", data: data.experience[0] });
          leftBudget -= needed;
        }

        for (let i = 1; i < data.experience.length; i++) {
          const exp = data.experience[i];
          const h = experiencesHeights[exp.id] || 120;
          if (leftBudget >= h || leftPages[leftPageIdx].length === 0) {
            leftPages[leftPageIdx].push({ type: "experience_item", data: exp });
            leftBudget -= h;
          } else {
            leftPages.push([]);
            leftPageIdx++;
            leftBudget = 982;
            leftPages[leftPageIdx].push({ type: "experience_item", data: exp });
            leftBudget -= h;
          }
        }
      }

      // Pack Technical Skills
      if (data.technicalSkills.length > 0) {
        if (leftBudget >= technicalSkillsHeight || leftPages[leftPageIdx].length === 0) {
          leftPages[leftPageIdx].push({ type: "tech_skills_section" });
          leftBudget -= technicalSkillsHeight;
        } else {
          leftPages.push([]);
          leftPageIdx++;
          leftBudget = 982;
          leftPages[leftPageIdx].push({ type: "tech_skills_section" });
          leftBudget -= technicalSkillsHeight;
        }
      }

      // Pack Courses
      if (data.courses.length > 0) {
        const firstCourseId = data.courses[0].id;
        const firstCourseHeight = coursesHeights[firstCourseId] || 60;
        const needed = coursesHeaderHeight + firstCourseHeight;

        if (leftBudget >= needed || leftPages[leftPageIdx].length === 0) {
          leftPages[leftPageIdx].push({ type: "courses_section_header" });
          leftPages[leftPageIdx].push({ type: "course_item", data: data.courses[0] });
          leftBudget -= needed;
        } else {
          leftPages.push([]);
          leftPageIdx++;
          leftBudget = 982;
          leftPages[leftPageIdx].push({ type: "courses_section_header" });
          leftPages[leftPageIdx].push({ type: "course_item", data: data.courses[0] });
          leftBudget -= needed;
        }

        for (let i = 1; i < data.courses.length; i++) {
          const course = data.courses[i];
          const h = coursesHeights[course.id] || 60;
          if (leftBudget >= h || leftPages[leftPageIdx].length === 0) {
            leftPages[leftPageIdx].push({ type: "course_item", data: course });
            leftBudget -= h;
          } else {
            leftPages.push([]);
            leftPageIdx++;
            leftBudget = 982;
            leftPages[leftPageIdx].push({ type: "course_item", data: course });
            leftBudget -= h;
          }
        }
      }

      // --- BIN PACK RIGHT COLUMN ---
      const rightPages: any[][] = [[]];
      let rightPageIdx = 0;
      let rightBudget = 1043; // Page 1 available: 1123px - 48px (padding) - 32px (footer)

      // Profile photo (if exists)
      if (hasPhoto) {
        rightPages[0].push({ type: "profile_photo" });
        rightBudget -= profilePhotoHeight;
      }

      // Contact Info (always fits Page 1)
      rightPages[0].push({ type: "contact_info" });
      rightBudget -= contactInfoHeight;

      // Pack Education
      if (data.education.length > 0) {
        const firstEduId = data.education[0].id;
        const firstEduHeight = educationHeights[firstEduId] || 80;
        const needed = educationHeaderHeight + firstEduHeight;

        if (rightBudget >= needed || rightPages[rightPageIdx].length === 0) {
          rightPages[rightPageIdx].push({ type: "education_section_header" });
          rightPages[rightPageIdx].push({ type: "education_item", data: data.education[0] });
          rightBudget -= needed;
        } else {
          rightPages.push([]);
          rightPageIdx++;
          rightBudget = 998; // Page 2+ available: 1123px - 48px (padding) - 32px (footer) - 45px (header)
          rightPages[rightPageIdx].push({ type: "education_section_header" });
          rightPages[rightPageIdx].push({ type: "education_item", data: data.education[0] });
          rightBudget -= needed;
        }

        for (let i = 1; i < data.education.length; i++) {
          const edu = data.education[i];
          const h = educationHeights[edu.id] || 80;
          if (rightBudget >= h || rightPages[rightPageIdx].length === 0) {
            rightPages[rightPageIdx].push({ type: "education_item", data: edu });
            rightBudget -= h;
          } else {
            rightPages.push([]);
            rightPageIdx++;
            rightBudget = 998;
            rightPages[rightPageIdx].push({ type: "education_item", data: edu });
            rightBudget -= h;
          }
        }
      }

      // Pack Skills Section
      if (data.skills.length > 0) {
        if (rightBudget >= skillsHeight || rightPages[rightPageIdx].length === 0) {
          rightPages[rightPageIdx].push({ type: "skills_section" });
          rightBudget -= skillsHeight;
        } else {
          rightPages.push([]);
          rightPageIdx++;
          rightBudget = 998;
          rightPages[rightPageIdx].push({ type: "skills_section" });
          rightBudget -= skillsHeight;
        }
      }

      // Pack Languages Section
      if (data.languages.length > 0) {
        if (rightBudget >= languagesHeight || rightPages[rightPageIdx].length === 0) {
          rightPages[rightPageIdx].push({ type: "languages_section" });
          rightBudget -= languagesHeight;
        } else {
          rightPages.push([]);
          rightPageIdx++;
          rightBudget = 998;
          rightPages[rightPageIdx].push({ type: "languages_section" });
          rightBudget -= languagesHeight;
        }
      }

      // Pack Military Service
      if (data.personal.militaryStatus) {
        if (rightBudget >= militaryServiceHeight || rightPages[rightPageIdx].length === 0) {
          rightPages[rightPageIdx].push({ type: "military_section" });
          rightBudget -= militaryServiceHeight;
        } else {
          rightPages.push([]);
          rightPageIdx++;
          rightBudget = 998;
          rightPages[rightPageIdx].push({ type: "military_section" });
          rightBudget -= militaryServiceHeight;
        }
      }

      setPageStructure({ leftPages, rightPages });
    }, [data]);

    // Fallback unpaginated structure for first-pass or until measured
    const initialLeftPages = [
      [
        { type: "header" },
        { type: "experience_section_header" },
        ...data.experience.map((exp) => ({ type: "experience_item", data: exp })),
        { type: "tech_skills_section" },
        { type: "courses_section_header" },
        ...data.courses.map((course) => ({ type: "course_item", data: course })),
      ],
    ];

    const initialRightPages = [
      [
        ...(hasPhoto ? [{ type: "profile_photo" }] : []),
        { type: "contact_info" },
        { type: "education_section_header" },
        ...data.education.map((edu) => ({ type: "education_item", data: edu })),
        { type: "skills_section" },
        { type: "languages_section" },
        ...(data.personal.militaryStatus ? [{ type: "military_section" }] : []),
      ],
    ];

    const leftPagesToRender = pageStructure?.leftPages || initialLeftPages;
    const rightPagesToRender = pageStructure?.rightPages || initialRightPages;
    const totalPages = Math.max(leftPagesToRender.length, rightPagesToRender.length);

    return (
      <div 
        ref={ref}
        className="resume-preview-wrapper flex flex-col gap-6 items-center justify-start w-full overflow-auto p-4 bg-slate-100 print:p-0 print:gap-0 print:bg-transparent"
      >
        {/* OFF-SCREEN MEASUREMENT CONTAINER */}
        <div 
          ref={measurerRef}
          style={{ position: "absolute", top: "-9999px", left: "-9999px", width: "794px", pointerEvents: "none" }}
          dir={isRtl ? "rtl" : "ltr"}
          className="bg-white flex font-sans"
        >
          {/* Measurer Left Column */}
          <div className="w-[64%] p-8 flex flex-col justify-start bg-white">
            {renderMainHeader(true)}
            {renderExperienceHeader(true)}
            {data.experience.map((exp) => renderExperienceItem(exp, true))}
            {renderTechnicalSkills(true)}
            {renderCoursesHeader(true)}
            {data.courses.map((course) => renderCourseItem(course, true))}
          </div>

          {/* Measurer Right Column */}
          <div className="w-[36%] bg-[#F8FAFC] p-6 flex flex-col justify-start border-l-[0.5px]" style={{ borderColor: borderDividerColor }}>
            {renderProfilePhoto(true)}
            {renderContactInfo(true)}
            {renderEducationHeader(true)}
            {data.education.map((edu) => renderEducationItem(edu, true))}
            {renderSkillsSection(true)}
            {renderLanguagesSection(true)}
            {renderMilitarySection(true)}
          </div>
        </div>

        {/* ACTIVE VISUAL PAGES */}
        {Array.from({ length: totalPages }).map((_, pageIdx) => {
          if (activePage !== undefined && activePage !== pageIdx + 1) {
            return null;
          }
          return (
            <div
              key={pageIdx}
              id={`resume-page-${pageIdx + 1}`}
              dir={isRtl ? "rtl" : "ltr"}
              className="print-page-container w-[794px] h-[1123px] min-w-[794px] min-h-[1123px] bg-white shadow-2xl relative flex flex-col font-sans"
              style={{ boxSizing: "border-box" }}
            >
              {/* Thin Professional Repeating Page Header (Only on Page 2+) */}
              {pageIdx > 0 && (
                <div 
                  className="w-full px-8 pt-6 pb-2 border-b-[0.5px] flex justify-between items-center bg-white text-[11px] select-none" 
                  style={{ borderColor: borderDividerColor }}
                >
                  <span className="font-extrabold uppercase tracking-wider" style={{ color: primaryColor }}>
                    {data.personal.name || (isRtl ? "أحمد بن عبد الله" : "John Doe")}
                  </span>
                  <span className="text-slate-400 font-medium">
                    {data.personal.jobTitle || (isRtl ? "مسمى وظيفي" : "Job Title")}
                  </span>
                </div>
              )}

              {/* Multi-page Main Content Columns */}
              <div className="flex flex-1 w-full overflow-hidden">
                {/* Left Column (Main Column: 64%) */}
                <div className="w-[64%] p-8 flex flex-col justify-start bg-white text-[#1E293B] font-medium">
                  {leftPagesToRender[pageIdx]?.map((item, idx) => {
                    if (item.type === "header") return <div key={idx}>{renderMainHeader()}</div>;
                    if (item.type === "experience_section_header") return <div key={idx}>{renderExperienceHeader()}</div>;
                    if (item.type === "experience_item") return <div key={idx}>{renderExperienceItem(item.data)}</div>;
                    if (item.type === "tech_skills_section") return <div key={idx}>{renderTechnicalSkills()}</div>;
                    if (item.type === "courses_section_header") return <div key={idx}>{renderCoursesHeader()}</div>;
                    if (item.type === "course_item") return <div key={idx}>{renderCourseItem(item.data)}</div>;
                    return null;
                  })}
                </div>

                {/* Right Column (Sidebar Column: 36%) */}
                <div 
                  className={`w-[36%] bg-[#F8FAFC] p-6 flex flex-col justify-start ${
                    isRtl ? "border-l-[0.5px]" : "border-r-[0.5px]"
                  }`}
                  style={{ borderColor: borderDividerColor }}
                >
                  {rightPagesToRender[pageIdx]?.map((item, idx) => {
                    if (item.type === "profile_photo") return <div key={idx}>{renderProfilePhoto()}</div>;
                    if (item.type === "contact_info") return <div key={idx}>{renderContactInfo()}</div>;
                    if (item.type === "education_section_header") return <div key={idx}>{renderEducationHeader()}</div>;
                    if (item.type === "education_item") return <div key={idx}>{renderEducationItem(item.data)}</div>;
                    if (item.type === "skills_section") return <div key={idx}>{renderSkillsSection()}</div>;
                    if (item.type === "languages_section") return <div key={idx}>{renderLanguagesSection()}</div>;
                    if (item.type === "military_section") return <div key={idx}>{renderMilitarySection()}</div>;
                    return null;
                  })}
                </div>
              </div>


            </div>
          );
        })}
      </div>
    );
  }
);

ResumePreview.displayName = "ResumePreview";
