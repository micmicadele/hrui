// Chart-only reporting adjustment requested for Mark Fontelo.
// Resolve both people within the filtered results; never add outside employees
// or update approver enrollment records.
export function applyChartOverrides(employees) {
  const normalize = (name) =>
    String(name ?? "")
      .trim()
      .toUpperCase();
  const marks = employees.filter((person) =>
    /^FONTELO,\s*MARK(?:\s|$)/.test(normalize(person.Name))
  );
  const geoffreys = employees.filter((person) =>
    /^COBEROS,\s*GEOFFREY(?:\s|$)/.test(normalize(person.Name))
  );
  if (marks.length !== 1 || geoffreys.length !== 1) {
    return employees.map((person) => ({ ...person }));
  }
  return employees.map((person) => ({
    ...person,
    col: person === marks[0] ? geoffreys[0].empid : person.col,
  }));
}
