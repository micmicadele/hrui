import { makeDateReadable } from "src/hooks/dateTimeFormatter";

const types = {
  0: "No Contact Yet",
  1: "Contacted - No Response",
  2: "Leave in Progress (For Filing)",
  3: "AWOL Candidate",
};

export const columns = [
  {
    name: "uid",
    required: true,
    label: "#",
    align: "left",
    field: "uid",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Wname",
    required: true,
    label: "Name of Employee",
    align: "left",
    field: "Wname",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "dFrom",
    required: true,
    label: "Suspension Date",
    align: "left",
    field: "dFrom",
    format: (val) => `${val ? makeDateReadable(val) : "-"}`,
    sortable: true,
  },
  {
    name: "violationtype",
    required: true,
    label: "Type",
    align: "left",
    field: "violationtype",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "penalty",
    required: true,
    label: "Penalty",
    align: "left",
    field: "penalty",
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
