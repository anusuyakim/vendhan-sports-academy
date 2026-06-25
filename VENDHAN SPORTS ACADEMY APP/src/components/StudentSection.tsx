/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  X, 
  Upload, 
  Archive, 
  Award, 
  Filter, 
  Calendar, 
  UserCheck2,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ClipboardList
} from "lucide-react";
import { Role, Student, ArchiveStudent } from "../types";
import { validateStudentImportJSON } from "../utils";

interface StudentSectionProps {
  role: Role;
  students: Student[];
  archiveStudents: ArchiveStudent[];
  onAddStudent: (stu: Omit<Student, "id">) => void;
  onEditStudent: (stu: Student) => void;
  onDeleteStudent: (id: string) => void;
  onArchiveStudent: (id: string) => void;
  onRestoreStudent?: (id: string) => void;
  onImportBulkStudents: (jsonString: string) => boolean;
  forceTab?: "active" | "archive";
}

export default function StudentSection({
  role,
  students,
  archiveStudents,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  onArchiveStudent,
  onRestoreStudent,
  onImportBulkStudents,
  forceTab
}: StudentSectionProps) {
  const [subTab, setSubTab] = useState<"active" | "archive">(forceTab || "active");

  React.useEffect(() => {
    if (forceTab) {
      setSubTab(forceTab);
    }
  }, [forceTab]);
  
  // Search & Filter controls (Active list)
  const [activeQuery, setActiveQuery] = useState("");
  const [activeSportFilter, setActiveSportFilter] = useState("All");

  // Search & Filter controls (Archive list)
  const [archiveQuery, setArchiveQuery] = useState("");
  const [archiveSportFilter, setArchiveSportFilter] = useState("All");
  const [archivePage, setArchivePage] = useState(1);
  const itemsPerPage = 8; // keeps DOM light and responsive

  // JSON Import box
  const [isImportBoxOpen, setIsImportBoxOpen] = useState(false);
  const [pastedJSON, setPastedJSON] = useState("");

  // Create & Edit form state
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  
  const [formName, setFormName] = useState("");
  const [formParent, setFormParent] = useState("");
  const [formContact, setFormContact] = useState("");
  const [formSport, setFormSport] = useState("Silambam");
  const [formBatch, setFormBatch] = useState("Morning 6:00 AM");
  const [formDate, setFormDate] = useState("2026-06-21");
  const [formBirthday, setFormBirthday] = useState("2015-06-24");

  // Filtering lists
  const filteredActive = students.filter(s => {
    const matchesSport = activeSportFilter === "All" || s.sport.toLowerCase() === activeSportFilter.toLowerCase();
    const matchesQuery = s.name.toLowerCase().includes(activeQuery.toLowerCase()) || 
                         s.parentsName.toLowerCase().includes(activeQuery.toLowerCase()) ||
                         s.contact.includes(activeQuery);
    return matchesSport && matchesQuery;
  });

  const filteredArchive = archiveStudents.filter(s => {
    const matchesSport = archiveSportFilter === "All" || s.sports.some(sp => sp.toLowerCase() === archiveSportFilter.toLowerCase());
    const matchesQuery = s.name.toLowerCase().includes(archiveQuery.toLowerCase()) || 
                         s.id.toLowerCase().includes(archiveQuery.toLowerCase());
    return matchesSport && matchesQuery;
  });

  // Pagination bounds on Archive Students (200+)
  const totalArchivePages = Math.ceil(filteredArchive.length / itemsPerPage) || 1;
  const currentArchivePageSlice = filteredArchive.slice(
    (archivePage - 1) * itemsPerPage,
    archivePage * itemsPerPage
  );

  // Form submits
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddStudent({
      name: formName,
      parentsName: formParent,
      contact: formContact,
      sport: formSport,
      batch: formBatch,
      joiningDate: formDate,
      attendancePercent: 100,
      status: "Active",
      dateOfBirth: formBirthday
    });
    setIsAddingStudent(false);
    resetForm();
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    onEditStudent({
      ...editingStudent,
      name: formName,
      parentsName: formParent,
      contact: formContact,
      sport: formSport,
      batch: formBatch,
      joiningDate: formDate,
      dateOfBirth: formBirthday
    });
    setEditingStudent(null);
    resetForm();
  };

  const resetForm = () => {
    setFormName("");
    setFormParent("");
    setFormContact("");
    setFormSport("Silambam");
    setFormBatch("Morning 6:00 AM");
    setFormDate("2026-06-21");
    setFormBirthday("2015-06-24");
  };

  const triggerEdit = (stu: Student) => {
    setEditingStudent(stu);
    setFormName(stu.name);
    setFormParent(stu.parentsName);
    setFormContact(stu.contact);
    setFormSport(stu.sport);
    setFormBatch(stu.batch);
    setFormDate(stu.joiningDate);
    setFormBirthday(stu.dateOfBirth || "2015-06-24");
  };

  // Submit bulk JSON file import
  const handleJSONImport = (e: React.FormEvent) => {
    e.preventDefault();
    const success = onImportBulkStudents(pastedJSON);
    if (success) {
      setIsImportBoxOpen(false);
      setPastedJSON("");
      alert("Core Students Imported and Merged Successfully!");
    } else {
      alert("Invalid JSON Format. Please check keys: name, sport, parentsName, batch.");
    }
  };

  return (
    <div className="space-y-6" id="student-management-section">
      
      {/* Header and top tab switches */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-500" />
            Academy Student Registers
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Maintain active athlete folders, trigger archive bento cards, and batch import bulk rosters.
          </p>
        </div>

        {/* Action Panel */}
        <div className="flex gap-2">
          {role === "admin" && subTab === "active" && (
            <button
              onClick={() => setIsImportBoxOpen(true)}
              className="px-3.5 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-500" /> Import JSON
            </button>
          )}

          {(role === "admin" || role === "coach") && subTab === "active" && (
            <button
              onClick={() => setIsAddingStudent(true)}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-100 dark:shadow-none transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Kid Student
            </button>
          )}
        </div>
      </div>

      {/* Roster Switch tabs */}
      {!forceTab && (
        <div className="border-b border-zinc-150 dark:border-zinc-800 flex gap-4 text-sm font-sans">
          <button
            onClick={() => setSubTab("active")}
            className={`pb-3 font-semibold transition-colors cursor-pointer relative ${
              subTab === "active" ? "text-emerald-500 font-bold" : "text-zinc-500"
            }`}
          >
            Active Student Base ({students.length})
            {subTab === "active" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
            )}
          </button>
          
          {role === "admin" && (
            <button
              onClick={() => setSubTab("archive")}
              className={`pb-3 font-semibold transition-colors cursor-pointer relative ${
                subTab === "archive" ? "text-emerald-500 font-bold" : "text-zinc-500"
              }`}
            >
              History Archive DB (200+ Past Kids)
              {subTab === "archive" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
              )}
            </button>
          )}
        </div>
      )}

      {/* SUB PANELS */}
      <AnimatePresence mode="wait">
        {subTab === "active" ? (
          
          /* ACTIVE ROSTER SECTION */
          <motion.div 
            key="active"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* Active search filters */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-805 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center shadow-sm">
              <div className="relative flex-1 w-full text-xs">
                <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  value={activeQuery}
                  onChange={e => setActiveQuery(e.target.value)}
                  placeholder="Search active students, parent names, or contacts..."
                  className="w-full pl-9 p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto text-xs">
                <span className="text-zinc-400 font-medium shrink-0 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" /> Sport:
                </span>
                <select
                  value={activeSportFilter}
                  onChange={e => setActiveSportFilter(e.target.value)}
                  className="p-2.5 bg-zinc-55 dark:bg-zinc-850 border border-zinc-155 dark:border-zinc-800 rounded-xl font-semibold"
                >
                  <option value="All">All Active Tracks</option>
                  <option value="Silambam">Silambam Track</option>
                  <option value="Skating">Skating Track</option>
                  <option value="Chess">Chess Track</option>
                  <option value="Karate">Karate Track</option>
                  <option value="Yoga">Yoga Track</option>
                  <option value="Badminton">Badminton Track</option>
                  <option value="Football">Football Track</option>
                </select>
              </div>
            </div>

            {/* Grid of active cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredActive.map((stu) => (
                <div 
                  key={stu.id} 
                  className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1.5">
                        <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded font-mono uppercase tracking-wider">
                          {stu.sport}
                        </span>
                        <h4 className="font-display font-semibold text-zinc-900 dark:text-zinc-100 text-base leading-tight">
                          {stu.name}
                        </h4>
                      </div>

                      <span className="text-[10px] text-zinc-400 font-mono font-bold bg-zinc-50 dark:bg-zinc-850 px-2 py-1 rounded">
                        {stu.id}
                      </span>
                    </div>

                    <div className="text-xs text-zinc-600 dark:text-zinc-400 space-y-1 bg-zinc-50/50 dark:bg-zinc-855/50 p-3 rounded-2xl border border-zinc-100/50 dark:border-zinc-805">
                      <p><b>Parent:</b> {stu.parentsName}</p>
                      <p><b>Contact:</b> {stu.contact}</p>
                      <p><b>Batch:</b> {stu.batch}</p>
                      <p><b>Enroll Date:</b> {stu.joiningDate}</p>
                      <p><b>Birthdate (DOB):</b> {stu.dateOfBirth || "2015-06-24"}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-zinc-50 dark:border-zinc-850 flex items-center justify-between text-xs font-semibold">
                    <span className="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                      Attendance: {stu.attendancePercent}%
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => triggerEdit(stu)}
                        className="p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-805 rounded-lg text-zinc-700 cursor-pointer"
                        title="Edit Student"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Move ${stu.name} to the historical database archive?`)) {
                            onArchiveStudent(stu.id);
                          }
                        }}
                        className="p-1.5 bg-yellow-50 hover:bg-yellow-100 dark:bg-yellow-950/20 rounded-lg text-yellow-700 cursor-pointer"
                        title="Archive student folder"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                      {role === "admin" && (
                        <button
                          onClick={() => {
                            if (confirm(`Permanently delete active student: ${stu.name}?`)) {
                              onDeleteStudent(stu.id);
                            }
                          }}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 rounded-lg text-rose-600 cursor-pointer"
                          title="Delete folder"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {filteredActive.length === 0 && (
                <div className="col-span-3 py-14 bg-zinc-50 dark:bg-zinc-850 text-center rounded-2xl text-zinc-500 text-xs">
                  No active student records found matching filter constraints.
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          
          /* HISTORY ARCHIVE SECTION (200+) */
          <motion.div 
            key="archive"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* Search filter banner in archive */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-5 rounded-3xl text-zinc-800 dark:text-zinc-100 flex flex-col md:flex-row gap-4 items-center shadow-sm">
              <div className="relative flex-1 w-full text-xs">
                <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  value={archiveQuery}
                  onChange={e => {
                    setArchiveQuery(e.target.value);
                    setArchivePage(1); // Reset page on query change
                  }}
                  placeholder="Query archive database by past student name or ID..."
                  className="w-full pl-9 p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-xl placeholder-zinc-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto text-xs">
                <span className="text-zinc-500 dark:text-zinc-400 font-medium shrink-0 flex items-center gap-1 select-none">
                  <Filter className="w-3.5 h-3.5" /> Sport History:
                </span>
                <select
                  value={archiveSportFilter}
                  onChange={e => {
                    setArchiveSportFilter(e.target.value);
                    setArchivePage(1); // Reset page on filter change
                  }}
                  className="p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 rounded-xl font-semibold focus:outline-none"
                >
                  <option value="All">All Historical Tracks</option>
                  <option value="Silambam">Silambam</option>
                  <option value="Skating">Skating</option>
                  <option value="Chess">Chess</option>
                  <option value="Karate">Karate</option>
                  <option value="Yoga">Yoga</option>
                  <option value="Badminton">Badminton</option>
                  <option value="Football">Football</option>
                </select>
              </div>
            </div>

            {/* Results Grid / Table representation */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-105 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-855 border-b border-zinc-150 dark:border-zinc-800 flex justify-between items-center text-xs text-zinc-550 dark:text-zinc-400">
                <span className="font-bold flex items-center gap-1">
                  <ClipboardList className="w-4 h-4 text-emerald-500" />
                  Showing {filteredArchive.length} Archived Registers
                </span>
                <span className="font-mono text-[11px] bg-zinc-200 dark:bg-zinc-800 px-2 py-0.5 rounded text-zinc-650 dark:text-zinc-300">
                  Page {archivePage} of {totalArchivePages}
                </span>
              </div>

              <div className="overflow-x-auto select-none">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-zinc-50/50 dark:bg-zinc-850/30 border-b border-zinc-150 dark:border-zinc-800 uppercase text-zinc-405 font-mono text-[10px]">
                      <th className="p-4">Past Student Details</th>
                      <th className="p-4">Badge Score</th>
                      <th className="p-4">Program Tracks</th>
                      <th className="p-4">Key Achievements</th>
                      <th className="p-4">Duration & Reason</th>
                      {role === "admin" && <th className="p-4 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-150 dark:divide-zinc-800">
                    {currentArchivePageSlice.map((arc) => (
                      <tr key={arc.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-850/20 text-zinc-700 dark:text-zinc-300">
                        {/* Profile Photo and Details */}
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img 
                              src={arc.photoUrl} 
                              alt={arc.name} 
                              className="w-10 h-10 rounded-xl bg-zinc-100 object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <h5 className="font-bold text-zinc-850 dark:text-zinc-100">{arc.name}</h5>
                              <span className="text-[10px] font-mono text-zinc-400 uppercase block">{arc.id}</span>
                              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono font-medium block">🎂 {arc.dateOfBirth || "2015-06-24"}</span>
                            </div>
                          </div>
                        </td>

                        {/* Badge Count */}
                        <td className="p-4">
                          <div className="flex items-center gap-1 text-amber-500 font-bold text-xs bg-amber-50 dark:bg-yellow-950/20 px-2 py-1 rounded-xl w-fit">
                            <Award className="w-3.5 h-3.5 fill-current" />
                            <span>{arc.badgeCount} Badges</span>
                          </div>
                        </td>

                        {/* Sports past */}
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1 max-w-[150px]">
                            {arc.sports.map((sp, idx) => (
                              <span key={idx} className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[10px] px-1.5 py-0.5 rounded">
                                {sp}
                              </span>
                            ))}
                          </div>
                        </td>

                        {/* Achievements */}
                        <td className="p-4">
                          <div className="max-w-[200px] text-[11px] text-zinc-650 dark:text-zinc-350 line-clamp-2 leading-relaxed">
                            {arc.achievements.join(", ")}
                          </div>
                        </td>

                        {/* Date & leaving reason */}
                        <td className="p-4">
                          <div className="space-y-0.5 text-[10px]">
                            <p className="font-mono text-zinc-550 dark:text-zinc-400">
                              🕒 {arc.joiningDate} to {arc.leavingDate}
                            </p>
                            <p className="text-zinc-400 italic font-sans truncate max-w-[150px]" title={arc.reason}>
                              Reason: {arc.reason}
                            </p>
                          </div>
                        </td>

                        {/* Actions to Restore */}
                        {role === "admin" && (
                          <td className="p-4 text-right">
                            <button
                              onClick={() => onRestoreStudent?.(arc.id)}
                              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-xl text-[10px] font-bold tracking-tight transition-all flex items-center gap-1 ml-auto cursor-pointer"
                              title="Restore student to active registry list"
                            >
                              <UserCheck2 className="w-3.5 h-3.5" />
                              Restore Athlete
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}

                    {filteredArchive.length === 0 && (
                      <tr>
                        <td colSpan={5} className="p-10 text-center text-zinc-500 italic">
                          No archived student database records match your search phrase.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination elements */}
              <div className="p-4 border-t border-zinc-150 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-850/20 text-xs">
                <span className="text-zinc-455 text-[11px]">
                  Showing items {(archivePage - 1) * itemsPerPage + 1} - {Math.min(archivePage * itemsPerPage, filteredArchive.length)} of {filteredArchive.length}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setArchivePage(prev => Math.max(prev - 1, 1))}
                    disabled={archivePage === 1}
                    className="p-1.5 bg-white dark:bg-zinc-850 hover:bg-zinc-100 disabled:opacity-40 border border-zinc-200 dark:border-zinc-800 rounded-lg cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-bold text-[11px] px-2">
                     Page {archivePage} / {totalArchivePages}
                  </span>
                  <button
                    onClick={() => setArchivePage(prev => Math.min(prev + 1, totalArchivePages))}
                    disabled={archivePage === totalArchivePages}
                    className="p-1.5 bg-white dark:bg-zinc-850 hover:bg-zinc-100 disabled:opacity-40 border border-zinc-200 dark:border-zinc-800 rounded-lg cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PASTE STUDENT JSON IMPORT MODAL SCREEN */}
      <AnimatePresence>
        {isImportBoxOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-md w-full shadow-2xl relative space-y-4"
            >
              <button 
                onClick={() => { setIsImportBoxOpen(false); setPastedJSON(""); }}
                className="absolute top-4 right-4 p-1 rounded-full bg-zinc-100 hover:bg-zinc-250 dark:bg-zinc-800 text-zinc-650 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-display font-bold text-base text-zinc-800 dark:text-zinc-50 flex items-center gap-1.5 pb-2 border-b border-zinc-100">
                <Upload className="w-5 h-5 text-emerald-500" /> Admin: Bulk Student JSON Importer
              </h3>

              <form onSubmit={handleJSONImport} className="space-y-4 text-xs">
                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1.5">Paste Student JSON Array *</label>
                  <p className="text-[10px] text-zinc-400 mb-2 leading-relaxed">
                    Paste a structured JSON list of student objects. Fields supported: <b>name</b>, <b>parentsName</b>, <b>contact</b>, <b>sport</b>, and <b>batch</b>.
                  </p>
                  
                  <textarea
                    required
                    value={pastedJSON}
                    onChange={e => setPastedJSON(e.target.value)}
                    rows={8}
                    placeholder={`[
  {
    "name": "Arun Kumar",
    "parentsName": "Kumar Rajan",
    "contact": "9444558899",
    "sport": "Silambam",
    "batch": "Morning 6:00 AM"
  }
]`}
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl font-mono text-[10px] leading-relaxed"
                  />
                </div>

                <div className="flex gap-2">
                  <button 
                    type="button" 
                    onClick={() => { setIsImportBoxOpen(false); setPastedJSON(""); }}
                    className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 rounded-xl font-semibold text-zinc-550 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold cursor-pointer"
                  >
                    Authorize Bulk Import
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ADD / EDIT ACTIVE STUDENT MODALS */}
      <AnimatePresence>
        {(isAddingStudent || editingStudent) && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative space-y-4"
            >
              <button 
                onClick={() => { setIsAddingStudent(false); setEditingStudent(null); resetForm(); }}
                className="absolute top-4 right-4 p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-805 rounded-full text-zinc-650 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-display font-bold text-base text-zinc-850 dark:text-zinc-100 flex items-center gap-1.5 pb-2 border-b border-zinc-100">
                <Sparkles className="w-5 h-5 text-amber-500" />
                {editingStudent ? "Edit Cadet Details" : "Enroll New Active Cadet"}
              </h3>

              <form 
                onSubmit={editingStudent ? handleUpdateSubmit : handleCreateSubmit} 
                className="space-y-3.5 text-xs"
              >
                <div>
                  <label className="block text-zinc-505 dark:text-zinc-400 font-semibold mb-1">Student / Child Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="e.g. Sanjay Das"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-505 dark:text-zinc-400 font-semibold mb-1">Parent's Name *</label>
                    <input
                      type="text"
                      required
                      value={formParent}
                      onChange={e => setFormParent(e.target.value)}
                      placeholder="e.g. Master Kumar Das"
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-505 dark:text-zinc-400 font-semibold mb-1">WhatsApp Mobile *</label>
                    <input
                      type="tel"
                      required
                      value={formContact}
                      onChange={e => setFormContact(e.target.value)}
                      placeholder="9876543210"
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-505 dark:text-zinc-400 font-semibold mb-1">Program Track *</label>
                    <select
                      value={formSport}
                      onChange={e => setFormSport(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl font-medium"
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
                  <div>
                    <label className="block text-zinc-505 dark:text-zinc-400 font-semibold mb-1">Select Batch *</label>
                    <select
                      value={formBatch}
                      onChange={e => setFormBatch(e.target.value)}
                      className="w-full p-1.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                    >
                      <option value="Morning 6:00 AM">Morning 6:00 AM</option>
                      <option value="Morning 7:00 AM">Morning 7:00 AM</option>
                      <option value="Evening 4:30 PM">Evening 4:30 PM</option>
                      <option value="Evening 5:00 PM">Evening 5:00 PM</option>
                      <option value="Evening 5:30 PM">Evening 5:30 PM</option>
                      <option value="Evening 6:00 PM">Evening 6:00 PM</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-505 dark:text-zinc-400 font-semibold mb-1">Joining Date</label>
                    <input
                      type="date"
                      value={formDate}
                      onChange={e => setFormDate(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-505 dark:text-zinc-400 font-semibold mb-1">Birthdate (DOB) *</label>
                    <input
                      type="date"
                      required
                      value={formBirthday}
                      onChange={e => setFormBirthday(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                    />
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button 
                    type="button" 
                    onClick={() => { setIsAddingStudent(false); setEditingStudent(null); resetForm(); }}
                    className="flex-1 py-2.5 bg-zinc-105 hover:bg-zinc-200 dark:bg-zinc-850 rounded-xl font-semibold text-zinc-700 dark:text-zinc-350 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold cursor-pointer"
                  >
                    {editingStudent ? "Apply Changes" : "Save and Enroll"}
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
