<script setup>
import { SessionStorage, useQuasar } from "quasar";
import CardContainer from "../CardContainer.vue";
import { reactive, toRefs } from "vue";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { makeDateReadableBasic } from "src/hooks/dateTimeFormatter";

const props = defineProps({
  dialog: Object,
  module: {
    type: String,
    default: "dismemberment",
  },
  rows: {
    type: Array,
    default: () => [],
  },
  search: {
    type: String,
    default: "",
  },
});

const { dialog } = toRefs(props);
const $q = useQuasar();
const cfdStore = useCFDStore();
const EmpID = SessionStorage.getItem("auth-store");
const isHrAccess = [true, 1, "1", "true"].includes(
  SessionStorage.getItem("is_hr")
);
const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

const params = reactive({
  type: "",
  year: new Date().getFullYear(),
  data_range: "",
});

const statusLabels = {
  0: "Pending Verification",
  1: "Enrolled",
  2: "Not Yet Enrolled",
  3: "Cancelled",
  4: "Disapproved",
};

const getSearchableValue = (value) =>
  String(value ?? "")
    .toLowerCase()
    .trim();

const enrollmentColumns = [
  { label: "#", field: "no", width: 8, align: "center" },
  { label: "Employee Name", field: "name", width: 28 },
  { label: "Position", field: "position", width: 24 },
  { label: "Branch", field: "branch", width: 24 },
  { label: "Department", field: "department", width: 24 },
  { label: "Pending Approver", field: "Pending_Approver", width: 28 },
  { label: "Date Submitted", field: "created_at", width: 22 },
  { label: "Status", field: "status", width: 22, align: "center" },
];

const escapeCellValue = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const getEnrollmentCellValue = (row, field) => {
  if (field === "status") {
    return statusLabels[Number(row.status)] ?? "";
  }

  if (field === "created_at") {
    return row.created_at ? makeDateReadableBasic(row.created_at) : "";
  }

  return row[field];
};

const getBsalary = (row) =>
  Number(row?.BSalary ?? row?.bsalary ?? row?.Bsalary ?? row?.bSalary ?? 0);

const getEnrollmentRequestId = (row) =>
  row?.id ??
  row?.ID ??
  row?.enrollment_id ??
  row?.EnrollmentID ??
  row?.enrollmentId;

const hasEnrollmentRequest = (row) =>
  getEnrollmentRequestId(row) !== null &&
  getEnrollmentRequestId(row) !== undefined &&
  getEnrollmentRequestId(row) !== "";

const getEnrollmentStatusValue = (row) => {
  const rawStatus = row?.status ?? row?.Status ?? row?.enrollment_status;
  const statusText = String(rawStatus ?? "")
    .toLowerCase()
    .trim();
  const bsalary = getBsalary(row);

  if (statusText === "1" || statusText === "enrolled") {
    return 1;
  }

  if (bsalary > 0) {
    return 1;
  }

  if (statusText === "0" || statusText === "pending verification") {
    return 0;
  }

  if (statusText === "4" || statusText === "disapproved") {
    return 4;
  }

  if (statusText === "2" || statusText === "not yet enrolled") {
    return hasEnrollmentRequest(row) ? 4 : 2;
  }

  if (statusText === "3" || statusText === "cancelled") {
    return 3;
  }

  if (bsalary <= 0) {
    return 2;
  }

  return rawStatus === "" || rawStatus === null || rawStatus === undefined
    ? null
    : Number(rawStatus);
};

const shouldShowEnrollmentApprover = (row) => getEnrollmentStatusValue(row) === 0;

const normalizeEnrollmentRows = (rows) =>
  rows.map((row, index) => ({
    ...row,
    no: index + 1,
    status: getEnrollmentStatusValue(row),
    Pending_Approver: shouldShowEnrollmentApprover(row)
      ? row.Pending_Approver ?? row.Approver ?? ""
      : "",
  }));

const applyEnrollmentSearchFilter = (rows) => {
  const search = getSearchableValue(props.search);

  if (!search) {
    return rows;
  }

  return rows.filter((row) => {
    const searchableRow = {
      ...row,
      statusLabel: statusLabels[Number(row.status)] ?? "",
    };

    return Object.values(searchableRow).some((value) =>
      getSearchableValue(value).includes(search)
    );
  });
};

const getEnrollmentRowsForExport = async () => {
  const backendRows = isHrAccess
    ? await cfdStore.getAllEnrollment()
    : await cfdStore.getEnrollmentByRequestor(EmpID);
  const normalizedRows = normalizeEnrollmentRows(
    backendRows.length ? backendRows : props.rows ?? []
  );
  const statusRows =
    params.type === "all"
      ? normalizedRows
      : normalizedRows.filter((row) => String(row.status) === params.type);

  return applyEnrollmentSearchFilter(statusRows);
};

const downloadExcelFile = (content, filename) => {
  const blob = new Blob([content], {
    type: "application/vnd.ms-excel;charset=utf-8;",
  });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

const buildEnrollmentExcel = async () => {
  if (params.type == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate type.`,
    });

    return;
  }

  const rows = await getEnrollmentRowsForExport();

  if (!rows.length) {
    $q.notify({
      type: "negative",
      message: "No Records Available.",
    });
    return;
  }

  const generatedDate = makeDateReadableBasic(new Date());
  const title = "Calamity Enrollment";
  const filename = `calamity-enrollment-${params.year}-${new Date()
    .toISOString()
    .slice(0, 10)}.xls`;
  const colSpan = enrollmentColumns.length;
  const colGroup = enrollmentColumns
    .map((column) => `<col style="width:${column.width * 7}px" />`)
    .join("");
  const headerCells = enrollmentColumns
    .map((column) => `<th>${escapeCellValue(column.label)}</th>`)
    .join("");
  const bodyRows = rows
    .map((row, index) => {
      const cells = enrollmentColumns
        .map((column) => {
          const value =
            column.field === "no"
              ? index + 1
              : getEnrollmentCellValue(row, column.field);
          const alignClass =
            column.align === "center" ? " class=\"text-center\"" : "";

          return `<td${alignClass}>${escapeCellValue(value)}</td>`;
        })
        .join("");

      return `<tr>${cells}</tr>`;
    })
    .join("");

  const excel = `
    <html>
      <head>
        <meta charset="UTF-8" />
        <style>
          table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 11pt; }
          .title { background: #1f4e78; color: #ffffff; font-size: 16pt; font-weight: 700; text-align: center; }
          .subtitle { background: #d9eaf7; color: #1f4e78; font-weight: 700; text-align: center; }
          th { background: #5b9bd5; color: #ffffff; font-weight: 700; border: 1px solid #2f75b5; text-align: center; vertical-align: middle; }
          td { border: 1px solid #a6a6a6; vertical-align: middle; padding: 4px; }
          .text-center { text-align: center; }
        </style>
      </head>
      <body>
        <table><tbody>
          <colgroup>${colGroup}</colgroup>
          <tr><td class="title" colspan="${colSpan}">${title}</td></tr>
          <tr><td class="subtitle" colspan="${colSpan}">Year: ${params.year} | Generated: ${generatedDate}</td></tr>
          <tr>${headerCells}</tr>
          ${bodyRows}
        </tbody></table>
      </body>
    </html>
  `;

  downloadExcelFile(excel, filename);
  notifySuccess("Data has been extracted, please wait...");
  dialog.value.show = false;
};

const extractData = async () => {
  if (props.module === "enrollment") {
    try {
      await buildEnrollmentExcel();
    } catch (error) {
      notifyError(error);
    }
    return;
  }

  if (params.type == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate type.`,
    });

    return;
  }

  const formData = {
    ...params,
    UserID: EmpID,
  };

  try {
    const response = await cfdStore.printExtractedData(formData);
    notifySuccess("Data has been extracted, please wait...");
    openBlobUrl(response, params.type);
  } catch (error) {
    notifyError(error);
  }
};

const groupOptions = [
  {
    label: "All",
    value: "4",
  },
  {
    label: "Pending",
    value: "0",
  },
  {
    label: "Approved",
    value: "1",
  },
  {
    label: "Disapproved",
    value: "2",
  },
  {
    label: "Cancelled",
    value: "3",
  },
];

const enrollmentGroupOptions = [
  {
    label: "All",
    value: "all",
  },
  {
    label: "Pending Verification",
    value: "0",
  },
  {
    label: "Enrolled",
    value: "1",
  },
  {
    label: "Not Yet Enrolled",
    value: "2",
  },
  {
    label: "Cancelled",
    value: "3",
  },
  {
    label: "Disapproved",
    value: "4",
  },
];
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <div class="row">
        <q-card-section class="row items-center">
          <q-avatar :icon="dialog.icon" text-color="black" />
          <span class="q-ml-sm">{{ dialog.title }}</span>
        </q-card-section>
        <div class="col-12 text-center q-px-md">
          <q-option-group
            v-if="module === 'dismemberment'"
            v-model="params.type"
            :options="groupOptions"
            color="primary"
            inline
          />
          <q-option-group
            v-if="module === 'enrollment'"
            v-model="params.type"
            :options="enrollmentGroupOptions"
            color="primary"
            inline
          />
        </div>
        <div class="col-12 text-center">
          <!-- Year -->
          <q-select
            outlined
            class="col-12 col-md-6 q-py-md q-px-md"
            :options="[
              {
                label: +params.year - 1,
                value: +params.year - 1,
              },
              { label: +params.year, value: +params.year },
              {
                label: +params.year + 1,
                value: +params.year + 1,
              },
            ]"
            label="Year"
            v-model="params.year"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>
        <div class="col-12">
          <q-card-actions align="right">
            <q-btn
              dense
              flat
              label="No"
              color="red"
              v-close-popup
              @click="() => (dialog.show = !dialog.show)"
            />
            <q-btn
              dense
              flat
              label="Generate"
              color="primary"
              @click="extractData"
            />
          </q-card-actions>
        </div>
      </div>
    </CardContainer>
  </q-dialog>
</template>
