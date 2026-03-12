export const columns = [
  {
    name: "wname",
    required: true,
    label: "Name",
    align: "left",
    field: "Wname",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "Temperature",
    required: true,
    label: "Temp",
    align: "left",
    field: "Temperature",
    format: (val) => `${val ? val : 0}`,
    sortable: true,
  },

  {
    name: "Travel",
    required: true,
    label: "Travel",
    align: "left",
    field: "Travel",
    format: (val) => `${val ? val : 0}`,
    sortable: true,
  },

  {
    name: "Exposed",
    required: true,
    label: "Exposed",
    align: "left",
    field: "Exposed",
    format: (val) => `${val ? val : 0}`,
    sortable: true,
  },

  {
    name: "Cough",
    required: true,
    label: "Cough",
    align: "left",
    field: "Cough",
    format: (val) => `${val ? val : 0}`,
    sortable: true,
  },

  {
    name: "Colds",
    required: true,
    label: "Colds",
    align: "left",
    field: "Colds",
    format: (val) => `${val ? val : 0}`,
    sortable: true,
  },

  {
    name: "SoreThroat",
    required: true,
    label: "Sore Throat",
    align: "left",
    field: "SoreThroat",
    format: (val) => `${val ? val : 0}`,
    sortable: true,
  },

  {
    name: "ShortnessofBreath",
    required: true,
    label: "Shortness of Breath",
    align: "left",
    field: "ShortnessofBreath",
    format: (val) => `${val ? val : 0}`,
    sortable: true,
  },

  {
    name: "Diarrhea",
    required: true,
    label: "Diarrhea",
    align: "left",
    field: "Diarrhea",
    format: (val) => `${val ? val : 0}`,
    sortable: true,
  },

  {
    name: "LossofSmell",
    required: true,
    label: "Loss of Smell",
    align: "left",
    field: "LossofSmell",
    format: (val) => `${val ? val : 0}`,
    sortable: true,
  },

  {
    name: "LossofTaste",
    required: true,
    label: "Loss of Taste",
    align: "left",
    field: "LossofTaste",
    format: (val) => `${val ? val : 0}`,
    sortable: true,
  },

  {
    name: "Chills",
    required: true,
    label: "Chills",
    align: "left",
    field: "Chills",
    format: (val) => `${val ? val : 0}`,
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Actions",
    align: "center",
    field: "action",
    format: (val) => `${val}`,
    sortable: true,
  },
];
