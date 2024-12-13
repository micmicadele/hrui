import { makeDateTimeReadable } from "src/hooks/dateTimeFormatter";

export const select_attendees_col = [
  {
    name: "EmpID",
    required: true,
    label: "Employee ID",
    align: "left",
    field: "EmpID",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "wname",
    required: true,
    label: "Name",
    align: "left",
    field: "wname",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Division",
    required: true,
    label: "Division",
    align: "left",
    field: "Division",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "LevelID",
    required: true,
    label: "Level",
    align: "left",
    field: "LevelID",
    format: (val) => `${val}`,
    sortable: true,
  },
];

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
    name: "event_name",
    required: true,
    label: "Event",
    align: "left",
    field: "event_name",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "event_date_time",
    required: true,
    label: "Event Date",
    align: "left",
    field: "event_date_time",
    format: (val) => `${makeDateTimeReadable(val)}`,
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
