import { makeDateReadable } from "src/hooks/dateTimeFormatter";

export const columns = [
  {
    name: "EmpID",
    required: true,
    label: "Employee ID",
    align: "left",
    field: "EmpID",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Full_name",
    required: true,
    label: "Name",
    align: "left",
    field: "Full_name",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "status",
    required: true,
    label: "Status",
    align: "left",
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

export const unrendered_suspension_columns = [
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
    name: "position",
    required: true,
    label: "Position",
    align: "left",
    field: "position",
    format: (val) => `${val}`,
    sortable: true,
  },

  {
    name: "violation_date",
    required: true,
    label: "Date",
    align: "left",
    field: "violation_date",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "violation_type",
    required: true,
    label: "Violation Type",
    align: "left",
    field: "violation_type",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "penalty",
    required: true,
    label: "Penalty",
    align: "left",
    field: "penalty",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "rendered_suspensions",
    required: true,
    label: "Rendered Suspensions",
    align: "center",
    field: "rendered_suspensions",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "remaining_suspensions_unrendered",
    required: true,
    label: "Unrendered Suspensions",
    align: "center",
    field: "remaining_suspensions_unrendered",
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

export const suspension_table_columns = [
  {
    name: "date",
    required: true,
    label: "Date",
    align: "left",
    field: "date",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },

  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];

export const suspension_details_columns = [
  {
    name: "date",
    required: true,
    label: "Date",
    align: "left",
    field: "date",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "DateFiled",
    required: true,
    label: "Filed Date",
    align: "left",
    field: "DateFiled",
    format: (val) => `${makeDateReadable(val)}`,
    sortable: true,
  },
  {
    name: "hr_encoded_empid",
    required: true,
    label: "Filed By",
    align: "left",
    field: "hr_encoded_empid",
    format: (val) => `${val}`,
    sortable: true,
  },
];
