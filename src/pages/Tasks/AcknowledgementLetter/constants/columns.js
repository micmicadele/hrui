import { makeDateTimeReadable } from "src/hooks/dateTimeFormatter";
import { types } from "./options";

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
    name: "wname",
    required: true,
    label: "Employee Name",
    align: "left",
    field: "wname",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "type",
    required: true,
    label: "Interview Type",
    align: "left",
    field: "type",
    format: (val) => `${types[val]}`,
    sortable: true,
  },
  {
    name: "interviewDateTime",
    required: true,
    label: "Interview Date and Time",
    align: "left",
    field: "interviewDateTime",
    format: (val) => `${makeDateTimeReadable(val)}`,
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];
