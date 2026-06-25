/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Wallet, 
  Calendar, 
  CreditCard, 
  CheckCircle, 
  ShieldCheck,
  UserCheck,
  Edit2,
  Plus,
  AlertCircle,
  FileCheck
} from "lucide-react";
import { Role, StudentFee, CoachSalary } from "../types";
import { formatRupees } from "../utils";

interface FinanceSectionProps {
  role: Role;
  fees: StudentFee[];
  salaries: CoachSalary[];
  onCollectFee: (feeId: string, amount: number) => void;
  onPayCoachSalary: (salaryId: string) => void;
  onUpdateFeeDetails: (updated: StudentFee) => void;
  onUpdateSalaryDetails: (updated: CoachSalary) => void;
}

export default function FinanceSection({
  role,
  fees,
  salaries,
  onCollectFee,
  onPayCoachSalary,
  onUpdateFeeDetails,
  onUpdateSalaryDetails
}: FinanceSectionProps) {
  const [feeFilter, setFeeFilter] = useState<"all" | "pending" | "paid">("all");
  const [collectingFee, setCollectingFee] = useState<StudentFee | null>(null);
  const [collectAmount, setCollectAmount] = useState("");

  // Edit Modals State
  const [editingFee, setEditingFee] = useState<StudentFee | null>(null);
  const [editingSalary, setEditingSalary] = useState<CoachSalary | null>(null);

  // Form edit elements - Student Fee
  const [editFeeTotalDue, setEditFeeTotalDue] = useState(0);
  const [editFeePaid, setEditFeePaid] = useState(0);
  const [editFeeStatus, setEditFeeStatus] = useState<"Paid" | "Not Paid" | "Partial">("Not Paid");
  const [editFeeDueDate, setEditFeeDueDate] = useState("");
  const [editFeeRemarks, setEditFeeRemarks] = useState("");

  // Form edit elements - Coach Salary
  const [editSalaryMonthly, setEditSalaryMonthly] = useState(0);
  const [editSalaryPaid, setEditSalaryPaid] = useState(0);
  const [editSalaryStatus, setEditSalaryStatus] = useState<"Paid" | "Pending" | "Partial">("Pending");

  // Auth Protection check
  if (role !== "admin") {
    return (
      <div className="p-8 text-center bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl space-y-4">
        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/20 text-rose-550 border-2 border-rose-600 rounded-full flex items-center justify-center mx-auto text-2xl font-black">
          🔒
        </div>
        <h2 className="text-xl font-display font-bold text-rose-650 dark:text-rose-400">Ledger Access Restricted</h2>
        <p className="text-xs text-zinc-505 dark:text-zinc-400 max-w-sm mx-auto leading-relaxed">
          Only Admin Masters can view, edit, modify student dues structure or authorize Coach salary payroll workflows.
        </p>
      </div>
    );
  }

  // Totals calculations
  const totalFeesCollected = fees.reduce((sum, item) => sum + item.paidAmount, 0);
  const totalFeesPending = fees.reduce((sum, item) => sum + item.pendingAmount, 0);
  const activePayrollsPaidCount = salaries.filter(s => s.paymentStatus === "Paid").length;
  const totalPayrollsPending = salaries.reduce((sum, item) => sum + (item.paymentStatus === "Pending" ? item.monthlySalary : item.paymentStatus === "Partial" ? Math.max(item.monthlySalary - item.paidAmount, 0) : 0), 0);

  const filteredFees = fees.filter(f => {
    if (feeFilter === "pending") return f.pendingAmount > 0;
    if (feeFilter === "paid") return f.pendingAmount === 0;
    return true;
  });

  const handlePayQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectingFee || !collectAmount) return;
    onCollectFee(collectingFee.id, Number(collectAmount));
    setCollectingFee(null);
    setCollectAmount("");
    alert("Dues ledger manually computed & transaction synced successfully.");
  };

  // Open Edit Modals
  const handleOpenEditFee = (fee: StudentFee) => {
    setEditingFee(fee);
    setEditFeeTotalDue(fee.totalDue);
    setEditFeePaid(fee.paidAmount);
    setEditFeeStatus(fee.status);
    setEditFeeDueDate(fee.dueDate);
    setEditFeeRemarks(fee.remarks || "");
  };

  const handleOpenEditSalary = (salary: CoachSalary) => {
    setEditingSalary(salary);
    setEditSalaryMonthly(salary.monthlySalary);
    setEditSalaryPaid(salary.paidAmount);
    setEditSalaryStatus(salary.paymentStatus);
  };

  // Submit edits
  const handleSaveFeeEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFee) return;

    const computedPending = Math.max(editFeeTotalDue - editFeePaid, 0);
    const updatedFee: StudentFee = {
      ...editingFee,
      totalDue: editFeeTotalDue,
      paidAmount: editFeePaid,
      pendingAmount: computedPending,
      status: editFeeStatus,
      dueDate: editFeeDueDate,
      remarks: editFeeRemarks
    };

    onUpdateFeeDetails(updatedFee);
    setEditingFee(null);
    alert(`Success! Updated financial fee schedule for candidate: ${editingFee.studentName}`);
  };

  const handleSaveSalaryEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSalary) return;

    const updatedSalary: CoachSalary = {
      ...editingSalary,
      monthlySalary: editSalaryMonthly,
      paidAmount: editSalaryPaid,
      paymentStatus: editSalaryStatus
    };

    onUpdateSalaryDetails(updatedSalary);
    setEditingSalary(null);
    alert(`Success! Adjusted contract payroll parameters for: ${editingSalary.coachName}`);
  };

  return (
    <div className="space-y-6" id="finance-bento-dashboard">
      
      {/* Visual Header */}
      <div className="bg-emerald-50/50 dark:bg-zinc-950 p-5 rounded-3xl border border-emerald-250/20 flex gap-3 items-center">
        <div className="p-3 bg-emerald-500 text-white rounded-2xl">
          <ShieldCheck className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h2 className="text-xl font-display font-bold text-zinc-900 dark:text-emerald-100">
            Secure VSA Ledger & Payroll (Admin Console)
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Review detailed student pending lists, modify total terms, write remarks, and log custom salary coefficients.
          </p>
        </div>
      </div>

      {/* Analytics Bento Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800 shadow-sm space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">Collected Fees</span>
          <h4 className="text-xl font-display font-black text-emerald-600 dark:text-emerald-400">{formatRupees(totalFeesCollected)}</h4>
          <p className="text-[10px] text-zinc-450">Active student registers</p>
        </div>
        
        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800 shadow-sm space-y-1">
          <span className="text-[10px] text-zinc-405 uppercase tracking-widest font-mono">Dues Pending</span>
          <h4 className="text-xl font-display font-black text-rose-500">{formatRupees(totalFeesPending)}</h4>
          <p className="text-[10px] text-zinc-450">Awaiting UPI settlement</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800 shadow-sm space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">Disbursed Payroll</span>
          <h4 className="text-xl font-display font-black text-zinc-850 dark:text-zinc-105">{activePayrollsPaidCount} Coaches</h4>
          <p className="text-[10px] text-zinc-450">Paid this calendar month</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800 shadow-sm space-y-1">
          <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">Payroll Pending</span>
          <h4 className="text-xl font-display font-black text-teal-650 dark:text-teal-400">{formatRupees(totalPayrollsPending)}</h4>
          <p className="text-[10px] text-zinc-405">Salary budget remaining</p>
        </div>
      </div>

      {/* MAIN TWO GRIDS: STUDENT FEES VS COACH SALARIES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* STUDENT FEES SECTION */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 rounded-3xl space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-105 dark:border-zinc-800 pb-3">
            <h3 className="text-base font-display font-bold text-zinc-855 dark:text-zinc-100 flex items-center gap-1.5">
              <Wallet className="w-5 h-5 text-emerald-500" />
              Student Fees Ledgers
            </h3>

            {/* Filter buttons */}
            <div className="flex gap-1 bg-zinc-50 dark:bg-zinc-855 p-1 rounded-xl text-xs font-semibold">
              <button onClick={() => setFeeFilter("all")} className={`px-2 py-1 rounded-lg cursor-pointer ${feeFilter === "all" ? "bg-white dark:bg-zinc-800 shadow text-emerald-600" : "text-zinc-500"}`}>All</button>
              <button onClick={() => setFeeFilter("pending")} className={`px-2 py-1 rounded-lg cursor-pointer ${feeFilter === "pending" ? "bg-white dark:bg-zinc-800 shadow text-rose-500" : "text-zinc-500"}`}>Pending</button>
              <button onClick={() => setFeeFilter("paid")} className={`px-2 py-1 rounded-lg cursor-pointer ${feeFilter === "paid" ? "bg-white dark:bg-zinc-800 shadow text-emerald-600" : "text-zinc-500"}`}>Paid</button>
            </div>
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 no-scrollbar text-xs">
            {filteredFees.map(fee => (
              <div 
                key={fee.id}
                className="p-4 bg-zinc-50/70 dark:bg-zinc-855 rounded-2xl border border-zinc-100 dark:border-zinc-800 flex justify-between items-start hover:border-zinc-200 dark:hover:border-zinc-700 transition-all"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-zinc-855 dark:text-zinc-100 text-sm">{fee.studentName}</h4>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      fee.status === "Paid" 
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400" 
                        : fee.status === "Partial" 
                        ? "bg-amber-50 text-amber-700 dark:bg-amber-955/40 dark:text-amber-400 animate-pulse" 
                        : "bg-rose-50 text-rose-700 dark:bg-rose-955/40 dark:text-rose-450"
                    }`}>
                      {fee.status}
                    </span>
                  </div>
                  
                  <p className="text-zinc-505 dark:text-zinc-400 text-[11px]">Program Sport: <b className="font-semibold text-zinc-700 dark:text-zinc-200">{fee.sportName}</b></p>
                  
                  <div className="flex gap-1.5 flex-wrap text-[10px] font-mono">
                    <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-550 dark:text-zinc-400 px-2 rounded py-0.5" title="Total Scheduled Annual Fee">
                      Total: {formatRupees(fee.totalDue)}
                    </span>
                    <span className="bg-emerald-100/60 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 px-2 rounded py-0.5">
                      Paid: {formatRupees(fee.paidAmount)}
                    </span>
                    {fee.pendingAmount > 0 && (
                      <span className="bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 px-2 rounded py-0.5 font-bold">
                        Pending: {formatRupees(fee.pendingAmount)}
                      </span>
                    )}
                  </div>

                  {fee.remarks && (
                    <p className="text-[10px] text-zinc-405 leading-relaxed italic bg-white dark:bg-zinc-950 p-2 rounded-xl border border-zinc-100/55 dark:border-zinc-800">
                      📝 <b className="font-semibold">Remarks:</b> {fee.remarks}
                    </p>
                  )}

                  <p className="text-[10px] text-zinc-400 flex items-center gap-1 font-mono">
                    📅 Limit Due Date: {fee.dueDate}
                  </p>
                </div>

                {/* Actions group */}
                <div className="flex flex-col gap-1.5 shrink-0 ml-3">
                  <button
                    onClick={() => handleOpenEditFee(fee)}
                    className="p-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-705 text-zinc-700 dark:text-zinc-300 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                    title="Edit and adjust parameters"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Adjust
                  </button>
                  
                  {fee.pendingAmount > 0 && (
                    <button
                      onClick={() => {
                        setCollectingFee(fee);
                        setCollectAmount("" + fee.pendingAmount);
                      }}
                      className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      Collect Due
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* COACH SALARY PAYROLLS SECTION */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 p-5 rounded-3xl space-y-4 shadow-sm">
          <div className="border-b border-zinc-105 dark:border-zinc-800 pb-3">
            <h3 className="text-base font-display font-bold text-zinc-855 dark:text-zinc-100 flex items-center gap-1.5">
              <CreditCard className="w-5 h-5 text-emerald-500" />
              Coach Salary & Payroll
            </h3>
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 no-scrollbar text-xs">
            {salaries.map(salary => (
              <div 
                key={salary.id}
                className="p-4 bg-zinc-50/70 dark:bg-zinc-855 rounded-2xl border border-zinc-100 dark:border-zinc-805 flex justify-between items-center hover:border-zinc-200 dark:hover:border-zinc-700 transition-all animate-fade-in"
              >
                <div className="space-y-2 flex-1 pr-3">
                  <h4 className="font-bold text-zinc-855 dark:text-zinc-100 text-sm flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-emerald-500" />
                    {salary.coachName}
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-500 dark:text-zinc-405 leading-none">
                    <p>Contract Base: <b className="font-semibold text-zinc-700 dark:text-zinc-200">{formatRupees(salary.monthlySalary)}</b></p>
                    <p>Disbursed: <b className="font-semibold text-emerald-600 dark:text-emerald-450">{formatRupees(salary.paidAmount || 0)}</b></p>
                  </div>
                  
                  <div className="flex gap-1.5 items-center">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      salary.paymentStatus === "Paid" 
                        ? "bg-emerald-50 text-emerald-850 dark:bg-emerald-950 dark:text-emerald-400" 
                        : salary.paymentStatus === "Partial"
                        ? "bg-amber-50 text-amber-805 dark:bg-amber-955/40 dark:text-amber-450 animate-pulse"
                        : "bg-rose-50 text-rose-800 dark:bg-rose-955/40 dark:text-rose-450"
                    }`}>
                      Status: {salary.paymentStatus}
                    </span>

                    {salary.payrollHistory && salary.payrollHistory.length > 0 && (
                      <span className="text-[10px] text-zinc-400 font-mono">
                        ({salary.payrollHistory.length} Month Record)
                      </span>
                    )}
                  </div>

                  {/* Historical Payroll records */}
                  {salary.payrollHistory && salary.payrollHistory.length > 0 && (
                    <div className="pt-2 border-t border-dashed border-zinc-150 dark:border-zinc-800 mt-1 space-y-1">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-400 block">Disbursal Log History:</span>
                      {salary.payrollHistory.map((pr, idx) => (
                        <div key={idx} className="flex justify-between text-[9px] text-zinc-450 bg-white dark:bg-zinc-950 px-2 py-1 rounded border border-zinc-100/50 dark:border-zinc-800">
                          <span>📅 {pr.month} ({pr.paidDate})</span>
                          <span className="font-bold text-zinc-700 dark:text-zinc-300">{formatRupees(pr.amount)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Payroll actions */}
                <div className="flex flex-col gap-1.5 shrink-0">
                  <button
                    onClick={() => handleOpenEditSalary(salary)}
                    className="p-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-705 text-zinc-705 dark:text-zinc-300 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Adjust
                  </button>

                  {salary.paymentStatus !== "Paid" && (
                    <button
                      onClick={() => {
                        if (confirm(`Disburse full monthly salary of ${formatRupees(salary.monthlySalary)} to ${salary.coachName}?`)) {
                          onPayCoachSalary(salary.id);
                        }
                      }}
                      className="px-2.5 py-1.5 bg-teal-500 hover:bg-teal-600 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                    >
                      Pay Full
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* QUICK COLLECT DUE MODAL FORM */}
      {collectingFee && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative space-y-4 text-xs"
          >
            <button 
              onClick={() => setCollectingFee(null)}
              className="absolute top-4 right-4 p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 rounded-full text-zinc-650 cursor-pointer"
            >
              ✕
            </button>

            <h3 className="font-display font-bold text-base text-zinc-855 dark:text-zinc-50 pb-2 border-b border-zinc-100 dark:border-zinc-800">
              Collect Student Dues
            </h3>

            <p className="text-zinc-505 dark:text-zinc-405 leading-relaxed">
              Register instant cash or UPI fee collection for cadet: <b className="font-semibold text-zinc-800 dark:text-zinc-100">{collectingFee.studentName}</b>. Total pending score is {formatRupees(collectingFee.pendingAmount)}.
            </p>

            <form onSubmit={handlePayQuickSubmit} className="space-y-4">
              <div>
                <label className="block text-zinc-400 font-bold mb-1 uppercase tracking-wider text-[9px]">Amount collected (INR) *</label>
                <input 
                  type="number"
                  required
                  value={collectAmount}
                  onChange={e => setCollectAmount(e.target.value)}
                  className="w-full p-2.5 bg-zinc-55 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-850 rounded-xl font-mono text-base font-bold text-emerald-500"
                />
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => setCollectingFee(null)} className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-850 rounded-xl font-semibold cursor-pointer">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold cursor-pointer">Authorize UPI/Cash Entry</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* EDIT STUDENT FEE MODAL FORM */}
      <AnimatePresence>
        {editingFee && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative space-y-4 text-xs"
            >
              <button 
                onClick={() => setEditingFee(null)}
                className="absolute top-4 right-4 p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 rounded-full text-zinc-650 cursor-pointer text-center"
              >
                ✕
              </button>

              <h3 className="font-display font-bold text-base text-zinc-850 dark:text-zinc-50 pb-2 border-b border-zinc-100 dark:border-zinc-800">
                Adjust Student Fee Folder
              </h3>
              
              <div className="bg-zinc-50 dark:bg-zinc-855 p-3 rounded-2xl">
                <p className="font-semibold text-zinc-700 dark:text-zinc-205">Name: {editingFee.studentName}</p>
                <p className="text-[10px] text-zinc-400">Sport Enrolled: {editingFee.sportName}</p>
              </div>

              <form onSubmit={handleSaveFeeEditSubmit} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-500 font-semibold mb-1">Total Term Fee (INR) *</label>
                    <input 
                      type="number"
                      required
                      value={editFeeTotalDue}
                      onChange={e => setEditFeeTotalDue(Number(e.target.value))}
                      className="w-full p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-lg font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-500 font-semibold mb-1">Amount Paid (INR)</label>
                    <input 
                      type="number"
                      value={editFeePaid}
                      onChange={e => setEditFeePaid(Number(e.target.value))}
                      className="w-full p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-lg font-mono font-bold text-emerald-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-zinc-500 font-semibold mb-1">Payment Status *</label>
                    <select
                      value={editFeeStatus}
                      onChange={e => setEditFeeStatus(e.target.value as any)}
                      className="w-full p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-810 rounded-lg text-xs"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Partial">Partial</option>
                      <option value="Not Paid">Not Paid</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-zinc-500 font-semibold mb-1">Limit Due Date *</label>
                    <input 
                      type="date"
                      required
                      value={editFeeDueDate}
                      onChange={e => setEditFeeDueDate(e.target.value)}
                      className="w-full p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-lg font-mono text-[11px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-500 font-semibold mb-1">Dues Remarks / Installment notes</label>
                  <textarea
                    value={editFeeRemarks}
                    onChange={e => setEditFeeRemarks(e.target.value)}
                    rows={2}
                    placeholder="e.g. Cleared 1st term fees, waiting for athletic test outcome."
                    className="w-full p-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 rounded-xl text-xs placeholder-zinc-400"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button type="button" onClick={() => setEditingFee(null)} className="flex-1 py-2 bg-zinc-100 dark:bg-zinc-850 rounded-xl font-semibold cursor-pointer">Discard</button>
                  <button type="submit" className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold cursor-pointer">Unify Adjustments</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EDIT COACH SALARY MODAL FORM */}
      <AnimatePresence>
        {editingSalary && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative space-y-4 text-xs"
            >
              <button 
                onClick={() => setEditingSalary(null)}
                className="absolute top-4 right-4 p-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 rounded-full text-zinc-650 cursor-pointer"
              >
                ✕
              </button>

              <h3 className="font-display font-bold text-base text-zinc-850 dark:text-zinc-50 pb-2 border-b border-zinc-100 dark:border-zinc-800">
                Adjust Coach Payroll Contract
              </h3>
              
              <div className="bg-zinc-50 dark:bg-zinc-855 p-3 rounded-xl">
                <p className="font-semibold text-zinc-805 dark:text-zinc-200">Coach: {editingSalary.coachName}</p>
                <p className="text-[10px] text-zinc-400">ID: {editingSalary.id}</p>
              </div>

              <form onSubmit={handleSaveSalaryEditSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-zinc-500 font-semibold mb-1">Base Salary (INR) *</label>
                    <input 
                      type="number"
                      required
                      value={editSalaryMonthly}
                      onChange={e => setEditSalaryMonthly(Number(e.target.value))}
                      className="w-full p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-lg font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-500 font-semibold mb-1">Paid Salary (INR)</label>
                    <input 
                      type="number"
                      value={editSalaryPaid}
                      onChange={e => setEditSalaryPaid(Number(e.target.value))}
                      className="w-full p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-lg font-mono font-bold text-emerald-505"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-505 font-bold mb-1 uppercase tracking-wider text-[9px]">Disbursal Status *</label>
                  <select
                    value={editSalaryStatus}
                    onChange={e => setEditSalaryStatus(e.target.value as any)}
                    className="w-full p-2 bg-zinc-50 dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-lg font-semibold"
                  >
                    <option value="Paid">Paid (Full Monthly cleared)</option>
                    <option value="Partial">Partial (Installment paid)</option>
                    <option value="Pending">Pending (Not paid)</option>
                  </select>
                </div>

                <div className="pt-2 flex gap-2">
                  <button type="button" onClick={() => setEditingSalary(null)} className="flex-1 py-2.5 bg-zinc-100 dark:bg-zinc-850 rounded-xl font-semibold cursor-pointer">Discard</button>
                  <button type="submit" className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold cursor-pointer">Commit Adjustments</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
