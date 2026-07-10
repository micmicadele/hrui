import { makeDateReadable } from "src/hooks/dateTimeFormatter";

export const columns = [
  {
    name: "leaveFrom",
    required: true,
    label: "Leave From",
    align: "left",
    field: "leaveFrom",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "leaveTo",
    required: true,
    label: "Leave To",
    align: "left",
    field: "leaveTo",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "totalLeave",
    required: true,
    label: "Credits Used",
    align: "left",
    field: "totalLeave",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "isRescheduled",
    required: true,
    label: "Status",
    align: "center",
    field: "isRescheduled",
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

export const scheduling_columns = [
  {
    name: "leaveFrom",
    required: true,
    label: "Leave From",
    align: "center",
    field: "leaveFrom",
    format: (val) => `${val}`,
    sortable: false,
  },
  {
    name: "leaveTo",
    required: true,
    label: "Leave To",
    align: "center",
    field: "leaveTo",
    format: (val) => `${val}`,
    sortable: false,
  },
  {
    name: "totalLeave",
    required: true,
    label: "Credits Used",
    align: "center",
    field: "totalLeave",
    format: (val) => `${val}`,
    sortable: false,
  },
  {
    name: "action",
    required: true,
    label: "Remove",
    align: "left",
  },
];
