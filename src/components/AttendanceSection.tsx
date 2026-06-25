/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  CheckCircle2, 
  XCircle, 
  Search, 
  Filter, 
  User, 
  Save, 
  FileCheck2, 
  CalendarDays, 
  ShieldAlert, 
  Clock,
  Sparkles,
  Award,
  Info,
  Database,
  CloudLightning,
  Check
} from "lucide-react";
import { Role, Student, AttendanceRecord } from "../types";

interface AttendanceSectionProps {
  role: Role;
  students: Student[];
  attendanceLogs: AttendanceRecord[];
  onSaveAttendance: (
    sportName: string, 
    batch: string, 
    records: { studentId: string; studentName: string; present: boolean; status?: "P" | "A" | "L" }[]
  ) => void;
}

export default function AttendanceSection({
  role,
  students,
  attendanceLogs,
  onSaveAttendance
}: AttendanceSectionProps) {
  const [selectedSport, setSelectedSport] = useState("Silambam");
  const [selectedBatch, setSelectedBatch] = useState("Morning 6:00 AM");
  const [searchQuery, setSearchQuery] = useState("");
  
  // View mode selection: default to "analytics" for parents and "mark" for coaches/admins
  const [viewMode, setViewMode] = useState<"mark" | "analytics">(role === "student_parent" ? "analytics" : "mark");
  
  // Analytics sub-tabs
  const [analyticsSubTab, setAnalyticsSubTab] = useState<"date" | "month" | "name">("date");
  
  // Input controls for the analytics sub-tabs (Defaulting to June 2026 as per workspace local time)
  const [analyticsDate, setAnalyticsDate] = useState<string>("2026-06-24");
  const [analyticsMonth, setAnalyticsMonth] = useState<string>("2026-06");
  const [analyticsStudentId, setAnalyticsStudentId] = useState<string>(() => {
    return students.length > 0 ? students[0].id : "";
  });
  const [analyticsSearchQuery, setAnalyticsSearchQuery] = useState<string>("");
  const [analyticsQuery, setAnalyticsQuery] = useState<string>("");

  // Grid marking states: [studentId]: "P" | "A" | "L"
  const [markedRecords, setMarkedRecords] = useState<Record<string, "P" | "A" | "L">>({});
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string>("");
  const [saveComplete, setSaveComplete] = useState(false);

  // Filter students showing only ACTIVE ones registered for selectedSport
  const sportFilteredStudents = students.filter(student => 
    student.status === "Active" && student.sport.toLowerCase() === selectedSport.toLowerCase()
  );

  // Apply batch and text search filters
  const filteredActive = sportFilteredStudents.filter(student => {
    const matchesBatch = selectedBatch === "All" || student.batch === selectedBatch;
    const matchesQuery = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         student.parentsName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesBatch && matchesQuery;
  });

  // Sort students alphabetically A–Z by name
  const sortedStudents = [...filteredActive].sort((a, b) => a.name.localeCompare(b.name));

  // Load defaults for filtered students when they change
  useEffect(() => {
    const nextMarks = { ...markedRecords };
    let changed = false;
    sortedStudents.forEach(stu => {
      if (!nextMarks[stu.id]) {
        nextMarks[stu.id] = "P"; // Default all students to Present (P)
        changed = true;
      }
    });
    if (changed) {
      setMarkedRecords(nextMarks);
    }
  }, [selectedSport, selectedBatch, students]);

  // Handle direct marking in grid cells
  const handleMark = (studentId: string, status: "P" | "A" | "L") => {
    setMarkedRecords(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  // Bulk Mark helper
  const handleBulkMark = (status: "P" | "A" | "L") => {
    const nextMarks: Record<string, "P" | "A" | "L"> = { ...markedRecords };
    sortedStudents.forEach(stu => {
      nextMarks[stu.id] = status;
    });
    setMarkedRecords(nextMarks);
  };

  // Realtime Auto-Saving effect with 1.2s Debounce
  const isFirstLoad = useRef(true);
  useEffect(() => {
    if (sortedStudents.length === 0) return;
    
    // Prevent triggering auto-save on initial mount before states stabilize
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      return;
    }

    setIsSyncing(true);
    const saveDebounce = setTimeout(() => {
      const recordsToSave = sortedStudents.map(stu => {
        const status = markedRecords[stu.id] || "P";
        return {
          studentId: stu.id,
          studentName: stu.name,
          present: status === "P" || status === "L", // Late is counted physically present
          status: status
        };
      });

      // Call parent save trigger to persist in MongoDB and localCache
      onSaveAttendance(selectedSport, selectedBatch, recordsToSave);
      
      const now = new Date();
      setLastSavedTime(now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      setIsSyncing(false);
      setSaveComplete(true);
      const timer = setTimeout(() => setSaveComplete(false), 2500);
      return () => clearTimeout(timer);
    }, 1200);

    return () => clearTimeout(saveDebounce);
  }, [markedRecords, selectedSport, selectedBatch]);

  // Submit attendance manually
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const recordsToSave = sortedStudents.map(stu => {
      const status = markedRecords[stu.id] || "P";
      return {
        studentId: stu.id,
        studentName: stu.name,
        present: status === "P" || status === "L",
        status: status
      };
    });

    onSaveAttendance(selectedSport, selectedBatch, recordsToSave);
    setSaveComplete(true);
    const now = new Date();
    setLastSavedTime(now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    setTimeout(() => setSaveComplete(false), 3000);
  };

  return (
    <div className="space-y-6" id="attendance-section-container">
      
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-emerald-500 animate-pulse" />
            Excel Attendance Matrix
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {role === "student_parent" 
              ? "View chronological student attendance scores & physical fitness checklist logs." 
              : "Mark training rosters, filter student pools, and sync records immediately in an Excel grid."}
          </p>
        </div>

        {role !== "student_parent" && (
          <div className="flex items-center gap-2 text-xs">
            {isSyncing ? (
              <span className="flex items-center gap-1.5 bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400 px-3 py-1.5 rounded-full font-medium font-mono border border-yellow-100 dark:border-yellow-900/30">
                <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full animate-ping" />
                Syncing changes to database...
              </span>
            ) : lastSavedTime ? (
              <span className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-full font-medium font-mono border border-emerald-100 dark:border-emerald-900/30">
                <Database className="w-3.5 h-3.5" />
                Auto-saved to Atlas ({lastSavedTime})
              </span>
            ) : (
              <span className="text-zinc-400 font-mono">● Database connection live</span>
            )}
          </div>
        )}
      </div>

      {/* Top View Toggle Switcher (Coaches & Admins Only) */}
      {role !== "student_parent" && (
        <div className="flex gap-2 p-1 bg-zinc-150/80 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-fit text-xs font-bold shadow-sm">
          <button
            onClick={() => setViewMode("mark")}
            className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "mark"
                ? "bg-emerald-500 text-white shadow-sm"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <FileCheck2 className="w-4 h-4" /> Mark Attendance Matrix
          </button>
          <button
            onClick={() => setViewMode("analytics")}
            className={`px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
              viewMode === "analytics"
                ? "bg-emerald-500 text-white shadow-sm"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <Database className="w-4 h-4" /> Historical Register & Analytics
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {viewMode === "mark" && role !== "student_parent" ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-4 gap-6"
          >
            {/* Control Panel and student list */}
            <div className="lg:col-span-3 space-y-4">
              <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-3xl space-y-5 shadow-sm">
                
                {/* Excel filters banner */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Select Academy Sport *</label>
                    <select
                      value={selectedSport}
                      onChange={e => {
                        setSelectedSport(e.target.value);
                        setMarkedRecords({}); // Clean local marks on switch
                      }}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-xl font-semibold"
                    >
                      <option value="Silambam">Silambam (Tamil Martial Art)</option>
                      <option value="Skating">Skating</option>
                      <option value="Chess">Chess</option>
                      <option value="Karate">Karate</option>
                      <option value="Yoga">Yoga</option>
                      <option value="Badminton">Badminton</option>
                      <option value="Football">Football Turf</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Active Batches *</label>
                    <select
                      value={selectedBatch}
                      onChange={e => setSelectedBatch(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-xl font-semibold"
                    >
                      <option value="Morning 6:00 AM">Morning 6:00 AM</option>
                      <option value="Morning 7:00 AM">Morning 7:00 AM</option>
                      <option value="Evening 4:30 PM">Evening 4:30 PM</option>
                      <option value="Evening 5:00 PM">Evening 5:00 PM</option>
                      <option value="Evening 5:30 PM">Evening 5:30 PM</option>
                      <option value="Evening 6:00 PM">Evening 6:00 PM</option>
                      <option value="All">All Batches</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Spreadsheet Live Filter</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search student or parent..."
                        className="w-full pl-9 p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-xl placeholder-zinc-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Macro/Bulk Action Quick Panel */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-50 dark:bg-zinc-850/50 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800 text-xs">
                  <div className="flex items-center gap-2 font-mono text-zinc-500 dark:text-zinc-400">
                    <CloudLightning className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Excel Macros: {sortedStudents.length} Students Sorted alphabetically (A-Z)</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleBulkMark("P")}
                      className="px-3 py-1.5 text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl hover:bg-emerald-100 transition-all cursor-pointer"
                    >
                      ✓ Bulk Present (P)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkMark("A")}
                      className="px-3 py-1.5 text-[10px] uppercase font-bold text-rose-700 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-xl hover:bg-rose-100 transition-all cursor-pointer"
                    >
                      ✗ Bulk Absent (A)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkMark("L")}
                      className="px-3 py-1.5 text-[10px] uppercase font-bold text-amber-700 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-xl hover:bg-amber-100 transition-all cursor-pointer"
                    >
                      ⏰ Bulk Late (L)
                    </button>
                  </div>
                </div>

                {/* EXCEL SPREADSHEET GRID */}
                <div className="border border-zinc-150 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-zinc-950">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 uppercase font-mono text-[10px] text-zinc-400 select-none">
                          <th className="p-3 border-r border-zinc-150 dark:border-zinc-800 text-center w-12">No</th>
                          <th className="p-3 border-r border-zinc-150 dark:border-zinc-800 min-w-[150px]">Trainee Name (A-Z)</th>
                          <th className="p-3 border-r border-zinc-150 dark:border-zinc-800">Student ID</th>
                          <th className="p-3 border-r border-zinc-150 dark:border-zinc-800 min-w-[150px]">Parent & Contact</th>
                          <th className="p-3 border-r border-zinc-150 dark:border-zinc-800 text-center min-w-[160px]">Attendance Marks (P / A / L)</th>
                          <th className="p-3 text-center">Auto-Saved Indicator</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-150 dark:divide-zinc-800">
                        {sortedStudents.map((stu, index) => {
                          const status = markedRecords[stu.id] || "P";
                          
                          return (
                            <tr 
                              key={stu.id} 
                              className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/40 text-zinc-700 dark:text-zinc-300 transition-colors"
                            >
                              {/* Spreadsheet index */}
                              <td className="p-3 border-r border-zinc-150 dark:border-zinc-800 text-center text-zinc-400 font-mono font-medium">
                                {index + 1}
                              </td>

                              {/* Student name */}
                              <td className="p-3 border-r border-zinc-150 dark:border-zinc-800 font-bold text-zinc-900 dark:text-zinc-100">
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 flex items-center justify-center font-bold text-xs">
                                    {stu.name[0]}
                                  </div>
                                  <span>{stu.name}</span>
                                </div>
                              </td>

                              {/* Student Id */}
                              <td className="p-3 border-r border-zinc-150 dark:border-zinc-800 font-mono text-[11px] text-zinc-405">
                                {stu.id}
                              </td>

                              {/* Parent Contact */}
                              <td className="p-3 border-r border-zinc-150 dark:border-zinc-800">
                                <div className="space-y-0.5 text-[11px]">
                                  <p className="font-semibold text-zinc-800 dark:text-zinc-200">{stu.parentsName}</p>
                                  <p className="text-zinc-400 font-mono">{stu.contact}</p>
                                </div>
                              </td>

                              {/* Marking Segmented Controls */}
                              <td className="p-3 border-r border-zinc-150 dark:border-zinc-800 text-center">
                                <div className="inline-flex p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl select-none">
                                  {/* P BUTTON */}
                                  <button
                                    type="button"
                                    onClick={() => handleMark(stu.id, "P")}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                      status === "P"
                                        ? "bg-emerald-500 text-white shadow-sm"
                                        : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                                    }`}
                                  >
                                    P
                                  </button>
                                  
                                  {/* A BUTTON */}
                                  <button
                                    type="button"
                                    onClick={() => handleMark(stu.id, "A")}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                      status === "A"
                                        ? "bg-rose-500 text-white shadow-sm"
                                        : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                                    }`}
                                  >
                                    A
                                  </button>
                                  
                                  {/* L BUTTON */}
                                  <button
                                    type="button"
                                    onClick={() => handleMark(stu.id, "L")}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                      status === "L"
                                        ? "bg-amber-500 text-white shadow-sm"
                                        : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                                    }`}
                                    title="Late check-in (optional)"
                                  >
                                    L
                                  </button>
                                </div>
                              </td>

                              {/* Individual status pill */}
                              <td className="p-3 text-center">
                                {status === "P" && (
                                  <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase">
                                    <Check className="w-3 h-3" /> Present
                                  </span>
                                )}
                                {status === "A" && (
                                  <span className="inline-flex items-center gap-1 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase animate-pulse">
                                    Absent ⚠️
                                  </span>
                                )}
                                {status === "L" && (
                                  <span className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase">
                                    ⏰ Late
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}

                        {sortedStudents.length === 0 && (
                          <tr>
                            <td colSpan={6} className="p-10 text-center text-zinc-500 bg-zinc-50/50 dark:bg-zinc-900/20">
                              <Info className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                              No active student records enrolled for "{selectedSport}" in batch "{selectedBatch}".
                              <p className="text-[11px] text-zinc-400 mt-1">Select another sport filter or visit Student Section to register athletes.</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <span className="text-[11px] text-zinc-400 max-w-md italic leading-relaxed">
                    * The Excel matrix auto-saves immediately on any modification. When marked Absent or Late, scheduled WhatsApp messages trigger automatically to target parent contacts on backend databases.
                  </span>
                  
                  <button
                    onClick={handleManualSubmit}
                    disabled={sortedStudents.length === 0}
                    className="px-6 py-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer font-sans shadow-md"
                  >
                    <Save className="w-4 h-4 text-emerald-400" /> Manual Sync Backup
                  </button>
                </div>
              </div>

              {saveComplete && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center gap-2 shadow-sm"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 animate-bounce" />
                  <span>Realtime database matrix updated successfully. Safe-syncing is completed.</span>
                </motion.div>
              )}
            </div>

            {/* History Logs sidebar list */}
            <div className="space-y-3">
              <h3 className="text-xs font-display font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-none font-mono">
                Historical Logs Archive
              </h3>

              <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-5 rounded-3xl space-y-4 max-h-[500px] overflow-y-auto no-scrollbar shadow-sm">
                {attendanceLogs.map((log, i) => {
                  const presentCount = log.records.filter(r => r.present).length;
                  const totalCount = log.records.length;
                  return (
                    <div key={i} className="p-3.5 bg-zinc-50 dark:bg-zinc-850/50 rounded-xl text-xs space-y-2 border border-zinc-100 dark:border-zinc-800">
                      <div className="flex justify-between items-center text-[9px] font-mono uppercase text-zinc-400">
                        <span>{log.date}</span>
                        <span className="truncate max-w-[80px]">{log.batch}</span>
                      </div>
                      <h4 className="font-bold text-zinc-800 dark:text-zinc-100">{log.sportName} Batch</h4>
                      <p className="text-zinc-500 dark:text-zinc-400 text-[10px]">
                        Attendance rate: <b className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">{presentCount}/{totalCount} Present</b>
                      </p>
                    </div>
                  );
                })}

                {attendanceLogs.length === 0 && (
                  <p className="text-xs text-zinc-400 italic text-center py-10">No saved historical logs yet.</p>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          /* REGISTER & ANALYTICS VIEW (Supports date-wise, month-wise, and name-wise viewing for admins, coaches, and parents) */
          <motion.div 
            key="analytics-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* View Sub-Tabs Header switcher */}
            <div className="border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap gap-4 md:gap-6 text-sm font-semibold">
              <button
                onClick={() => setAnalyticsSubTab("date")}
                className={`pb-3 transition-all cursor-pointer relative flex items-center gap-2 ${
                  analyticsSubTab === "date" ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
                }`}
              >
                <CalendarDays className="w-4 h-4 text-emerald-500" />
                Date-wise Register
                {analyticsSubTab === "date" && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
                )}
              </button>
              <button
                onClick={() => setAnalyticsSubTab("month")}
                className={`pb-3 transition-all cursor-pointer relative flex items-center gap-2 ${
                  analyticsSubTab === "month" ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
                }`}
              >
                <CalendarDays className="w-4 h-4 text-indigo-500" />
                Month-wise Summary Reports
                {analyticsSubTab === "month" && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
                )}
              </button>
              <button
                onClick={() => setAnalyticsSubTab("name")}
                className={`pb-3 transition-all cursor-pointer relative flex items-center gap-2 ${
                  analyticsSubTab === "name" ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
                }`}
              >
                <User className="w-4 h-4 text-violet-500" />
                Name-wise Historical Timeline
                {analyticsSubTab === "name" && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
                )}
              </button>
            </div>

            {/* DATE-WISE ANALYSIS VIEW */}
            {analyticsSubTab === "date" && (
              <div className="space-y-5 animate-fade-in">
                {/* Control Header */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono">Choose Date:</span>
                    <input
                      type="date"
                      value={analyticsDate}
                      onChange={(e) => setAnalyticsDate(e.target.value)}
                      className="p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-100 focus:outline-none"
                    />
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                    <input
                      type="text"
                      value={analyticsQuery}
                      onChange={(e) => setAnalyticsQuery(e.target.value)}
                      placeholder="Search student or class..."
                      className="w-full pl-9 p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl text-xs"
                    />
                  </div>
                </div>

                {/* Main Session Cards container */}
                <div className="grid grid-cols-1 gap-6">
                  {(() => {
                    const filteredLogs = attendanceLogs.filter(log => log.date === analyticsDate);
                    
                    // Filter logs inside records if searching
                    const searchedLogs = filteredLogs.map(log => {
                      const matchedRecords = log.records.filter(r => 
                        r.studentName.toLowerCase().includes(analyticsQuery.toLowerCase()) ||
                        log.sportName.toLowerCase().includes(analyticsQuery.toLowerCase()) ||
                        log.batch.toLowerCase().includes(analyticsQuery.toLowerCase())
                      );
                      return { ...log, records: matchedRecords };
                    }).filter(log => log.records.length > 0);

                    if (searchedLogs.length === 0) {
                      return (
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-12 rounded-3xl text-center text-zinc-400 shadow-sm">
                          <CalendarDays className="w-12 h-12 text-zinc-250 dark:text-zinc-800 mx-auto mb-3 animate-bounce" />
                          <h4 className="font-bold text-sm text-zinc-700 dark:text-zinc-300">No Roster Records Found</h4>
                          <p className="text-xs text-zinc-400 max-w-sm mx-auto mt-1">
                            No attendance logs were synchronized on {new Date(analyticsDate).toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })}. Try another date or select the marking tab.
                          </p>
                        </div>
                      );
                    }

                    return searchedLogs.map((log, logIdx) => {
                      const presentCount = log.records.filter(r => r.status === "P" || r.present).length;
                      const lateCount = log.records.filter(r => r.status === "L").length;
                      const absentCount = log.records.filter(r => r.status === "A" || (!r.present && r.status !== "L")).length;
                      
                      return (
                        <div key={logIdx} className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
                          {/* Banner Header */}
                          <div className="bg-zinc-50/70 dark:bg-zinc-850/30 p-5 border-b border-zinc-150 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <span className="w-2 h-2 bg-emerald-500 rounded-full shrink-0" />
                              <div>
                                <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-300 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                                  {log.sportName} Academy Track
                                </span>
                                <h4 className="font-extrabold text-sm text-zinc-850 dark:text-zinc-150 mt-1">
                                  {log.batch} Training Session
                                </h4>
                              </div>
                            </div>

                            {/* Counters */}
                            <div className="flex gap-2 text-[10px] font-mono font-extrabold">
                              <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-lg">
                                Present: {presentCount}
                              </span>
                              {lateCount > 0 && (
                                <span className="bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded-lg">
                                  Late: {lateCount}
                                </span>
                              )}
                              <span className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 px-2.5 py-1 rounded-lg">
                                Absent: {absentCount}
                              </span>
                            </div>
                          </div>

                          {/* Record List */}
                          <table className="w-full text-xs text-left border-collapse">
                            <thead>
                              <tr className="bg-zinc-50/30 dark:bg-zinc-900/40 text-zinc-400 border-b border-zinc-150 dark:border-zinc-800 text-[10px] uppercase font-mono font-bold">
                                <th className="p-4 pl-6">Student Athlete</th>
                                <th className="p-4 text-center">Marking Status</th>
                                <th className="p-4 text-right pr-6">Primary Guardian / Alert Info</th>
                              </tr>
                            </thead>
                            <tbody>
                              {log.records.map((rec, rIdx) => {
                                const sObj = students.find(s => s.id === rec.studentId);
                                const status = rec.status || (rec.present ? "P" : "A");
                                return (
                                  <tr key={rIdx} className="border-b border-zinc-100 dark:border-zinc-800/60 last:border-0 hover:bg-zinc-50/20 dark:hover:bg-zinc-850/10 transition-all">
                                    <td className="p-4 pl-6 font-bold text-zinc-800 dark:text-zinc-250">
                                      {rec.studentName}
                                      {sObj && <span className="block text-[9px] text-zinc-400 font-mono font-medium">{sObj.id}</span>}
                                    </td>
                                    <td className="p-4 text-center">
                                      {status === "P" && (
                                        <span className="bg-emerald-100 text-emerald-850 dark:bg-emerald-950/40 dark:text-emerald-400 font-bold px-2.5 py-0.5 rounded text-[10px] uppercase font-mono">
                                          Present
                                        </span>
                                      )}
                                      {status === "A" && (
                                        <span className="bg-rose-100 text-rose-850 dark:bg-rose-950/40 dark:text-rose-400 font-bold px-2.5 py-0.5 rounded text-[10px] uppercase font-mono">
                                          Absent
                                        </span>
                                      )}
                                      {status === "L" && (
                                        <span className="bg-amber-100 text-amber-850 dark:bg-amber-950/40 dark:text-amber-400 font-bold px-2.5 py-0.5 rounded text-[10px] uppercase font-mono">
                                          Late check-in
                                        </span>
                                      )}
                                    </td>
                                    <td className="p-4 text-right pr-6 text-zinc-400 dark:text-zinc-500 text-[10px] font-mono">
                                      {sObj ? `${sObj.parentsName} (${sObj.contact})` : "Parent Direct Messaging Notified"}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {/* MONTH-WISE ANALYSIS VIEW */}
            {analyticsSubTab === "month" && (
              <div className="space-y-5 animate-fade-in">
                {/* Control Header */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono">Select Month:</span>
                    <input
                      type="month"
                      value={analyticsMonth}
                      onChange={(e) => setAnalyticsMonth(e.target.value)}
                      className="p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-100 focus:outline-none"
                    />
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                    <input
                      type="text"
                      value={analyticsQuery}
                      onChange={(e) => setAnalyticsQuery(e.target.value)}
                      placeholder="Search student or sport..."
                      className="w-full pl-9 p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl text-xs"
                    />
                  </div>
                </div>

                {/* Month register table report */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="bg-zinc-50/50 dark:bg-zinc-900/40 text-zinc-400 border-b border-zinc-150 dark:border-zinc-800 text-[10px] uppercase font-mono font-bold">
                        <th className="p-4 pl-6">Student Athlete</th>
                        <th className="p-4">Academy Sport</th>
                        <th className="p-4 text-center">Sessions Tracked</th>
                        <th className="p-4 text-center">Presents / Lates / Absents</th>
                        <th className="p-4 text-right pr-6">Monthly Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                      {(() => {
                        const filteredStudents = students.filter(s => 
                          s.status === "Active" && (
                            s.name.toLowerCase().includes(analyticsQuery.toLowerCase()) ||
                            s.sport.toLowerCase().includes(analyticsQuery.toLowerCase())
                          )
                        );

                        const monthLogs = attendanceLogs.filter(log => log.date.startsWith(analyticsMonth));

                        if (filteredStudents.length === 0) {
                          return (
                            <tr>
                              <td colSpan={5} className="p-12 text-center text-zinc-400">
                                No student profiles match your filters.
                              </td>
                            </tr>
                          );
                        }

                        return filteredStudents.map((stu) => {
                          let totalSessions = 0;
                          let presents = 0;
                          let lates = 0;
                          let absents = 0;

                          monthLogs.forEach(log => {
                            const record = log.records.find(r => r.studentId === stu.id);
                            if (record) {
                              totalSessions++;
                              const status = record.status || (record.present ? "P" : "A");
                              if (status === "P") presents++;
                              else if (status === "L") lates++;
                              else if (status === "A") absents++;
                            }
                          });

                          const totalPresentCount = presents + lates;
                          const score = totalSessions > 0 ? Math.round((totalPresentCount / totalSessions) * 100) : 100;
                          
                          return (
                            <tr key={stu.id} className="hover:bg-zinc-50/20 dark:hover:bg-zinc-850/10 transition-all">
                              <td className="p-4 pl-6">
                                <span className="font-extrabold text-zinc-850 dark:text-zinc-150 block">{stu.name}</span>
                                <span className="text-[10px] text-zinc-400 font-mono font-semibold">{stu.batch}</span>
                              </td>
                              <td className="p-4">
                                <span className="inline-block bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-350 px-2.5 py-0.5 rounded font-bold text-[9px] uppercase tracking-wider">
                                  {stu.sport}
                                </span>
                              </td>
                              <td className="p-4 text-center font-mono font-bold text-zinc-600 dark:text-zinc-300">
                                {totalSessions} classes
                              </td>
                              <td className="p-4 text-center">
                                {totalSessions > 0 ? (
                                  <div className="inline-flex gap-1 text-[10px] font-mono font-extrabold">
                                    <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded">
                                      P:{presents}
                                    </span>
                                    {lates > 0 && (
                                      <span className="bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded">
                                        L:{lates}
                                      </span>
                                    )}
                                    <span className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded">
                                      A:{absents}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-zinc-400 italic text-[10px]">No logs this month</span>
                                )}
                              </td>
                              <td className="p-4 text-right pr-6">
                                <div className="flex items-center justify-end gap-3">
                                  <div className="text-right">
                                    <span className={`font-mono font-black text-xs ${score >= 85 ? "text-emerald-600" : score >= 70 ? "text-amber-500" : "text-rose-500"}`}>
                                      {score}%
                                    </span>
                                    <span className="block text-[9px] text-zinc-400 font-medium uppercase font-mono tracking-wider">Score</span>
                                  </div>
                                  <div className="w-16 bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                                    <div 
                                      className={`h-full ${score >= 85 ? "bg-emerald-500" : score >= 70 ? "bg-amber-400" : "bg-rose-500"}`}
                                      style={{ width: `${score}%` }}
                                    />
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* NAME-WISE ANALYSIS VIEW */}
            {analyticsSubTab === "name" && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in">
                {/* Left Side: Athlete Selector */}
                <div className="lg:col-span-1 space-y-3">
                  <h4 className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest leading-none">
                    Select Student Athlete
                  </h4>
                  
                  <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-4 rounded-3xl shadow-sm space-y-3 max-h-[480px] overflow-y-auto no-scrollbar">
                    <div className="relative text-xs">
                      <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-zinc-400" />
                      <input
                        type="text"
                        value={analyticsSearchQuery}
                        onChange={(e) => setAnalyticsSearchQuery(e.target.value)}
                        placeholder="Type student name..."
                        className="w-full pl-8 p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl text-xs focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      {(() => {
                        const list = students.filter(s => 
                          s.status === "Active" && 
                          s.name.toLowerCase().includes(analyticsSearchQuery.toLowerCase())
                        );

                        if (list.length === 0) {
                          return <p className="text-[11px] text-zinc-400 italic text-center py-4">No matching athletes.</p>;
                        }

                        return list.map((s) => (
                          <button
                            key={s.id}
                            onClick={() => setAnalyticsStudentId(s.id)}
                            className={`w-full text-left p-3 rounded-2xl text-xs font-bold flex flex-col transition-all cursor-pointer ${
                              analyticsStudentId === s.id
                                ? "bg-emerald-500 text-white shadow-sm"
                                : "hover:bg-zinc-50 dark:hover:bg-zinc-850 text-zinc-700 dark:text-zinc-300"
                            }`}
                          >
                            <span>{s.name}</span>
                            <span className={`text-[9px] font-mono ${analyticsStudentId === s.id ? "text-emerald-100" : "text-zinc-400"}`}>
                              {s.sport} • {s.batch.split(" ")[0]}
                            </span>
                          </button>
                        ));
                      })()}
                    </div>
                  </div>
                </div>

                {/* Right Side: Timeline & Profile Progress */}
                <div className="lg:col-span-3 space-y-5">
                  {(() => {
                    const selectedStu = students.find(s => s.id === analyticsStudentId) || students[0];
                    
                    if (!selectedStu) {
                      return (
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-10 rounded-3xl text-center text-zinc-400">
                          Please configure student profiles in order to generate name-wise analytics.
                        </div>
                      );
                    }

                    // Get all attendance logs where this student appears
                    const studentLogs = attendanceLogs.map(log => {
                      const matchedRecord = log.records.find(r => r.studentId === selectedStu.id);
                      if (matchedRecord) {
                        return {
                          date: log.date,
                          sportName: log.sportName,
                          batch: log.batch,
                          present: matchedRecord.present,
                          status: matchedRecord.status || (matchedRecord.present ? "P" : "A")
                        };
                      }
                      return null;
                    }).filter((x): x is NonNullable<typeof x> => x !== null)
                      .sort((a, b) => b.date.localeCompare(a.date));

                    const totalSessions = studentLogs.length;
                    const presents = studentLogs.filter(l => l.status === "P").length;
                    const lates = studentLogs.filter(l => l.status === "L").length;
                    const absents = studentLogs.filter(l => l.status === "A").length;
                    
                    const activePresentCount = presents + lates;
                    const score = totalSessions > 0 ? Math.round((activePresentCount / totalSessions) * 100) : 100;

                    const isStarCadet = score >= 90;

                    return (
                      <div className="space-y-5">
                        {/* Parent specific welcome card or detailed progress banner */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                          {/* Profile progress card */}
                          <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-6 text-zinc-800 dark:text-zinc-100 shadow-sm flex flex-col justify-between h-48 relative overflow-hidden md:col-span-1">
                            <div className="absolute right-0 bottom-0 text-zinc-100/5 dark:text-white/5 font-bold font-display text-[100px] leading-none pointer-events-none select-none">
                              A
                            </div>
                            
                            <div className="space-y-1">
                              <span className="text-[9px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-450 border border-zinc-200 dark:border-zinc-700/50 px-2 py-0.5 rounded-full font-mono uppercase tracking-wider">
                                Athlete Overview
                              </span>
                              <h3 className="text-base font-display font-bold leading-tight">{selectedStu.name}</h3>
                              <p className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate">{selectedStu.sport} Track</p>
                            </div>

                            <div className="flex items-end justify-between">
                              <div>
                                <span className="text-[9px] text-zinc-400 dark:text-zinc-500 block uppercase font-mono tracking-wider">Attendance Rate</span>
                                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono leading-none mt-1">
                                  {score}%
                                </p>
                              </div>
                              {isStarCadet && (
                                <span className="bg-emerald-500 text-white text-[8px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                                  <Award className="w-3 h-3 text-yellow-300 shrink-0" /> Cadet Star
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Stat Grid counters */}
                          <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 md:col-span-2 grid grid-cols-3 gap-4 shadow-sm h-48 items-center">
                            <div className="text-center p-3.5 bg-emerald-50/40 dark:bg-emerald-950/15 rounded-2xl border border-emerald-50 dark:border-emerald-900/30">
                              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-mono">Present</span>
                              <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400 font-mono mt-1">{presents}</p>
                              <span className="text-[9px] text-zinc-400 block mt-0.5">sessions</span>
                            </div>
                            <div className="text-center p-3.5 bg-amber-50/40 dark:bg-amber-950/15 rounded-2xl border border-amber-50 dark:border-amber-900/30">
                              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest font-mono">Late</span>
                              <p className="text-2xl font-black text-amber-700 dark:text-amber-400 font-mono mt-1">{lates}</p>
                              <span className="text-[9px] text-zinc-400 block mt-0.5">check-ins</span>
                            </div>
                            <div className="text-center p-3.5 bg-rose-50/40 dark:bg-rose-950/15 rounded-2xl border border-rose-50 dark:border-rose-900/30">
                              <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-widest font-mono">Absent</span>
                              <p className="text-2xl font-black text-rose-700 dark:text-rose-400 font-mono mt-1">{absents}</p>
                              <span className="text-[9px] text-zinc-400 block mt-0.5">notified</span>
                            </div>
                          </div>
                        </div>

                        {/* Timeline list */}
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
                          <div className="p-4 bg-zinc-50/20 dark:bg-zinc-850/10 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
                            <h4 className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
                              <Clock className="w-4 h-4 text-emerald-500 animate-pulse" />
                              Chronological Training Sessions ({totalSessions} Classes Tracked)
                            </h4>
                          </div>

                          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                            {studentLogs.map((log, lIdx) => (
                              <div key={lIdx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50/20 dark:hover:bg-zinc-850/10 transition-all">
                                <div>
                                  <span className="text-[10px] font-mono font-medium text-zinc-400 block">
                                    {new Date(log.date).toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })}
                                  </span>
                                  <h5 className="font-extrabold text-xs text-zinc-800 dark:text-zinc-100 mt-0.5">
                                    {log.sportName} Academy Training • {log.batch}
                                  </h5>
                                </div>

                                <div className="flex items-center gap-3">
                                  {log.status === "P" && (
                                    <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 font-bold px-3 py-1 rounded-xl text-[10px] uppercase font-mono">
                                      Present
                                    </span>
                                  )}
                                  {log.status === "A" && (
                                    <span className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-bold px-3 py-1 rounded-xl text-[10px] uppercase font-mono">
                                      Absent
                                    </span>
                                  )}
                                  {log.status === "L" && (
                                    <span className="bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 font-bold px-3 py-1 rounded-xl text-[10px] uppercase font-mono">
                                      Late
                                    </span>
                                  )}

                                  {log.status === "A" && (
                                    <span className="text-[10px] text-zinc-400 italic">
                                      Parent SMS Sent
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}

                            {studentLogs.length === 0 && (
                              <p className="p-12 text-center text-xs text-zinc-400 dark:text-zinc-500 italic">
                                No chronological attendance logs recorded for this student in our database system.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
