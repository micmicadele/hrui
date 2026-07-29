export const data_columns = [
  {
    name: "column",
    required: true,
    label: "Column",
    align: "center",
    field: "label",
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

export const sort_columns = [
  {
    name: "column",
    required: true,
    label: "Sort by",
    align: "center",
    field: "label",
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
