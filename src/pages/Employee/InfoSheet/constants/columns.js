import {
  makeDateReadable,
  makeDateTimeReadable,
} from "src/hooks/dateTimeFormatter";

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
    name: "position",
    required: true,
    label: "Position",
    align: "left",
    field: "position",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "division",
    required: true,
    label: "Division",
    align: "left",
    field: "division",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "dHired",
    required: true,
    label: "Date Hired",
    align: "left",
    field: "dHired",
    format: (val) => `${makeDateReadable(val)}`,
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
    label: "Action",
    align: "left",
  },
];
