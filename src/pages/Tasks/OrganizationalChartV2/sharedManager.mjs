import { employeeId } from "./hierarchy.mjs";
import { compareEmployees } from "./employeeOrder.mjs";

export function hasBranchManager(employees) {
  return employees.some((person) =>
    /^BRANCH MANAGER(?:\s|$)/i.test(String(person.Position || "").trim())
  );
}

export function selectBranchHead(employees) {
  const managers = employees.filter((person) =>
    /^BRANCH MANAGER(?:\s|$)/i.test(String(person.Position || "").trim())
  );
  const assistants = employees.filter((person) =>
    /^(?:ASSISTANT|ASST\.?)\s+BRANCH MANAGER(?:\s|$)/i.test(
      String(person.Position || "").trim()
    )
  );
  const candidates = [
    ...(managers.length
      ? managers
      : assistants.length
      ? assistants
      : employees),
  ].sort(compareEmployees);
  if (
    !candidates.length ||
    (candidates.length > 1 &&
      compareEmployees(candidates[0], candidates[1]) === 0)
  ) {
    throw new Error(
      "Unable to identify one branch head. Please check the branch manager or next highest-ranking employee assignment."
    );
  }
  return candidates[0];
}

export function withBranchHead(employees, head) {
  return connectSharedManager(
    employees.map((person) =>
      employeeId(person.empid) === employeeId(head.empid)
        ? { ...person, col: 0, fallbackBranchHead: true }
        : person
    )
  );
}

export function gardensBranchFor(branch) {
  const match = String(branch || "")
    .trim()
    .match(/^(.+?)\s+-\s+(.+)$/);
  if (!match || !/\b(paw|chapels?|mortuary)\b/i.test(match[1])) return null;
  const location = match[2].trim();
  // Opol's Gardens division is registered under Eternal Park Group.
  return /^opol$/i.test(location)
    ? "Eternal Park Group - Opol"
    : `Eternal Gardens - ${location}`;
}

export function withSharedManager(employees, gardensEmployees) {
  if (!employees.length) return [];
  const manager = {
    ...selectBranchHead(gardensEmployees),
    col: 0,
    sharedGardensManager: true,
  };
  return connectSharedManager([
    ...employees.filter(
      (person) => employeeId(person.empid) !== employeeId(manager.empid)
    ),
    manager,
  ]);
}

export function connectSharedManager(employees) {
  const manager = employees.find(
    (person) => person.sharedGardensManager || person.fallbackBranchHead
  );
  if (!manager) return employees;
  const ids = new Set(employees.map((person) => employeeId(person.empid)));
  return employees.map((person) => {
    if (employeeId(person.empid) === employeeId(manager.empid))
      return { ...person, col: 0 };
    const parent = employeeId(person.col);
    return !parent ||
      parent === "0" ||
      parent === employeeId(person.empid) ||
      !ids.has(parent)
      ? { ...person, col: manager.empid }
      : person;
  });
}
