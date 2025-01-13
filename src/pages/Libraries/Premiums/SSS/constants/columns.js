export const columns = [
  {
    name: "type",
    required: true,
    label: "Type of SSS Premium",
    align: "left",
    field: "type",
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
