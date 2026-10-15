const families = ["M", "S", "A", "C", "D"];

// Offsets apply only among direct reports of the same manager.
export function jobClassOffsets(children) {
  const classes = new Map();
  for (const child of children) {
    const label = String(child.job_classification || "").trim().toUpperCase();
    const match = label.match(/^([A-Z]+)(\d+)$/);
    if (match && families.includes(match[1])) {
      classes.set(label, { family: families.indexOf(match[1]), grade: Number(match[2]) });
    }
  }
  const sorted = [...classes].sort((a, b) => a[1].family - b[1].family || b[1].grade - a[1].grade);
  const offsets = new Map();
  let steps = 0;
  sorted.forEach(([label, rank], index) => {
    if (index) {
      const previous = sorted[index - 1][1];
      steps += previous.family === rank.family ? previous.grade - rank.grade : 1;
    }
    offsets.set(label, steps * 48);
  });
  return offsets;
}
