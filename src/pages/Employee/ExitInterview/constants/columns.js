import { makeDateReadable } from "src/hooks/dateTimeFormatter";

export const columns = [
  {
    name: "no",
    required: true,
    label: "#",
    align: "left",
    field: "no",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "wname",
    required: true,
    label: "Name",
    align: "left",
    field: "wname",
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
