import express from "express";
import path from "path";
import { MongoClient, Db } from "mongodb";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import dns from "dns";

// Fix querySrv ECONNREFUSED error on specific environment runtimes
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}
try {
  dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
  console.log("Configured reliable DNS servers (8.8.8.8, 1.1.1.1) for MongoDB Atlas SRV resolution.");
} catch (e) {
  console.warn("Could not set custom DNS servers, using system default.", e);
}

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" })); // Support large imports up to 50MB
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const fallbackUri = "mongodb+srv://vendhan:vendhan@cluster0.irfa0ip.mongodb.net/?appName=Cluster0";
let activeMongoUri = process.env.MONGODB_URI || fallbackUri;

let dbClient: MongoClient | null = null;
let db: Db | null = null;
let connectionStatus = "Disconnected";
let connectionError = "";

// Default / Initial Seeding Datasets for Database Connection
const defaultActiveStudents = [
  { id: "STU-001", name: "Jack Wilson", parentsName: "Robert Wilson", contact: "9876543210", sport: "Skating", batch: "Evening 5:00 PM", joiningDate: "2025-01-10", attendancePercent: 92, status: "Active" },
  { id: "STU-002", name: "Ananya Pillai", parentsName: "Chidambaranathan Pillai", contact: "9444551122", sport: "Silambam", batch: "Morning 6:00 AM", joiningDate: "2024-03-15", attendancePercent: 88, status: "Active" },
  { id: "STU-003", name: "Rahul Srikant", parentsName: "Srikant Joshi", contact: "9840212345", sport: "Chess", batch: "Evening 4:30 PM", joiningDate: "2025-02-18", attendancePercent: 95, status: "Active" },
  { id: "STU-004", name: "Aarav Kumar", parentsName: "Rakesh Kumar", contact: "9940177266", sport: "Karate", batch: "Morning 7:00 AM", joiningDate: "2025-01-05", attendancePercent: 85, status: "Active" },
  { id: "STU-005", name: "Diya Nair", parentsName: "Gopal Nair", contact: "9176345678", sport: "Yoga", batch: "Morning 6:00 AM", joiningDate: "2025-04-01", attendancePercent: 90, status: "Active" },
  { id: "STU-006", name: "Siddharth Sen", parentsName: "Debashish Sen", contact: "9312015566", sport: "Football", batch: "Evening 4:30 PM", joiningDate: "2024-09-12", attendancePercent: 78, status: "Active" },
  { id: "STU-007", name: "Kavya Murthy", parentsName: "Narasimha Murthy", contact: "9884102233", sport: "Badminton", batch: "Morning 7:00 AM", joiningDate: "2025-02-01", attendancePercent: 94, status: "Active" },
  { id: "STU-008", name: "Pranav Chandran", parentsName: "Chandran Swamy", contact: "9442001155", sport: "Silambam", batch: "Evening 6:00 PM", joiningDate: "2024-11-20", attendancePercent: 86, status: "Active" },
  { id: "STU-009", name: "Meera Das", parentsName: "Hari Das", contact: "9952110033", sport: "Yoga", batch: "Evening 4:30 PM", joiningDate: "2025-03-01", attendancePercent: 82, status: "Active" },
  { id: "STU-010", name: "Reyansh Gupta", parentsName: "Sameer Gupta", contact: "9812345600", sport: "Football", batch: "Evening 5:30 PM", joiningDate: "2024-12-05", attendancePercent: 85, status: "Active" },
  { id: "STU-011", name: "Aria Patel", parentsName: "Vikram Patel", contact: "9003445588", sport: "Skating", batch: "Evening 4:30 PM", joiningDate: "2025-01-20", attendancePercent: 91, status: "Active" },
  { id: "STU-012", name: "Sneha Swamy", parentsName: "Kalyan Swamy", contact: "9845012356", sport: "Chess", batch: "Morning 7:00 AM", joiningDate: "2025-02-15", attendancePercent: 96, status: "Active" }
];

const defaultEvents = [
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

const defaultSessions = [
  { id: "sh-001", sportName: "Silambam", day: "Monday", timeSlot: "06:00 AM - 07:30 AM", coachName: "Master R. Vendhan", batchName: "Morning Batch A" },
  { id: "sh-002", sportName: "Silambam", day: "Wednesday", timeSlot: "06:00 AM - 07:30 AM", coachName: "Master R. Vendhan", batchName: "Morning Batch A" },
  { id: "sh-003", sportName: "Silambam", day: "Friday", timeSlot: "06:00 AM - 07:30 AM", coachName: "Master R. Vendhan", batchName: "Morning Batch A" },
  { id: "sh-004", sportName: "Silambam", day: "Tuesday", timeSlot: "06:00 PM - 07:30 PM", coachName: "Master R. Vendhan", batchName: "Evening Progress" },
  { id: "sh-005", sportName: "Skating", day: "Monday", timeSlot: "05:00 PM - 06:15 PM", coachName: "Coach Priya Subramanian", batchName: "Artistic Beginners" },
  { id: "sh-006", sportName: "Skating", day: "Wednesday", timeSlot: "05:00 PM - 06:15 PM", coachName: "Coach Priya Subramanian", batchName: "Artistic Beginners" },
  { id: "sh-007", sportName: "Skating", day: "Saturday", timeSlot: "09:00 AM - 10:30 AM", coachName: "Coach Priya Subramanian", batchName: "Artistic beginners" },
  { id: "sh-008", sportName: "Chess", day: "Tuesday", timeSlot: "04:30 PM - 05:45 PM", coachName: "Grandmaster Vignesh Shiv", batchName: "Tactical Jr" },
  { id: "sh-009", sportName: "Chess", day: "Thursday", timeSlot: "04:30 PM - 05:45 PM", coachName: "Grandmaster Vignesh Shiv", batchName: "Tactical Jr" },
  { id: "sh-010", sportName: "Karate", day: "Tuesday", timeSlot: "07:00 AM - 08:15 AM", coachName: "Sensei Kumar Das", batchName: "White to Orange belts" },
  { id: "sh-011", sportName: "Karate", day: "Thursday", timeSlot: "07:00 AM - 08:15 AM", coachName: "Sensei Kumar Das", batchName: "White to Orange belts" },
  { id: "sh-012", sportName: "Football", day: "Monday", timeSlot: "04:30 PM - 06:00 PM", coachName: "Coach Sanjay Ram", batchName: "Turf Kickers Jr" },
  { id: "sh-013", sportName: "Football", day: "Thursday", timeSlot: "04:30 PM - 06:00 PM", coachName: "Coach Sanjay Ram", batchName: "Turf Kickers Jr" },
  { id: "sh-014", sportName: "Football", day: "Saturday", timeSlot: "04:00 PM - 05:30 PM", coachName: "Coach Sanjay Ram", batchName: "Weekend Sparring" },
  { id: "sh-015", sportName: "Badminton", day: "Wednesday", timeSlot: "07:00 AM - 08:15 AM", coachName: "Coach J. Rahul", batchName: "Net Smashers A" },
  { id: "sh-016", sportName: "Badminton", day: "Friday", timeSlot: "07:00 AM - 08:15 AM", coachName: "Coach J. Rahul", batchName: "Net Smashers A" },
  { id: "sh-017", sportName: "Yoga", day: "Thursday", timeSlot: "06:00 AM - 07:15 AM", coachName: "Acharaya Meera Rajan", batchName: "Calm kids flow" },
  { id: "sh-018", sportName: "Yoga", day: "Saturday", timeSlot: "07:30 AM - 08:45 AM", coachName: "Acharaya Meera Rajan", batchName: "Calm kids flow" }
];

const defaultAnnouncements = [
  { id: "ann-001", title: "Academy Uniform Pack Update", content: "New lightweight summer shirts and protective sparring sets are now available at the admin desk. Please collect yours before Thursday classes.", date: "2026-06-20", important: true },
  { id: "ann-002", title: "Parent-Coach Interactive Session", content: "We are holding a brief progress check panel on July 5th to review first-half physical certificates and celebrate milestones. Refreshments included!", date: "2026-06-18", important: false },
  { id: "ann-003", title: "VSA Turf Renovation Complete", content: "Our synthetic turf is newly reinforced and ready. Outdoor sports parents can look forward to perfect agility testing layouts next session.", date: "2026-06-15", important: false }
];

const defaultCourtPricing = {
  hourlyRate: 100,
  peakHourMultiplier: 1.5,
  weekendMultiplier: 1.2,
  holidayMultiplier: 1.3
};

const defaultFees = [
  { id: "fee-001", studentId: "STU-001", studentName: "Jack Wilson", sportName: "Skating", totalDue: 3000, paidAmount: 2000, pendingAmount: 1000, dueDate: "2026-07-05", status: "Partial", remarks: "Remaining 1000 will be paid by July 5th.", paymentHistory: [{ date: "2026-06-01", amount: 2000, method: "UPI / PhonePe", receiptId: "REC-7701" }] },
  { id: "fee-002", studentId: "STU-002", studentName: "Ananya Pillai", sportName: "Silambam", totalDue: 2500, paidAmount: 2500, pendingAmount: 0, dueDate: "2026-06-15", status: "Paid", remarks: "Full term fee paid.", paymentHistory: [{ date: "2026-06-10", amount: 2500, method: "GPay", receiptId: "REC-7702" }] },
  { id: "fee-003", studentId: "STU-003", studentName: "Rahul Srikant", sportName: "Chess", totalDue: 3500, paidAmount: 1500, pendingAmount: 2000, dueDate: "2026-07-01", status: "Partial", remarks: "Requested discount window adjustment.", paymentHistory: [{ date: "2026-06-02", amount: 1500, method: "Net Banking", receiptId: "REC-7703" }] },
  { id: "fee-004", studentId: "STU-004", studentName: "Aarav Kumar", sportName: "Karate", totalDue: 2800, paidAmount: 0, pendingAmount: 2800, dueDate: "2026-06-25", status: "Not Paid", remarks: "Reminded parent over phone call.", paymentHistory: [] },
  { id: "fee-005", studentId: "STU-005", studentName: "Diya Nair", sportName: "Yoga", totalDue: 2200, paidAmount: 2200, pendingAmount: 0, dueDate: "2026-06-10", status: "Paid", remarks: "Cleared standard UPI desk receipt.", paymentHistory: [{ date: "2026-06-05", amount: 2200, method: "Cash", receiptId: "REC-7704" }] }
];

const defaultSalaries = [
  { id: "sal-001", coachId: "coach-v", coachName: "Master R. Vendhan", monthlySalary: 25000, paidAmount: 25000, paymentStatus: "Paid", payrollHistory: [{ month: "May 2026", paidDate: "2026-05-31", amount: 25000, reference: "TXN-9092" }, { month: "April 2026", paidDate: "2026-04-30", amount: 25000, reference: "TXN-8812" }] },
  { id: "sal-002", coachId: "coach-p", coachName: "Coach Priya Subramanian", monthlySalary: 18000, paidAmount: 0, paymentStatus: "Pending", payrollHistory: [{ month: "May 2026", paidDate: "2026-05-31", amount: 18000, reference: "TXN-9093" }] },
  { id: "sal-003", coachId: "coach-vs", coachName: "Grandmaster Vignesh Shiv", monthlySalary: 20000, paidAmount: 20000, paymentStatus: "Paid", payrollHistory: [{ month: "May 2026", paidDate: "2026-05-31", amount: 20000, reference: "TXN-9094" }] },
  { id: "sal-004", coachId: "coach-kd", coachName: "Sensei Kumar Das", monthlySalary: 16000, paidAmount: 16000, paymentStatus: "Paid", payrollHistory: [{ month: "May 2026", paidDate: "2026-05-31", amount: 16000, reference: "TXN-9095" }] }
];

const defaultGallery = [
  { id: "gal-001", url: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400", caption: "Silambam Stick Spinning Masterclass", sportName: "Silambam", uploadedBy: "Admin", uploadedDate: "2026-06-18" },
  { id: "gal-002", url: "https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?q=80&w=400", caption: "Skating Speed Sprint Final Lineup", sportName: "Skating", uploadedBy: "Coach Priya", uploadedDate: "2026-06-19" },
  { id: "gal-003", url: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=400", caption: "Deep Concentration during rapid thinking chess sessions", sportName: "Chess", uploadedBy: "Grandmaster Vignesh", uploadedDate: "2026-06-20" },
  { id: "gal-004", url: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=400", caption: "VSA Football Champions Celebrating Goal!", sportName: "Football", uploadedBy: "Coach Sanjay", uploadedDate: "2026-06-21" }
];

const defaultNotifications = [
  { id: "not-001", title: "Jack's skating class starts in 1 hour.", message: "Weekly Speed and Tricks Class begins at 5:00 PM. Please equip knee guards and water flask.", category: "reminders", timestamp: "2026-06-21T16:00:00-07:00", sentTo: ["Parents", "Coaches"], isWhatsAppSent: true },
  { id: "not-002", title: "Silambam Heritage Championship open!", message: "Registration for the annual heritage showcase is now active. Book your participant card today.", category: "events", timestamp: "2026-06-21T10:30:00-07:00", sentTo: ["all"], isWhatsAppSent: true },
  { id: "not-003", title: "Aarav Kumar marked Present in Karate Batch A", message: "Reflex training completed under Sensei Kumar Das. Log of performance is posted.", category: "attendance", timestamp: "2026-06-21T08:45:00-07:00", sentTo: ["Parents", "Admin"], isWhatsAppSent: true }
];

const defaultWhatsAppLogs = [
  {
    id: "WAL-101",
    studentId: "STU-001",
    studentName: "Jack Wilson",
    parentsName: "Robert Wilson",
    contact: "9876543210",
    message: "Dear parents, the VSA Skating training class under Coach Priya Subramanian is scheduled to start in exactly 1 hour (05:00 PM). Trainee attendance checklist is active. Please reach the center on time!",
    category: "reminder",
    status: "Delivered",
    timestamp: "2026-06-25T16:00:00Z",
    retryCount: 0
  },
  {
    id: "WAL-102",
    studentId: "STU-002",
    studentName: "Ananya Pillai",
    parentsName: "Chidambaranathan Pillai",
    contact: "9444551122",
    message: "VSA Tracker: candidate Ananya Pillai marked Present for the Silambam Morning 6:00 AM batch class. Reflex logs are updated.",
    category: "attendance",
    status: "Read",
    timestamp: "2026-06-25T06:15:00Z",
    retryCount: 0
  },
  {
    id: "WAL-103",
    studentId: "STU-003",
    studentName: "Rahul Srikant",
    parentsName: "Srikant Joshi",
    contact: "9840212345",
    message: "Dear Srikant Joshi, a kind reminder that the current term Chess coaching fees of ₹999 is due. Kindly clear the outstanding amount at the admin office. Thank you!",
    category: "fee",
    status: "Failed",
    timestamp: "2026-06-24T10:00:00Z",
    retryCount: 1,
    errorMessage: "Simulated transmission failure: Route congestion."
  }
];

const defaultAchievements = [
  { id: "ach-001", studentName: "Arun Kumar", title: "Gold Medal in State Inter-Academy Skating Pursuit", description: "Arun secured the first position in the Under-14 500m pursuit race, setting a new tournament record of 48.5 seconds.", medalsCertificates: "Gold Medal", sportName: "Skating", year: 2026, imageUrl: "https://images.unsplash.com/photo-1564982752979-3f7bc974d29a?q=80&w=600", date: "2026-05-15" },
  { id: "ach-002", studentName: "Ananya Pillai", title: "First Rank in Regional Silambam Stick Kata Showcase", description: "Ananya wowed judges with her double stick spinning coordination and fluid defense formations, earning a perfect score.", medalsCertificates: "First Rank", sportName: "Silambam", year: 2026, imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=600", date: "2026-04-12" },
  { id: "ach-003", studentName: "Rahul Srikant", title: "Chess Champion Under-12 - District Chess Association Cup", description: "Rahul remained undefeated with a score of 6.5/7 in the Swiss System tournament, qualifying for national representations.", medalsCertificates: "Trophy", sportName: "Chess", year: 2025, imageUrl: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=600", date: "2025-11-20" },
  { id: "ach-004", studentName: "VSA Under-12 Soccer Team", title: "VSA Monsoon Cup Winners - Outstanding Team Performance", description: "Our junior soccer team showcased incredible teamwork and offensive pacing, winning the cup final with a clean sheet of 3-0.", medalsCertificates: "Trophy", sportName: "Football", year: 2025, imageUrl: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600", date: "2025-10-05" }
];

function serverGenerateArchivedStudents() {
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
    "District Gold Medalist", "State Tournament Runner-up", "Most Valuable Player Award",
    "Academy Star Performer Badge", "Outstanding Agility Certificate", "Chess Champion Under-10",
    "State Level Silambam Champion", "Orange Belt Promoted", "VSA Turf Top Goalkeeper",
    "Perfect Attendance Champion", "Best Sportsman Spirit Trophy", "Gold Medalist in Inline Skating",
    "Summer Camp Best Performer"
  ];
  
  const list = [];
  for (let i = 1; i <= 215; i++) {
    const fn = firstNames[i % firstNames.length];
    const ln = lastNames[(i * 11) % lastNames.length];
    const name = `${fn} ${ln}`;
    const badgeCount = (i % 5) + 1;
    const enrolledSports = [
      sports[i % sports.length],
      sports[(i + 3) % sports.length]
    ].filter((v, idx, arr) => arr.indexOf(v) === idx);

    const achievementsList = [achievementsPool[i % achievementsPool.length]];
    if (i % 3 === 0) {
      achievementsList.push(achievementsPool[(i + 5) % achievementsPool.length]);
    }

    const yearJoined = 2021 + (i % 3);
    const monthJoined = String((i % 12) + 1).padStart(2, "0");
    const dayJoined = String((i % 28) + 1).padStart(2, "0");
    
    const yearLeft = yearJoined + 1 + (i % 2);
    const monthLeft = String(((i + 2) % 12) + 1).padStart(2, "0");
    const dayLeft = String(((i + 11) % 28) + 1).padStart(2, "0");

    list.push({
      id: `ARC-${2000 + i}`,
      name,
      photoUrl: `https://picsum.photos/seed/arc_kid_${i}/150/150`,
      badgeCount,
      sports: enrolledSports,
      achievements: achievementsList,
      joiningDate: `${yearJoined}-${monthJoined}-${dayJoined}`,
      leavingDate: `${yearLeft}-${monthLeft}-${dayLeft}`,
      reason: i % 7 === 0 ? "Underwent surgery or focus shifts" : i % 5 === 0 ? "Exceeded academy max age" : i % 4 === 0 ? "Relocated to another city" : "Graduated full sports batch"
    });
  }
  return list;
}

// Perform general seeds inside database
async function seedCollectionIfEmpty(collectionName: string, defaultData: any) {
  if (!db) return;
  try {
    const coll = db.collection(collectionName);
    const count = await coll.countDocuments();
    if (count === 0) {
      console.log(`Seeding database collection: "${collectionName}" with ${Array.isArray(defaultData) ? defaultData.length : 1} records.`);
      if (Array.isArray(defaultData)) {
        if (defaultData.length > 0) {
          await coll.insertMany(defaultData);
        }
      } else {
        await coll.insertOne(defaultData);
      }
    }
  } catch (err) {
    console.error(`Failed to seed collection: ${collectionName}`, err);
  }
}

async function connectToMongo(uriString: string) {
  try {
    console.log(`Connecting to MongoDB Atlas at URI: ${uriString.replace(/\/\/([^:]+):([^@]+)@/, "//***:***@")}`);
    
    // Close existing connection if any
    if (dbClient) {
      try {
        await dbClient.close();
      } catch (e) {
        console.warn("Error closing previous client", e);
      }
    }

    const client = new MongoClient(uriString, {
      connectTimeoutMS: 8000,
      socketTimeoutMS: 15000,
    });
    
    await client.connect();
    dbClient = client;
    db = client.db("vendhan_academy");
    connectionStatus = "Connected";
    connectionError = "";
    activeMongoUri = uriString;
    console.log("Database Status: Successfully connected to MongoDB Atlas!");
    
    // Seed all collections
    await seedCollectionIfEmpty("bookings", [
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
    ]);
    await seedCollectionIfEmpty("students", defaultActiveStudents);
    await seedCollectionIfEmpty("archive_students", serverGenerateArchivedStudents());
    await seedCollectionIfEmpty("events", defaultEvents);
    await seedCollectionIfEmpty("sessions", defaultSessions);
    await seedCollectionIfEmpty("price_settings", defaultCourtPricing);
    await seedCollectionIfEmpty("fees", defaultFees);
    await seedCollectionIfEmpty("salaries", defaultSalaries);
    await seedCollectionIfEmpty("gallery", defaultGallery);
    await seedCollectionIfEmpty("achievements", defaultAchievements);
    await seedCollectionIfEmpty("notifications", defaultNotifications);
    await seedCollectionIfEmpty("announcements", defaultAnnouncements);
    await seedCollectionIfEmpty("whatsapp_logs", defaultWhatsAppLogs);
    
  } catch (err: any) {
    connectionStatus = "Error";
    connectionError = err?.message || String(err);
    console.error("Database connection failure:", err);
  }
}

// Start connection procedure
connectToMongo(activeMongoUri);

// API: MongoDB Connection Status
app.get("/api/mongodb-status", (req, res) => {
  res.json({
    status: connectionStatus,
    error: connectionError,
    uriMasked: activeMongoUri.replace(/\/\/([^:]+):([^@]+)@/, "//***:***@"),
    databaseName: db ? db.databaseName : "None"
  });
});

// API: Update MongoDB URI on-the-fly
app.post("/api/update-mongodb-uri", async (req, res) => {
  const { uri } = req.body;
  if (!uri || !uri.startsWith("mongodb")) {
    return res.status(400).json({ error: "Invalid connection string format. Must start with 'mongodb'" });
  }

  connectionStatus = "Connecting...";
  connectionError = "";
  
  // Attempt to connect asynchronously
  await connectToMongo(uri);
  
  if (connectionStatus === "Connected") {
    res.json({ success: true, message: "Successfully connected to your custom MongoDB Cluster!" });
  } else {
    res.status(401).json({ 
      success: false, 
      error: connectionError,
      message: "Authentication failed or host unreachable. Check credentials & IP access list." 
    });
  }
});

// API: Get ALL Academy Data in a single optimized query (supports reactive interface)
app.get("/api/all-data", async (req, res) => {
  if (!db) {
    return res.status(503).json({ error: "Database not connected yet", status: "Disconnected" });
  }
  try {
    const bookings = await db.collection("bookings").find().toArray();
    const students = await db.collection("students").find().toArray();
    const archiveStudents = await db.collection("archive_students").find().toArray();
    const events = await db.collection("events").find().toArray();
    const sessions = await db.collection("sessions").find().toArray();
    const priceSettings = await db.collection("price_settings").findOne() || defaultCourtPricing;
    const attendanceLogs = await db.collection("attendance").find().toArray();
    const fees = await db.collection("fees").find().toArray();
    const salaries = await db.collection("salaries").find().toArray();
    const gallery = await db.collection("gallery").find().toArray();
    const achievements = await db.collection("achievements").find().toArray();
    const notifications = await db.collection("notifications").find().toArray();
    const announcements = await db.collection("announcements").find().toArray();
    const whatsappLogs = await db.collection("whatsapp_logs").find().toArray();

    // Strip internal _id values if present to prevent any issues
    const cleanArr = (arr: any[]) => arr.map(({ _id, ...rest }) => rest);

    res.json({
      bookings: cleanArr(bookings),
      students: cleanArr(students),
      archiveStudents: cleanArr(archiveStudents),
      events: cleanArr(events),
      sessions: cleanArr(sessions),
      priceSettings: priceSettings && (priceSettings as any)._id ? (({ _id, ...rest }) => rest)(priceSettings as any) : priceSettings,
      attendanceLogs: cleanArr(attendanceLogs),
      fees: cleanArr(fees),
      salaries: cleanArr(salaries),
      gallery: cleanArr(gallery),
      achievements: cleanArr(achievements),
      notifications: cleanArr(notifications),
      announcements: cleanArr(announcements),
      whatsappLogs: cleanArr(whatsappLogs)
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to load database records" });
  }
});

// API: Save/Sync specific MongoDB collection (highly reactive client-side updater)
app.post("/api/sync/:collection", async (req, res) => {
  const { collection } = req.params;
  const data = req.body;
  
  if (!db) {
    return res.status(503).json({ error: "Database not connected yet" });
  }

  // Map to the correct MongoDB collection name
  let targetColl = collection;
  if (collection === "archiveStudents") targetColl = "archive_students";
  if (collection === "priceSettings") targetColl = "price_settings";
  if (collection === "attendanceLogs") targetColl = "attendance";
  if (collection === "whatsappLogs") targetColl = "whatsapp_logs";

  try {
    const mongoCollection = db.collection(targetColl);
    
    if (targetColl === "price_settings") {
      await mongoCollection.deleteMany({});
      const { _id, ...rest } = data;
      await mongoCollection.insertOne(rest);
    } else {
      if (!Array.isArray(data)) {
        return res.status(400).json({ error: "Data must be an array for collection: " + targetColl });
      }
      
      await mongoCollection.deleteMany({});
      if (data.length > 0) {
        // Strip out MongoDB _id if present in elements to avoid duplicate key errors
        const sanitized = data.map(({ _id, ...rest }) => rest);
        await mongoCollection.insertMany(sanitized);
      }
    }
    
    res.json({ success: true, collection: targetColl, count: Array.isArray(data) ? data.length : 1 });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to sync collection " + targetColl });
  }
});

// API: List Bookings
app.get("/api/bookings", async (req, res) => {
  try {
    if (!db) {
      return res.status(503).json({ error: "Database not connected yet", status: "Disconnected" });
    }
    const bookingsList = await db.collection("bookings").find().toArray();
    res.json(bookingsList);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to load bookings" });
  }
});

// API: Submit New Booking
app.post("/api/bookings", async (req, res) => {
  try {
    if (!db) {
      return res.status(503).json({ error: "Database not connected yet" });
    }
    const booking = req.body;
    if (!booking.id || !booking.courtNumber || !booking.bookingDate || !booking.bookingTime) {
      return res.status(400).json({ error: "Field validation failed. ID, date and time slots are required." });
    }

    // Server-side check for collisions to guarantee accuracy
    const exists = await db.collection("bookings").findOne({
      courtNumber: booking.courtNumber,
      bookingDate: booking.bookingDate,
      bookingTime: booking.bookingTime,
      status: { $in: ["Success", "Approved", "Pending Approval"] }
    });

    if (exists) {
      return res.status(409).json({ error: "This slot is already booked, plan another time lap!" });
    }

    await db.collection("bookings").insertOne(booking);
    res.status(201).json({ success: true, booking });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to finalize booking record" });
  }
});

// API: Update Booking Status (Approve / Reject Action)
app.post("/api/bookings/:id/status", async (req, res) => {
  try {
    if (!db) {
      return res.status(503).json({ error: "Database not connected" });
    }
    const { id } = req.params;
    const { status } = req.body;

    if (!["Approved", "Rejected", "Pending Approval", "Success"].includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    await db.collection("bookings").updateOne(
      { id: id },
      { $set: { status: status } }
    );

    res.json({ success: true, status });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to update booking status" });
  }
});

// API: Get WhatsApp logs from database
app.get("/api/whatsapp-logs", async (req, res) => {
  try {
    if (!db) return res.status(503).json({ error: "Database not connected" });
    const logs = await db.collection("whatsapp_logs").find().sort({ timestamp: -1 }).toArray();
    res.json(logs);
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to load WhatsApp logs" });
  }
});

// API: Manually retry failed WhatsApp transmission
app.post("/api/whatsapp-logs/retry/:id", async (req, res) => {
  try {
    if (!db) return res.status(503).json({ error: "Database not connected" });
    const { id } = req.params;
    
    // Find log
    const log = await db.collection("whatsapp_logs").findOne({ id });
    if (!log) {
      return res.status(404).json({ error: "WhatsApp log not found" });
    }

    // Reset status to Pending and increment retry count
    await db.collection("whatsapp_logs").updateOne(
      { id },
      { 
        $set: { status: "Pending", errorMessage: "" },
        $inc: { retryCount: 1 }
      }
    );

    res.json({ success: true, message: "Log status set to Pending for re-transmission retry." });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to trigger retry" });
  }
});

// API: Backend automated simulation trigger (Class reminders, attendance alerts, fee reminders)
app.post("/api/whatsapp-logs/trigger-automatic", async (req, res) => {
  try {
    if (!db) return res.status(503).json({ error: "Database not connected" });
    const { type, payload } = req.body;
    
    const timestampStr = new Date().toISOString();
    let newLogs: any[] = [];

    if (type === "class_reminder") {
      // Trigger class reminder for a batch
      const { sportName, batchName, coachName, timeSlot } = payload;
      const activeStudents = await db.collection("students").find({ sport: sportName, status: "Active" }).toArray();
      
      activeStudents.forEach(stu => {
        newLogs.push({
          id: `WAL-${Math.floor(100000 + Math.random() * 900000)}`,
          studentId: stu.id,
          studentName: stu.name,
          parentsName: stu.parentsName,
          contact: stu.contact,
          message: `Dear parent, the VSA ${sportName} training class under Coach ${coachName} is starting in 1 hour (${timeSlot.split(" - ")[0]}). Trainee attendance checklist is active. Let's practice with full energy!`,
          category: "reminder",
          status: "Pending",
          timestamp: timestampStr,
          retryCount: 0
        });
      });
    } else if (type === "attendance_alert") {
      // Trigger attendance alert
      const { studentId, studentName, parentsName, contact, sportName, status, batch } = payload;
      const msg = status === "A" 
        ? `VSA Safety Alert: ${studentName} was marked ABSENT for ${sportName} (${batch}) today under Coach Priya. Please contact the coordinator if this was unexpected.`
        : status === "L"
        ? `VSA Safety Tracker: ${studentName} was marked LATE (checked in at class commencement) for the ${sportName} (${batch}) session today. Training is currently in progress.`
        : `VSA Safety Tracker: ${studentName} checked-in: marked PRESENT for the ${sportName} (${batch}) session today. Reflex logs are updated successfully.`;

      newLogs.push({
        id: `WAL-${Math.floor(100000 + Math.random() * 900000)}`,
        studentId,
        studentName,
        parentsName,
        contact,
        message: msg,
        category: "attendance",
        status: "Pending",
        timestamp: timestampStr,
        retryCount: 0
      });
    } else if (type === "fee_reminder") {
      // Trigger fee reminder for a student
      const { studentId, studentName, parentsName, contact, amountDue, sportName } = payload;
      newLogs.push({
        id: `WAL-${Math.floor(100000 + Math.random() * 900000)}`,
        studentId,
        studentName,
        parentsName,
        contact,
        message: `Dear ${parentsName}, a kind reminder that coaching fees of ₹${amountDue} is outstanding for ${studentName}'s ${sportName} sessions. Kindly clear the outstanding term dues at the administrative desk. Thank you! - VSA Accounts`,
        category: "fee",
        status: "Pending",
        timestamp: timestampStr,
        retryCount: 0
      });
    } else if (type === "custom_broadcast") {
      const { message, studentIds } = payload;
      const targetStudents = await db.collection("students").find({ id: { $in: studentIds } }).toArray();
      targetStudents.forEach(stu => {
        newLogs.push({
          id: `WAL-${Math.floor(100000 + Math.random() * 900000)}`,
          studentId: stu.id,
          studentName: stu.name,
          parentsName: stu.parentsName,
          contact: stu.contact,
          message: message.replace("[Parent]", stu.parentsName).replace("[Name]", stu.name),
          category: "broadcast",
          status: "Pending",
          timestamp: timestampStr,
          retryCount: 0
        });
      });
    }

    if (newLogs.length > 0) {
      await db.collection("whatsapp_logs").insertMany(newLogs);
    }

    res.json({ success: true, count: newLogs.length, logs: newLogs });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to trigger automatic WhatsApp notification log" });
  }
});

// START BACKGROUND SCHEDULER & FAILURE RETRY DAEMON ENGINE
function initSchedulerDaemon() {
  console.log("⏰ Initializing VSA Background Scheduler & Auto-Retry Daemon...");
  
  // 1. WhatsApp Delivery & Failure Auto-Retry loop
  setInterval(async () => {
    if (!db) return;
    try {
      // Part A: Process "Pending" logs to "Delivered" or "Failed"
      const pendingLogs = await db.collection("whatsapp_logs").find({ status: "Pending" }).toArray();
      for (const log of pendingLogs) {
        // Simulating WhatsApp API: 85% success rate, 15% failed rate (to test retries)
        const isSuccessful = Math.random() > 0.12; 
        const nextStatus = isSuccessful ? "Delivered" : "Failed";
        const updateData: any = { status: nextStatus };
        
        if (!isSuccessful) {
          updateData.errorMessage = "Simulated WhatsApp Gateway connection timeout (carrier packet lost).";
        } else {
          updateData.errorMessage = "";
        }
        
        await db.collection("whatsapp_logs").updateOne({ id: log.id }, { $set: updateData });
        console.log(`[Scheduler] Processed WAL ID ${log.id} (${log.studentName}) -> ${nextStatus}`);
      }

      // Part B: Auto-process "Delivered" logs to "Read" status after 15 seconds to simulate parents reading
      const deliveredLogs = await db.collection("whatsapp_logs").find({ status: "Delivered" }).toArray();
      for (const log of deliveredLogs) {
        if (Math.random() > 0.4) { // 60% chance to be "Read"
          await db.collection("whatsapp_logs").updateOne({ id: log.id }, { $set: { status: "Read" } });
        }
      }

      // Part C: Retry mechanism for failed delivery
      // Find logs with status Failed that have retry count < 3 and retry them automatically!
      const failedLogs = await db.collection("whatsapp_logs").find({ status: "Failed", retryCount: { $lt: 3 } }).toArray();
      for (const log of failedLogs) {
        const nextRetry = log.retryCount + 1;
        console.log(`[Scheduler Daemon] Auto-retrying failed WhatsApp delivery for ${log.studentName} (Attempt ${nextRetry}/3)...`);
        
        await db.collection("whatsapp_logs").updateOne(
          { id: log.id },
          { 
            $set: { status: "Pending", errorMessage: "" },
            $inc: { retryCount: 1 }
          }
        );
      }
    } catch (e) {
      console.error("[Scheduler Daemon Error]", e);
    }
  }, 12000); // Scans and executes every 12 seconds for interactive responsiveness!
}

// Start daemon loop after database setup
setTimeout(() => {
  initSchedulerDaemon();
}, 5000);

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();

