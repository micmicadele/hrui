const isBlank = (value) =>
  value == null || String(value).trim() === "" || String(value).trim() === "0";
const fields = [
  "Supervisor",
  "Manager",
  "Executive1",
  "Executive2",
  "Executive3",
];

export function nextApprover(details) {
  for (const field of fields) {
    if (!isBlank(details?.[field])) return details[field];
  }
  return 0;
}

export async function fillMissingApprovers(employees, fetchApprovers) {
  const result = employees.map((person) => ({ ...person }));
  const pending = result.filter((person) => isBlank(person.col));
  let index = 0;
  // Limit parallel requests for large branch charts.
  await Promise.all(
    Array.from({ length: Math.min(4, pending.length) }, async () => {
      while (index < pending.length) {
        const person = pending[index++];
        person.col = nextApprover(await fetchApprovers(person.empid));
      }
    })
  );
  return result;
}
