export const columns = [
  {
    name: "empid",
    required: true,
    label: "Employee ID",
    align: "left",
    field: "empid",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "name",
    required: true,
    label: "Name",
    align: "left",
    field: "name",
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

export const suspension_table_columns = [
  {
    name: "date",
    required: true,
    label: "Date",
    align: "left",
    field: "date",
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
