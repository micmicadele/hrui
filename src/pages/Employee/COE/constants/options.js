export const typeChoices = [
  {
    value: 1,
    label: "Without Salary",
  },
  { value: 2, label: "With Salary Monthly" },
  { value: 3, label: "With Salary Annually" },
  { value: 4, label: "Resigned and Uncleared" },
  { value: 5, label: "Resigned and Cleared" },
];

export const typeMeaning = (type) => {
  return typeChoices[type];
};
