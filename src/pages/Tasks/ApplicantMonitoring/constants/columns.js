export const columns = [
  {
    name: "No",
    required: true,
    label: "#",
    align: "left",
    field: "no",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "full_name",
    required: true,
    label: "Applicant Name",
    align: "left",
    field: "full_name",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "applicationStatus",
    required: true,
    label: "Status",
    align: "center",
    field: "applicationStatus",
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
