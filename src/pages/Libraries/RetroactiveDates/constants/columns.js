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
    name: "date_from",
    required: true,
    label: "Date From",
    align: "left",
    field: "date_from",
    format: (val) => `${makeDateReadable(val) ?? " -"}`,
    sortable: true,
  },
  {
    name: "date_to",
    required: true,
    label: "Date To",
    align: "left",
    field: "date_to",
    format: (val) => `${makeDateReadable(val) ?? " -"}`,
    sortable: true,
  },
  {
    name: "until",
    required: true,
    label: "Effective Until",
    align: "left",
    field: "until",
    format: (val) => `${makeDateReadable(val) ?? " -"}`,
    sortable: true,
  },
  {
    name: "status",
    align: "left",
    label: "Status",
    field: "status",
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];
