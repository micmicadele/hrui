import { makeDateReadableBasic } from "src/hooks/dateTimeFormatter";

export const columns = [
  {
    name: "date_of_incident",
    required: true,
    label: "Incident Date",
    align: "left",
    field: "date_of_incident",
    format: (val) => `${makeDateReadableBasic(val)}`,
    sortable: true,
  },
  {
    name: "address",
    required: true,
    label: "Address",
    align: "left",
    field: "address",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "safety_officer",
    required: true,
    label: "Safety Officer",
    align: "left",
    field: "safety_officer",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "status",
    required: true,
    label: "Status",
    align: "left",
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
