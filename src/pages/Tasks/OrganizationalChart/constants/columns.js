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
    name: "Division",
    required: true,
    label: "Division",
    align: "left",
    field: "division",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "Department",
    required: true,
    label: "Department",
    align: "left",
    field: "Department",
    format: (val) => `${val ? val : "Whole Division"}`,
    sortable: true,
  },

  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];

export const rank = {
  1: "Executive",
  2: "Manager",
  3: "Supervisor",
  4: "Rank & File",
  4.1: "Consultant",
};
