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
  const choices = {
    1: "Without Salary",
    2: "With Salary Monthly",
    3: "With Salary Annually",
    4: "Resigned and Uncleared",
    5: "Resigned and Cleared",
  };

  return choices[type];
};
