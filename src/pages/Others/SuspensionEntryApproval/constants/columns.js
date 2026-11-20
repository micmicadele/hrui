import {
  makeDateReadable,
  makeDateTimeReadable,
} from "src/hooks/dateTimeFormatter";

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
    name: "name",
    required: true,
    label: "Name",
    align: "left",
    field: "name",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Reason",
    required: true,
    label: "Reason",
    align: "left",
    field: "Reason",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "dates",
    required: true,
    label: "Dates",
    align: "left",
    field: "susDates",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "totalDaysFiled",
    required: true,
    label: "Total Days",
    align: "left",
    field: "totalDaysFiled",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "created_at",
    required: true,
    label: "Date of Request",
    align: "left",
    field: "created_at",
    format: (val) => `${val ? makeDateTimeReadable(val) : "-"}`,
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];
