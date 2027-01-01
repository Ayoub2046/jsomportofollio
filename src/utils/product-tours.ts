import type {
  ProductItem,
  ProjectItem,
  ShowcaseConfig,
  ShowcaseTemplate,
  ShowcaseVisualMode,
} from "./data";
import {
  detectScene3DTheme,
  type ResolvedScene3DTheme,
} from "./isometric-scenes-3d";

export interface ProductFloorModule {
  name: string;
  description: string;
}

export interface ProductFloor {
  code: string; // "G", "1", "2", "3"
  floorLabel: string; // "GROUND FLOOR · ADMISSIONS"
  shortName: string; // "ADMISSIONS"
  title: string;
  summary: string;
  imageUrl?: string;
  modules: ProductFloorModule[];
}

export interface ProductBentoCard {
  title: string;
  description: string;
  tone: "midnight" | "soft" | "tint" | "primary" | "dark";
  wide?: boolean;
}

export interface ProductCalculatorConfig {
  eyebrow: string;
  title: string;
  description: string;
  exampleLabel: string;
  unitLabel: string;
  unitSingular: string;
  defaultQty: number;
  minQty: number;
  maxQty: number;
  step: number;
  unitPrice: number;
  extraFeeLabel: string;
  extraFee: number;
  unitCostLabel: string;
  unitCost: number;
  fixedCostLabel: string;
  fixedCost: number;
  addonLabel?: string;
  addonPrice?: number;
  resultLabel: string;
  footnote: string;
}

export interface ProductWorkflowStep {
  step: string;
  title: string;
  description: string;
}

export interface ProductTeamFeature {
  title: string;
  description: string;
  icon: "users" | "document" | "calendar" | "credit" | "calculator" | "chart";
}

export interface ProductFaqItem {
  question: string;
  answer: string;
}

export interface ProductTourContent {
  slug: string;
  template: ShowcaseTemplate;
  visualMode: ShowcaseVisualMode;
  scene3d: ResolvedScene3DTheme;
  itemType: "product" | "project";
  heroPrefix: string;
  heroHighlight: string;
  heroSubtitle: string;
  dashboardImage: string;
  spotlightImage?: string;
  spotlightDisplayMode?: "screenshot" | "mockup" | "interactive" | "toggle";
  showLiveLink?: boolean;
  spotlightUrl?: string;
  spotlightKpis?: Array<{ label: string; value: string; delta?: string }>;
  adoptionCount: string;
  adoptionLabel: string;
  adoptionDesc: string;
  floors: ProductFloor[];
  bentoHeading: string;
  bentoCards: ProductBentoCard[];
  calculator: ProductCalculatorConfig;
  workflowEyebrow: string;
  workflowTitle: string;
  workflowSubtitle: string;
  workflowSteps: ProductWorkflowStep[];
  teamFeatures: ProductTeamFeature[];
  faqs: ProductFaqItem[];
}

export function slugifyProductName(name: string): string {
  return (
    String(name || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "product"
  );
}

type PresetTour = Omit<
  ProductTourContent,
  "slug" | "itemType" | "dashboardImage" | "visualMode" | "spotlightImage" | "scene3d"
>;

const PRESET_TOURS: Record<string, PresetTour> = {
  "e-madaaris-education-erp": {
    template: "dashboard_cards",
    heroPrefix: "Admissions, classes & fees",
    heroHighlight: "at one desk",
    heroSubtitle:
      "Follow every student from the first enrollment to final report card — with attendance, exams, parent alerts, and tuition billing unified in one platform.",
    adoptionCount: "15+",
    adoptionLabel: "schools & academies use E-Madaaris",
    adoptionDesc:
      "The live school dashboard tracks daily attendance, fee collections, unpaid balances, and exam progress across every campus.",
    floors: [
      {
        code: "G",
        floorLabel: "ADMISSIONS & PARENTS",
        shortName: "ADMISSIONS",
        title: "Welcome every student & family",
        summary:
          "Capture new student applications, assign classrooms, and connect guardians to real-time updates without misplaced paperwork.",
        modules: [
          {
            name: "Online admissions",
            description: "Record each inquiry, guardian contact, documents, and class placement cleanly.",
          },
          {
            name: "Parent portal & alerts",
            description: "Send instant WhatsApp and email notices for attendance, grades, and fees.",
          },
        ],
      },
      {
        code: "1",
        floorLabel: "CLASSES & ATTENDANCE",
        shortName: "ACADEMICS",
        title: "Run every classroom smoothly",
        summary:
          "Manage timetables, subject teachers, daily roll calls, and homework across every branch from one shared record.",
        modules: [
          {
            name: "Daily attendance",
            description: "Teachers mark roll call in seconds and absence notices reach parents right away.",
          },
          {
            name: "Timetables & staff",
            description: "Assign teachers, periods, and subjects with zero scheduling conflicts.",
          },
        ],
      },
      {
        code: "2",
        floorLabel: "EXAMS & GRADING",
        shortName: "EXAMS",
        title: "Publish results without stress",
        summary:
          "Collect subject scores, compute averages and class ranks automatically, and export official branded report cards.",
        modules: [
          {
            name: "Automated gradebooks",
            description: "Calculate midterms, finals, GPA, and subject rankings with zero manual errors.",
          },
          {
            name: "Branded transcripts",
            description: "Print or share official PDF report cards directly with families.",
          },
        ],
      },
      {
        code: "3",
        floorLabel: "FEES & FINANCE",
        shortName: "FINANCE",
        title: "Keep the school's books in order",
        summary:
          "Generate monthly or term tuition invoices, track partial payments, manage payroll, and review campus balances live.",
        modules: [
          {
            name: "Tuition & fee billing",
            description: "Automate recurring student invoices, sibling discounts, and due reminders.",
          },
          {
            name: "Payroll & reports",
            description: "Reconcile teacher salaries, operating bills, and total term collections.",
          },
        ],
      },
    ],
    bentoHeading: "From the first admission to final graduation",
    bentoCards: [
      {
        title: "Enroll students faster",
        description:
          "Register families, assign classes, and print student ID cards from one clean admissions desk.",
        tone: "midnight",
        wide: true,
      },
      {
        title: "Collect fees on time",
        description:
          "Spot paid, partially paid, and overdue accounts instantly and send gentle reminders.",
        tone: "soft",
      },
      {
        title: "Track every classroom",
        description:
          "Monitor daily teacher and student attendance across all grades in real time.",
        tone: "tint",
      },
      {
        title: "Automate exam results",
        description:
          "Teachers enter marks once — E-Madaaris computes rankings and PDF transcripts automatically.",
        tone: "primary",
      },
      {
        title: "Compare branches",
        description:
          "View enrollment, collections, and performance per campus or across the entire academy.",
        tone: "dark",
      },
    ],
    calculator: {
      eyebrow: "TRY AN EXAMPLE",
      title: "What does a school term collect?",
      description:
        "Tuition is $45 per student each month in this example, with optional school bus transport. Adjust the student count to see live billing.",
      exampleLabel: "EXAMPLE TERM · AL-NOOR ACADEMY",
      unitLabel: "students",
      unitSingular: "student",
      defaultQty: 150,
      minQty: 25,
      maxQty: 800,
      step: 25,
      unitPrice: 45,
      extraFeeLabel: "Registration & exam fee",
      extraFee: 400,
      unitCostLabel: "Teacher & campus cost",
      unitCost: 22,
      fixedCostLabel: "Admin & utilities",
      fixedCost: 600,
      addonLabel: "Add bus & portal package, $10 each",
      addonPrice: 10,
      resultLabel: "Monthly net surplus",
      footnote: "Before capital expenses. E-Madaaris tracks every family receipt automatically.",
    },
    workflowEyebrow: "ONE ENROLLMENT",
    workflowTitle: "From registration to report card",
    workflowSubtitle:
      "A new student joins Grade 8A this term. Here is how your registrar, teachers, and finance office work from one shared record.",
    workflowSteps: [
      {
        step: "1",
        title: "Register the student",
        description:
          "The registrar saves guardian details, assigns student ID ST-204, and places them into Grade 8A.",
      },
      {
        step: "2",
        title: "Log attendance & marks",
        description:
          "Teachers record daily classroom attendance and term exam scores directly on the student profile.",
      },
      {
        step: "3",
        title: "Issue receipt & report card",
        description:
          "Finance logs tuition payment while parents receive the official PDF transcript and receipt.",
      },
    ],
    teamFeatures: [
      {
        title: "Student & family profiles",
        description:
          "Keep guardian contacts, sibling links, medical notes, and full academic history organized in one place.",
        icon: "users",
      },
      {
        title: "Exams & transcripts",
        description:
          "Configure custom grading scales, collect subject scores cleanly, and generate printable report cards in bulk.",
        icon: "document",
      },
      {
        title: "Attendance & timetables",
        description:
          "Run daily roll calls, teacher rosters, and instant WhatsApp absence notices effortlessly.",
        icon: "calendar",
      },
      {
        title: "Tuition & fee billing",
        description:
          "Automate monthly invoices, accept partial payments, and track overdue balances cleanly.",
        icon: "credit",
      },
      {
        title: "Staff & payroll ledger",
        description:
          "Manage teacher salaries, deductions, and campus operating bills on the same ledger.",
        icon: "calculator",
      },
      {
        title: "Branches & reports",
        description:
          "Choose from 20+ instant reports on enrollment growth, exam performance, and fee collections.",
        icon: "chart",
      },
    ],
    faqs: [
      {
        question: "Do we have to use every school module right away?",
        answer:
          "No — tell us which departments you want to launch first (such as Admissions, Attendance, and Fee Billing). We configure those cleanly and activate Exams or Payroll whenever you are ready.",
      },
      {
        question: "Can we import our existing student lists from Excel?",
        answer:
          "Yes! Our team imports your student records, classes, parent numbers, and opening fee balances from Excel or CSV so you go live without manual retyping.",
      },
      {
        question: "Does it support multiple branches or campuses?",
        answer:
          "Yes — principals can view reports per campus or across all branches together, while campus staff only see their assigned classes.",
      },
      {
        question: "What happens in a live demo?",
        answer:
          "We walk you through a live school workspace using your own class structure and fee rules on desktop and mobile.",
      },
      {
        question: "Who trains our staff after setup?",
        answer:
          "Jsomtech provides hands-on onboarding for administrators and teachers, plus ongoing support via WhatsApp, phone, and email.",
      },
    ],
  },

  "jsomtech-erp-pos": {
    template: "building_floors",
    heroPrefix: "Your whole business",
    heroHighlight: "under one roof",
    heroSubtitle:
      "Follow each customer from the first enquiry to the final invoice — with your sales, inventory, expenses, and accounts in the same system.",
    adoptionCount: "15+",
    adoptionLabel: "businesses use Jsomtech ERP & POS",
    adoptionDesc:
      "The dashboard starts with the money: what you sold, which invoices are pending, live stock counts, and daily branch profit.",
    floors: [
      {
        code: "G",
        floorLabel: "GROUND FLOOR · CUSTOMERS",
        shortName: "CUSTOMERS",
        title: "Welcome every enquiry",
        summary:
          "Save who got in touch, what they need, and when to follow up so nobody is left waiting for an answer.",
        modules: [
          {
            name: "Lead management",
            description: "Record each enquiry, where it came from, and when to call back.",
          },
          {
            name: "Customer profiles",
            description: "Keep complete order history, credit limits, and balances in one place.",
          },
        ],
      },
      {
        code: "1",
        floorLabel: "FIRST FLOOR · SALES & POS",
        shortName: "SALES",
        title: "Agree the price and close fast",
        summary:
          "Send proposals, price orders cleanly, or process instant barcode POS sales from the exact same customer ledger.",
        modules: [
          {
            name: "Proposals & estimates",
            description: "Price jobs line by line and send professional quotes for fast approval.",
          },
          {
            name: "Multi-branch POS",
            description: "Sell at the counter with barcode scanning, receipt printing, and live stock deduction.",
          },
          {
            name: "Signed contracts",
            description: "Keep customer agreements and billing schedules linked to every account.",
          },
        ],
      },
      {
        code: "2",
        floorLabel: "SECOND FLOOR · INVENTORY & PROJECTS",
        shortName: "INVENTORY",
        title: "Get every order delivered on time",
        summary:
          "Track stock transfers, supplier purchases, tasks, and expenses as they happen so nothing is missed.",
        modules: [
          {
            name: "Stock & warehouse control",
            description: "Monitor reorder alerts, supplier deliveries, and stock quantities per branch.",
          },
          {
            name: "Project & expense tracking",
            description: "Assign owners, deadlines, and record operational costs against every job.",
          },
        ],
      },
      {
        code: "3",
        floorLabel: "THIRD FLOOR · ACCOUNTS & REPORTS",
        shortName: "ACCOUNTS",
        title: "See what you earned in real time",
        summary:
          "Invoice customers, track who still owes, pay suppliers on time, and check real profit without retyping figures.",
        modules: [
          {
            name: "Invoices & payments",
            description: "Bill customers and see unpaid, partially paid, or overdue balances clearly.",
          },
          {
            name: "Bookkeeping & payroll",
            description: "Keep journals, vendor ledgers, and staff payroll reconciled automatically.",
          },
        ],
      },
    ],
    bentoHeading: "From the first offer to the final figures",
    bentoCards: [
      {
        title: "Win the work",
        description:
          "Send the proposal, price the order, and get it approved — all from one customer record.",
        tone: "midnight",
        wide: true,
      },
      {
        title: "Get paid faster",
        description:
          "See which invoices are unpaid, partly paid, or overdue, and follow up on those first.",
        tone: "soft",
      },
      {
        title: "Finish on time",
        description:
          "Everyone on your team sees their assigned stock tasks, orders, and deadlines clearly.",
        tone: "tint",
      },
      {
        title: "Control your costs",
        description:
          "Record each supplier bill and expense with what it was for so nothing slips through.",
        tone: "primary",
      },
      {
        title: "Know your profit",
        description:
          "Reports pull directly from live invoices and expenses, so you never add figures twice.",
        tone: "dark",
      },
    ],
    calculator: {
      eyebrow: "TRY AN EXAMPLE",
      title: "What did the order earn?",
      description:
        "A client orders units at $120 each (costing $80 per unit) with optional express installation. Adjust the quantity to see profit update live.",
      exampleLabel: "EXAMPLE SALE · RETAIL CLIENT",
      unitLabel: "units",
      unitSingular: "unit",
      defaultQty: 4,
      minQty: 1,
      maxQty: 50,
      step: 1,
      unitPrice: 120,
      extraFeeLabel: "Delivery fee",
      extraFee: 20,
      unitCostLabel: "Cost of goods",
      unitCost: 80,
      fixedCostLabel: "Delivery cost",
      fixedCost: 20,
      addonLabel: "Add installation service, $25 each",
      addonPrice: 25,
      resultLabel: "Gross profit",
      footnote: "Before overhead costs such as salaries and rent.",
    },
    workflowEyebrow: "PURCHASING & INVENTORY",
    workflowTitle: "From supplier to stockroom",
    workflowSubtitle:
      "When stock runs low, purchasing, accounts, and warehouse staff complete the replenishment in three connected steps.",
    workflowSteps: [
      {
        step: "1",
        title: "Approve the purchase order",
        description:
          "The buyer opens PO-024, confirms vendor pricing and quantities, and submits for approval.",
      },
      {
        step: "2",
        title: "Verify the vendor bill",
        description:
          "Accounts matches PO-024 against the supplier invoice so every charge is verified automatically.",
      },
      {
        step: "3",
        title: "Update branch inventory",
        description:
          "Warehouse staff confirm delivery and live stock counts update immediately across all POS counters.",
      },
    ],
    teamFeatures: [
      {
        title: "Customer relationships",
        description:
          "Save contact details with every enquiry so any colleague can pick up the conversation cleanly.",
        icon: "users",
      },
      {
        title: "Proposals & estimates",
        description:
          "Describe scope, price items cleanly, and see which quotes customers accepted.",
        icon: "document",
      },
      {
        title: "Multi-branch POS & stock",
        description:
          "Run fast cashier checkouts, track warehouse transfers, and get low-stock alerts.",
        icon: "calendar",
      },
      {
        title: "Invoices & payments",
        description:
          "Issue branded invoices, track partial payments, and stay ahead of overdue accounts.",
        icon: "credit",
      },
      {
        title: "Vendors & expenses",
        description:
          "Log supplier bills, transport, and staff payroll with transparent balance tracking.",
        icon: "calculator",
      },
      {
        title: "Branches & reports",
        description:
          "Compare daily sales, profit & loss, and stock value across every branch instantly.",
        icon: "chart",
      },
    ],
    faqs: [
      {
        question: "Do we have to use every ERP module on day one?",
        answer:
          "No — start with POS, Inventory, and Invoicing, and turn on HR, Payroll, or Projects whenever your team expands.",
      },
      {
        question: "Does it work across multiple shop branches?",
        answer:
          "Yes — manage separate stockrooms and cash drawers per branch while seeing consolidated profit on one executive dashboard.",
      },
      {
        question: "Can we import our existing products and prices?",
        answer:
          "Yes, we import your full product catalog, barcodes, suppliers, and opening stock directly from Excel.",
      },
      {
        question: "What happens during a demo?",
        answer:
          "We walk you through a sample POS sale, warehouse stock update, invoice, and profit summary live.",
      },
    ],
  },

  "medicore-hospital-clinic": {
    template: "dashboard_cards",
    heroPrefix: "One patient record",
    heroHighlight: "on every floor",
    heroSubtitle:
      "Connect reception, doctors, laboratory, pharmacy, and billing in one clinical workspace — so every clinician sees the right history immediately.",
    adoptionCount: "8+",
    adoptionLabel: "clinics & medical centers use MediCore",
    adoptionDesc:
      "The clinical control panel shows waiting queues, lab statuses, pharmacy stock alerts, and daily patient billing at a glance.",
    floors: [
      {
        code: "G",
        floorLabel: "RECEPTION & TRIAGE",
        shortName: "RECEPTION",
        title: "Check patients in without queues",
        summary:
          "Register new or returning patients, record vitals, and route appointments straight to the right doctor.",
        modules: [
          {
            name: "Patient registration",
            description: "Instant ID lookup, visit history, and emergency contact details.",
          },
          {
            name: "Doctor queue & triage",
            description: "Manage consultation slots, vitals intake, and live waiting status.",
          },
        ],
      },
      {
        code: "1",
        floorLabel: "CONSULTATION & EMR",
        shortName: "CLINICAL",
        title: "Complete history on one screen",
        summary:
          "Doctors view allergies, past diagnoses, lab reports, and write digital prescriptions without paper files.",
        modules: [
          {
            name: "Electronic Medical Records",
            description: "Structured SOAP notes, diagnosis codes, and follow-up plans.",
          },
          {
            name: "Digital prescriptions",
            description: "Send medication orders directly to the in-house pharmacy counter.",
          },
        ],
      },
      {
        code: "2",
        floorLabel: "LAB & PHARMACY",
        shortName: "PHARMACY",
        title: "Dispense accurately & track expiry",
        summary:
          "Receive doctor lab requests and prescriptions live, publish test results cleanly, and prevent expired stock.",
        modules: [
          {
            name: "Laboratory workflow",
            description: "Log sample collection, verify test panels, and attach results to the EMR.",
          },
          {
            name: "Pharmacy inventory",
            description: "Batch tracking, low-stock warnings, and expiry alerts per medicine.",
          },
        ],
      },
      {
        code: "3",
        floorLabel: "BILLING & INSURANCE",
        shortName: "BILLING",
        title: "Transparent invoices & claims",
        summary:
          "Combine consultation, lab, and pharmacy items onto one clean patient receipt or corporate insurance claim.",
        modules: [
          {
            name: "Unified clinical billing",
            description: "Auto-collect fees from every department without manual re-entry.",
          },
          {
            name: "Clinic revenue reports",
            description: "Track daily collections, doctor commissions, and pharmacy margins.",
          },
        ],
      },
    ],
    bentoHeading: "From reception intake to pharmacy handover",
    bentoCards: [
      {
        title: "Zero paper folders",
        description:
          "Pull up any patient's visits, lab panels, and prescriptions in seconds from any department.",
        tone: "midnight",
        wide: true,
      },
      {
        title: "Faster lab turnaround",
        description:
          "Doctors receive lab results directly on the patient chart the moment they are approved.",
        tone: "soft",
      },
      {
        title: "Safe pharmacy stock",
        description:
          "Monitor batch expiry dates and reorder thresholds before essential medicines run out.",
        tone: "tint",
      },
      {
        title: "Stop billing leaks",
        description:
          "Every test, consultation, and dispensed item flows automatically onto the final invoice.",
        tone: "primary",
      },
      {
        title: "Department analytics",
        description:
          "Compare patient flow, top medicines, and daily clinic earnings in real time.",
        tone: "dark",
      },
    ],
    calculator: {
      eyebrow: "TRY AN EXAMPLE",
      title: "What does a clinic day bill?",
      description:
        "Average outpatient consultation & pharmacy bill is $35 per visit in this example, with optional lab panel add-on. Adjust daily visits to preview.",
      exampleLabel: "EXAMPLE CLINIC DAY · MEDICORE",
      unitLabel: "patient visits",
      unitSingular: "visit",
      defaultQty: 45,
      minQty: 10,
      maxQty: 300,
      step: 5,
      unitPrice: 35,
      extraFeeLabel: "Emergency & procedures",
      extraFee: 180,
      unitCostLabel: "Consumables & medicine cost",
      unitCost: 14,
      fixedCostLabel: "Daily shift & lab overhead",
      fixedCost: 220,
      addonLabel: "Include rapid lab panel, $15 each",
      addonPrice: 15,
      resultLabel: "Estimated daily clinic net",
      footnote: "MediCore reconciles reception, lab, and pharmacy totals automatically.",
    },
    workflowEyebrow: "ONE PATIENT VISIT",
    workflowTitle: "From check-in to prescription",
    workflowSubtitle:
      "A patient arrives for a consultation. Three clinical departments collaborate seamlessly on one shared chart.",
    workflowSteps: [
      {
        step: "1",
        title: "Check in & record vitals",
        description:
          "Reception opens patient PT-408, logs blood pressure and temperature, and queues them for Dr. Halima.",
      },
      {
        step: "2",
        title: "Diagnose & order tests",
        description:
          "The doctor reviews history, requests a lab test, and issues a digital prescription straight to Pharmacy.",
      },
      {
        step: "3",
        title: "Dispense & settle receipt",
        description:
          "Pharmacy dispenses exact dosage while billing prints one combined receipt covering the entire visit.",
      },
    ],
    teamFeatures: [
      {
        title: "Patient EMR & history",
        description:
          "Complete timeline of visits, allergies, vitals, diagnoses, and uploaded scans.",
        icon: "users",
      },
      {
        title: "Lab test management",
        description:
          "Standardized test templates, reference ranges, and printable lab reports.",
        icon: "document",
      },
      {
        title: "Doctor scheduling",
        description:
          "Manage shifts, outpatient bookings, and SMS/WhatsApp appointment reminders.",
        icon: "calendar",
      },
      {
        title: "Unified patient billing",
        description:
          "Single invoice across consultation, lab, ward, and pharmacy with insurance support.",
        icon: "credit",
      },
      {
        title: "Pharmacy stock control",
        description:
          "Track batch numbers, expiry dates, supplier bills, and dispensing logs.",
        icon: "calculator",
      },
      {
        title: "Medical & finance reports",
        description:
          "Daily cash summaries, doctor payouts, and department utilization metrics.",
        icon: "chart",
      },
    ],
    faqs: [
      {
        question: "Is patient medical data kept private and role-restricted?",
        answer:
          "Yes — receptionists, doctors, lab technicians, pharmacists, and cashiers each have strict role-based permissions.",
      },
      {
        question: "Can MediCore connect our separate pharmacy and lab desks?",
        answer:
          "Yes, prescriptions and lab orders move digitally between rooms in real time so patients never carry loose slips.",
      },
      {
        question: "Does it support printed barcodes and thermal receipts?",
        answer:
          "Yes — MediCore prints patient cards, lab labels, prescription instructions, and thermal receipts cleanly.",
      },
      {
        question: "How fast can we launch MediCore at our clinic?",
        answer:
          "Most clinics go live in under two weeks, including medicine catalog import and hands-on staff training.",
      },
    ],
  },

  "hoyflow-property-rental": {
    template: "dashboard_cards",
    heroPrefix: "Know who lives where",
    heroHighlight: "and who has paid",
    heroSubtitle:
      "Manage residential apartments, commercial units, tenant leases, maintenance tickets, and automated monthly rent statements in one cloud platform.",
    adoptionCount: "12+",
    adoptionLabel: "property managers & estates use HoyFlow",
    adoptionDesc:
      "See occupancy rates, monthly rent collected, overdue leases, and open maintenance jobs across all buildings live.",
    floors: [
      {
        code: "G",
        floorLabel: "PROPERTIES & UNITS",
        shortName: "UNITS",
        title: "Map every building & unit clearly",
        summary:
          "Organize residential apartments, shops, and offices with clear vacant/occupied status and unit amenities.",
        modules: [
          {
            name: "Building & unit directory",
            description: "Track floor numbers, rent rates, deposits, and meter numbers cleanly.",
          },
          {
            name: "Vacancy overview",
            description: "Know immediately which units are ready to lease and which leases expire soon.",
          },
        ],
      },
      {
        code: "1",
        floorLabel: "TENANTS & LEASES",
        shortName: "LEASES",
        title: "Keep every contract organized",
        summary:
          "Store signed agreements, ID documents, security deposits, and automatic renewal reminders per tenant.",
        modules: [
          {
            name: "Digital lease records",
            description: "Track start dates, renewal windows, deposits, and guarantor details.",
          },
          {
            name: "Tenant onboarding",
            description: "Issue move-in checklists and welcome notices via WhatsApp or email.",
          },
        ],
      },
      {
        code: "2",
        floorLabel: "RENT & UTILITIES",
        shortName: "RENT",
        title: "Automate monthly rent billing",
        summary:
          "Generate monthly rent & utility invoices automatically, send due alerts, and issue digital payment receipts.",
        modules: [
          {
            name: "Automated rent invoices",
            description: "Create recurring monthly bills with water, electricity, or service fees.",
          },
          {
            name: "Arrears tracking",
            description: "Highlight overdue balances immediately so collections stay healthy.",
          },
        ],
      },
      {
        code: "3",
        floorLabel: "MAINTENANCE & OWNERS",
        shortName: "OWNERS",
        title: "Transparent landlord statements",
        summary:
          "Log repairs against specific units, deduct approved expenses, and share clean monthly payout statements with property owners.",
        modules: [
          {
            name: "Maintenance tickets",
            description: "Assign technicians, log repair costs, and notify tenants when completed.",
          },
          {
            name: "Owner payout reports",
            description: "Calculate management commissions and generate landlord PDF statements.",
          },
        ],
      },
    ],
    bentoHeading: "From empty unit to settled monthly rent",
    bentoCards: [
      {
        title: "Eliminate rent spreadsheets",
        description:
          "Every building, tenant lease, and monthly receipt lives in one searchable portfolio hub.",
        tone: "midnight",
        wide: true,
      },
      {
        title: "Collect rent on time",
        description:
          "Automated reminders notify tenants before due dates and flag overdue balances cleanly.",
        tone: "soft",
      },
      {
        title: "Track repairs cleanly",
        description:
          "Record plumbing, electrical, and upkeep tickets with contractor receipts per unit.",
        tone: "tint",
      },
      {
        title: "Pay landlords accurately",
        description:
          "Auto-compute management fees and generate monthly owner statements in one click.",
        tone: "primary",
      },
      {
        title: "Compare buildings",
        description:
          "Monitor occupancy rate and net rental yield across your entire real estate portfolio.",
        tone: "dark",
      },
    ],
    calculator: {
      eyebrow: "TRY AN EXAMPLE",
      title: "What does a building yield monthly?",
      description:
        "Each apartment leases at $320/month in this example with optional service & utility bundle. Adjust occupied units to see monthly portfolio yield.",
      exampleLabel: "EXAMPLE BUILDING · HOYFLOW",
      unitLabel: "rented units",
      unitSingular: "unit",
      defaultQty: 18,
      minQty: 4,
      maxQty: 120,
      step: 2,
      unitPrice: 320,
      extraFeeLabel: "Parking & facility fees",
      extraFee: 240,
      unitCostLabel: "Upkeep & caretaker reserve",
      unitCost: 35,
      fixedCostLabel: "Building security & power",
      fixedCost: 450,
      addonLabel: "Add utility & service fee, $25 per unit",
      addonPrice: 25,
      resultLabel: "Monthly net landlord payout",
      footnote: "HoyFlow calculates every tenant balance, repair deduction, and owner share live.",
    },
    workflowEyebrow: "ONE LEASE CYCLE",
    workflowTitle: "From tenant move-in to owner statement",
    workflowSubtitle:
      "When a tenant signs for Apartment 204, leasing, billing, and owner accounting stay completely synchronized.",
    workflowSteps: [
      {
        step: "1",
        title: "Sign lease & deposit",
        description:
          "Agent registers Tenant TN-104 for Unit 204, records the security deposit, and sets the 1st as due date.",
      },
      {
        step: "2",
        title: "Auto-bill monthly rent",
        description:
          "HoyFlow generates the monthly rent + service invoice and sends a clean reminder via WhatsApp.",
      },
      {
        step: "3",
        title: "Issue receipt & owner payout",
        description:
          "Rent is logged, the tenant receives a PDF receipt, and the landlord's monthly statement updates automatically.",
      },
    ],
    teamFeatures: [
      {
        title: "Buildings & units",
        description:
          "Track apartments, commercial shops, rent rates, deposits, and live occupancy.",
        icon: "users",
      },
      {
        title: "Leases & renewals",
        description:
          "Store digital contracts, tenant IDs, and get alerts before leases expire.",
        icon: "document",
      },
      {
        title: "Maintenance scheduling",
        description:
          "Track repair requests, technician assignments, and unit maintenance history.",
        icon: "calendar",
      },
      {
        title: "Automated rent billing",
        description:
          "Generate monthly invoices, log partial payments, and track overdue arrears cleanly.",
        icon: "credit",
      },
      {
        title: "Owner commissions",
        description:
          "Separate agency fees, repair costs, and net landlord payouts automatically.",
        icon: "calculator",
      },
      {
        title: "Portfolio analytics",
        description:
          "Occupancy trends, collection rates, and building-by-building income reports.",
        icon: "chart",
      },
    ],
    faqs: [
      {
        question: "Can we manage properties belonging to different landlords?",
        answer:
          "Yes — HoyFlow supports unlimited owners and generates separate monthly income and expense statements for each landlord.",
      },
      {
        question: "Can we add water, electricity, or garbage fees to rent bills?",
        answer:
          "Yes! Add fixed service charges or variable utility readings directly onto each tenant's monthly invoice.",
      },
      {
        question: "Does it handle commercial shops as well as apartments?",
        answer:
          "Absolutely — manage residential flats, villas, office suites, and retail plazas in one workspace.",
      },
      {
        question: "How do we get a walkthrough?",
        answer:
          "Click 'Ask for a demo' or message us on WhatsApp and we'll demo HoyFlow using a sample building matching yours.",
      },
    ],
  },

  // --- UNIQUE PRESETS FOR PORTFOLIO PROJECTS ---
  "jsomtech-commerce-suite": {
    template: "dashboard_cards",
    heroPrefix: "Storefront, orders & stock",
    heroHighlight: "built to convert",
    heroSubtitle:
      "A high-speed full-stack e-commerce platform uniting mobile storefront checkout, live warehouse stock control, and multi-channel order tracking.",
    adoptionCount: "2.4x",
    adoptionLabel: "faster checkout & order fulfillment",
    adoptionDesc:
      "Real-time inventory sync eliminates overselling while instant WhatsApp and email order receipts build buyer trust.",
    floors: [
      {
        code: "G",
        floorLabel: "STOREFRONT & CATALOG",
        shortName: "STOREFRONT",
        title: "Fast browsing on every phone",
        summary:
          "Sub-second product filtering, variant selection, and crisp galleries designed to turn mobile visitors into buyers.",
        modules: [
          { name: "Smart product catalog", description: "Categories, sizes, colors, and instant search filtering." },
          { name: "Mobile-first cart", description: "Streamlined one-page checkout with delivery zone calculation." },
        ],
      },
      {
        code: "1",
        floorLabel: "ORDERS & DISPATCH",
        shortName: "ORDERS",
        title: "Track every order from click to door",
        summary:
          "Staff see paid orders immediately, pack items accurately, and update delivery status with live buyer alerts.",
        modules: [
          { name: "Live order queue", description: "Pending, packed, dispatched, and delivered status stages." },
          { name: "WhatsApp order alerts", description: "Automatic customer confirmation and courier updates." },
        ],
      },
      {
        code: "2",
        floorLabel: "STOCK & SUPPLIERS",
        shortName: "INVENTORY",
        title: "Never oversell an out-of-stock item",
        summary:
          "Every completed checkout deducts live stock immediately across storefront and retail branches.",
        modules: [
          { name: "Real-time stock sync", description: "Instant low-stock warnings and SKU barcode control." },
          { name: "Restock logs", description: "Track supplier batches and unit purchase costs cleanly." },
        ],
      },
      {
        code: "3",
        floorLabel: "SALES & ANALYTICS",
        shortName: "ANALYTICS",
        title: "Know which products drive profit",
        summary:
          "Visual dashboards reveal daily revenue, top-selling SKUs, conversion trends, and customer repeat rate.",
        modules: [
          { name: "Revenue dashboard", description: "Daily, weekly, and monthly net margin reporting." },
          { name: "Customer cohorts", description: "Spot VIP repeat buyers and send targeted offers." },
        ],
      },
    ],
    bentoHeading: "Engineered for high-converting online retail",
    bentoCards: [
      {
        title: "Instant mobile storefront",
        description: "Engineered with compressed WebP media and clean UX for effortless shopping on any connection.",
        tone: "midnight",
        wide: true,
      },
      {
        title: "Zero manual stock counts",
        description: "Storefront quantities sync live with your warehouse the second an order is placed.",
        tone: "soft",
      },
      {
        title: "One-click order receipts",
        description: "Buyers receive instant invoice summaries via email and WhatsApp automatically.",
        tone: "tint",
      },
      {
        title: "Role-based staff admin",
        description: "Separate permissions for product managers, dispatch staff, and store owners.",
        tone: "primary",
      },
      {
        title: "Built-in technical SEO",
        description: "Structured product schemas help your catalog rank organically on Google.",
        tone: "dark",
      },
    ],
    calculator: {
      eyebrow: "LIVE STORE SIMULATION",
      title: "Estimate daily online store profit",
      description:
        "Average basket value is $48 in this sample storefront with optional express courier delivery. Adjust daily orders to preview revenue.",
      exampleLabel: "SAMPLE STOREFRONT · DAILY VOLUME",
      unitLabel: "daily orders",
      unitSingular: "order",
      defaultQty: 25,
      minQty: 5,
      maxQty: 200,
      step: 5,
      unitPrice: 48,
      extraFeeLabel: "Gift & packaging add-ons",
      extraFee: 60,
      unitCostLabel: "Product wholesale cost",
      unitCost: 26,
      fixedCostLabel: "Daily ads & hosting",
      fixedCost: 85,
      addonLabel: "Include express courier fee, $6 per order",
      addonPrice: 6,
      resultLabel: "Estimated daily net profit",
      footnote: "Jsomtech Commerce Suite tracks every SKU cost, courier fee, and discount live.",
    },
    workflowEyebrow: "CUSTOMER ORDER JOURNEY",
    workflowTitle: "From product click to doorstep delivery",
    workflowSubtitle:
      "Every online order flows automatically from checkout to dispatch and accounting with zero manual copy-paste.",
    workflowSteps: [
      {
        step: "1",
        title: "Buyer places order",
        description: "Customer selects items on mobile, confirms delivery address, and receives Order #JS-842 instantly.",
      },
      {
        step: "2",
        title: "Warehouse packs & scans",
        description: "Stock deducts automatically while staff print the packing slip and assign a delivery rider.",
      },
      {
        step: "3",
        title: "Delivered & reconciled",
        description: "Rider marks delivery complete and daily revenue + gross margin update on the executive dashboard.",
      },
    ],
    teamFeatures: [
      { title: "Product & variant CMS", description: "Upload photos, sizes, prices, and flash discounts anytime.", icon: "users" },
      { title: "Branded PDF invoices", description: "Auto-generated customer receipts and packing labels.", icon: "document" },
      { title: "Delivery zone scheduling", description: "Manage local rider batches and pickup slots.", icon: "calendar" },
      { title: "Flexible payments", description: "Support mobile money, cards, bank transfer, or cash on delivery.", icon: "credit" },
      { title: "COGS & margin tracking", description: "Monitor wholesale cost against net sale price per SKU.", icon: "calculator" },
      { title: "Growth analytics", description: "Track top sellers, conversion rate, and monthly sales charts.", icon: "chart" },
    ],
    faqs: [
      {
        question: "Can Jsomtech build a custom storefront tailored to our brand?",
        answer: "Yes — every storefront is custom-designed around your brand identity, product types, and local payment methods.",
      },
      {
        question: "Can we manage products and orders ourselves without a developer?",
        answer: "Absolutely! You get a clean Admin CMS to upload products, adjust prices, run promos, and process orders from phone or laptop.",
      },
      {
        question: "Does it integrate with WhatsApp notifications?",
        answer: "Yes — both your fulfillment team and your customers can receive instant order updates.",
      },
    ],
  },

  "pulse-marketing-crm": {
    template: "dashboard_cards",
    heroPrefix: "Leads, campaigns & deals",
    heroHighlight: "in one live pipeline",
    heroSubtitle:
      "A custom SaaS CRM dashboard engineered for sales and digital marketing teams to capture inbound leads, score opportunities, and track ROI.",
    adoptionCount: "98%",
    adoptionLabel: "faster lead response time for sales teams",
    adoptionDesc:
      "Every website form, WhatsApp inquiry, and ad campaign lands in one structured pipeline with automatic follow-up reminders.",
    floors: [
      {
        code: "G",
        floorLabel: "LEAD CAPTURE",
        shortName: "CAPTURE",
        title: "Capture every inquiry automatically",
        summary: "Sync website forms, landing pages, and ad leads straight into your team inbox with source attribution.",
        modules: [
          { name: "Omnichannel lead intake", description: "Zero lost leads across web forms, email, and WhatsApp." },
          { name: "Auto-tagging & routing", description: "Assign leads to the right account rep automatically." },
        ],
      },
      {
        code: "1",
        floorLabel: "PIPELINE STAGES",
        shortName: "PIPELINE",
        title: "Move deals cleanly to closed-won",
        summary: "Visual deal boards show who needs a call today, which proposals are pending, and projected monthly revenue.",
        modules: [
          { name: "Stage tracking", description: "New, Qualified, Proposal Sent, Negotiation, and Won stages." },
          { name: "Follow-up reminders", description: "Never miss a promised callback or proposal check-in." },
        ],
      },
      {
        code: "2",
        floorLabel: "CAMPAIGN ROI",
        shortName: "CAMPAIGNS",
        title: "Measure what actually converts",
        summary: "Tie closed deals back to the exact social campaign, SEO page, or referral channel that brought them in.",
        modules: [
          { name: "Channel attribution", description: "Compare cost-per-lead and revenue across every campaign." },
          { name: "Client reporting", description: "Share transparent live performance summaries with stakeholders." },
        ],
      },
      {
        code: "3",
        floorLabel: "TEAM PERFORMANCE",
        shortName: "REPORTS",
        title: "Forecast revenue with confidence",
        summary: "Track win rates, average deal size, and monthly pipeline velocity across your entire growth team.",
        modules: [
          { name: "Win-rate insights", description: "Identify bottlenecks and coach reps with real data." },
          { name: "Automated digests", description: "Weekly executive pipeline summaries delivered cleanly." },
        ],
      },
    ],
    bentoHeading: "Turn marketing clicks into predictable revenue",
    bentoCards: [
      { title: "One unified sales inbox", description: "Stop hunting through scattered emails and spreadsheets to find prospect history.", tone: "midnight", wide: true },
      { title: "Instant lead alerts", description: "Notify account managers seconds after a high-intent visitor submits a form.", tone: "soft" },
      { title: "Visual deal forecasting", description: "Know your weighted pipeline value for the current month at a glance.", tone: "tint" },
      { title: "True campaign ROI", description: "Double down on ads and content that close paying clients — not vanity clicks.", tone: "primary" },
      { title: "Custom team permissions", description: "Keep client data organized with secure role access and full audit logs.", tone: "dark" },
    ],
    calculator: {
      eyebrow: "PIPELINE ROI EXAMPLE",
      title: "Project your monthly closed revenue",
      description:
        "Average closed client retainer is $650/month in this sample pipeline. Adjust monthly closed deals to estimate recurring agency revenue.",
      exampleLabel: "SAMPLE PIPELINE · MONTHLY RETAINERS",
      unitLabel: "active retainers",
      unitSingular: "retainer",
      defaultQty: 12,
      minQty: 2,
      maxQty: 80,
      step: 2,
      unitPrice: 650,
      extraFeeLabel: "Onboarding & strategy fees",
      extraFee: 900,
      unitCostLabel: "Delivery & media cost",
      unitCost: 220,
      fixedCostLabel: "Tools & platform overhead",
      fixedCost: 400,
      addonLabel: "Add SEO & content retainer, $180 each",
      addonPrice: 180,
      resultLabel: "Projected monthly net",
      footnote: "Pulse CRM updates forecasted recurring revenue automatically as deals close.",
    },
    workflowEyebrow: "FROM CLICK TO SIGNED CLIENT",
    workflowTitle: "How every lead moves through Pulse",
    workflowSubtitle: "Marketing, sales, and account delivery share one live customer timeline from day one.",
    workflowSteps: [
      { step: "1", title: "Lead submits inquiry", description: "Prospect fills a landing page form; Pulse logs source campaign and alerts the rep." },
      { step: "2", title: "Proposal & follow-up", description: "Sales sends a tailored quote and tracks client feedback right on the deal card." },
      { step: "3", title: "Deal won & onboarded", description: "Revenue updates automatically and the delivery team receives the full project brief." },
    ],
    teamFeatures: [
      { title: "Contact & company CRM", description: "Centralized directory of leads, decision-makers, and notes.", icon: "users" },
      { title: "Quote & brief tracker", description: "Attach scopes, proposals, and signed milestones cleanly.", icon: "document" },
      { title: "Task & call reminders", description: "Daily follow-up queues so hot leads never go cold.", icon: "calendar" },
      { title: "Retainer billing status", description: "Track active contracts, renewals, and payment milestones.", icon: "credit" },
      { title: "Ad spend & ROI ledger", description: "Compare campaign budgets directly against won deals.", icon: "calculator" },
      { title: "Executive CRM reports", description: "Conversion funnels, response speed, and rep scorecards.", icon: "chart" },
    ],
    faqs: [
      { question: "Can we customize the pipeline stages to match our sales process?", answer: "Yes! Every stage name, lead source tag, and custom field is tailored around how your team sells." },
      { question: "Can it connect directly to our website contact forms?", answer: "Yes — leads submit directly into Supabase and trigger immediate email/WhatsApp alerts." },
      { question: "How long does a custom CRM build take?", answer: "Typically 3 to 5 weeks from discovery wireframe to live team onboarding." },
    ],
  },

  "nova-brand-growth-portal": {
    template: "visual_showcase",
    heroPrefix: "Brand identity & web portal",
    heroHighlight: "engineered for 99+ speed",
    heroSubtitle:
      "A complete brand refresh, visual design system, and SEO-first web architecture crafted to elevate authority and drive organic leads.",
    adoptionCount: "99+",
    adoptionLabel: "Lighthouse speed & SEO performance score",
    adoptionDesc:
      "Paired a bold new visual identity with lightning-fast static delivery, structured metadata, and conversion-focused landing flows.",
    floors: [
      {
        code: "G",
        floorLabel: "DISCOVERY & STRATEGY",
        shortName: "STRATEGY",
        title: "Clarify positioning & audience",
        summary: "Audited competitor messaging, defined brand voice, and mapped high-intent customer journeys.",
        modules: [
          { name: "Brand positioning", description: "Clear value proposition tailored to decision-makers." },
          { name: "SEO keyword map", description: "Structured page architecture targeting commercial search terms." },
        ],
      },
      {
        code: "1",
        floorLabel: "VISUAL IDENTITY",
        shortName: "IDENTITY",
        title: "Cohesive design system across touchpoints",
        summary: "Crafted typography hierarchy, color tokens, social templates, and interactive UI components.",
        modules: [
          { name: "Brand style guide", description: "Logo usage, color palette, typography, and iconography." },
          { name: "Marketing collateral", description: "Campaign banners, decks, and social media launch visuals." },
        ],
      },
      {
        code: "2",
        floorLabel: "WEB ENGINEERING",
        shortName: "ENGINEERING",
        title: "Sub-second responsive web experience",
        summary: "Built a clean, animated web portal with dark/light modes, accessible markup, and live CMS editing.",
        modules: [
          { name: "Responsive UI/UX", description: "Pixel-crisp layouts tested across desktop, tablet, and mobile." },
          { name: "Admin CMS control", description: "Client team updates pages, articles, and galleries effortlessly." },
        ],
      },
      {
        code: "3",
        floorLabel: "LAUNCH & GROWTH",
        shortName: "GROWTH",
        title: "Measurable organic traffic & inquiries",
        summary: "Deployed with full analytics, Schema.org metadata, and direct email + WhatsApp lead funnels.",
        modules: [
          { name: "Technical SEO", description: "Clean sitemaps, OpenGraph tags, and zero layout shift." },
          { name: "Lead conversion", description: "High-visibility CTAs increasing monthly qualified inquiries." },
        ],
      },
    ],
    bentoHeading: "Deliverables crafted for lasting brand impact",
    bentoCards: [
      { title: "Distinctive brand system", description: "Consistent visual language across web, social, and client presentations.", tone: "midnight", wide: true },
      { title: "99+ Core Web Vitals", description: "Instant page transitions and optimized WebP imagery on every device.", tone: "soft" },
      { title: "Search-ready architecture", description: "Built-in technical SEO that ranks organically from week one.", tone: "tint" },
      { title: "Self-editable CMS", description: "Zero developer bottlenecks when publishing new work or announcements.", tone: "primary" },
      { title: "Higher visitor conversion", description: "Clear messaging and one-tap inquiry channels turn readers into leads.", tone: "dark" },
    ],
    calculator: {
      eyebrow: "GROWTH IMPACT",
      title: "Estimate organic lead growth",
      description:
        "See how higher search visibility and a 4% conversion rate turn monthly visitors into qualified sales conversations.",
      exampleLabel: "GROWTH MODEL · ORGANIC FUNNEL",
      unitLabel: "monthly leads",
      unitSingular: "lead",
      defaultQty: 30,
      minQty: 5,
      maxQty: 200,
      step: 5,
      unitPrice: 280,
      extraFeeLabel: "Upsell & referral value",
      extraFee: 400,
      unitCostLabel: "Fulfillment cost",
      unitCost: 90,
      fixedCostLabel: "Monthly content upkeep",
      fixedCost: 250,
      addonLabel: "Add monthly SEO & SMM growth, $120/unit",
      addonPrice: 120,
      resultLabel: "Estimated monthly value",
      footnote: "Fast, conversion-focused websites compound in value every month.",
    },
    workflowEyebrow: "OUR CREATIVE PROCESS",
    workflowTitle: "From brand audit to live launch",
    workflowSubtitle: "Three collaborative milestones taking your brand from concept to a high-converting live portal.",
    workflowSteps: [
      { step: "1", title: "Brand & UX blueprint", description: "We define visual direction, wireframes, and conversion copy aligned with your goals." },
      { step: "2", title: "Design & full-stack build", description: "We craft interactive components, connect your Admin CMS, and optimize performance." },
      { step: "3", title: "SEO launch & handover", description: "We launch on custom domain with analytics, training, and ongoing growth support." },
    ],
    teamFeatures: [
      { title: "Brand guidelines", description: "Complete typography, color, and logo system for your whole team.", icon: "users" },
      { title: "Custom web pages", description: "Tailored landing pages designed for clarity and trust.", icon: "document" },
      { title: "Social launch kit", description: "Ready-to-post visual templates matching your website.", icon: "calendar" },
      { title: "Lead capture funnels", description: "Direct email and WhatsApp routing straight to your inbox.", icon: "credit" },
      { title: "Speed optimization", description: "Compressed assets and clean code for top Lighthouse scores.", icon: "calculator" },
      { title: "Analytics & SEO", description: "Search Console readiness, metadata, and performance tracking.", icon: "chart" },
    ],
    faqs: [
      { question: "Do you handle both branding and web development together?", answer: "Yes! Designing your brand identity and engineering your website under one roof guarantees seamless consistency." },
      { question: "Will our team be able to edit text and upload images later?", answer: "Yes — we connect a secure Admin Dashboard so your team can update content anytime." },
      { question: "How long does a brand + website project take?", answer: "Most brand and portal engagements launch in 2 to 4 weeks depending on the number of pages and custom modules." },
    ],
  },
  contrputions: {
    template: "building_floors",
    heroPrefix: "Clear class finances.",
    heroHighlight: "Honest records.",
    heroSubtitle:
      "Keydso Maanta is the ZUST Baidoa Student Class Portal — no lost notebooks, no awkward WhatsApp group shaming, and zero confusion. Check your personal semester balance, inspect itemized course handout and exam expenses, and message your class representative in 100% confidential privacy.",
    adoptionCount: "100%",
    adoptionLabel: "Private Student-to-Admin Portal (ZUST Baidoa)",
    adoptionDesc:
      "Check your personal semester balance, inspect itemized course handout and exam expenses, download printable PDF passes, and message your class representative privately.",
    floors: [
      {
        code: "G",
        floorLabel: "GROUND FLOOR · STUDENT PORTAL",
        shortName: "STUDENT PORTAL",
        title: "100% confidential personal balances",
        summary:
          "Every ZUST Baidoa student signs in privately to check their semester contribution balance and download printable PDF semester passes with zero public group shaming.",
        modules: [
          { name: "Student Sign In", description: "Private personal dashboard showing paid items and exact remaining balance." },
          { name: "Printable PDF Passes", description: "Download verified QR-stamped semester clearance passes in one click." },
        ],
      },
      {
        code: "1",
        floorLabel: "FIRST FLOOR · PRIVATE LINE & PWA",
        shortName: "PRIVATE LINE",
        title: "100% confidential student-to-rep messaging",
        summary:
          "Replace awkward WhatsApp group reminders with a respectful, private student-to-admin line and installable PWA mobile access.",
        modules: [
          { name: "Confidential Messaging", description: "Direct 1-on-1 communication with your class representative in total privacy." },
          { name: "Installable PWA", description: "Fast mobile-first React & Supabase web app accessible on any phone." },
        ],
      },
      {
        code: "2",
        floorLabel: "SECOND FLOOR · ITEMIZED EXPENSES",
        shortName: "HANDOUTS & EXAMS",
        title: "Inspect every handout & exam expense",
        summary:
          "View clear, itemized breakdowns of course handouts, lab materials, and exam printing costs so every student knows exactly where class funds go.",
        modules: [
          { name: "Itemized Handouts & Exams", description: "Every printing receipt and lab cost is categorized and transparently shared." },
          { name: "Class Admin Portal", description: "Class reps log disbursements cleanly with zero lost paper notebooks." },
        ],
      },
      {
        code: "3",
        floorLabel: "THIRD FLOOR · VERIFIED AUDIT LEDGER",
        shortName: "AUDIT VAULT",
        title: "Honest records built for total trust",
        summary:
          "Real-time Supabase ledger keeps semester collections, balances, and verified clearance passes 100% synchronized and tamper-evident.",
        modules: [
          { name: "Tamper-Evident Ledger", description: "Every transaction is timestamped and verifiable by authorized class leaders." },
          { name: "Instant Semester Reports", description: "Export clean cohort summaries with zero spreadsheet math errors." },
        ],
      },
    ],
    bentoHeading: "Built for transparent campus contribution management",
    bentoCards: [
      {
        title: "Zero lost receipts or guesswork",
        description: "Every dollar contributed at ZUST Baidoa is logged, timestamped, and linked to the student profile.",
        tone: "midnight",
        wide: true,
      },
      { title: "Installable Mobile PWA", description: "Works smoothly like a native mobile app on Android and iOS browsers.", tone: "soft" },
      { title: "Real-Time Balances", description: "Instant visibility into paid, pending, and total campaign funds.", tone: "tint" },
      { title: "Verified Audit Trail", description: "Every entry records who logged it and when for complete accountability.", tone: "primary" },
      { title: "Fast Faculty Summaries", description: "Compare collections across departments and batches effortlessly.", tone: "dark" },
    ],
    calculator: {
      eyebrow: "CONTRIBUTION ESTIMATOR",
      title: "Preview a campus contribution drive",
      description: "Adjust participating students and contribution amount to preview total transparent funds raised.",
      exampleLabel: "EXAMPLE DRIVE · ZUST BAIDOA CAMPUS",
      unitLabel: "students",
      unitSingular: "student",
      defaultQty: 120,
      minQty: 20,
      maxQty: 1000,
      step: 20,
      unitPrice: 5,
      extraFeeLabel: "Sponsor & faculty match",
      extraFee: 100,
      unitCostLabel: "Event materials per student",
      unitCost: 1,
      fixedCostLabel: "Logistics & setup",
      fixedCost: 50,
      addonLabel: "Add digital certificate & kit, $2 each",
      addonPrice: 2,
      resultLabel: "Net transparent campaign fund",
      footnote: "Keydso Maanta tracks every student receipt and campaign disbursement cleanly.",
    },
    workflowEyebrow: "HOW KEYDSO MAANTA WORKS",
    workflowTitle: "From student payment to verified report",
    workflowSubtitle: "Three clear steps keep every student contribution organized and auditable.",
    workflowSteps: [
      { step: "1", title: "Select student & campaign", description: "Pick the active campus drive and verify the student profile in seconds." },
      { step: "2", title: "Record & issue digital receipt", description: "Log the contribution via PWA and generate a verified timestamped receipt." },
      { step: "3", title: "Publish live audit summary", description: "Leadership and members see accurate totals updated automatically." },
    ],
    teamFeatures: [
      { title: "Student Management", description: "Organized class & faculty records ready for quick lookup.", icon: "users" },
      { title: "Digital Receipts", description: "Clean, verifiable payment confirmations with zero paperwork.", icon: "document" },
      { title: "Semester Drives", description: "Run multiple parallel contribution campaigns effortlessly.", icon: "calendar" },
      { title: "Financial Transparency", description: "Track collections, pending balances, and approved spending.", icon: "credit" },
      { title: "Automated Totals", description: "Zero spreadsheet math errors across batches and cohorts.", icon: "calculator" },
      { title: "Live Audit Dashboards", description: "Real-time collection metrics powered by Supabase.", icon: "chart" },
    ],
    faqs: [
      { question: "Who uses Keydso Maanta (Contrputions)?", answer: "It was engineered for student associations and campus cohorts at Zamzam University of Science and Technology (ZUST), Baidoa Campus." },
      { question: "Does it work on mobile phones?", answer: "Yes — it is built as a fast Progressive Web App (PWA) accessible on phones, tablets, and desktops." },
    ],
  },
  "baidoa-bedrock-academy": {
    template: "dashboard_cards",
    heroPrefix: "Empowering ICT skills",
    heroHighlight: "across Baidoa",
    heroSubtitle:
      "Baidoa Bedrock ICT Campus equips students with practical computer skills, software engineering foundations, and modern digital competencies — powered by a unified school management platform.",
    adoptionCount: "100%",
    adoptionLabel: "digital ICT campus workflow",
    adoptionDesc:
      "From student enrollment and lab attendance to practical ICT projects and certifications, every campus workflow runs on PostgreSQL and TypeScript.",
    floors: [
      {
        code: "G",
        floorLabel: "CAMPUS ADMISSIONS",
        shortName: "ADMISSIONS",
        title: "Enroll ICT cohorts seamlessly",
        summary:
          "Register incoming students into computer literacy, networking, and software tracks with structured profiles and secure authentication.",
        modules: [
          { name: "Cohort Enrollment", description: "Assign students to morning, afternoon, or weekend ICT batches." },
          { name: "Role-Based Auth", description: "Dedicated secure logins for admins, ICT instructors, and students." },
        ],
      },
      {
        code: "1",
        floorLabel: "ICT CURRICULUM & CLASSES",
        shortName: "ICT CLASSES",
        title: "Deliver structured practical training",
        summary:
          "Coordinate daily ICT lectures, lab schedules, attendance logs, and course modules across every active classroom.",
        modules: [
          { name: "Course Syllabi", description: "Track progress across computer skills, office tools, and coding tracks." },
          { name: "Daily Attendance", description: "Fast instructor roll calls stored cleanly in PostgreSQL." },
        ],
      },
      {
        code: "2",
        floorLabel: "HANDS-ON COMPUTER LAB",
        shortName: "COMPUTER LAB",
        title: "Assess real digital competencies",
        summary:
          "Monitor practical lab exercises, hands-on assignments, and midterm evaluations so every graduate masters job-ready skills.",
        modules: [
          { name: "Practical Assessments", description: "Grade real computer lab tasks and capstone projects cleanly." },
          { name: "Workstation Tracking", description: "Organize lab sessions, equipment schedules, and mentor feedback." },
        ],
      },
      {
        code: "3",
        floorLabel: "CERTIFICATIONS & GROWTH",
        shortName: "CERTIFICATES",
        title: "Graduate verified ICT talent",
        summary:
          "Automate final exam scoring, issue official academy transcripts, and review campus enrollment and fee analytics live.",
        modules: [
          { name: "Verified Certificates", description: "Generate official completion records and performance transcripts." },
          { name: "Campus Analytics", description: "Monitor batch completion rates, fees, and student outcomes." },
        ],
      },
    ],
    bentoHeading: "Modern digital operations for Baidoa Bedrock ICT Campus",
    bentoCards: [
      {
        title: "Structured ICT Training Tracks",
        description: "Manage computer fundamentals, web development, and practical digital skills from one campus portal.",
        tone: "midnight",
        wide: true,
      },
      { title: "TypeScript & PostgreSQL", description: "Type-safe, reliable database architecture engineered for speed and accuracy.", tone: "soft" },
      { title: "Secure Authentication", description: "Protected role-based accounts for campus administrators and instructors.", tone: "tint" },
      { title: "Hands-On Grading", description: "Combine classroom exams with practical computer lab evaluations effortlessly.", tone: "primary" },
      { title: "Live Student Progress", description: "Track every learner from day-one registration to final ICT certification.", tone: "dark" },
    ],
    calculator: {
      eyebrow: "ICT COHORT PLANNER",
      title: "Estimate an ICT intake batch",
      description: "Adjust enrolled ICT students to model monthly training revenue and lab resource planning.",
      exampleLabel: "EXAMPLE COHORT · BAIDOA BEDROCK ICT",
      unitLabel: "students",
      unitSingular: "student",
      defaultQty: 80,
      minQty: 15,
      maxQty: 400,
      step: 15,
      unitPrice: 35,
      extraFeeLabel: "Registration & lab ID",
      extraFee: 240,
      unitCostLabel: "Lab & instructor cost",
      unitCost: 16,
      fixedCostLabel: "Power, internet & facility",
      fixedCost: 350,
      addonLabel: "Add certification exam pack, $8 each",
      addonPrice: 8,
      resultLabel: "Estimated batch net surplus",
      footnote: "Baidoa Bedrock Academy tracks every student cohort, lab grade, and fee receipt cleanly.",
    },
    workflowEyebrow: "STUDENT JOURNEY",
    workflowTitle: "From first login to certified ICT graduate",
    workflowSubtitle: "Three connected stages guide every student through Baidoa Bedrock ICT Campus.",
    workflowSteps: [
      { step: "1", title: "Register & assign ICT track", description: "Enroll the student into their computer skills or tech cohort with secure portal access." },
      { step: "2", title: "Complete classes & lab projects", description: "Instructors log daily attendance, lab milestones, and practical skills scores." },
      { step: "3", title: "Certify & report outcomes", description: "Publish final results and issue verified academy graduation records." },
    ],
    teamFeatures: [
      { title: "Student Profiles", description: "Centralized academic, batch, and guardian records.", icon: "users" },
      { title: "Lab Evaluations", description: "Track hands-on assignments alongside written exams.", icon: "document" },
      { title: "Batch Scheduling", description: "Organize classroom and computer lab timetables cleanly.", icon: "calendar" },
      { title: "Tuition & Receipts", description: "Record course fees, partial payments, and balances.", icon: "credit" },
      { title: "PostgreSQL Reliability", description: "Fast relational storage built for growing campuses.", icon: "calculator" },
      { title: "Outcome Insights", description: "Real-time overview of graduation and attendance rates.", icon: "chart" },
    ],
    faqs: [
      { question: "What technology powers Baidoa Bedrock Academy?", answer: "Built with TypeScript, PostgreSQL, and secure role-based authentication for fast, dependable campus administration." },
      { question: "Can we deploy a similar system for our institute?", answer: "Yes — click Ask for a demo or WhatsApp us to customize this ICT academy platform for your institution." },
    ],
  },
};

function mergeCustomShowcase(
  base: ProductTourContent,
  cfg?: ShowcaseConfig | null
): ProductTourContent {
  if (!cfg || typeof cfg !== "object") return base;

  const next: ProductTourContent = {
    ...base,
    template: cfg.template || base.template,
    visualMode: cfg.visualMode || base.visualMode,
    heroPrefix: cfg.heroPrefix?.trim() || base.heroPrefix,
    heroHighlight: cfg.heroHighlight?.trim() || base.heroHighlight,
    heroSubtitle: cfg.heroSubtitle?.trim() || base.heroSubtitle,
    dashboardImage: cfg.dashboardImage?.trim() || base.dashboardImage,
    spotlightImage: cfg.spotlightImage?.trim() || base.spotlightImage,
    spotlightDisplayMode: cfg.spotlightDisplayMode || base.spotlightDisplayMode || "screenshot",
    showLiveLink:
      typeof cfg.showLiveLink === "boolean" ? cfg.showLiveLink : Boolean(base.showLiveLink),
    spotlightUrl: cfg.spotlightUrl?.trim() || base.spotlightUrl,
    spotlightKpis:
      Array.isArray(cfg.spotlightKpis) && cfg.spotlightKpis.length > 0
        ? cfg.spotlightKpis
        : base.spotlightKpis,
    adoptionCount: cfg.adoptionCount?.trim() || base.adoptionCount,
    adoptionLabel: cfg.adoptionLabel?.trim() || base.adoptionLabel,
    adoptionDesc: cfg.adoptionDesc?.trim() || base.adoptionDesc,
    bentoHeading: cfg.bentoHeading?.trim() || base.bentoHeading,
    workflowEyebrow: cfg.workflowEyebrow?.trim() || base.workflowEyebrow,
    workflowTitle: cfg.workflowTitle?.trim() || base.workflowTitle,
    workflowSubtitle: cfg.workflowSubtitle?.trim() || base.workflowSubtitle,
    calculator: {
      ...base.calculator,
      ...(cfg.calcTitle?.trim() ? { title: cfg.calcTitle.trim() } : {}),
      ...(cfg.calcDescription?.trim() ? { description: cfg.calcDescription.trim() } : {}),
      ...(cfg.calcUnitLabel?.trim() ? { unitLabel: cfg.calcUnitLabel.trim() } : {}),
      ...(cfg.calcUnitSingular?.trim() ? { unitSingular: cfg.calcUnitSingular.trim() } : {}),
      ...(typeof cfg.calcUnitPrice === "number" && cfg.calcUnitPrice > 0
        ? { unitPrice: cfg.calcUnitPrice }
        : {}),
      ...(cfg.calcFeeLabel?.trim() ? { extraFeeLabel: cfg.calcFeeLabel.trim() } : {}),
      ...(typeof cfg.calcFee === "number" && cfg.calcFee >= 0 ? { extraFee: cfg.calcFee } : {}),
      ...(cfg.calcAddonLabel?.trim() ? { addonLabel: cfg.calcAddonLabel.trim() } : {}),
      ...(typeof cfg.calcAddonPrice === "number" && cfg.calcAddonPrice >= 0
        ? { addonPrice: cfg.calcAddonPrice }
        : {}),
      ...(typeof cfg.calcDefaultQty === "number" && cfg.calcDefaultQty > 0
        ? { defaultQty: cfg.calcDefaultQty }
        : {}),
    },
  };

  if (Array.isArray(cfg.stages) && cfg.stages.length > 0) {
    const codes = ["G", "1", "2", "3"];
    next.floors = cfg.stages.slice(0, 4).map((st, idx) => {
      const fallback = base.floors[idx] || base.floors[0];
      const mods =
        Array.isArray(st.modules) && st.modules.length > 0
          ? st.modules.map((m) => ({
              name: m,
              description: `Included inside ${st.title || fallback.title}.`,
            }))
          : fallback.modules;
      const stageImg =
        st.imageUrl?.trim() ||
        (Array.isArray(cfg.stageImages) ? cfg.stageImages[idx]?.trim() : "") ||
        fallback.imageUrl;
      const rawShort = st.label?.trim() || st.title?.trim() || fallback.shortName;
      return {
        code: st.code || codes[idx] || String(idx),
        floorLabel: st.label?.trim() || st.title?.trim().toUpperCase() || fallback.floorLabel,
        shortName: (rawShort.split("·").pop()?.trim() || fallback.shortName).slice(0, 22).toUpperCase(),
        title: st.title?.trim() || fallback.title,
        summary: st.summary?.trim() || fallback.summary,
        ...(stageImg ? { imageUrl: stageImg } : {}),
        modules: mods,
      };
    });
  } else if (Array.isArray(cfg.stageImages) && cfg.stageImages.some((u) => Boolean(u?.trim()))) {
    next.floors = next.floors.map((fl, idx) => {
      const img = cfg.stageImages?.[idx]?.trim();
      return img ? { ...fl, imageUrl: img } : fl;
    });
  }

  if (Array.isArray(cfg.workflowSteps) && cfg.workflowSteps.length > 0) {
    next.workflowSteps = cfg.workflowSteps.slice(0, 3).map((st, idx) => ({
      step: String(idx + 1),
      title: st.title?.trim() || base.workflowSteps[idx]?.title || `Step ${idx + 1}`,
      description:
        st.description?.trim() || base.workflowSteps[idx]?.description || "",
    }));
  }

  if (Array.isArray(cfg.faqs) && cfg.faqs.length > 0) {
    next.faqs = cfg.faqs
      .filter((f) => f.question?.trim() && f.answer?.trim())
      .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }));
  }

  return next;
}

export function getProductTourContent(
  product: ProductItem,
  itemType: "product" | "project" = "product"
): ProductTourContent {
  const slug = slugifyProductName(product.name);
  const dashboardImage = product.image_url || "/images/image1.webp";
  const resolvedScene3d = detectScene3DTheme(product, product.showcase_config?.scene3d);
  const presetKey = slug === "e-madaaris" ? "e-madaaris-education-erp" : slug;

  if (PRESET_TOURS[presetKey]) {
    const preset: ProductTourContent = {
      slug,
      itemType,
      visualMode: "auto",
      scene3d: resolvedScene3d,
      dashboardImage,
      ...PRESET_TOURS[presetKey],
    };
    return mergeCustomShowcase(preset, product.showcase_config);
  }

  // Unique auto-generated showcase tailored to the custom Product or Project's exact title, category, description & tags
  const feats =
    Array.isArray(product.features) && product.features.length > 0
      ? product.features
      : ["Core Workspace", "Smart Automation", "Billing & Records", "Live Insights"];

  const category = product.category || (itemType === "project" ? "Digital Solution" : "Software Platform");
  const isCreative = /brand|design|smm|marketing|event|photo|video|creative/i.test(category);
  const defaultTemplate: ShowcaseTemplate = isCreative ? "visual_showcase" : "dashboard_cards";

  // Domain-tailored default calculator & workflow when Admin adds a Hospital, Blood Bank, Flight Agency, or Business system
  const domainDefaults =
    resolvedScene3d === "blood_donation"
      ? {
          calculator: {
            eyebrow: "BLOOD SUPPLY PLANNER",
            title: `Plan a ${product.name} donation drive`,
            description: `Estimate screened blood units collected, cold-chain testing supplies, and verified hospital deliveries.`,
            exampleLabel: `EXAMPLE DRIVE · ${product.name.toUpperCase()}`,
            unitLabel: "blood units",
            unitSingular: "unit",
            defaultQty: 40,
            minQty: 10,
            maxQty: 300,
            step: 10,
            unitPrice: 35,
            extraFeeLabel: "Emergency ambulance dispatch",
            extraFee: 120,
            unitCostLabel: "Collection bag & ABO test kit",
            unitCost: 14,
            fixedCostLabel: "Cold-chain storage & power",
            fixedCost: 180,
            addonLabel: "Add rapid cross-match lab pack, $6 each",
            addonPrice: 6,
            resultLabel: "Hospital program balance",
            footnote: `${product.name} tracks every donor, blood group unit, expiry date, and hospital transfer cleanly.`,
          },
          workflowEyebrow: "LIFE-SAVING WORKFLOW",
          workflowTitle: "From donor screening to hospital dispatch",
          workflowSubtitle: `Three connected steps ensure safe, traceable blood units reach hospitals without delay.`,
          workflowSteps: [
            { step: "1", title: "Register & screen donor", description: `Verify donor eligibility, ABO blood group, and health history cleanly inside ${product.name}.` },
            { step: "2", title: "Test & log cold-chain stock", description: `Assign unit barcodes, record lab screening approval, and store safely at -4°C.` },
            { step: "3", title: "Dispatch to requesting hospital", description: `Match urgent hospital requests instantly and track ambulance cold-chain delivery.` },
          ],
        }
      : resolvedScene3d === "hospital_clinic"
        ? {
            calculator: {
              eyebrow: "CLINIC DAY ESTIMATOR",
              title: `What does a ${product.name} day manage?`,
              description: `Adjust daily outpatient consultations, lab panels, and pharmacy dispenses to preview live clinic billing.`,
              exampleLabel: `EXAMPLE CLINIC DAY · ${product.name.toUpperCase()}`,
              unitLabel: "patient visits",
              unitSingular: "visit",
              defaultQty: 45,
              minQty: 10,
              maxQty: 300,
              step: 5,
              unitPrice: 35,
              extraFeeLabel: "Emergency & procedures",
              extraFee: 180,
              unitCostLabel: "Medicines & lab consumables",
              unitCost: 14,
              fixedCostLabel: "Shift & clinical overhead",
              fixedCost: 220,
              addonLabel: "Include rapid diagnostic lab panel, $15 each",
              addonPrice: 15,
              resultLabel: "Estimated daily clinic net",
              footnote: `${product.name} keeps triage, doctor EMR, lab, pharmacy, and billing synced automatically.`,
            },
            workflowEyebrow: "ONE PATIENT JOURNEY",
            workflowTitle: "From ER check-in to pharmacy handover",
            workflowSubtitle: `Every clinical room shares the exact same patient chart with zero lost paper slips.`,
            workflowSteps: [
              { step: "1", title: "Check in & record vitals", description: `Register the patient at ER reception, log vitals, and queue them for the assigned doctor.` },
              { step: "2", title: "Diagnose & order tests", description: `Doctors review medical history, request lab tests, and issue digital prescriptions.` },
              { step: "3", title: "Dispense & settle receipt", description: `Pharmacy dispenses verified stock while billing prints one unified patient receipt.` },
            ],
          }
        : resolvedScene3d === "flight_travel_agency"
          ? {
              calculator: {
                eyebrow: "TRIP & TICKET ESTIMATOR",
                title: `What does a ${product.name} booking earn?`,
                description: `Adjust air tickets and optional visa/hotel packages to preview live agency revenue and net commission.`,
                exampleLabel: `EXAMPLE BOOKING · ${product.name.toUpperCase()}`,
                unitLabel: "tickets",
                unitSingular: "ticket",
                defaultQty: 12,
                minQty: 1,
                maxQty: 120,
                step: 1,
                unitPrice: 420,
                extraFeeLabel: "Agency service fee",
                extraFee: 120,
                unitCostLabel: "Airline base fare",
                unitCost: 365,
                fixedCostLabel: "GDS & desk overhead",
                fixedCost: 90,
                addonLabel: "Add visa & airport transfer, $65 each",
                addonPrice: 65,
                resultLabel: "Estimated agency net profit",
                footnote: `${product.name} tracks every PNR, passenger passport, visa status, and airline settlement automatically.`,
              },
              workflowEyebrow: "ONE PASSENGER TRIP",
              workflowTitle: "From flight search to boarding gate",
              workflowSubtitle: `Three connected steps manage tickets, visas, and airline reconciliation from one desk.`,
              workflowSteps: [
                { step: "1", title: "Book flight & capture passport", description: `Save traveler details, reserve seats, and issue the verified PNR inside ${product.name}.` },
                { step: "2", title: "Process visa & itinerary", description: `Track visa approvals, hotel confirmations, and send e-tickets directly via WhatsApp.` },
                { step: "3", title: "Reconcile airline & profit", description: `Auto-match supplier fares against customer receipts for instant margin visibility.` },
              ],
            }
          : null;

  const generated: ProductTourContent = {
    slug,
    template: defaultTemplate,
    visualMode: "auto",
    scene3d: resolvedScene3d,
    itemType,
    dashboardImage,
    heroPrefix: product.name,
    heroHighlight: product.tagline && product.tagline !== category ? product.tagline : `built for ${category.toLowerCase()}`,
    heroSubtitle:
      product.description ||
      `Explore how ${product.name} streamlines operations, elevates customer experience, and scales cleanly with Jsomtech.`,
    adoptionCount: itemType === "project" ? "100%" : "10+",
    adoptionLabel:
      itemType === "project"
        ? `tailored ${category.toLowerCase()} delivery`
        : `organizations trust ${product.name}`,
    adoptionDesc:
      product.description ||
      `Every core capability of ${product.name} works together on one fast, modern cloud interface.`,
    floors: [
      {
        code: "G",
        floorLabel: `${feats[0] || "INTAKE & SETUP"}`,
        shortName: (feats[0] || "INTAKE").slice(0, 14).toUpperCase(),
        title: `Streamline ${(feats[0] || "daily intake").toLowerCase()}`,
        summary: `${product.name} captures key records and requests cleanly at the first point of contact with zero manual friction.`,
        modules: [
          { name: feats[0] || "Smart Onboarding", description: `Structured workflows designed specifically for ${product.name}.` },
          { name: "Instant Notifications", description: "Keep teams and customers updated via WhatsApp and email." },
        ],
      },
      {
        code: "1",
        floorLabel: `${feats[1] || "CORE WORKFLOW"}`,
        shortName: (feats[1] || "WORKFLOW").slice(0, 14).toUpperCase(),
        title: `Coordinate ${(feats[1] || "operations").toLowerCase()} in real time`,
        summary: `Give every team member clear visibility into active tasks, statuses, and deliverables inside ${product.name}.`,
        modules: [
          { name: feats[1] || "Operations Hub", description: "Live status tracking with zero duplicated data entry." },
          { name: "Role Permissions", description: "Each team member sees only the tools and records they need." },
        ],
      },
      {
        code: "2",
        floorLabel: `${feats[2] || "MANAGEMENT & BILLING"}`,
        shortName: (feats[2] || "CONTROL").slice(0, 14).toUpperCase(),
        title: `Automate ${(feats[2] || "tracking & records").toLowerCase()}`,
        summary: `Replace scattered spreadsheets with transparent logs, digital receipts, and real-time account accuracy.`,
        modules: [
          { name: feats[2] || "Digital Ledgers", description: "Clean records ready for review, print, or export." },
          { name: "Audit Trail", description: "Every action stays traceable across branches and devices." },
        ],
      },
      {
        code: "3",
        floorLabel: `${feats[3] || "ANALYTICS & SCALE"}`,
        shortName: (feats[3] || "INSIGHTS").slice(0, 14).toUpperCase(),
        title: `Monitor ${(feats[3] || "performance").toLowerCase()} at a glance`,
        summary: `Executive dashboards summarize growth, throughput, and financial health automatically.`,
        modules: [
          { name: feats[3] || "Executive Reports", description: "Export clean summaries anytime on desktop or mobile." },
          { name: "Cloud Security", description: "Fast encrypted hosting and automated backups powered by Jsomtech." },
        ],
      },
    ],
    bentoHeading: `What ${product.name} delivers for your team`,
    bentoCards: [
      {
        title: `Unified ${category} hub`,
        description: `Bring ${feats.slice(0, 2).join(" and ")} together in one fast, intuitive workspace.`,
        tone: "midnight",
        wide: true,
      },
      {
        title: feats[0] || "Faster onboarding",
        description: "Capture clean records in seconds with zero repetitive data entry.",
        tone: "soft",
      },
      {
        title: feats[1] || "Real-time visibility",
        description: "Track every item, status, and deadline cleanly across desktop and mobile.",
        tone: "tint",
      },
      {
        title: feats[2] || "Reliable automation",
        description: "Automated alerts, receipts, and workflows keep operations running smoothly.",
        tone: "primary",
      },
      {
        title: feats[3] || "Actionable reports",
        description: "Make confident decisions backed by real-time operational numbers.",
        tone: "dark",
      },
    ],
    calculator: domainDefaults?.calculator || {
      eyebrow: "TRY AN EXAMPLE",
      title: `Estimate ${product.name} impact`,
      description: `Adjust the active volume managed with ${product.name} to preview projected revenue, costs, and monthly value.`,
      exampleLabel: `EXAMPLE WORKSPACE · ${product.name.toUpperCase()}`,
      unitLabel: "active items",
      unitSingular: "item",
      defaultQty: 20,
      minQty: 5,
      maxQty: 200,
      step: 5,
      unitPrice: 85,
      extraFeeLabel: "Service & setup fee",
      extraFee: 150,
      unitCostLabel: "Direct operating cost",
      unitCost: 35,
      fixedCostLabel: "Monthly overhead",
      fixedCost: 200,
      addonLabel: "Add priority support & automation, $15 each",
      addonPrice: 15,
      resultLabel: "Estimated net return",
      footnote: `${product.name} tracks every record, cost, and performance metric cleanly.`,
    },
    workflowEyebrow: domainDefaults?.workflowEyebrow || "HOW IT WORKS",
    workflowTitle: domainDefaults?.workflowTitle || `Inside a typical ${product.name} workflow`,
    workflowSubtitle: domainDefaults?.workflowSubtitle || `Three streamlined stages connecting your team, data, and customers end-to-end.`,
    workflowSteps: domainDefaults?.workflowSteps || [
      {
        step: "1",
        title: `Start with ${feats[0] || "clean intake"}`,
        description: `Record details once inside ${product.name} so every department shares the exact same truth.`,
      },
      {
        step: "2",
        title: `Execute ${feats[1] || "core delivery"}`,
        description: `Team members update progress live while managers track milestones effortlessly.`,
      },
      {
        step: "3",
        title: `Review ${feats[2] || "outcomes & reports"}`,
        description: `Close out billing or deliverables and see real-time metrics update automatically.`,
      },
    ],
    teamFeatures: [
      { title: feats[0] || "Structured profiles", description: "Organized digital records searchable in milliseconds.", icon: "users" },
      { title: feats[1] || "Smart documents", description: "Clean digital summaries, receipts, and exports on demand.", icon: "document" },
      { title: "Scheduling & alerts", description: "Never miss an upcoming milestone, renewal, or callback.", icon: "calendar" },
      { title: feats[2] || "Billing & tracking", description: "Transparent accounts, status tags, and payment logs.", icon: "credit" },
      { title: "Cost & margin control", description: "Keep direct costs and operating figures neatly balanced.", icon: "calculator" },
      { title: feats[3] || "Live analytics", description: "Instant visual performance reports for leadership.", icon: "chart" },
    ],
    faqs: [
      {
        question: `Can ${product.name} be customized to fit our exact workflow?`,
        answer:
          "Yes — Jsomtech tailors modules, branding, roles, and reporting around how your organization operates.",
      },
      {
        question: "Can we migrate our existing spreadsheets or records?",
        answer:
          "Yes! Our engineers import your existing Excel/CSV lists cleanly so your team starts with zero manual retyping.",
      },
      {
        question: "How do we schedule a live walkthrough?",
        answer:
          "Click 'Ask for a demo' or reach out on WhatsApp — we'll show you a tailored example using your real use case.",
      },
      {
        question: "Do you provide training and ongoing support?",
        answer:
          "Yes, every launch includes full staff training plus responsive support via WhatsApp, phone, and email.",
      },
    ],
  };

  return mergeCustomShowcase(generated, product.showcase_config);
}

export function projectToProductItem(proj: ProjectItem): ProductItem {
  return {
    id: proj.id,
    name: proj.title,
    tagline: proj.category,
    category: proj.category,
    description: proj.description,
    features: proj.tags || [],
    image_url: proj.image_url,
    demo_url:
      proj.live_url && !proj.live_url.toLowerCase().includes("github.com")
        ? proj.live_url
        : "",
    badge_text: proj.is_featured ? "Featured Project" : proj.category,
    showcase_config: proj.showcase_config,
    is_featured: proj.is_featured,
    sort_order: proj.sort_order,
    is_active: proj.is_active,
  };
}
