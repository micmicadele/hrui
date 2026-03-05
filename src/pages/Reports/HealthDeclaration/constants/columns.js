export const columns = [
  {
    name: "pmonth",
    required: true,
    label: "Pay Month",
    align: "left",
    field: "pmonth",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "pyear",
    required: true,
    label: "Pay Year",
    align: "left",
    field: "pyear",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "status",
    required: true,
    label: "Status",
    align: "center",
    field: "status",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Printing",
    align: "center",
    field: "action",
    format: (val) => `${val}`,
    sortable: true,
  },
];
