import { makeDateReadable } from "src/hooks/dateTimeFormatter";

export const columns = [
  {
    name: "EmpId",
    required: true,
    label: "Employee #",
    align: "left",
    field: "no",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Name",
    required: true,
    label: "Name",
    align: "left",
    field: "Name",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Rank",
    required: true,
    label: "Rank",
    align: "left",
    field: "Rank",
    format: (val) => `${val}`,
    sortable: true,
  },
];
