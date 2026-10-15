import { compareEmployees } from "./employeeOrder.mjs";
// Group only siblings: the reporting relationships are never changed.
export function groupReports(children, threshold = 6) {
  if (children.length < threshold) return [];
  const groups = new Map();
  for (const child of [...children].sort(compareEmployees)) {
    const label =
      String(child.job_classification || "")
        .trim()
        .toUpperCase() || "Unclassified";
    if (!groups.has(label)) groups.set(label, { label, employees: [] });
    groups.get(label).employees.push(child);
  }
  return [...groups.values()];
}
