/* WiBooks page content below the hero, taken from the
   "WiBooks Overview — Intelligence & Automation" document. */

export const wiBooksDetail = {
  overlay: {
    title: 'WiBooks',
    tagline: 'Accounting, billing, and collections — built with intelligent automation at the core, not bolted on afterward.'
  },

  overview: {
    eyebrow: 'Product Overview',
    title: 'From Approved Hours to Reconciled Cash — Intelligently.',
    paragraphs: [
      'WiBooks is the financial engine of the Wi Suite — the product that turns approved hours and delivered work into invoiced revenue and collected cash, without a single manual re-entry along the way. It closes the gap most staffing and service businesses feel most acutely: the disconnect between operational data (who worked, how much, for which client) and financial data (what was billed, what was collected, what it actually cost to deliver).',
      'Where generic accounting tools treat billing as a standalone task, WiBooks treats it as the natural next step after work is approved. A timesheet approval in WiPeople or a milestone completed in WiTalents flows straight into an invoice — accurate, on time, and tied directly to real margin visibility from the moment it’s raised.'
    ]
  },

  roles: {
    eyebrow: 'Designed For',
    title: 'Built for finance teams and the businesses they run',
    items: [
      {
        id: 'finance-teams',
        name: 'Finance Teams',
        tagline: 'Less reconciliation, more real numbers',
        points: [
          'Predictive cash flow forecasting based on real client payment behavior, not just due dates',
          'Incoming payments automatically matched to open invoices, even partial or batched ones',
          'Margin erosion and expense anomalies flagged before they become a month-end surprise'
        ]
      },
      {
        id: 'staffing-service-businesses',
        name: 'Staffing & Service Businesses',
        tagline: 'From approved work to collected cash, connected',
        points: [
          'A timesheet approval in WiPeople or a milestone in WiTalents flows straight into an invoice',
          'Real margin visibility from the moment an invoice is raised',
          'Two-way sync with QuickBooks Online, Xero, Zoho Books, and Tally — no duplicate entry'
        ]
      }
    ]
  },

  intelligence: {
    eyebrow: 'Intelligent Features',
    title: 'AI woven into the moments that quietly cost finance teams the most time and margin.',
    items: [
      {
        id: '01',
        title: 'Predictive Cash Flow Forecasting',
        description:
          "WiBooks projects your future cash position using outstanding AR aging and each client's real historical payment behavior — not just invoice due dates. See what your cash position will likely look like in 30 or 60 days, not just what's owed today."
      },
      {
        id: '02',
        title: 'Smart Payment Reminder Timing',
        description:
          'Instead of firing reminders on a fixed schedule, WiBooks learns when each client actually tends to pay and times follow-ups accordingly — reducing reminder fatigue for reliable clients while escalating earlier for slow-paying accounts.'
      },
      {
        id: '03',
        title: 'AI-Powered Payment Matching',
        description:
          'Incoming payments are automatically matched to open invoices, even when a client pays in batches, partially, or references a different invoice number than expected — eliminating the manual detective work reconciliation usually demands.'
      },
      {
        id: '04',
        title: 'Margin Erosion Alerts',
        description:
          'WiBooks proactively flags placements or accounts where actual margin is trending below target — because of unbilled hours, a rate mismatch, or scope creep — before it shows up as a surprise at month-end.'
      },
      {
        id: '05',
        title: 'Automated Expense Categorization',
        description:
          'Expenses and bank transactions are automatically categorized against your chart of accounts using pattern recognition from prior categorizations, cutting down the manual coding that eats up bookkeeping time.'
      },
      {
        id: '06',
        title: 'Anomaly Detection on Expenses',
        description:
          "Unusual expense submissions — amounts, categories, or frequencies that break from a person's normal pattern — are flagged for review before approval, adding a layer of control without adding a manual step."
      }
    ]
  },

  efficiency: {
    eyebrow: 'Process Automation',
    title: "The manual handoffs that quietly consume a finance team's week, removed.",
    items: [
      {
        id: 'timesheet-invoice',
        title: 'Timesheet-to-Invoice, Automatically',
        description:
          'The moment a timesheet is approved in WiPeople, WiBooks generates the corresponding client invoice — correct bill rate, correct client, correct billing period — with no re-entry and no waiting for someone to run a report.'
      },
      {
        id: 'recurring-milestone-billing',
        title: 'Recurring & Milestone Billing',
        description:
          'Recurring invoices generate automatically on a defined schedule, milestone-based billing triggers the moment a linked deliverable or stage is marked complete, and billing cycles are configurable per client — weekly, bi-weekly, or custom.'
      },
      {
        id: 'approval-workflows',
        title: 'Approval Workflows',
        description:
          'Multi-level invoice and payment approval routes by configurable thresholds, expense approvals route before reimbursement, and every approval is logged with a full audit trail.'
      },
      {
        id: 'bank-accounting-sync',
        title: 'Bank & Accounting Sync',
        description:
          'Bank feed transactions import and auto-match against invoices and payments, with two-way sync to QuickBooks Online, Xero, Zoho Books, and Tally — no duplicate manual entry. Exceptions route to a manual reconciliation queue instead of blocking the whole process.'
      },
      {
        id: 'automated-reminders-collections',
        title: 'Automated Reminders & Collections',
        description:
          'Payment reminder sequences trigger automatically as invoices approach and pass due dates, aging status updates in real time as payments are received or overdue, and chronically overdue accounts escalate to their account owner.'
      }
    ]
  },

  closing: 'WiBooks — accounting, billing, and collections, built with intelligent automation at the core.'
};
