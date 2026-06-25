/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Sport, Student, ArchiveStudent, SportEvent, Announcement, ScheduleTemplate, CourtPriceSettings, GalleryItem, Achievement, ScheduleSession, StudentFee, CoachSalary, NotificationItem, CourtBooking } from "./types";

export const DEFAULT_SPORTS: Sport[] = [
  {
    id: "silambam",
    name: "Silambam",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=600&auto=format&fit=crop", // Martial arts style
    description: "Silambam is a weapon-based ancient martial art origin from Tamil Nadu, India. Ideal for improving focus, balance, and core strength in children.",
    benefits: [
      "Enhances eye-hand coordination in young learners",
      "Builds amazing body balance & flexibility",
      "Instills self-discipline and cultural pride",
      "Increases core physical strength and stamina"
    ],
    coachName: "Master R. Vendhan",
    coachBio: "Chief Instructor and 15-year veteran in traditional Tamil martial arts."
  },
  {
    id: "skating",
    name: "Skating",
    image: "https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?q=80&w=600&auto=format&fit=crop",
    description: "Speed & artistic inline skating classes. A thrilling way for kids to develop lower-body strength and find their balance flow.",
    benefits: [
      "Improves physical balance and fine-motor balance",
      "Great cardiovascular workout with soft joint impact",
      "Boosts confidence through learning tricks & speed control",
      "Teaches safety focus with proper pad configurations"
    ],
    coachName: "Coach Priya Subramanian",
    coachBio: "National-level speed skating medalist and certified children's athletic coach."
  },
  {
    id: "chess",
    name: "Chess",
    image: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=600&auto=format&fit=crop",
    description: "Deep mental workouts. Learn chess tactics, defense structures, and tournament strategies suitable for absolute beginners up to rated players.",
    benefits: [
      "Substantially improves tactical analytical thinking",
      "Enhances memory recall and problem-solving focus",
      "Teaches critical forward panning and patience",
      "Promotes emotional resilience in high-stakes decisions"
    ],
    coachName: "Grandmaster Vignesh Shiv",
    coachBio: "FIDE Master with 8 years of dedicated junior training experience."
  },
  {
    id: "karate",
    name: "Karate",
    image: "https://images.unsplash.com/photo-1555597673-b21d5c935865?q=80&w=600&auto=format&fit=crop",
    description: "Traditional Shotokan Karate focusing on self-defense, kata, and light contact sparring. Teaches focus, respect, and hard work.",
    benefits: [
      "Improves instant reflexes and spatial awareness",
      "Fosters high-level self-defense awareness",
      "Teaches a strict ethos of respect for self and others",
      "Promotes general explosive physical fitness"
    ],
    coachName: "Sensei Kumar Das",
    coachBio: "5th Dan Black Belt, multiple-time national kata championship titleholder."
  },
  {
    id: "yoga",
    name: "Yoga",
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=600&auto=format&fit=crop",
    description: "Playful asanas combined with child-friendly deep breathing and mindfulness sessions to enhance flexibility and calm active young minds.",
    benefits: [
      "Improves flexibility, posture, and deep muscle balance",
      "Reduces exam or peer stress through guided relaxation",
      "Increases attention span and mental calm",
      "Encourages mindfulness in overall lifestyle habits"
    ],
    coachName: "Acharaya Meera Rajan",
    coachBio: "Experienced yogic therapist specializing in developmental yoga for growing children."
  },
  {
    id: "badminton",
    name: "Badminton",
    image: "https://images.unsplash.com/photo-1511067007398-7e4b90a629e3?q=80&w=600&auto=format&fit=crop",
    description: "High-speed racquet rallies! Ideal for training swift footwork, agility, and quick reflexes on our premium indoor badminton courts.",
    benefits: [
      "Super-fast hand-eye coordination development",
      "Fosters split-second decision-making abilities",
      "Builds full-body aerobic fitness and calf strength",
      "Promotes friendship and teamwork in doubles setups"
    ],
    coachName: "Coach J. Rahul",
    coachBio: "Former State Badminton Captain with rich youth training credentials."
  },
  {
    id: "football",
    name: "Football",
    image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop",
    description: "Learn essential passing, dribbling, and tactical setups on our vibrant green sports turf. Fun matches with emphasis on team sportsmanship.",
    benefits: [
      "Teaches critical coordination and field spatial safety",
      "Improves physical stamina, agility, and sprint speed",
      "Cultivates true collaborative sportsmanship and bonding",
      "Enhances lower body strength and footwork accuracy"
    ],
    coachName: "Coach Sanjay Ram",
    coachBio: "Licensed AFC Coach focused on youth academy football structures."
  }
];

export const INITIAL_EVENTS: SportEvent[] = [
  {
    id: "evt-001",
    sportId: "silambam",
    sportName: "Silambam",
    title: "Regional Heritage Silambam Championship",
    description: "An annual gathering of traditional stick fighters showcasing advanced kata forms, spin battles, and self-defense demonstrations.",
    date: "2026-07-04",
    time: "09:00 AM",
    venue: "Main Academy Arena",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=600",
    coachName: "Master R. Vendhan",
    price: 150,
    maxAttendees: 50,
    registeredCount: 38
  },
  {
    id: "evt-002",
    sportId: "skating",
    sportName: "Skating",
    title: "Speed Roller Skating Cup 2026",
    description: "Race category events from 100m sprint up to 500m pursuit classes, divided by age group from Under-8 to Under-15 years.",
    date: "2026-07-11",
    time: "08:00 AM",
    venue: "Outer Skating Rink",
    image: "https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?q=80&w=600",
    coachName: "Coach Priya Subramanian",
    price: 200,
    maxAttendees: 40,
    registeredCount: 29
  },
  {
    id: "evt-003",
    sportId: "chess",
    sportName: "Chess",
    title: "Junior Minds Chess Gala",
    description: "FIDE rules rapid chess Swiss system tournament with elegant medals, certificates, and premium wooden chess bags for top rankers.",
    date: "2026-07-18",
    time: "10:00 AM",
    venue: "VSA Indoor Thinking Deck",
    image: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=600",
    coachName: "Grandmaster Vignesh Shiv",
    price: 100,
    maxAttendees: 60,
    registeredCount: 45
  },
  {
    id: "evt-004",
    sportId: "football",
    sportName: "Football",
    title: "VSA Monsoon Under-12 Soccer Cup",
    description: "A friendly 5-a-side localized championship tournament. Teams will be randomized to ensure balanced talent and high inclusion.",
    date: "2026-07-25",
    time: "03:30 PM",
    venue: "VSA Turf Grass Green",
    image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600",
    coachName: "Coach Sanjay Ram",
    price: 250,
    maxAttendees: 32,
    registeredCount: 16
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "ann-001",
    title: "Academy Uniform Pack Update",
    content: "New lightweight summer shirts and protective sparring sets are now available at the admin desk. Please collect yours before Thursday classes.",
    date: "2026-06-20",
    important: true
  },
  {
    id: "ann-002",
    title: "Parent-Coach Interactive Session",
    content: "We are holding a brief progress check panel on July 5th to review first-half physical certificates and celebrate milestones. Refreshments included!",
    date: "2026-06-18",
    important: false
  },
  {
    id: "ann-003",
    title: "VSA Turf Renovation Complete",
    content: "Our synthetic turf is newly reinforced and ready. Outdoor sports parents can look forward to perfect agility testing layouts next session.",
    date: "2026-06-15",
    important: false
  }
];

export const DEFAULT_COURT_PRICING: CourtPriceSettings = {
  hourlyRate: 100,
  peakHourMultiplier: 1.5,
  weekendMultiplier: 1.2,
  holidayMultiplier: 1.3
};

export const INITIAL_COURT_BOOKINGS: CourtBooking[] = [
  {
    id: "BK-108241",
    sportName: "Football",
    courtNumber: "Turf Pitch #1",
    purpose: "Corporate Friendly",
    hours: 2,
    hourlyRate: 150,
    totalAmount: 300,
    bookingDate: "2026-06-21",
    bookingTime: "05:30 PM - 07:00 PM",
    userName: "Suresh Raina",
    userContact: "8608649937",
    status: "Success",
    receiptNum: "VSA-10291"
  },
  {
    id: "BK-229410",
    sportName: "Badminton",
    courtNumber: "Indoor Court A",
    purpose: "Singles Practice",
    hours: 1,
    hourlyRate: 100,
    totalAmount: 100,
    bookingDate: "2026-06-22",
    bookingTime: "07:30 AM - 09:00 AM",
    userName: "Dinesh Karthik",
    userContact: "9566672112",
    status: "Success",
    receiptNum: "VSA-11029"
  }
];

// Generates 200+ kids records procedurally for student archives and past accomplishments
export function generateArchivedStudents(): ArchiveStudent[] {
  const firstNames = [
    "Aadil", "Aarav", "Abhimanyu", "Aditi", "Rohan", "Siddharth", "Gautam", "Kabir", "Meera", 
    "Kavya", "Sanjay", "Ananya", "Pranav", "Sneha", "Diya", "Reyansh", "Vihaan", "Aria", "Chloe", 
    "Zara", "Dev", "Isha", "Rahul", "Dinesh", "Harish", "Shruti", "Sanjana", "Tanvi", "Nikhil", "Vikram",
    "Tarun", "Divya", "Arjun", "Madhav", "Yash", "Ganesh", "Srikant", "Karthik", "Rithvik", "Ojas", "Jack",
    "Anirudh", "Keerthi", "Nisha", "Swathi", "Rhea", "Manish", "Karan", "Prem", "Rajesh", "Deepak"
  ];
  const lastNames = [
    "Kumar", "Rajan", "Sharma", "Nair", "Venkatesh", "Ram", "Patel", "Singh", "Das", "Murthy", 
    "Chandran", "Menon", "Prasad", "Swamy", "Ganesh", "Subramanian", "Rao", "Joshi", "Iyer", "Pillai",
    "Pillay", "Reddy", "Naidu", "Verma", "Chawla", "Gupta", "Bose", "Sen", "Roy", "Banerjee", "Mallick"
  ];
  
  const sports = ["Silambam", "Skating", "Chess", "Karate", "Yoga", "Badminton", "Football"];
  const achievementsPool = [
    "District Gold Medalist",
    "State Tournament Runner-up",
    "Most Valuable Player Award",
    "Academy Star Performer Badge",
    "Outstanding Agility Certificate",
    "Chess Champion Under-10",
    "State Level Silambam Champion",
    "Orange Belt Promoted",
    "VSA Turf Top Goalkeeper",
    "Perfect Attendance Champion",
    "Best Sportsman Spirit Trophy",
    "Gold Medalist in Inline Skating",
    "Summer Camp Best Performer"
  ];
  
  const list: ArchiveStudent[] = [];
  // Fulfill the requirement of Supporting more than 200+ students (let's generate 215)
  for (let i = 1; i <= 215; i++) {
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[(i * 11) % lastNames.length];
    const name = `${fn} ${ln}`;
    const badgeCount = (i % 5) + 1;
    const enrolledSports = [
      sports[i % sports.length],
      sports[(i + 3) % sports.length]
    ].filter((v, idx, arr) => arr.indexOf(v) === idx); // Deduplicate

    const achievements: string[] = [];
    achievements.push(achievementsPool[i % achievementsPool.length]);
    if (i % 3 === 0) {
      achievements.push(achievementsPool[(i + 5) % achievementsPool.length]);
    }

    const yearJoined = 2021 + (i % 3);
    const monthJoined = String((i % 12) + 1).padStart(2, "0");
    const dayJoined = String((i % 28) + 1).padStart(2, "0");
    
    const yearLeft = yearJoined + 1 + (i % 2);
    const monthLeft = String(((i + 2) % 12) + 1).padStart(2, "0");
    const dayLeft = String(((i + 11) % 28) + 1).padStart(2, "0");

    const birthMonth = String((i % 12) + 1).padStart(2, "0");
    const birthDay = String((i % 28) + 1).padStart(2, "0");
    const birthYear = 2011 + (i % 6);
    const dateOfBirth = `${birthYear}-${birthMonth}-${birthDay}`;

    list.push({
      id: `ARC-${2000 + i}`,
      name,
      photoUrl: `https://picsum.photos/seed/arc_kid_${i}/150/150`,
      badgeCount,
      sports: enrolledSports,
      achievements,
      joiningDate: `${yearJoined}-${monthJoined}-${dayJoined}`,
      leavingDate: `${yearLeft}-${monthLeft}-${dayLeft}`,
      reason: i % 7 === 0 ? "Underwent surgery or focus shifts" : i % 5 === 0 ? "Exceeded academy max age" : i % 4 === 0 ? "Relocated to another city" : "Graduated full sports batch",
      dateOfBirth
    });
  }
  return list;
}

export const INITIAL_ACTIVE_STUDENTS: Student[] = [
  { id: "STU-001", name: "Jack Wilson", parentsName: "Robert Wilson", contact: "9876543210", sport: "Skating", batch: "Evening 5:00 PM", joiningDate: "2025-01-10", attendancePercent: 92, status: "Active", dateOfBirth: "2016-01-15" },
  { id: "STU-002", name: "Ananya Pillai", parentsName: "Chidambaranathan Pillai", contact: "9444551122", sport: "Silambam", batch: "Morning 6:00 AM", joiningDate: "2024-03-15", attendancePercent: 88, status: "Active", dateOfBirth: "2015-06-23" },
  { id: "STU-003", name: "Rahul Srikant", parentsName: "Srikant Joshi", contact: "9840212345", sport: "Chess", batch: "Evening 4:30 PM", joiningDate: "2025-02-18", attendancePercent: 95, status: "Active", dateOfBirth: "2014-06-24" },
  { id: "STU-004", name: "Aarav Kumar", parentsName: "Rakesh Kumar", contact: "9940177266", sport: "Karate", batch: "Morning 7:00 AM", joiningDate: "2025-01-05", attendancePercent: 85, status: "Active", dateOfBirth: "2015-03-12" },
  { id: "STU-005", name: "Diya Nair", parentsName: "Gopal Nair", contact: "9176345678", sport: "Yoga", batch: "Morning 6:00 AM", joiningDate: "2025-04-01", attendancePercent: 90, status: "Active", dateOfBirth: "2016-08-19" },
  { id: "STU-006", name: "Siddharth Sen", parentsName: "Debashish Sen", contact: "9312015566", sport: "Football", batch: "Evening 4:30 PM", joiningDate: "2024-09-12", attendancePercent: 78, status: "Active", dateOfBirth: "2014-09-22" },
  { id: "STU-007", name: "Kavya Murthy", parentsName: "Narasimha Murthy", contact: "9884102233", sport: "Badminton", batch: "Morning 7:00 AM", joiningDate: "2025-02-01", attendancePercent: 94, status: "Active", dateOfBirth: "2015-06-24" },
  { id: "STU-008", name: "Pranav Chandran", parentsName: "Chandran Swamy", contact: "9442001155", sport: "Silambam", batch: "Evening 6:00 PM", joiningDate: "2024-11-20", attendancePercent: 86, status: "Active", dateOfBirth: "2015-12-05" },
  { id: "STU-009", name: "Meera Das", parentsName: "Hari Das", contact: "9952110033", sport: "Yoga", batch: "Evening 4:30 PM", joiningDate: "2025-03-01", attendancePercent: 82, status: "Active", dateOfBirth: "2016-10-30" },
  { id: "STU-010", name: "Reyansh Gupta", parentsName: "Sameer Gupta", contact: "9812345600", sport: "Football", batch: "Evening 5:30 PM", joiningDate: "2024-12-05", attendancePercent: 85, status: "Active", dateOfBirth: "2014-04-18" },
  { id: "STU-011", name: "Aria Patel", parentsName: "Vikram Patel", contact: "9003445588", sport: "Skating", batch: "Evening 4:30 PM", joiningDate: "2025-01-20", attendancePercent: 91, status: "Active", dateOfBirth: "2015-07-09" },
  { id: "STU-012", name: "Sneha Swamy", parentsName: "Kalyan Swamy", contact: "9845012356", sport: "Chess", batch: "Morning 7:00 AM", joiningDate: "2025-02-15", attendancePercent: 96, status: "Active", dateOfBirth: "2015-05-14" }
];

export const DEFAULT_SCHEDULE_SESSIONS: ScheduleSession[] = [
  // Silambam
  { id: "sh-001", sportName: "Silambam", day: "Monday", timeSlot: "06:00 AM - 07:30 AM", coachName: "Master R. Vendhan", batchName: "Morning Batch A" },
  { id: "sh-002", sportName: "Silambam", day: "Wednesday", timeSlot: "06:00 AM - 07:30 AM", coachName: "Master R. Vendhan", batchName: "Morning Batch A" },
  { id: "sh-003", sportName: "Silambam", day: "Friday", timeSlot: "06:00 AM - 07:30 AM", coachName: "Master R. Vendhan", batchName: "Morning Batch A" },
  { id: "sh-004", sportName: "Silambam", day: "Tuesday", timeSlot: "06:00 PM - 07:30 PM", coachName: "Master R. Vendhan", batchName: "Evening Progress" },
  // Skating
  { id: "sh-005", sportName: "Skating", day: "Monday", timeSlot: "05:00 PM - 06:15 PM", coachName: "Coach Priya Subramanian", batchName: "Artistic Beginners" },
  { id: "sh-006", sportName: "Skating", day: "Wednesday", timeSlot: "05:00 PM - 06:15 PM", coachName: "Coach Priya Subramanian", batchName: "Artistic Beginners" },
  { id: "sh-007", sportName: "Skating", day: "Saturday", timeSlot: "09:00 AM - 10:30 AM", coachName: "Coach Priya Subramanian", batchName: "Artistic beginners" },
  // Chess
  { id: "sh-008", sportName: "Chess", day: "Tuesday", timeSlot: "04:30 PM - 05:45 PM", coachName: "Grandmaster Vignesh Shiv", batchName: "Tactical Jr" },
  { id: "sh-009", sportName: "Chess", day: "Thursday", timeSlot: "04:30 PM - 05:45 PM", coachName: "Grandmaster Vignesh Shiv", batchName: "Tactical Jr" },
  // Karate
  { id: "sh-010", sportName: "Karate", day: "Tuesday", timeSlot: "07:00 AM - 08:15 AM", coachName: "Sensei Kumar Das", batchName: "White to Orange belts" },
  { id: "sh-011", sportName: "Karate", day: "Thursday", timeSlot: "07:00 AM - 08:15 AM", coachName: "Sensei Kumar Das", batchName: "White to Orange belts" },
  // Football
  { id: "sh-012", sportName: "Football", day: "Monday", timeSlot: "04:30 PM - 06:00 PM", coachName: "Coach Sanjay Ram", batchName: "Turf Kickers Jr" },
  { id: "sh-013", sportName: "Football", day: "Thursday", timeSlot: "04:30 PM - 06:00 PM", coachName: "Coach Sanjay Ram", batchName: "Turf Kickers Jr" },
  { id: "sh-014", sportName: "Football", day: "Saturday", timeSlot: "04:00 PM - 05:30 PM", coachName: "Coach Sanjay Ram", batchName: "Weekend Sparring" },
  // Badminton
  { id: "sh-015", sportName: "Badminton", day: "Wednesday", timeSlot: "07:00 AM - 08:15 AM", coachName: "Coach J. Rahul", batchName: "Net Smashers A" },
  { id: "sh-016", sportName: "Badminton", day: "Friday", timeSlot: "07:00 AM - 08:15 AM", coachName: "Coach J. Rahul", batchName: "Net Smashers A" },
  // Yoga
  { id: "sh-017", sportName: "Yoga", day: "Thursday", timeSlot: "06:00 AM - 07:15 AM", coachName: "Acharaya Meera Rajan", batchName: "Calm kids flow" },
  { id: "sh-018", sportName: "Yoga", day: "Saturday", timeSlot: "07:30 AM - 08:45 AM", coachName: "Acharaya Meera Rajan", batchName: "Calm kids flow" }
];

export const SCHEDULE_TEMPLATES: ScheduleTemplate[] = [
  {
    id: "temp-summer",
    name: "Summer Camp Special",
    description: "Intense daily 2-hour slots with primary focus on outdoor turf play and morning martial arts classes.",
    sessions: [
      { sportName: "Football", day: "Monday", timeSlot: "08:00 AM - 10:00 AM", coachName: "Coach Sanjay Ram", batchName: "Summer Kickers" },
      { sportName: "Skating", day: "Monday", timeSlot: "10:30 AM - 12:30 PM", coachName: "Coach Priya Subramanian", batchName: "Summer Speed" },
      { sportName: "Chess", day: "Monday", timeSlot: "02:00 PM - 04:00 PM", coachName: "Grandmaster Vignesh Shiv", batchName: "Summer Grandmasters" }
    ]
  },
  {
    id: "temp-regular",
    name: "Standard School Timetable",
    description: "Evening focused classes starting after 4:30 PM on weekdays, and intensive weekend formats.",
    sessions: [
      { sportName: "Silambam", day: "Tuesday", timeSlot: "05:00 PM - 06:15 PM", coachName: "Master R. Vendhan", batchName: "Regular Stick" },
      { sportName: "Karate", day: "Thursday", timeSlot: "05:00 PM - 06:15 PM", coachName: "Sensei Kumar Das", batchName: "Regular Strike" }
    ]
  }
];

export const INITIAL_FEES: StudentFee[] = [
  {
    id: "fee-001",
    studentId: "STU-001",
    studentName: "Jack Wilson",
    sportName: "Skating",
    totalDue: 3000,
    paidAmount: 2000,
    pendingAmount: 1000,
    dueDate: "2026-07-05",
    status: "Partial",
    remarks: "Remaining 1000 will be paid by July 5th.",
    paymentHistory: [
      { date: "2026-06-01", amount: 2000, method: "UPI / PhonePe", receiptId: "REC-7701" }
    ]
  },
  {
    id: "fee-002",
    studentId: "STU-002",
    studentName: "Ananya Pillai",
    sportName: "Silambam",
    totalDue: 2500,
    paidAmount: 2500,
    pendingAmount: 0,
    dueDate: "2026-06-15",
    status: "Paid",
    remarks: "Full term fee paid.",
    paymentHistory: [
      { date: "2026-06-10", amount: 2500, method: "GPay", receiptId: "REC-7702" }
    ]
  },
  {
    id: "fee-003",
    studentId: "STU-003",
    studentName: "Rahul Srikant",
    sportName: "Chess",
    totalDue: 3500,
    paidAmount: 1500,
    pendingAmount: 2000,
    dueDate: "2026-07-01",
    status: "Partial",
    remarks: "Requested discount window adjustment.",
    paymentHistory: [
      { date: "2026-06-02", amount: 1500, method: "Net Banking", receiptId: "REC-7703" }
    ]
  },
  {
    id: "fee-004",
    studentId: "STU-004",
    studentName: "Aarav Kumar",
    sportName: "Karate",
    totalDue: 2800,
    paidAmount: 0,
    pendingAmount: 2800,
    dueDate: "2026-06-25",
    status: "Not Paid",
    remarks: "Reminded parent over phone call.",
    paymentHistory: []
  },
  {
    id: "fee-005",
    studentId: "STU-005",
    studentName: "Diya Nair",
    sportName: "Yoga",
    totalDue: 2200,
    paidAmount: 2200,
    pendingAmount: 0,
    dueDate: "2026-06-10",
    status: "Paid",
    remarks: "Cleared standard UPI desk receipt.",
    paymentHistory: [
      { date: "2026-06-05", amount: 2200, method: "Cash", receiptId: "REC-7704" }
    ]
  }
];

export const INITIAL_SALARIES: CoachSalary[] = [
  {
    id: "sal-001",
    coachId: "coach-v",
    coachName: "Master R. Vendhan",
    monthlySalary: 25000,
    paidAmount: 25000,
    paymentStatus: "Paid",
    payrollHistory: [
      { month: "May 2026", paidDate: "2026-05-31", amount: 25000, reference: "TXN-9092" },
      { month: "April 2026", paidDate: "2026-04-30", amount: 25000, reference: "TXN-8812" }
    ]
  },
  {
    id: "sal-002",
    coachId: "coach-p",
    coachName: "Coach Priya Subramanian",
    monthlySalary: 18000,
    paidAmount: 0,
    paymentStatus: "Pending",
    payrollHistory: [
      { month: "May 2026", paidDate: "2026-05-31", amount: 18000, reference: "TXN-9093" }
    ]
  },
  {
    id: "sal-003",
    coachId: "coach-vs",
    coachName: "Grandmaster Vignesh Shiv",
    monthlySalary: 20000,
    paidAmount: 20000,
    paymentStatus: "Paid",
    payrollHistory: [
      { month: "May 2026", paidDate: "2026-05-31", amount: 20000, reference: "TXN-9094" }
    ]
  },
  {
    id: "sal-004",
    coachId: "coach-kd",
    coachName: "Sensei Kumar Das",
    monthlySalary: 16000,
    paidAmount: 16000,
    paymentStatus: "Paid",
    payrollHistory: [
      { month: "May 2026", paidDate: "2026-05-31", amount: 16000, reference: "TXN-9095" }
    ]
  }
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: "gal-001",
    url: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400",
    caption: "Silambam Stick Spinning Masterclass",
    sportName: "Silambam",
    uploadedBy: "Admin",
    uploadedDate: "2026-06-18"
  },
  {
    id: "gal-002",
    url: "https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?q=80&w=400",
    caption: "Skating Speed Sprint Final Lineup",
    sportName: "Skating",
    uploadedBy: "Coach Priya",
    uploadedDate: "2026-06-19"
  },
  {
    id: "gal-003",
    url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=400",
    caption: "Deep Concentration during rapid thinking chess sessions",
    sportName: "Chess",
    uploadedBy: "Grandmaster Vignesh",
    uploadedDate: "2026-06-20"
  },
  {
    id: "gal-004",
    url: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=400",
    caption: "VSA Football Champions Celebrating Goal!",
    sportName: "Football",
    uploadedBy: "Coach Sanjay",
    uploadedDate: "2026-06-21"
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "not-001",
    title: "Jack's skating class starts in 1 hour.",
    message: "Weekly Speed and Tricks Class begins at 5:00 PM. Please equip knee guards and water flask.",
    category: "reminders",
    timestamp: "2026-06-21T16:00:00-07:00",
    sentTo: ["Parents", "Coaches"],
    isWhatsAppSent: true
  },
  {
    id: "not-002",
    title: "Silambam Heritage Championship open!",
    message: "Registration for the annual heritage showcase is now active. Book your participant card today.",
    category: "events",
    timestamp: "2026-06-21T10:30:00-07:00",
    sentTo: ["all"],
    isWhatsAppSent: true
  },
  {
    id: "not-003",
    title: "Aarav Kumar marked Present in Karate Batch A",
    message: "Reflex training completed under Sensei Kumar Das. Log of performance is posted.",
    category: "attendance",
    timestamp: "2026-06-21T08:45:00-07:00",
    sentTo: ["Parents", "Admin"],
    isWhatsAppSent: true
  }
];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: "ach-001",
    studentName: "Arun Kumar",
    title: "Gold Medal in State Inter-Academy Skating Pursuit",
    description: "Arun secured the first position in the Under-14 500m pursuit race, setting a new tournament record of 48.5 seconds.",
    medalsCertificates: "Gold Medal",
    sportName: "Skating",
    year: 2026,
    imageUrl: "https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?q=80&w=600",
    date: "2026-05-15"
  },
  {
    id: "ach-002",
    studentName: "Ananya Pillai",
    title: "First Rank in Regional Silambam Stick Kata Showcase",
    description: "Ananya wowed judges with her double stick spinning coordination and fluid defense formations, earning a perfect score.",
    medalsCertificates: "First Rank",
    sportName: "Silambam",
    year: 2026,
    imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=600",
    date: "2026-04-12"
  },
  {
    id: "ach-003",
    studentName: "Rahul Srikant",
    title: "Chess Champion Under-12 - District Chess Association Cup",
    description: "Rahul remained undefeated with a score of 6.5/7 in the Swiss System tournament, qualifying for national representations.",
    medalsCertificates: "Trophy",
    sportName: "Chess",
    year: 2025,
    imageUrl: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=600",
    date: "2025-11-20"
  },
  {
    id: "ach-004",
    studentName: "VSA Under-12 Soccer Team",
    title: "VSA Monsoon Cup Winners - Outstanding Team Performance",
    description: "Our junior soccer team showcased incredible teamwork and offensive pacing, winning the cup final with a clean sheet of 3-0.",
    medalsCertificates: "Trophy",
    sportName: "Football",
    year: 2025,
    imageUrl: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600",
    date: "2025-10-05"
  }
];
