import { employeeId } from "./hierarchy.mjs";
import {
  gardensBranchFor,
  withSharedManager,
  connectSharedManager,
  hasBranchManager,
  selectBranchHead,
  withBranchHead,
} from "./sharedManager.mjs";

export async function fetchCurrentEmployees(store, branch, department) {
  const employees = await fetchFilteredEmployees(store, branch, department);
  const gardensBranch = gardensBranchFor(branch);
  if (!employees.length) return employees;
  if (!gardensBranch) {
    if (
      !/^Eternal (?:Gardens|Park Group)\s+-\s+/i.test(branch) ||
      /head office/i.test(branch)
    )
      return employees;
    const branchEmployees = department
      ? await fetchFilteredEmployees(store, branch, "")
      : employees;
    if (hasBranchManager(branchEmployees)) return employees;
    const head = selectBranchHead(branchEmployees);
    // Department charts still exclude employees outside the selected department.
    return withBranchHead(employees, head);
  }
  const gardensEmployees = await fetchFilteredEmployees(
    store,
    gardensBranch,
    ""
  );
  return withSharedManager(employees, gardensEmployees);
}

async function fetchFilteredEmployees(store, branch, department) {
  try {
    const result = await store.getOrganizationalChart(
      {
        Branches: branch,
        Department: department || "",
      },
      { resolveApprovers: true }
    );
    if (!Array.isArray(result?.cols))
      throw new Error("Invalid employee response.");
    return result.cols;
  } catch (error) {
    // The existing API returns 400, rather than an empty array, for empty scopes.
    if (
      error?.response?.status === 400 &&
      /^No employees found for this (department|branch), please try again!$/.test(
        error.response.data?.message || ""
      )
    )
      return [];
    throw error;
  }
}

export function refreshChart(chart, currentEmployees) {
  const current = new Map(
    currentEmployees.map((person) => [employeeId(person.empid), person])
  );
  // Preserve chart membership and manual reporting changes, but use live
  // eligibility, name, position, level, class, photo and hire date.
  let cols = chart.cols
    .filter((person) => current.has(employeeId(person.empid)))
    .map((person) => ({
      ...person,
      ...current.get(employeeId(person.empid)),
      sharedGardensManager: !!current.get(employeeId(person.empid))
        .sharedGardensManager,
      fallbackBranchHead: !!current.get(employeeId(person.empid))
        .fallbackBranchHead,
      // Older snapshots may have no approver even after enrollment is fixed.
      col:
        employeeId(person.col) && employeeId(person.col) !== "0"
          ? person.col
          : current.get(employeeId(person.empid)).col || 0,
    }));
  for (const person of currentEmployees) {
    if (
      (person.sharedGardensManager || person.fallbackBranchHead) &&
      !cols.some(
        (saved) => employeeId(saved.empid) === employeeId(person.empid)
      )
    )
      cols.push({ ...person });
  }
  cols = connectSharedManager(cols);
  return {
    ...chart,
    cols,
    rows: [...new Set(cols.map((person) => person.row))].map((row) => ({
      row,
    })),
  };
}

export async function loadCurrentChart(store, id) {
  const response = await store.getOrganization(id);
  const chart = response.data;
  if (!Array.isArray(chart?.cols))
    throw new Error("Invalid saved chart response.");
  const employees = await fetchCurrentEmployees(
    store,
    chart.division,
    chart.Department
  );
  return {
    chart: refreshChart(chart, employees),
    employees,
    savedChart: chart,
  };
}
