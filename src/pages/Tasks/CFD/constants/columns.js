import { makeDateReadable } from "src/hooks/dateTimeFormatter";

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
    name: "Name",
    required: true,
    label: "Name",
    align: "left",
    field: "name",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Approver",
    required: true,
    label: "Pending Approver",
    align: "left",
    field: "Pending_Approver",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "effectivityDate",
    required: true,
    label: "Effectivity Date",
    align: "left",
    field: "effectivityDate",
    format: (val) => `${makeDateReadable(val)}`,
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
