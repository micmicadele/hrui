import { compareEmployees } from "./employeeOrder.mjs";
export const employeeId = (value) => String(value ?? "").trim();

export function buildHierarchy(employees) {
  const nodes = new Map(
    employees.map((person) => [
      employeeId(person.empid),
      { ...person, children: [] },
    ])
  );
  const roots = [];
  const issues = [];
  for (const [id, node] of nodes) {
    const parent = employeeId(node.col);
    const visited = new Set([id]);
    let cursor = parent;
    let cyclic = false;
    while (nodes.has(cursor)) {
      if (visited.has(cursor)) {
        cyclic = true;
        break;
      }
      visited.add(cursor);
      cursor = employeeId(nodes.get(cursor).col);
    }
    if (cyclic) {
      issues.push(
        `${node.Name}: circular approver relationship; shown at the top.`
      );
      roots.push(node);
    } else if (nodes.has(parent)) {
      nodes.get(parent).children.push(node);
    } else {
      if (parent && parent !== "0")
        issues.push(
          `${node.Name}: approver ${parent} is unavailable; shown at the top.`
        );
      roots.push(node);
    }
  }
  // Sort siblings only; retain their approver links and job-class grouping.
  // Missing hire dates go last; equal dates retain the original order.
  roots.sort(compareEmployees);
  for (const node of nodes.values()) node.children.sort(compareEmployees);
  return { roots, issues };
}

export function removeEmployee(employees, id) {
  const key = employeeId(id);
  const removed = employees.find((person) => employeeId(person.empid) === key);
  if (!removed) return employees;
  const parent = employeeId(removed.col) === key ? 0 : removed.col || 0;
  return employees
    .filter((person) => employeeId(person.empid) !== key)
    .map((person) =>
      employeeId(person.col) === key ? { ...person, col: parent } : person
    );
}
