/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Heart, 
  Plus, 
  Edit3, 
  Trash2, 
  X, 
  CheckCircle, 
  Sparkles, 
  DollarSign, 
  ArrowLeft,
  Briefcase,
  Star,
  Award
} from "lucide-react";
import { Role, Sport, SportEvent } from "../types";

const COACH_PORTRAITS: Record<string, {
  photo: string;
  badge: string;
  gradient: string;
  bgGrad: string;
  textGrad: string;
  borderClass: string;
  rating: string;
  students: string;
}> = {
  "silambam": {
    photo: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&fit=crop",
    badge: "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300",
    gradient: "from-amber-400 to-amber-600",
    bgGrad: "from-amber-50 to-orange-50/50 dark:from-zinc-900/60 dark:to-orange-950/20",
    textGrad: "text-amber-800 dark:text-amber-350",
    borderClass: "border-amber-200/50 dark:border-amber-900/40",
    rating: "4.9",
    students: "140"
  },
  "skating": {
    photo: "https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?q=80&w=400&fit=crop",
    badge: "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300",
    gradient: "from-rose-400 to-rose-600",
    bgGrad: "from-rose-50 to-pink-50/50 dark:from-zinc-900/60 dark:to-rose-950/20",
    textGrad: "text-rose-800 dark:text-rose-350",
    borderClass: "border-rose-200/50 dark:border-rose-900/40",
    rating: "4.8",
    students: "110"
  },
  "chess": {
    photo: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=400&fit=crop",
    badge: "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-805 dark:text-indigo-300",
    gradient: "from-indigo-400 to-indigo-600",
    bgGrad: "from-indigo-50 to-violet-50/50 dark:from-zinc-900/60 dark:to-indigo-950/20",
    textGrad: "text-indigo-800 dark:text-indigo-350",
    borderClass: "border-indigo-200/50 dark:border-indigo-900/40",
    rating: "4.9",
    students: "85"
  },
  "karate": {
    photo: "https://images.unsplash.com/photo-1555597673-b21d5c935865?q=80&w=400&fit=crop",
    badge: "bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300",
    gradient: "from-red-400 to-red-600",
    bgGrad: "from-red-50 to-orange-50/50 dark:from-zinc-900/60 dark:to-red-950/20",
    textGrad: "text-red-800 dark:text-red-350",
    borderClass: "border-red-200/50 dark:border-red-900/40",
    rating: "4.8",
    students: "95"
  },
  "yoga": {
    photo: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=400&fit=crop",
    badge: "bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300",
    gradient: "from-teal-400 to-teal-600",
    bgGrad: "from-teal-50 to-cyan-50/50 dark:from-zinc-900/60 dark:to-teal-950/20",
    textGrad: "text-teal-800 dark:text-teal-355",
    borderClass: "border-teal-200/50 dark:border-teal-900/40",
    rating: "4.7",
    students: "75"
  },
  "badminton": {
    photo: "https://images.unsplash.com/photo-1511067007398-7e4b90a629e3?q=80&w=400&fit=crop",
    badge: "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300",
    gradient: "from-emerald-400 to-emerald-600",
    bgGrad: "from-emerald-50 to-teal-50/50 dark:from-zinc-900/60 dark:to-emerald-950/20",
    textGrad: "text-emerald-800 dark:text-emerald-355",
    borderClass: "border-emerald-200/50 dark:border-emerald-900/40",
    rating: "4.8",
    students: "90"
  },
  "football": {
    photo: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=400&fit=crop",
    badge: "bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-305",
    gradient: "from-sky-400 to-sky-600",
    bgGrad: "from-sky-50 to-blue-50/50 dark:from-zinc-900/60 dark:to-sky-950/20",
    textGrad: "text-sky-800 dark:text-sky-355",
    borderClass: "border-sky-200/50 dark:border-sky-900/40",
    rating: "4.9",
    students: "160"
  }
};

interface EventsSectionProps {
  role: Role;
  sports: Sport[];
  events: SportEvent[];
  onAddEvent: (evt: Omit<SportEvent, "id" | "registeredCount">) => void;
  onEditEvent: (evt: SportEvent) => void;
  onDeleteEvent: (id: string) => void;
  onRegisterEvent: (eventId: string, studentName: string, contact: string) => void;
}

export default function EventsSection({
  role,
  sports,
  events,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
  onRegisterEvent
}: EventsSectionProps) {
  const [selectedSport, setSelectedSport] = useState<Sport | null>(null);
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SportEvent | null>(null);
  const [isRegistering, setIsRegistering] = useState<SportEvent | null>(null);

  // Field states for creation / editing event
  const [evtTitle, setEvtTitle] = useState("");
  const [evtSportName, setEvtSportName] = useState(sports[0]?.name || "");
  const [evtDescription, setEvtDescription] = useState("");
  const [evtDate, setEvtDate] = useState("2026-07-15");
  const [evtTime, setEvtTime] = useState("09:00 AM");
  const [evtVenue, setEvtVenue] = useState("");
  const [evtPrice, setEvtPrice] = useState("150");
  const [evtCoach, setEvtCoach] = useState("");
  const [evtImage, setEvtImage] = useState("");

  // Children check-in form states
  const [childName, setChildName] = useState("");
  const [parentContact, setParentContact] = useState("");
  const [regSuccess, setRegSuccess] = useState(false);

  // Open creation modal
  const openAddModal = () => {
    const selectedS = selectedSport ? selectedSport.name : sports[0]?.name;
    setEvtSportName(selectedS);
    setEvtTitle("");
    setEvtDescription("");
    setEvtDate("2026-07-20");
    setEvtTime("10:00 AM");
    setEvtVenue("Outdoor Practice Court A");
    setEvtPrice("150");
    setEvtCoach(selectedSport ? selectedSport.coachName : sports[0]?.coachName);
    setEvtImage(selectedSport ? selectedSport.image : "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400");
    setIsAddingEvent(true);
  };

  // Open edit modal
  const openEditModal = (evt: SportEvent) => {
    setEditingEvent(evt);
    setEvtTitle(evt.title);
    setEvtSportName(evt.sportName);
    setEvtDescription(evt.description);
    setEvtDate(evt.date);
    setEvtTime(evt.time);
    setEvtVenue(evt.venue);
    setEvtPrice(evt.price ? "" + evt.price : "150");
    setEvtCoach(evt.coachName);
    setEvtImage(evt.image);
  };

  // Submit adding
  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const targetSport = sports.find(s => s.name.toLowerCase() === evtSportName.toLowerCase());
    onAddEvent({
      sportId: targetSport ? targetSport.id : "silambam",
      sportName: evtSportName,
      title: evtTitle,
      description: evtDescription,
      date: evtDate,
      time: evtTime,
      venue: evtVenue,
      image: evtImage || "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400",
      coachName: evtCoach,
      price: Number(evtPrice)
    });
    setIsAddingEvent(false);
  };

  // Submit editing
  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    onEditEvent({
      ...editingEvent,
      title: evtTitle,
      sportName: evtSportName,
      description: evtDescription,
      date: evtDate,
      time: evtTime,
      venue: evtVenue,
      price: Number(evtPrice),
      coachName: evtCoach,
      image: evtImage
    });
    setEditingEvent(null);
  };

  // Submit client registration
  const submitRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isRegistering) return;
    onRegisterEvent(isRegistering.id, childName, parentContact);
    setRegSuccess(true);
    setTimeout(() => {
      setRegSuccess(false);
      setIsRegistering(null);
      setChildName("");
      setParentContact("");
    }, 2200);
  };

  return (
    <div className="space-y-6" id="events-section-container">
      
      {/* Dynamic Header */}
      {!selectedSport ? (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
              <Trophy className="w-6 h-6 text-emerald-500" />
              Académie Sports Catalog
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Browse professional youth programs, meet world-class coaches, and enroll in upcoming championships.
            </p>
          </div>
          
          {(role === "admin" || role === "coach") && (
            <button
              onClick={openAddModal}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-100 dark:shadow-none transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Custom Event
            </button>
          )}
        </div>
      ) : (
        <button 
          onClick={() => setSelectedSport(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline bg-zinc-50 dark:bg-zinc-855 px-3 py-1.5 rounded-full cursor-pointer border border-zinc-100 dark:border-zinc-800"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Full Catalog
        </button>
      )}

      {/* RENDER SPORTS CATALOG GRIDS (Visual cards) */}
      <AnimatePresence mode="wait">
        {!selectedSport ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {sports.map((sport) => {
              const countOfEvents = events.filter(e => e.sportName.toLowerCase() === sport.name.toLowerCase()).length;
              return (
                <motion.div
                  key={sport.id}
                  whileHover={{ y: -4 }}
                  onClick={() => setSelectedSport(sport)}
                  className="bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-100 dark:border-zinc-800 hover:shadow-lg shadow-sm cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-44 bg-zinc-100">
                      <img 
                        src={sport.image} 
                        alt={sport.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm dark:bg-zinc-900/90 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
                        {countOfEvents} Active Gala
                      </div>
                    </div>
                    
                    <div className="p-5 space-y-2">
                      <h3 className="text-lg font-display font-semibold text-zinc-850 dark:text-zinc-50">
                        {sport.name}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                        {sport.description}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-0 border-t border-zinc-50 dark:border-zinc-850 mt-4 flex items-center justify-between text-xs">
                    <span className="text-zinc-400 flex items-center gap-1 font-medium">
                      <User className="w-4 h-4 text-emerald-500" />
                      {sport.coachName.split(" ").slice(-2).join(" ")}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold group-hover:underline flex items-center gap-1">
                      Learn Program & Benefits →
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          /* DETAILED SPORT SCREEN */
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Left side: Hero, description and benefits */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-100 dark:border-zinc-800 shadow-sm p-6 space-y-6">
                
                {/* Hero Banner inside detail page */}
                <div className="relative h-60 md:h-80 rounded-2xl overflow-hidden bg-zinc-100">
                  <img 
                    src={selectedSport.image} 
                    alt={selectedSport.name} 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-100/60 to-transparent" />
                  <div className="absolute bottom-5 left-5 text-white">
                    <h1 className="text-2xl md:text-3xl font-display font-bold">{selectedSport.name} Training</h1>
                    <p className="text-xs text-emerald-250 italic">Vendhan Sports Academy Kids Signature Division</p>
                  </div>
                </div>

                {/* Description paragraphs */}
                <div className="space-y-3">
                  <h3 className="text-lg font-display font-bold text-zinc-850 dark:text-zinc-100">About the Discipline</h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {selectedSport.description}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    We ensure all developmental training sessions prioritize joint safety, proper form, and incremental challenges. Parents are supplied with weekly athletic feedback files.
                  </p>
                </div>

                {/* Benefits lists with checklists */}
                <div className="space-y-3 bg-emerald-50/40 dark:bg-zinc-950/40 p-5 rounded-2xl border border-emerald-100/40 dark:border-zinc-800">
                  <h4 className="text-sm font-display font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                    Core Health & Character Benefits for Kids
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selectedSport.benefits.map((benefit, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 bg-white/70 dark:bg-zinc-900/50 p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-850">
                        <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Event Listings associated with this sport */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-display font-bold text-zinc-850 dark:text-zinc-50 flex items-center gap-1.5">
                    <Calendar className="w-5 h-5 text-emerald-500" />
                    Available Tournaments & Events for {selectedSport.name}
                  </h3>
                  {(role === "admin" || role === "coach") && (
                    <button 
                      onClick={openAddModal}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      + Add Arena Event
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {events
                    .filter(e => e.sportName.toLowerCase() === selectedSport.name.toLowerCase() || e.sportId === selectedSport.id)
                    .map((evt) => (
                      <div 
                        key={evt.id}
                        className="bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-zinc-100 dark:border-zinc-800 shadow-sm flex flex-col md:flex-row gap-5 items-start justify-between"
                      >
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                              Registration Active
                            </span>
                            {evt.price && (
                              <span className="bg-yellow-100 dark:bg-yellow-950/40 text-yellow-800 dark:text-yellow-400 text-[10px] font-bold px-2 py-0.5 rounded">
                                Entry: ₹{evt.price}
                              </span>
                            )}
                          </div>
                          
                          <h4 className="font-display font-bold text-base text-zinc-800 dark:text-zinc-100">{evt.title}</h4>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{evt.description}</p>
                          
                          {/* Event Meta */}
                          <div className="grid grid-cols-2 gap-y-2 gap-x-4 max-w-lg text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                              Date: {evt.date}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-emerald-500" />
                              Time: {evt.time}
                            </span>
                            <span className="flex items-center gap-1.5 col-span-2">
                              <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                              Arena: {evt.venue}
                            </span>
                          </div>
                        </div>

                        {/* Actions Side */}
                        <div className="w-full md:w-auto flex md:flex-col gap-2 items-stretch self-stretch justify-end">
                          {(role === "admin" || role === "coach") && (
                            <div className="flex gap-2">
                              <button 
                                onClick={() => openEditModal(evt)}
                                className="p-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-805 dark:hover:bg-zinc-700 rounded-xl text-zinc-650 cursor-pointer"
                                title="Edit parameters"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => onDeleteEvent(evt.id)}
                                className="p-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 text-rose-650 cursor-pointer"
                                title="Delete event"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}

                          <button
                            onClick={() => setIsRegistering(evt)}
                            className="flex-1 md:flex-none px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold text-center transition-colors cursor-pointer"
                          >
                            Quick Register Now
                          </button>
                        </div>
                      </div>
                    ))}

                  {events.filter(e => e.sportName.toLowerCase() === selectedSport.name.toLowerCase() || e.sportId === selectedSport.id).length === 0 && (
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 text-center text-xs text-zinc-500 border border-zinc-150 dark:border-zinc-800">
                      Currently no specific scheduled tournaments on file. Click "Add Custom Event" if you would like to showcase a mock event.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right side: Lead Coach details */}
            {(() => {
              const coachDetails = COACH_PORTRAITS[selectedSport.name.toLowerCase()] || COACH_PORTRAITS.silambam;
              return (
                <div className="space-y-4">
                  <h3 className="text-sm font-display font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    Senior Program Coach
                  </h3>
                  
                  <div className={`bg-gradient-to-br ${coachDetails.bgGrad} rounded-3xl p-6 border ${coachDetails.borderClass} space-y-4 relative overflow-hidden shadow-sm`}>
                    <div className="flex items-center gap-4 relative z-10">
                      <div className="relative">
                        <img 
                          src={coachDetails.photo} 
                          alt={selectedSport.coachName}
                          className="w-16 h-16 rounded-2xl object-cover border-2 border-white dark:border-zinc-800 shadow animate-pulse"
                          referrerPolicy="no-referrer"
                        />
                        <div className={`absolute -bottom-1 -right-1 p-1 rounded-lg bg-gradient-to-tr ${coachDetails.gradient} text-white shadow`}>
                          <Award className="w-3 h-3" />
                        </div>
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-zinc-800 dark:text-zinc-100 text-sm leading-snug">
                          {selectedSport.coachName}
                        </h4>
                        <span className={`inline-flex items-center gap-1 text-[9px] font-mono font-bold uppercase tracking-wider py-0.5 px-2 rounded-full mt-1.5 ${coachDetails.badge}`}>
                          Verified Master
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-200/50 dark:border-zinc-800/40 text-xs leading-relaxed text-zinc-650 dark:text-zinc-300 relative z-10 space-y-2">
                      <p className="italic font-medium">"{selectedSport.coachBio}"</p>
                      <p className="text-[11px] text-zinc-400">
                        Host of over 10+ regional training bootcamps. Focuses on physical coordination safety and kid-friendly discipline instruction.
                      </p>
                      <div className="flex items-center gap-3 pt-1 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                        <span className="flex items-center gap-0.5">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {coachDetails.rating}
                        </span>
                        <span>•</span>
                        <span>{coachDetails.students} trainees coached</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* EVENT ADD / EDIT MODALS */}
      <AnimatePresence>
        {(isAddingEvent || editingEvent) && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-md w-full shadow-2xl relative space-y-4 my-8"
            >
              <button 
                onClick={() => { setIsAddingEvent(false); setEditingEvent(null); }}
                className="absolute top-4 right-4 p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-705 rounded-full text-zinc-550 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h2 className="text-lg font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
                <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                {editingEvent ? "Modify Event Details" : "Construct New Activity Event"}
              </h2>

              <form 
                onSubmit={editingEvent ? handleUpdate : handleCreate} 
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="block text-zinc-550 dark:text-zinc-400 font-semibold mb-1">Activity Title *</label>
                  <input 
                    type="text" 
                    value={evtTitle} 
                    onChange={e => setEvtTitle(e.target.value)} 
                    required 
                    placeholder="e.g. Traditional Stick Spin-off"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-550 dark:text-zinc-400 font-semibold mb-1">Target Sport *</label>
                    <select 
                      value={evtSportName} 
                      onChange={e => setEvtSportName(e.target.value)}
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl font-medium"
                    >
                      {sports.map(s => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-zinc-550 dark:text-zinc-400 font-semibold mb-1">Price (₹ INR) *</label>
                    <input 
                      type="number" 
                      value={evtPrice} 
                      onChange={e => setEvtPrice(e.target.value)} 
                      required 
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-550 dark:text-zinc-400 font-semibold mb-1">Short Description *</label>
                  <textarea 
                    value={evtDescription} 
                    onChange={e => setEvtDescription(e.target.value)} 
                    required 
                    rows={2}
                    placeholder="Briefly pitch what children will practice or exhibit..."
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-550 dark:text-zinc-400 font-semibold mb-1">Scheduled Date *</label>
                    <input 
                      type="date" 
                      value={evtDate} 
                      onChange={e => setEvtDate(e.target.value)} 
                      required 
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-550 dark:text-zinc-400 font-semibold mb-1">Time Slots *</label>
                    <input 
                      type="text" 
                      value={evtTime} 
                      onChange={e => setEvtTime(e.target.value)} 
                      placeholder="e.g. 09:00 AM"
                      required 
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-550 dark:text-zinc-400 font-semibold mb-1">Venue Location *</label>
                  <input 
                    type="text" 
                    value={evtVenue} 
                    onChange={e => setEvtVenue(e.target.value)} 
                    required 
                    placeholder="e.g. VSA Grass Field Area"
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-550 dark:text-zinc-400 font-semibold mb-1">Lead Coach *</label>
                    <input 
                      type="text" 
                      value={evtCoach} 
                      onChange={e => setEvtCoach(e.target.value)} 
                      placeholder="e.g. Master R. Vendhan"
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-550 dark:text-zinc-400 font-semibold mb-1">Image URL</label>
                    <input 
                      type="text" 
                      value={evtImage} 
                      onChange={e => setEvtImage(e.target.value)} 
                      placeholder="https://..."
                      className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                    />
                  </div>
                </div>

                <div className="pt-3 flex gap-2">
                  <button 
                    type="button"
                    onClick={() => { setIsAddingEvent(false); setEditingEvent(null); }}
                    className="flex-1 py-2.5 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold cursor-pointer"
                  >
                    {editingEvent ? "Save Changes" : "Publish Event"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* REGISTRATION MODAL CLIENT FORM */}
      <AnimatePresence>
        {isRegistering && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              style={{ minHeight: "260px" }}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative space-y-4"
            >
              <button 
                onClick={() => setIsRegistering(null)}
                className="absolute top-4 right-4 p-1 rounded-full bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 text-zinc-650 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {regSuccess ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl">
                    ✓
                  </div>
                  <h3 className="font-display font-bold text-base text-zinc-800 dark:text-white">Registration Processed!</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    A secure WhatsApp reminder log: "Jack's family registered for {isRegistering.title}" has been transmitted.
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <span className="bg-yellow-400 text-zinc-900 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {isRegistering.sportName} Gala
                    </span>
                    <h3 className="text-base font-display font-bold text-zinc-800 dark:text-white mt-1 leading-snug">
                      Enroll in: {isRegistering.title}
                    </h3>
                  </div>

                  <p className="text-[11px] text-zinc-550 dark:text-zinc-400">
                    Registering your kid ensures we allocate the correct safety outfit and training gear at the VSA desk. Total dues: ₹{isRegistering.price || 0}.
                  </p>

                  <form onSubmit={submitRegistration} className="space-y-3 text-xs">
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Student / Child Name *</label>
                      <input 
                        type="text" 
                        required
                        value={childName}
                        onChange={e => setChildName(e.target.value)}
                        placeholder="e.g. Jack Wilson"
                        className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Parent's WhatsApp Contact *</label>
                      <input 
                        type="tel" 
                        required
                        value={parentContact}
                        onChange={e => setParentContact(e.target.value)}
                        placeholder="e.g. 9876543210"
                        className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-xl font-mono"
                      />
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold tracking-wide transition-colors cursor-pointer mt-2"
                    >
                      Authorize registration & Send Log
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
