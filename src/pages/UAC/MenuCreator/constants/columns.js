export const columns = [
  {
    name: "menu_title",
    required: true,
    label: "Title",
    align: "left",
    field: "menu_title",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "menu_code",
    required: true,
    label: "Code",
    align: "left",
    field: "menu_code",
    format: (val) => `${val}`,
    sortable: true,
  },
];
