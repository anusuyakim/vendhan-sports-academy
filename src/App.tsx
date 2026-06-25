/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Home as HomeIcon, 
  Calendar, 
  Clock, 
  Layers, 
  User, 
  Users, 
  Wallet, 
  Camera, 
  Bell, 
  ShieldAlert,
  LogIn,
  Sun,
  Moon,
  AlertTriangle,
  X,
  Sparkles,
  Award,
  Trophy,
  Phone,
  FileCheck2,
  Menu,
  Archive
} from "lucide-react";

import { 
  Role, 
  Student, 
  ArchiveStudent, 
  Sport, 
  SportEvent, 
  ScheduleSession, 
  CourtBooking, 
  CourtPriceSettings, 
  AttendanceRecord, 
  StudentFee, 
  CoachSalary, 
  GalleryItem, 
  Achievement,
  NotificationItem, 
  Announcement, 
  ScheduleTemplate,
  WhatsAppLog
} from "./types";

import { 
  DEFAULT_SPORTS, 
  INITIAL_EVENTS, 
  INITIAL_ANNOUNCEMENTS, 
  DEFAULT_COURT_PRICING, 
  generateArchivedStudents, 
  INITIAL_ACTIVE_STUDENTS, 
  DEFAULT_SCHEDULE_SESSIONS, 
  SCHEDULE_TEMPLATES, 
  INITIAL_FEES, 
  INITIAL_SALARIES, 
  INITIAL_GALLERY, 
  INITIAL_NOTIFICATIONS,
  INITIAL_COURT_BOOKINGS,
  INITIAL_ACHIEVEMENTS
} from "./data";

import { exportToCSV } from "./utils";

// Sub-views
import HomeSection from "./components/HomeSection";
import EventsSection from "./components/EventsSection";
import ScheduleSection from "./components/ScheduleSection";
import CourtSection from "./components/CourtSection";
import AttendanceSection from "./components/AttendanceSection";
import StudentSection from "./components/StudentSection";
import FinanceSection from "./components/FinanceSection";
import AchievementsSection from "./components/AchievementsSection";
import NotificationsTracker from "./components/NotificationsTracker";
import ProfileSection from "./components/ProfileSection";
import VendhanLogo from "./components/VendhanLogo";

export default function App() {
  // --- STATE PERSISTENCE INSTANTIATORS ---
  const [role, setRole] = useState<Role>(() => {
    const saved = localStorage.getItem("vsa_role");
    return (saved as Role) || "student_parent";
  });

  const [activeTab, setActiveTab] = useState<string>("Home");
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("vsa_dark_mode") === "true";
  });

  const [whatsappToast, setWhatsappToast] = useState<{ visible: boolean; title: string; message: string; targets: string[] } | null>(null);
  const [birthdaysChecked, setBirthdaysChecked] = useState(false);

  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [loginId, setLoginId] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const handleHeaderLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    const normalizedId = loginId.trim().toLowerCase();
    if (normalizedId === "admin" && loginPassword === "admin") {
      setRole("admin");
      setIsLoginOpen(false);
      setLoginId("");
      setLoginPassword("");
      setActiveTab("Profile");
      alert("Welcome Admin Master!\nFull access to database configurations unlocked.");
    } else if (normalizedId === "coach" && loginPassword === "coach") {
      setRole("coach");
      setIsLoginOpen(false);
      setLoginId("");
      setLoginPassword("");
      setActiveTab("Profile");
      alert("Welcome Coach Priya!\nDashboard, rosters, attendance registers, and gallery channels unlocked.");
    } else {
      setLoginError("Incorrect ID or Password.");
    }
  };

  // State collections matching database fields
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem("vsa_students");
    return saved ? JSON.parse(saved) : INITIAL_ACTIVE_STUDENTS;
  });

  const [archiveStudents, setArchiveStudents] = useState<ArchiveStudent[]>(() => {
    const saved = localStorage.getItem("vsa_archive");
    if (saved) return JSON.parse(saved);
    const generated = generateArchivedStudents();
    localStorage.setItem("vsa_archive", JSON.stringify(generated));
    return generated;
  });

  const [events, setEvents] = useState<SportEvent[]>(() => {
    const saved = localStorage.getItem("vsa_events");
    return saved ? JSON.parse(saved) : INITIAL_EVENTS;
  });

  const [sessions, setSessions] = useState<ScheduleSession[]>(() => {
    const saved = localStorage.getItem("vsa_sessions");
    return saved ? JSON.parse(saved) : DEFAULT_SCHEDULE_SESSIONS;
  });

  const [bookings, setBookings] = useState<CourtBooking[]>(() => {
    const saved = localStorage.getItem("vsa_bookings");
    return saved ? JSON.parse(saved) : INITIAL_COURT_BOOKINGS;
  });

  const [priceSettings, setPriceSettings] = useState<CourtPriceSettings>(() => {
    const saved = localStorage.getItem("vsa_price_settings");
    return saved ? JSON.parse(saved) : DEFAULT_COURT_PRICING;
  });

  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem("vsa_attendance");
    if (saved) return JSON.parse(saved);
    
    // Seed beautiful mock records so analytics works beautifully out-of-the-box!
    const seedLogs: AttendanceRecord[] = [
      {
        date: "2026-06-24",
        sportName: "Silambam",
        batch: "Morning 6:00 AM",
        records: [
          { studentId: "STU-002", studentName: "Ananya Pillai", present: true, status: "P" },
          { studentId: "STU-008", studentName: "Pranav Chandran", present: true, status: "P" }
        ]
      },
      {
        date: "2026-06-24",
        sportName: "Skating",
        batch: "Evening 5:00 PM",
        records: [
          { studentId: "STU-001", studentName: "Jack Wilson", present: true, status: "P" },
          { studentId: "STU-011", studentName: "Aria Patel", present: false, status: "A" }
        ]
      },
      {
        date: "2026-06-22",
        sportName: "Silambam",
        batch: "Morning 6:00 AM",
        records: [
          { studentId: "STU-002", studentName: "Ananya Pillai", present: true, status: "P" },
          { studentId: "STU-008", studentName: "Pranav Chandran", present: false, status: "A" }
        ]
      },
      {
        date: "2026-06-22",
        sportName: "Chess",
        batch: "Evening 4:30 PM",
        records: [
          { studentId: "STU-003", studentName: "Rahul Srikant", present: true, status: "P" },
          { studentId: "STU-012", studentName: "Sneha Swamy", present: true, status: "L" }
        ]
      },
      {
        date: "2026-06-20",
        sportName: "Silambam",
        batch: "Morning 6:00 AM",
        records: [
          { studentId: "STU-002", studentName: "Ananya Pillai", present: false, status: "A" },
          { studentId: "STU-008", studentName: "Pranav Chandran", present: true, status: "P" }
        ]
      },
      {
        date: "2026-06-20",
        sportName: "Skating",
        batch: "Evening 5:00 PM",
        records: [
          { studentId: "STU-001", studentName: "Jack Wilson", present: true, status: "P" },
          { studentId: "STU-011", studentName: "Aria Patel", present: true, status: "P" }
        ]
      },
      {
        date: "2026-06-18",
        sportName: "Silambam",
        batch: "Morning 6:00 AM",
        records: [
          { studentId: "STU-002", studentName: "Ananya Pillai", present: true, status: "P" },
          { studentId: "STU-008", studentName: "Pranav Chandran", present: true, status: "P" }
        ]
      },
      {
        date: "2026-06-18",
        sportName: "Chess",
        batch: "Evening 4:30 PM",
        records: [
          { studentId: "STU-003", studentName: "Rahul Srikant", present: false, status: "A" },
          { studentId: "STU-012", studentName: "Sneha Swamy", present: true, status: "P" }
        ]
      },
      {
        date: "2026-06-16",
        sportName: "Silambam",
        batch: "Morning 6:00 AM",
        records: [
          { studentId: "STU-002", studentName: "Ananya Pillai", present: true, status: "P" },
          { studentId: "STU-008", studentName: "Pranav Chandran", present: true, status: "P" }
        ]
      },
      {
        date: "2026-06-16",
        sportName: "Skating",
        batch: "Evening 5:00 PM",
        records: [
          { studentId: "STU-001", studentName: "Jack Wilson", present: true, status: "P" },
          { studentId: "STU-011", studentName: "Aria Patel", present: true, status: "L" }
        ]
      }
    ];
    return seedLogs;
  });

  const [fees, setFees] = useState<StudentFee[]>(() => {
    const saved = localStorage.getItem("vsa_fees");
    return saved ? JSON.parse(saved) : INITIAL_FEES;
  });

  const [salaries, setSalaries] = useState<CoachSalary[]>(() => {
    const saved = localStorage.getItem("vsa_salaries");
    return saved ? JSON.parse(saved) : INITIAL_SALARIES;
  });

  const [gallery, setGallery] = useState<GalleryItem[]>(() => {
    const saved = localStorage.getItem("vsa_gallery");
    return saved ? JSON.parse(saved) : INITIAL_GALLERY;
  });

  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem("vsa_achievements");
    return saved ? JSON.parse(saved) : INITIAL_ACHIEVEMENTS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem("vsa_notifications");
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem("vsa_announcements");
    return saved ? JSON.parse(saved) : INITIAL_ANNOUNCEMENTS;
  });

  const [whatsappLogs, setWhatsappLogs] = useState<WhatsAppLog[]>(() => {
    const saved = localStorage.getItem("vsa_whatsapp_logs");
    return saved ? JSON.parse(saved) : [];
  });

  // Emergency dialog triggers
  const [isAlertingEmergency, setIsAlertingEmergency] = useState(false);
  const [hasUnreadNotification, setHasUnreadNotification] = useState(true);

  // --- SYNC STATE TO LOCAL STORAGE AND MONGODB ATLAS ---
  const hasLoadedFromDB = useRef(false);

  const syncCollectionWithDB = async (collectionName: string, data: any) => {
    if (!hasLoadedFromDB.current) return;
    try {
      await fetch(`/api/sync/${collectionName}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
    } catch (err) {
      console.error(`Failed to sync ${collectionName} with MongoDB Atlas:`, err);
    }
  };

  useEffect(() => {
    localStorage.setItem("vsa_role", role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem("vsa_students", JSON.stringify(students));
    syncCollectionWithDB("students", students);
  }, [students]);

  useEffect(() => {
    localStorage.setItem("vsa_archive", JSON.stringify(archiveStudents));
    syncCollectionWithDB("archiveStudents", archiveStudents);
  }, [archiveStudents]);

  useEffect(() => {
    localStorage.setItem("vsa_events", JSON.stringify(events));
    syncCollectionWithDB("events", events);
  }, [events]);

  useEffect(() => {
    localStorage.setItem("vsa_sessions", JSON.stringify(sessions));
    syncCollectionWithDB("sessions", sessions);
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem("vsa_bookings", JSON.stringify(bookings));
    syncCollectionWithDB("bookings", bookings);
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem("vsa_price_settings", JSON.stringify(priceSettings));
    syncCollectionWithDB("priceSettings", priceSettings);
  }, [priceSettings]);

  useEffect(() => {
    localStorage.setItem("vsa_attendance", JSON.stringify(attendanceLogs));
    syncCollectionWithDB("attendanceLogs", attendanceLogs);
  }, [attendanceLogs]);

  useEffect(() => {
    localStorage.setItem("vsa_fees", JSON.stringify(fees));
    syncCollectionWithDB("fees", fees);
  }, [fees]);

  useEffect(() => {
    localStorage.setItem("vsa_salaries", JSON.stringify(salaries));
    syncCollectionWithDB("salaries", salaries);
  }, [salaries]);

  useEffect(() => {
    localStorage.setItem("vsa_gallery", JSON.stringify(gallery));
    syncCollectionWithDB("gallery", gallery);
  }, [gallery]);

  useEffect(() => {
    localStorage.setItem("vsa_achievements", JSON.stringify(achievements));
    syncCollectionWithDB("achievements", achievements);
  }, [achievements]);

  useEffect(() => {
    localStorage.setItem("vsa_notifications", JSON.stringify(notifications));
    syncCollectionWithDB("notifications", notifications);
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("vsa_announcements", JSON.stringify(announcements));
    syncCollectionWithDB("announcements", announcements);
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem("vsa_whatsapp_logs", JSON.stringify(whatsappLogs));
    syncCollectionWithDB("whatsappLogs", whatsappLogs);
  }, [whatsappLogs]);

  const [dbStatus, setDbStatus] = useState<{ status: string; databaseName: string; uriMasked?: string }>({
    status: "Connecting to MongoDB...",
    databaseName: "none"
  });

  // Fetch all academy data and connection status from MongoDB Atlas on load and poll occasionally
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const res = await fetch("/api/all-data");
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data === "object") {
            // Temporary disable sync writing while updating from database
            hasLoadedFromDB.current = false;
            
            if (Array.isArray(data.bookings)) setBookings(data.bookings);
            if (Array.isArray(data.students)) setStudents(data.students);
            if (Array.isArray(data.archiveStudents)) setArchiveStudents(data.archiveStudents);
            if (Array.isArray(data.events)) setEvents(data.events);
            if (Array.isArray(data.sessions)) setSessions(data.sessions);
            if (data.priceSettings && typeof data.priceSettings === "object") setPriceSettings(data.priceSettings);
            if (Array.isArray(data.attendanceLogs)) setAttendanceLogs(data.attendanceLogs);
            if (Array.isArray(data.fees)) setFees(data.fees);
            if (Array.isArray(data.salaries)) setSalaries(data.salaries);
            if (Array.isArray(data.gallery)) setGallery(data.gallery);
            if (Array.isArray(data.achievements)) setAchievements(data.achievements);
            if (Array.isArray(data.notifications)) setNotifications(data.notifications);
            if (Array.isArray(data.announcements)) setAnnouncements(data.announcements);
            if (Array.isArray(data.whatsappLogs)) setWhatsappLogs(data.whatsappLogs);
            
            // Re-enable sync writes after states are set
            setTimeout(() => {
              hasLoadedFromDB.current = true;
            }, 100);
          }
        } else {
          hasLoadedFromDB.current = true;
        }
      } catch (err) {
        console.warn("MongoDB Atlas connection pending. Operating in secure offline cache fallback.", err);
        hasLoadedFromDB.current = true;
      }
    };

    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/mongodb-status");
        if (res.ok) {
          const data = await res.json();
          setDbStatus(data);
        } else {
          setDbStatus({ status: "Offline Mode", databaseName: "localCache" });
        }
      } catch (err) {
        setDbStatus({ status: "Offline Mode", databaseName: "localCache" });
      }
    };

    fetchAllData();
    fetchStatus();

    // Polling interval for true real-time synchronization across devices!
    const interval = setInterval(() => {
      fetchAllData();
      fetchStatus();
    }, 6000); // Highly reactive 6 seconds polling loop

    return () => clearInterval(interval);
  }, []);

  // Dark Mode side effects
  useEffect(() => {
    localStorage.setItem("vsa_dark_mode", String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);
 
  // Birthday Auto-Greeting Simulator Check
  useEffect(() => {
    if (students.length > 0 && archiveStudents.length > 0 && !birthdaysChecked) {
      setBirthdaysChecked(true);
 
      const checkBirthdays = () => {
        const today = new Date();
        const mm = String(today.getMonth() + 1).padStart(2, "0");
        const dd = String(today.getDate()).padStart(2, "0");
        const md = `${mm}-${dd}`;
 
        // Find matches in active students
        const activeMatches = students.filter(s => s.dateOfBirth && s.dateOfBirth.endsWith(md));
        // Find matches in archived students
        const archiveMatches = archiveStudents.filter(s => s.dateOfBirth && s.dateOfBirth.endsWith(md));
 
        const birthdayKids = [...activeMatches, ...archiveMatches];
 
        if (birthdayKids.length > 0) {
          // Trigger automatic notifications for each
          birthdayKids.forEach((kid, idx) => {
            setTimeout(() => {
              triggerAutomaticNotification(
                `🎂 Happy Birthday, ${kid.name}!`,
                `Happy Birthday ${kid.name} from Vendhan Sports Academy! Hope you have an amazing day filled with joy, health, and athletic success! Keep shining! 🏆🎉 - VSA Team`,
                "birthdays",
                ["Parents", "Coaches", "Admin"]
              );
            }, idx * 4000); // Stagger toasts so they don't overlap all at once
          });
        }
      };
 
      // Trigger after a brief 2-second delay on launch so the user can see it render beautifully!
      const timer = setTimeout(checkBirthdays, 2000);
      return () => clearTimeout(timer);
    }
  }, [students, archiveStudents, birthdaysChecked]);
 
  // --- ACTIONS WORKFLOW DISPATCHERS ---

  // Handle Event publishing (Admin & Coach)
  const handleAddEvent = (newEvent: Omit<SportEvent, "id" | "registeredCount">) => {
    const event: SportEvent = {
      ...newEvent,
      id: `evt-${Math.floor(100 + Math.random() * 900)}`,
      registeredCount: 0
    };
    setEvents(prev => [event, ...prev]);

    // Push automatic reminder notification to state
    triggerAutomaticNotification(
      `New tournament open: ${event.title}`,
      `A new competition has been organized. Coach ${event.coachName} is leading the batch. Register now at VSA desk.`,
      "events",
      ["all"]
    );
  };

  const handleEditEvent = (updated: SportEvent) => {
    setEvents(prev => prev.map(e => e.id === updated.id ? updated : e));
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  // Student registration alert trigger
  const handleRegisterEvent = (eventId: string, studentName: string, contact: string) => {
    // Increase registrant count
    setEvents(prev => prev.map(e => e.id === eventId ? { ...e, registeredCount: e.registeredCount + 1 } : e));
    const targetEvent = events.find(e => e.id === eventId);
    
    // Simulate real automatic WhatsApp logs
    triggerAutomaticNotification(
      `${studentName} enrolled in VSA Tournament`,
      `Auto Receipt: Parent (${contact}) enrolled sports candidate ${studentName} successfully in "${targetEvent ? targetEvent.title : "Championship"}". Entry ticket reserved.`,
      "reminders",
      ["Parents", "Admin"]
    );
  };

  // Class Sessions Seeding
  const handleAddSession = (newSess: Omit<ScheduleSession, "id">) => {
    const sess: ScheduleSession = {
      ...newSess,
      id: `sh-${Math.floor(200 + Math.random() * 800)}`
    };
    setSessions(prev => [...prev, sess]);
  };

  const handleApplyTemplate = (templateId: string) => {
    const template = SCHEDULE_TEMPLATES.find(t => t.id === templateId);
    if (!template) return;
    
    // Re-construct session list
    const sessionsList: ScheduleSession[] = template.sessions.map((s, idx) => ({
      ...s,
      id: `sh-temp-${100 + idx}`
    }));
    
    setSessions(sessionsList);
    
    // Notify parents in alerts Matrix
    triggerAutomaticNotification(
      `VSA schedule seed applied: ${template.name}`,
      `Coaches, Parents, and Admins are informed: The training timetables have switched to the standard "${template.name}". Sessions updated.`,
      "reminders",
      ["all"]
    );
  };

  const handleTriggerWhatsAppLog = (title: string, message: string) => {
    triggerAutomaticNotification(title, message, "reminders", ["Parents", "Coaches"]);
  };

  const handleEditSession = (updatedSess: ScheduleSession) => {
    setSessions(prev => prev.map(s => s.id === updatedSess.id ? updatedSess : s));
    triggerAutomaticNotification(
      `Schedule Plan Modified [WhatsApp Alert]`,
      `VSA Notice: The ${updatedSess.sportName} training slot on ${updatedSess.day} has been updated (Time: ${updatedSess.timeSlot}, Coach: ${updatedSess.coachName}, Batch: ${updatedSess.batchName}). Pls note!`,
      "reminders",
      ["all"]
    );
  };

  const handleDeleteSession = (sessionId: string) => {
    const target = sessions.find(s => s.id === sessionId);
    setSessions(prev => prev.filter(s => s.id !== sessionId));
    if (target) {
      triggerAutomaticNotification(
        `Schedule Deleted [WhatsApp Alert]`,
        `VSA Notice: The ${target.sportName} (${target.batchName}) training scheduled on ${target.day} ${target.timeSlot} has been deleted/cancelled. Reach desk for info.`,
        "reminders",
        ["all"]
      );
    }
  };

  // Court Bookings
  const handleAddBooking = async (newBooking: CourtBooking) => {
    // Ensure default status is "Pending Approval" (it enters a pending queue awaiting verification)
    const bookingWithPendingStatus: CourtBooking = {
      ...newBooking,
      status: "Pending Approval"
    };

    // Optimistic client-side state append
    setBookings(prev => [bookingWithPendingStatus, ...prev]);

    // Send automatic request notification alert directly targeting VSA Admin
    triggerAutomaticNotification(
      `New Court Slot Request: ${bookingWithPendingStatus.id}`,
      `Player ${bookingWithPendingStatus.userName} requested ${bookingWithPendingStatus.courtNumber} slot on ${bookingWithPendingStatus.bookingDate} (${bookingWithPendingStatus.bookingTime}). Status: Pending Admin Approval.`,
      "reminders",
      ["Admin"]
    );

    // Save persistence dynamically in host database MongoDB Atlas
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingWithPendingStatus)
      });
      if (res.ok) {
        console.log("Successfully persisted booking into MongoDB Cluster!");
      } else {
        const errJson = await res.json();
        console.warn("MongoDB failed to accept record. Code sync will reconcile on next poll.", errJson);
      }
    } catch (err) {
      console.warn("MongoDB write pending. Record cached locally.", err);
    }
  };

  const handleApproveBooking = async (bookingId: string) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: "Approved" } : b));

    const updated = bookings.find(b => b.id === bookingId);
    if (updated) {
      triggerAutomaticNotification(
        `Court Booking Confirmed: ${updated.id}`,
        `Success! Your court booking request for ${updated.courtNumber} on ${updated.bookingDate} (${updated.bookingTime}) has been Approved by Admin.`,
        "payments",
        ["Parents", "Admin"]
      );
    }

    try {
      await fetch(`/api/bookings/${bookingId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Approved" })
      });
    } catch (e) {
      console.warn("MongoDB status connection unavailable. Status cached offline.", e);
    }
  };

  const handleRejectBooking = async (bookingId: string) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: "Rejected" } : b));

    const updated = bookings.find(b => b.id === bookingId);
    if (updated) {
      triggerAutomaticNotification(
        `Court Booking Request Cancelled`,
        `Notice: Your court booking request for ${updated.courtNumber} on ${updated.bookingDate} (${updated.bookingTime}) has been Rejected/Cancelled by Admin.`,
        "payments",
        ["Parents"]
      );
    }

    try {
      await fetch(`/api/bookings/${bookingId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Rejected" })
      });
    } catch (e) {
      console.warn("MongoDB status connection unavailable. Status cached offline.", e);
    }
  };

  const handleUpdatePriceSettings = (newSettings: CourtPriceSettings) => {
    setPriceSettings(newSettings);
  };

  // Attendance Check-in
  const handleSaveAttendance = (sportName: string, batch: string, records: { studentId: string; studentName: string; present: boolean; status?: "P" | "A" | "L" }[]) => {
    const newLog: AttendanceRecord = {
      date: new Date().toLocaleDateString("en-IN"),
      sportName,
      batch,
      records
    };
    setAttendanceLogs(prev => [newLog, ...prev]);

    // Push separate notification alerts for trainees to WhatsApp logs on backend
    records.forEach(async (rec) => {
      const student = students.find(s => s.id === rec.studentId);
      const parentsName = student?.parentsName || "Parent";
      const contact = student?.contact || "9876543210";
      const statusValue = rec.status || (rec.present ? "P" : "A");

      // Push real-time automated WhatsApp log to backend database!
      try {
        await fetch("/api/whatsapp-logs/trigger-automatic", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "attendance_alert",
            payload: {
              studentId: rec.studentId,
              studentName: rec.studentName,
              parentsName,
              contact,
              sportName,
              status: statusValue,
              batch
            }
          })
        });
      } catch (err) {
        console.error("Failed to post attendance notification to backend database", err);
      }

      // Also trigger browser-side fallback notifications
      if (statusValue === "A") {
        triggerAutomaticNotification(
          `${rec.studentName} marked ABSENT under ${sportName}`,
          `VSA Safety Tracker Alert: ${rec.studentName} was marked Absent for the ${batch} batch under Coach Priya. If this was unnoted, contact coordination.`,
          "attendance",
          ["Parents"]
        );
      } else if (statusValue === "L") {
        triggerAutomaticNotification(
          `${rec.studentName} marked LATE under ${sportName}`,
          `VSA Safety Tracker Alert: ${rec.studentName} was marked Late for the ${batch} batch under Coach Priya. Training session is in progress.`,
          "attendance",
          ["Parents"]
        );
      } else {
        triggerAutomaticNotification(
          `${rec.studentName} checked-in: Present`,
          `VSA Tracker: candidate ${rec.studentName} marked Present for the ${sportName} ${batch} batch class. Reflex logs are updated.`,
          "attendance",
          ["Parents"]
        );
      }
    });
  };

  // Active Student Management
  const handleAddStudent = (newS: Omit<Student, "id">) => {
    const student: Student = {
      ...newS,
      id: `STU-${Math.floor(100 + Math.random() * 900)}`
    };
    setStudents(prev => [student, ...prev]);

    // Fee setup for the new student
    const newFee: StudentFee = {
      id: `fee-stu-${Math.floor(100 + Math.random() * 900)}`,
      studentId: student.id,
      studentName: student.name,
      sportName: student.sport,
      totalDue: 3000,
      paidAmount: 0,
      pendingAmount: 3000,
      status: "Not Paid",
      remarks: "Unpaid active trainee fee",
      dueDate: "2026-07-15",
      paymentHistory: []
    };
    setFees(prev => [newFee, ...prev]);

    // Alert
    triggerAutomaticNotification(
      `New athlete registered: ${student.name}`,
      `Congratulations, ${student.name} is enrolled in VSA tracking list. Digital dashboard credentials are generated. Dues set to ₹3,000.`,
      "reminders",
      ["all"]
    );
  };

  const handleEditStudent = (updatedS: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedS.id ? updatedS : s));
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
    setFees(prev => prev.filter(f => f.studentId !== id));
  };

  const handleArchiveStudentStatus = (id: string) => {
    const targetStudent = students.find(s => s.id === id);
    if (targetStudent) {
      const newArchived: ArchiveStudent = {
        id: targetStudent.id,
        name: targetStudent.name,
        photoUrl: "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=150&auto=format&fit=crop&q=60",
        badgeCount: 3 + Math.floor(Math.random() * 5),
        sports: [targetStudent.sport],
        achievements: ["Regular Session Elite Cadet", "Outstanding physical discipline certificate"],
        joiningDate: targetStudent.joiningDate,
        leavingDate: new Date().toISOString().substring(0, 10),
        reason: "Graduated program / Relocation"
      };
      setArchiveStudents(prev => [newArchived, ...prev]);
    }
    // Flag active student status as archived (disappears from active view)
    setStudents(prev => prev.filter(s => s.id !== id));
    alert("Student dossier committed directly to past student records histories.");
  };

  const handleRestoreStudentStatus = (id: string) => {
    const targetArchived = archiveStudents.find(s => s.id === id);
    if (targetArchived) {
      const restoredActive: Student = {
        id: targetArchived.id,
        name: targetArchived.name,
        parentsName: "Restored Parent",
        contact: "9876543210",
        sport: targetArchived.sports[0] || "Silambam",
        batch: "Morning 6:00 AM",
        joiningDate: targetArchived.joiningDate || new Date().toISOString().substring(0, 10),
        attendancePercent: 90,
        status: "Active"
      };
      setStudents(prev => [restoredActive, ...prev]);
      setArchiveStudents(prev => prev.filter(s => s.id !== id));
      alert(`Restored ${targetArchived.name} successfully back to active students.`);
    }
  };

  // Bulk Import Active roster from pasted JSON
  const handleImportBulkStudents = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!Array.isArray(parsed)) return false;

      const importList: Student[] = parsed.map((item, idx) => ({
        id: `IMP-${100 + idx + Math.floor(Math.random() * 200)}`,
        name: item.name || "Junior Candidate",
        parentsName: item.parentsName || "Parent Desks",
        contact: item.contact || "9876543210",
        sport: item.sport || "Silambam",
        batch: item.batch || "Evening 5:00 PM",
        joiningDate: new Date().toISOString().substring(0, 10),
        attendancePercent: 100,
        status: "Active"
      }));

      setStudents(prev => [...importList, ...prev]);
      return true;
    } catch (e) {
      return false;
    }
  };

  // Finance Dues collecter
  const handleCollectFee = (feeId: string, amount: number) => {
    setFees(prev => prev.map(item => {
      if (item.id === feeId) {
        const newPaid = item.paidAmount + amount;
        const newPending = Math.max(item.totalDue - newPaid, 0);
        const newStatus = newPending === 0 ? "Paid" : newPaid > 0 ? "Partial" : "Not Paid";
        return {
          ...item,
          paidAmount: newPaid,
          pendingAmount: newPending,
          status: newStatus as any,
          paymentHistory: [
            ...item.paymentHistory,
            {
              date: new Date().toLocaleDateString("en-IN"),
              amount,
              method: "Cash ledger clearance",
              receiptId: `REC-${Math.floor(1000 + Math.random() * 9000)}`
            }
          ]
        };
      }
      return item;
    }));
  };

  const handlePayCoachSalary = (salaryId: string) => {
    setSalaries(prev => prev.map(item => {
      if (item.id === salaryId) {
        return {
          ...item,
          paymentStatus: "Paid",
          paidAmount: item.monthlySalary,
          payrollHistory: [
            ...item.payrollHistory,
            {
              month: "June 2026",
              paidDate: new Date().toLocaleDateString("en-IN"),
              amount: item.monthlySalary,
              reference: `TXN-${Math.floor(10000 + Math.random() * 90000)}`
            }
          ]
        };
      }
      return item;
    }));
  };

  const handleUpdateFeeDetails = (updated: StudentFee) => {
    setFees(prev => prev.map(item => item.id === updated.id ? updated : item));
  };

  const handleUpdateSalaryDetails = (updated: CoachSalary) => {
    setSalaries(prev => prev.map(item => item.id === updated.id ? updated : item));
  };

  // Photos album updates
  const handleUploadPhoto = (newP: Omit<GalleryItem, "id" | "uploadedDate">) => {
    const photo: GalleryItem = {
      ...newP,
      id: `gal-${Math.floor(100 + Math.random() * 900)}`,
      uploadedDate: new Date().toLocaleDateString("en-IN")
    };
    setGallery(prev => [photo, ...prev]);

    // Send automatic WhatsApp notification to parents
    triggerAutomaticNotification(
      `📸 New Academy Media Uploaded!`,
      `Hi Parent, a new event file "${photo.caption}" has been posted in the '${photo.sportName}' Gallery. View it now on your dashboard! - Vendhan Sports Academy`,
      "events",
      ["Parents", "Coaches"]
    );
  };

  const handleDeletePhoto = (id: string) => {
    setGallery(prev => prev.filter(p => p.id !== id));
  };

  const handleEditPhoto = (updated: GalleryItem) => {
    setGallery(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  const handleAddAchievement = (newAch: Omit<Achievement, "id">) => {
    const ach: Achievement = {
      ...newAch,
      id: `ach-${Math.floor(100 + Math.random() * 900)}`
    };
    setAchievements(prev => [ach, ...prev]);

    // Send automatic WhatsApp notification to parents
    triggerAutomaticNotification(
      `🏆 New Achievement Secured!`,
      `Hi Parent, we are proud to share that "${ach.studentName || "Our Cadet"}" won the ${ach.medalsCertificates} for "${ach.title}" in ${ach.sportName}. View details on the Wall of Fame! - Vendhan Sports Academy`,
      "events",
      ["Parents", "Coaches", "Admin"]
    );
  };

  const handleEditAchievement = (updated: Achievement) => {
    setAchievements(prev => prev.map(a => a.id === updated.id ? updated : a));
  };

  const handleDeleteAchievement = (id: string) => {
    setAchievements(prev => prev.filter(a => a.id !== id));
  };

  // --- AUTOMATIC ALERTS GENERATOR HELPER ---
  const triggerAutomaticNotification = (title: string, message: string, category: string, targets: string[]) => {
    const alertItem: NotificationItem = {
      id: `not-auto-${Math.floor(1000 + Math.random() * 9000)}`,
      title,
      message,
      category: category as any,
      timestamp: new Date().toISOString(),
      sentTo: targets,
      isWhatsAppSent: true
    };
    setNotifications(prev => [alertItem, ...prev]);
    setHasUnreadNotification(true);

    // Persist real WhatsApp transmission on backend
    fetch("/api/whatsapp-logs/trigger-automatic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "general_broadcast",
        payload: {
          title,
          message,
          category,
          targets
        }
      })
    }).catch(err => console.error("Failed to post general notification to backend", err));

    // Trigger WhatsApp simulator popup alert
    setWhatsappToast({
      visible: true,
      title,
      message,
      targets
    });

    // Dismiss toast after 6 seconds
    setTimeout(() => {
      setWhatsappToast(prev => (prev && prev.title === title ? { ...prev, visible: false } : prev));
    }, 6000);
  };

  // --- EXPORT TO EXCEL COMPATIBLE SHEET (CSV) ---
  const handleExportCSV = (type: "students" | "bookings") => {
    if (type === "students") {
      exportToCSV(students, "VSA_Active_Rosters_2026");
    } else {
      exportToCSV(bookings, "VSA_Turf_Bookings_History_2026");
    }
  };

  // --- DATABASE BACKUP / RESTORE WORKFLOW ---
  const handleBackupStateJson = () => {
    const dbDump = {
      students,
      events,
      sessions,
      bookings,
      attendanceLogs,
      fees,
      salaries,
      gallery,
      notifications
    };
    
    const serialized = JSON.stringify(dbDump, null, 2);
    const element = document.createElement("a");
    const file = new Blob([serialized], { type: "application/json" });
    element.href = URL.createObjectURL(file);
    element.download = `VSA_Database_Backup_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    
    alert("Secure database backup exported successfully! Save the JSON file on your machine.");
  };

  const handleRestoreStateJson = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.students) setStudents(parsed.students);
      if (parsed.events) setEvents(parsed.events);
      if (parsed.sessions) setSessions(parsed.sessions);
      if (parsed.bookings) setBookings(parsed.bookings);
      if (parsed.attendanceLogs) setAttendanceLogs(parsed.attendanceLogs);
      if (parsed.fees) setFees(parsed.fees);
      if (parsed.salaries) setSalaries(parsed.salaries);
      if (parsed.gallery) setGallery(parsed.gallery);
      if (parsed.notifications) setNotifications(parsed.notifications);
      return true;
    } catch (e) {
      return false;
    }
  };

  const handleCallEmergencyTrigger = () => {
    setIsAlertingEmergency(true);
  };  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 font-sans text-zinc-900 dark:text-zinc-100 transition-colors duration-300 flex flex-col lg:flex-row">
      
      {/* 1. DESKTOP / LAPTOP SIDEBAR NAVIGATION (lg:flex, hidden on mobile/tablet) */}
      <aside className="hidden lg:flex flex-col w-68 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 h-screen sticky top-0 shrink-0 justify-between z-40 shadow-sm">
        
        {/* Sidebar Header with Academy Branding */}
        <div className="p-6 border-b border-zinc-150 dark:border-zinc-850">
          <VendhanLogo className="cursor-pointer" size="md" onClick={() => setIsLoginOpen(!isLoginOpen)} />

          {/* Active Role Console Badge */}
          <div className="mt-4 px-3 py-2 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl flex items-center justify-between text-xs border border-emerald-100 dark:border-emerald-900/30">
            <span className="font-bold text-emerald-700 dark:text-emerald-400 uppercase font-mono text-[10px]">Scope Mode:</span>
            <span className="font-semibold text-emerald-800 dark:text-emerald-300 capitalize text-[11px]">
              {role === "student_parent" ? "Guest/Student" : role}
            </span>
          </div>
        </div>

        {/* Sidebar Middle Scroll Menu */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-7 no-scrollbar">
          
          {/* Main sections */}
          <div className="space-y-1.5">
            <p className="px-3 text-[10px] font-mono font-bold tracking-wider text-zinc-400 uppercase">Core Dashboard</p>
            {[
              { id: "Home", label: "Dashboard", Icon: HomeIcon },
              { id: "Events", label: "Academy Events", Icon: Award },
              { id: "Schedule", label: "Timetable", Icon: Clock },
              { id: "Court", label: "Court Booking", Icon: Layers },
              { id: "Achievements", label: "Achievements & Gallery", Icon: Trophy }
            ].map((t) => {
              const IsActive = activeTab === t.id || (t.id === "Achievements" && activeTab === "Gallery");
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    IsActive
                      ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/15"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
                  }`}
                >
                  <t.Icon className={`w-4 h-4 shrink-0 ${t.id === "Achievements" ? "text-amber-500 animate-pulse" : IsActive ? "text-white" : "text-zinc-400 dark:text-zinc-500"}`} />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Coach & Admin Utilities */}
          {role !== "student_parent" && (
            <div className="space-y-1.5">
              <p className="px-3 text-[10px] font-mono font-bold tracking-wider text-zinc-400 uppercase">Management</p>
              
              <button
                onClick={() => setActiveTab("Attendance")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "Attendance"
                    ? "bg-emerald-500 text-white shadow-md"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
                }`}
              >
                <FileCheck2 className="w-4 h-4 shrink-0 text-emerald-500" />
                <span className="truncate">Attendance Log</span>
              </button>

              <button
                onClick={() => setActiveTab("Students")}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "Students"
                    ? "bg-emerald-500 text-white shadow-md"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
                }`}
              >
                <Users className="w-4 h-4 shrink-0 text-indigo-500" />
                <span className="truncate">Student Profiles</span>
              </button>

              {role === "admin" && (
                <button
                  onClick={() => setActiveTab("Archive")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === "Archive"
                      ? "bg-emerald-500 text-white shadow-md"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
                  }`}
                >
                  <Archive className="w-4 h-4 shrink-0 text-teal-500" />
                  <span className="truncate">Archive Directory</span>
                </button>
              )}

              {role === "admin" && (
                <button
                  onClick={() => setActiveTab("Finance")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === "Finance"
                      ? "bg-emerald-500 text-white shadow-md"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
                  }`}
                >
                  <Wallet className="w-4 h-4 shrink-0 text-violet-500" />
                  <span className="truncate">Ledger & Payroll</span>
                </button>
              )}
            </div>
          )}

          {/* System configurations */}
          <div className="space-y-1.5">
            <p className="px-3 text-[10px] font-mono font-bold tracking-wider text-zinc-400 uppercase">Utility & Sync</p>
            <button
              onClick={() => setActiveTab("Notifications")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "Notifications"
                  ? "bg-emerald-500 text-white shadow-md"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
              }`}
            >
              <Bell className="w-4 h-4 shrink-0 text-cyan-500" />
              <span className="truncate">Sim Logs</span>
            </button>

            <button
              onClick={() => setActiveTab("Profile")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "Profile"
                  ? "bg-emerald-500 text-white shadow-md"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
              }`}
            >
              <User className="w-4 h-4 shrink-0 text-amber-500" />
              <span className="truncate">Profile & Settings</span>
            </button>
          </div>

        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-zinc-150 dark:border-zinc-850 space-y-3">
          
          {/* Quick simulation Role switcher directly on PC sidebar! */}
          <div className="flex flex-col gap-1.5 bg-zinc-50 dark:bg-zinc-950 p-2 rounded-xl border border-zinc-150 dark:border-zinc-800">
            <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider px-1">Testing Simulator:</span>
            <div className="grid grid-cols-3 gap-1">
              <button 
                onClick={() => setRole("student_parent")} 
                className={`py-1 rounded text-[10px] font-bold cursor-pointer transition-all ${role === "student_parent" ? "bg-white dark:bg-zinc-800 text-emerald-600 shadow-sm border border-zinc-200 dark:border-zinc-700" : "text-zinc-500 hover:text-zinc-800"}`}
              >
                Guest
              </button>
              <button 
                onClick={() => { setRole("coach"); alert("Switched to Coach Priya simulation"); }} 
                className={`py-1 rounded text-[10px] font-bold cursor-pointer transition-all ${role === "coach" ? "bg-white dark:bg-zinc-800 text-emerald-600 shadow-sm border border-zinc-200 dark:border-zinc-700" : "text-zinc-500 hover:text-zinc-800"}`}
              >
                Coach
              </button>
              <button 
                onClick={() => { setRole("admin"); alert("Switched to Admin simulation"); }} 
                className={`py-1 rounded text-[10px] font-bold cursor-pointer transition-all ${role === "admin" ? "bg-white dark:bg-zinc-800 text-emerald-600 shadow-sm border border-zinc-200 dark:border-zinc-700" : "text-zinc-500 hover:text-zinc-800"}`}
              >
                Admin
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <div className="flex items-center gap-1.5 text-zinc-550">
              <span className={`w-2.5 h-2.5 rounded-full ${dbStatus.status?.toLowerCase() === "connected" ? "bg-emerald-500 animate-pulse" : "bg-amber-450 animate-ping"}`}></span>
              <span className="text-[10px] font-mono font-semibold tracking-tight text-zinc-500">Atlas Live</span>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-500 dark:text-zinc-400 transition-all cursor-pointer"
                title="Toggle Theme"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>

              <button 
                onClick={handleCallEmergencyTrigger}
                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-450 transition-all cursor-pointer font-bold flex items-center gap-1"
                title="Emergency Desks"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
              </button>
            </div>
          </div>
        </div>

      </aside>

      {/* 2. MAIN CONTENT CASE FOR ALL SCREEN SIZES */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* MOBILE & TABLET TOP STICKY HEADER (lg:hidden) */}
        <header className="lg:hidden px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-white dark:bg-zinc-900 w-full sticky top-0 z-40 shadow-sm">
          <div className="flex items-center gap-3">
            {/* Hamburger Button to trigger drawer menu */}
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-1 rounded-xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-all cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 select-none cursor-pointer" onClick={() => setIsLoginOpen(!isLoginOpen)}>
              <VendhanLogo size="sm" showText={true} />
              <span 
                className={`w-1.5 h-1.5 rounded-full inline-block ${
                  dbStatus.status?.toLowerCase() === "connected" 
                    ? "bg-emerald-500 animate-pulse" 
                    : "bg-amber-450 animate-ping"
                }`}
                title={`Atlas Status: ${dbStatus.status}`}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/50 rounded-md text-[9px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-100/60 dark:border-emerald-900/30 font-mono capitalize">
              {role === "student_parent" ? "Guest" : role}
            </span>

            <button 
              onClick={() => setActiveTab("Profile")}
              className={`p-2 rounded-xl transition-all cursor-pointer border ${
                activeTab === "Profile" 
                  ? "bg-emerald-500 text-white border-emerald-400" 
                  : "bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-850 dark:border-zinc-800 text-zinc-650 dark:text-zinc-355"
              }`}
            >
              <User className="w-4 h-4" />
            </button>
          </div>

          {/* Hidden dropdown login directly inside the sticky header */}
          <AnimatePresence>
            {isLoginOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute left-4 right-4 mt-3 p-4 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl z-50 text-xs text-zinc-800 dark:text-zinc-100 space-y-3 top-14"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-500">Staff Verification Gateway</span>
                  <button 
                    type="button" 
                    onClick={(e) => { e.stopPropagation(); setIsLoginOpen(false); setLoginError(""); }}
                    className="text-zinc-400 hover:text-zinc-600 font-bold p-1"
                  >
                    ✕
                  </button>
                </div>
                <form onSubmit={handleHeaderLoginSubmit} className="space-y-2">
                  <div>
                    <input 
                      type="text" 
                      required 
                      placeholder="Login ID" 
                      value={loginId}
                      onChange={e => setLoginId(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                    />
                  </div>
                  <div>
                    <input 
                      type="password" 
                      required 
                      placeholder="Password" 
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl"
                    />
                  </div>
                  {loginError && (
                    <p className="text-rose-500 text-[10px] font-bold">{loginError}</p>
                  )}
                  <button 
                    type="submit" 
                    className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl cursor-pointer"
                  >
                    Access Session
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* TABLET HORIZONTAL SCROLL NAV BAR (md:flex lg:hidden - visible on tablets only) */}
        <nav className="hidden md:flex lg:hidden items-center bg-white dark:bg-zinc-900 px-6 py-2 border-b border-zinc-200 dark:border-zinc-800 gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: "Home", label: "Dashboard", Icon: HomeIcon },
            { id: "Events", label: "Events", Icon: Award },
            { id: "Schedule", label: "Timetable", Icon: Clock },
            { id: "Court", label: "Court", Icon: Layers },
            { id: "Achievements", label: "Achievements", Icon: Trophy }
          ].map((t) => {
            const IsActive = activeTab === t.id || (t.id === "Achievements" && activeTab === "Gallery");
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  IsActive
                    ? "bg-emerald-500 text-white shadow-sm"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                }`}
              >
                <t.Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
          
          {/* Secondary management options shown inline if role is staff */}
          {role !== "student_parent" && (
            <div className="flex items-center gap-2 pl-3 ml-3 border-l border-zinc-200 dark:border-zinc-700">
              <button
                onClick={() => setActiveTab("Attendance")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${activeTab === "Attendance" ? "bg-emerald-500 text-white shadow-sm" : "text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}
              >
                Attendance
              </button>
              <button
                onClick={() => setActiveTab("Students")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${activeTab === "Students" ? "bg-emerald-500 text-white shadow-sm" : "text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}
              >
                Students
              </button>
              {role === "admin" && (
                <button
                  onClick={() => setActiveTab("Archive")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${activeTab === "Archive" ? "bg-emerald-500 text-white shadow-sm" : "text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}
                >
                  Archive
                </button>
              )}
              {role === "admin" && (
                <button
                  onClick={() => setActiveTab("Finance")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${activeTab === "Finance" ? "bg-emerald-500 text-white shadow-sm" : "text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800"}`}
                >
                  Finance
                </button>
              )}
            </div>
          )}
        </nav>

        {/* MAIN BODY PANEL SCROLL CASE - SEAMLESS DEVICE-FRIENDLY SCROLLING */}
        <main className="flex-1 p-4 sm:p-6 md:p-8">
          
          {/* SECURE SUB TABS SWITCH ENGINE */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === "Home" && (
                <HomeSection
                  role={role}
                  events={events}
                  sessions={sessions}
                  announcements={announcements}
                  onNavigate={(tab) => setActiveTab(tab)}
                  onOpenNotifications={() => {
                    setActiveTab("Notifications");
                    setHasUnreadNotification(false);
                  }}
                  hasUnreadNotification={hasUnreadNotification}
                  onAlertEmergency={handleCallEmergencyTrigger}
                  onLoginRequest={() => {
                    setIsLoginOpen(true);
                  }}
                  onVendhanClick={() => {
                    setIsLoginOpen(true);
                  }}
                />
              )}

              {activeTab === "Events" && (
                <EventsSection
                  role={role}
                  sports={DEFAULT_SPORTS}
                  events={events}
                  onAddEvent={handleAddEvent}
                  onEditEvent={handleEditEvent}
                  onDeleteEvent={handleDeleteEvent}
                  onRegisterEvent={handleRegisterEvent}
                />
              )}

              {activeTab === "Schedule" && (
                <ScheduleSection
                  role={role}
                  sessions={sessions}
                  templates={SCHEDULE_TEMPLATES}
                  onApplyTemplate={handleApplyTemplate}
                  onAddSession={handleAddSession}
                  onEditSession={handleEditSession}
                  onDeleteSession={handleDeleteSession}
                  onTriggerWhatsAppLog={handleTriggerWhatsAppLog}
                />
              )}

              {activeTab === "Court" && (
                <CourtSection
                  role={role}
                  bookings={bookings}
                  priceSettings={priceSettings}
                  onAddBooking={handleAddBooking}
                  onUpdatePriceSettings={handleUpdatePriceSettings}
                  onTriggerNotification={triggerAutomaticNotification}
                  dbStatus={dbStatus}
                  onApproveBooking={handleApproveBooking}
                  onRejectBooking={handleRejectBooking}
                />
              )}

              {activeTab === "Attendance" && (
                <AttendanceSection
                  role={role}
                  students={students}
                  attendanceLogs={attendanceLogs}
                  onSaveAttendance={handleSaveAttendance}
                />
              )}

              {activeTab === "Students" && (
                <StudentSection
                  role={role}
                  students={students}
                  archiveStudents={archiveStudents}
                  onAddStudent={handleAddStudent}
                  onEditStudent={handleEditStudent}
                  onDeleteStudent={handleDeleteStudent}
                  onArchiveStudent={handleArchiveStudentStatus}
                  onRestoreStudent={handleRestoreStudentStatus}
                  onImportBulkStudents={handleImportBulkStudents}
                  forceTab="active"
                />
              )}

              {activeTab === "Archive" && (
                <StudentSection
                  role={role}
                  students={students}
                  archiveStudents={archiveStudents}
                  onAddStudent={handleAddStudent}
                  onEditStudent={handleEditStudent}
                  onDeleteStudent={handleDeleteStudent}
                  onArchiveStudent={handleArchiveStudentStatus}
                  onRestoreStudent={handleRestoreStudentStatus}
                  onImportBulkStudents={handleImportBulkStudents}
                  forceTab="archive"
                />
              )}

              {activeTab === "Finance" && (
                <FinanceSection
                  role={role}
                  fees={fees}
                  salaries={salaries}
                  onCollectFee={handleCollectFee}
                  onPayCoachSalary={handlePayCoachSalary}
                  onUpdateFeeDetails={handleUpdateFeeDetails}
                  onUpdateSalaryDetails={handleUpdateSalaryDetails}
                />
              )}

               {(activeTab === "Achievements" || activeTab === "Gallery") && (
                <AchievementsSection
                  role={role}
                  gallery={gallery}
                  achievements={achievements}
                  parentActiveTab={activeTab}
                  onUploadPhoto={handleUploadPhoto}
                  onDeletePhoto={handleDeletePhoto}
                  onEditPhoto={handleEditPhoto}
                  onAddAchievement={handleAddAchievement}
                  onEditAchievement={handleEditAchievement}
                  onDeleteAchievement={handleDeleteAchievement}
                />
              )}

              {activeTab === "Notifications" && (
                <NotificationsTracker
                  notifications={notifications}
                  students={students}
                  sessions={sessions}
                  whatsappLogs={whatsappLogs}
                  onTriggerCustomWhatsApp={(title, msg, cat, targets) => {
                    triggerAutomaticNotification(title, msg, cat, targets);
                  }}
                />
              )}

              {activeTab === "Profile" && (
                <ProfileSection
                  role={role}
                  onRoleChange={setRole}
                  darkMode={darkMode}
                  onToggleDarkMode={() => setDarkMode(!darkMode)}
                  onExportCSV={handleExportCSV}
                  onBackupJson={handleBackupStateJson}
                  onRestoreJson={handleRestoreStateJson}
                  onCallEmergency={handleCallEmergencyTrigger}
                />
              )}
            </motion.div>
          </AnimatePresence>

        </main>

        {/* ROLE BASED SHORTCUT RAILS (Top of bottom bar if space exists) */}
        {role !== "student_parent" && (
          <div className="px-5 py-2.5 bg-emerald-50 dark:bg-zinc-950 border-t border-zinc-150 dark:border-zinc-800 flex items-center justify-between text-xs text-emerald-800 font-bold select-none shrink-0 overflow-x-auto no-scrollbar gap-2">
            <span className="font-mono text-[9px] uppercase tracking-wider bg-emerald-100 px-1.5 py-0.5 rounded mr-1">
              {role} Tools:
            </span>

            <div className="flex gap-1.5 flex-nowrap shrink-0">
              <button 
                onClick={() => setActiveTab("Attendance")} 
                className={`px-2.5 py-1 rounded text-[11px] cursor-pointer flex items-center gap-1 ${activeTab === "Attendance" ? "bg-emerald-500 text-white shadow-sm" : "bg-white hover:bg-zinc-100 dark:bg-zinc-900 hover:text-emerald-600 text-zinc-650"}`}
              >
                <FileCheck2 className="w-3.5 h-3.5" /> Checked Attendance
              </button>
              
              <button 
                onClick={() => setActiveTab("Students")} 
                className={`px-2.5 py-1 rounded text-[11px] cursor-pointer flex items-center gap-1 ${activeTab === "Students" ? "bg-emerald-500 text-white shadow-sm" : "bg-white hover:bg-zinc-100 dark:bg-zinc-900 hover:text-emerald-605 text-zinc-650"}`}
              >
                <Users className="w-3.5 h-3.5" /> Student Profiles
              </button>

              {role === "admin" && (
                <button 
                  onClick={() => setActiveTab("Finance")} 
                  className={`px-2.5 py-1 rounded text-[11px] cursor-pointer flex items-center gap-1 ${activeTab === "Finance" ? "bg-emerald-500 text-white shadow-sm" : "bg-white hover:bg-zinc-100 dark:bg-zinc-900 hover:text-emerald-605 text-zinc-650"}`}
                >
                  <Wallet className="w-3.5 h-3.5" /> Ledgers & Payroll
                </button>
              )}
            </div>
            
            <button 
              onClick={() => setActiveTab("Notifications")}
              className="text-emerald-600 text-[10px] uppercase font-bold hover:underline cursor-pointer flex items-center gap-1 ml-auto shrink-0"
            >
              Sim Logs →
            </button>
          </div>
        )}

        {/* BOTTOM FIXED NAVIGATION BAR (Only visible on mobile/portrait) */}
        <nav className="md:hidden px-5 py-3 bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-150 dark:border-zinc-800 flex justify-around items-center sticky bottom-0 z-45 shrink-0 select-none">
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setActiveTab("Home")}
            className={`flex flex-col items-center gap-0.5 cursor-pointer p-1.5 transition-all w-16 text-center ${
              activeTab === "Home" 
                ? "text-emerald-500 font-bold scale-105 font-sans" 
                : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300"
            }`}
          >
            <HomeIcon className="w-5 h-5 flex-shrink-0" />
            <span className="text-[10px] tracking-tight">Home</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setActiveTab("Events")}
            className={`flex flex-col items-center gap-0.5 cursor-pointer p-1.5 transition-all w-16 text-center ${
              activeTab === "Events" 
                ? "text-emerald-500 font-bold scale-105" 
                : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300"
            }`}
          >
            <Award className="w-5 h-5 flex-shrink-0" />
            <span className="text-[10px] tracking-tight">Events</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setActiveTab("Schedule")}
            className={`flex flex-col items-center gap-0.5 cursor-pointer p-1.5 transition-all w-16 text-center ${
              activeTab === "Schedule" 
                ? "text-emerald-500 font-bold scale-105" 
                : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300"
            }`}
          >
            <Clock className="w-5 h-5 flex-shrink-0" />
            <span className="text-[10px] tracking-tight">Schedule</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setActiveTab("Court")}
            className={`flex flex-col items-center gap-0.5 cursor-pointer p-1.5 transition-all w-16 text-center ${
              activeTab === "Court" 
                ? "text-emerald-500 font-bold scale-105" 
                : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300"
            }`}
          >
            <Layers className="w-5 h-5 flex-shrink-0" />
            <span className="text-[10px] tracking-tight">Court</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setActiveTab("Achievements")}
            className={`flex flex-col items-center gap-0.5 cursor-pointer p-1.5 transition-all w-16 text-center ${
              activeTab === "Achievements" || activeTab === "Gallery"
                ? "text-emerald-500 font-bold scale-105" 
                : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300"
            }`}
          >
            <Trophy className={`w-5 h-5 flex-shrink-0 ${activeTab === "Achievements" || activeTab === "Gallery" ? "text-amber-500 animate-pulse" : ""}`} />
            <span className="text-[10px] tracking-tight">Achievements</span>
          </motion.button>
        </nav>

      </div>

      {/* EMERGENCY HIGH-CONTRAST CONSOLE MODAL OVERLAY */}
      <AnimatePresence>
        {isAlertingEmergency && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-55">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-zinc-950 text-white rounded-3xl p-6 max-w-sm w-full border-t-8 border-rose-600 space-y-6 text-center shadow-2xl relative"
            >
              <button 
                onClick={() => setIsAlertingEmergency(false)}
                className="absolute top-4 right-4 p-1 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-2">
                <div className="w-16 h-16 bg-rose-950/40 text-rose-550 border-2 border-rose-550 rounded-full flex items-center justify-center mx-auto text-3xl font-black animate-pulse">
                  🚨
                </div>
                <h3 className="font-display font-bold text-xl text-rose-500">Emergency Desk Center</h3>
                <p className="text-xs text-zinc-400 leading-relaxed max-w-xs mx-auto">
                  Immediate triage lines for Vendhan Sports Academy. Touch a number below to launch call.
                </p>
              </div>

              {/* Injury and coordination support details */}
              <div className="space-y-2.5 text-xs font-mono text-left max-w-xs mx-auto">
                <a 
                  href="tel:9876543211"
                  className="p-3.5 bg-zinc-900 hover:bg-zinc-850 rounded-xl flex items-center justify-between border border-zinc-805 text-decoration-none text-white block cursor-pointer"
                >
                  <div>
                    <p className="font-bold text-white uppercase text-[10px] text-zinc-400">Administration Desk</p>
                    <p className="text-rose-455 font-semibold text-xs">+91 98765 43211</p>
                  </div>
                  <Phone className="w-4 h-4 text-emerald-500" />
                </a>

                <a 
                  href="tel:9876543212"
                  className="p-3.5 bg-zinc-900 hover:bg-zinc-850 rounded-xl flex items-center justify-between border border-zinc-805 text-decoration-none text-white block cursor-pointer"
                >
                  <div>
                    <p className="font-bold text-white uppercase text-[10px] text-zinc-400">Senior Medical Drills</p>
                    <p className="text-rose-455 font-semibold text-xs">+91 98765 43212</p>
                  </div>
                  <Phone className="w-4 h-4 text-emerald-500" />
                </a>
              </div>

              <button
                type="button"
                onClick={() => setIsAlertingEmergency(false)}
                className="w-full py-2.5 bg-zinc-850 hover:bg-zinc-800 text-zinc-300 font-semibold text-xs rounded-xl cursor-pointer"
              >
                Dismiss Emergency Triage Screen
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MOBILE / TABLET SLIDE-OUT NAVIGATION DRAWER */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-55 lg:hidden flex">
            {/* Click outside backdrop to close */}
            <div className="absolute inset-0" onClick={() => setIsMobileMenuOpen(false)} />

            <motion.div 
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="relative w-72 max-w-[85vw] h-full bg-white dark:bg-zinc-900 shadow-2xl flex flex-col justify-between z-10"
            >
              {/* Close Button */}
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Drawer Content */}
              <div className="flex flex-col h-full justify-between">
                <div>
                  {/* Brand Header */}
                  <div className="p-6 border-b border-zinc-150 dark:border-zinc-850">
                    <VendhanLogo size="sm" showText={true} />

                    <div className="mt-4 px-3 py-2 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl flex items-center justify-between text-xs border border-emerald-100 dark:border-emerald-900/30">
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 uppercase font-mono text-[9px]">Active:</span>
                      <span className="font-semibold text-emerald-800 dark:text-emerald-300 capitalize text-[10px]">
                        {role === "student_parent" ? "Guest/Student" : role}
                      </span>
                    </div>
                  </div>

                  {/* Links Scroll Area */}
                  <div className="px-4 py-6 space-y-6 overflow-y-auto max-h-[60vh] no-scrollbar">
                    <div className="space-y-1">
                      <p className="px-3 text-[9px] font-mono font-bold tracking-wider text-zinc-400 uppercase">Core Tabs</p>
                      {[
                        { id: "Home", label: "Dashboard", Icon: HomeIcon },
                        { id: "Events", label: "Academy Events", Icon: Award },
                        { id: "Schedule", label: "Timetable", Icon: Clock },
                        { id: "Court", label: "Court Booking", Icon: Layers },
                        { id: "Achievements", label: "Achievements", Icon: Trophy }
                      ].map((t) => {
                        const IsActive = activeTab === t.id || (t.id === "Achievements" && activeTab === "Gallery");
                        return (
                          <button
                            key={t.id}
                            onClick={() => {
                              setActiveTab(t.id);
                              setIsMobileMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              IsActive
                                ? "bg-emerald-500 text-white shadow-md"
                                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                            }`}
                          >
                            <t.Icon className={`w-4 h-4 shrink-0 ${t.id === "Achievements" ? "text-amber-500 animate-pulse" : IsActive ? "text-white" : "text-zinc-400 dark:text-zinc-500"}`} />
                            <span className="truncate">{t.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Secondary Staff Controls */}
                    {role !== "student_parent" && (
                      <div className="space-y-1">
                        <p className="px-3 text-[9px] font-mono font-bold tracking-wider text-zinc-400 uppercase">Management</p>
                        
                        <button
                          onClick={() => {
                            setActiveTab("Attendance");
                            setIsMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            activeTab === "Attendance"
                              ? "bg-emerald-500 text-white shadow-md"
                              : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                          }`}
                        >
                          <FileCheck2 className="w-4 h-4 shrink-0 text-emerald-500" />
                          <span className="truncate">Attendance Log</span>
                        </button>

                        <button
                          onClick={() => {
                            setActiveTab("Students");
                            setIsMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            activeTab === "Students"
                              ? "bg-emerald-500 text-white shadow-md"
                              : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                          }`}
                        >
                          <Users className="w-4 h-4 shrink-0 text-indigo-500" />
                          <span className="truncate">Student Profiles</span>
                        </button>

                        {role === "admin" && (
                          <button
                            onClick={() => {
                              setActiveTab("Archive");
                              setIsMobileMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              activeTab === "Archive"
                                ? "bg-emerald-500 text-white shadow-md"
                                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                            }`}
                          >
                            <Archive className="w-4 h-4 shrink-0 text-teal-500" />
                            <span className="truncate">Archive Directory</span>
                          </button>
                        )}

                        {role === "admin" && (
                          <button
                            onClick={() => {
                              setActiveTab("Finance");
                              setIsMobileMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                              activeTab === "Finance"
                                ? "bg-emerald-500 text-white shadow-md"
                                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                            }`}
                          >
                            <Wallet className="w-4 h-4 shrink-0 text-violet-500" />
                            <span className="truncate">Ledger & Payroll</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* System configs */}
                    <div className="space-y-1">
                      <p className="px-3 text-[9px] font-mono font-bold tracking-wider text-zinc-400 uppercase">Utility</p>
                      <button
                        onClick={() => {
                          setActiveTab("Notifications");
                          setIsMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          activeTab === "Notifications"
                            ? "bg-emerald-500 text-white shadow-md"
                            : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                        }`}
                      >
                        <Bell className="w-4 h-4 shrink-0 text-cyan-500" />
                        <span className="truncate">Sim Logs</span>
                      </button>
                    </div>

                  </div>
                </div>

                {/* Footer Section of Drawer */}
                <div className="p-4 border-t border-zinc-150 dark:border-zinc-850 space-y-3 bg-zinc-50/50 dark:bg-zinc-950/30">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-zinc-500">
                      <span className={`w-2 h-2 rounded-full ${dbStatus.status?.toLowerCase() === "connected" ? "bg-emerald-500 animate-pulse" : "bg-amber-450 animate-ping"}`}></span>
                      <span className="text-[10px] font-mono font-semibold tracking-tight">Atlas Link</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 capitalize">{dbStatus.status}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[10px] text-zinc-400 font-mono">Theme Mode</span>
                    <button 
                      onClick={() => setDarkMode(!darkMode)}
                      className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-850 hover:bg-zinc-200 text-zinc-550 dark:text-zinc-400 cursor-pointer"
                    >
                      {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <button 
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      handleCallEmergencyTrigger();
                    }}
                    className="w-full py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-450 rounded-xl font-bold flex items-center justify-center gap-1.5 text-xs cursor-pointer"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                    <span>Emergency Lines</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
        {/* WHATSAPP AUTOMATIC BROADCAST SIMULATION TOAST */}
        <AnimatePresence>
          {whatsappToast && whatsappToast.visible && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="fixed bottom-24 md:bottom-6 right-4 z-55 max-w-[90vw] sm:max-w-xs w-full bg-white dark:bg-zinc-900 rounded-2xl border-2 border-[#25D366] shadow-2xl overflow-hidden p-4 space-y-2.5 select-none"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-1.5">
                <div className="flex items-center gap-1.5">
                  {/* WhatsApp Green Icon Circle */}
                  <div className="w-5 h-5 bg-[#25D366] rounded-full flex items-center justify-center text-white shrink-0">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.182 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.963C16.588 2.02 14.1 1.01 11.993 1.01c-5.44 0-9.866 4.372-9.87 9.802 0 1.763.483 3.488 1.4 5.03L2.52 21.32l5.63-1.466-.02.012c.003-.002.003-.002.003-.002z" />
                    </svg>
                  </div>
                  <span className="text-[11px] font-bold text-[#25D366] uppercase tracking-wider font-mono">WhatsApp Auto-Alert</span>
                </div>
                <button 
                  onClick={() => setWhatsappToast(prev => prev ? { ...prev, visible: false } : null)}
                  className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer p-0.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              
              <div className="space-y-1.5 text-left">
                <div className="flex items-center gap-1 text-[9px] text-zinc-400 dark:text-zinc-500 font-mono">
                  <span>Targets:</span>
                  <span className="bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold px-1.5 py-0.5 rounded">
                    {whatsappToast.targets.join(", ")}
                  </span>
                  <span className="text-emerald-500 font-bold ml-auto flex items-center gap-0.5">
                    ✓✓ Broadcasted
                  </span>
                </div>
                <h5 className="text-[11px] font-black text-zinc-800 dark:text-zinc-100 line-clamp-1 leading-tight">{whatsappToast.title}</h5>
                <p className="text-[10px] text-zinc-550 dark:text-zinc-400 line-clamp-3 leading-snug">{whatsappToast.message}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </AnimatePresence>

    </div>
  );
}
