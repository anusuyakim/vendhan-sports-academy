/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Send, 
  Sparkles, 
  BookOpen, 
  Smartphone, 
  Plus, 
  Filter, 
  Check, 
  AlertCircle,
  BellRing
} from "lucide-react";
import { Role, ScheduleSession, ScheduleTemplate } from "../types";

interface ScheduleSectionProps {
  role: Role;
  sessions: ScheduleSession[];
  templates: ScheduleTemplate[];
  onApplyTemplate: (templateId: string) => void;
  onAddSession: (session: Omit<ScheduleSession, "id">) => void;
  onEditSession: (session: ScheduleSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onTriggerWhatsAppLog: (title: string, message: string) => void;
}

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function ScheduleSection({
  role,
  sessions,
  templates,
  onApplyTemplate,
  onAddSession,
  onEditSession,
  onDeleteSession,
  onTriggerWhatsAppLog
}: ScheduleSectionProps) {
  const [activeTab, setActiveTab] = useState<"daily" | "weekly" | "monthly" | "templates">("daily");
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [sportFilter, setSportFilter] = useState("All");

  // Form states to add/edit session
  const [isAddingSession, setIsAddingSession] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingSess, setEditingSess] = useState<ScheduleSession | null>(null);

  const [newSport, setNewSport] = useState("Silambam");
  const [newDay, setNewDay] = useState("Monday");
  const [newTime, setNewTime] = useState("04:30 PM - 05:45 PM");
  const [newCoach, setNewCoach] = useState("");
  const [newBatch, setNewBatch] = useState("Beginners A");

  // Parent WhatsApp Reminder Form state
  const [parentPhone, setParentPhone] = useState("");
  const [selectedRemindSessionId, setSelectedRemindSessionId] = useState("");

  // List of unique sports currently in session pool
  const availableSports = ["All", "Silambam", "Skating", "Chess", "Karate", "Yoga", "Badminton", "Football"];

  // Filtered Sessions
  const filteredSessions = sessions.filter(session => {
    const matchesSport = sportFilter === "All" || session.sportName.toLowerCase() === sportFilter.toLowerCase();
    
    if (activeTab === "daily") {
      return matchesSport && session.day === selectedDay;
    }
    return matchesSport;
  });

  // Handle Quick Class Reminder Simulation
  const handleSimulateReminder = (session: ScheduleSession) => {
    // Generate notification e.g. "Jack's skating class starts in 1 hour."
    let kidName = "Junior Gymnast";
    if (session.sportName === "Skating") kidName = "Jack";
    else if (session.sportName === "Silambam") kidName = "Ananya";
    else if (session.sportName === "Chess") kidName = "Rahul";
    else if (session.sportName === "Karate") kidName = "Aarav";
    else kidName = "Rohan";

    const title = `🔔 ${session.sportName} Training class starts in 1 hour [WhatsApp Reminder]`;
    const msg = `Dear Parent, VSA ${session.sportName} class (${session.batchName}) starts at ${session.timeSlot.split(" - ")[0]} today. Please ensure the trainee wears their standard academy uniform! - Vendhan Sports Academy`;
    
    onTriggerWhatsAppLog(title, msg);
    alert(`WhatsApp Simulation Launched!\n📤 Message Sent To Parent: "${title}"\nContent: "${msg}"`);
  };

  // Handle Parent Phone Number Specific Reminder Dispatch
  const handleSendParentReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentPhone || !selectedRemindSessionId) {
      alert("Please fill in both the phone number and training slot!");
      return;
    }
    const targetSession = sessions.find(s => s.id === selectedRemindSessionId);
    if (!targetSession) return;

    const title = `📲 Parents Timetable Reminder [WhatsApp Direct]`;
    const msg = `Dear Parent, here is the requested Vendhan Sports Academy schedule reminder: ${targetSession.sportName} (${targetSession.batchName}) trains on ${targetSession.day} at ${targetSession.timeSlot} under Coach ${targetSession.coachName}. Contact desk +91 8608649937.`;

    onTriggerWhatsAppLog(title, msg);
    alert(`🚀 Dispatch Success!\nSchedule reminder successfully broadcasted via WhatsApp SMS to parent: +91 ${parentPhone}`);
    setParentPhone("");
  };

  // Handle manual session insertion or update
  const handleCreateSessionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing && editingSess) {
      onEditSession({
        id: editingSess.id,
        sportName: newSport,
        day: newDay,
        timeSlot: newTime,
        coachName: newCoach || "Academy Trainer",
        batchName: newBatch
      });
      alert(`Success! "${newSport}" training session details updated successfully.`);
    } else {
      onAddSession({
        sportName: newSport,
        day: newDay,
        timeSlot: newTime,
        coachName: newCoach || "Academy Trainer",
        batchName: newBatch
      });
      
      // Broadcast notifications
      onTriggerWhatsAppLog(
        `Schedule update: New Class added on ${newDay}`,
        `Parents, Coaches and Admins are noticed: A new ${newSport} Session has been scheduled on ${newDay} at ${newTime}.`
      );
      alert(`Success! "${newSport}" training session added to calendar.`);
    }
    
    setIsAddingSession(false);
    setIsEditing(false);
    setEditingSess(null);
    setNewCoach("");
  };

  const handleStartEdit = (session: ScheduleSession) => {
    setEditingSess(session);
    setNewSport(session.sportName);
    setNewDay(session.day);
    setNewTime(session.timeSlot);
    setNewCoach(session.coachName);
    setNewBatch(session.batchName);
    setIsEditing(true);
    setIsAddingSession(true);
  };

  return (
    <div className="space-y-6" id="schedule-section-board">
      
      {/* Header and Filter Suite */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-zinc-805 dark:text-zinc-100 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-emerald-500 animate-pulse" />
            VSA Active Timetable
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            View training hour brackets, load standard admin-templates, and trigger instant WhatsApp reminder logs.
          </p>
        </div>

        {(role === "admin" || role === "coach") && (
          <button 
            onClick={() => {
              setIsEditing(false);
              setEditingSess(null);
              setNewSport("Silambam");
              setNewDay("Monday");
              setNewTime("04:30 PM - 05:45 PM");
              setNewCoach("");
              setNewBatch("Beginners A");
              setIsAddingSession(true);
            }}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-100 dark:shadow-none transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create Class Session
          </button>
        )}
      </div>

      {/* Sport Category pill filter */}
      <div className="bg-zinc-100/50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-2 rounded-2xl flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-zinc-500 dark:text-zinc-400 font-bold px-2.5">
          Filter Sport:
        </span>
        {availableSports.map(sp => (
          <button
            key={sp}
            onClick={() => setSportFilter(sp)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
              sportFilter === sp 
                ? "bg-emerald-500 text-white shadow-md shadow-emerald-100 dark:shadow-none" 
                : "hover:bg-zinc-150 text-zinc-650 dark:text-zinc-400"
            }`}
          >
            {sp}
          </button>
        ))}
      </div>

      {/* Main Mode Tabs */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 flex gap-4 text-sm">
        <button
          onClick={() => setActiveTab("daily")}
          className={`pb-3 font-semibold transition-colors cursor-pointer relative ${
            activeTab === "daily" ? "text-emerald-500 font-bold" : "text-zinc-500"
          }`}
        >
          Daily View
          {activeTab === "daily" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("weekly")}
          className={`pb-3 font-semibold transition-colors cursor-pointer relative ${
            activeTab === "weekly" ? "text-emerald-500 font-bold" : "text-zinc-500"
          }`}
        >
          Weekly Timetable
          {activeTab === "weekly" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("monthly")}
          className={`pb-3 font-semibold transition-colors cursor-pointer relative ${
            activeTab === "monthly" ? "text-emerald-500 font-bold" : "text-zinc-500"
          }`}
        >
          Monthly Timetable
          {activeTab === "monthly" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
          )}
        </button>
        {(role === "admin" || role === "coach") && (
          <button
            onClick={() => setActiveTab("templates")}
            className={`pb-3 font-semibold transition-colors cursor-pointer relative ${
              activeTab === "templates" ? "text-emerald-500 font-bold" : "text-zinc-500"
            }`}
          >
            Admin Templates
            {activeTab === "templates" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
            )}
          </button>
        )}
      </div>

      {/* Tab Panels */}
      <div className="space-y-4">
        {/* DAILY INTERACTIVE VIEW */}
        {activeTab === "daily" && (
          <div className="space-y-4">
            
            {/* WhatsApp Broadcaster Bento Box */}
            <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/5 dark:from-emerald-950/20 dark:to-zinc-900 border border-emerald-500/20 p-5 rounded-3xl space-y-3 shadow-inner">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-emerald-500 text-white rounded-lg">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm text-zinc-800 dark:text-emerald-300">
                    Parent WhatsApp Reminder Broadcast Dispatch 📲
                  </h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Instantly broadcast any training slots directly to any parent's mobile support number.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSendParentReminder} className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">Parent's WhatsApp Num *</label>
                  <input
                    type="tel"
                    required
                    value={parentPhone}
                    onChange={e => setParentPhone(e.target.value)}
                    placeholder="e.g. 8608649937"
                    className="w-full text-xs p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">Select Active class / slot *</label>
                  <select
                    required
                    value={selectedRemindSessionId}
                    onChange={e => setSelectedRemindSessionId(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                  >
                    <option value="">-- Choose active session --</option>
                    {sessions.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.day} : {s.sportName} - {s.batchName} ({s.timeSlot.split(" - ")[0]})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow transition-colors"
                  >
                    <Send className="w-3.5 h-3.5 animate-pulse" /> Remind Parent via WhatsApp
                  </button>
                </div>
              </form>
            </div>

            {/* Day Selectors */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {WEEKDAYS.map(day => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                    selectedDay === day 
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-900" 
                      : "bg-zinc-50 border border-zinc-100 dark:bg-zinc-850 dark:border-zinc-800 text-zinc-650 dark:text-zinc-400"
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>

            {/* List for the selected day */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSessions.map(session => (
                <div 
                  key={session.id}
                  className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 rounded-2xl shadow-sm flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="bg-emerald-100 dark:bg-emerald-950/40 text-emerald-850 dark:text-emerald-400 text-[10px] font-mono font-bold px-2 py-0.5 rounded">
                        {session.batchName}
                      </span>
                      <span className="text-[11px] font-mono font-bold text-zinc-400">
                        VSA-#{session.id}
                      </span>
                    </div>

                    <h4 className="font-display font-bold text-base text-zinc-855 dark:text-zinc-100">
                      {session.sportName} Team
                    </h4>

                    <div className="text-xs text-zinc-550 dark:text-zinc-400 space-y-1.5 font-sans">
                      <p className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-500" />
                        {session.timeSlot}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-emerald-500" />
                        In-Charge: {session.coachName}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-50 dark:border-zinc-850 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                        ⏰ Auto 1-Hr Alarm Active
                      </span>
                      <button
                        onClick={() => handleSimulateReminder(session)}
                        className="px-2.5 py-1.5 bg-yellow-400 hover:bg-yellow-500 text-zinc-900 text-[10px] font-bold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                        title="Simulate push message to parent"
                      >
                        <Smartphone className="w-3.5 h-3.5" /> Direct WhatsApp Remind
                      </button>
                    </div>

                    {(role === "admin" || role === "coach") && (
                      <div className="flex gap-2 pt-2.5 border-t border-dashed border-zinc-100 dark:border-zinc-800">
                        <button
                          onClick={() => handleStartEdit(session)}
                          className="flex-1 py-1.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 text-[11px] font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          ✏️ Edit Slot
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete this ${session.sportName} class slot?`)) {
                              onDeleteSession(session.id);
                            }
                          }}
                          className="flex-1 py-1.5 px-3 bg-red-50 hover:bg-red-100 text-red-650 dark:bg-red-950/40 dark:text-red-400 text-[11px] font-semibold rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {filteredSessions.length === 0 && (
                <div className="col-span-2 py-10 bg-zinc-50 dark:bg-zinc-850/50 rounded-2xl text-center text-zinc-500 text-xs">
                  No scheduled classes for {selectedDay} under sport filter: "{sportFilter}".
                </div>
              )}
            </div>
          </div>
        )}

        {/* WEEKLY PLAN PANEL */}
        {activeTab === "weekly" && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-zinc-50 dark:bg-zinc-855 border-b border-zinc-150 dark:border-zinc-800 uppercase tracking-wider text-zinc-500 font-semibold font-mono">
                    <th className="p-4 w-32 border-r border-zinc-150 dark:border-zinc-800">Weekday</th>
                    <th className="p-4">Active Academy Sessions (Under Sport: {sportFilter})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-150 dark:divide-zinc-800">
                  {WEEKDAYS.map(day => {
                    const daySessions = sessions.filter(s => s.day === day && (sportFilter === "All" || s.sportName.toLowerCase() === sportFilter.toLowerCase()));
                    return (
                      <tr key={day} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-855/35">
                        <td className="p-4 font-bold text-zinc-800 dark:text-zinc-200 border-r border-zinc-150 dark:border-zinc-800 bg-zinc-50/20">
                          {day}
                        </td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-2">
                            {daySessions.map(s => (
                              <div 
                                key={s.id} 
                                className="bg-emerald-50 dark:bg-zinc-850 border border-emerald-100 dark:border-zinc-800 p-2.5 rounded-xl flex flex-col gap-1 min-w-[150px]"
                              >
                                <span className="font-bold text-emerald-850 dark:text-emerald-400 text-xs">{s.sportName}</span>
                                <span className="text-[10px] text-zinc-500 font-medium">{s.timeSlot.split(" - ")[0]} • {s.batchName}</span>
                                <span className="text-[10px] text-zinc-400">{s.coachName.split(" ").slice(-1)[0]}</span>
                              </div>
                            ))}

                            {daySessions.length === 0 && (
                              <span className="text-zinc-400 italic text-[11px]">Free fields / Clean turf</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MONTHLY CALENDAR VIEW */}
        {activeTab === "monthly" && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-6 rounded-3xl space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h4 className="font-display font-bold text-zinc-800 dark:text-zinc-100 text-sm">Monthly Session Blocks: July 2026</h4>
              <span className="text-xs text-zinc-500 font-mono">31 Days Plan</span>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-mono uppercase text-zinc-400 border-b border-zinc-100 pb-2">
              <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
            </div>

            <div className="grid grid-cols-7 gap-2 text-xs font-mono">
              {/* Empty padding for days */}
              <div className="p-2 bg-transparent text-transparent">30</div>
              <div className="p-2 bg-transparent text-transparent">31</div>
              
              {/* Render 31 Grid blocks */}
              {Array.from({ length: 31 }).map((_, idx) => {
                const dayNum = idx + 1;
                // Simple pattern for class simulation
                const hasClass = dayNum % 2 === 1;
                const isSelected = dayNum === 4; // Simulated active day

                return (
                  <div 
                    key={dayNum} 
                    className={`p-1.5 rounded-lg min-h-[50px] flex flex-col justify-between border ${
                      isSelected 
                        ? "bg-emerald-500 text-white border-emerald-600 font-bold" 
                        : "bg-zinc-50 dark:bg-zinc-850 hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-100 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    <span className="self-start text-[9px] font-bold">{dayNum}</span>
                    {hasClass && (
                      <span className={`w-1.5 h-1.5 rounded-full mx-auto mb-1 ${isSelected ? "bg-white" : "bg-emerald-500"}`} title="Class block active" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ADMIN TEMPLATES LOAD PANEL */}
        {activeTab === "templates" && (
          <div className="space-y-4">
            <div className="bg-emerald-50/50 dark:bg-zinc-950 p-5 rounded-2xl border border-emerald-200/40 text-xs text-emerald-850 dark:text-emerald-400 flex gap-2.5 items-start leading-relaxed">
              <AlertCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <b className="font-bold">What is this?</b> Administrators can seed the live schedule with standard pre-configured templates. Selecting a template below will override current slots with specialized configurations (like Summer Camp and Regular Timetables).
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map(temp => (
                <div 
                  key={temp.id} 
                  className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 rounded-2xl flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <h4 className="font-display font-bold text-zinc-800 dark:text-zinc-100 text-base flex items-center gap-1.5">
                      <BookOpen className="w-4.5 h-4.5 text-emerald-500" />
                      {temp.name}
                    </h4>
                    <p className="text-xs text-zinc-550 dark:text-zinc-400">{temp.description}</p>
                    
                    <div className="border-t border-zinc-100 dark:border-emerald-900/10 pt-2 space-y-2">
                      <b className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono block">Sessions Contained:</b>
                      {temp.sessions.map((s, idx) => (
                        <div key={idx} className="flex justify-between items-center text-[10px] bg-zinc-50 dark:bg-zinc-850 px-2 py-1.5 rounded-lg border border-zinc-100/50 dark:border-zinc-800">
                          <span className="font-bold text-zinc-700 dark:text-zinc-300">{s.sportName} • {s.batchName}</span>
                          <span className="text-zinc-500">{s.timeSlot.split(" - ")[0]}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onApplyTemplate(temp.id);
                      alert(`Template "${temp.name}" applied!\nAll current sessions have been seeded with this design.`);
                    }}
                    className="w-full py-2 bg-emerald-50 px-3 hover:bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-250 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 font-semibold text-xs rounded-xl cursor-pointer"
                  >
                    Apply Template Seeding
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CREATE SESSION MODAL */}
      <AnimatePresence>
        {isAddingSession && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative space-y-4"
            >
              <button 
                onClick={() => {
                  setIsAddingSession(false);
                  setIsEditing(false);
                  setEditingSess(null);
                }}
                className="absolute top-4 right-4 p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-805 rounded-full text-zinc-550 cursor-pointer"
              >
                ✕
              </button>

              <h3 className="font-display font-bold text-lg text-zinc-855 dark:text-zinc-100 flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-amber-500 animate-spin-slow" />
                {isEditing ? "Edit Class Session Slot" : "Add Live Session Slot"}
              </h3>

              <form onSubmit={handleCreateSessionSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Sport Track *</label>
                  <select 
                    value={newSport} 
                    onChange={e => setNewSport(e.target.value)}
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                  >
                    <option value="Silambam">Silambam</option>
                    <option value="Skating">Skating</option>
                    <option value="Chess">Chess</option>
                    <option value="Karate">Karate</option>
                    <option value="Yoga">Yoga</option>
                    <option value="Badminton">Badminton</option>
                    <option value="Football">Football</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Weekday *</label>
                    <select 
                      value={newDay} 
                      onChange={e => setNewDay(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                    >
                      {WEEKDAYS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Batch Name *</label>
                    <input 
                      type="text" 
                      required 
                      value={newBatch} 
                      onChange={e => setNewBatch(e.target.value)} 
                      placeholder="e.g. Beginners Elite"
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Time Slot Bracket *</label>
                  <input 
                    type="text" 
                    required 
                    value={newTime} 
                    onChange={e => setNewTime(e.target.value)} 
                    placeholder="e.g. 05:00 PM - 06:15 PM"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Assigned Coach *</label>
                  <input 
                    type="text" 
                    required 
                    value={newCoach || ""} 
                    onChange={e => setNewCoach(e.target.value)} 
                    placeholder="e.g. Coach Priya Subramanian"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsAddingSession(false);
                      setIsEditing(false);
                      setEditingSess(null);
                    }}
                    className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-705 text-zinc-700 dark:text-zinc-350 rounded-xl font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold cursor-pointer"
                  >
                    {isEditing ? "Save Changes" : "Add to Calendar"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
