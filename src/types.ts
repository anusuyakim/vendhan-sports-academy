/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = "student_parent" | "coach" | "admin";

export interface Student {
  id: string;
  name: string;
  parentsName: string;
  contact: string;
  sport: string;
  batch: string; // e.g. "Morning 6:00 AM", "Evening 5:00 PM"
  joiningDate: string;
  attendancePercent?: number;
  status: "Active" | "Archived";
  dateOfBirth?: string; // e.g. "2016-06-24" or MM-DD or YYYY-MM-DD
}

export interface ArchiveStudent {
  id: string;
  name: string;
  photoUrl: string;
  badgeCount: number;
  sports: string[];
  achievements: string[];
  joiningDate: string;
  leavingDate: string;
  reason?: string;
  dateOfBirth?: string; // e.g. "2015-06-24"
}

export interface Sport {
  id: string;
  name: string;
  image: string;
  description: string;
  benefits: string[];
  coachName: string;
  coachBio: string;
}

export interface SportEvent {
  id: string;
  sportId: string;
  sportName: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  image: string;
  coachName: string;
  price?: number;
  maxAttendees?: number;
  registeredCount: number;
}

export interface ScheduleSession {
  id: string;
  sportName: string;
  day: string; // "Monday", "Tuesday", etc.
  timeSlot: string; // e.g. "04:30 PM - 05:30 PM"
  coachName: string;
  batchName: string; // e.g. "Beginners A"
}

export interface CourtBooking {
  id: string;
  sportName: string;
  courtNumber: string;
  purpose: string; // "Practice", "Friendly Match", "Tournament"
  hours: number;
  hourlyRate: number;
  totalAmount: number;
  bookingDate: string;
  bookingTime: string;
  userName: string;
  userContact: string;
  status: "Success" | "Initiated" | "Pending Approval" | "Approved" | "Rejected";
  receiptNum: string;
}

export interface CourtPriceSettings {
  hourlyRate: number;
  peakHourMultiplier: number; // e.g. 1.2
  weekendMultiplier: number; // e.g. 1.25
  holidayMultiplier: number; // e.g. 1.3
}

export interface AttendanceRecord {
  date: string;
  sportName: string;
  batch: string;
  records: {
    studentId: string;
    studentName: string;
    present: boolean;
    status?: "P" | "A" | "L";
  }[];
}

export interface StudentFee {
  id: string;
  studentId: string;
  studentName: string;
  sportName: string;
  totalDue: number; // Total fee
  paidAmount: number;
  pendingAmount: number;
  dueDate: string;
  status: "Paid" | "Not Paid" | "Partial";
  remarks?: string;
  paymentHistory: {
    date: string;
    amount: number;
    method: string;
    receiptId: string;
  }[];
}

export interface CoachSalary {
  id: string;
  coachId: string;
  coachName: string;
  monthlySalary: number;
  paidAmount: number;
  paymentStatus: "Paid" | "Pending" | "Partial";
  payrollHistory: {
    month: string;
    paidDate: string;
    amount: number;
    reference: string;
  }[];
}

export interface GalleryItem {
  id: string;
  url: string;
  caption: string;
  description?: string;
  sportName: string; // matches the album category
  uploadedBy: string;
  uploadedDate: string;
  mediaType?: "image" | "video";
}

export interface Achievement {
  id: string;
  studentName?: string;
  title: string;
  description: string;
  medalsCertificates: string; // e.g. "Gold Medal", "Silver Medal", "Bronze Medal", "Certificate", "Trophy", "First Rank"
  sportName: string;
  year: number;
  imageUrl?: string;
  date?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: "all" | "reminders" | "events" | "attendance" | "payments" | "birthdays";
  timestamp: string;
  sentTo: string[]; // e.g. ["Parents", "Coaches", "Admin"]
  isWhatsAppSent: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  important: boolean;
}

export interface ScheduleTemplate {
  id: string;
  name: string;
  description: string;
  sessions: Omit<ScheduleSession, "id">[];
}

export interface WhatsAppLog {
  id: string;
  studentId?: string;
  studentName: string;
  parentsName: string;
  contact: string;
  message: string;
  category: "reminder" | "attendance" | "fee" | "broadcast";
  status: "Pending" | "Delivered" | "Read" | "Failed";
  timestamp: string;
  retryCount: number;
  errorMessage?: string;
}
