// Compare only fields actually persisted by the chart API, not live labels,
// photos, display order, zoom or expanded/collapsed state.
export function chartSnapshot(chart) {
  const text = (value) => String(value ?? "").trim();
  return JSON.stringify({
    name: text(chart.org_name),
    branch: text(chart.Branches ?? chart.division),
    department: text(chart.Department),
    employees: (chart.cols || [])
      .map((person) => ({
        id: text(person.empid),
        level: text(person.row),
        approver: text(person.col || 0),
      }))
      .sort((a, b) => a.id.localeCompare(b.id)),
  });
}
