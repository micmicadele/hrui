import { makeDateReadable } from "src/hooks/dateTimeFormatter";

export const columns = [
  {
    name: "id",
    required: true,
    label: "#",
    align: "left",
    field: "id",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "date_from",
    required: true,
    label: "Date From",
    align: "left",
    field: "date_from",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "date_to",
    required: true,
    label: "Date To",
    align: "left",
    field: "date_to",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },

  {
    name: "until",
    required: true,
    label: "Effective Until",
    align: "left",
    format: (val) => `${makeDateReadable(val)}`,
    field: "until",
  },
  {
    name: "remarks",
    align: "left",
    label: "Remarks",
    field: "remarks",
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];
