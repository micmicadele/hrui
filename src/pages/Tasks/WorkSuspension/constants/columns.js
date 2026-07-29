import { makeDateReadable } from "src/hooks/dateTimeFormatter";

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
    name: "dateSuspend",
    required: true,
    label: "Date of Suspension",
    align: "left",
    field: "dateSuspend",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "branch",
    required: true,
    label: "Division",
    align: "left",
    field: "branch",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "reason",
    required: true,
    label: "Reason",
    align: "left",
    field: "reason",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "added",
    required: true,
    label: "Encoded By",
    align: "left",
    field: "added",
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
