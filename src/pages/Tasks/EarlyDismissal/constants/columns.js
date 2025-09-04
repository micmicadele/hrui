import { makeDateTimeReadable } from "src/hooks/dateTimeFormatter";

export const columns = [
  {
    name: "recordno",
    required: true,
    label: "No.",
    align: "left",
    field: "recordno",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "dateDismiss",
    required: true,
    label: "Date of Dismissal",
    align: "left",
    field: "dateDismiss",
    format: (val) => `${val ? makeDateTimeReadable(val) : "No Date Provided"}`,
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
