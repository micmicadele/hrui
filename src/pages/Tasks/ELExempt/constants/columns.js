import { makeDateReadable } from "src/hooks/dateTimeFormatter";

export const columns = [
  {
    name: "id",
    required: true,
    label: "No.",
    align: "left",
    field: "id",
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
    name: "divisions",
    required: true,
    label: "Division",
    align: "left",
    field: "divisions",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "fromDate",
    required: true,
    label: "From",
    align: "left",
    field: "fromDate",
    format: (val) => `${val ? makeDateReadable(val) : ""}`,
    sortable: true,
  },

  {
    name: "toDate",
    required: true,
    label: "To",
    align: "center",
    field: "toDate",
    format: (val) => `${val ? makeDateReadable(val) : ""}`,
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];
