import { makeDateReadable } from "src/hooks/dateTimeFormatter";

export const columns = [
  {
    name: "Name",
    required: true,
    label: "Employee",
    align: "left",
    field: "Name",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Division",
    required: true,
    label: "Division",
    align: "left",
    field: "Division",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "DocName",
    required: true,
    label: "Document",
    align: "left",
    field: "DocName",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "FilingPeriod",
    required: true,
    label: "Filing Period",
    align: "left",
    field: "FilingPeriod",
    format: (val) => `${val ? makeDateReadable(val) : "Not Defined"}`,
    sortable: true,
  },
  {
    name: "Remarks",
    required: true,
    label: "Remarks",
    align: "center",
    field: "Remarks",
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

export const document_columns = [
  {
    name: "DocNo",
    required: true,
    label: "Ref #",
    align: "left",
    field: "DocNo",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "DocName",
    required: true,
    label: "Document Type",
    align: "left",
    field: "DocName",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "attachment",
    required: true,
    label: "Attachment",
    align: "center",
    field: "attachment",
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
