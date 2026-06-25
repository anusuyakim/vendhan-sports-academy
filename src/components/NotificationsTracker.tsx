/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bell, 
  MessageSquare, 
  Send, 
  CheckCheck, 
  Sparkles, 
  Smartphone, 
  Calendar, 
  Cake, 
  Coins, 
  X, 
  Filter, 
  ShieldAlert,
  Users,
  Check,
  Search,
  ExternalLink,
  Clock,
  Settings,
  AlertCircle,
  RefreshCw,
  Loader2,
  Database
} from "lucide-react";
import { NotificationItem, Student, ScheduleSession, WhatsAppLog } from "../types";

interface NotificationsTrackerProps {
  notifications: NotificationItem[];
  students?: Student[];
  sessions?: ScheduleSession[];
  whatsappLogs?: WhatsAppLog[];
  onTriggerCustomWhatsApp: (title: string, message: string, category: string, targets: string[]) => void;
}

const CATEGORIES = [
  { id: "all", label: "All Logs" },
  { id: "reminders", label: "⏰ Reminders" },
  { id: "events", label: "🏆 Tournaments" },
  { id: "attendance", label: "✓ Attendance" },
  { id: "payments", label: "₹ Payments" },
  { id: "birthdays", label: "🎂 Birthdays" }
];

export default function NotificationsTracker({
  notifications,
  students = [],
  sessions = [],
  whatsappLogs = [],
  onTriggerCustomWhatsApp
}: NotificationsTrackerProps) {
  // Navigation for Sub-Tabs
  const [subTab, setSubTab] = useState<"logs" | "broadcaster" | "preActivity">("broadcaster");
  const [activeCategory, setActiveCategory] = useState("all");
  
  // Custom manual logger helper state
  const [customTitle, setCustomTitle] = useState("");
  const [customMsg, setCustomMsg] = useState("");
  const [customCat, setCustomCat] = useState("reminders");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // --- WHATSAPP BROADCASTER CONSOLE STATES ---
  const [waMessage, setWaMessage] = useState(
    "Hi [Parent], warm greeting from Vendhan Sports Academy! Reminding you that standard training is active. Please send your child with standard uniform. Let's practice with full energy! 🏆"
  );
  const [waSearch, setWaSearch] = useState("");
  const [selectedStudents, setSelectedStudents] = useState<Record<string, boolean>>({});
  const [waSendMode, setWaSendMode] = useState<"both" | "separate" | "group">("both");
  const [broadcastLog, setBroadcastLog] = useState<string[]>([]);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastProgress, setBroadcastProgress] = useState(0);
  const [dispatchedTargets, setDispatchedTargets] = useState<{ student: Student; status: "pending" | "sent"; personalizedMsg: string }[]>([]);

  // --- AUTOMATIC 1-HOUR BEFORE ACTIVITY STATES ---
  // Today's simulated weekday is Tuesday
  const [simulatedDay, setSimulatedDay] = useState<string>("Tuesday");
  const [autoReminderLog, setAutoReminderLog] = useState<string[]>([]);

  // --- WHATSAPP LEDGER STATES & RETRY CALLBACK ---
  const [waLedgerSearch, setWaLedgerSearch] = useState("");
  const [waLedgerStatus, setWaLedgerStatus] = useState<"all" | "Pending" | "Delivered" | "Read" | "Failed">("all");

  const handleRetryLog = async (id: string) => {
    try {
      const res = await fetch(`/api/whatsapp-logs/retry/${id}`, {
        method: "POST"
      });
      if (res.ok) {
        alert("Carrier Enqueued: VSA scheduler re-attempting delivery in 5 seconds.");
      } else {
        alert("Operational Failure: Unable to queue carrier retry on backend database.");
      }
    } catch (err) {
      console.error("Retry WhatsApp log carrier error:", err);
    }
  };

  // Automatically tick regular students (attendance >= 85%) on mount or whenever students list changes
  useEffect(() => {
    if (students.length > 0) {
      const initial: Record<string, boolean> = {};
      students.forEach(s => {
        // Automatically check active students with attendancePercent >= 85%
        if (s.status === "Active" && s.attendancePercent && s.attendancePercent >= 85) {
          initial[s.id] = true;
        }
      });
      setSelectedStudents(initial);
    }
  }, [students]);

  // Handle Category Filtering for Matrix Logs
  const filteredNotifications = notifications.filter(not => 
    activeCategory === "all" || not.category === activeCategory
  );

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onTriggerCustomWhatsApp(
      customTitle,
      customMsg,
      customCat,
      ["Parents", "Coaches", "Admin"]
    );
    setIsFormOpen(false);
    setCustomTitle("");
    setCustomMsg("");
  };

  // Pre-configured simulation templates
  const simulateTask = (type: "birthday" | "payment" | "gala") => {
    if (type === "birthday") {
      onTriggerCustomWhatsApp(
        "Happy Birthday, Vihaan! 🎂",
        "Vendhan Sports Academy wishes junior champion Vihaan a spectacular birthday! Keep shining on the skating rink. VSA has added some extra reward stars to your folder!",
        "birthdays",
        ["Parents", "Coaches"]
      );
    } else if (type === "payment") {
      onTriggerCustomWhatsApp(
        "VSA Alert: Monthly Skating dues reminder",
        "Respect parent, a gentle notice that term dues (₹1,000 pending) for Jack Wilson are scheduled before 25 June. You can clear them at the accounts counter.",
        "payments",
        ["Parents"]
      );
    } else {
      onTriggerCustomWhatsApp(
        "Urgent: Session shift due to clay renovation",
        "Morning Silambam batch is moved from Turf Field A to serened indoor Studio Beta for tomorrow only.",
        "reminders",
        ["Parents", "Coaches", "Admin"]
      );
    }
  };

  // --- BROADCAST LOGIC ---
  const handleToggleSelectAll = (checked: boolean) => {
    const next: Record<string, boolean> = {};
    if (checked) {
      students.forEach(s => {
        if (s.status === "Active") {
          next[s.id] = true;
        }
      });
    }
    setSelectedStudents(next);
  };

  const handleToggleRegularOnly = () => {
    const next: Record<string, boolean> = {};
    students.forEach(s => {
      if (s.status === "Active" && s.attendancePercent && s.attendancePercent >= 85) {
        next[s.id] = true;
      }
    });
    setSelectedStudents(next);
  };

  const executeWhatsAppBroadcast = () => {
    const activeTargets = students.filter(s => s.status === "Active" && selectedStudents[s.id]);
    if (activeTargets.length === 0 && (waSendMode === "separate" || waSendMode === "both")) {
      alert("Please check at least one student from the checklist to send separate messages!");
      return;
    }

    setIsBroadcasting(true);
    setBroadcastProgress(5);
    setBroadcastLog(["🚀 Initializing VSA WhatsApp Core Broadcast Engine..."]);

    // Populate active targets list for direct physical dispatching
    const targetsToDispatch = activeTargets.map(kid => {
      const personalizedMsg = waMessage.replace("[Parent]", kid.parentsName).replace("[Name]", kid.name);
      return {
        student: kid,
        status: "pending" as const,
        personalizedMsg
      };
    });
    setDispatchedTargets(targetsToDispatch);

    let step = 0;
    const totalSteps = activeTargets.length + (waSendMode !== "separate" ? 1 : 0);

    const logMessage = (msg: string) => {
      setBroadcastLog(prev => [...prev, msg]);
    };

    const runBroadcastStepper = () => {
      if (waSendMode === "separate" || waSendMode === "both") {
        if (step < activeTargets.length) {
          const kid = activeTargets[step];
          const personalizedMsg = waMessage.replace("[Parent]", kid.parentsName).replace("[Name]", kid.name);
          
          setTimeout(() => {
            logMessage(`📲 Dispatching message stream to +91 ${kid.contact} (${kid.name}'s parent: ${kid.parentsName})... ✅ Simulated!`);
            // Add a dynamic toast trace
            onTriggerCustomWhatsApp(
              `📲 WhatsApp Direct: ${kid.name}`,
              personalizedMsg,
              "reminders",
              [`Parents (${kid.parentsName})`]
            );
            step++;
            setBroadcastProgress(Math.floor((step / totalSteps) * 100));
            runBroadcastStepper();
          }, 1000); // 1.0 second stagger delay
          return;
        }
      }

      // Group Dispatch Step
      if (waSendMode === "group" || waSendMode === "both") {
        setTimeout(() => {
          logMessage("👥 Broadcasting to official VSA Academy WhatsApp Group Channel... ✅ Simulated!");
          onTriggerCustomWhatsApp(
            "👥 WhatsApp Group Broadcast",
            `[Group Alert] ${waMessage.replace("[Parent]", "Parents").replace("[Name]", "Trainees")}`,
            "reminders",
            ["Parents Group", "Coaches", "Admin"]
          );
          setBroadcastProgress(100);
          logMessage("🎉 WhatsApp simulation completed! Direct client-side sending links generated below.");
          setTimeout(() => setIsBroadcasting(false), 2000);
        }, 1200);
      } else {
        setBroadcastProgress(100);
        logMessage("🎉 WhatsApp simulation completed! Direct client-side sending links generated below.");
        setTimeout(() => setIsBroadcasting(false), 2000);
      }
    };

    runBroadcastStepper();
  };

  // Helper to trigger direct WhatsApp Web click-to-chat
  const triggerDirectWhatsAppWeb = (student: Student) => {
    const personalizedText = waMessage
      .replace("[Parent]", student.parentsName)
      .replace("[Name]", student.name);
    const formattedPhone = student.contact.startsWith("91") ? student.contact : `91${student.contact}`;
    const url = `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(personalizedText)}`;
    window.open(url, "_blank");
  };

  // Preset Template loader
  const applyWaTemplate = (templateType: string) => {
    if (templateType === "attendance") {
      setWaMessage("Hi [Parent], brilliant effort from junior athlete [Name] for attending Vendhan Academy training classes regularly! Keep up this high momentum. VSA coaching staff is proud of [Name]! 🌟🏆");
    } else if (templateType === "rainday") {
      setWaMessage("Dear parents, please note that today's outdoor Silambam/Skating practice sessions are CANCELLED due to inclement rainy weather. Be safe and hydrated! - Master R. Vendhan, VSA");
    } else if (templateType === "fees") {
      setWaMessage("Dear Parent of [Name], a kind reminder that the current term athletic coaching fees of ₹1,000 is due. Kindly clear the outstanding amount at the admin office or via online payment. Thank you! - VSA Accounts");
    } else if (templateType === "uniform") {
      setWaMessage("Attention Coach & Trainees: Please ensure [Name] brings standard protective gear, skates/sticks, and the Academy jersey for the upcoming evaluation batch session. Let's strive for gold! 🏆");
    }
  };

  // --- 1-HOUR PRE-ACTIVITY SCHEDULER LOGIC ---
  const todaySessions = sessions.filter(s => s.day === simulatedDay);

  const simulateOneHourReminder = (session: ScheduleSession) => {
    const title = `⏰ [1-Hour Prior Alert] ${session.sportName} (${session.batchName})`;
    const msg = `Dear parents, the VSA ${session.sportName} training class under Coach ${session.coachName} is scheduled to start in exactly 1 hour (${session.timeSlot.split(" - ")[0]}). Trainee attendance checklist is active. Please reach the center on time!`;
    
    // Log in notifications
    onTriggerCustomWhatsApp(title, msg, "reminders", ["Parents", "Coaches"]);
    
    // Append to local countdown simulator log
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setAutoReminderLog(prev => [
      `[${timestamp}] ⚡ Executed 1-hr Auto-WhatsApp Reminder for ${session.sportName} (${session.batchName}) under Coach ${session.coachName}. Broadcasted to ${students.filter(st => st.sport === session.sportName && st.status === "Active").length} matching students.`,
      ...prev
    ]);
  };

  return (
    <div className="space-y-6" id="alerts-system-tracker">
      
      {/* Top Banner introducing navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
            <Bell className="w-6 h-6 text-emerald-500 animate-pulse" />
            Academy Notification & WhatsApp Hub
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Configure automated 1-hour activity reminders, trigger custom separate parent WhatsApp broadcasts, and audit live transmission logs.
          </p>
        </div>

        {/* Global Action buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsFormOpen(true)}
            className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> Rapid Alert
          </button>
        </div>
      </div>

      {/* Main Feature Sub-Tabs selectors */}
      <div className="flex gap-2 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-2xl text-xs font-bold w-full md:max-w-xl">
        <button
          onClick={() => setSubTab("logs")}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer ${subTab === "logs" ? "bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-sm" : "text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200"}`}
        >
          📋 Active Alert Matrix ({filteredNotifications.length})
        </button>
        <button
          onClick={() => setSubTab("broadcaster")}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer ${subTab === "broadcaster" ? "bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-sm animate-pulse" : "text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200"}`}
        >
          💬 WhatsApp Broadcast Console
        </button>
        <button
          onClick={() => setSubTab("preActivity")}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer ${subTab === "preActivity" ? "bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 shadow-sm" : "text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200"}`}
        >
          ⏰ 1-Hr Auto Reminders
        </button>
      </div>

      {/* SUB-TAB CONTENTS */}

      {/* TAB 1: WHATSAPP BROADCAST CONSOLE */}
      {subTab === "broadcaster" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column - Message & Targets Configuration */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-sm text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  1. Compose Custom WhatsApp Message
                </h3>
                <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950 text-emerald-600 font-bold px-2 py-0.5 rounded-lg">
                  WhatsApp Direct Mode
                </span>
              </div>

              {/* Quick Preset Buttons */}
              <div className="space-y-1.5">
                <label className="block text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Quick Preset Templates</label>
                <div className="flex flex-wrap gap-1.5 font-semibold text-[10px]">
                  <button
                    type="button"
                    onClick={() => applyWaTemplate("attendance")}
                    className="px-2.5 py-1 bg-zinc-50 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-zinc-950 dark:hover:bg-emerald-950/40 dark:text-zinc-350 border border-zinc-150 dark:border-zinc-800 rounded-lg transition-colors cursor-pointer"
                  >
                    📈 Regular Praise
                  </button>
                  <button
                    type="button"
                    onClick={() => applyWaTemplate("rainday")}
                    className="px-2.5 py-1 bg-zinc-50 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-zinc-950 dark:hover:bg-emerald-950/40 dark:text-zinc-350 border border-zinc-150 dark:border-zinc-800 rounded-lg transition-colors cursor-pointer"
                  >
                    ⛈️ Rain Cancellation
                  </button>
                  <button
                    type="button"
                    onClick={() => applyWaTemplate("fees")}
                    className="px-2.5 py-1 bg-zinc-50 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-zinc-950 dark:hover:bg-emerald-950/40 dark:text-zinc-350 border border-zinc-150 dark:border-zinc-800 rounded-lg transition-colors cursor-pointer"
                  >
                    ₹ Fees Reminder
                  </button>
                  <button
                    type="button"
                    onClick={() => applyWaTemplate("uniform")}
                    className="px-2.5 py-1 bg-zinc-50 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-zinc-950 dark:hover:bg-emerald-950/40 dark:text-zinc-350 border border-zinc-150 dark:border-zinc-800 rounded-lg transition-colors cursor-pointer"
                  >
                    🥋 Gear & Uniform
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-zinc-550 dark:text-zinc-300 flex items-center gap-1">
                    <span>Message Body</span>
                    <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold px-1.5 py-0.5 rounded text-[9px] animate-pulse">
                      ⚡ Sends to Regular Students & Group by default
                    </span>
                  </label>
                  <span className="text-[10px] text-zinc-400 font-mono">Use <code className="bg-zinc-100 p-0.5 rounded text-zinc-650 dark:bg-zinc-950">[Parent]</code> or <code className="bg-zinc-100 p-0.5 rounded text-zinc-650 dark:bg-zinc-950">[Name]</code> for auto-personalization</span>
                </div>
                <textarea
                  value={waMessage}
                  onChange={e => setWaMessage(e.target.value)}
                  rows={4}
                  className="w-full p-3 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400 font-sans leading-relaxed"
                  placeholder="Type message here..."
                />
              </div>

              {/* Default targets badge indicator */}
              <div className="p-3 bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-2xl text-[11px] text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Default Broadcast Strategy Enabled:</span> This message is automatically configured to dispatch both to the <strong className="underline">VSA WhatsApp Group</strong> and separately to all <strong className="underline">Regular Students</strong> (Active trainees with high attendance ≥ 85%) listed on the right.
                </div>
              </div>

              {/* Sending target select */}
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                  <label className="block text-zinc-500 mb-1">Broadcast Target Channel</label>
                  <select
                    value={waSendMode}
                    onChange={e => setWaSendMode(e.target.value as any)}
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                  >
                    <option value="both">Both (Group & Student Numbers)</option>
                    <option value="separate">Separate Student/Parent Numbers only</option>
                    <option value="group">VSA WhatsApp Group only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-500 mb-1">VSA Group Destination</label>
                  <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 rounded-xl text-zinc-600 dark:text-zinc-350 text-[11px] font-mono flex items-center gap-1.5">
                    💚 Vendhan Sports Academy (Main Channel)
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  disabled={isBroadcasting}
                  onClick={executeWhatsAppBroadcast}
                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 text-white rounded-2xl text-xs font-bold transition-all shadow-md shadow-emerald-150 dark:shadow-none flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {isBroadcasting ? "Executing Broadcast Queue..." : "Transmit WhatsApp Broadcast Now"}
                </button>
              </div>

              {/* Live Broadcast Progress Bar */}
              {isBroadcasting && (
                <div className="space-y-2 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                  <div className="flex justify-between items-center text-[10px] font-bold font-mono">
                    <span className="text-emerald-600">TRANSMISSION PROGRESS</span>
                    <span>{broadcastProgress}%</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-950 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${broadcastProgress}%` }} />
                  </div>
                  
                  {/* Console screen logs */}
                  <div className="bg-zinc-950 text-[10px] text-emerald-400 p-3 rounded-xl font-mono h-28 overflow-y-auto space-y-1 scrollbar-thin">
                    {broadcastLog.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                </div>
              )}

              {/* Real Click-to-Send Dispatch Link Center */}
              {dispatchedTargets.length > 0 && (
                <div className="bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-150 dark:border-emerald-900/40 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-emerald-850 dark:text-emerald-450 flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-emerald-500" />
                      Interactive Dispatch Center ({dispatchedTargets.filter(t => t.status === 'sent').length}/{dispatchedTargets.length} Sent)
                    </h4>
                    <span className="text-[9px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                      Real Dispatch
                    </span>
                  </div>
                  
                  <p className="text-[10.5px] text-zinc-550 dark:text-zinc-400 leading-relaxed">
                    Automatic background dispatches are simulated to avoid setup friction. To <strong>physically deliver</strong> these to the actual parents, click the buttons below to open pre-filled WhatsApp Web windows!
                  </p>

                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1 no-scrollbar border-t border-zinc-150/50 dark:border-zinc-800 pt-2">
                    {dispatchedTargets.map((item, index) => {
                      const formattedPhone = item.student.contact.startsWith("91") ? item.student.contact : `91${item.student.contact}`;
                      const whatsappUrl = `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(item.personalizedMsg)}`;
                      
                      return (
                        <div key={item.student.id} className="p-2.5 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-150 dark:border-zinc-850 flex items-center justify-between gap-3 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-800 transition-all">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-xs text-zinc-800 dark:text-zinc-100">{item.student.name}</span>
                              <span className="text-[9px] text-zinc-400 font-mono">({item.student.parentsName})</span>
                            </div>
                            <p className="text-[10px] text-zinc-500 font-mono truncate max-w-[280px]">+{formattedPhone}: "{item.personalizedMsg}"</p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {item.status === "sent" ? (
                              <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5">
                                <CheckCheck className="w-3.5 h-3.5" /> Sent
                              </span>
                            ) : null}
                            <a
                              href={whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => {
                                setDispatchedTargets(prev => 
                                  prev.map((t, idx) => idx === index ? { ...t, status: "sent" } : t)
                                );
                              }}
                              className={`px-3 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all ${
                                item.status === "sent"
                                  ? "bg-zinc-200 hover:bg-zinc-250 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                                  : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm shadow-emerald-500/15"
                              }`}
                            >
                              <ExternalLink className="w-3 h-3" />
                              {item.status === "sent" ? "Resend" : "Send"}
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Smart Student Selection & Attendance Check */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 space-y-4 shadow-sm flex flex-col h-full">
              
              <div className="space-y-1">
                <h3 className="font-display font-bold text-sm text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-500" />
                  2. Select Recipients Checklist
                </h3>
                <p className="text-[11px] text-zinc-450 leading-relaxed">
                  Active regular students (attendance <span className="text-emerald-600 font-bold">≥ 85%</span>) are marked <span className="text-emerald-500 font-bold">Auto-Ticked</span> for easy daily messaging!
                </p>
              </div>

              {/* Quick Helper Actions */}
              <div className="flex gap-2 font-bold text-[10px]">
                <button
                  type="button"
                  onClick={handleToggleRegularOnly}
                  className="flex-1 py-1 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg transition-colors cursor-pointer"
                >
                  ✓ Ticked Regulars Only
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleSelectAll(true)}
                  className="flex-1 py-1 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-350 rounded-lg transition-colors cursor-pointer border border-zinc-150 dark:border-zinc-800"
                >
                  Check All Active
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleSelectAll(false)}
                  className="flex-1 py-1 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-350 rounded-lg transition-colors cursor-pointer border border-zinc-150 dark:border-zinc-800"
                >
                  Deselect All
                </button>
              </div>

              {/* Search bar inside recipient panel */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  value={waSearch}
                  onChange={e => setWaSearch(e.target.value)}
                  placeholder="Search student or sport..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                />
              </div>

              {/* Scrollable list of active students */}
              <div className="flex-1 overflow-y-auto max-h-[280px] space-y-2 pr-1 no-scrollbar border-t border-zinc-100 dark:border-zinc-800 pt-3">
                {students
                  .filter(s => s.status === "Active")
                  .filter(s => 
                    s.name.toLowerCase().includes(waSearch.toLowerCase()) || 
                    s.sport.toLowerCase().includes(waSearch.toLowerCase())
                  )
                  .map(student => {
                    const isRegular = student.attendancePercent && student.attendancePercent >= 85;
                    const isChecked = !!selectedStudents[student.id];

                    return (
                      <div 
                        key={student.id}
                        onClick={() => {
                          setSelectedStudents(prev => ({ ...prev, [student.id]: !prev[student.id] }));
                        }}
                        className={`p-2.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                          isChecked 
                            ? "bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/40" 
                            : "bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-850 border-zinc-100 dark:border-zinc-850"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {/* Checkbox circle indicator */}
                          <div className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                            isChecked 
                              ? "bg-emerald-500 border-emerald-500 text-white" 
                              : "border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900"
                          }`}>
                            {isChecked && <span className="text-[10px] font-bold">✓</span>}
                          </div>

                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-xs font-bold text-zinc-805 dark:text-zinc-100">{student.name}</h4>
                              <span className="text-[9px] bg-zinc-105 dark:bg-zinc-800 text-zinc-550 dark:text-zinc-300 px-1.5 py-0.2 rounded">
                                {student.sport}
                              </span>
                            </div>
                            <p className="text-[9px] text-zinc-400">
                              Parent: {student.parentsName} • Tel: {student.contact}
                            </p>
                          </div>
                        </div>

                        {/* Status badges */}
                        <div className="text-right flex flex-col items-end gap-1 select-none">
                          <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded-lg ${
                            isRegular 
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400" 
                              : "bg-zinc-100 text-zinc-650 dark:bg-zinc-800 dark:text-zinc-400"
                          }`}>
                            {student.attendancePercent}% Att.
                          </span>
                          {isRegular && (
                            <span className="text-[7.5px] font-bold tracking-wider uppercase text-emerald-600 dark:text-emerald-400 animate-pulse">
                              ⚡ Auto-Ticked
                            </span>
                          )}
                          
                          {/* Quick Launch Direct Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerDirectWhatsAppWeb(student);
                            }}
                            className="p-1 hover:bg-emerald-100 dark:hover:bg-emerald-950 rounded-lg text-emerald-600 dark:text-emerald-400 text-[9px] font-bold flex items-center gap-0.5"
                            title="Directly open prefilled WhatsApp Web chat"
                          >
                            <ExternalLink className="w-2.5 h-2.5" /> Direct Chat
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Summary stats footer */}
              <div className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400 text-center border-t border-zinc-100 dark:border-zinc-800 pt-3">
                Selected Recipients: <span className="text-emerald-500">{Object.values(selectedStudents).filter(Boolean).length}</span> out of {students.filter(s => s.status === "Active").length} active students.
              </div>
            </div>
          </div>

          {/* Dedicated WhatsApp Sending Mechanism Info block */}
          <div className="lg:col-span-12 bg-emerald-50/40 dark:bg-zinc-950/60 p-5 rounded-3xl border border-emerald-200/30 dark:border-emerald-900/30 space-y-4 shadow-sm">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-500" />
              <h4 className="font-display font-bold text-sm text-zinc-800 dark:text-zinc-100">
                💡 VSA WhatsApp Send Protocol & Architecture
              </h4>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div className="space-y-2">
                <h5 className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <span>1. Direct Click-to-Chat (Client-Side Link)</span>
                </h5>
                <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  By clicking the <strong className="text-emerald-600">"Direct Chat"</strong> button next to any recipient, the system constructs a secure, official WhatsApp Web click-to-chat URL:
                </p>
                <code className="block p-2 bg-white dark:bg-zinc-900 rounded-lg text-[10.5px] font-mono break-all text-zinc-500 dark:text-zinc-400 border border-zinc-150 dark:border-zinc-800">
                  https://api.whatsapp.com/send?phone=91[Contact]&text=[EncodedMessage]
                </code>
                <p className="text-zinc-500 leading-relaxed text-[11px]">
                  This automatically opens the official WhatsApp Web/App pre-filled with the tailored custom message. You don't have to type anything or save their phone number in your device contacts first!
                </p>
              </div>

              <div className="space-y-2">
                <h5 className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <span>2. Cloud API Automation (Production Pipeline)</span>
                </h5>
                <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  When you press <strong className="text-emerald-600">"Transmit WhatsApp Broadcast"</strong>, the academy's simulated messaging system queues and processes all recipients sequentially.
                </p>
                <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-150 dark:border-zinc-800 space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Production Integration Option</span>
                  <p className="text-zinc-500 leading-relaxed text-[11px]">
                    To automate this fully (no manual clicking required), you can connect VSA to the official <strong className="text-emerald-600">Meta WhatsApp Cloud API</strong> or <strong className="text-emerald-600">Twilio SMS Gateway</strong> in the server backend. This allows automated 1-hour prior alerts and instant parent reports to be dispatched completely in the background via Node.js.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: AUTOMATIC 1-HOUR BEFORE ACTIVITY REMINDERS */}
      {subTab === "preActivity" && (
        <div className="space-y-6">
          <div className="bg-emerald-500 text-white rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-lg relative overflow-hidden">
            <div className="absolute right-0 top-0 opacity-10 font-sans font-bold text-9xl pointer-events-none select-none">
              1h
            </div>
            <div className="space-y-2 max-w-xl">
              <span className="bg-white/20 text-white text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md">
                ⏰ Automated Background Scheduler
              </span>
              <h3 className="font-display font-bold text-lg">1-Hour Activity Notification Trigger</h3>
              <p className="text-xs text-emerald-50 opacity-90 leading-relaxed">
                Vendhan Sports Academy has built-in automatic background clock integrations that scans the upcoming active sessions, matching parent enrollments, and automatically triggers custom WhatsApp notifications exactly <strong>60 minutes before class starts</strong>.
              </p>
            </div>
            
            <div className="bg-white/10 p-3 rounded-2xl border border-white/20 text-center space-y-1 flex-shrink-0">
              <p className="text-[10px] font-bold uppercase opacity-85">Simulated Active Day</p>
              <select
                value={simulatedDay}
                onChange={e => setSimulatedDay(e.target.value)}
                className="bg-zinc-900/60 text-white text-xs font-bold p-1 rounded-lg border-none focus:ring-1 focus:ring-white outline-none"
              >
                <option value="Monday">Monday</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday</option>
                <option value="Saturday">Saturday</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Left Box: Active Class Schedule Timeline for Today */}
            <div className="md:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-display font-bold text-zinc-800 dark:text-zinc-100 text-sm flex items-center gap-1.5">
                  <Clock className="w-4.5 h-4.5 text-emerald-500" />
                  Simulated Timetable for: {simulatedDay}
                </h4>
                <span className="text-[10px] text-zinc-450 uppercase font-mono">
                  {todaySessions.length} sessions active
                </span>
              </div>

              <div className="space-y-3">
                {todaySessions.map((session) => {
                  // Find kids registered under this sport
                  const matchingStudents = students.filter(st => st.sport === session.sportName && st.status === "Active");
                  
                  return (
                    <div 
                      key={session.id}
                      className="bg-white dark:bg-zinc-900 p-4 border border-zinc-150 dark:border-zinc-800 rounded-3xl shadow-sm space-y-3.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-bold text-sm text-zinc-800 dark:text-zinc-100">{session.sportName}</h5>
                            <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450 font-bold font-mono text-[9px] px-2 py-0.5 rounded-lg">
                              {session.batchName}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-450">
                            Slot time: <strong className="text-zinc-700 dark:text-zinc-300 font-mono">{session.timeSlot}</strong> • Coach: {session.coachName}
                          </p>
                        </div>

                        {/* Status tag */}
                        <div className="text-left sm:text-right">
                          <span className="inline-block text-[9px] bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400 font-bold px-2 py-1 rounded-lg border border-sky-100 dark:border-sky-900/20">
                            ⏰ Auto-Trigger Active
                          </span>
                        </div>
                      </div>

                      {/* Recipient count check */}
                      <div className="bg-zinc-50 dark:bg-zinc-950 p-2 rounded-xl text-[10.5px] text-zinc-500 flex items-center justify-between">
                        <span>👥 Target Trainees: <strong className="text-zinc-700 dark:text-zinc-300">{matchingStudents.length} enrolled</strong></span>
                        <span className="text-zinc-400 font-mono">Will receive individual WhatsApps</span>
                      </div>

                      {/* Trigger button simulation */}
                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => simulateOneHourReminder(session)}
                          className="px-3.5 py-1.5 bg-zinc-900 hover:bg-black text-white dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          ⚡ Fast-Forward to 1-Hour Mark (Simulate Alert)
                        </button>
                      </div>
                    </div>
                  );
                })}

                {todaySessions.length === 0 && (
                  <div className="p-12 text-center text-zinc-450 bg-zinc-50 dark:bg-zinc-950 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-xs">
                    No classes are scheduled on {simulatedDay} in default settings. Choose another simulated day in the dropdown above to test class triggers!
                  </div>
                )}
              </div>
            </div>

            {/* Right Box: Live Trigger Logs */}
            <div className="md:col-span-5 space-y-4">
              <div className="space-y-1">
                <h4 className="font-display font-bold text-zinc-800 dark:text-zinc-100 text-sm flex items-center gap-1.5">
                  <CheckCheck className="w-4.5 h-4.5 text-emerald-500" />
                  Live Scheduler Logs
                </h4>
                <p className="text-[10px] text-zinc-400 leading-relaxed">
                  Real-time monitoring of automated background triggers.
                </p>
              </div>

              <div className="bg-zinc-950 text-emerald-400 rounded-3xl p-4 font-mono text-[10px] h-[320px] overflow-y-auto space-y-2.5 border border-zinc-850 shadow-sm scrollbar-thin">
                <div className="text-zinc-500 italic pb-1">
                  -- VSA Scheduler Cron Daemon listening... --
                </div>
                {autoReminderLog.length > 0 ? (
                  autoReminderLog.map((log, i) => (
                    <div key={i} className="leading-relaxed border-b border-zinc-900 pb-2">
                      {log}
                    </div>
                  ))
                ) : (
                  <div className="text-zinc-600 text-center py-20 italic">
                    No schedule alarms triggered yet. Click the "Fast-Forward to 1-Hour Mark" button next to any class slot on the left to see the scheduler execute its automated WhatsApp dispatch pipeline!
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}
      {subTab === "logs" && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* COLUMN 1: SYSTEM ALERTS & AUTO SIMULATOR */}
          <div className="xl:col-span-1 space-y-5">
            {/* Simulator Shortcut Panel */}
            <div className="bg-emerald-50/50 dark:bg-zinc-950 p-5 rounded-3xl border border-emerald-200/30 space-y-3.5">
              <h4 className="font-display font-bold text-emerald-800 dark:text-emerald-300 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-500 animate-spin" />
                Auto WhatsApp Simulator
              </h4>
              <p className="text-xs text-zinc-650 dark:text-zinc-400 leading-relaxed">
                Trigger simulated automated background tasks (birthdays greetings, term payments dues, clay arena renovations):
              </p>

              <div className="flex flex-col gap-2 pt-1 font-semibold text-xs">
                <button
                  onClick={() => simulateTask("birthday")}
                  className="w-full justify-start px-3.5 py-2.5 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <Cake className="w-4 h-4 text-pink-500 shrink-0" /> Auto Birthday Greetings
                </button>
                
                <button
                  onClick={() => simulateTask("payment")}
                  className="w-full justify-start px-3.5 py-2.5 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-855 border border-zinc-150 dark:border-zinc-800 text-zinc-850 dark:text-zinc-200 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <Coins className="w-4 h-4 text-yellow-500 shrink-0" /> Term Dues Warn
                </button>

                <button
                  onClick={() => simulateTask("gala")}
                  className="w-full justify-start px-3.5 py-2.5 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-855 border border-zinc-150 dark:border-zinc-800 text-zinc-850 dark:text-zinc-200 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <Calendar className="w-4 h-4 text-emerald-500 shrink-0" /> Renovations Notice
                </button>
              </div>
            </div>

            {/* System Notifications Tracker */}
            <div className="bg-white dark:bg-zinc-900 p-5 rounded-3xl border border-zinc-100 dark:border-zinc-800 space-y-4">
              <h3 className="text-xs font-bold text-zinc-455 dark:text-zinc-400 uppercase tracking-wider font-mono">System Broadcast Logs</h3>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 no-scrollbar text-xs">
                {filteredNotifications.map((not) => (
                  <div key={not.id} className="p-3 bg-zinc-50 dark:bg-zinc-850/50 rounded-2xl border border-zinc-100 dark:border-zinc-800 space-y-1.5">
                    <div className="flex justify-between text-[9px] font-mono uppercase text-zinc-400">
                      <span>{not.category}</span>
                      <span>{new Date(not.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <h5 className="font-bold text-zinc-800 dark:text-zinc-200">{not.title}</h5>
                    <p className="text-[11px] text-zinc-500 leading-relaxed">{not.message}</p>
                  </div>
                ))}
                {filteredNotifications.length === 0 && (
                  <p className="text-center py-10 italic text-zinc-400">No logs in this category.</p>
                )}
              </div>
            </div>
          </div>

          {/* COLUMN 2 & 3: PERSISTENT WHATSAPP TRANSMISSION LEDGER (xl:col-span-2) */}
          <div className="xl:col-span-2 space-y-4">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-3xl shadow-sm space-y-5">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
                <div>
                  <h3 className="text-base font-display font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    <Database className="w-5 h-5 text-emerald-500" />
                    WhatsApp Delivery Ledger
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Real-time background-scheduled carrier transmission records from MongoDB Atlas database.
                  </p>
                </div>
                
                {/* Search in Ledger */}
                <div className="relative text-xs">
                  <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-zinc-400" />
                  <input
                    type="text"
                    value={waLedgerSearch}
                    onChange={e => setWaLedgerSearch(e.target.value)}
                    placeholder="Search recipient, phone or body..."
                    className="pl-8 p-2 w-full sm:w-48 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-lg text-zinc-800 dark:text-zinc-100"
                  />
                </div>
              </div>

              {/* Status filter tabs */}
              <div className="flex flex-wrap gap-2 text-[10px] font-bold uppercase select-none">
                <button
                  onClick={() => setWaLedgerStatus("all")}
                  className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${waLedgerStatus === "all" ? "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-800 dark:border-zinc-700" : "bg-zinc-50 border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800 text-zinc-400 hover:text-zinc-700"}`}
                >
                  All Logs ({whatsappLogs.length})
                </button>
                <button
                  onClick={() => setWaLedgerStatus("Pending")}
                  className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${waLedgerStatus === "Pending" ? "bg-yellow-500 text-white border-yellow-500" : "bg-zinc-50 border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800 text-zinc-400 hover:text-zinc-700"}`}
                >
                  Pending ({whatsappLogs.filter(l => l.status === "Pending").length})
                </button>
                <button
                  onClick={() => setWaLedgerStatus("Delivered")}
                  className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${waLedgerStatus === "Delivered" ? "bg-emerald-500 text-white border-emerald-500" : "bg-zinc-50 border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800 text-zinc-400 hover:text-zinc-700"}`}
                >
                  Delivered ({whatsappLogs.filter(l => l.status === "Delivered").length})
                </button>
                <button
                  onClick={() => setWaLedgerStatus("Read")}
                  className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${waLedgerStatus === "Read" ? "bg-sky-500 text-white border-sky-500" : "bg-zinc-50 border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800 text-zinc-400 hover:text-zinc-700"}`}
                >
                  Read ({whatsappLogs.filter(l => l.status === "Read").length})
                </button>
                <button
                  onClick={() => setWaLedgerStatus("Failed")}
                  className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${waLedgerStatus === "Failed" ? "bg-rose-500 text-white border-rose-500" : "bg-zinc-50 border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800 text-zinc-400 hover:text-zinc-755"}`}
                >
                  Failed ({whatsappLogs.filter(l => l.status === "Failed").length})
                </button>
              </div>

              {/* Ledger stream wrapper */}
              <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1 no-scrollbar">
                {(() => {
                  const filteredWa = whatsappLogs.filter(log => {
                    const matchesStatus = waLedgerStatus === "all" || log.status === waLedgerStatus;
                    const query = waLedgerSearch.toLowerCase();
                    const matchesSearch = !waLedgerSearch || 
                      (log.studentName || "").toLowerCase().includes(query) ||
                      (log.parentsName || "").toLowerCase().includes(query) ||
                      log.contact.includes(query) ||
                      log.message.toLowerCase().includes(query);
                    return matchesStatus && matchesSearch;
                  });

                  const sortedFiltered = [...filteredWa].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

                  if (sortedFiltered.length === 0) {
                    return (
                      <div className="p-16 text-center text-zinc-400 text-xs italic bg-zinc-50/50 dark:bg-zinc-950 rounded-2xl">
                        No persistent WhatsApp business logs match your selected filter criteria.
                      </div>
                    );
                  }

                  return sortedFiltered.map((log) => (
                    <div 
                      key={log.id}
                      className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-855 rounded-2xl space-y-3 text-xs shadow-sm transition-all hover:border-emerald-300 dark:hover:border-emerald-800"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        {/* Recipient info */}
                        <div className="space-y-0.5">
                          <p className="font-bold text-zinc-850 dark:text-zinc-100 text-xs">
                            {log.studentName ? `${log.studentName} (${log.parentsName || "Parent"})` : log.parentsName || "VSA Broadcast Target"}
                          </p>
                          <p className="text-[10px] text-zinc-400 font-mono">
                            ☎️ +91 {log.contact} • ID: {log.id} • Category: {log.category || "General"}
                          </p>
                        </div>

                        {/* Status elements */}
                        <div className="flex items-center gap-2">
                          {log.status === "Read" && (
                            <span className="inline-flex items-center gap-1 bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 font-bold px-2.5 py-1 rounded-xl text-[10px] uppercase font-mono border border-sky-100">
                              ✓✓ Read
                            </span>
                          )}
                          {log.status === "Delivered" && (
                            <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold px-2.5 py-1 rounded-xl text-[10px] uppercase font-mono border border-emerald-100">
                              ✓ Delivered
                            </span>
                          )}
                          {log.status === "Pending" && (
                            <span className="inline-flex items-center gap-1.5 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400 font-bold px-2.5 py-1 rounded-xl text-[10px] uppercase font-mono border border-yellow-100 animate-pulse">
                              <Loader2 className="w-3 h-3 animate-spin" />
                              Scheduled
                            </span>
                          )}
                          {log.status === "Failed" && (
                            <span className="inline-flex items-center gap-1 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-bold px-2.5 py-1 rounded-xl text-[10px] uppercase font-mono border border-rose-100 animate-pulse">
                              <AlertCircle className="w-3 h-3" /> Failed
                            </span>
                          )}
                          
                          <span className="text-[10px] text-zinc-400 font-mono">
                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      {/* Msg content box */}
                      <div className="p-3 bg-white dark:bg-zinc-905 border border-zinc-100 dark:border-zinc-800 rounded-xl text-[11px] text-zinc-700 dark:text-zinc-300 font-sans leading-relaxed">
                        {log.message}
                      </div>

                      {/* Error or Retry block */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-zinc-100 dark:border-zinc-850">
                        <span className="text-[10px] text-zinc-400 font-mono">
                          Attempts: <b className="text-zinc-600 dark:text-zinc-300">{log.retryCount || 0} / 3</b> 
                          {log.errorMessage && <span className="text-rose-500 ml-1">({log.errorMessage})</span>}
                        </span>

                        {log.status === "Failed" && (
                          <button
                            onClick={() => handleRetryLog(log.id)}
                            className="px-3 py-1 bg-emerald-55/90 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer font-mono ml-auto"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Retry Dispatch Now
                          </button>
                        )}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* BROADCASTER MODAL */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative space-y-4"
            >
              <button 
                onClick={() => setIsFormOpen(false)}
                className="absolute top-4 right-4 p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-805 rounded-full text-zinc-650 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h2 className="text-base font-display font-bold text-zinc-800 dark:text-white flex items-center gap-1.5 pb-2 border-b border-zinc-105">
                <Send className="w-5 h-5 text-emerald-500" />
                Rapid Alert Broadcast Trigger
              </h2>

              <form onSubmit={handleCustomSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Broadcaster Alert Title *</label>
                  <input
                    type="text"
                    required
                    value={customTitle}
                    onChange={e => setCustomTitle(e.target.value)}
                    placeholder="e.g. Silambam Tournament Uniform Collection"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Alert Category</label>
                    <select
                      value={customCat}
                      onChange={e => setCustomCat(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                    >
                      <option value="reminders">⏰ Class Reminder</option>
                      <option value="events">🏆 Tournament</option>
                      <option value="payments">₹ Payment Warn</option>
                      <option value="birthdays">🎂 Birthday Greeting</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Target dispatch</label>
                    <select className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-855 rounded-xl font-medium">
                      <option value="all">Parents & Coaches</option>
                      <option value="only_p">Only Parents</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Write SMS content *</label>
                  <textarea
                    required
                    rows={3}
                    value={customMsg}
                    onChange={e => setCustomMsg(e.target.value)}
                    placeholder="e.g. Traditional yellow garments are now packed. Collect at admin booth before Friday evening of games."
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl text-xs"
                  />
                </div>

                <div className="flex gap-2">
                  <button type="button" onClick={() => setIsFormOpen(false)} className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-855 rounded-xl font-semibold cursor-pointer">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold cursor-pointer">Transmit WhatsApp</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
