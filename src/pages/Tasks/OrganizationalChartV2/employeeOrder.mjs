const classFamilies = ["M", "S", "A", "C", "D"];
function rank(person) {
  const level = Number(person.row ?? person.LevelID);
  const match = String(person.job_classification || "")
    .trim()
    .toUpperCase()
    .match(/^([A-Z]+)(\d+)$/);
  const family = match ? classFamilies.indexOf(match[1]) : -1;
  const date = person.dHired ? Date.parse(person.dHired) : NaN;
  return [
    Number.isFinite(level) && level > 0 ? level : Infinity,
    family < 0 ? classFamilies.length : family,
    match ? -Number(match[2]) : 0,
    Number.isFinite(date) ? date : Infinity,
  ];
}
export function compareEmployees(left, right) {
  const a = rank(left);
  const b = rank(right);
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  }
  return 0;
}
