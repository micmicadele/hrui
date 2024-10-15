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
    name: "Name",
    required: true,
    label: "Name",
    align: "left",
    field: "name",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "leaveFrom",
    required: true,
    label: "Date From",
    align: "left",
    field: "leaveFrom",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },

  {
    name: "leaveTo",
    required: true,
    label: "Date To",
    align: "left",
    field: "leaveTo",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "totalLeave",
    required: true,
    label: "# of Days",
    align: "left",
    field: "totalLeave",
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
