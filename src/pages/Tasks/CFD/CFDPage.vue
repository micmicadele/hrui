<script setup>
import { useRouter } from "vue-router";
const router = useRouter();
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { computed, onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { enrollmentColumns } from "./constants/enrollment-columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/CFD/components/ChipStatus.vue";
import EnrollmentChipStatus from "src/pages/Tasks/CFD/components/EnrollmentChipStatus.vue";
import CFDNewRequestMenu from "src/pages/Tasks/CFD/components/CFDNewRequestMenu.vue";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import CFDExcel from "src/components/CustomDialogs/CFDExcel.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import "./CFDPage.css";

const dismembermentRows = ref([]);
const enrollmentRows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const cfdStore = useCFDStore();
const link = redirect();
const emp_id = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const isHrAccess = [true, 1, "1", "true"].includes(is_hr);
const isLoading = ref(false);
const is_member = ref(0);
const enrollment_status = ref("Not Yet Enrolled");
const requestTab = ref("enrollment");
const statusTab = ref("");
const enrollmentStatusTab = ref("");
const dump_val = ref([]);
const enrollmentDump = ref([]);
const row_val = ref();

const getSearchableValue = (value) =>
  String(value ?? "")
    .toLowerCase()
    .trim();

const isOwnEmployeeRow = (row) =>
  Number(row?.empId ?? row?.EmpID ?? row?.empid ?? 0) === Number(emp_id);

const getDetails = async () => {
  let rows = [];

  if (!isHrAccess) {
    rows = await cfdStore.getCFDByRequestor(emp_id);
    return rows.filter(isOwnEmployeeRow);
  }

  return await cfdStore.getAllCFD();
};

const getEnrollmentDetails = async () => {
  let rows = [];

  if (!isHrAccess) {
    rows = await cfdStore.getEnrollmentByRequestor(emp_id);
    return rows.filter(isOwnEmployeeRow);
  }

  return await cfdStore.getAllEnrollment();
};

const checkIfMember = async () => {
  if (!isHrAccess) {
    const response = await cfdStore.checkIfMember(emp_id);
    is_member.value = response.data.is_cfd_member == true ? 1 : 0;
  }
};

const checkEnrollmentStatus = async () => {
  if (!isHrAccess) {
    const response = await cfdStore.getEnrollmentStatus(emp_id);
    enrollment_status.value = response.status;
  }
};

const action = async () => {
  isLoading.value = true;

  const formData = {
    Data: [
      {
        id: row_val.value.id,
        action: "Cancelled",
        approver: row_val.value.approved,
      },
    ],
    action: "Cancelled",
  };

  try {
    const response = await cfdStore.approveCFD(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    dismembermentRows.value = await getDetails();
    dump_val.value = await dismembermentRows.value;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isLoading.value = false;
};

const enrollmentAction = async () => {
  isLoading.value = true;

  const formData = {
    UserID: emp_id,
    Data: [
      {
        id: row_val.value.id,
        action: "Cancelled",
        approver: row_val.value.approved,
      },
    ],
    action: "Cancelled",
  };

  try {
    const response = await cfdStore.approveEnrollment(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    enrollmentRows.value = await getEnrollmentDetails();
    enrollmentDump.value = await enrollmentRows.value;
    applyEnrollmentStatusFilter();
    await checkEnrollmentStatus();
    await checkIfMember();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${
        error.response?.data?.message ?? error.response?.data?.error
      }`,
    });
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: action,
  icon: "help",
  title: "Are you sure?",
  label: "Confirm",
  type: "",
});

const confirmAction = (type, val) => {
  dialog.show = true;
  dialog.type = type;

  switch (type) {
    case "cancel":
      dialog.title =
        "Are you sure you want to " +
        val.action +
        " this dismemberment request?";
      row_val.value = val;
      dialog.action = action;
      break;
    case "enrollmentCancel":
      dialog.title =
        "Are you sure you want to " + val.action + " this enrollment request?";
      row_val.value = val;
      dialog.action = enrollmentAction;
      break;
    case "print":
      dialog.title = "Please select parameters for extraction.";
      break;
    case "enrollmentPrint":
      dialog.title = "Generate Calamity Enrollment Excel?";
      break;
  }
};

const selectRequestType = (type) => {
  if (type == "enrollment") {
    if (!canAddEnrollmentRequest()) {
      return;
    }

    link.enrollment_add_page();
    return;
  }

  if (!canAddDismembermentRequest()) {
    return;
  }

  link.add_page();
};

const isEnrollmentPending = () =>
  enrollment_status.value === "Pending Verification";
const isEnrolled = () => enrollment_status.value === "Enrolled";
const canAddEnrollmentRequest = () =>
  isHrAccess || (!isEnrollmentPending() && !isEnrolled());
const canAddDismembermentRequest = () =>
  isHrAccess || (isEnrolled() && is_member.value == 1);

const isUpdateRequest = (row) => row?.request_type === "update";
const canUpdateEnrollment = (row) =>
  (isHrAccess || isOwnEmployeeRow(row)) && getBsalary(row) > 0 &&
  Number(row.status) !== 0;
const updateEnrollment = (row) => router.push({
  name: "hr-route-calamity-fund-enrollment-update",
  params: { empid: row.empId },
});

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

const viewEnrollment = (row) => {
  const id = getEnrollmentRequestId(row);

  if (!id) {
    $q.notify({
      type: "negative",
      message: "Unable to view enrollment form. Missing request id.",
    });
    return;
  }

  link.enrollment_view_page(id);
};

const getEnrollmentStatusValue = (row) => {
  const rawStatus = row?.status ?? row?.Status ?? row?.enrollment_status;
  const statusText = String(rawStatus ?? "")
    .toLowerCase()
    .trim();
  const bsalary = getBsalary(row);

  if (isUpdateRequest(row)) {
    return Number(rawStatus) === 2 ? 4 : Number(rawStatus);
  }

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

const shouldShowEnrollmentApprover = (row) =>
  getEnrollmentStatusValue(row) === 0;

const getEnrollmentStatusLabel = (status) => {
  switch (Number(status)) {
    case 0:
      return "Pending Verification";
    case 1:
      return "Enrolled";
    case 2:
      return "Not Yet Enrolled";
    case 3:
      return "Cancelled";
    case 4:
      return "Disapproved";
    default:
      return "";
  }
};

const applyEnrollmentStatusFilter = () => {
  enrollmentRows.value = enrollmentDump.value.map((row) => ({
    ...row,
    status: getEnrollmentStatusValue(row),
    Pending_Approver: shouldShowEnrollmentApprover(row)
      ? row.Pending_Approver
      : "",
  }));

  if (enrollmentStatusTab.value === "") {
    enrollmentRows.value = enrollmentRows.value.filter((row) =>
      [0, 1, 2, 3, 4].includes(getEnrollmentStatusValue(row))
    );
    return;
  }

  enrollmentRows.value = enrollmentRows.value.filter((row) => {
    const status = getEnrollmentStatusValue(row);

    return (enrollmentStatusTab.value === "1" && getBsalary(row) > 0) ||
      String(status) === enrollmentStatusTab.value;
  });
};

const filteredEnrollmentRows = computed(() => {
  const search = getSearchableValue(filter.value);

  if (!search) {
    return enrollmentRows.value;
  }

  return enrollmentRows.value.filter((row) => {
    const searchableRow = {
      ...row,
      statusLabel: getEnrollmentStatusLabel(row.status),
    };

    return Object.values(searchableRow).some((value) =>
      getSearchableValue(value).includes(search)
    );
  });
});

watch(
  () => statusTab.value,
  (newVal) => {
    dismembermentRows.value = dump_val.value;
    if (newVal != "") {
      dismembermentRows.value = dismembermentRows.value.filter(
        (row) => row.status == newVal
      );
    }
  }
);

watch(() => enrollmentStatusTab.value, applyEnrollmentStatusFilter);

onMounted(async () => {
  try {
    await checkIfMember();
    await checkEnrollmentStatus();
    dismembermentRows.value = await getDetails();
    enrollmentRows.value = await getEnrollmentDetails();
    dump_val.value = await dismembermentRows.value;
    enrollmentDump.value = await enrollmentRows.value;
    applyEnrollmentStatusFilter();
  } catch (error) {
    $q.notify({
      type: "negative",
      message:
        error.response?.data?.message ??
        error.response?.data?.error ??
        "Unable to load calamity fund records.",
    });
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      v-if="requestTab == 'enrollment'"
      :dense="$q.screen.lt.md"
      :rows="filteredEnrollmentRows"
      :columns="enrollmentColumns"
      row-key="empId"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <div class="full-width">
          <div class="cfd-toolbar-row">
            <div class="cfd-toolbar-left">
              <CFDNewRequestMenu
                :can-add-enrollment="canAddEnrollmentRequest()"
                :can-add-dismemberment="canAddDismembermentRequest()"
                @select="selectRequestType"
              />
            </div>
            <q-tabs
              v-model="requestTab"
              narrow-indicator
              dense
              align="center"
              class="cfd-main-tabs text-secondary"
            >
              <q-tab name="enrollment" label="Enrollment" />
              <q-tab name="dismemberment" label="Dismemberment" />
            </q-tabs>
            <div class="cfd-toolbar-right">
              <q-btn
                v-if="isHrAccess || is_member == 1"
                color="primary q-px-md"
                dense
                flat
                icon="archive"
                align="center"
                @click="confirmAction('enrollmentPrint', { action: 'print' })"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  Generate Excel
                </q-tooltip>
              </q-btn>
              <q-input
                borderless
                dense
                debounce="300"
                v-model="filter"
                placeholder="Search"
              >
                <template v-slot:append>
                  <q-icon name="search" />
                </template>
              </q-input>
            </div>
          </div>

          <div class="cfd-subtabs-row q-mt-sm">
            <q-tabs
              v-model="enrollmentStatusTab"
              narrow-indicator
              dense
              align="center"
              class="cfd-status-tabs text-secondary"
            >
              <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="0"
                label="Pending Verification"
              />
              <q-tab :ripple="{ color: 'primary' }" name="1" label="Enrolled" />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="2"
                label="Not Yet Enrolled"
              />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="3"
                label="Cancelled"
              />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="4"
                label="Disapproved"
              />
            </q-tabs>
          </div>
        </div>
      </template>

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <template v-if="isUpdateRequest(props.row)">
            <q-chip v-if="getBsalary(props.row) > 0" color="green" text-color="white" size="12px">Enrolled</q-chip>
            <q-chip v-else color="grey-9" text-color="white" size="12px">Not Yet Enrolled</q-chip>
          </template>
          <EnrollmentChipStatus v-else
            :status="getEnrollmentStatusValue(props.row)"
            :bsalary="getBsalary(props.row)"
          />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="!canUpdateEnrollment(props.row)"
            flat dense round
            :color="canUpdateEnrollment(props.row) ? 'black' : 'grey-6'"
            icon="edit_location_alt"
            aria-label="Update Address / Home Photos"
            @click="updateEnrollment(props.row)"
          >
            <q-tooltip>Update Address / Home Photos</q-tooltip>
          </q-btn>
          <q-btn
            :disable="!hasEnrollmentRequest(props.row)"
            dense
            round
            flat
            icon="visibility"
            color="blue-10"
            align="center"
            @click="viewEnrollment(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              View
            </q-tooltip>
          </q-btn>
          <q-btn
            :disable="
              !((props.row.empId == emp_id || isHrAccess) && props.row.status == 0)
            "
            dense
            round
            flat
            icon="cancel"
            color="red-10"
            align="center"
            @click="
              confirmAction('enrollmentCancel', {
                action: 'cancel',
                ...props.row,
              })
            "
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Cancel
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <q-table
      v-if="requestTab == 'dismemberment'"
      :dense="$q.screen.lt.md"
      :rows="dismembermentRows"
      :columns="columns"
      row-key="rsno"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <div class="full-width">
          <div class="cfd-toolbar-row">
            <div class="cfd-toolbar-left">
              <CFDNewRequestMenu
                :can-add-enrollment="canAddEnrollmentRequest()"
                :can-add-dismemberment="canAddDismembermentRequest()"
                @select="selectRequestType"
              />
            </div>
            <q-tabs
              v-model="requestTab"
              narrow-indicator
              dense
              align="center"
              class="cfd-main-tabs text-secondary"
            >
              <q-tab name="enrollment" label="Enrollment" />
              <q-tab name="dismemberment" label="Dismemberment" />
            </q-tabs>
            <div class="cfd-toolbar-right">
              <q-btn
                v-if="isHrAccess || is_member == 1"
                color="primary q-px-md"
                dense
                flat
                icon="archive"
                align="center"
                @click="confirmAction('print', { action: 'print' })"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  Generate Excel
                </q-tooltip>
              </q-btn>
              <q-input
                borderless
                dense
                debounce="300"
                v-model="filter"
                placeholder="Search"
              >
                <template v-slot:append>
                  <q-icon name="search" />
                </template>
              </q-input>
            </div>
          </div>

          <div class="cfd-subtabs-row q-mt-sm">
            <q-tabs
              v-model="statusTab"
              narrow-indicator
              dense
              align="center"
              class="cfd-status-tabs text-secondary"
            >
              <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
              <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
              <q-tab :ripple="{ color: 'primary' }" name="1" label="Approved" />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="2"
                label="Disapproved"
              />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="3"
                label="Cancelled"
              />
            </q-tabs>
          </div>
        </div>
      </template>

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            v-if="
              (props.row.empId == emp_id || isHrAccess) && props.row.status == 0
            "
            dense
            round
            flat
            icon="cancel"
            align="center"
            @click="confirmAction('cancel', { action: 'cancel', ...props.row })"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Cancel
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <FormDialog
      v-if="dialog.type == 'cancel' || dialog.type == 'enrollmentCancel'"
      :dialog="dialog"
    />
    <CFDExcel v-if="dialog.type == 'print'" :dialog="dialog" />
    <CFDExcel
      v-if="dialog.type == 'enrollmentPrint'"
      :dialog="dialog"
      module="enrollment"
      :rows="filteredEnrollmentRows"
      :search="filter"
    />

    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
