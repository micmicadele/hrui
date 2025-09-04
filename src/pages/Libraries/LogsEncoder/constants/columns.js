export const columns = [
  {
    name: "no",
    required: true,
    label: "No.",
    align: "left",
    field: "no",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "encoder",
    required: true,
    label: "Encoder",
    align: "left",
    field: "Wname",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];

export const managers_columns = [
  {
    name: "name",
    required: true,
    label: "Name",
    align: "left",
    field: "wname",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "position",
    required: true,
    label: "Position",
    align: "left",
    field: "Positn",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "division",
    required: true,
    label: "Division",
    align: "left",
    field: "Division",
    format: (val) => `${val}`,
    sortable: true,
  },
];
