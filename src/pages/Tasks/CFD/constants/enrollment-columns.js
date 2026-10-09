import { makeDateReadable } from "src/hooks/dateTimeFormatter";

const approvalDateFields = [
  "approved_at",
  "approvedAt",
  "approval_date",
  "approvalDate",
  "date_approved",
  "dateApproved",
];

const getFirstAvailableField = (row, fields) =>
  row?.[fields.find((field) => row?.[field])] ?? "";

const getApprovalDate = (row) =>
  getFirstAvailableField(row, approvalDateFields);

export const enrollmentColumns = [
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
    label: "Employee Name",
    align: "left",
    field: "name",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "position",
    required: true,
    label: "Position",
    align: "left",
    field: "position",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
  {
    name: "branch",
    required: true,
    label: "Branch",
    align: "left",
    field: "branch",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
  {
    name: "department",
    required: true,
    label: "Department",
    align: "left",
    field: "department",
    format: (val) => `${val ?? ""}`,
    sortable: true,
  },
  {
    name: "Approver",
    required: true,
    label: "Pending Approver",
    align: "left",
    field: "Pending_Approver",
    format: (val) => String(val ?? "").trim() || "-",
    sortable: true,
  },
  {
    name: "created_at",
    required: true,
    label: "Date Submitted",
    align: "left",
    field: "created_at",
    format: (val) => String(val ?? "").trim() ? makeDateReadable(val) : "-",
    sortable: true,
  },
  {
    name: "approved_at",
    required: true,
    label: "Approval Date",
    align: "left",
    field: getApprovalDate,
    format: (val) => String(val ?? "").trim() ? makeDateReadable(val) : "-",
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
