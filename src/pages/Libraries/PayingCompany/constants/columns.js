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
    name: "PayCo",
    required: true,
    label: "Paying Company",
    align: "left",
    field: "PayCo",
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
