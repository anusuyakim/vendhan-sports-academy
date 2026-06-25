/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, 
  Lock, 
  Database, 
  Sparkles, 
  Download, 
  Upload, 
  Moon, 
  Sun, 
  Phone, 
  ShieldAlert, 
  CheckCircle, 
  FileSpreadsheet,
  Award,
  ChevronRight,
  BookOpen,
  Calendar,
  X,
  UserCheck,
  Star,
  Activity,
  Zap,
  Crown,
  Flame,
  Heart,
  Key,
  GraduationCap,
  Target,
  Trophy,
  Users
} from "lucide-react";
import { Role } from "../types";

interface ProfileSectionProps {
  role: Role;
  onRoleChange: (newRole: Role) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onExportCSV: (type: "students" | "bookings") => void;
  onBackupJson: () => void;
  onRestoreJson: (jsonString: string) => boolean;
  onCallEmergency: () => void;
}

interface Coach {
  id: string;
  name: string;
  sport: string;
  specialty: string;
  badge: string;
  experience: string;
  photo: string;
  bio: string;
  hours: string;
  rating: number;
  studentsCount: number;
  awardsList: string[];
  themeColor: "amber" | "rose" | "indigo" | "red" | "teal" | "emerald" | "sky";
}

const COACHES: Coach[] = [
  {
    id: "coach-vendhan",
    name: "Master R. Vendhan",
    sport: "Silambam",
    specialty: "Traditional stick rotation, defense forms & ancient Tamil weaponry",
    badge: "Chief Traditional Master 👑",
    experience: "15+ Years",
    photo: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&fit=crop",
    bio: "As Chief Instructor of VSA, Master Vendhan preserves ancient combat stick practices, enhancing eye-hand reflexes, flexibility, and core structural power in young children.",
    hours: "Mon, Wed, Fri (Morning 6:00 AM & Evening 6:00 PM)",
    rating: 4.9,
    studentsCount: 140,
    awardsList: ["State Heritage Award 2021", "All-India Silambam Achiever Medal"],
    themeColor: "amber",
  },
  {
    id: "coach-priya",
    name: "Coach Priya Subramanian",
    sport: "Skating",
    specialty: "Artistic inline routines, speedy Olympic pursuits & junior safety drills",
    badge: "National Speed Medalist ⛸️",
    experience: "10+ Years",
    photo: "https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?q=80&w=400&fit=crop",
    bio: "Priya combines athletic speed coaching with child safety layouts. She is certified in speed skating drills and has mentored 8 national junior medalists.",
    hours: "Mon, Wed (Evening 5:00 PM), Sat (Morning 9:00 AM)",
    rating: 4.8,
    studentsCount: 110,
    awardsList: ["Go-Speed Junior Mentor Trophy", "National Skate Gold Cup 2018"],
    themeColor: "rose",
  },
  {
    id: "coach-vignesh",
    name: "Grandmaster Vignesh Shiv",
    sport: "Chess",
    specialty: "Opening theories, Swiss tournament tactics & analytical concentration",
    badge: "Certified FIDE Master ♟️",
    experience: "8+ Years",
    photo: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=400&fit=crop",
    bio: "Vignesh simplifies complex strategy layers. He focuses on enhancing memory recall, forward spatial planning, and high-stakes decision calm.",
    hours: "Tue, Thu (Evening 4:30 PM)",
    rating: 4.9,
    studentsCount: 85,
    awardsList: ["FIDE Rating Captain 2020", "State Tactical Thinker Grand Cup"],
    themeColor: "indigo",
  },
  {
    id: "coach-kumar",
    name: "Sensei Kumar Das",
    sport: "Karate",
    specialty: "Shotokan Karate Kata structures, self-defense & reflex conditioning",
    badge: "5th Dan Shotokan Black Belt 🥋",
    experience: "12+ Years",
    photo: "https://images.unsplash.com/photo-1555597673-b21d5c935865?q=80&w=400&fit=crop",
    bio: "Sensei Kumar trains kids in traditional punch reflexes and self-defense posture. His highly structural approach builds outstanding character control.",
    hours: "Tue, Thu (Morning 7:00 AM & Evening 5:00 PM)",
    rating: 4.8,
    studentsCount: 95,
    awardsList: ["Kata Champion Trophy 2019", "Shotokan Master of Honor"],
    themeColor: "red",
  },
  {
    id: "coach-meera",
    name: "Acharya Meera Rajan",
    sport: "Yoga",
    specialty: "Postural development, developmental asanas & calming breath habits",
    badge: "Yogic Mind Therapist 🧘",
    experience: "9+ Years",
    photo: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=400&fit=crop",
    bio: "Meera teaches children focus and muscle alignment and posture adjustments through playful stories, guided breath flow, and deep flexibility asanas.",
    hours: "Thu (Morning 6:00 AM), Sat (Morning 7:30 AM)",
    rating: 4.7,
    studentsCount: 75,
    awardsList: ["Mindfulness in Action Medal", "State Child Yogic Health Award"],
    themeColor: "teal",
  },
  {
    id: "coach-rahul",
    name: "Coach J. Rahul",
    sport: "Badminton",
    specialty: "Speed footwork, agile racquet control & double team sportsmanship",
    badge: "Former State Captain 🏸",
    experience: "7+ Years",
    photo: "https://images.unsplash.com/photo-1511067007398-7e4b90a629e3?q=80&w=400&fit=crop",
    bio: "Rahul was a star regional singles captain. He instills speedy split-second reaction timing and athletic court sprint agility in all junior net-smashers.",
    hours: "Wed, Fri (Morning 7:00 AM)",
    rating: 4.8,
    studentsCount: 90,
    awardsList: ["State Doubles Silver Cup", "Inter-Academy Captain Outstanding"],
    themeColor: "emerald",
  },
  {
    id: "coach-sanjay",
    name: "Coach Sanjay Ram",
    sport: "Football",
    specialty: "Agility turf formations, tactical goalkeeper patterns & youth spirit",
    badge: "AFC Licensed Coach ⚽",
    experience: "11+ Years",
    photo: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=400&fit=crop",
    bio: "Sanjay holds an Asian Football Confederation certification. He trains VSA turf squads in precise passing, goalkeeping defense, and high-cooperative soccer setups.",
    hours: "Mon, Thu (Evening 4:30 PM), Sat (Evening 4:00 PM)",
    rating: 4.9,
    studentsCount: 160,
    awardsList: ["AFC-C License Holder", "VSA Outstanding Academy Coach"],
    themeColor: "sky",
  }
];

const themeColors: Record<string, {
  bg: string;
  border: string;
  text: string;
  badge: string;
  glow: string;
  gradient: string;
  glowColor: string;
}> = {
  amber: {
    bg: "bg-amber-50 dark:bg-amber-950/20",
    border: "border-amber-200 dark:border-amber-900/60Code",
    text: "text-amber-800 dark:text-amber-300",
    badge: "bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300",
    glow: "shadow-amber-100/60 dark:shadow-none hover:shadow-amber-200/50",
    gradient: "from-amber-400 to-amber-600",
    glowColor: "rgba(245, 158, 11, 0.3)"
  },
  rose: {
    bg: "bg-rose-50 dark:bg-rose-950/20",
    border: "border-rose-200 dark:border-rose-900/60",
    text: "text-rose-800 dark:text-rose-300",
    badge: "bg-rose-100 dark:bg-rose-950/50 text-rose-850 dark:text-rose-300",
    glow: "shadow-rose-100/60 dark:shadow-none hover:shadow-rose-200/50",
    gradient: "from-rose-400 to-rose-600",
    glowColor: "rgba(244, 63, 94, 0.3)"
  },
  indigo: {
    bg: "bg-indigo-50 dark:bg-indigo-950/20",
    border: "border-indigo-200 dark:border-indigo-900/60",
    text: "text-indigo-805 dark:text-indigo-300",
    badge: "bg-indigo-100 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-300",
    glow: "shadow-indigo-100/60 dark:shadow-none hover:shadow-indigo-200/50",
    gradient: "from-indigo-400 to-indigo-600",
    glowColor: "rgba(99, 102, 241, 0.3)"
  },
  red: {
    bg: "bg-red-50 dark:bg-red-950/20",
    border: "border-red-200 dark:border-red-900/60",
    text: "text-red-800 dark:text-red-300",
    badge: "bg-red-100 dark:bg-red-950/50 text-red-800 dark:text-red-300",
    glow: "shadow-red-100/60 dark:shadow-none hover:shadow-red-200/50",
    gradient: "from-red-400 to-red-600",
    glowColor: "rgba(239, 68, 68, 0.3)"
  },
  teal: {
    bg: "bg-teal-50 dark:bg-teal-950/20",
    border: "border-teal-200 dark:border-teal-900/60",
    text: "text-teal-800 dark:text-teal-300",
    badge: "bg-teal-100 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300",
    glow: "shadow-teal-100/60 dark:shadow-none hover:shadow-teal-200/50",
    gradient: "from-teal-400 to-teal-600",
    glowColor: "rgba(20, 184, 166, 0.3)"
  },
  emerald: {
    bg: "bg-emerald-50 dark:bg-emerald-950/20",
    border: "border-emerald-200 dark:border-emerald-900/60",
    text: "text-emerald-800 dark:text-emerald-300",
    badge: "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300",
    glow: "shadow-emerald-100/60 dark:shadow-none hover:shadow-emerald-200/50",
    gradient: "from-emerald-400 to-emerald-600",
    glowColor: "rgba(16, 185, 129, 0.3)"
  },
  sky: {
    bg: "bg-sky-50 dark:bg-sky-950/20",
    border: "border-sky-200 dark:border-sky-900/60",
    text: "text-sky-800 dark:text-sky-300",
    badge: "bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300",
    glow: "shadow-sky-100/60 dark:shadow-none hover:shadow-sky-200/50",
    gradient: "from-sky-400 to-sky-600",
    glowColor: "rgba(14, 165, 233, 0.3)"
  }
};

const getSportIcon = (sport: string) => {
  switch (sport.toLowerCase()) {
    case "silambam": return Trophy;
    case "skating": return Zap;
    case "chess": return Crown;
    case "karate": return Flame;
    case "yoga": return Heart;
    case "badminton": return Activity;
    case "football": return Target;
    default: return Sparkles;
  }
};

export default function ProfileSection({
  role,
  onRoleChange,
  darkMode,
  onToggleDarkMode,
  onExportCSV,
  onBackupJson,
  onRestoreJson,
  onCallEmergency
}: ProfileSectionProps) {
  // Login states
  const [typedId, setTypedId] = useState("");
  const [typedPassword, setTypedPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Hidden Gate trigger
  const [showStaffLogin, setShowStaffLogin] = useState(false);

  // Active Expandable Coach state
  const [selectedCoachId, setSelectedCoachId] = useState<string | null>(null);

  // Restore states
  const [pastedBackup, setPastedBackup] = useState("");
  const [isRestoreOpen, setIsRestoreOpen] = useState(false);

  // Handle role-based sign in
  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (typedId === "admin" && typedPassword === "admin") {
      onRoleChange("admin");
      setTypedId("");
      setTypedPassword("");
      setShowStaffLogin(false);
      alert("Welcome Admin Master!\nFull access to database bento configurations unlocked.");
    } else if (typedId === "coach" && typedPassword === "coach") {
      onRoleChange("coach");
      setTypedId("");
      setTypedPassword("");
      setShowStaffLogin(false);
      alert("Welcome Coach Priya!\nDashboard, rosters, attendance registers, and gallery channels unlocked.");
    } else {
      setErrorMessage("Incorrect ID or Password. Try 'admin' / 'admin' or 'coach' / 'coach'.");
    }
  };

  const handleSignOut = () => {
    onRoleChange("student_parent");
    alert("Signed out. Switched back to secure Parent & Student read-only mode.");
  };

  const handleRestoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = onRestoreJson(pastedBackup);
    if (success) {
      setIsRestoreOpen(false);
      setPastedBackup("");
      alert("Database Restore Successful! Refreshing layout...");
    } else {
      alert("Failed to restore. Please verify JSON schema structure matches VSA backup exports.");
    }
  };

  return (
    <div className="space-y-6" id="profiles-settings-section">
      
      {/* Header */}
      <div className="flex justify-between items-start gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
            <User className="w-6 h-6 text-emerald-500 animate-pulse" />
            Academy Profiles & Settings
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {role === "student_parent" 
              ? "Browse through our master instructors or sign in with authorized credentials." 
              : `Manage academy systems. Authenticated as: ${role === "admin" ? "Administrative Master" : "Lead Coach Account"}`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT & MID COLUMN COMBINED FOR GUEST OR INDIVIDUAL USES */}
        <div className="lg:col-span-2 space-y-6">
          
          {role !== "student_parent" && (
            /* AUTHENTICATED STAFF STATUS PANEL */
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-3xl space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 text-white rounded-2xl flex items-center justify-center text-2xl font-black">
                  {role === "admin" ? "🏰" : "🏃"}
                </div>
                <div>
                  <span className="bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 rounded-full uppercase text-[10px] font-mono tracking-widest font-semibold flex items-center gap-1">
                    <UserCheck className="w-3 h-3" /> Session Authority Unlocked
                  </span>
                  <h3 className="font-display font-bold text-lg text-zinc-855 dark:text-zinc-200 mt-1 capitalize">
                    {role === "admin" ? "VSA Administrator Panel" : "Lead Coach Account (Priya Subramanian)"}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-850">
                  <h4 className="font-bold text-zinc-700 dark:text-zinc-300 text-xs uppercase font-mono mb-1">Roster Scope Permissions</h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {role === "admin" 
                      ? "Full permissions to compile rosters, manage fees ledgers, clear coach salaries, trigger backups, and run spreadsheet database downloads." 
                      : "Authorized access to student profile lists, mark sports attendance, register tournament classes, and upload photo galleries."}
                  </p>
                </div>
                
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-zinc-100 dark:border-zinc-850 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-zinc-700 dark:text-zinc-300 text-xs uppercase font-mono mb-1">Session Safety Check</h4>
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                      ● Cloud Active Workspace Connected
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full mt-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-650 rounded-xl text-xs font-bold transition-colors cursor-pointer border border-rose-150 text-center"
                  >
                    Log out of {role} Authority
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MEETING COACHES - ALWAYS VISIBLE TO EVERYONE */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-display font-bold text-zinc-855 dark:text-zinc-200 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-emerald-500 animate-bounce" />
                  Meet Our Certified Coaches & Masters
                </h3>
                <p className="text-xs text-zinc-400">Click a coach profile below to view specialized training logs.</p>
              </div>
            </div>

            {/* Grid of beautiful vibrant cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {COACHES.map((coach) => {
                const palette = themeColors[coach.themeColor] || themeColors.emerald;
                const IconComponent = getSportIcon(coach.sport);
                const isExpanded = selectedCoachId === coach.id;

                return (
                  <motion.div
                    key={coach.id}
                    layout
                    whileHover={{ scale: 1.01 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className={`relative bg-white dark:bg-zinc-900 border ${palette.border} p-5 rounded-3xl cursor-pointer shadow-sm transition-all overflow-hidden ${palette.bg}`}
                    onClick={() => setSelectedCoachId(isExpanded ? null : coach.id)}
                  >
                    {/* Pulsing ambient ring behind image */}
                    <div 
                      className="absolute -right-20 -bottom-20 w-44 h-44 rounded-full blur-3xl opacity-20 pointer-events-none"
                      style={{ backgroundColor: palette.glowColor }}
                    />

                    <div className="flex items-start gap-4">
                      <div className="relative flex-shrink-0">
                        <img
                          src={coach.photo}
                          alt={coach.name}
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-white dark:border-zinc-850 shadow-md"
                          referrerPolicy="no-referrer"
                        />
                        <div className={`absolute -bottom-1 -right-1 p-1 rounded-lg bg-gradient-to-tr ${palette.gradient} text-white shadow`}>
                          <IconComponent className="w-3.5 h-3.5" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-md ${palette.badge}`}>
                            {coach.sport}
                          </span>
                          <span className="text-[10px] text-zinc-400 font-medium">Exp: {coach.experience}</span>
                        </div>
                        
                        <h4 className="font-display font-black text-sm text-zinc-800 dark:text-zinc-100 tracking-tight flex items-center gap-1">
                          {coach.name}
                        </h4>
                        
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1 italic font-medium">
                          "{coach.specialty}"
                        </p>
                      </div>
                    </div>

                    {/* Expandable Coach Details inside Card */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="mt-4 pt-4 border-t border-zinc-200/55 dark:border-zinc-800/80 space-y-3.5 text-xs text-zinc-650 dark:text-zinc-300"
                        >
                          <p className="leading-relaxed text-zinc-550 dark:text-zinc-400 font-sans">
                            {coach.bio}
                          </p>

                          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                            <div className="p-2 bg-white/60 dark:bg-zinc-950/40 rounded-xl border border-zinc-100 dark:border-zinc-800/50">
                              <span className="block text-zinc-400 text-[9px] uppercase font-bold mb-0.5">🗓️ Batch Hours</span>
                              <span className="font-semibold text-zinc-700 dark:text-zinc-200">{coach.hours}</span>
                            </div>
                            <div className="p-2 bg-white/60 dark:bg-zinc-950/40 rounded-xl border border-zinc-100 dark:border-zinc-800/50">
                              <span className="block text-zinc-400 text-[9px] uppercase font-bold mb-0.5">⭐ Trainee Rating</span>
                              <span className="font-semibold text-zinc-800 dark:text-zinc-100 flex items-center gap-1">
                                {coach.rating} <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> 
                                <span className="text-[9px] font-normal text-zinc-400">({coach.studentsCount} Active)</span>
                              </span>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold text-zinc-400 block tracking-wider">🏆 Key Milestones & Certificates</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coach.awardsList.map((award, idx) => (
                                <span key={idx} className="bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-2 py-0.5 rounded text-[10px] font-medium flex items-center gap-1">
                                  <Award className="w-3 h-3 text-emerald-500" /> {award}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 pt-1.5 justify-end">
                            <a
                              href="tel:8608649937"
                              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Phone className="w-3 h-3" /> Connect with Academy Office
                            </a>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="mt-3 flex items-center justify-end text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">
                      <span>{isExpanded ? "Collapse Details ✕" : "Expand Bio Details →"}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>



        </div>

        {/* RIGHT COLUMN: PREFERENCES, EMERGENCY DESK AND ADMIN BACKUPS */}
        <div className="space-y-4">
          <h3 className="text-sm font-display font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest leading-none">
            Authority Drawer ({role === "admin" ? "Unlocked" : "Admin Only"})
          </h3>

          <div className="space-y-4">
            {/* System Preferences */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-805 p-5 rounded-3xl space-y-4 shadow-sm">
              <h4 className="font-display font-bold text-zinc-800 dark:text-zinc-100 text-sm border-b border-zinc-100 pb-2 flex items-center gap-1.5">
                🎨 Theme Preferences
              </h4>

              <div className="flex items-center justify-between text-xs text-zinc-650 dark:text-zinc-400">
                <span>Display Appearance:</span>
                <button
                  onClick={onToggleDarkMode}
                  className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-xl font-semibold flex items-center gap-2 cursor-pointer transition-colors"
                >
                  {darkMode ? (
                    <>
                      <Sun className="w-4 h-4 text-yellow-500" /> Light Mode
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 text-emerald-500" /> Dark Mode
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Emergency desk */}
            <div className="bg-rose-50/40 dark:bg-rose-950/20 border border-rose-250/30 p-5 rounded-3xl space-y-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-1.5">
                <h4 className="font-display font-bold text-rose-800 dark:text-rose-400 text-sm flex items-center gap-1.5">
                  <ShieldAlert className="w-4.5 h-4.5 text-rose-600 animate-bounce" /> Emergency Desk Lines
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  Fast access primary responsive numbers for parents or trainer injury drills.
                </p>
              </div>

              <button
                onClick={onCallEmergency}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-rose-200 dark:shadow-none cursor-pointer"
              >
                <Phone className="w-4 h-4" /> Call VSA Emergency SOS
              </button>
            </div>

            {/* EXPORT DATA AND DATABASE BACKUP (Admin Restricted) */}
            {role === "admin" ? (
              <div className="space-y-4">
                {/* Reports Export */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-805 p-5 rounded-3xl space-y-4 shadow-sm">
                  <h4 className="font-display font-bold text-zinc-800 dark:text-zinc-100 text-sm border-b border-zinc-100 pb-2">
                    📊 Export CSV Spreadsheet Sheets
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    Download excel-compatible sheets of lists registered in memory.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                    <button
                      onClick={() => onExportCSV("students")}
                      className="py-2.5 bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-850 dark:border-zinc-805 text-zinc-700 dark:text-zinc-305 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-emerald-500" /> Active Cadets CSV
                    </button>
                    <button
                      onClick={() => onExportCSV("bookings")}
                      className="py-2.5 bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-850 dark:border-zinc-805 text-zinc-700 dark:text-zinc-305 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-emerald-500" /> Court Bookings CSV
                    </button>
                  </div>
                </div>

                {/* DB Backup & Restore */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-805 p-5 rounded-3xl space-y-4 shadow-sm">
                  <h4 className="font-display font-bold text-zinc-800 dark:text-zinc-100 text-sm border-b border-zinc-100 pb-2">
                    💾 Serialization Database backup
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    Download complete serialized string files represent active states or paste to restore.
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                    <button
                      onClick={onBackupJson}
                      className="py-2.5 bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-850 dark:border-zinc-805 text-zinc-700 dark:text-zinc-305 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-teal-500" /> Export Backup File
                    </button>
                    <button
                      onClick={() => setIsRestoreOpen(true)}
                      className="py-2.5 bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-855 dark:border-zinc-805 text-zinc-700 dark:text-zinc-305 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-4 h-4 text-amber-500" /> Parse Restore File
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-zinc-50 dark:bg-zinc-950 p-6 rounded-3xl text-center border border-zinc-150 dark:border-zinc-850 text-xs text-zinc-550 space-y-2">
                <Lock className="w-8 h-8 text-zinc-450 mx-auto animate-pulse" />
                <h4 className="font-bold text-zinc-650 dark:text-zinc-300">Operations Restricted</h4>
                <p>Please log in as an administrator to access custom CSV reports exporter, database backup triggers, and restoration settings panels.</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* RESTORE DIALOG OVERLAY */}
      <AnimatePresence>
        {isRestoreOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative space-y-4"
            >
              <button 
                onClick={() => { setIsRestoreOpen(false); setPastedBackup(""); }}
                className="absolute top-4 right-4 p-1 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-650 cursor-pointer"
              >
                ✕
              </button>

              <h3 className="font-display font-bold text-base text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5 pb-2 border-b border-zinc-100">
                <Database className="w-5 h-5 text-emerald-500" /> Restore Database State
              </h3>

              <form onSubmit={handleRestoreSubmit} className="space-y-4 text-xs font-sans">
                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Paste Serialized Backup String *</label>
                  <textarea
                    required
                    rows={6}
                    value={pastedBackup}
                    onChange={e => setPastedBackup(e.target.value)}
                    placeholder='{"students": [...], "bookings": [...] }'
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl font-mono text-[10px]"
                  />
                </div>

                <div className="flex gap-2">
                  <button type="button" onClick={() => { setIsRestoreOpen(false); setPastedBackup(""); }} className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-850 rounded-xl font-semibold text-zinc-550 cursor-pointer">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold cursor-pointer">Verify & Apply Restore</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
