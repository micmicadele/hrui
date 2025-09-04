export const typesOptions = [
  { label: "Leave", value: "LV" },
  { label: "Overtime", value: "OT" },
  { label: "Undertime", value: "UT" },
  { label: "Official Business Trip", value: "OBT" },
  { label: "Official Business Lunch", value: "OBL" },
  { label: "Change Rest Day", value: "CRD" },
  { label: "Work From Home", value: "WFH" },
  {
    label: "Late Arrival Consideration (Waiver from Disciplinary Action)",
    value: "LTCONSIDERATION",
  },
];

export const checkTypeVal = (type) => {
  let type_val = "";

  switch (type) {
    case "LV":
      type_val = "Leave";
      break;

    case "OT":
      type_val = "Overtime";
      break;

    case "UT":
      type_val = "Undertime";
      break;

    case "OBT":
      type_val = "Official Business Trip";
      break;

    case "OBL":
      type_val = "Official Business Lunch";
      break;

    case "CRD":
      type_val = "Change Rest Day";
      break;

    case "WFH":
      type_val = "Work From Home";
      break;
    case "LTCONSIDERATION":
      type_val = "Late Arrival Consideration (Waiver from Disciplinary Action)";
      break;
  }

  return type_val;
};
