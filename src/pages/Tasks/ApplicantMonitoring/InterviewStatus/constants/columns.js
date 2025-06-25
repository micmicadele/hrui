import { makeDateReadableBasic } from "src/hooks/dateTimeFormatter";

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
    name: "applicantName",
    required: true,
    label: "Name of Applicant",
    align: "left",
    field: "applicantName",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "interviewDate",
    required: true,
    label: "Date of Interview",
    align: "left",
    field: "interviewDate",
    format: (val) => `${val ? makeDateReadableBasic(val) : "No Date Provided"}`,
    sortable: true,
  },
  {
    name: "zoomLink",
    required: true,
    label: "Zoom Link",
    align: "left",
    field: "zoomLink",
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
