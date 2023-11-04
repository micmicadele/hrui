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
    name: "position",
    required: true,
    label: "Position",
    align: "center",
    field: "position",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "division",
    required: true,
    label: "Division",
    align: "left",
    field: "division",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "dHired",
    required: true,
    label: "Date Hired",
    align: "left",
    field: "dHired",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "separation",
    required: true,
    label: "Separation Date",
    align: "left",
    field: "separation",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "interview_status",
    required: true,
    label: "Interview",
    align: "left",
    field: "interview_status",
    format: (val) =>
      `${
        val == 1
          ? "Zoom"
          : val == 2
          ? "Face to Face"
          : val == 3
          ? "Done"
          : "N/A"
      }`,
    sortable: true,
  },
  {
    name: "zoom_link",
    required: true,
    label: "Link",
    align: "left",
    field: "zoom_link",
    format: (val) => `${val ? val : "N/A"}`,
    sortable: true,
  },
  {
    name: "interview_date_time",
    required: true,
    label: "Scheduled Interview",
    align: "left",
    field: "interview_date_time",
    format: (val) => `${val ? makeDateTimeReadable(val) : "N/A"}`,
    sortable: true,
  },
  {
    name: "status",
    required: true,
    label: "Status",
    align: "center",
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
