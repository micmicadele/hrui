const normalize = (value) =>
  String(value ?? "")
    .trim()
    .toUpperCase();

export function findDuplicateChart(charts, form) {
  return charts.find(
    (chart) =>
      (!form.head_uid || String(chart.head_uid) !== String(form.head_uid)) &&
      normalize(chart.division) === normalize(form.Branches) &&
      normalize(chart.Department) === normalize(form.Department)
  );
}
