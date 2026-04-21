export const daExtractionOptions = [
  {
    label: "VACATION LEAVE",
    value: { type: "LV", type_meaning: "VL", query_mode: 1, category: "LATE" },
  },
  {
    label: "SICK LEAVE",
    value: { type: "LV", type_meaning: "SL", query_mode: 2, category: "LATE" },
  },
  {
    label: "EMERGENCY LEAVE",
    value: { type: "LV", type_meaning: "EL", query_mode: 2, category: "LATE" },
  },
  {
    label: "OVERTIME",
    value: { type: "OT", type_meaning: "OT", query_mode: 1, category: "LATE" },
  },
  {
    label: "WORK FROM HOME",
    value: {
      type: "WFH",
      type_meaning: "WFH",
      query_mode: 1,
      category: "LATE",
    },
  },
  {
    label: "OFFICIAL BUSINESS",
    value: {
      type: "OBT",
      type_meaning: "OBT",
      query_mode: 1,
      category: "LATE",
    },
  },
  {
    label: "TARDINESS",
    value: {
      type: "LT",
      type_meaning: "LT",
      query_mode: 1,
      category: "TARDINESS",
    },
  },
  {
    label: "NON-FILING LEAVE",
    value: { type: "LV", type_meaning: "LV", query_mode: 1, category: "NON" },
  },
  {
    label: "NON-FILING UT",
    value: { type: "UT", type_meaning: "UT", query_mode: 1, category: "NON" },
  },
  {
    label: "HABITUAL ABSENCES",
    value: { type: "ABS", type_meaning: "ABS", query_mode: 1, category: "" },
  },
];

export const daPayFrequencyOptions = [
  { label: "Semi-Monthly", value: "Semi-Monthly" },
  { label: "Monthly", value: "Monthly" },
];
