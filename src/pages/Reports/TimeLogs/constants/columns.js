import { makeDateReadable } from "src/hooks/dateTimeFormatter";
import { fixDecimal } from "src/hooks/peso-formatter";

export const columns = [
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
    label: "Action",
    align: "left",
    field: "action",
    format: (val) => `${val}`,
    sortable: true,
  },
];
