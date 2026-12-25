// Invented sample content for the prototype. All people and companies are fictional.

/**
 * Materials that aren't in Browse yet: submissions waiting for a decision, sent back, or declined,
 * and one resource its author unpublished. Each has its own details and files, so an admin reviews
 * the material that was sent, and approving one can publish it (lib/catalog.ts).
 */
import type { FileEntry, Resource } from "./data";

export type UnlistedRecord = Omit<Resource, "includes"> & {
  /** The material's own files. The review screen shows `flag` beside the file it is about. */
  files: FileEntry[];
  /** Downloads and courses from before it was unpublished. */
  downloads?: number;
  courses?: number;
  /** Year in the citation, if it isn't 2026. */
  year?: number;
};

const pdf = (role: string, name: string, size: string, gated = false, flag?: string): FileEntry => ({ role, icon: /note/i.test(role) ? "book-open" : /solution/i.test(role) ? "key-round" : "file-text", name, format: "PDF", size, gated, flag });
const xlsx = (role: string, name: string, size: string, gated = false, flag?: string): FileEntry => ({ role, icon: /solution/i.test(role) ? "key-round" : "file-spreadsheet", name, format: "XLSX", size, gated, flag });

export const UNLISTED: UnlistedRecord[] = [
  {
    id: "TME-0171", d: "emtech", disc: "Emerging technology", discipline: "Emerging technology", type: "Case",
    title: "Generative AI in the Monthly Close",
    summary: "Students review a controller's AI-assisted monthly close and decide which uses need new review controls.",
    authors: "Elena Fischer, Sam Ortega", inst: "Prairie Lakes College", level: "MBA", time: "90 minutes", tools: ["Generative AI", "Excel"], inc: ["note"], used: 0, license: "CC BY 4.0", added: 101,
    files: [
      pdf("Case", "genai-monthly-close-case.pdf", "1.4 MB"),
      pdf("Prompt log exhibit", "prompt-log-exhibit-v2.pdf", "910 KB"),
      pdf("Teaching note", "genai-close-teaching-note.pdf", "2.1 MB", true),
    ],
  },
  {
    id: "TME-0175", d: "fin", disc: "Financial accounting", discipline: "Financial accounting", type: "Data exercise",
    title: "Lease Accounting Practice Set",
    summary: "Classify twelve leases, build the amortization schedules in Excel, and record the first year of entries for each one.",
    authors: "Kenji Sato", inst: "Eastmoor University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 0, license: "CC BY 4.0", added: 105,
    files: [
      pdf("Instructions", "lease-practice-set-instructions.pdf", "480 KB"),
      xlsx("Lease schedule", "lease-practice-set-schedule.xlsx", "260 KB", false, "Possible personal data: 3 names in the lease schedule"),
      pdf("Teaching note", "lease-practice-set-teaching-note.pdf", "540 KB", true),
      xlsx("Solution workbook", "lease-practice-set-solution.xlsx", "390 KB", true),
    ],
  },
  {
    id: "TME-0176", d: "emtech", disc: "Emerging technology", discipline: "Emerging technology and audit", type: "Case",
    title: "Blockchain Audit Trails at Meridian Freight",
    summary: "Decide how much an auditor can rely on a freight company's shared shipping ledger, and which controls still need testing.",
    authors: "Lena Park", inst: "Kessler College", level: "Graduate", time: "75 minutes", tools: [], inc: ["note"], used: 0, license: "CC BY-NC 4.0", added: 106,
    files: [
      pdf("Case", "meridian-freight-case.pdf", "1.2 MB", false, "Company name may not be public"),
      pdf("Exhibit B", "meridian-freight-exhibit-b.pdf", "740 KB", false, "Possible personal data: 2 email addresses in exhibit B"),
      pdf("Teaching note", "meridian-freight-teaching-note.pdf", "580 KB", true),
    ],
  },
  {
    id: "TME-0177", d: "mgmt", disc: "Managerial accounting", discipline: "Managerial accounting", type: "Teaching module",
    title: "Inventory Count Simulation",
    summary: "Teams count a warehouse of paper bins, reconcile their counts to the books, and explain the differences to a manager.",
    authors: "Aisha Bello", inst: "University of Illinois Urbana-Champaign", level: "Introductory undergraduate", time: "50 minutes", tools: [], inc: ["note"], used: 0, license: "CC BY 4.0", added: 107,
    files: [pdf("Module guide", "inventory-count-simulation-guide.pdf", "860 KB"), pdf("Teaching note", "inventory-count-simulation-teaching-note.pdf", "420 KB", true)],
  },
  {
    id: "TME-0172", d: "audit", disc: "Audit", discipline: "Audit and analytics", type: "Data exercise",
    title: "Sampling Vendor Payments in Python",
    summary: "Draw a statistical sample of vendor payments in Python and decide which ones to test.",
    authors: "Priya Raman", inst: "Riverbend State University", level: "Graduate", time: "75 minutes", tools: ["Python", "pandas"], inc: ["dataset", "sol"], used: 0, license: "CC BY-NC 4.0", added: 102,
    files: [
      pdf("Instructions", "vendor-sampling-instructions.pdf", "510 KB"),
      { role: "Vendor payments dataset", icon: "file-spreadsheet", name: "vendor-payments-fy26.csv", format: "CSV", size: "3.6 MB", gated: false, flag: "Possible personal data: vendor bank details in the dataset" },
      { role: "Solution notebook", icon: "key-round", name: "vendor-sampling-solution.ipynb", format: "IPYNB", size: "180 KB", gated: true },
    ],
  },
  {
    id: "TME-0169", d: "tax", disc: "Tax", discipline: "Tax", type: "Data exercise",
    title: "Tax Provision Walkthrough",
    summary: "Build a year-end income tax provision step by step, from pretax book income to the deferred tax rollforward.",
    authors: "Theo Brandt", inst: "Eastmoor University", level: "Graduate", time: "Two class sessions", tools: ["Excel"], inc: ["dataset", "sol"], used: 0, license: "CC BY-NC 4.0", added: 103,
    files: [
      pdf("Instructions", "tax-provision-instructions.pdf", "620 KB"),
      xlsx("Provision data", "tax-provision-data.xlsx", "310 KB"),
      xlsx("Solution workbook", "tax-provision-solution.xlsx", "350 KB", false, "Solution workbook set to Anyone"),
    ],
  },
  {
    id: "TME-0170", d: "data", disc: "Data analytics", discipline: "Data analytics", type: "Case",
    title: "Data Visualization Ethics Mini-Case",
    summary: "Compare three charts of the same sales data and decide which one an analyst should send to the board.",
    authors: "Daniel Ng", inst: "University of Illinois Urbana-Champaign", level: "Introductory undergraduate", time: "50 minutes", tools: ["Tableau"], inc: ["note"], used: 0, license: "CC BY 4.0", added: 104,
    files: [pdf("Case", "visualization-ethics-case.pdf", "980 KB"), pdf("Teaching note", "visualization-ethics-teaching-note.pdf", "390 KB", true)],
  },
  {
    id: "TME-0168", d: "audit", disc: "Audit", discipline: "Audit", type: "Teaching module",
    title: "Fraud Interview Role-Play",
    summary: "Students take turns as the interviewer, the employee, and the observer in three short fraud interviews.",
    authors: "Martin Duval", inst: "Riverbend State University", level: "Upper undergraduate", time: "75 minutes", tools: [], inc: ["note"], used: 0, license: "CC BY 4.0", added: 100,
    files: [pdf("Module guide", "fraud-interview-guide.pdf", "710 KB", false, "Company name may not be public"), pdf("Teaching note", "fraud-interview-teaching-note.pdf", "440 KB", true)],
  },
  {
    id: "TME-0066", d: "audit", disc: "Audit", discipline: "Audit", type: "Teaching module",
    title: "Fraud Triangle Mini-Cases",
    summary: "Short cases that walk students through pressure, opportunity, and rationalization in real frauds.",
    authors: "Priya Raman", inst: "Riverbend State University", level: "Upper undergraduate", time: "50 minutes", tools: [], inc: ["note"], used: 3, license: "CC BY 4.0", added: 0.5, downloads: 143, courses: 3, year: 2025,
    files: [pdf("Module guide", "fraud-triangle-guide.pdf", "900 KB"), pdf("Teaching note", "fraud-triangle-teaching-note.pdf", "610 KB", true)],
  },
];

/** Where each one stands before anyone changes it in the prototype. Anything else here is in review. */
export const UNLISTED_STATUS: Record<string, "unpublished" | "declined"> = { "TME-0066": "unpublished", "TME-0168": "declined" };

/** Sent back to their authors, with what the admin asked them to change. */
export const UNLISTED_CHANGES: Record<string, string> = {
  "TME-0172": "Mask the vendor bank details in the dataset, then send it back to us.",
  "TME-0169": "Set the solution workbook to verified instructors only, then send it back to us.",
  "TME-0170": "Add two or three learning objectives, then send it back to us.",
};
