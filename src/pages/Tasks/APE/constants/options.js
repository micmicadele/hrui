export const medicalAssessment = [
  { value: "Class A", label: "Class A - Physically fit to work." },
  {
    value: "Class B",
    label: "Class B - Physically fit but with minor ailment/s.",
  },
  {
    value: "Class C",
    label:
      "Class C - Employable but owing to certain conditions requires special placement or selected assigment requring follow up treatment/ periodic evaluation.",
  },
  {
    value: "Class D",
    label:
      "Class D - Unfit or unsafe for any type of employment ( Active PTB, advanced heart disease with, threatened failure, malignant hypertension and other similar illnes.",
  },
  {
    value: "Pending",
    label:
      "Pending - Incomplete test or results that need further evaluation. These cases will be classified for or unfit after completion of further evaluation.",
  },
];

export const classTypes = {
  "Class A": "Class A - Physically fit to work.",
  "Class B": "Class B - Physically fit but with minor ailment/s.",
  "Class C":
    "Class C - Employable but owing to certain conditions requires special placement or selected assigment requring follow up treatment/ periodic evaluation.",
  "Class D":
    "Class D - Unfit or unsafe for any type of employment ( Active PTB, advanced heart disease with, threatened failure, malignant hypertension and other similar illnes.",
  Pending:
    "Pending - Incomplete test or results that need further evaluation. These cases will be classified for or unfit after completion of further evaluation.",
};

export const classColors = {
  "Class A": "text-green",
  "Class B": "text-amber",
  "Class C": "text-amber",
  "Class D": "text-orange",
  Pending: "text-red",
};
