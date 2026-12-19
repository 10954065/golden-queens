import type { StaffDepartment } from "./repository";

/** Display order of the technical team page: coaching first, club management after. */
export const STAFF_DEPARTMENT_ORDER: readonly StaffDepartment[] = [
  "coaching",
  "goalkeeping",
  "performance",
  "medical",
  "welfare",
  "management",
  "operations",
];

export const STAFF_DEPARTMENT_LABELS: Record<StaffDepartment, string> = {
  coaching: "Coaching",
  goalkeeping: "Goalkeeping",
  performance: "Fitness & Conditioning",
  medical: "Medical",
  welfare: "Player Welfare",
  management: "Club Management",
  operations: "Operations",
};
