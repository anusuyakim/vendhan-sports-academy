/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Award, 
  Camera, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Search, 
  Filter, 
  Trophy, 
  Medal, 
  Video, 
  Image as ImageIcon, 
  Tag, 
  ChevronRight, 
  User, 
  Sparkles, 
  Calendar, 
  FolderPlus,
  Play,
  Heart
} from "lucide-react";
import { Role, GalleryItem, Achievement } from "../types";

interface AchievementsSectionProps {
  role: Role;
  gallery: GalleryItem[];
  achievements: Achievement[];
  parentActiveTab?: string;
  onUploadPhoto: (photo: Omit<GalleryItem, "id" | "uploadedDate">) => void;
  onDeletePhoto: (id: string) => void;
  onEditPhoto?: (updated: GalleryItem) => void;
  onAddAchievement: (ach: Omit<Achievement, "id">) => void;
  onEditAchievement: (updated: Achievement) => void;
  onDeleteAchievement: (id: string) => void;
}

const PRESET_ACH_IMAGES = [
  { name: "Gold Medal Ceremony", url: "https://images.unsplash.com/photo-1578269174936-2709b5a19083?q=80&w=600" },
  { name: "Team Champion Photo", url: "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?q=80&w=600" },
  { name: "Reflex & Sparring Glory", url: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600" },
  { name: "Concentration Trophy", url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=600" }
];

const PRESET_GALL_IMAGES = [
  { name: "Silambam Training", url: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=600" },
  { name: "Skating Sprint", url: "https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?q=80&w=600" },
  { name: "Chess Smart Camp", url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=600" },
  { name: "Agility Exercises", url: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=600" }
];

export default function AchievementsSection({
  role,
  gallery,
  achievements,
  parentActiveTab,
  onUploadPhoto,
  onDeletePhoto,
  onEditPhoto,
  onAddAchievement,
  onEditAchievement,
  onDeleteAchievement
}: AchievementsSectionProps) {
  // Navigation Tabs: "achievements" | "gallery"
  const [activeTab, setActiveTab] = useState<"achievements" | "gallery">(
    parentActiveTab?.toLowerCase() === "gallery" ? "gallery" : "achievements"
  );

  React.useEffect(() => {
    if (parentActiveTab) {
      setActiveTab(parentActiveTab.toLowerCase() === "gallery" ? "gallery" : "achievements");
    }
  }, [parentActiveTab]);

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSportFilter, setSelectedSportFilter] = useState("All");
  const [selectedYearFilter, setSelectedYearFilter] = useState("All");

  // Dynamic list of albums (sports Name list) matching category filters
  const [customAlbums, setCustomAlbums] = useState<string[]>(["All", "Silambam", "Skating", "Chess", "Karate", "Yoga", "Badminton", "Football"]);
  const [isCreatingAlbum, setIsCreatingAlbum] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState("");

  // Detailed Modal Views
  const [selectedAch, setSelectedAch] = useState<Achievement | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<GalleryItem | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);

  // --- CRUD MODALS FOR ACHIEVEMENTS ---
  const [isAchModalOpen, setIsAchModalOpen] = useState(false);
  const [achToEdit, setAchToEdit] = useState<Achievement | null>(null);
  
  const [achTitle, setAchTitle] = useState("");
  const [achStudentName, setAchStudentName] = useState("");
  const [achDesc, setAchDesc] = useState("");
  const [achMedal, setAchMedal] = useState("Gold Medal");
  const [achSport, setAchSport] = useState("Silambam");
  const [achYear, setAchYear] = useState<number>(2026);
  const [achCustomImage, setAchCustomImage] = useState("");
  const [achPresetImage, setAchPresetImage] = useState(PRESET_ACH_IMAGES[0].url);

  // --- CRUD MODALS FOR GALLERY ---
  const [isGallModalOpen, setIsGallModalOpen] = useState(false);
  const [gallToEdit, setGallToEdit] = useState<GalleryItem | null>(null);
  
  const [gallCaption, setGallCaption] = useState("");
  const [gallDesc, setGallDesc] = useState("");
  const [gallSport, setGallSport] = useState("Silambam");
  const [gallMediaType, setGallMediaType] = useState<"image" | "video">("image");
  const [gallCustomUrl, setGallCustomUrl] = useState("");
  const [gallPresetImage, setGallPresetImage] = useState(PRESET_GALL_IMAGES[0].url);

  // Advanced Upload Tab states (Local Gallery, Camera Capture, Google Drive)
  const [achUploadTab, setAchUploadTab] = useState<"file" | "camera" | "gdrive">("file");
  const [gallUploadTab, setGallUploadTab] = useState<"file" | "camera" | "gdrive">("file");

  const [gdriveAuth, setGdriveAuth] = useState(false);
  const [gdriveLoading, setGdriveLoading] = useState(false);
  const [gdriveFolder, setGdriveFolder] = useState<"Root" | "Silambam" | "Skating" | "Trophies">("Root");

  // Reusable Camera references & streams
  const [activeCameraFor, setActiveCameraFor] = useState<"ach" | "gall" | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState("");
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const startCamera = async (target: "ach" | "gall") => {
    setCameraError("");
    setActiveCameraFor(target);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });
      setCameraStream(stream);
      // Give video element a tiny delay to mount before setting srcObject
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 300);
    } catch (err: any) {
      console.error("Camera access failed", err);
      setCameraError("Camera permission denied or camera device not found.");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }
    setCameraStream(null);
    setActiveCameraFor(null);
  };

  const capturePhoto = (target: "ach" | "gall") => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        if (target === "ach") {
          setAchCustomImage(dataUrl);
        } else {
          setGallCustomUrl(dataUrl);
          setGallMediaType("image");
        }
      }
      stopCamera();
    }
  };

  const handleGDriveSelect = (target: "ach" | "gall", url: string, isVideo: boolean = false) => {
    if (target === "ach") {
      setAchCustomImage(url);
    } else {
      setGallCustomUrl(url);
      setGallMediaType(isVideo ? "video" : "image");
    }
  };

  const renderGDriveSelector = (target: "ach" | "gall") => {
    // folders data
    const folders = [
      { id: "Silambam", name: "Silambam Training Sessions", icon: "📁", files: [
        { name: "silambam_juniors_camp.jpg", size: "1.8 MB", url: "https://images.unsplash.com/photo-1552667466-07f70ae96c6c?q=80&w=600" },
        { name: "vsa_silambam_championship.jpg", size: "2.4 MB", url: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=600" }
      ]},
      { id: "Skating", name: "Skate Cup Highlights", icon: "📁", files: [
        { name: "skating_relay_champions.jpg", size: "3.2 MB", url: "https://images.unsplash.com/photo-1564982758-7dc64ec14ca5?q=80&w=600" },
        { name: "skate_track_action.mp4", size: "12.5 MB", url: "https://www.w3schools.com/html/mov_bbb.mp4", isVideo: true }
      ]},
      { id: "Trophies", name: "Gold Medalists Folder", icon: "📁", files: [
        { name: "vsa_boys_champions_trophy.jpg", size: "4.1 MB", url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=600" },
        { name: "meritorious_certificates.jpg", size: "1.5 MB", url: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?q=80&w=600" }
      ]}
    ];

    const currentFiles = folders.find(f => f.id === gdriveFolder)?.files || [];

    const handleConnect = () => {
      setGdriveLoading(true);
      setTimeout(() => {
        setGdriveLoading(false);
        setGdriveAuth(true);
      }, 900);
    };

    if (!gdriveAuth) {
      return (
        <div className="border border-zinc-150 dark:border-zinc-800 rounded-2xl p-4 text-center bg-zinc-50 dark:bg-zinc-950 space-y-3">
          <div className="w-12 h-12 mx-auto bg-blue-50 dark:bg-blue-950/40 rounded-full flex items-center justify-center text-xl">
            ☁️
          </div>
          <div>
            <h5 className="text-xs font-bold text-zinc-800 dark:text-zinc-200">Connect Google Drive</h5>
            <p className="text-[10px] text-zinc-450">Securely search and fetch photos/videos from your shared Drive albums.</p>
          </div>
          {gdriveLoading ? (
            <div className="text-xs text-zinc-500 font-medium flex items-center justify-center gap-1.5">
              <span className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              Establishing link...
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConnect}
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[10px] font-bold shadow-sm transition-colors cursor-pointer"
            >
              Sign In to Google Drive
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="border border-zinc-150 dark:border-zinc-800 rounded-2xl p-3 bg-zinc-50 dark:bg-zinc-950 space-y-2.5">
        <div className="flex items-center justify-between pb-1.5 border-b border-zinc-200 dark:border-zinc-850">
          <span className="text-[10px] font-bold text-blue-600 flex items-center gap-1 uppercase">
            <span>☁️ Google Drive</span>
          </span>
          {gdriveFolder !== "Root" && (
            <button
              type="button"
              onClick={() => setGdriveFolder("Root")}
              className="text-[9px] text-zinc-505 hover:underline font-bold"
            >
              ← Back to folders
            </button>
          )}
        </div>

        {gdriveFolder === "Root" ? (
          <div className="grid grid-cols-1 gap-1.5 text-left">
            {folders.map(folder => (
              <button
                key={folder.id}
                type="button"
                onClick={() => setGdriveFolder(folder.id as any)}
                className="flex items-center justify-between p-2 hover:bg-zinc-100 dark:hover:bg-zinc-850 rounded-xl text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{folder.icon}</span>
                  <div>
                    <h6 className="text-[10.5px] font-bold text-zinc-800 dark:text-zinc-200">{folder.name}</h6>
                    <p className="text-[9px] text-zinc-400">{folder.files.length} items</p>
                  </div>
                </div>
                <span className="text-zinc-400 text-xs">→</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 max-h-[140px] overflow-y-auto no-scrollbar">
            {currentFiles.map((file, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleGDriveSelect(target, file.url, !!file.isVideo)}
                className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-850 rounded-xl text-left border border-zinc-100 dark:border-zinc-800 transition-all flex flex-col justify-between h-[85px] cursor-pointer"
              >
                {file.isVideo ? (
                  <div className="w-full h-10 bg-black/80 rounded-lg flex items-center justify-center text-[9px] text-zinc-300 font-mono">
                    🎥 Video
                  </div>
                ) : (
                  <img src={file.url} alt={file.name} className="w-full h-10 object-cover rounded-lg" referrerPolicy="no-referrer" />
                )}
                <div className="mt-1">
                  <p className="text-[9px] font-bold truncate text-zinc-800 dark:text-zinc-200 max-w-full" title={file.name}>
                    {file.name}
                  </p>
                  <p className="text-[8px] text-zinc-400 font-mono">{file.size}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderCameraCapture = (target: "ach" | "gall") => {
    return (
      <div className="border border-zinc-150 dark:border-zinc-800 rounded-2xl p-3 bg-zinc-50 dark:bg-zinc-950 text-center space-y-2">
        {cameraError ? (
          <div className="text-[10px] text-rose-500 font-medium p-2 bg-rose-50 dark:bg-rose-950/20 rounded-xl leading-relaxed">
            ⚠️ {cameraError}
          </div>
        ) : activeCameraFor === target && cameraStream ? (
          <div className="space-y-2 relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-32 rounded-xl bg-black object-cover border border-zinc-200 dark:border-zinc-800"
            />
            <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={() => capturePhoto(target)}
                className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[10px] font-bold transition-colors cursor-pointer flex items-center gap-1 animate-pulse"
              >
                📸 Capture Snapshot
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="px-3 py-1 bg-zinc-205 dark:bg-zinc-800 hover:bg-zinc-300 rounded-lg text-[10px] font-bold text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                Turn Off
              </button>
            </div>
          </div>
        ) : (
          <div className="py-4 space-y-2">
            <div className="w-10 h-10 mx-auto bg-zinc-100 dark:bg-zinc-900 rounded-full flex items-center justify-center">
              <Camera className="w-5 h-5 text-zinc-400" />
            </div>
            <div>
              <p className="text-[10px] text-zinc-550 leading-relaxed">Take a photo using your device's built-in webcam.</p>
            </div>
            <button
              type="button"
              onClick={() => startCamera(target)}
              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[10px] font-bold shadow-sm transition-colors cursor-pointer"
            >
              📷 Start Web Camera
            </button>
          </div>
        )}
      </div>
    );
  };

  // Prepare sports list for options
  const listSports = customAlbums.filter(a => a !== "All");

  // Filter year list for dropdowns
  const uniqueYears = Array.from(new Set(achievements.map(a => a.year))).sort((a,b) => b - a);

  // --- SUBMISSIONS DISPATCHERS ---
  const handleOpenAddAch = () => {
    setAchToEdit(null);
    setAchTitle("");
    setAchStudentName("");
    setAchDesc("");
    setAchMedal("Gold Medal");
    setAchSport(listSports[0] || "Silambam");
    setAchYear(2026);
    setAchCustomImage("");
    setAchPresetImage(PRESET_ACH_IMAGES[0].url);
    setIsAchModalOpen(true);
  };

  const handleOpenEditAch = (ach: Achievement) => {
    setAchToEdit(ach);
    setAchTitle(ach.title);
    setAchStudentName(ach.studentName || "");
    setAchDesc(ach.description);
    setAchMedal(ach.medalsCertificates);
    setAchSport(ach.sportName);
    setAchYear(ach.year);
    if (PRESET_ACH_IMAGES.some(p => p.url === ach.imageUrl)) {
      setAchPresetImage(ach.imageUrl || "");
      setAchCustomImage("");
    } else {
      setAchCustomImage(ach.imageUrl || "");
      setAchPresetImage("");
    }
    setIsAchModalOpen(true);
  };

  const handleAchFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setAchCustomImage(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGallFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setGallCustomUrl(reader.result);
          if (file.type.startsWith("video/")) {
            setGallMediaType("video");
          } else {
            setGallMediaType("image");
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalImage = achCustomImage.trim() || achPresetImage;
    if (achToEdit) {
      onEditAchievement({
        ...achToEdit,
        title: achTitle,
        studentName: achStudentName,
        description: achDesc,
        medalsCertificates: achMedal,
        sportName: achSport,
        year: Number(achYear),
        imageUrl: finalImage
      });
    } else {
      onAddAchievement({
        title: achTitle,
        studentName: achStudentName,
        description: achDesc,
        medalsCertificates: achMedal,
        sportName: achSport,
        year: Number(achYear),
        imageUrl: finalImage,
        date: new Date().toISOString().substring(0, 10)
      });
    }
    stopCamera();
    setIsAchModalOpen(false);
  };

  // Gallery submissions
  const handleOpenAddGall = () => {
    setGallToEdit(null);
    setGallCaption("");
    setGallDesc("");
    setGallSport(listSports[0] || "Silambam");
    setGallMediaType("image");
    setGallCustomUrl("");
    setGallPresetImage(PRESET_GALL_IMAGES[0].url);
    setIsGallModalOpen(true);
  };

  const handleOpenEditGall = (item: GalleryItem) => {
    setGallToEdit(item);
    setGallCaption(item.caption);
    setGallDesc(item.description || "");
    setGallSport(item.sportName);
    setGallMediaType(item.mediaType || "image");
    if (PRESET_GALL_IMAGES.some(p => p.url === item.url)) {
      setGallPresetImage(item.url);
      setGallCustomUrl("");
    } else {
      setGallCustomUrl(item.url);
      setGallPresetImage("");
    }
    setIsGallModalOpen(true);
  };

  const handleGallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalUrl = gallCustomUrl.trim() || gallPresetImage;
    
    if (gallToEdit) {
      if (onEditPhoto) {
        onEditPhoto({
          ...gallToEdit,
          url: finalUrl,
          caption: gallCaption,
          description: gallDesc,
          sportName: gallSport,
          mediaType: gallMediaType
        });
      }
    } else {
      onUploadPhoto({
        url: finalUrl,
        caption: gallCaption,
        description: gallDesc,
        sportName: gallSport,
        mediaType: gallMediaType,
        uploadedBy: role === "admin" ? "Admin Master" : "Lead Coach Priya"
      });
    }
    stopCamera();
    setIsGallModalOpen(false);
  };

  const handleCreateAlbum = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newAlbumName.trim();
    if (cleanName && !customAlbums.includes(cleanName)) {
      setCustomAlbums(prev => [...prev, cleanName]);
      setNewAlbumName("");
      setIsCreatingAlbum(false);
      alert(`Success! Unlocked new Album tag and portfolio directory called: ${cleanName}`);
    }
  };

  // --- FILTERS LOGIC ---
  const filteredAchievements = achievements.filter(ach => {
    const matchesSearch = searchQuery.trim() === "" || 
      ach.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ach.studentName && ach.studentName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      ach.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSport = selectedSportFilter === "All" || ach.sportName.toLowerCase() === selectedSportFilter.toLowerCase();
    const matchesYear = selectedYearFilter === "All" || ach.year.toString() === selectedYearFilter;
    return matchesSearch && matchesSport && matchesYear;
  });

  const filteredGallery = gallery.filter(item => {
    const matchesSearch = searchQuery.trim() === "" || 
      item.caption.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    // Check if matching sportTag album filter
    const matchesSport = selectedSportFilter === "All" || item.sportName.toLowerCase() === selectedSportFilter.toLowerCase();
    return matchesSearch && matchesSport;
  });

  return (
    <div className="space-y-6" id="achievements-gallery-module">
      
      {/* Visual Header card styled with colorful warm gradients and positive branding */}
      <div className="bg-gradient-to-r from-teal-500 via-emerald-500 to-amber-500 p-[1.5px] rounded-3xl overflow-hidden shadow-lg">
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-[22px] space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400 px-2.5 py-1 rounded-full uppercase tracking-wider font-mono">
                ✨ Wall of Fame & Memories
              </span>
              <h2 className="text-2xl font-display font-black text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                <Trophy className="w-7 h-7 text-amber-500 animate-bounce" />
                Achievements & Gallery
              </h2>
              <p className="text-xs text-zinc-550 dark:text-zinc-400 leading-relaxed max-w-xl">
                Browse our pride-filled registry of championship trophies, student medals rosters, physical certificates, training memory albums, and local actions footage.
              </p>
            </div>

            {/* View indicators or upload triggers */}
            <div className="flex items-center gap-2 shrink-0">
              {role !== "student_parent" && (
                <>
                  <button
                    onClick={() => setIsCreatingAlbum(true)}
                    className="p-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Configure custom sports album categories"
                  >
                    <FolderPlus className="w-4 h-4 text-emerald-500" />
                    <span className="hidden md:inline">New Album</span>
                  </button>

                  <button
                    onClick={() => activeTab === "achievements" ? handleOpenAddAch() : handleOpenAddGall()}
                    className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-200 dark:shadow-none transition-transform cursor-pointer"
                  >
                    <Plus className="w-4.5 h-4.5" />
                    <span>Add {activeTab === "achievements" ? "Achievement" : "Media"}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Tab switches */}
          <div className="grid grid-cols-2 bg-zinc-100 dark:bg-zinc-950 p-[3px] rounded-2xl border border-zinc-200/50 dark:border-zinc-805">
            <button
              onClick={() => { setActiveTab("achievements"); setSearchQuery(""); }}
              className={`py-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === "achievements"
                  ? "bg-white dark:bg-zinc-850 text-emerald-600 dark:text-emerald-400 shadow-md font-sans"
                  : "text-zinc-450 hover:text-zinc-700 dark:hover:text-zinc-350"
              }`}
            >
              <Trophy className="w-4 h-4" /> 🏆 Achievements Tab
            </button>
            <button
              onClick={() => { setActiveTab("gallery"); setSearchQuery(""); }}
              className={`py-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeTab === "gallery"
                  ? "bg-white dark:bg-zinc-850 text-emerald-600 dark:text-emerald-400 shadow-md font-sans"
                  : "text-zinc-450 hover:text-zinc-700 dark:hover:text-zinc-350"
              }`}
            >
              <Camera className="w-4 h-4" /> 📸 Gallery Tab
            </button>
          </div>
        </div>
      </div>

      {/* SEARCH AND SPORT FILTERS DESK */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 p-4 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Search Input */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder={activeTab === "achievements" ? "Search athletes, medals, achievements..." : "Search action photos caption, description..."}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {/* Sport Album Filtering */}
        <div className="relative">
          <Filter className="absolute left-3 top-3.5 w-3.5 h-3.5 text-zinc-400" />
          <select
            value={selectedSportFilter}
            onChange={e => setSelectedSportFilter(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs appearance-none focus:outline-none cursor-pointer"
          >
            <option value="All">All Sport Albums</option>
            {customAlbums.filter(a => a !== "All").map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
        </div>

        {/* Year Filter: Only applies to Achievements */}
        <div className="relative">
          <Calendar className="absolute left-3 top-3.5 w-3.5 h-3.5 text-zinc-400" />
          <select
            disabled={activeTab !== "achievements"}
            value={selectedYearFilter}
            onChange={e => setSelectedYearFilter(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs appearance-none focus:outline-none disabled:opacity-50 cursor-pointer"
          >
            <option value="All">All Years</option>
            {uniqueYears.map(yr => (
              <option key={yr} value={yr.toString()}>{yr}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ======================================= */}
      {/* ACHIEVEMENTS TAB PANELS DISPLAY */}
      {/* ======================================= */}
      {activeTab === "achievements" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5" id="achievements-gallery-grid-frame">
          {filteredAchievements.map((ach) => {
            // Determine badge icon or styling color based on class
            const isGold = ach.medalsCertificates.toLowerCase().includes("gold");
            const isSilver = ach.medalsCertificates.toLowerCase().includes("silver");
            const isBronze = ach.medalsCertificates.toLowerCase().includes("bronze");
            const isTrophy = ach.medalsCertificates.toLowerCase().includes("trophy") || ach.medalsCertificates.toLowerCase().includes("rank") || ach.medalsCertificates.toLowerCase().includes("champion");

            const badgeBg = isGold 
              ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
              : isSilver
              ? "bg-slate-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
              : isBronze
              ? "bg-orange-100 dark:bg-orange-950/60 text-orange-850 dark:text-orange-300"
              : "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300";

            return (
              <motion.div
                layout
                key={ach.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 rounded-2xl overflow-hidden hover:shadow-lg transition-all relative flex flex-col group h-full"
              >
                {/* Visual Image Banner with badges */}
                <div className="relative h-48 bg-zinc-100 overflow-hidden">
                  <img
                    src={ach.imageUrl || "https://images.unsplash.com/photo-1578269174936-2709b5a19083?q=80&w=600"}
                    alt={ach.title}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Absolute positioning badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-md ${badgeBg}`}>
                      {isTrophy ? "🏆" : isGold ? "🥇" : isSilver ? "🥈" : isBronze ? "🥉" : "📜"}
                      {ach.medalsCertificates}
                    </span>
                    <span className="text-[10px] font-bold bg-black/70 text-white px-2 py-0.5 rounded-lg">
                      {ach.sportName}
                    </span>
                  </div>

                  <span className="absolute bottom-3 right-3 bg-zinc-900/80 text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded-md shadow">
                    Year {ach.year}
                  </span>
                </div>

                {/* Body Details */}
                <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-105 leading-snug line-clamp-1 hover:underline cursor-pointer" onClick={() => setSelectedAch(ach)}>
                      {ach.title}
                    </h4>
                    
                    {ach.studentName && (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                        <User className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Winner: {ach.studentName}</span>
                      </div>
                    )}

                    <p className="text-xs text-zinc-550 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                      {ach.description}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-zinc-100 dark:border-zinc-805 flex items-center justify-between text-[11px] text-zinc-400 dark:text-zinc-500">
                    <span className="font-semibold text-zinc-450">ID: {ach.id}</span>
                    <div className="flex gap-1.5">
                      <button 
                        onClick={() => setSelectedAch(ach)}
                        className="text-emerald-500 hover:underline hover:text-emerald-600 font-bold transition-all text-[11px] cursor-pointer"
                      >
                        View More →
                      </button>

                      {/* Coach and Admin settings */}
                      {role !== "student_parent" && (
                        <div className="flex items-center gap-1 pl-2 border-l border-zinc-200 dark:border-zinc-800">
                          <button
                            onClick={() => handleOpenEditAch(ach)}
                            className="p-1 text-zinc-455 hover:text-emerald-550 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                            title="Edit Achievement"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Are you sure you want to permanently delete achievement record ${ach.id}?`)) {
                                onDeleteAchievement(ach.id);
                              }
                            }}
                            className="p-1 text-zinc-455 hover:text-red-500 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                            title="Delete Achievement"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {filteredAchievements.length === 0 && (
            <div className="col-span-2 py-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 text-center rounded-3xl text-zinc-500 text-xs text-zinc-450">
              ❌ No achievements matches your search queries or sport filters. Let's register standard athletic accomplishments above!
            </div>
          )}
        </div>
      )}

      {/* ======================================= */}
      {/* GALLERY TAB PANELS DISPLAY */}
      {/* ======================================= */}
      {activeTab === "gallery" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" id="gallery-album-layout">
          {filteredGallery.map((item) => {
            const isVideo = item.mediaType === "video";
            return (
              <motion.div
                layout
                key={item.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-180 dark:border-zinc-805 rounded-2xl overflow-hidden hover:shadow-md transition-shadow relative flex flex-col group h-full"
              >
                {/* Image / Video preview container with playback overlays */}
                <div 
                  onClick={() => isVideo ? setSelectedVideo(item) : setSelectedPhoto(item)}
                  className="relative h-44 bg-zinc-950 overflow-hidden cursor-pointer"
                >
                  {isVideo ? (
                    <div className="relative w-full h-full">
                      {/* If custom simulated video card */}
                      <img
                        src={item.url || "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400"}
                        alt={item.caption}
                        className="w-full h-full object-cover filter brightness-75"
                        referrerPolicy="no-referrer"
                      />
                      {/* Simulated high-contrast play overlay */}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/50 transition-colors">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur border border-white hover:bg-emerald-500 hover:border-emerald-400 transition-all rounded-full flex items-center justify-center text-white scale-100 group-hover:scale-105 shadow-lg">
                          <Play className="w-5 h-5 fill-current text-white translate-x-0.5" />
                        </div>
                      </div>
                      
                      <span className="absolute top-2.5 right-2.5 bg-rose-600 text-white text-[8px] font-mono font-bold uppercase px-2 py-0.5 rounded shadow flex items-center gap-0.5">
                        <Video className="w-2.5 h-2.5" /> VIDEO
                      </span>
                    </div>
                  ) : (
                    <img
                      src={item.url}
                      alt={item.caption}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                  )}

                  {/* Sport category stamp */}
                  <span className="absolute bottom-2.5 left-2.5 bg-black/60 text-white text-[9px] px-2 py-0.5 rounded uppercase tracking-wider font-semibold font-mono">
                    {item.sportName}
                  </span>
                </div>

                {/* Bottom Details panel */}
                <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h5 
                      onClick={() => isVideo ? setSelectedVideo(item) : setSelectedPhoto(item)}
                      className="text-xs font-bold text-zinc-900 dark:text-zinc-50 cursor-pointer line-clamp-1 hover:underline"
                    >
                      {item.caption}
                    </h5>
                    {item.description && (
                      <p className="text-[11px] text-zinc-550 dark:text-zinc-400 line-clamp-2 leading-tight">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-805 flex items-center justify-between text-[10px] text-zinc-400">
                    <span className="font-semibold truncate max-w-[90px] flex items-center gap-1 text-zinc-400">
                      <User className="w-3.5 h-3.5 text-emerald-500" />
                      {item.uploadedBy}
                    </span>
                    <span>{item.uploadedDate}</span>
                  </div>
                </div>

                {/* Editor settings overlay */}
                {role !== "student_parent" && (
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEditGall(item);
                      }}
                      className="p-1.5 bg-zinc-900/80 hover:bg-emerald-500 text-white rounded-lg cursor-pointer"
                      title="Edit Captions"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("Permanently delete this photo from the public academy record?")) {
                          onDeletePhoto(item.id);
                        }
                      }}
                      className="p-1.5 bg-zinc-900/80 hover:bg-rose-500 text-white rounded-lg cursor-pointer"
                      title="Delete album image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}

          {filteredGallery.length === 0 && (
            <div className="col-span-4 py-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 text-center rounded-3xl text-zinc-500 text-xs">
              📸 Currently no photo/video album logs registered under select album filter.
            </div>
          )}
        </div>
      )}

      {/* ======================================= */}
      {/* CREATE DYNAMIC ALBUM MODAL */}
      {/* ======================================= */}
      <AnimatePresence>
        {isCreatingAlbum && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-5 max-w-sm w-full shadow-2xl relative space-y-4"
            >
              <button
                onClick={() => setIsCreatingAlbum(false)}
                className="absolute top-4 right-4 p-1 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-display font-bold text-base text-zinc-800 dark:text-zinc-50 flex items-center gap-1.5 pb-2 border-b border-zinc-100 dark:border-zinc-800">
                <FolderPlus className="w-5 h-5 text-emerald-500" />
                Create New Album
              </h3>

              <form onSubmit={handleCreateAlbum} className="space-y-4 text-xs">
                <div>
                  <label className="block text-zinc-550 dark:text-zinc-400 font-bold mb-1">Album Name (Sport / Event Category) *</label>
                  <input
                    type="text"
                    required
                    value={newAlbumName}
                    onChange={e => setNewAlbumName(e.target.value)}
                    placeholder="e.g. State championship 2026, Silambam Duals..."
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                  />
                  <p className="text-[10px] text-zinc-450 dark:text-zinc-505 mt-1 leading-relaxed">
                    This dynamically provisions a new portfolio tag. Parents and students can instantly filter images, videos, and certificates categorized under this album.
                  </p>
                </div>

                <div className="flex gap-2">
                  <button type="button" onClick={() => setIsCreatingAlbum(false)} className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl font-bold">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold">Create Directory</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ======================================= */}
      {/* DETAILED VIEW MODAL: ACHIEVEMENTS */}
      {/* ======================================= */}
      <AnimatePresence>
        {selectedAch && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden relative"
            >
              <button
                onClick={() => setSelectedAch(null)}
                className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/85 text-white rounded-full z-10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="h-64 sm:h-80 bg-zinc-100 relative">
                <img
                  src={selectedAch.imageUrl || "https://images.unsplash.com/photo-1578269174936-2709b5a19083?q=80&w=600"}
                  alt={selectedAch.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                
                {/* Badges on detail photo */}
                <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider bg-amber-500 text-white px-3 py-1 rounded-lg flex items-center gap-1 shadow-lg">
                    🏆 {selectedAch.medalsCertificates}
                  </span>
                  <span className="text-[11px] font-bold bg-zinc-900 text-white px-3 py-1 rounded-lg">
                    {selectedAch.sportName}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-4 text-xs text-zinc-650 dark:text-zinc-350">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-zinc-400 font-mono text-[10px]">
                    <span>RECORD ID: {selectedAch.id}</span>
                    <span>Date registered: {selectedAch.date || "2026-06-21"}</span>
                  </div>
                  
                  <h3 className="text-lg font-black text-zinc-900 dark:text-zinc-50 leading-snug">
                    {selectedAch.title}
                  </h3>

                  {selectedAch.studentName && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-350 font-bold rounded-xl text-xs">
                      <User className="w-4 h-4 text-emerald-500" />
                      <span>Distinguished Athelete: {selectedAch.studentName}</span>
                    </div>
                  )}
                </div>

                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed text-left whitespace-pre-wrap">
                  {selectedAch.description}
                </p>

                <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[11px] font-mono">
                  <span>Year of Triumph: <b>{selectedAch.year}</b></span>
                  <span className="text-emerald-500 font-semibold uppercase tracking-wider">★ VSA Authorized ★</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ======================================= */}
      {/* DETAILED VIEW MODAL: GALLERY PHOTO */}
      {/* ======================================= */}
      <AnimatePresence>
        {selectedPhoto && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden relative"
            >
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/85 text-white rounded-full z-10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="bg-zinc-950">
                <img
                  src={selectedPhoto.url}
                  alt={selectedPhoto.caption}
                  className="w-full h-auto max-h-[420px] object-contain mx-auto"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="p-5 space-y-2 text-xs text-zinc-650 dark:text-zinc-350">
                <div className="flex items-center justify-between text-zinc-400 font-mono text-[10px]">
                  <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[9px] font-bold px-2.5 py-0.5 rounded-full font-mono uppercase tracking-wider">
                    {selectedPhoto.sportName}
                  </span>
                  <span>{selectedPhoto.uploadedDate}</span>
                </div>

                <h4 className="text-sm font-black text-zinc-905 dark:text-zinc-100 pt-1 leading-snug">
                  {selectedPhoto.caption}
                </h4>

                {selectedPhoto.description && (
                  <p className="text-xs text-zinc-550 dark:text-zinc-300 leading-relaxed pt-1 select-text">
                    {selectedPhoto.description}
                  </p>
                )}

                <p className="text-[10px] text-zinc-400 font-mono italic pt-2">
                  Uploaded securely by <b>{selectedPhoto.uploadedBy}</b>. Matches academy storage standards.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ======================================= */}
      {/* DETAILED VIEW MODAL: VIDEO PLAYBACK SIMULATION */}
      {/* ======================================= */}
      <AnimatePresence>
        {selectedVideo && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-zinc-950 rounded-3xl max-w-xl w-full text-white shadow-2xl overflow-hidden relative border border-zinc-800"
            >
              <button
                onClick={() => setSelectedVideo(null)}
                className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full z-10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Real HTML5 sandbox video fallback or mock animation, styled perfectly */}
              <div className="relative aspect-video bg-zinc-900 border-b border-zinc-850 flex items-center justify-center">
                {/* We try to load the mock url as a custom looping video if mp4 format, otherwise show simulated interactive control panel */}
                {selectedVideo.url.endsWith(".mp4") ? (
                  <video
                    src={selectedVideo.url}
                    controls
                    autoPlay
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full relative">
                    <img
                      src={selectedVideo.url || "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=600"}
                      alt={selectedVideo.caption}
                      className="w-full h-full object-cover opacity-60"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 flex flex-col justify-center items-center p-4 bg-emerald-950/20">
                      <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-lg animate-pulse">
                        <Play className="w-6 h-6 fill-current text-white translate-x-0.5" />
                      </div>
                      <span className="text-[11px] bg-black/75 px-3 py-1 rounded-full font-mono mt-3 uppercase tracking-wider text-emerald-400">
                        ▶ Activating VSA Live Playback Engine
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-5 space-y-2.5">
                <div className="flex items-center justify-between text-zinc-400 font-mono text-[9px] uppercase tracking-wider">
                  <span className="bg-zinc-800 text-zinc-3 w-content px-2 py-0.5 rounded font-bold">
                    {selectedVideo.sportName} Album
                  </span>
                  <span>{selectedVideo.uploadedDate}</span>
                </div>

                <h4 className="text-base font-bold text-zinc-50 leading-snug">
                  {selectedVideo.caption}
                </h4>

                {selectedVideo.description && (
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {selectedVideo.description}
                  </p>
                )}

                <div className="pt-2 border-t border-zinc-900 flex justify-between items-center text-[10px] text-zinc-500">
                  <span>Footage captured by <b>{selectedVideo.uploadedBy}</b></span>
                  <span className="text-rose-500 animate-pulse flex items-center gap-1 font-bold">
                    <Heart className="w-3 h-3 fill-current text-rose-500" /> LIVE REC
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ======================================= */}
      {/* CREATE / EDIT ACHIEVEMENT MODAL DOCK */}
      {/* ======================================= */}
      <AnimatePresence>
        {isAchModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-5 max-w-sm w-full shadow-2xl relative space-y-4 max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <button
                onClick={() => { stopCamera(); setIsAchModalOpen(false); }}
                className="absolute top-4 right-4 p-1 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-550 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-display font-bold text-base text-zinc-800 dark:text-zinc-50 flex items-center gap-1.5 pb-2 border-b border-zinc-100 dark:border-zinc-800">
                <Trophy className="w-5 h-5 text-amber-500" />
                {achToEdit ? "Edit Achievement Record" : "Add New Achievement"}
              </h3>

              <form onSubmit={handleAchSubmit} className="space-y-3.5 text-xs text-left">
                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Achievement Title *</label>
                  <input
                    type="text"
                    required
                    value={achTitle}
                    onChange={e => setAchTitle(e.target.value)}
                    placeholder="e.g. Gold Medal in Skating Open Class"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Winning Student / Team Name *</label>
                  <input
                    type="text"
                    required
                    value={achStudentName}
                    onChange={e => setAchStudentName(e.target.value)}
                    placeholder="e.g. Arun Kumar, Under-14 Cadet Squad"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Badge Medal / Certificate Type *</label>
                    <select
                      value={achMedal}
                      onChange={e => setAchMedal(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                    >
                      <option value="Gold Medal">🥇 Gold Medal</option>
                      <option value="Silver Medal">🥈 Silver Medal</option>
                      <option value="Bronze Medal">🥉 Bronze Medal</option>
                      <option value="Certificate">📜 Certificate Award</option>
                      <option value="Trophy">🏆 Trophy Champion</option>
                      <option value="First Rank">⭐ First Rank</option>
                      <option value="Participation">🎗️ Participation Medal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Sport Category *</label>
                    <select
                      value={achSport}
                      onChange={e => setAchSport(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                    >
                      {listSports.map(tag => (
                        <option key={tag} value={tag}>{tag}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Achievement Year *</label>
                    <select
                      value={achYear}
                      onChange={e => setAchYear(Number(e.target.value))}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                    >
                      <option value="2026">2026</option>
                      <option value="2025">2025</option>
                      <option value="2024">2024</option>
                      <option value="2023">2023</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-550 dark:text-zinc-400 font-bold mb-1">Detailed Description Of Victory *</label>
                  <textarea
                    required
                    value={achDesc}
                    onChange={e => setAchDesc(e.target.value)}
                    rows={3}
                    placeholder="Provide details about race timers, points margin, highlights of defense etc."
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl resize-none"
                  />
                </div>

                <div>
                  <label className="block text-zinc-550 dark:text-zinc-400 font-bold mb-1">Select Banner Preset Image *</label>
                  <div className="grid grid-cols-4 gap-2">
                    {PRESET_ACH_IMAGES.map(pre => {
                      const isSelected = achPresetImage === pre.url && !achCustomImage;
                      return (
                        <div
                          key={pre.name}
                          onClick={() => {
                            setAchPresetImage(pre.url);
                            setAchCustomImage("");
                          }}
                          className={`relative h-11 rounded-lg overflow-hidden cursor-pointer border-2 ${
                            isSelected ? "border-emerald-500 scale-95 shadow" : "border-transparent"
                          }`}
                        >
                          <img src={pre.url} alt={pre.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Achievement Photo Upload Source *</label>
                  
                  {/* Tab Selectors */}
                  <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl mb-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => { setAchUploadTab("file"); stopCamera(); }}
                      className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${achUploadTab === "file" ? "bg-white dark:bg-zinc-900 shadow-sm text-emerald-600 dark:text-emerald-400" : "text-zinc-550 hover:text-zinc-800 dark:hover:text-zinc-200"}`}
                    >
                      📱 Gallery
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAchUploadTab("camera"); startCamera("ach"); }}
                      className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${achUploadTab === "camera" ? "bg-white dark:bg-zinc-900 shadow-sm text-emerald-600 dark:text-emerald-400" : "text-zinc-550 hover:text-zinc-800 dark:hover:text-zinc-200"}`}
                    >
                      📷 Camera
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAchUploadTab("gdrive"); stopCamera(); }}
                      className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${achUploadTab === "gdrive" ? "bg-white dark:bg-zinc-900 shadow-sm text-emerald-600 dark:text-emerald-400" : "text-zinc-550 hover:text-zinc-800 dark:hover:text-zinc-200"}`}
                    >
                      ☁️ Drive
                    </button>
                  </div>

                  {/* Tab Contents */}
                  {achUploadTab === "file" && (
                    <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 rounded-2xl p-4 text-center cursor-pointer relative bg-zinc-50 dark:bg-zinc-950 transition-colors">
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleAchFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      {achCustomImage && !achCustomImage.startsWith("http") ? (
                        <div className="space-y-2">
                          <img src={achCustomImage} alt="Preview" className="mx-auto h-20 w-auto rounded-lg object-cover border border-zinc-100 dark:border-zinc-800" />
                          <button 
                            type="button" 
                            onClick={(e) => { e.stopPropagation(); setAchCustomImage(""); }}
                            className="text-[10px] text-rose-500 font-bold hover:underline"
                          >
                            Clear Upload
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <Camera className="w-6 h-6 text-zinc-400 mx-auto" />
                          <p className="text-[10px] text-zinc-550">Tap to upload from photo gallery</p>
                        </div>
                      )}
                    </div>
                  )}

                  {achUploadTab === "camera" && renderCameraCapture("ach")}

                  {achUploadTab === "gdrive" && renderGDriveSelector("ach")}
                </div>

                <div>
                  <label className="block text-zinc-550 dark:text-zinc-400 font-bold mb-1">...Or Paste Achievement Photo URL</label>
                  <input
                    type="text"
                    value={achCustomImage}
                    onChange={e => setAchCustomImage(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => { stopCamera(); setIsAchModalOpen(false); }} className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-850 rounded-xl font-bold">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold">Save Record</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ======================================= */}
      {/* CREATE / EDIT GALLERY (PHOTO/VIDEO) MODAL */}
      {/* ======================================= */}
      <AnimatePresence>
        {isGallModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-5 max-w-sm w-full shadow-2xl relative space-y-4 max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <button
                onClick={() => { stopCamera(); setIsGallModalOpen(false); }}
                className="absolute top-4 right-4 p-1 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-550 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-display font-bold text-base text-zinc-800 dark:text-zinc-50 flex items-center gap-1.5 pb-2 border-b border-zinc-100 dark:border-zinc-800">
                <Camera className="w-5 h-5 text-emerald-500" />
                {gallToEdit ? "Edit Media Captions" : "Upload Event Media"}
              </h3>

              <form onSubmit={handleGallSubmit} className="space-y-3.5 text-xs text-left">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Media Type *</label>
                    <select
                      value={gallMediaType}
                      onChange={e => setGallMediaType(e.target.value as any)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                    >
                      <option value="image">📸 Image Post</option>
                      <option value="video">🎥 Video Post</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Select Album *</label>
                    <select
                      value={gallSport}
                      onChange={e => setGallSport(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                    >
                      {listSports.map(tag => (
                        <option key={tag} value={tag}>{tag}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Caption *</label>
                  <input
                    type="text"
                    required
                    value={gallCaption}
                    onChange={e => setGallCaption(e.target.value)}
                    placeholder="e.g. Silambam spinning trial"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Description / Commentary (Optional)</label>
                  <textarea
                    value={gallDesc}
                    onChange={e => setGallDesc(e.target.value)}
                    rows={2}
                    placeholder="Brief highlights or action moments note."
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl resize-none"
                  />
                </div>

                <div>
                  <label className="block text-zinc-550 dark:text-zinc-400 font-bold mb-1">Pick a Preset Placeholder *</label>
                  <div className="grid grid-cols-4 gap-2">
                    {PRESET_GALL_IMAGES.map(pre => {
                      const isSelected = gallPresetImage === pre.url && !gallCustomUrl;
                      return (
                        <div
                          key={pre.name}
                          onClick={() => {
                            setGallPresetImage(pre.url);
                            setGallCustomUrl("");
                          }}
                          className={`relative h-11 rounded-lg overflow-hidden cursor-pointer border-2 ${
                            isSelected ? "border-emerald-500 scale-95 shadow" : "border-transparent"
                          }`}
                        >
                          <img src={pre.url} alt={pre.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-bold mb-1">Media Upload Source *</label>

                  {/* Tab Selectors */}
                  <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl mb-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => { setGallUploadTab("file"); stopCamera(); }}
                      className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${gallUploadTab === "file" ? "bg-white dark:bg-zinc-900 shadow-sm text-emerald-600 dark:text-emerald-400" : "text-zinc-550 hover:text-zinc-800 dark:hover:text-zinc-200"}`}
                    >
                      📱 Gallery
                    </button>
                    <button
                      type="button"
                      onClick={() => { setGallUploadTab("camera"); startCamera("gall"); }}
                      className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${gallUploadTab === "camera" ? "bg-white dark:bg-zinc-900 shadow-sm text-emerald-600 dark:text-emerald-400" : "text-zinc-550 hover:text-zinc-800 dark:hover:text-zinc-200"}`}
                    >
                      📷 Camera
                    </button>
                    <button
                      type="button"
                      onClick={() => { setGallUploadTab("gdrive"); stopCamera(); }}
                      className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${gallUploadTab === "gdrive" ? "bg-white dark:bg-zinc-900 shadow-sm text-emerald-600 dark:text-emerald-400" : "text-zinc-550 hover:text-zinc-800 dark:hover:text-zinc-200"}`}
                    >
                      ☁️ Drive
                    </button>
                  </div>

                  {/* Tab Contents */}
                  {gallUploadTab === "file" && (
                    <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 rounded-2xl p-4 text-center cursor-pointer relative bg-zinc-50 dark:bg-zinc-950 transition-colors">
                      <input 
                        type="file" 
                        accept="image/*,video/*" 
                        onChange={handleGallFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      {gallCustomUrl && !gallCustomUrl.startsWith("http") ? (
                        <div className="space-y-2">
                          {gallMediaType === "video" ? (
                            <video src={gallCustomUrl} className="mx-auto h-24 rounded-lg object-cover border border-zinc-100 dark:border-zinc-800" />
                          ) : (
                            <img src={gallCustomUrl} alt="Preview" className="mx-auto h-24 rounded-lg object-cover border border-zinc-100 dark:border-zinc-800" />
                          )}
                          <button 
                            type="button" 
                            onClick={(e) => { e.stopPropagation(); setGallCustomUrl(""); }}
                            className="text-[10px] text-rose-500 font-bold hover:underline block mx-auto"
                          >
                            Clear Upload
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <Camera className="w-6 h-6 text-zinc-400 mx-auto" />
                          <p className="text-[10px] text-zinc-550">Tap to upload a Photo or Video from your gallery</p>
                        </div>
                      )}
                    </div>
                  )}

                  {gallUploadTab === "camera" && renderCameraCapture("gall")}

                  {gallUploadTab === "gdrive" && renderGDriveSelector("gall")}
                </div>

                <div>
                  <label className="block text-zinc-555 dark:text-zinc-400 font-bold mb-1">...Or Paste Media Link URL</label>
                  <input
                    type="text"
                    value={gallCustomUrl}
                    onChange={e => setGallCustomUrl(e.target.value)}
                    placeholder={gallMediaType === "video" ? "https://example.com/action-footage.mp4" : "https://images.unsplash.com/photo-..."}
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => { stopCamera(); setIsGallModalOpen(false); }} className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-850 rounded-xl font-bold">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold">Save Media</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
