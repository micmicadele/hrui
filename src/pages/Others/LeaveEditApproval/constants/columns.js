export const columns = [
  {
    name: "RecordNo",
    required: true,
    label: "#",
    align: "left",
    field: "RecordNo",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Wname",
    required: true,
    label: "Name",
    align: "left",
    field: "Wname",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "comments",
    required: true,
    label: "Remarks",
    align: "left",
    field: "comments",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "details",
    required: true,
    label: "Details",
    align: "left",
    field: "details",
  },

  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];
