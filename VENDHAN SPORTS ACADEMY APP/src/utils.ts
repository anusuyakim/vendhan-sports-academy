/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Utility for exporting arrays of JS objects to standard CSV files
export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return;
  const headers = Object.keys(data[0]);
  const csvRows = [];
  
  // Header row
  csvRows.push(headers.join(","));

  // Content rows
  for (const row of data) {
    const values = headers.map(header => {
      const escape = ("" + row[header]).replace(/"/g, '\\"');
      return `"${escape}"`;
    });
    csvRows.push(values.join(","));
  }

  const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Format currency in Rupee symbols (₹)
export function formatRupees(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);
}

// Generate receipt template
export interface ReceiptData {
  receiptNum: string;
  userName: string;
  userContact: string;
  sportName: string;
  courtNumber: string;
  purpose: string;
  hours: number;
  rate: number;
  total: number;
  date: string;
  time: string;
}

export function triggerReceiptDownload(receipt: ReceiptData) {
  const receiptHTML = `
========================================
       VENDHAN SPORTS ACADEMY
      - GET YOUR GAME ON -
========================================
Receipt Number: ${receipt.receiptNum}
Booking Date:   ${receipt.date} ${receipt.time}
----------------------------------------
Billed To:      ${receipt.userName}
Contact Number: ${receipt.userContact}
----------------------------------------
Sport Venue:    ${receipt.sportName}
Court:          Court #${receipt.courtNumber}
Purpose:        ${receipt.purpose}
Duration:       ${receipt.hours} hrs
Hourly Rate:    INR ${receipt.rate}/hr
----------------------------------------
GRAND TOTAL:    INR ${receipt.total}
----------------------------------------
Status:         FULLY PAID (SUCCESS)
Payment Mode:   Digital Payment Portal
========================================
      Thank you for booking!
     Scan QR Code at the turf.
========================================
  `;
  
  const element = document.createElement("a");
  const file = new Blob([receiptHTML], { type: "text/plain" });
  element.href = URL.createObjectURL(file);
  element.download = `VSA_Receipt_${receipt.receiptNum}.txt`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

// Function to validate imported student JSON lists
export function validateStudentImportJSON(text: string): any[] | null {
  try {
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) return null;
    
    // Check fields for minimum required
    const verified = parsed.filter(item => {
      return item && typeof item.name === "string" && typeof item.sport === "string";
    });
    
    return verified;
  } catch (e) {
    return null;
  }
}
