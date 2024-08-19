import { makeDateReadable } from "src/hooks/dateTimeFormatter";
import { ParseCurrency } from "src/hooks/peso-formatter";

export const columns = [
  {
    name: "wname",
    required: true,
    label: "Name of Attendee.",
    align: "left",
    field: "wname",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "SemTitle",
    required: true,
    label: "Seminar",
    align: "left",
    field: "SemTitle",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "StartBond",
    required: true,
    label: "Start of Bond",
    align: "left",
    field: "StartBond",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "EndBond",
    required: true,
    label: "End of Bond",
    align: "left",
    field: "EndBond",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "Amount",
    required: true,
    label: "Amount",
    align: "left",
    field: "Amount",
    format: (val) => `${val ? ParseCurrency(val) : "No Amount"}`,
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];
