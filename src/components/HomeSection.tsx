/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion, AnimatePresence } from "motion/react";

const flyerImage = new URL("../assets/images/vendhan_academy_flyer_1782107823257.jpg", import.meta.url).href;
import { 
  Trophy, 
  CalendarDays, 
  Megaphone, 
  ArrowRight, 
  Phone, 
  Instagram, 
  Facebook, 
  Sparkles, 
  MessageSquare, 
  AlertTriangle, 
  UserCheck, 
  MapPin, 
  Clock, 
  ShieldAlert,
  ChevronRight,
  BellRing
} from "lucide-react";
import { Role, SportEvent, ScheduleSession, Announcement } from "../types";

interface HomeSectionProps {
  role: Role;
  events: SportEvent[];
  sessions: ScheduleSession[];
  announcements: Announcement[];
  onNavigate: (tab: string) => void;
  onOpenNotifications: () => void;
  hasUnreadNotification: boolean;
  onAlertEmergency: () => void;
  onLoginRequest: () => void;
  onVendhanClick?: () => void;
}

export default function HomeSection({
  role,
  events,
  sessions,
  announcements,
  onNavigate,
  onOpenNotifications,
  hasUnreadNotification,
  onAlertEmergency,
  onLoginRequest,
  onVendhanClick
}: HomeSectionProps) {
  const [isFlyerOpen, setIsFlyerOpen] = React.useState(false);
  
  // Filter active events that have space
  const upcomingEvents = events.slice(0, 3);
  
  // Show today's schedule (e.g., Monday as simulated active day)
  const todaySchedules = sessions.filter(s => s.day === "Monday" || s.day === "Saturday").slice(0, 3);

  return (
    <div className="space-y-6" id="home-dashboard">
      {/* Visual Header / Brand Card */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 text-zinc-850 dark:text-zinc-100 shadow-sm"
      >
        {/* Playful Floating Circles */}
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-zinc-50 dark:bg-zinc-800/40 rounded-full blur-2xl" />
        <div className="absolute -left-6 -top-6 w-24 h-24 bg-emerald-500/5 dark:bg-yellow-400/5 rounded-full blur-xl" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 rounded-full text-xs font-semibold tracking-wider text-emerald-650 dark:text-emerald-400 uppercase mb-3 border border-emerald-150 dark:border-emerald-900/50">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-emerald-500" />
              <span>Kids Sports Champion</span>
            </div>
            
            <h1 
              onClick={onVendhanClick}
              className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-1 cursor-pointer select-none text-zinc-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
              title="Click to authenticate"
            >
              Vendhan Sports Academy
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 font-display italic text-lg flex items-center gap-1.5">
              "Get Your Game On" ⚡
            </p>
          </div>

          <button 
            onClick={onOpenNotifications}
            className="self-start md:self-center relative p-3 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 active:scale-95 rounded-2xl flex items-center justify-center transition-all cursor-pointer border border-zinc-200 dark:border-zinc-750"
            title="Open Notification Center"
          >
            <BellRing className="w-5 h-5 text-zinc-650 dark:text-zinc-350" />
            {hasUnreadNotification && (
              <span className="absolute top-2.5 right-2.5 w-3 h-3 bg-yellow-500 rounded-full animate-bounce ring-2 ring-white dark:ring-zinc-900" />
            )}
          </button>
        </div>
      </motion.div>

      {/* Role Notice & Quick Access */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">Current User Profile</p>
            <h3 className="text-base font-semibold text-zinc-800 dark:text-zinc-100 capitalize mt-0.5">
              {role === "admin" ? "👑 Master Administrator" : role === "coach" ? "🏃 Lead Coach Account" : "🧒 Student & Parent Mode"}
            </h3>
          </div>
          {role !== "student_parent" && (
            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 text-xs font-semibold rounded-full uppercase tracking-wider">
              Unlocked
            </span>
          )}
        </div>

        {/* Emergency Triage Button */}
        <button
          onClick={onAlertEmergency}
          className="bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-950/50 text-rose-600 dark:text-rose-400 p-5 rounded-2xl border border-rose-100 dark:border-zinc-800 flex items-center gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="p-3 bg-rose-500 text-white rounded-xl">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-rose-700 dark:text-rose-300 text-sm">Emergency SOS Triage</h4>
            <p className="text-xs text-rose-500 max-w-xs mt-0.5">Instant speed call admin desk & medical responders.</p>
          </div>
          <ChevronRight className="w-5 h-5 text-rose-400 ml-auto" />
        </button>
      </div>

      {/* EXCLUSIVE REGISTERED FLYER BOARD - OFFICIAL SPORTS TIMETABLE NOTICE */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.15 }}
        className="relative bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 rounded-3xl p-5 md:p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden"
      >
        {/* Glow effect */}
        <div className="absolute right-0 top-0 w-36 h-36 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-0 bottom-0 w-36 h-36 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative text-center border-b border-zinc-150 dark:border-zinc-800 pb-4 mb-4">
          <div className="inline-block px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 rounded-full text-[9px] uppercase font-mono tracking-widest text-emerald-600 dark:text-emerald-400 font-black mb-2 border border-emerald-150 dark:border-emerald-900/50">
            📌 Primary Notice Board & Admissions Open
          </div>
          <h3 
            onClick={onVendhanClick}
            className="font-display font-black text-xl md:text-2xl text-zinc-850 dark:text-white uppercase tracking-tight cursor-pointer select-none hover:text-emerald-600 dark:hover:text-emerald-450 transition-colors"
            title="Click to authenticate"
          >
            Vendhan Sports Academy
          </h3>
          <p className="text-[10px] font-mono tracking-wider text-zinc-500 dark:text-zinc-400 uppercase mt-1">
            "Fit Body ★ Strong Mind ★ Bright Future"
          </p>
          <div className="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/25 inline-block px-3 py-1 rounded-lg border border-amber-200/50 dark:border-amber-900/30">
             REGULAR CLASSES SCHEDULE — JUNE 2026 ONWARDS
          </div>
          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-1.5 flex items-center justify-center gap-1">
            📍 Venue: 220P APP Nagar, Oddanchatram
          </p>

          {/* Clean Call-to-Action for Official Flyer Lightbox */}
          <div className="mt-3.5 flex items-center justify-center">
            <button
              type="button"
              onClick={() => setIsFlyerOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 rounded-xl text-xs font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-150 dark:border-emerald-900/50 transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-95"
            >
              <Sparkles className="w-3 h-3 text-emerald-500 animate-pulse" />
              <span>📜 View Official Printed Flyer Poster</span>
            </button>
          </div>
        </div>

        {/* Timetable Morning / Evening Split Grid (Always visible and professional) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-zinc-50 dark:bg-zinc-850/40 rounded-2xl border border-zinc-150 dark:border-zinc-800/60 space-y-3">
            <div className="flex items-center gap-2 border-b border-zinc-150 dark:border-zinc-800 pb-2">
              <span className="p-1 px-2.5 bg-emerald-500 text-white text-[10px] font-black uppercase font-mono rounded-lg">MORNING</span>
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 font-bold">06:00 AM — 07:30 AM</span>
            </div>
            
            <div className="space-y-2.5 text-xs text-zinc-700 dark:text-zinc-300">
              <div className="flex items-start gap-2.5">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold flex-shrink-0">Mon, Tue, Wed:</span>
                <span>🏸 Badminton, Athletics, Aerobics & Weight Loss Training</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold flex-shrink-0">Thu, Fri, Sat:</span>
                <span>🧘 Yoga for Kids & Adults (Asanas, Pranayama & Meditation)</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-zinc-50 dark:bg-zinc-850/40 rounded-2xl border border-zinc-150 dark:border-zinc-800/60 space-y-3">
            <div className="flex items-center gap-2 border-b border-zinc-150 dark:border-zinc-800 pb-2">
              <span className="p-1 px-2.5 bg-amber-500 text-white text-[10px] font-black uppercase font-mono rounded-lg">EVENING</span>
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 font-bold">05:30 PM — 07:00 PM</span>
            </div>
            
            <div className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-1">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">Monday & Tuesday</span>
                <span>♟️ Chess</span>
              </div>
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-1">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">Wednesday & Thursday</span>
                <span>🛼 Skating</span>
              </div>
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-1">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">Friday</span>
                <span>🎵 Music</span>
              </div>
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-1">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">Friday & Saturday</span>
                <span>⚔️ Silambam</span>
              </div>
              <div className="flex items-center justify-between pb-0.5">
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">Saturday & Sunday</span>
                <span>🏹 Archery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Fees & Contacts Footer of the notice */}
        <div className="mt-4 pt-3.5 border-t border-zinc-150 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-2 gap-3 items-center text-center md:text-left">
          <div className="space-y-1">
            <div className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400 flex items-center justify-center md:justify-start gap-1">
              💰 Subscription Fees Structure:
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              🎯 Archery Fees: <span className="font-black text-rose-600 dark:text-rose-400 font-mono text-xs">₹1,199/- PM</span> 
              <span className="mx-2 text-zinc-350 dark:text-zinc-750">|</span> 
              ⚡ All Other Events: <span className="font-black text-emerald-600 dark:text-emerald-400 font-mono text-xs">₹999/- PM</span>
            </p>
          </div>

          <div className="text-center md:text-right space-y-1">
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">Official Academy Helplines & Desks</span>
            <div className="text-xs font-mono font-black text-emerald-600 dark:text-emerald-400 flex flex-wrap gap-2 justify-center md:justify-end">
              <span>📞 8608649937</span>
              <span>•</span>
              <span>📞 9566672112</span>
              <span>•</span>
              <span>📞 9488867887</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* FLYER POSTER LIGHTBOX MODAL */}
      <AnimatePresence>
        {isFlyerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsFlyerOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative max-w-md w-full bg-white dark:bg-zinc-900 rounded-3xl p-5 shadow-2xl border border-zinc-200 dark:border-zinc-800 text-center space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 pb-3">
                <div className="text-left">
                  <h3 className="text-sm font-display font-bold text-zinc-900 dark:text-white">Official printed flyer</h3>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">Vendhan Sports Academy Leaflet</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFlyerOpen(false)}
                  className="px-2.5 py-1.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-all cursor-pointer font-bold text-xs border border-zinc-200 dark:border-zinc-750"
                >
                  ✕ Close
                </button>
              </div>

              {/* Flyer Image Frame */}
              <div className="relative border border-zinc-150 dark:border-zinc-800 rounded-2xl overflow-hidden bg-zinc-50 dark:bg-zinc-950 p-2.5 flex items-center justify-center max-h-[65vh]">
                <img 
                  src={flyerImage}
                  alt="Vendhan Sports Academy Official Flyer Poster"
                  className="max-h-[55vh] object-contain rounded-xl w-full hover:scale-105 transition-transform duration-350"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Action buttons inside flyer modal */}
              <div className="flex items-center justify-between gap-3 pt-2 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                <span>📍 Venue: APP Nagar, Oddanchatram</span>
                <a
                  href={flyerImage}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-colors cursor-pointer"
                >
                  ↗ Open Image
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QUICK LAUNCH CARDS (Parent vs Coach vs Admin) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => onNavigate("Court")}
          className="bg-emerald-50 hover:bg-emerald-100 dark:bg-zinc-900 border border-emerald-100 dark:border-zinc-800 p-4 rounded-2xl text-left hover:scale-[1.02] transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center mb-3">
            <Trophy className="w-5 h-5" />
          </div>
          <h4 className="font-display font-semibold text-zinc-800 dark:text-emerald-100 text-sm group-hover:text-emerald-600 transition-colors">Book a Court</h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">₹100/hr slots</p>
        </button>

        <button
          onClick={() => onNavigate("Events")}
          className="bg-amber-50 hover:bg-amber-100 dark:bg-zinc-900 border border-amber-100 dark:border-zinc-800 p-4 rounded-2xl text-left hover:scale-[1.02] transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center mb-3">
            <CalendarDays className="w-5 h-5" />
          </div>
          <h4 className="font-display font-semibold text-zinc-800 dark:text-amber-100 text-sm group-hover:text-amber-600 transition-colors">Sports & Events</h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Browse 7 sports</p>
        </button>

        <button
          onClick={() => onNavigate("Schedule")}
          className="bg-sky-50 hover:bg-sky-100 dark:bg-zinc-900 border border-sky-100 dark:border-zinc-800 p-4 rounded-2xl text-left hover:scale-[1.02] transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center mb-3">
            <Clock className="w-5 h-5" />
          </div>
          <h4 className="font-display font-semibold text-zinc-800 dark:text-sky-100 text-sm group-hover:text-sky-600 transition-colors">Class Timetable</h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Daily schedules</p>
        </button>

        <button
          onClick={() => {
            if (role === "student_parent") {
              onNavigate("Attendance"); // View stats
            } else {
              onNavigate("Attendance"); // Mark attendance
            }
          }}
          className="bg-purple-50 hover:bg-purple-100 dark:bg-zinc-900 border border-purple-100 dark:border-zinc-800 p-4 rounded-2xl text-left hover:scale-[1.02] transition-all cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-500 text-white flex items-center justify-center mb-3">
            <UserCheck className="w-5 h-5" />
          </div>
          <h4 className="font-display font-semibold text-zinc-800 dark:text-purple-100 text-sm group-hover:text-purple-600 transition-colors">
            {role === "student_parent" ? "My Attendance" : "Mark Attendance"}
          </h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {role === "student_parent" ? "Check percent" : "Sport-wise tracker"}
          </p>
        </button>
      </div>

      {/* HIGHLIGHTED SCROLLING BANNER: Upcoming Events */}
      <div className="space-y-4 bg-gradient-to-r from-amber-500/10 via-amber-600/5 to-transparent p-4 rounded-3xl border border-amber-500/20 shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
            <h2 className="text-base font-display font-black uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              ⭐ Featured Upcoming Tournaments
            </h2>
          </div>
          <button 
            type="button"
            onClick={() => onNavigate("Events")} 
            className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-0.5 hover:underline cursor-pointer bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-xl border border-amber-200/50"
          >
            See All <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="overflow-x-auto pb-1 flex gap-4 no-scrollbar">
          {upcomingEvents.map((evt) => (
            <div 
              key={evt.id}
              onClick={() => onNavigate("Events")}
              className="flex-shrink-0 w-72 bg-gradient-to-b from-white to-amber-50/20 dark:from-zinc-900 dark:to-amber-950/10 rounded-2xl p-4 ring-2 ring-amber-400/80 border-transparent shadow-lg hover:shadow-xl hover:scale-[1.01] transition-all cursor-pointer flex flex-col justify-between relative"
            >
              {/* Highlight Ribbon */}
              <div className="absolute -top-1.5 -right-1.5 bg-gradient-to-r from-amber-500 to-yellow-400 text-white font-mono text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg shadow-md z-10 animate-pulse">
                🏆 Highlights Open
              </div>

              <div>
                <div className="relative h-28 rounded-xl overflow-hidden mb-3 border border-amber-300/30">
                  <img 
                    src={evt.image} 
                    alt={evt.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute top-2 left-2 bg-zinc-950/80 text-amber-400 text-[9px] font-mono font-black border border-amber-400/40 px-2 py-0.5 rounded-md uppercase tracking-wider">
                    {evt.sportName}
                  </span>
                </div>
                <h4 className="font-display font-bold text-zinc-900 dark:text-zinc-100 text-sm line-clamp-1 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                  {evt.title}
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1">
                  {evt.description}
                </p>
              </div>

              <div className="mt-3 pt-3 border-t border-amber-200/50 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400 font-medium">
                <span className="flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                  <CalendarDays className="w-3.5 h-3.5" />
                  {evt.date}
                </span>
                <span className="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-md font-bold text-[10px] border border-amber-300/30">
                  {evt.registeredCount} Kids Listed
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MID PANEL: Current Schedule & Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule Mini list */}
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-3xl border border-zinc-100 dark:border-zinc-800 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
              <Clock className="w-4.5 h-4.5 text-emerald-500 animate-spin-slow" />
              Today's Field Batches (Monday/Saturday)
            </h3>
            <button 
              onClick={() => onNavigate("Schedule")} 
              className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
            >
              Timetable
            </button>
          </div>
          
          <div className="space-y-2.5">
            {todaySchedules.map((session) => (
              <div 
                key={session.id} 
                className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-850 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
                  <div>
                    <h5 className="font-semibold text-zinc-800 dark:text-zinc-150 text-sm">{session.sportName}</h5>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{session.coachName} • {session.batchName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-lg">
                    {session.timeSlot.split(" - ")[0]}
                  </p>
                </div>
              </div>
            ))}
            
            {todaySchedules.length === 0 && (
              <p className="text-xs text-zinc-500 text-center py-4">No sports sessions scheduled for today.</p>
            )}
          </div>
        </div>

        {/* Announcements section */}
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-3xl border border-zinc-100 dark:border-zinc-800 space-y-4 shadow-sm">
          <div className="flex items-center gap-1.5">
            <h3 className="text-base font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
              <Megaphone className="w-4.5 h-4.5 text-amber-500" />
              Notice Board & Announcements
            </h3>
            <span className="bg-zinc-100 dark:bg-zinc-850 px-2 py-0.5 text-[10px] uppercase font-mono rounded font-bold text-zinc-500">Live</span>
          </div>

          <div className="space-y-3 max-h-[220px] overflow-y-auto no-scrollbar">
            {announcements.map((ann) => (
              <div 
                key={ann.id} 
                className={`p-3.5 rounded-2xl border transition-all ${
                  ann.important 
                    ? "bg-amber-50/50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/40" 
                    : "bg-zinc-50 border-zinc-100 dark:bg-zinc-850 dark:border-zinc-800"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {ann.important && (
                    <span className="bg-amber-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                      Urgently
                    </span>
                  )}
                  <h4 className="font-semibold text-zinc-800 dark:text-zinc-100 text-sm">{ann.title}</h4>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 mt-1 leading-relaxed">
                  {ann.content}
                </p>
                <div className="mt-2 text-[10px] text-zinc-400 dark:text-zinc-500 text-right">
                  Posted on {ann.date}
                </div>
              </div>
            ))}

            {announcements.length === 0 && (
              <p className="text-xs text-zinc-500 text-center py-4">No active announcements at this time.</p>
            )}
          </div>
        </div>
      </div>

      {/* GALLERY PREVIEW CAROUSEL */}
      <div className="bg-white dark:bg-zinc-900 p-5 rounded-3xl border border-zinc-100 dark:border-zinc-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
            <span className="w-2.5 h-6 bg-emerald-500 rounded-full inline-block" />
            Academy Life Gallery
          </h3>
          <button 
            onClick={() => onNavigate("Gallery")} 
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
          >
            Full Album <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="relative group h-28 rounded-xl overflow-hidden cursor-pointer bg-zinc-100">
            <img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=200" alt="Sport 1" className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
            <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded">Silambam</span>
          </div>
          <div className="relative group h-28 rounded-xl overflow-hidden cursor-pointer bg-zinc-100">
            <img src="https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?q=80&w=200" alt="Sport 2" className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
            <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded">Skating</span>
          </div>
          <div className="relative group h-28 rounded-xl overflow-hidden cursor-pointer bg-zinc-100">
            <img src="https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=200" alt="Sport 3" className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
            <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded">Chess</span>
          </div>
          <div className="relative group h-28 rounded-xl overflow-hidden cursor-pointer bg-zinc-100">
            <img src="https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=200" alt="Sport 4" className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
            <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded">Football</span>
          </div>
        </div>
      </div>

      {/* ABOUT VENDHAN SPORTS ACADEMY SECTION */}
      <div className="bg-emerald-50/60 dark:bg-zinc-950 p-6 rounded-3xl border border-emerald-100/50 dark:border-zinc-800 flex flex-col md:flex-row gap-6 items-center">
        <div className="flex-shrink-0 w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-lg text-2xl font-bold font-display shadow-emerald-250">
          VSA
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-display font-bold text-emerald-800 dark:text-emerald-300">About Our Training Philosophy</h3>
          <p className="text-xs text-zinc-650 dark:text-zinc-300 leading-relaxed max-w-2xl">
            Established with a vision to build physical agility, strategic concentration, and traditional martial discipline, <b>Vendhan Sports Academy</b> serves over 500+ active students. We offer structured, coach-led sessions across stick battling, inline speed skating, tactics-focused chess modules, and core posture training so that kids have fun while acquiring lifelong skills.
          </p>
          <div className="flex flex-wrap gap-4 pt-1 font-mono text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
            <span className="flex items-center gap-1">📍 Main Indoor Arena, South Bypass Road</span>
            <span className="flex items-center gap-1">⭐ Age Limits: 4 to 16 Years</span>
          </div>
        </div>
      </div>

      {/* FOOTER: Contact and Social Links */}
      <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6 text-center space-y-4">
        <p className="text-xs text-zinc-550 dark:text-zinc-400 max-w-sm mx-auto">
          Need custom corporate booking packages or parent login credentials? Contact our coordinator at the desk.
        </p>
        
        <div className="flex items-center justify-center gap-4">
          <a href="tel:9876543210" className="flex items-center gap-1.5 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-705 rounded-xl text-xs font-semibold text-zinc-800 dark:text-zinc-200 text-decoration-none">
            <Phone className="w-3.5 h-3.5 text-emerald-500" />
            +91 98765 43210
          </a>
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 rounded-xl text-zinc-700 dark:text-zinc-300">
            <Instagram className="w-4 h-4 text-pink-500" />
          </a>
          <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 rounded-xl text-zinc-700 dark:text-zinc-300">
            <Facebook className="w-4 h-4 text-blue-600" />
          </a>
        </div>
        
        <p className="text-[10px] text-zinc-400 uppercase font-mono">
          © 2026 Vendhan Sports Academy. Live Active, Grow Focused.
        </p>
      </div>
    </div>
  );
}
