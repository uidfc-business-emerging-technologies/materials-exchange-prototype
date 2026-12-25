// Invented sample content for the prototype. All people and most institutions are fictional.

import { UNLISTED } from "./unlisted";

export type DisciplineKey = "fin" | "audit" | "tax" | "ais" | "mgmt" | "data" | "emtech" | "other";
export type IncludeKey = "dataset" | "note" | "sol";
export type LicenseName = "CC BY 4.0" | "CC BY-NC 4.0" | "CC BY-NC-SA 4.0";
export type ResourceType = "Case" | "Data exercise" | "Teaching module";

/** Lucide icon names used by data rows; components map these to lucide-react icons. */
export type FileIconName = "file-text" | "file-spreadsheet" | "book-open" | "key-round" | "file-code";

export interface Include {
  key: IncludeKey;
  label: string;
  icon: "database" | "book-open" | "key-round";
  /** True when the file kind is only for verified instructors. */
  gated: boolean;
}

export interface Resource {
  id: string;
  d: DisciplineKey;
  /** Discipline filter value. */
  disc: string;
  /** Discipline line shown on cards (can combine two areas). */
  discipline: string;
  type: ResourceType;
  title: string;
  summary: string;
  authors: string;
  inst: string;
  level: string;
  time: string;
  tools: string[];
  inc: IncludeKey[];
  includes: Include[];
  used: number;
  license: LicenseName;
  /** Recency rank; higher is newer. */
  added: number;
  /** The placeholder cover its contributor or an admin picked, for a material without its own cover. */
  placeholder?: string;
}

const INC: Record<IncludeKey, [string, Include["icon"], boolean]> = {
  dataset: ["Dataset", "database", false],
  note: ["Teaching note", "book-open", true],
  sol: ["Solution", "key-round", true],
};

/** Adds the Includes line's labels to a material. */
export function R(o: Omit<Resource, "includes">): Resource {
  return { ...o, includes: o.inc.map((k) => ({ key: k, label: INC[k][0], icon: INC[k][1], gated: INC[k][2] })) };
}

export const resources: Resource[] = [
  R({ id: "TME-0142", d: "fin", disc: "Financial accounting", discipline: "Financial accounting", type: "Case", title: "Revenue Recognition at Lakeside Fitness: A Membership Bundle Case", summary: "Find the performance obligations in a bundled gym membership, allocate the price, and build the revenue schedule.", authors: "Dana Whitfield, Marcus Osei", inst: "Riverbend State University, University of Illinois Urbana-Champaign", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 9, license: "CC BY 4.0", added: 23 }),
  R({ id: "TME-0157", d: "audit", disc: "Audit", discipline: "Audit", type: "Case", title: "Going Concern Judgments at Northfield Ceramics", summary: "Weigh a liquidity forecast, a covenant breach, and management’s plans to decide whether substantial doubt exists.", authors: "Ruth Abernathy, Kenji Sato", inst: "Eastmoor University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 7, license: "CC BY 4.0", added: 30 }),
  R({ id: "TME-0118", d: "tax", disc: "Tax", discipline: "Tax", type: "Case", title: "Partnership Basis at Harlow Brewing", summary: "Track inside and outside basis through three years of contributions, distributions, and a partner buyout.", authors: "Theo Brandt", inst: "Eastmoor University", level: "Graduate", time: "75 minutes", tools: ["Excel"], inc: ["note", "sol"], used: 6, license: "CC BY-NC 4.0", added: 10 }),
  R({ id: "TME-0127", d: "audit", disc: "Audit", discipline: "Audit and analytics", type: "Data exercise", title: "Testing Journal Entries with Python", summary: "Screen a year of journal entries for unusual timing, round amounts, and unexpected posters in Jupyter.", authors: "Priya Raman", inst: "Riverbend State University", level: "Graduate", time: "Two class sessions", tools: ["Python", "Jupyter", "pandas"], inc: ["dataset", "note", "sol"], used: 5, license: "CC BY-NC 4.0", added: 18 }),
  R({ id: "TME-0133", d: "mgmt", disc: "Managerial accounting", discipline: "Managerial accounting and analytics", type: "Data exercise", title: "Inventory Shrinkage Dashboard in Power BI", summary: "Build a store-level shrinkage dashboard and explain which locations need a closer look.", authors: "Jordan Lee", inst: "Riverbend State University", level: "Introductory undergraduate", time: "50 minutes", tools: ["Power BI", "Excel"], inc: ["dataset", "sol"], used: 4, license: "CC BY-NC-SA 4.0", added: 20 }),
  R({ id: "TME-0149", d: "data", disc: "Data analytics", discipline: "Data analytics", type: "Data exercise", title: "Benford's Law on Travel and Expense Claims", summary: "Compare first-digit frequencies across 40,000 expense claims and decide which departments to sample.", authors: "Omar Haddad", inst: "Kessler College", level: "Upper undergraduate", time: "75 minutes", tools: ["Python", "pandas", "Jupyter", "Tableau"], inc: ["dataset", "note", "sol"], used: 4, license: "CC BY 4.0", added: 26 }),
  R({ id: "TME-0109", d: "ais", disc: "Accounting information systems", discipline: "Accounting information systems", type: "Teaching module", title: "Mapping Order-to-Cash at Copperline Supply", summary: "Diagram the order-to-cash process from interview notes, then find the gaps in its controls.", authors: "Grace Okafor", inst: "Prairie Lakes College", level: "Introductory undergraduate", time: "50 minutes", tools: ["Lucidchart"], inc: ["note", "sol"], used: 3, license: "CC BY 4.0", added: 9 }),
  R({ id: "TME-0161", d: "other", disc: "Other", discipline: "Other", type: "Teaching module", title: "Earnings Guidance Under Pressure: A Role-Play", summary: "Students play the CFO, the audit partner, and an analyst in the week before a missed quarter.", authors: "Martin Duval", inst: "Riverbend State University", level: "MBA", time: "90 minutes", tools: [], inc: ["note"], used: 2, license: "CC BY 4.0", added: 32 }),
  R({ id: "TME-0166", d: "emtech", disc: "Emerging technology", discipline: "Emerging technology", type: "Case", title: "Tokenized Treasury Bills on the Balance Sheet", summary: "Decide how a mid-size manufacturer should classify and measure tokenized T-bills it holds for cash management.", authors: "Lena Park", inst: "Kessler College", level: "Graduate", time: "75 minutes", tools: ["Excel"], inc: ["note", "sol"], used: 1, license: "CC BY 4.0", added: 35 }),
  // Added for a fuller catalog: covers and illustrations, no photo cutouts.
  R({ id: "TME-0072", d: "fin", disc: "Financial accounting", discipline: "Financial accounting", type: "Case", title: "Inventory Write-Downs at Alder & Finch Outfitters", summary: "Apply lower of cost and net realizable value to a seasonal apparel inventory and draft the disclosure note.", authors: "Kwame Mensah", inst: "Eastmoor University", level: "Upper undergraduate", time: "50 minutes", tools: ["Excel"], inc: ["dataset", "sol"], used: 6, license: "CC BY 4.0", added: 1 }),
  R({ id: "TME-0075", d: "mgmt", disc: "Managerial accounting", discipline: "Managerial accounting", type: "Case", title: "Activity-Based Costing at Maplewood Animal Clinic", summary: "Rebuild a veterinary clinic’s service costs with activity-based costing and rethink what it charges.", authors: "Sofia Marquez", inst: "Lakemont University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 10, license: "CC BY 4.0", added: 2 }),
  R({ id: "TME-0079", d: "other", disc: "Other", discipline: "Ethics", type: "Teaching module", title: "Ethics Dilemmas for New Staff Accountants", summary: "Short scenarios on gifts, overtime, and pressure from a senior, for small-group discussion.", authors: "Rebecca Thornton", inst: "Halden University", level: "Introductory undergraduate", time: "50 minutes", tools: [], inc: ["note"], used: 12, license: "CC BY 4.0", added: 3 }),
  R({ id: "TME-0083", d: "audit", disc: "Audit", discipline: "Audit", type: "Case", title: "Inventory Observation at Granite Peak Hardware", summary: "Plan a year-end inventory count across three stores, then evaluate the exceptions the count teams found.", authors: "Ruth Abernathy, Kwame Mensah", inst: "Eastmoor University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 8, license: "CC BY 4.0", added: 4 }),
  R({ id: "TME-0091", d: "tax", disc: "Tax", discipline: "Tax", type: "Case", title: "Schedule C for a Freelance Photographer", summary: "Prepare a sole proprietor’s Schedule C and decide which home office and vehicle costs qualify.", authors: "Isaac Feldman", inst: "Kessler College", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 9, license: "CC BY 4.0", added: 6 }),
  R({ id: "TME-0094", d: "ais", disc: "Accounting information systems", discipline: "Accounting information systems", type: "Teaching module", title: "Segregation of Duties in an ERP Role Matrix", summary: "Review user roles in a mid-size ERP system and find the conflicts an auditor would flag.", authors: "Mei Zhao", inst: "Riverbend State University", level: "Upper undergraduate", time: "50 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 7, license: "CC BY 4.0", added: 7 }),
  R({ id: "TME-0097", d: "data", disc: "Data analytics", discipline: "Data analytics", type: "Data exercise", title: "Forecasting Hospital Supply Demand in R", summary: "Fit and compare simple time series models to forecast monthly glove and gown use at a regional hospital.", authors: "Daniel Cho", inst: "Northgate State University", level: "Graduate", time: "Two class sessions", tools: ["R"], inc: ["dataset", "note", "sol"], used: 5, license: "CC BY 4.0", added: 8 }),
  R({ id: "TME-0104", d: "other", disc: "Other", discipline: "Communication", type: "Teaching module", title: "Writing a Management Letter That Gets Read", summary: "Turn a list of control findings into a clear, prioritized letter to a small nonprofit’s board.", authors: "Nora Byrne, Fatima Al-Sayed", inst: "Wrenfield College", level: "Upper undergraduate", time: "75 minutes", tools: [], inc: ["note", "sol"], used: 5, license: "CC BY-NC-SA 4.0", added: 12 }),
  R({ id: "TME-0106", d: "emtech", disc: "Emerging technology", discipline: "Emerging technology", type: "Case", title: "Smart Contracts for Supplier Rebates", summary: "Decide whether a smart contract that pays volume rebates on its own changes the revenue, the controls, and the audit evidence.", authors: "Lena Park, Arjun Mehta", inst: "Kessler College, University of Illinois Urbana-Champaign", level: "Graduate", time: "75 minutes", tools: [], inc: ["note", "sol"], used: 3, license: "CC BY 4.0", added: 13 }),
  R({ id: "TME-0112", d: "mgmt", disc: "Managerial accounting", discipline: "Managerial accounting and analytics", type: "Data exercise", title: "Budget Variances for a Food Truck Fleet", summary: "Build flexible budgets for six food trucks and explain the price, volume, and mix variances in Power BI.", authors: "Jordan Lee, Mateo Reyes", inst: "Riverbend State University, Lakemont University", level: "Introductory undergraduate", time: "50 minutes", tools: ["Power BI", "Excel"], inc: ["dataset", "sol"], used: 6, license: "CC BY-NC 4.0", added: 14 }),
  R({ id: "TME-0115", d: "other", disc: "Other", discipline: "Sustainability reporting", type: "Case", title: "Measuring Scope 3 Emissions at Thistle Outdoor Gear", summary: "Estimate supplier emissions from spend data and decide what a first sustainability report can honestly claim.", authors: "Adaeze Nwosu, Henrik Lund", inst: "Northgate State University, Halden University", level: "MBA", time: "90 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 4, license: "CC BY 4.0", added: 15 }),
  R({ id: "TME-0121", d: "data", disc: "Data analytics", discipline: "Data analytics", type: "Data exercise", title: "Member Churn at a Regional Credit Union", summary: "Explore member data in Tableau, then build a simple model to predict who will close their accounts.", authors: "Omar Haddad, Daniel Cho", inst: "Kessler College, Northgate State University", level: "Upper undergraduate", time: "75 minutes", tools: ["Tableau", "Python"], inc: ["dataset", "note", "sol"], used: 6, license: "CC BY-NC 4.0", added: 16 }),
  R({ id: "TME-0124", d: "tax", disc: "Tax", discipline: "Tax", type: "Case", title: "Like-Kind Exchange at Ridgeview Farms", summary: "Work out the gain recognized and the new basis when a family farm trades land and equipment with boot.", authors: "Theo Brandt", inst: "Eastmoor University", level: "Graduate", time: "75 minutes", tools: ["Excel"], inc: ["note", "sol"], used: 4, license: "CC BY-NC 4.0", added: 17 }),
  R({ id: "TME-0130", d: "fin", disc: "Financial accounting", discipline: "Financial accounting", type: "Case", title: "Impairment Testing at Saltmarsh Hotels", summary: "Test a hotel portfolio for impairment after a weak tourist season, from cash flow forecasts to the journal entry.", authors: "Henrik Lund, Rebecca Thornton", inst: "Halden University", level: "Graduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 5, license: "CC BY 4.0", added: 19 }),
  R({ id: "TME-0136", d: "ais", disc: "Accounting information systems", discipline: "Accounting information systems", type: "Case", title: "Automating Accounts Payable at Kettle Creek Logistics", summary: "Decide which steps of invoice approval a software bot should take on, and which controls have to change.", authors: "Sam Ortega, Grace Okafor", inst: "Prairie Lakes College", level: "Graduate", time: "75 minutes", tools: ["UiPath", "Lucidchart"], inc: ["note", "sol"], used: 3, license: "CC BY-NC-SA 4.0", added: 21 }),
  R({ id: "TME-0139", d: "audit", disc: "Audit", discipline: "Audit and analytics", type: "Data exercise", title: "Duplicate Payment Testing with SQL", summary: "Write SQL queries to find duplicate and split vendor payments in a year of accounts payable data.", authors: "Mei Zhao", inst: "Riverbend State University", level: "Graduate", time: "Two class sessions", tools: ["SQL", "Excel"], inc: ["dataset", "note", "sol"], used: 6, license: "CC BY-NC 4.0", added: 22 }),
  R({ id: "TME-0145", d: "data", disc: "Data analytics", discipline: "Data analytics", type: "Teaching module", title: "Fixing Misleading Charts in a Board Deck", summary: "Critique six charts from a fictional board deck, then redesign each one so it tells the truth.", authors: "Fatima Al-Sayed", inst: "Wrenfield College", level: "Introductory undergraduate", time: "50 minutes", tools: ["Excel", "Tableau"], inc: ["note", "sol"], used: 9, license: "CC BY 4.0", added: 24 }),
  R({ id: "TME-0147", d: "mgmt", disc: "Managerial accounting", discipline: "Managerial accounting", type: "Case", title: "Make or Buy at Tamarack Bicycles", summary: "Weigh outsourcing a carbon frame against spare capacity, quality, and the risks a spreadsheet misses.", authors: "Mateo Reyes", inst: "Lakemont University", level: "MBA", time: "90 minutes", tools: ["Excel"], inc: ["note", "sol"], used: 4, license: "CC BY 4.0", added: 25 }),
  R({ id: "TME-0151", d: "emtech", disc: "Emerging technology", discipline: "Emerging technology", type: "Teaching module", title: "Prompting Generative AI for Variance Commentary", summary: "Draft, test, and fact-check AI-written variance explanations against the general ledger.", authors: "Arjun Mehta", inst: "University of Illinois Urbana-Champaign", level: "Upper undergraduate", time: "50 minutes", tools: ["Generative AI", "Excel"], inc: ["dataset", "note"], used: 7, license: "CC BY 4.0", added: 27 }),
  R({ id: "TME-0153", d: "ais", disc: "Accounting information systems", discipline: "Accounting information systems", type: "Data exercise", title: "A Relational Database for a Campus Bookstore", summary: "Model sales, returns, and textbook rentals as a relational database, then answer the manager’s questions in SQL.", authors: "Daniel Cho", inst: "Northgate State University", level: "Introductory undergraduate", time: "Two class sessions", tools: ["SQL"], inc: ["dataset", "sol"], used: 5, license: "CC BY 4.0", added: 28 }),
  R({ id: "TME-0155", d: "fin", disc: "Financial accounting", discipline: "Financial accounting", type: "Teaching module", title: "Reading the Cash Flow Statement: A Five-Company Sprint", summary: "Match five unlabeled cash flow statements to the companies that produced them, then defend each match.", authors: "Dana Whitfield", inst: "Riverbend State University", level: "Introductory undergraduate", time: "50 minutes", tools: [], inc: ["note", "sol"], used: 11, license: "CC BY 4.0", added: 29 }),
  R({ id: "TME-0159", d: "audit", disc: "Audit", discipline: "Audit", type: "Teaching module", title: "Professional Skepticism and Revenue Cutoff", summary: "Review shipping documents from around year-end and decide which sales belong in the next period.", authors: "Kenji Sato", inst: "Eastmoor University", level: "Upper undergraduate", time: "50 minutes", tools: [], inc: ["note", "sol"], used: 3, license: "CC BY 4.0", added: 31 }),
  R({ id: "TME-0163", d: "tax", disc: "Tax", discipline: "Tax and analytics", type: "Data exercise", title: "Sales Tax Nexus for an Online Candle Shop", summary: "Use a year of order data to find the states where an online shop crossed economic nexus thresholds.", authors: "Isaac Feldman, Nora Byrne", inst: "Kessler College, Wrenfield College", level: "Upper undergraduate", time: "50 minutes", tools: ["Excel", "Tableau"], inc: ["dataset", "sol"], used: 2, license: "CC BY 4.0", added: 33 }),
  R({ id: "TME-0164", d: "emtech", disc: "Emerging technology", discipline: "Emerging technology and audit", type: "Case", title: "Drones in the Inventory Count at Coldwater Distribution", summary: "Decide whether drone scans of high-bay racking give the auditor enough evidence, and what else to test.", authors: "Adaeze Nwosu", inst: "Northgate State University", level: "Upper undergraduate", time: "75 minutes", tools: [], inc: ["note", "sol"], used: 1, license: "CC BY-NC 4.0", added: 34 }),
  // Published earlier in 2026, before the materials above: more case ideas in every discipline. Watercolors for both images.
  R({ id: "TME-0036", d: "fin", disc: "Financial accounting", discipline: "Financial accounting", type: "Case", title: "Gift Card Breakage at Juniper Coffee Roasters", summary: "Estimate breakage on three years of unredeemed gift cards and decide when a café chain can count it as revenue.", authors: "Kwame Mensah", inst: "Eastmoor University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 13, license: "CC BY 4.0", added: -29 }),
  R({ id: "TME-0037", d: "audit", disc: "Audit", discipline: "Audit", type: "Data exercise", title: "Confirming Receivables at Bluewater Marine Supply", summary: "Draw a monetary unit sample of customer balances, evaluate the confirmation replies, and project the misstatement.", authors: "Kofi Asante", inst: "Bayshore University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 12, license: "CC BY 4.0", added: -28 }),
  R({ id: "TME-0038", d: "tax", disc: "Tax", discipline: "Tax", type: "Case", title: "S Corporation or Partnership? Choosing an Entity at Fernhill Design", summary: "Compare what two founders of a design studio would pay as a partnership and as an S corporation, from self-employment tax to a reasonable salary.", authors: "Isaac Feldman", inst: "Kessler College", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["note", "sol"], used: 11, license: "CC BY 4.0", added: -27 }),
  R({ id: "TME-0039", d: "mgmt", disc: "Managerial accounting", discipline: "Managerial accounting", type: "Case", title: "Break-Even for a Campus Coffee Cart", summary: "Find the break-even point for a student-run coffee cart, then decide whether adding pastries or a second cart makes more sense.", authors: "Samuel Whitaker", inst: "Cedar Valley Community College", level: "Introductory undergraduate", time: "50 minutes", tools: ["Excel"], inc: ["dataset", "sol"], used: 14, license: "CC BY 4.0", added: -26 }),
  R({ id: "TME-0040", d: "ais", disc: "Accounting information systems", discipline: "Accounting information systems", type: "Teaching module", title: "Ransomware at a Small CPA Firm: A Tabletop Exercise", summary: "Teams work through the first 72 hours after ransomware locks a tax practice’s files in the middle of filing season.", authors: "Sam Ortega", inst: "Prairie Lakes College", level: "Upper undergraduate", time: "75 minutes", tools: [], inc: ["note"], used: 10, license: "CC BY 4.0", added: -25 }),
  R({ id: "TME-0041", d: "data", disc: "Data analytics", discipline: "Data analytics", type: "Data exercise", title: "Cleaning Messy Vendor Data with Power Query", summary: "Turn a vendor list with duplicate names, mixed formats, and stray spaces into a clean table, with every step recorded so it can run again.", authors: "Beatriz Costa", inst: "Bayshore University", level: "Introductory undergraduate", time: "50 minutes", tools: ["Excel", "Power Query"], inc: ["dataset", "sol"], used: 13, license: "CC BY 4.0", added: -24 }),
  R({ id: "TME-0042", d: "fin", disc: "Financial accounting", discipline: "Financial accounting", type: "Case", title: "Software Development Costs at Fernway Health", summary: "Decide which of a startup’s development costs to capitalize as internal-use software and which to expense, sprint by sprint.", authors: "Marcus Osei", inst: "University of Illinois Urbana-Champaign", level: "Graduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 8, license: "CC BY 4.0", added: -23 }),
  R({ id: "TME-0043", d: "audit", disc: "Audit", discipline: "Audit", type: "Case", title: "Related Parties at Sable Creek Homebuilders", summary: "Match the vendor list against property and business records to find related parties management didn’t disclose.", authors: "Kenji Sato", inst: "Eastmoor University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 9, license: "CC BY 4.0", added: -22 }),
  R({ id: "TME-0044", d: "tax", disc: "Tax", discipline: "Tax", type: "Data exercise", title: "Section 179 or Bonus Depreciation at Brightfield Landscaping", summary: "Choose how to depreciate a year of trucks, mowers, and a new shop building to manage taxable income this year and next.", authors: "Ingrid Novak", inst: "Halden University", level: "Upper undergraduate", time: "50 minutes", tools: ["Excel"], inc: ["dataset", "sol"], used: 10, license: "CC BY 4.0", added: -21 }),
  R({ id: "TME-0045", d: "other", disc: "Other", discipline: "Nonprofit accounting", type: "Case", title: "Restricted Gifts at the Cedar Hollow Food Bank", summary: "Sort a year of donations, grants, and pledges by donor restriction, and decide which ones the food bank can count as revenue yet.", authors: "Nora Byrne", inst: "Wrenfield College", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 8, license: "CC BY 4.0", added: -20 }),
  R({ id: "TME-0046", d: "emtech", disc: "Emerging technology", discipline: "Emerging technology", type: "Teaching module", title: "A Call from the CFO: Deepfake Payment Fraud", summary: "Read the transcript of a cloned-voice video call, find where the payment controls broke down, and redesign them.", authors: "Arjun Mehta", inst: "University of Illinois Urbana-Champaign", level: "Upper undergraduate", time: "50 minutes", tools: [], inc: ["note"], used: 11, license: "CC BY 4.0", added: -19 }),
  R({ id: "TME-0047", d: "mgmt", disc: "Managerial accounting", discipline: "Managerial accounting", type: "Case", title: "Transfer Pricing Between Divisions at Kestrel Marine", summary: "Settle a fight over the price one division charges another for engines, and see how each answer changes behavior and taxes.", authors: "Henrik Lund, Mateo Reyes", inst: "Halden University, Lakemont University", level: "MBA", time: "90 minutes", tools: ["Excel"], inc: ["note", "sol"], used: 7, license: "CC BY-NC 4.0", added: -18 }),
  R({ id: "TME-0048", d: "data", disc: "Data analytics", discipline: "Data analytics", type: "Data exercise", title: "Reading the Tone of Earnings Calls with Python", summary: "Score the tone of 400 earnings calls in Python and test whether more hedging predicts a weaker next quarter.", authors: "Omar Haddad", inst: "Kessler College", level: "Graduate", time: "Two class sessions", tools: ["Python", "Jupyter", "Generative AI"], inc: ["dataset", "note", "sol"], used: 6, license: "CC BY-NC 4.0", added: -17 }),
  R({ id: "TME-0049", d: "ais", disc: "Accounting information systems", discipline: "Accounting information systems", type: "Data exercise", title: "Process Mining Purchase-to-Pay at Ironwood Manufacturing", summary: "Mine a year of purchasing event logs to find buying outside policy, payment before receipt, and the steps that slow everything down.", authors: "Mei Zhao", inst: "Riverbend State University", level: "Graduate", time: "Two class sessions", tools: ["Celonis", "Python"], inc: ["dataset", "note", "sol"], used: 5, license: "CC BY 4.0", added: -16 }),
  R({ id: "TME-0050", d: "fin", disc: "Financial accounting", discipline: "Financial accounting", type: "Data exercise", title: "Expected Credit Losses at Prairie Hearth Bank", summary: "Estimate the allowance for credit losses on a small bank’s auto and home loans with vintage loss rates and an economic forecast.", authors: "Kofi Asante", inst: "Bayshore University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 7, license: "CC BY 4.0", added: -15 }),
  R({ id: "TME-0051", d: "audit", disc: "Audit", discipline: "Audit and analytics", type: "Data exercise", title: "Ghost Employees in a School District Payroll", summary: "Match payroll, HR, and bank files to find people who are paid but don’t work there.", authors: "Ruth Abernathy", inst: "Eastmoor University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 9, license: "CC BY 4.0", added: -14 }),
  R({ id: "TME-0052", d: "tax", disc: "Tax", discipline: "Tax", type: "Teaching module", title: "Is It a Hobby? A Tax Research Memo", summary: "Research whether a nurse’s alpaca farm is a business or a hobby, then write a client memo that cites the regulations and cases.", authors: "Yuki Hayashi", inst: "Lakemont University", level: "Upper undergraduate", time: "75 minutes", tools: [], inc: ["note", "sol"], used: 9, license: "CC BY 4.0", added: -13 }),
  R({ id: "TME-0053", d: "mgmt", disc: "Managerial accounting", discipline: "Managerial accounting", type: "Case", title: "Solar Power and Capital Budgeting at Clover Ridge Dairy", summary: "Decide whether a dairy cooperative should buy a solar array or sign a 20-year power deal, with tax credits and an uncertain price of power.", authors: "Sofia Marquez", inst: "Lakemont University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 8, license: "CC BY 4.0", added: -12 }),
  R({ id: "TME-0054", d: "data", disc: "Data analytics", discipline: "Data analytics and audit", type: "Data exercise", title: "Voided Sales at Tidewater Grill", summary: "Dig through a year of point-of-sale data from five restaurants to find the server who voids paid checks and keeps the cash.", authors: "Beatriz Costa", inst: "Bayshore University", level: "Upper undergraduate", time: "75 minutes", tools: ["Power BI", "Excel"], inc: ["dataset", "note", "sol"], used: 7, license: "CC BY-NC 4.0", added: -11 }),
  R({ id: "TME-0055", d: "ais", disc: "Accounting information systems", discipline: "Accounting information systems", type: "Case", title: "Moving Marigold Florist to Cloud Accounting", summary: "Plan the move from desktop software to cloud accounting: what to convert, who gets access, and how to prove the numbers still tie out.", authors: "Samuel Whitaker", inst: "Cedar Valley Community College", level: "Introductory undergraduate", time: "50 minutes", tools: ["Excel"], inc: ["note", "sol"], used: 9, license: "CC BY 4.0", added: -10 }),
  R({ id: "TME-0056", d: "fin", disc: "Financial accounting", discipline: "Financial accounting", type: "Case", title: "Stock Options at Lumen Robotics Before Its IPO", summary: "Value employee stock options with Black-Scholes, record the expense, and handle forfeitures, a repricing, and the IPO.", authors: "Rebecca Thornton", inst: "Halden University", level: "Graduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 6, license: "CC BY-NC 4.0", added: -9 }),
  R({ id: "TME-0057", d: "other", disc: "Other", discipline: "Governmental accounting", type: "Case", title: "An Enterprise Fund for Millbrook’s Water Utility", summary: "Record a year of water utility transactions in an enterprise fund, then see how the same year looks in the town’s government-wide statements.", authors: "Leah Sorensen", inst: "Northgate State University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 5, license: "CC BY 4.0", added: -8 }),
  R({ id: "TME-0058", d: "emtech", disc: "Emerging technology", discipline: "Emerging technology and audit", type: "Case", title: "Auditing an AI Credit Model at Harbor Point Lending", summary: "Test a machine learning model that approves consumer loans for accuracy, drift, and unfair outcomes before the auditor relies on it.", authors: "Lena Park, Kofi Asante", inst: "Kessler College, Bayshore University", level: "Graduate", time: "90 minutes", tools: ["Python", "Excel"], inc: ["dataset", "note", "sol"], used: 5, license: "CC BY 4.0", added: -7 }),
  R({ id: "TME-0059", d: "audit", disc: "Audit", discipline: "Audit", type: "Teaching module", title: "Fraud Brainstorming for a Family Car Dealership", summary: "Run the audit team’s fraud brainstorming meeting for a car dealership, from floor plan financing to manufacturer incentives.", authors: "Martin Duval", inst: "Riverbend State University", level: "Upper undergraduate", time: "50 minutes", tools: [], inc: ["note"], used: 8, license: "CC BY-NC-SA 4.0", added: -6 }),
  R({ id: "TME-0060", d: "tax", disc: "Tax", discipline: "Tax", type: "Case", title: "Remote Workers and State Payroll Taxes at Copperleaf Software", summary: "Sort out where 120 remote employees live and work, which states the company must withhold for, and what it owes for the years it got wrong.", authors: "Ingrid Novak", inst: "Halden University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 6, license: "CC BY 4.0", added: -5 }),
  R({ id: "TME-0061", d: "mgmt", disc: "Managerial accounting", discipline: "Managerial accounting", type: "Teaching module", title: "A Balanced Scorecard for the Riverside Public Library", summary: "Build a balanced scorecard for a city library system whose mission isn’t profit, then pick measures that won’t backfire.", authors: "Yuki Hayashi", inst: "Lakemont University", level: "MBA", time: "50 minutes", tools: [], inc: ["note", "sol"], used: 6, license: "CC BY 4.0", added: -4 }),
  R({ id: "TME-0062", d: "data", disc: "Data analytics", discipline: "Data analytics", type: "Teaching module", title: "Explaining a City Budget to Residents in Tableau", summary: "Turn a 300-page city budget into three charts a resident can understand in a minute.", authors: "Fatima Al-Sayed", inst: "Wrenfield College", level: "Introductory undergraduate", time: "50 minutes", tools: ["Tableau"], inc: ["dataset", "note", "sol"], used: 7, license: "CC BY 4.0", added: -3 }),
  R({ id: "TME-0063", d: "ais", disc: "Accounting information systems", discipline: "Accounting information systems and audit", type: "Teaching module", title: "Reading a SOC 1 Report from a Payroll Provider", summary: "Read a service auditor’s report on a payroll company, find the exceptions and the controls the client still owns, and decide what they mean for the audit.", authors: "Grace Okafor", inst: "Prairie Lakes College", level: "Upper undergraduate", time: "50 minutes", tools: [], inc: ["note", "sol"], used: 5, license: "CC BY 4.0", added: -2 }),
  R({ id: "TME-0064", d: "emtech", disc: "Emerging technology", discipline: "Emerging technology", type: "Case", title: "Tokenized Carbon Credits at Corvid Air", summary: "Decide how a regional airline should account for carbon credits it buys as tokens, holds, sells, and retires against its emissions.", authors: "Adaeze Nwosu", inst: "Northgate State University", level: "Graduate", time: "75 minutes", tools: ["Excel"], inc: ["note", "sol"], used: 4, license: "CC BY-NC 4.0", added: -1 }),
  R({ id: "TME-0065", d: "other", disc: "Other", discipline: "Forensic accounting", type: "Case", title: "Tracing Embezzled Funds at a Youth Soccer League", summary: "Follow the money through three years of a volunteer treasurer’s bank statements and work out how much is missing.", authors: "Leah Sorensen", inst: "Northgate State University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 10, license: "CC BY 4.0", added: 0 }),
  R({ id: "TME-0088", d: "fin", disc: "Financial accounting", discipline: "Financial accounting", type: "Case", title: "Lease Modifications at Corvid Air", summary: "Remeasure a regional airline’s aircraft leases after a fleet renegotiation and explain the effect on the balance sheet.", authors: "Dana Whitfield", inst: "Riverbend State University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note", "sol"], used: 8, license: "CC BY 4.0", added: 5 }),
  R({ id: "TME-0101", d: "fin", disc: "Financial accounting", discipline: "Financial accounting", type: "Case", title: "Contingent Consideration in the Brightwater Acquisition", summary: "Measure an earnout at acquisition and at each reporting date, then trace the changes through the income statement.", authors: "Dana Whitfield, Marcus Osei", inst: "Riverbend State University, University of Illinois Urbana-Champaign", level: "Graduate", time: "75 minutes", tools: ["Excel"], inc: ["note", "sol"], used: 4, license: "CC BY 4.0", added: 11 }),
  R({ id: "TME-0173", d: "mgmt", disc: "Managerial accounting", discipline: "Managerial accounting", type: "Teaching module", title: "Cost Allocation at Hartwell Clinics", summary: "Allocate shared costs across four clinics three ways, and see how each choice changes which clinic looks profitable.", authors: "Jordan Lee", inst: "Riverbend State University", level: "Upper undergraduate", time: "75 minutes", tools: ["Excel"], inc: ["dataset", "note"], used: 0, license: "CC BY 4.0", added: 36 }),
];

/** Every published material, as the site starts out. `useCatalog` (lib/catalog.ts) adds what admins and authors changed. */
export const allResources = (): Resource[] => resources;
export const byId = (id: string): Resource | undefined => resources.find((r) => r.id === id);

/** Materials that aren't published: in review, declined, or taken down. */
export const unlisted: Resource[] = UNLISTED.map(({ files: _files, downloads: _downloads, courses: _courses, year: _year, ...r }) => R(r));

/** Published so recently that it has no picture or cover of its own yet, so it shows a placeholder. */
export const WITHOUT_ART = new Set(["TME-0173"]);

/** The day the prototype takes place: Friday, October 23, 2026. */
export const TODAY = new Date(Date.UTC(2026, 9, 23));

/** IDs a contributor's new material can get: the ones after the last sample submission. */
export const NEW_IDS = Array.from({ length: 22 }, (_, i) => "TME-0" + (178 + i));

/** Priya's sample draft, in My resources from the start. */
export const SAMPLE_DRAFT = "TME-0174";

/** An ID that a page can exist for, even if only this browser knows what's on it. */
export const possibleId = (id: string) => !!recordById(id) || id === SAMPLE_DRAFT || NEW_IDS.includes(id);

/** Any material the prototype knows about, published or not. */
export const recordById = (id: string): Resource | undefined => byId(id) || unlisted.find((r) => r.id === id);

export const LICENSE_LINES: Record<LicenseName, string> = {
  "CC BY 4.0": "You can share and adapt this with credit, including for commercial use.",
  "CC BY-NC 4.0": "You can share and adapt this with credit, but not for commercial use.",
  "CC BY-NC-SA 4.0": "You can share and adapt this with credit, not for commercial use, and you share your changes under the same license.",
};

export interface FileEntry {
  role: string;
  icon: FileIconName;
  name: string;
  format: string;
  size: string;
  /** Only verified instructors can download. */
  gated: boolean;
  /** Automatic check flag shown to the author while in review. */
  flag?: string;
}

export interface Author {
  initials: string;
  name: string;
  title: string;
  inst: string;
}

export interface ResourceDetail {
  id: string;
  d: DisciplineKey;
  discipline: string;
  type: ResourceType;
  aboutTitle: string;
  title: string;
  summary: string;
  byline: { name: string; after: string }[];
  meta: string;
  /** The overview, one string per paragraph. */
  about: string[];
  objectives: string[];
  time: string;
  level: string;
  tested: string;
  tools: string[];
  authors: Author[];
  /** See `Resource.placeholder`. */
  placeholder?: string;
  files: FileEntry[];
  totalAll: string;
  allLabel: string;
  allMeta: string;
  publicMeta: string;
  cite: { lead: string; italic: string; tail: string };
  citeNote?: string;
  license: LicenseName;
  downloads: number;
  courses: number;
  versions: string;
  versionList: { v: string; date: string; note: string }[];
  related: string[];
}

const SPECIAL_FILES: Record<string, FileEntry[]> = {
  "TME-0142": [
    { role: "Case", icon: "file-text", name: "lakeside-fitness-case.pdf", format: "PDF", size: "1.2 MB", gated: false },
    { role: "Membership data", icon: "file-spreadsheet", name: "lakeside-memberships.xlsx", format: "XLSX", size: "340 KB", gated: false },
    { role: "Teaching note", icon: "book-open", name: "lakeside-teaching-note.pdf", format: "PDF", size: "620 KB", gated: true },
    { role: "Solution workbook", icon: "key-round", name: "lakeside-solution.xlsx", format: "XLSX", size: "410 KB", gated: true },
  ],
  "TME-0127": [
    { role: "Case brief", icon: "file-text", name: "je-testing-brief.pdf", format: "PDF", size: "780 KB", gated: false },
    { role: "Journal entry dataset", icon: "file-spreadsheet", name: "journal-entries-fy25.csv", format: "CSV", size: "8.4 MB", gated: false },
    { role: "Starter notebook", icon: "file-code", name: "je-testing-starter.ipynb", format: "IPYNB", size: "96 KB", gated: false },
    { role: "Solution notebook", icon: "key-round", name: "je-testing-solution.ipynb", format: "IPYNB", size: "210 KB", gated: true },
    { role: "Teaching note", icon: "book-open", name: "je-testing-teaching-note.pdf", format: "PDF", size: "540 KB", gated: true },
  ],
  "TME-0133": [
    { role: "Instructions", icon: "file-text", name: "shrinkage-instructions.pdf", format: "PDF", size: "620 KB", gated: false },
    { role: "Store data", icon: "file-spreadsheet", name: "shrinkage-store-data.xlsx", format: "XLSX", size: "1.8 MB", gated: false },
    { role: "Solution walkthrough", icon: "key-round", name: "shrinkage-solution.pdf", format: "PDF", size: "2.2 MB", gated: true },
  ],
};

const DOWNLOADS: Record<string, number> = { "TME-0142": 412, "TME-0127": 268, "TME-0133": 155 };

/** Materials with more than one version, or taught in more than one term. */
const VERSIONS: Record<string, { v: string; date: string; note: string }[]> = {
  "TME-0142": [{ v: "Version 2", date: "September 2026", note: "Updated the membership data for 2026 prices." }, { v: "Version 1", date: "August 2025", note: "First published." }],
};
const TESTED: Record<string, string> = { "TME-0142": "Fall 2025, Spring 2026" };

/** Names that keep their capitals in a sentence-case (APA) title. */
const PROPER_NOUNS = [
  "linden & cole", "hartwell clinics", "meridian freight",
  "python", "power bi", "benford's", "t-bills", "copperline supply", "harlow brewing", "northfield ceramics", "lakeside fitness", "jupyter",
  "corvid air", "brightwater",
  "alder & finch outfitters", "maplewood animal clinic", "granite peak hardware", "schedule c", "r", "ridgeview farms",
  "saltmarsh hotels", "kettle creek logistics", "tamarack bicycles", "coldwater distribution", "thistle outdoor gear", "scope 3",
  "juniper coffee roasters", "bluewater marine supply", "fernhill design", "fernway health", "sable creek homebuilders",
  "section 179", "brightfield landscaping", "cedar hollow food bank", "kestrel marine", "ironwood manufacturing",
  "prairie hearth bank", "tidewater grill", "marigold florist", "lumen robotics", "millbrook", "harbor point lending",
  "copperleaf software", "riverside public library", "clover ridge dairy", "tableau", "power query",
];
const PROPER_RE = new RegExp("\\b(" + PROPER_NOUNS.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\b", "gi");

/** Abbreviations that stay in capitals. */
const ACRONYM_RE = /\b(ai|bi|cfo|cpa|erp|ipo|soc|sql)\b/gi;

/** A title in sentence case for an APA citation: names keep their capitals, and so does the first word after a colon or a question mark. */
const sentence = (t: string) => {
  const s = t
    .toLowerCase()
    .replace(PROPER_RE, (m) => m.replace(/(^|[\s-])(\w)/g, (_, sep: string, c: string) => sep + c.toUpperCase()))
    .replace(ACRONYM_RE, (m) => m.toUpperCase())
    .replace(/([:?]) (\w)/g, (_, p: string, c: string) => p + " " + c.toUpperCase());
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/** A material's own files: the ones written for it, or a set named after its title that matches what it includes. */
export function filesFor(r: Pick<Resource, "id" | "title" | "type" | "tools" | "inc">): FileEntry[] {
  const own = SPECIAL_FILES[r.id] || UNLISTED.find((x) => x.id === r.id)?.files;
  if (own) return own;
  const slug = r.title.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(" ").slice(0, 3).join("-");
  const py = r.tools.indexOf("Python") > -1;
  const main: FileEntry =
    r.type === "Case"
      ? { role: "Case", icon: "file-text", name: slug + "-case.pdf", format: "PDF", size: "1.1 MB", gated: false }
      : r.type === "Data exercise"
        ? { role: "Instructions", icon: "file-text", name: slug + "-instructions.pdf", format: "PDF", size: "540 KB", gated: false }
        : { role: "Module guide", icon: "file-text", name: slug + "-guide.pdf", format: "PDF", size: "900 KB", gated: false };
  return [main].concat(
    r.inc.map((k): FileEntry =>
      k === "dataset"
        ? { role: "Dataset", icon: "file-spreadsheet", name: slug + (py ? "-data.csv" : "-data.xlsx"), format: py ? "CSV" : "XLSX", size: "2.3 MB", gated: false }
        : k === "note"
          ? { role: "Teaching note", icon: "book-open", name: slug + "-teaching-note.pdf", format: "PDF", size: "610 KB", gated: true }
          : { role: "Solution", icon: "key-round", name: slug + (py ? "-solution.ipynb" : "-solution.xlsx"), format: py ? "IPYNB" : "XLSX", size: "480 KB", gated: true },
    ),
  );
}

/** A material's authors, each with the institution they're listed with. */
export function peopleFor(r: Pick<Resource, "authors" | "inst">): { name: string; inst: string }[] {
  const names = r.authors.split(", ");
  const insts = names.length > 1 && r.inst.indexOf(", ") > -1 ? r.inst.split(", ") : names.map(() => r.inst);
  return names.map((name, i) => ({ name, inst: insts[i] || insts[0] }));
}

export const downloadsFor = (r: Pick<Resource, "id" | "used">) => UNLISTED.find((x) => x.id === r.id)?.downloads ?? (DOWNLOADS[r.id] || r.used * 38 + 21);

/** "1.5 MB" for a set of files. */
function totalSize(files: FileEntry[]) {
  const kb = files.reduce((n, f) => n + parseFloat(f.size) * (/MB/.test(f.size) ? 1000 : 1), 0);
  return kb >= 1000 ? (kb / 1000).toFixed(1) + " MB" : Math.round(kb) + " KB";
}

const countFiles = (n: number) => n + (n === 1 ? " file" : " files");

/** "[Teaching case]" in a citation. A teaching module already says it's for teaching. */
const citeType = (type: string) => (/^teaching/i.test(type) ? type : "Teaching " + type.toLowerCase());

/** Three published materials like this one: the same discipline first, then the same type, level, and tools. */
function relatedTo(r: Resource, pool: Resource[]) {
  const near = (x: Resource) => (x.d === r.d ? 8 : 0) + (x.type === r.type ? 2 : 0) + (x.level === r.level ? 2 : 0) + x.tools.filter((t) => t !== "Excel" && r.tools.includes(t)).length * 3;
  return pool
    .filter((x) => x.id !== r.id)
    .sort((a, b) => near(b) - near(a) || b.used - a.used || b.added - a.added)
    .slice(0, 3)
    .map((x) => x.id);
}

export interface DetailExtras {
  files?: FileEntry[];
  /** Authors with the title they're listed with, if it isn't in `AUTHORS`. */
  people?: { name: string; inst: string; title?: string }[];
  /** The overview and learning objectives. They're long, so only server pages load them (lib/overviews.ts) and pass them on. */
  overview?: { about: string[]; objectives: string[] };
  /** Not published yet: no link in the citation, and no counts. */
  review?: boolean;
  /** An approved update to a published material. */
  version?: number;
  /** The published materials that Related materials picks from. */
  pool?: Resource[];
}

/** Full resource page content for a material. */
export function detailOf(r: Resource, x: DetailExtras = {}): ResourceDetail {
  const people: { name: string; inst: string; title?: string }[] = x.people?.length ? x.people : peopleFor(r);
  const files = x.files || filesFor(r);
  const open = files.filter((f) => !f.gated);
  const last = people.length - 1;
  const and = (i: number) => (i === last - 1 ? (last > 1 ? ", and " : " and ") : ", ");
  const byline = people.every((p) => p.inst === people[0].inst)
    ? people.map((p, i) => ({ name: p.name, after: i < last ? and(i) : p.inst ? ", " + p.inst : "" }))
    : people.map((p, i) => ({ name: p.name, after: (p.inst ? ", " + p.inst : "") + (i === last ? "" : i === last - 1 ? ", and " : "; ") }));
  const apa = people.map((p) => {
    const w = p.name.trim().split(/\s+/);
    return w.length > 1 ? w[w.length - 1] + ", " + w[0][0] + "." : w[0];
  });
  const month = updatedOn(r).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const year = UNLISTED.find((u) => u.id === r.id)?.year || 2026;
  const versionList = (x.version ? [{ v: "Version " + x.version, date: "October 2026", note: "Updated by the authors." }] : []).concat(VERSIONS[r.id] || [{ v: "Version 1", date: year === 2026 ? month : String(year), note: x.review ? "Submitted for review." : "First published." }]);
  const v = versionList[0].v;
  return {
    id: r.id, d: r.d, discipline: r.discipline, type: r.type, aboutTitle: "About this " + r.type.toLowerCase(),
    title: r.title, summary: r.summary, byline, placeholder: r.placeholder,
    meta: (x.review ? "Submitted " + month : "Updated " + (year === 2026 ? versionList[0].date : year)) + " · " + v + " · " + r.license,
    about: x.overview?.about.length ? x.overview.about : [r.summary], objectives: x.overview?.objectives || [], time: r.time, level: r.level, tested: TESTED[r.id] || "Spring 2026", tools: r.tools,
    authors: people.map((p) => ({ initials: initialsOf(p.name), name: p.name, title: p.title || AUTHORS[p.name]?.title || "", inst: p.inst })),
    files, totalAll: countFiles(files.length) + " · " + totalSize(files), allLabel: files.length === 1 ? "Download the file" : "Download all " + files.length + " files", allMeta: "One ZIP file, " + totalSize(files), publicMeta: countFiles(open.length) + " in one ZIP, " + totalSize(open),
    cite: {
      lead: (apa.length === 1 ? apa[0] : apa.slice(0, -1).join(", ") + ", & " + apa[apa.length - 1]) + ` (${year}). `,
      italic: sentence(r.title),
      tail: ` (${v}) [${citeType(r.type)}]. Teaching Materials Exchange.` + (x.review ? "" : " https://tme.illinois.edu/r/" + r.id.slice(4)),
    },
    citeNote: x.review ? "The link is added when this is published." : undefined,
    license: r.license, downloads: x.review ? 0 : downloadsFor(r), courses: r.used, versions: versionList.length + (versionList.length === 1 ? " version" : " versions"), versionList,
    related: relatedTo(r, x.pool || resources),
  };
}

/** Full resource page content by ID, as the site starts out. Undefined for an unknown ID. */
export function detailFor(id: string): ResourceDetail | undefined {
  const r = recordById(id);
  return r && detailOf(r);
}

export type FilterKey = "disc" | "type" | "level" | "tools" | "inc" | "license";

export interface FilterDef {
  key: FilterKey;
  title: string;
  options: string[];
}

/** Every tool the published materials use, the most used first. */
const TOOLS = (() => {
  const n: Record<string, number> = {};
  resources.concat(unlisted).forEach((r) => r.tools.forEach((t) => (n[t] = (n[t] || 0) + 1)));
  return Object.keys(n).sort((a, b) => n[b] - n[a] || a.localeCompare(b));
})();

/** Browse filters. How many materials each option has is counted from the materials themselves. */
export const filterDefs: FilterDef[] = [
  { key: "disc", title: "Discipline", options: ["Financial accounting", "Audit", "Tax", "Managerial accounting", "Accounting information systems", "Data analytics", "Emerging technology", "Other"] },
  { key: "type", title: "Type", options: ["Case", "Data exercise", "Teaching module"] },
  { key: "level", title: "Course level", options: ["Introductory undergraduate", "Upper undergraduate", "Graduate", "MBA"] },
  { key: "tools", title: "Tools", options: TOOLS },
  { key: "inc", title: "Includes", options: ["Dataset", "Teaching note", "Solution"] },
  { key: "license", title: "License", options: ["CC BY 4.0", "CC BY-NC 4.0", "CC BY-NC-SA 4.0"] },
];

export function matches(r: Resource, key: FilterKey, label: string): boolean {
  switch (key) {
    case "type":
      return r.type === label;
    case "disc":
      return r.disc === label;
    case "level":
      return r.level === label;
    case "tools":
      return r.tools.indexOf(label) > -1;
    case "inc":
      return r.includes.some((i) => i.label === label);
    case "license":
      return r.license === label;
  }
}

export interface Discipline {
  d: DisciplineKey;
  label: string;
  pattern: string;
}

export const disciplines: Discipline[] = (
  [
    ["fin", "Financial accounting", "Bloks"], ["audit", "Audit", "Maze"], ["tax", "Tax", "Trigram"], ["ais", "Accounting information systems", "Metro"],
    ["mgmt", "Managerial accounting", "Weave"], ["data", "Data analytics", "Terrain"], ["emtech", "Emerging technology", "Comet"], ["other", "Other", "Tesserae"],
  ] as [DisciplineKey, string, string][]
).map(([d, label, pattern]) => ({ d, label, pattern }));

export const disciplineByLabel = (label: string) => disciplines.find((x) => x.label === label);

/** A Browse link with one filter applied, such as `filterHref("disc", "Audit")`. */
export const filterHref = (key: FilterKey, label: string) => "/browse?" + new URLSearchParams({ [key]: label }).toString();

/** Words in a discipline line that name a discipline by another name. */
const DISCIPLINE_ALIASES: Record<string, string> = { analytics: "Data analytics" };

/**
 * A discipline line split into its parts, each with the Browse discipline it links to, and the
 * words between them: "Emerging technology and audit" is Emerging technology, " and ", and Audit.
 * A part that isn't a discipline of its own, like Ethics, links to the material's own discipline
 * (`d`), which is Other for Ethics.
 */
export function disciplineParts(line: string, d: DisciplineKey): { text: string; filter?: string }[] {
  const own = disciplines.find((x) => x.d === d)?.label || "Other";
  return line.split(/(\s+and\s+|,\s*)/).map((text, i) => {
    if (i % 2) return { text };
    const key = text.trim().toLowerCase();
    return { text, filter: disciplines.find((x) => x.label.toLowerCase() === key)?.label || DISCIPLINE_ALIASES[key] || own };
  });
}

/** URL for a resource page, matching the citation links (https://tme.illinois.edu/r/0142). */
export const resourceHref = (id: string, params?: Record<string, string | number | boolean | undefined>) => {
  const q = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== false && v !== "") q.set(k, String(v === true ? 1 : v));
  });
  const s = q.toString();
  return "/r/" + id.replace(/^TME-/, "") + (s ? "?" + s : "");
};

/** Turns a route slug ("0142" or "TME-0142") back into a resource ID. */
export const resourceIdFromSlug = (slug: string) => (slug.startsWith("TME-") ? slug : "TME-" + slug);

export const authorSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export const authorHref = (name: string) => "/authors/" + authorSlug(name);

export const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("");

export interface AuthorProfile {
  title: string;
  orcid?: string;
  /** First year contributing. */
  since: number;
}

/**
 * Every author of a published material. Each has a portrait, `author-<slug>.webp`, made by
 * scripts/generate-images.mjs (AUTHORS there has one line per author describing the photo).
 */
export const AUTHORS: Record<string, AuthorProfile> = {
  "Dana Whitfield": { title: "Associate Professor of Accountancy", orcid: "0000-0001-5532-0418", since: 2025 },
  "Marcus Osei": { title: "Clinical Assistant Professor", since: 2025 },
  "Ruth Abernathy": { title: "Professor of Accountancy", since: 2026 },
  "Kenji Sato": { title: "Assistant Professor of Accountancy", since: 2026 },
  "Theo Brandt": { title: "Clinical Professor of Taxation", since: 2025 },
  "Priya Raman": { title: "Assistant Professor of Accountancy", since: 2026 },
  "Jordan Lee": { title: "Lecturer", since: 2026 },
  "Omar Haddad": { title: "Associate Professor of Business Analytics", since: 2026 },
  "Grace Okafor": { title: "Assistant Professor of Accounting", since: 2025 },
  "Martin Duval": { title: "Clinical Professor of Accountancy", since: 2026 },
  "Lena Park": { title: "Assistant Professor of Accounting", since: 2026 },
  "Elena Fischer": { title: "Associate Professor of Accounting", orcid: "0000-0002-7134-5580", since: 2026 },
  "Sam Ortega": { title: "Assistant Professor of Information Systems", since: 2026 },
  "Adaeze Nwosu": { title: "Associate Professor of Accounting", since: 2025 },
  "Henrik Lund": { title: "Professor of Accounting", since: 2025 },
  "Sofia Marquez": { title: "Assistant Professor of Accountancy", since: 2025 },
  "Daniel Cho": { title: "Assistant Professor of Data Analytics", since: 2025 },
  "Fatima Al-Sayed": { title: "Associate Professor of Accounting", since: 2025 },
  "Rebecca Thornton": { title: "Senior Lecturer in Accounting", since: 2025 },
  "Mateo Reyes": { title: "Clinical Assistant Professor of Accountancy", since: 2025 },
  "Mei Zhao": { title: "Assistant Professor of Accounting Information Systems", since: 2025 },
  "Isaac Feldman": { title: "Professor of Taxation", since: 2025 },
  "Nora Byrne": { title: "Lecturer in Accounting", since: 2026 },
  "Kwame Mensah": { title: "Associate Professor of Accountancy", since: 2025 },
  "Arjun Mehta": { title: "Teaching Assistant Professor of Accountancy", since: 2026 },
  "Kofi Asante": { title: "Professor of Accounting", since: 2026 },
  "Beatriz Costa": { title: "Assistant Professor of Data Analytics", since: 2026 },
  "Samuel Whitaker": { title: "Instructor of Accounting", since: 2026 },
  "Ingrid Novak": { title: "Associate Professor of Taxation", since: 2026 },
  "Yuki Hayashi": { title: "Lecturer in Accounting", since: 2026 },
  "Leah Sorensen": { title: "Assistant Professor of Accountancy", since: 2026 },
};

/** The institution an author is listed with on their newest material. */
export function authorInstitution(name: string) {
  const first = allResources()
    .filter((r) => r.authors.split(", ").includes(name))
    .sort((a, b) => b.added - a.added)[0];
  if (!first) return "";
  return peopleFor(first).find((p) => p.name === name)?.inst || first.inst;
}

/** School email domains, for the members' sign-in emails. All but Illinois are fictional. */
const INSTITUTION_DOMAINS: Record<string, string> = {
  "Riverbend State University": "riverbend.edu",
  "Eastmoor University": "eastmoor.edu",
  "Prairie Lakes College": "prairielakes.edu",
  "Northgate State University": "northgate.edu",
  "Kessler College": "kessler.edu",
  "Wrenfield College": "wrenfield.edu",
  "Lakemont University": "lakemont.edu",
  "Halden University": "halden.edu",
  "Bayshore University": "bayshore.edu",
  "Cedar Valley Community College": "cedarvalley.edu",
  "University of Illinois Urbana-Champaign": "illinois.edu",
};

/**
 * Members who aren't authors yet but have a portrait, like the instructors and admins in the admin
 * Users list. Their files are named like the authors' (MEMBERS in scripts/generate-images.mjs).
 * Someone who just signed up and hasn't added one, like Chris Lyle, shows initials.
 */
export const MEMBER_PORTRAITS = new Set(["Alex Kim", "Morgan Blake", "Jordan Noor", "Victor Reyes", "Kai Tanaka", "Aisha Bello", "Daniel Ng", "Sofia Marin", "Noah Patel", "Jamie Morales"]);

/** A person's portrait, or undefined for someone without one (like a co-author typed into a new submission). */
export const authorPhoto = (name: string) => (AUTHORS[name] || MEMBER_PORTRAITS.has(name) ? `/images/author-${authorSlug(name)}.webp` : undefined);

/**
 * When a material was last updated, from its recency rank. The newest ones line up with the
 * decisions in the admin's submissions (lib/admin-data.ts): October 21, 17, 16, 15, and 13, 2026.
 * Before that, one every five days, back to the start of the year.
 */
export function updatedOn(r: Pick<Resource, "added">) {
  const back = r.added > 36 ? 0 : r.added === 36 ? 2 : r.added >= 26 ? 6 + Math.round(((35 - r.added) * 4) / 9) : 10 + Math.round(26 - r.added) * 5;
  return new Date(TODAY.getTime() - back * 86400000);
}

export interface Person {
  key: "priya" | "elena";
  name: string;
  first: string;
  initials: string;
  title: string;
  inst: string;
  email: string;
  orcid: string;
  /** The name on their profile, if they changed it. `name` stays the one their materials are listed under. */
  shown?: string;
}

export const PEOPLE: Record<Person["key"], Person> = {
  priya: { key: "priya", name: "Priya Raman", first: "Priya", initials: "PR", title: "Assistant Professor of Accountancy", inst: "Riverbend State University", email: "praman@riverbend.edu", orcid: "" },
  elena: { key: "elena", name: "Elena Fischer", first: "Elena", initials: "EF", title: "Associate Professor of Accounting", inst: "Prairie Lakes College", email: "efischer@prairielakes.edu", orcid: "0000-0002-7134-5580" },
};

export interface Member {
  name: string;
  title: string;
  inst: string;
  /** The school email they sign in with: first initial and last name, like praman@riverbend.edu. */
  email: string;
}

/**
 * Members of the exchange a contributor can add as a co-author by email. In the prototype, every
 * author is a member. Emails are never shown; a contributor has to know one to find someone.
 */
export const MEMBERS: Member[] = Object.entries(AUTHORS).map(([name, { title }]) => {
  const person = Object.values(PEOPLE).find((p) => p.name === name);
  if (person) return { name, title: person.title, inst: person.inst, email: person.email };
  const inst = authorInstitution(name);
  const parts = name.toLowerCase().split(" ");
  const local = parts[0][0] + parts.slice(1).join("").replace(/[^a-z]/g, "");
  return { name, title, inst, email: `${local}@${INSTITUTION_DOMAINS[inst] || "example.edu"}` };
});

/** Whether a person has an author page: they're an author of something published, unpublished, or in review. */
export const hasAuthorPage = (name: string) => [...resources, ...unlisted].some((r) => r.authors.split(", ").includes(name));

/** The member who signs in with this email, if any. Ignores case and spaces around it. */
export const memberByEmail = (email: string) => {
  const e = email.trim().toLowerCase();
  return MEMBERS.find((m) => m.email === e);
};

export const SITE = {
  name: "Teaching Materials Exchange",
  center: "University of Illinois-Deloitte Foundation Center for Business Emerging Technologies",
  centerUrl: "http://emergingtech.giesbusiness.illinois.edu/",
  deloitteUrl: "https://www.deloitte.com/us/en/about/deloitte-foundation.html",
};
