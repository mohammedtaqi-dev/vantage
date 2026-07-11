"use client";

export interface TourStep {
  id: string;
  page: string;
  target: string;
  title: string;
  description: string;
  placement?: "top" | "bottom" | "left" | "right";
}

export const tourSteps: TourStep[] = [
  {
    id: "sidebar",
    page: "/",
    target: '[data-tour="sidebar"]',
    title: "Your Navigation Hub",
    description: "This sidebar is your command center. Access every feature from here.",
    placement: "right",
  },
  {
    id: "summary-cards",
    page: "/",
    target: '[data-tour="summary-cards"]',
    title: "Financial Snapshot",
    description: "See your total balance, income, spending, and savings at a glance — with sparkline trends.",
    placement: "bottom",
  },
  {
    id: "accounts",
    page: "/accounts",
    target: '[data-tour="page-content"]',
    title: "Bank Accounts",
    description: "Add your bank accounts, credit cards, or cash wallets. Each account tracks its own balance.",
    placement: "bottom",
  },
  {
    id: "transactions",
    page: "/transactions",
    target: '[data-tour="page-content"]',
    title: "Transactions",
    description: "Record every income and expense. Search, filter, export to CSV, or bulk-delete with ease.",
    placement: "bottom",
  },
  {
    id: "add-transaction",
    page: "/transactions",
    target: '[data-tour="add-button"]',
    title: "Quick Add",
    description: "Click here or press N to quickly add a new transaction.",
    placement: "bottom",
  },
  {
    id: "budgets",
    page: "/budgets",
    target: '[data-tour="page-content"]',
    title: "Monthly Budgets",
    description: "Set spending limits per category. Watch the progress bars and get warned before going over.",
    placement: "bottom",
  },
  {
    id: "goals",
    page: "/goals",
    target: '[data-tour="page-content"]',
    title: "Savings Goals",
    description: "Set targets with deadlines and track your progress toward what matters most.",
    placement: "bottom",
  },
  {
    id: "insights",
    page: "/insights",
    target: '[data-tour="page-content"]',
    title: "AI Insights",
    description: "Get anomaly detection, subscription tracking, spending forecasts, and a financial health score.",
    placement: "bottom",
  },
  {
    id: "reports",
    page: "/reports",
    target: '[data-tour="page-content"]',
    title: "Reports",
    description: "Visualize your financial health with income/expense charts, category breakdowns, and monthly summaries.",
    placement: "bottom",
  },
  {
    id: "command-palette",
    page: "/",
    target: '[data-tour="sidebar"]',
    title: "Quick Navigation",
    description: "Press Cmd+K (or Ctrl+K) anytime to open the command palette for instant navigation and quick actions.",
    placement: "right",
  },
  {
    id: "tutorial-button",
    page: "/",
    target: '[data-tour="tutorial-button"]',
    title: "Tutorial Button",
    description: "You can always retake this tutorial from here. I'll be waiting!",
    placement: "right",
  },
];
