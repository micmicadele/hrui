import { typeMeaning } from "./options";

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
    name: "Wname",
    required: true,
    label: "Employee Name",
    align: "left",
    field: "Wname",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "reason",
    required: true,
    label: "Purpose",
    align: "left",
    field: "reason",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "type",
    required: true,
    label: "Type",
    align: "left",
    field: "type",
    format: (val) => `${typeMeaning(val).label}`,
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
    align: "center",
  },
];
