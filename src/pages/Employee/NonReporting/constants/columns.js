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
    name: "wname",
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
