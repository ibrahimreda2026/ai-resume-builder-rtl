import React, { useState, useRef, useEffect } from "react";
import { ResumeData } from "../../types";
import { 
  User, Mail, Phone, MapPin, Calendar, Shield, Sparkles, Upload, Check, RefreshCw, Trash2, ZoomIn, ZoomOut, Move, RotateCcw, Loader2
} from "lucide-react";
import { removeBackground } from "@imgly/background-removal";

interface PersonalEditorProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  isRtl: boolean;
  generateAiSummary: () => void;
  loadingSummary: boolean;
}

export default function PersonalEditor({
  data,
  onChange,
  isRtl,
  generateAiSummary,
  loadingSummary
}: PersonalEditorProps) {
  const updatePersonal = (field: string, value: any) => {
    onChange({
      ...data,
      personal: {
        ...data.personal,
        [field]: value,
      },
      updatedAt: Date.now(),
    });
  };

  // Photo Cropper and AI Background removal states
  const [photoProcessing, setPhotoProcessing] = useState(false);
  const [photoProgress, setPhotoProgress] = useState(0);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [transparentBase64, setTransparentBase64] = useState<string | null>(null);
  const [originalBase64, setOriginalBase64] = useState<string | null>(null);
  const [isUsingOriginal, setIsUsingOriginal] = useState(false);

  // Crop values
  const [zoom, setZoom] = useState(1.0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [imgDimensions, setImgDimensions] = useState({ naturalWidth: 0, naturalHeight: 0 });
  const VIEWPORT_SIZE = 200;

  const baseScale = Math.min(VIEWPORT_SIZE / (imgDimensions.naturalWidth || 1), VIEWPORT_SIZE / (imgDimensions.naturalHeight || 1)) * 0.95;
  const baseWidth = imgDimensions.naturalWidth * baseScale;
  const baseHeight = imgDimensions.naturalHeight * baseScale;

  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const cropperImgRef = useRef<HTMLImageElement | null>(null);

  const saveCroppedImageToResume = (
    src: string,
    imgEl: HTMLImageElement,
    currentZoom: number,
    currentOffset: { x: number; y: number }
  ) => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, 512, 512);

    const bScale = Math.min(VIEWPORT_SIZE / imgEl.naturalWidth, VIEWPORT_SIZE / imgEl.naturalHeight) * 0.95;
    const bWidth = imgEl.naturalWidth * bScale;
    const bHeight = imgEl.naturalHeight * bScale;

    const scaleMultiplier = 512 / VIEWPORT_SIZE;
    const targetWidth = bWidth * currentZoom * scaleMultiplier;
    const targetHeight = bHeight * currentZoom * scaleMultiplier;
    const targetLeft = ((VIEWPORT_SIZE - bWidth * currentZoom) / 2 + currentOffset.x) * scaleMultiplier;
    const targetTop = ((VIEWPORT_SIZE - bHeight * currentZoom) / 2 + currentOffset.y) * scaleMultiplier;

    ctx.drawImage(imgEl, targetLeft, targetTop, targetWidth, targetHeight);
    const finalBase64 = canvas.toDataURL("image/png");
    
    onChange({
      ...data,
      personal: {
        ...data.personal,
        photo: finalBase64,
        photoIsPortrait: imgEl.naturalHeight > imgEl.naturalWidth,
        photoIsTightlyCropped: currentZoom > 1.7,
      },
      updatedAt: Date.now(),
    });
  };

  const initializeCropper = (imageSrc: string, useOriginal: boolean) => {
    setIsUsingOriginal(useOriginal);
    const img = new Image();
    img.onload = () => {
      setImgDimensions({ naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight });
      let initialZoom = 1.0;
      let initialOffset = { x: 0, y: 0 };
      
      const bScale = Math.min(VIEWPORT_SIZE / img.naturalWidth, VIEWPORT_SIZE / img.naturalHeight) * 0.95;
      if (img.naturalHeight > img.naturalWidth) {
        initialZoom = 1.05;
        const targetOy = img.naturalHeight * 0.35;
        initialOffset = {
          x: 0,
          y: (img.naturalHeight / 2 - targetOy) * bScale * initialZoom
        };
      }

      setZoom(initialZoom);
      setOffset(initialOffset);
      setShowCropper(true);
      setPhotoProcessing(false);
      saveCroppedImageToResume(imageSrc, img, initialZoom, initialOffset);

      if ("FaceDetector" in window) {
        const faceDetector = new (window as any).FaceDetector({ maxDetectedFaces: 1, fastMode: true });
        faceDetector.detect(img).then((faces: any[]) => {
          if (faces && faces.length > 0) {
            const face = faces[0];
            const box = face.boundingBox;
            const fCenterX = box.x + box.width / 2;
            const fCenterY = box.y + box.height / 2;
            const cropSize = Math.max(box.width, box.height) * 2.4;
            const idealZoom = Math.max(0.9, Math.min(2.5, VIEWPORT_SIZE / (cropSize * bScale)));
            const targetOy = fCenterY - box.height * 0.15;
            const targetOx = fCenterX;
            
            const finalOffset = {
              x: (img.naturalWidth / 2 - targetOx) * bScale * idealZoom,
              y: (img.naturalHeight / 2 - targetOy) * bScale * idealZoom
            };
            
            setZoom(idealZoom);
            setOffset(finalOffset);
            saveCroppedImageToResume(imageSrc, img, idealZoom, finalOffset);
          }
        }).catch((e) => {
          console.warn("FaceDetector failed:", e);
        });
      }
    };
    img.src = imageSrc;
  };

  const runBackgroundRemoval = async (file: File) => {
    setPhotoProcessing(true);
    setPhotoProgress(0);
    setPhotoError(null);
    setTransparentBase64(null);
    setOriginalBase64(null);
    setIsUsingOriginal(false);
    setShowCropper(false);

    const originalReader = new FileReader();
    originalReader.onload = (e) => {
      setOriginalBase64(e.target?.result as string);
    };
    originalReader.readAsDataURL(file);

    try {
      const removedBlob = await removeBackground(file, {
        progress: (key, current, total) => {
          const pct = Math.round((current / total) * 100);
          setPhotoProgress(pct);
        }
      });

      const reader = new FileReader();
      reader.onload = (event) => {
        const transparentB64 = event.target?.result as string;
        setTransparentBase64(transparentB64);
        initializeCropper(transparentB64, false);
      };
      reader.readAsDataURL(removedBlob);
    } catch (err) {
      console.error("AI Background Removal failed:", err);
      setPhotoError(
        isRtl
          ? "فشلت إزالة الخلفية بالذكاء الاصطناعي. يمكنك استخدام الصورة الأصلية."
          : "AI background removal failed. You can use the original photo."
      );
      setPhotoProcessing(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      alert(isRtl ? "حجم الصورة كبير جداً" : "Image size is too large (max 5MB)");
      return;
    }
    runBackgroundRemoval(file);
  };

  useEffect(() => {
    if (!showCropper || (!transparentBase64 && !originalBase64)) return;
    const activeSrc = isUsingOriginal ? originalBase64 : transparentBase64;
    if (!activeSrc) return;

    const img = new Image();
    img.onload = () => {
      saveCroppedImageToResume(activeSrc, img, zoom, offset);
    };
    img.src = activeSrc;
  }, [zoom, offset, showCropper, isUsingOriginal, transparentBase64, originalBase64]);

  const handleRemovePhoto = () => {
    setTransparentBase64(null);
    setOriginalBase64(null);
    setShowCropper(false);
    onChange({
      ...data,
      personal: {
        ...data.personal,
        photo: "",
      },
      updatedAt: Date.now(),
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
          <User className="text-sky-400" size={18} />
          {isRtl ? "البيانات الشخصية" : "Personal Information"}
        </h2>
        <p className="text-[11px] text-slate-400 mt-0.5">
          {isRtl ? "أدخل تفاصيل الاتصال الأساسية وصورتك الشخصية" : "Enter your primary contact details and profile picture"}
        </p>
      </div>

      {/* Profile Photo Area */}
      <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/50 space-y-3">
        <span className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {isRtl ? "صورة السيرة الذاتية" : "Profile Picture"}
        </span>

        {photoProcessing && (
          <div className="p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col items-center text-center space-y-4 shadow-sm">
            <div className="relative flex items-center justify-center">
              <Loader2 size={36} className="text-sky-500 animate-spin" />
              <span className="absolute text-[10px] font-bold text-sky-500">{photoProgress}%</span>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {isRtl ? "جاري معالجة الصورة بالذكاء الاصطناعي..." : "AI Image enhancement in progress..."}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                {isRtl ? "إزالة الخلفية وضبط وتوسيط الوجه تلقائياً..." : "Removing background and auto-centering face dynamically..."}
              </p>
            </div>
          </div>
        )}

        {!photoProcessing && photoError && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-xl space-y-3">
            <p className="text-xs font-medium text-rose-700 dark:text-rose-400">{photoError}</p>
            <div className="flex gap-2">
              <label className="text-center px-4 py-2 bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-xl text-xs font-semibold cursor-pointer hover:bg-rose-50 dark:hover:bg-slate-750 transition shadow-sm">
                {isRtl ? "اختر صورة أخرى" : "Choose another"}
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              </label>
              {originalBase64 && (
                <button
                  onClick={() => {
                    setPhotoError(null);
                    initializeCropper(originalBase64, true);
                  }}
                  className="px-4 py-2 bg-rose-600 dark:bg-rose-700 text-white rounded-xl text-xs font-semibold hover:bg-rose-700 transition"
                >
                  {isRtl ? "استخدام الأصلية" : "Use Original"}
                </button>
              )}
            </div>
          </div>
        )}

        {!photoProcessing && !photoError && showCropper && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-100 dark:border-slate-800 space-y-4 shadow-sm">
            <div className="flex flex-col items-center justify-center">
              <div 
                className="w-[200px] h-[200px] rounded-full overflow-hidden border-4 border-sky-400 bg-slate-100 dark:bg-slate-800 relative cursor-move shadow-inner"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                  dragStart.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
                }}
                onMouseMove={(e) => {
                  if (!isDragging) return;
                  setOffset({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
                }}
                onMouseUp={() => setIsDragging(false)}
                onMouseLeave={() => setIsDragging(false)}
                onTouchStart={(e) => {
                  if (e.touches.length === 1) {
                    setIsDragging(true);
                    const touch = e.touches[0];
                    dragStart.current = { x: touch.clientX - offset.x, y: touch.clientY - offset.y };
                  }
                }}
                onTouchMove={(e) => {
                  if (!isDragging) return;
                  if (e.touches.length === 1) {
                    const touch = e.touches[0];
                    setOffset({ x: touch.clientX - dragStart.current.x, y: touch.clientY - dragStart.current.y });
                  }
                }}
                onTouchEnd={() => setIsDragging(false)}
              >
                <img
                  ref={cropperImgRef}
                  src={isUsingOriginal ? (originalBase64 || undefined) : (transparentBase64 || undefined)}
                  alt="Cropper"
                  draggable={false}
                  className="absolute select-none pointer-events-none"
                  style={{
                    width: `${baseWidth * zoom}px`,
                    height: `${baseHeight * zoom}px`,
                    left: `${(VIEWPORT_SIZE - baseWidth * zoom) / 2 + offset.x}px`,
                    top: `${(VIEWPORT_SIZE - baseHeight * zoom) / 2 + offset.y}px`,
                    maxWidth: "none",
                    maxHeight: "none"
                  }}
                />
              </div>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 flex items-center gap-1">
                <Move size={12} />
                {isRtl ? "اسحب لتحريك موضع الصورة" : "Drag inner circle to reposition"}
              </span>
            </div>

            {/* Scale range */}
            <div className="space-y-2 bg-slate-50 dark:bg-slate-800/30 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                <span>{isRtl ? "تكبير / تصغير" : "Zoom scale"}</span>
                <span>{Math.round(zoom * 100)}%</span>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} className="p-1 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"><ZoomOut size={16} /></button>
                <input type="range" min="0.5" max="3.0" step="0.01" value={zoom} onChange={(e) => setZoom(parseFloat(e.target.value))} className="flex-1 accent-sky-400 h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer" />
                <button onClick={() => setZoom(z => Math.min(3.0, z + 0.1))} className="p-1 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"><ZoomIn size={16} /></button>
                <button onClick={() => { setZoom(1.0); setOffset({ x: 0, y: 0 }); }} className="p-1 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 border border-slate-200 dark:border-slate-700 rounded"><RotateCcw size={12} /></button>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowCropper(false)}
                className="flex-1 py-1.5 bg-sky-400 hover:bg-sky-500 text-white rounded-[10px] text-xs font-bold transition shadow-sm shadow-sky-400/20"
              >
                {isRtl ? "حفظ واعتماد" : "Apply & Save"}
              </button>
              <button
                onClick={handleRemovePhoto}
                className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-[10px] text-xs font-semibold transition"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        )}

        {!photoProcessing && !photoError && !showCropper && (
          <div className="flex items-center gap-4">
            {data.personal.photo ? (
              <div className="relative">
                <div className="w-16 h-16 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center bg-white dark:bg-slate-800">
                  <img src={data.personal.photo} className="w-full h-full object-cover" alt="Preview" />
                </div>
                <button onClick={handleRemovePhoto} className="absolute -top-1 -right-1 bg-rose-500 hover:bg-rose-600 text-white p-1 rounded-full shadow-md transition">
                  <Trash2 size={11} />
                </button>
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400">
                <User size={24} />
              </div>
            )}

            <div className="flex-1 space-y-1.5">
              <div className="flex gap-2">
                {data.personal.photo ? (
                  <>
                    <button onClick={() => setShowCropper(true)} className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-[10px] text-xs font-semibold transition shadow-sm">
                      {isRtl ? "تعديل الموضع" : "Adjust / Crop"}
                    </button>
                    <label className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border border-sky-200 dark:border-sky-800/50 text-sky-500 dark:text-sky-400 rounded-[10px] text-xs font-semibold cursor-pointer transition shadow-sm">
                      {isRtl ? "تغيير الصورة" : "Change Photo"}
                      <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                    </label>
                  </>
                ) : (
                  <label className="px-4 py-2 bg-sky-400 hover:bg-sky-500 text-white rounded-[10px] text-xs font-semibold cursor-pointer transition shadow-sm shadow-sky-400/20 flex items-center gap-1.5">
                    <Upload size={13} />
                    {isRtl ? "رفع صورة شخصية" : "Upload Photo"}
                    <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                  </label>
                )}
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                {isRtl ? "سيتم إزالة الخلفية وتحسين جودة صورتك تلقائياً بالذكاء الاصطناعي" : "Our smart AI automatically isolates and crops your headshot instantly"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Grid of basic info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isRtl ? "الاسم الكامل" : "Full Name"}
          </label>
          <input
            type="text"
            value={data.personal.name}
            onChange={(e) => updatePersonal("name", e.target.value)}
            className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
            placeholder={isRtl ? "أحمد عبد الله" : "John Doe"}
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isRtl ? "المسمى الوظيفي" : "Job Title"}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={data.personal.jobTitle}
              onChange={(e) => updatePersonal("jobTitle", e.target.value)}
              className="flex-1 h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
              placeholder={isRtl ? "مهندس برمجيات أول" : "Senior Software Engineer"}
            />
            <button
              onClick={generateAiSummary}
              disabled={loadingSummary}
              className="h-10 px-3.5 bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/50 text-sky-500 dark:text-sky-400 rounded-[10px] hover:bg-sky-100 dark:hover:bg-sky-900/80 flex items-center justify-center transition"
              title={isRtl ? "توليد ملخص بالذكاء الاصطناعي" : "Generate summary with AI"}
            >
              <Sparkles size={14} className={loadingSummary ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isRtl ? "رقم الهاتف" : "Phone Number"}
          </label>
          <input
            type="text"
            value={data.personal.phone}
            onChange={(e) => updatePersonal("phone", e.target.value)}
            className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
            placeholder="+966 50 123 4567"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isRtl ? "البريد الإلكتروني" : "Email Address"}
          </label>
          <input
            type="email"
            value={data.personal.email}
            onChange={(e) => updatePersonal("email", e.target.value)}
            className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
            placeholder="name@email.com"
          />
        </div>

        <div className="md:col-span-2 space-y-1">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isRtl ? "العنوان" : "Address"}
          </label>
          <input
            type="text"
            value={data.personal.address}
            onChange={(e) => updatePersonal("address", e.target.value)}
            className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
            placeholder={isRtl ? "الرياض، المملكة العربية السعودية" : "Riyadh, Saudi Arabia"}
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isRtl ? "تاريخ الميلاد" : "Date of Birth"}
          </label>
          <input
            type="text"
            value={data.personal.dob}
            onChange={(e) => updatePersonal("dob", e.target.value)}
            className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
            placeholder="15 May 1995"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
            {isRtl ? "الخدمة العسكرية" : "Military Service"}
          </label>
          <input
            type="text"
            value={data.personal.militaryStatus}
            onChange={(e) => updatePersonal("militaryStatus", e.target.value)}
            className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 transition text-sm"
            placeholder={isRtl ? "معافى" : "Exempted"}
          />
        </div>
      </div>
    </div>
  );
}
