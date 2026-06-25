/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, 
  Layers, 
  MapPin, 
  CheckCircle, 
  TrendingUp, 
  FileText, 
  Settings, 
  User, 
  Phone, 
  DollarSign, 
  Sparkles, 
  X, 
  Timer,
  ChevronRight,
  Database,
  ArrowRight,
  Printer
} from "lucide-react";
import { Role, CourtBooking, CourtPriceSettings } from "../types";
import { formatRupees, triggerReceiptDownload } from "../utils";

interface CourtSectionProps {
  role: Role;
  bookings: CourtBooking[];
  priceSettings: CourtPriceSettings;
  onAddBooking: (booking: CourtBooking) => void;
  onUpdatePriceSettings: (settings: CourtPriceSettings) => void;
  onTriggerNotification?: (title: string, message: string, category: string, targets: string[]) => void;
  dbStatus?: { status: string; databaseName: string; uriMasked?: string; error?: string };
  onApproveBooking: (id: string) => void;
  onRejectBooking: (id: string) => void;
}

export default function CourtSection({
  role,
  bookings,
  priceSettings,
  onAddBooking,
  onUpdatePriceSettings,
  onTriggerNotification,
  dbStatus,
  onApproveBooking,
  onRejectBooking
}: CourtSectionProps) {
  // Input fields for reservation
  const [selectedSport, setSelectedSport] = useState("Football");
  const [selectedCourt, setSelectedCourt] = useState("Turf Pitch #1");
  const [purpose, setPurpose] = useState("Private Practice");
  const [hours, setHours] = useState(2);
  const [isPeakHour, setIsPeakHour] = useState(false);
  const [isWeekend, setIsWeekend] = useState(false);
  const [isHoliday, setIsHoliday] = useState(false);
  const [userName, setUserName] = useState("");
  const [userContact, setUserContact] = useState("");

  // Date and Time selectors
  const [bookingDate, setBookingDate] = useState("2026-06-21");
  const [selectedTimeLap, setSelectedTimeLap] = useState("05:30 PM - 07:00 PM");

  const ALL_TIME_LAPS = [
    "06:00 AM - 07:30 AM",
    "07:30 AM - 09:00 AM",
    "09:00 AM - 10:30 AM",
    "10:30 AM - 12:00 PM",
    "04:00 PM - 05:30 PM",
    "05:30 PM - 07:00 PM",
    "07:00 PM - 08:30 PM",
    "08:30 PM - 10:00 PM"
  ];

  // Collision state check
  const collisionBooking = bookings.find(
    b => 
      b.courtNumber === selectedCourt && 
      b.bookingDate === bookingDate && 
      b.bookingTime === selectedTimeLap &&
      b.status === "Success"
  );

  const unbookedSlots = ALL_TIME_LAPS.filter(lap => {
    return !bookings.some(
      b => 
        b.courtNumber === selectedCourt && 
        b.bookingDate === bookingDate && 
        b.bookingTime === lap &&
        b.status === "Success"
    );
  });

  // Payment checkout overlay controllers
  const [initiatedCheckout, setInitiatedCheckout] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState<CourtBooking | null>(null);

  // Admin adjustments
  const [isAdminConfigOpen, setIsAdminConfigOpen] = useState(false);
  const [configBaseRate, setConfigBaseRate] = useState(priceSettings.hourlyRate);
  const [configPeakMult, setConfigPeakMult] = useState(priceSettings.peakHourMultiplier);
  const [configWeekendMult, setConfigWeekendMult] = useState(priceSettings.weekendMultiplier);
  const [configHolidayMult, setConfigHolidayMult] = useState(priceSettings.holidayMultiplier);

  // MongoDB Atlas dynamic settings adjustment
  const [isDbSettingsOpen, setIsDbSettingsOpen] = useState(false);
  const [customUri, setCustomUri] = useState("mongodb+srv://vendhan:vendhan@cluster0.irfa0ip.mongodb.net/?appName=Cluster0");
  const [uriStatusMessage, setUriStatusMessage] = useState<{ type: "success" | "error" | null; text: string }>({ type: null, text: "" });
  const [isUpdatingUri, setIsUpdatingUri] = useState(false);

  const handleUpdateUriSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingUri(true);
    setUriStatusMessage({ type: null, text: "" });
    try {
      const res = await fetch("/api/update-mongodb-uri", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uri: customUri })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUriStatusMessage({ type: "success", text: data.message });
        // Refresh status dynamically
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        setUriStatusMessage({ type: "error", text: data.error || data.message || "Failed to establish database connection." });
      }
    } catch (err: any) {
      setUriStatusMessage({ type: "error", text: err.message || "Network error. Failed to reach server." });
    } finally {
      setIsUpdatingUri(false);
    }
  };

  // Rate Calculation Logic
  const getCalculatedRate = () => {
    let rate = priceSettings.hourlyRate;
    if (isPeakHour) rate *= priceSettings.peakHourMultiplier;
    if (isWeekend) rate *= priceSettings.weekendMultiplier;
    if (isHoliday) rate *= priceSettings.holidayMultiplier;
    return Math.round(rate);
  };

  const calculatedRate = getCalculatedRate();
  const calculatedTotal = calculatedRate * hours;

  // Handle Pay redirect trigger
  const handleCheckoutInitiation = (e: React.FormEvent) => {
    e.preventDefault();
    if (collisionBooking) {
      alert(`The time slot ${selectedTimeLap} for ${selectedCourt} is already booked on ${bookingDate}. Please plan another time lap.`);
      return;
    }
    if (!userName || !userContact) {
      alert("Please fill your player name and contact number.");
      return;
    }
    setInitiatedCheckout(true);
  };

  // Submit actual payment and generate receipt
  const handlePaymentSuccessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (collisionBooking) {
      alert("This slot is already booked. Please choose an alternative time lap.");
      return;
    }
    setIsPaying(true);
    
    setTimeout(() => {
      const bookingRecord: CourtBooking = {
        id: `BK-${Math.floor(100000 + Math.random() * 900000)}`,
        sportName: selectedSport,
        courtNumber: selectedCourt,
        purpose,
        hours,
        hourlyRate: calculatedRate,
        totalAmount: calculatedTotal,
        bookingDate: bookingDate,
        bookingTime: selectedTimeLap,
        userName,
        userContact,
        status: "Pending Approval",
        receiptNum: `VSA-${Math.floor(88000 + Math.random() * 11000)}`
      };
      
      onAddBooking(bookingRecord);
      setSuccessReceipt(bookingRecord);
      setIsPaying(false);
      setInitiatedCheckout(false);

      // Clean inputs
      setUserName("");
      setUserContact("");
    }, 1500); // Simulated delay for payment loading screen
  };

  // Admin settings apply
  const handleAdminSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePriceSettings({
      hourlyRate: Number(configBaseRate),
      peakHourMultiplier: Number(configPeakMult),
      weekendMultiplier: Number(configWeekendMult),
      holidayMultiplier: Number(configHolidayMult)
    });
    setIsAdminConfigOpen(false);
    alert("Pricing Configuration saved securely!");
  };

  // Quick download text receipt helper
  const handleDownloadTxt = (b: CourtBooking) => {
    triggerReceiptDownload({
      receiptNum: b.receiptNum,
      userName: b.userName,
      userContact: b.userContact,
      sportName: b.sportName,
      courtNumber: b.courtNumber,
      purpose: b.purpose,
      hours: b.hours,
      rate: b.hourlyRate,
      total: b.totalAmount,
      date: b.bookingDate,
      time: b.bookingTime
    });
  };

  return (
    <div className="space-y-6" id="court-booking-section">
      
      {/* MongoDB Connectivity Status & Dynamic Tuner */}
      {dbStatus && (
        <div className="bg-gradient-to-br from-zinc-50 to-zinc-100/50 dark:from-zinc-900/60 dark:to-zinc-90 w-full border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3 text-xs shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dbStatus.status === "Connected" ? "bg-emerald-400" : "bg-red-400"}`}></span>
                <span className={`relative inline-flex rounded-full h-3 w-3 ${dbStatus.status === "Connected" ? "bg-emerald-500" : "bg-red-500"}`}></span>
              </span>
              <div>
                <div className="flex items-center gap-1.5 font-bold text-zinc-900 dark:text-zinc-100">
                  <Database className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
                  MongoDB Engine: <span className={dbStatus.status === "Connected" ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 font-black"}>{dbStatus.status}</span>
                </div>
                <p className="text-[10px] text-zinc-500 mt-0.5">
                  Cluster configuration database name: <b className="font-mono text-zinc-700 dark:text-zinc-350">{dbStatus.databaseName || "None"}</b> {dbStatus.status !== "Connected" && "• Fallback active (Local Storage)"}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              {dbStatus.uriMasked && (
                <div className="text-[9px] text-zinc-500 dark:text-zinc-400 font-mono bg-zinc-200/50 dark:bg-zinc-950 px-2.5 py-1 rounded-lg border border-zinc-300/30">
                  {dbStatus.uriMasked}
                </div>
              )}
              <button
                type="button"
                onClick={() => setIsDbSettingsOpen(!isDbSettingsOpen)}
                className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 font-bold rounded-lg cursor-pointer transition-colors"
              >
                ⚙️ {isDbSettingsOpen ? "Hide Tuner" : "Tuning / Fix Auth"}
              </button>
            </div>
          </div>

          {/* If there is an authentication or connection error, highlight it with clean troubleshooting instructions */}
          {dbStatus.status !== "Connected" && (
            <div className="p-3.5 bg-red-500/10 dark:bg-red-950/20 border border-red-500/25 rounded-xl space-y-2">
              <div className="flex items-start gap-2 text-red-650 dark:text-red-400 font-semibold text-[11px]">
                <span>🔔</span>
                <div>
                  <span className="font-bold">Database Authentication Alert:</span>
                  <div className="font-mono text-[10px] mt-1 bg-red-100/15 p-2 rounded-lg text-red-700 dark:text-red-300 select-all whitespace-pre-wrap">
                    {dbStatus.error || "No diagnostic error specified by driver."}
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-zinc-500 pl-5">
                💡 <b>How to Solve:</b> This occurs because MongoDB Atlas rejected your login credentials. Ensure that you have created a Database User named <b>vendhan</b> with password <b>vendhan</b> in your Atlas Project Console under <b>Database Access</b>. Also verify <b>Network Access</b> is set to allow connections from <b>0.0.0.0/0</b>. Alternatively, paste your correct connection string below.
              </p>
            </div>
          )}

          {/* Expandable Atlas URI Setup Form */}
          {isDbSettingsOpen && (
            <form onSubmit={handleUpdateUriSubmit} className="p-4 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-3.5 animate-fadeIn">
              <div>
                <label className="block text-[11px] font-bold text-zinc-700 dark:text-zinc-300 mb-1">
                  Custom MongoDB Atlas Connection URI *
                </label>
                <input
                  type="text"
                  value={customUri}
                  onChange={(e) => setCustomUri(e.target.value)}
                  placeholder="mongodb+srv://<username>:<password>@cluster0.irfa0ip.mongodb.net/?appName=Cluster0"
                  className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl font-mono text-[10px] focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  required
                />
                <p className="text-[9px] text-zinc-500 mt-1">
                  Ensure to substitute <span className="font-mono">&lt;username&gt;</span> and <span className="font-mono">&lt;password&gt;</span> with your Atlas user credentials.
                </p>
              </div>

              {uriStatusMessage.text && (
                <div className={`p-2.5 rounded-lg font-medium text-[11px] ${
                  uriStatusMessage.type === "success" 
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20" 
                    : "bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/20"
                }`}>
                  {uriStatusMessage.type === "success" ? "✓ " : "✗ "} {uriStatusMessage.text}
                </div>
              )}

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setCustomUri("mongodb+srv://vendhan:vendhan@cluster0.irfa0ip.mongodb.net/?appName=Cluster0");
                    setUriStatusMessage({ type: null, text: "" });
                  }}
                  className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-850 rounded-lg text-zinc-700 dark:text-zinc-300 font-bold"
                >
                  Reset Defaults
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingUri}
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  {isUpdatingUri ? "Connecting..." : "Test & Connect Database"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Visual Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
            <Layers className="w-6 h-6 text-emerald-500" />
            Arena Court Booking System
          </h2>
          <p className="text-xs text-zinc-550 dark:text-zinc-400">
            Book professional courts or turf pitches. Play soccer, badminton, chess tables or practice Silambam.
          </p>
        </div>

        {role === "admin" && (
          <button
            onClick={() => setIsAdminConfigOpen(true)}
            className="px-4 py-2 bg-zinc-105 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-4 h-4 text-emerald-500" /> Configure Rates
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: ACTIVE RESERVATION FORM */}
        <div className="lg:col-span-2 space-y-4">
          <form 
            onSubmit={handleCheckoutInitiation}
            className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-6 rounded-3xl space-y-5 shadow-sm"
          >
            <h3 className="font-display font-bold text-zinc-800 dark:text-zinc-100 text-base border-b border-zinc-105 pb-3">
              📅 Reserve your Slot
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Select Sport Category *</label>
                <select
                  value={selectedSport}
                  onChange={e => {
                    setSelectedSport(e.target.value);
                    if (e.target.value === "Badminton") setSelectedCourt("Indoor Court B");
                    else if (e.target.value === "Silambam") setSelectedCourt("Open Air Circle #2");
                    else if (e.target.value === "Chess") setSelectedCourt("Thinking Table #4");
                    else setSelectedCourt("Turf Pitch #1");
                  }}
                  className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl font-medium"
                >
                  <option value="Football">Football Turf</option>
                  <option value="Badminton">Badminton Indoor Court</option>
                  <option value="Silambam">Silambam Clay Circle</option>
                  <option value="Skating">Skating Rink</option>
                  <option value="Chess">Chess Desk Deck</option>
                  <option value="Karate">Karate Dojo Space</option>
                  <option value="Yoga">Yoga serene Lawn</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Pick Arena / Court *</label>
                <select
                  value={selectedCourt}
                  onChange={e => setSelectedCourt(e.target.value)}
                  className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                >
                  {selectedSport === "Football" && (
                    <>
                      <option value="Turf Pitch #1">VSA Grass Pitch #1</option>
                      <option value="Turf Pitch #2">VSA Grass Pitch #2</option>
                    </>
                  )}
                  {selectedSport === "Badminton" && (
                    <>
                      <option value="Indoor Court A">Badminton Court A</option>
                      <option value="Indoor Court B">Badminton Court B</option>
                    </>
                  )}
                  {selectedSport === "Chess" && (
                    <>
                      <option value="Thinking Table #1">Strategy Deck Tab 1</option>
                      <option value="Thinking Table #2">Strategy Deck Tab 2</option>
                    </>
                  )}
                  {!["Football", "Badminton", "Chess"].includes(selectedSport) && (
                    <>
                      <option value="Arena Space Alpha">Primary Arena Layout A</option>
                      <option value="Arena Space Beta">Outdoor Activity Ring B</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {/* Target Date & Time Lap selection row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-amber-600 dark:text-amber-500 font-semibold mb-1 flex items-center gap-1">
                  📅 Target Booking Date *
                </label>
                <input 
                  type="date" 
                  value={bookingDate} 
                  onChange={e => setBookingDate(e.target.value)} 
                  required
                  className="w-full p-2.5 bg-amber-500/5 dark:bg-amber-950/20 border border-amber-300/30 dark:border-amber-900 rounded-xl font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-amber-600 dark:text-amber-500 font-semibold mb-1 flex items-center gap-1">
                  ⏰ Pick Time Lap Slot *
                </label>
                <select
                  value={selectedTimeLap}
                  onChange={e => setSelectedTimeLap(e.target.value)}
                  className="w-full p-2.5 bg-amber-500/5 dark:bg-amber-950/20 border border-amber-300/30 dark:border-amber-900 rounded-xl font-medium text-amber-800 dark:text-amber-200"
                >
                  {ALL_TIME_LAPS.map(lap => (
                    <option key={lap} value={lap}>{lap}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Reservation Purpose *</label>
                <input 
                  type="text" 
                  value={purpose} 
                  onChange={e => setPurpose(e.target.value)} 
                  placeholder="e.g. Friendly Match Under-12"
                  required
                  className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">Duration (Hours) *</label>
                <input 
                  type="number" 
                  min={1} 
                  max={6}
                  value={hours} 
                  onChange={e => setHours(Number(e.target.value))} 
                  required
                  className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                />
              </div>
            </div>

            {/* Price Multipliers Selector Checkboxes */}
            <div className="space-y-2 bg-zinc-50 dark:bg-zinc-850/50 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-805">
              <span className="block text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                Time Block Rate Factors
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <label className="flex items-center gap-1.5 p-2 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl cursor-pointer select-none">
                  <input type="checkbox" checked={isPeakHour} onChange={e => setIsPeakHour(e.target.checked)} className="accent-emerald-500" />
                  <span>Peak Hours (x{priceSettings.peakHourMultiplier})</span>
                </label>
                <label className="flex items-center gap-1.5 p-2 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl cursor-pointer select-none">
                  <input type="checkbox" checked={isWeekend} onChange={e => setIsWeekend(e.target.checked)} className="accent-emerald-500" />
                  <span>Weekend (x{priceSettings.weekendMultiplier})</span>
                </label>
                <label className="flex items-center gap-1.5 p-2 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl cursor-pointer select-none">
                  <input type="checkbox" checked={isHoliday} onChange={e => setIsHoliday(e.target.checked)} className="accent-emerald-500" />
                  <span>Public Holiday (x{priceSettings.holidayMultiplier})</span>
                </label>
              </div>
            </div>

            {/* User Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
              <div>
                <label className="block text-zinc-505 dark:text-zinc-400 font-semibold mb-1">Player's Name *</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    required
                    value={userName}
                    onChange={e => setUserName(e.target.value)}
                    placeholder="e.g. Jack Wilson"
                    className="w-full pl-9 p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-500 dark:text-zinc-400 font-semibold mb-1">WhatsApp Mobile *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-zinc-400 hover:text-emerald-500" />
                  <input
                    type="tel"
                    required
                    value={userContact}
                    onChange={e => setUserContact(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full pl-9 p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl font-mono"
                  />
                </div>
              </div>
            </div>

            {/* COLLISION ALERT & ALTERNATIVE SUGGESTION ACTION PILLS */}
            {collisionBooking ? (
              <div className="p-4 bg-amber-500/10 dark:bg-amber-950/20 border border-amber-500/25 text-xs rounded-2xl space-y-3">
                <div className="flex items-start gap-2">
                  <span className="text-base text-amber-600 dark:text-amber-400">⚠️</span>
                  <div>
                    <h4 className="font-bold text-amber-800 dark:text-amber-300">
                      This time is already booked, plan other time lap!
                    </h4>
                    <p className="text-zinc-600 dark:text-zinc-400 mt-1">
                      {selectedCourt} is already reserved by <b>{collisionBooking.userName}</b> on {bookingDate} during {selectedTimeLap}.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-amber-200/50 dark:border-zinc-800 space-y-2">
                  <span className="block font-semibold text-zinc-700 dark:text-zinc-300">
                    💡 Alternate available time laps for this court on {bookingDate}:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {unbookedSlots.map(lap => (
                      <button
                        key={lap}
                        type="button"
                        onClick={() => setSelectedTimeLap(lap)}
                        className="px-2.5 py-1 bg-white dark:bg-zinc-900 hover:bg-amber-50 dark:hover:bg-amber-950/20 border border-zinc-200 dark:border-zinc-800 rounded-lg text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:border-amber-400 hover:text-amber-500 cursor-pointer select-none transition-all"
                      >
                        {lap}
                      </button>
                    ))}
                    {unbookedSlots.length === 0 && (
                      <span className="text-zinc-400 italic">No slots available on this date.</span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-emerald-500/5 dark:bg-emerald-950/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-xl text-[11px] font-semibold flex items-center gap-1.5">
                <span className="text-emerald-600">✓</span> Slot is currently free & available on this date and time lap.
              </div>
            )}

            {/* Calculations & Summary Banner */}
            <div className="bg-emerald-50/50 dark:bg-zinc-950 p-5 rounded-2xl border border-emerald-200/30 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="space-y-1 text-center md:text-left">
                <span className="text-[10px] text-emerald-800 dark:text-emerald-400 uppercase tracking-widest font-mono font-bold">Calculation Summary</span>
                <p className="text-xs text-zinc-650 dark:text-zinc-350 leading-relaxed">
                  Formula: {hours} hours × base ₹{priceSettings.hourlyRate}/hr (with adjustments) = <b className="font-bold text-zinc-800 dark:text-zinc-100">₹{calculatedRate}/hr</b>
                </p>
              </div>

              <div className="text-center md:text-right">
                <span className="text-xs text-zinc-500 uppercase font-mono">Amount Due</span>
                <h4 className="text-2xl font-display font-bold text-emerald-600 dark:text-emerald-400">
                  {formatRupees(calculatedTotal)}
                </h4>
              </div>
            </div>

            <button
              type="submit"
              disabled={!!collisionBooking}
              className={`w-full py-3.5 font-display font-bold text-sm rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all ${
                collisionBooking 
                ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-550 cursor-not-allowed border-none shadow-none" 
                : "bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white shadow-md shadow-emerald-50 dark:shadow-none"
              }`}
            >
              {collisionBooking ? "Slot Already Booked - Select Alternate Time Lap" : "Verify Booking & Proceed to Payment Gateway"} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: BOOKINGS HISTORY & INVOICE PREVIEWS */}
        <div className="space-y-4">
          <h3 className="font-display font-bold text-sm text-zinc-500 dark:text-zinc-400 uppercase tracking-widest leading-none">
            Recent Turf Bookings ({bookings.length})
          </h3>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 rounded-3xl space-y-4 max-h-[500px] overflow-y-auto no-scrollbar">
            {bookings.map(book => (
              <div 
                key={book.id} 
                className="p-4 bg-zinc-50 dark:bg-zinc-850 rounded-2xl border border-zinc-100 dark:border-zinc-805 space-y-3"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-mono bg-emerald-100 text-emerald-850 dark:bg-emerald-950 dark:text-emerald-400 px-2.5 py-0.5 rounded font-bold uppercase tracking-wider">
                    {book.sportName}
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      book.status === "Approved" || book.status === "Success"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400" 
                        : book.status === "Pending Approval" 
                        ? "bg-amber-50 text-amber-700 dark:bg-amber-955/40 dark:text-amber-400 animate-pulse" 
                        : "bg-rose-50 text-rose-700 dark:bg-rose-955/40 dark:text-rose-450"
                    }`}>
                      {book.status === "Success" ? "Approved" : book.status}
                    </span>
                    <span className="text-[10px] text-zinc-455 font-mono">
                      {book.id}
                    </span>
                  </div>
                </div>

                <div className="text-xs space-y-1">
                  <b className="font-semibold text-zinc-800 dark:text-zinc-100">{book.userName}</b>
                  <p className="text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-red-500" /> {book.courtNumber} ({book.purpose})
                  </p>
                  <p className="text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                    <Timer className="w-3 h-3 text-emerald-500" /> {book.hours} hrs @ {formatRupees(book.hourlyRate)}/hr
                  </p>
                </div>

                <div className="border-t border-zinc-200/50 dark:border-zinc-800 pt-2.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs">
                    <div className="font-bold text-zinc-900 dark:text-zinc-100">
                      Paid: {formatRupees(book.totalAmount)}
                    </div>
                    
                    <button
                      onClick={() => handleDownloadTxt(book)}
                      className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Download TXT Invoice
                    </button>
                  </div>

                  {role === "admin" && (
                    <div className="pt-2 border-t border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col gap-2 bg-emerald-500/5 dark:bg-emerald-950/20 p-2.5 rounded-xl">
                      <div className="flex justify-between items-center text-[9px] text-emerald-700 dark:text-emerald-400 font-mono font-bold">
                        <span>Admin Queue:</span>
                        <span>Approval Workflows</span>
                      </div>
                      
                      {book.status === "Pending Approval" ? (
                        <div className="flex gap-2 w-full pt-1">
                          <button
                            onClick={() => onApproveBooking(book.id)}
                            className="flex-1 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                          >
                            ✓ Approve
                          </button>
                          <button
                            onClick={() => onRejectBooking(book.id)}
                            className="flex-1 py-1.5 bg-rose-500 hover:bg-rose-600 text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                          >
                            ✗ Reject
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            if (onTriggerNotification) {
                              onTriggerNotification(
                                "Court Booking Confirmed Successfully",
                                `Success! Court Booking ID: ${book.id} for player ${book.userName} reserving ${book.courtNumber} on ${book.bookingDate} (${book.bookingTime}) has been booked successfully.`,
                                "payments",
                                ["Parents", "Admin", "Coaches"]
                              );
                              alert(`Receipt metadata alert published securely for candidate: ${book.userName}!`);
                            } else {
                              alert("Notification channel offline.");
                            }
                          }}
                          className="w-full text-center py-1.5 bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 text-white font-bold text-[10px] rounded-lg cursor-pointer"
                        >
                          📢 Resend WhatsApp Alert
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {bookings.length === 0 && (
              <p className="text-xs text-zinc-550 dark:text-zinc-400 text-center py-10 italic">
                No bookings recorded in this prototype instance yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* POPUP PAYMENT METHOD MODAL */}
      <AnimatePresence>
        {initiatedCheckout && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-5 relative"
            >
              <button 
                onClick={() => setInitiatedCheckout(false)}
                className="absolute top-4 right-4 p-1.5 bg-zinc-100 hover:bg-zinc-250 dark:bg-zinc-800 rounded-full text-zinc-650 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center space-y-1">
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-mono uppercase tracking-widest font-bold px-2 py-0.5 rounded">
                  Secure Checkout
                </span>
                <h3 className="text-base font-display font-bold text-zinc-800 dark:text-zinc-50">
                  Select payment gateway method
                </h3>
              </div>

              {/* Booking Summary Box */}
              <div className="bg-zinc-50 dark:bg-zinc-855 p-4 rounded-2xl border border-zinc-150 text-xs text-zinc-600 dark:text-zinc-400 space-y-1">
                <p><b>Payee Name:</b> {userName}</p>
                <p><b>Booking Detail:</b> {selectedSport} ({selectedCourt})</p>
                <p><b>Duration reserved:</b> {hours} hours</p>
                <p className="border-t border-zinc-200/50 dark:border-zinc-800 pt-2 font-bold text-zinc-900 dark:text-white flex justify-between text-sm">
                  <span>Calculated Amount:</span>
                  <span>{formatRupees(calculatedTotal)}</span>
                </p>
              </div>

              <form onSubmit={handlePaymentSuccessSubmit} className="space-y-4">
                <div className="space-y-2 text-xs">
                  <label className="block text-zinc-550 dark:text-zinc-400 font-semibold">Choose UPI or Digital Card *</label>
                  <select required className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl font-medium">
                    <option value="gpay">UPI: Google Pay (GPay)</option>
                    <option value="phonepe">UPI: PhonePe App</option>
                    <option value="card">Visa/Mastercard Debit Card</option>
                    <option value="netbank">Net Banking Core Wallet</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isPaying}
                  className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-display font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-50 dark:shadow-none"
                >
                  {isPaying ? (
                    <span className="flex items-center gap-1.5 animate-pulse">
                      Processing ₹{calculatedTotal} Transactions...
                    </span>
                  ) : (
                    <>Authorize Payment & Pay {formatRupees(calculatedTotal)} ✓</>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SUCCESS CONFIRMATION RECEIPT MODAL */}
      <AnimatePresence>
        {successReceipt && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl border-t-8 border-emerald-500 text-center space-y-6 relative"
            >
              <button 
                onClick={() => setSuccessReceipt(null)}
                className="absolute top-4 right-4 p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 rounded-full text-zinc-650 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-2">
                <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
                  ✓
                </div>
                <h3 className="font-display font-bold text-lg text-zinc-800 dark:text-white">Booking Confirmed!</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Your court slot is locked in. Automatically filled calculations match our records.
                </p>
              </div>

              {/* Thermal Invoice Ticket */}
              <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 p-4 rounded-2xl text-left text-xs font-mono select-all space-y-1 text-zinc-700 dark:text-zinc-300 relative overflow-hidden">
                <p className="text-center font-bold font-display text-emerald-700 dark:text-emerald-400 uppercase tracking-widest text-[11px] mb-2 border-b border-dashed border-zinc-300 pb-1.5">
                  VSA OFFICIAL RECEIPT
                </p>
                <p><b>Receipt #:</b> {successReceipt.receiptNum}</p>
                <p><b>Paid By:</b> {successReceipt.userName}</p>
                <p><b>Mobile:</b> {successReceipt.userContact}</p>
                <p><b>Sport:</b> {successReceipt.sportName}</p>
                <p><b>Pitch:</b> {successReceipt.courtNumber}</p>
                <p><b>Purpose:</b> {successReceipt.purpose}</p>
                <p><b>Hours:</b> {successReceipt.hours} hrs @ {formatRupees(successReceipt.hourlyRate)}</p>
                <p className="border-t border-dashed border-zinc-300 pt-2 font-bold text-zinc-900 dark:text-white text-sm">
                  <span>Grand Total Paid:</span>
                  <span className="float-right">{formatRupees(successReceipt.totalAmount)}</span>
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleDownloadTxt(successReceipt)}
                  className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <FileText className="w-4 h-4" /> Save Receipt TXT
                </button>
                <button
                  onClick={() => {
                    setSuccessReceipt(null);
                    alert("A WhatsApp message listing your booking receipt details has been logged securely in the system reminders panel.");
                  }}
                  className="flex-1 py-2.5 border border-zinc-250 dark:border-zinc-800 hover:bg-zinc-100 font-semibold text-xs rounded-xl text-zinc-750 dark:text-zinc-300 cursor-pointer"
                >
                  Dismiss Receipt
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ADMIN PRICE CONFIGURATION MODAL */}
      <AnimatePresence>
        {isAdminConfigOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative space-y-4"
            >
              <button 
                onClick={() => setIsAdminConfigOpen(false)}
                className="absolute top-4 right-4 p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 rounded-full text-zinc-650 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-display font-bold text-base text-zinc-800 dark:text-zinc-150 flex items-center gap-1.5 pb-2 border-b border-zinc-100">
                <Settings className="w-5 h-5 text-emerald-500" /> Admin: Court Price Config
              </h3>

              <form onSubmit={handleAdminSettingsSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-zinc-505 dark:text-zinc-400 font-semibold mb-1">Base Hourly Rate (₹ INR/hr) *</label>
                  <input
                    type="number"
                    value={configBaseRate}
                    onChange={e => setConfigBaseRate(Number(e.target.value))}
                    required
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-zinc-455 text-[10px] font-semibold mb-1">Peak Mult</label>
                    <input
                      type="number"
                      step="0.1"
                      value={configPeakMult}
                      onChange={e => setConfigPeakMult(Number(e.target.value))}
                      required
                      className="w-full p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-455 text-[10px] font-semibold mb-1">Weekend Mult</label>
                    <input
                      type="number"
                      step="0.1"
                      value={configWeekendMult}
                      onChange={e => setConfigWeekendMult(Number(e.target.value))}
                      required
                      className="w-full p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-455 text-[10px] font-semibold mb-1">Holiday Mult</label>
                    <input
                      type="number"
                      step="0.1"
                      value={configHolidayMult}
                      onChange={e => setConfigHolidayMult(Number(e.target.value))}
                      required
                      className="w-full p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl"
                    />
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button 
                    type="button" 
                    onClick={() => setIsAdminConfigOpen(false)}
                    className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-705 text-zinc-700 dark:text-zinc-350 rounded-xl font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold cursor-pointer"
                  >
                    Save Pricing Mult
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
