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
    name: "month",
    required: true,
    label: "Month",
    align: "left",
    field: "month",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "year",
    required: true,
    label: "Year",
    align: "left",
    field: "year",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "action",
    required: true,
    label: "Actions",
    align: "left",
    field: "action",
  },
];
