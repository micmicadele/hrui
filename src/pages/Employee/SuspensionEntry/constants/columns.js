import { makeDateReadable } from "src/hooks/dateTimeFormatter";

export const columns = [
  {
    name: "EmpID",
    required: true,
    label: "Employee ID",
    align: "left",
    field: "EmpID",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Full_name",
    required: true,
    label: "Name",
    align: "left",
    field: "Full_name",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "status",
    required: true,
    label: "Status",
    align: "left",
    field: "status",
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
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },

  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];

export const suspension_details_columns = [
  {
    name: "date",
    required: true,
    label: "Date",
    align: "center",
    field: "date",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
];
