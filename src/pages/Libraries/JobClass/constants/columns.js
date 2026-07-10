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
    name: "job_classification",
    required: true,
    label: "Job Class",
    align: "left",
    field: "job_classification",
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
