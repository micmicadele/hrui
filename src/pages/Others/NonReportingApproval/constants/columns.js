import { makeDateReadable } from "src/hooks/dateTimeFormatter";

const types = {
  0: "No Contact Yet",
  1: "Contacted - No Response",
  2: "Leave in Progress (For Filing)",
  3: "AWOL Candidate",
};

export const columns = [
  {
    name: "uid",
    required: true,
    label: "#",
    align: "left",
    field: "uid",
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
    name: "periodFrom",
    required: true,
    label: "From",
    align: "left",
    field: "periodFrom",
    format: (val) => `${val ? makeDateReadable(val) : "-"}`,
    sortable: true,
  },
  {
    name: "periodTo",
    required: true,
    label: "To",
    align: "left",
    field: "periodTo",
    format: (val) => `${val ? makeDateReadable(val) : "-"}`,
    sortable: true,
  },
  {
    name: "type",
    required: true,
    label: "Type",
    align: "left",
    field: "type",
    format: (val) => `${types[+val]}`,
    sortable: true,
  },
  {
    name: "remarks",
    required: true,
    label: "Remarks",
    align: "left",
    field: "remarks",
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
