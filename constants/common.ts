export const PRIORITY_CONFIG: Record<number, { label: string; className: string }> = {
  1: { label: "High", className: "bg-red-100 text-red-700 border-red-200" },
  2: { label: "Medium", className: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  3: { label: "Low", className: "bg-green-100 text-green-700 border-green-200" },
};

export const ASSIGNMENT_REASON_LABELS: Record<string, string> = {
  no_matching_skill: "No matching skill",
  no_capacity: "No capacity",
};