<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import TableActionButtons from "src/components/tables/TableActionButtons.vue";
import { useDisciplinaryActionStore } from "src/stores/Employee/DisciplinaryAction/disciplinary-action-store";
import DADialog from "./components/DADialog.vue";
import DAExtractionDialog from "./components/DAExtractionDialog.vue";
import DATableToolbar from "./components/DATableToolbar.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";

const disciplinaryActionStore = useDisciplinaryActionStore();

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const link = redirect();
const tab = ref("");

const details = reactive({
  year: new Date().getFullYear(),
  dump_val: [],
  row_id: "",
  is_hr: SessionStorage.getItem("is_hr"),
  UserID: SessionStorage.getItem("hr_emp_id"),
});
const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

const getRowActions = () => [
  { key: "edit", icon: "edit", tooltip: "Edit" },
  { key: "cancel", icon: "cancel", tooltip: "Cancel" },
  { key: "print", icon: "print", tooltip: "Print" },
];

const getDetails = async () => {
  const response = await disciplinaryActionStore.getDA(details.year);
  rows.value = response;
  details.dump_val = response;

  loading.value = false;
  return;
};

const printDA = async () => {
  loading.value = true;
  try {
    const response = await disciplinaryActionStore.printDA(
      details.row_id,
      details.UserID
    );
    openBlobUrl(
      response,
      "disciplinary_action_report_id#_" + details.row_id
    );

    //
  } catch (error) {
    notifyError(error, "No Data");
  }
  loading.value = false;
};

const cancelDA = async () => {
  loading.value = true;

  const formData = {
    cancel: 1,
    UserID: details.UserID,
  };

  try {
    const response = await disciplinaryActionStore.cancelDA(
      formData,
      details.row_id
    );
    notifySuccess(response.data.message);

    await getDetails();
  } catch (error) {
    notifyError(error, "An Error Occured");
  }
  loading.value = false;
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "print",
  title: "",
  label: "Confirm",
});

const extractSummaryOfDA = async () => {
  loading.value = true;

  const formData = {
    ...summaryDialog.data,
  };
  const employeeId = formData.Employee ?? 0;

  try {
    const response = await disciplinaryActionStore.extractSummaryOfDA({
      ...formData,
      Employee: employeeId,
    });
    openBlobUrl(
      response,
      "disciplinary_action_report_summary_" +
        (employeeId === 0 ? "all" : employeeId)
    );
  } catch (error) {
    notifyError(error, "An Error Occured");
  }

  loading.value = false;
  return;
};

const summaryDialog = reactive({
  show: false,
  data: { Employee: null, date_from: "", date_to: "" },
  employeeLabel: "Employee (Optional)",
  requireEmployee: false,
  action: extractSummaryOfDA,
  title: "Summary Report of Violations",
});

const handleTableAction = (action, row) => {
  confirmAction(row.UniqueId, action);
};

const extractionDialog = reactive({
  show: false,
  title: "Extract employees subject for disciplinary action.",
});

const openSummaryDialog = ({ title, requireEmployee = false }) => {
  summaryDialog.show = true;
  summaryDialog.title = title;
  summaryDialog.requireEmployee = requireEmployee;
  summaryDialog.employeeLabel = requireEmployee
    ? "Employee"
    : "Employee (Optional)";
  summaryDialog.data.Employee = null;
  summaryDialog.data.date_from = "";
  summaryDialog.data.date_to = "";
};

const confirmAction = (id, type) => {
  dialog.title = "Are you sure you want to " + type + " this DA?";

  details.row_id = id;

  switch (type) {
    case "print":
      dialog.show = true;
      dialog.action = printDA;
      break;
    case "cancel":
      dialog.show = true;
      dialog.action = cancelDA;
      break;
    case "edit":
      dialog.show = true;
      dialog.action = () => {
        link.edit_page(details.row_id);
      };
      break;
    case "summary_report":
      openSummaryDialog({
        title: "Summary Report of Violations",
      });
      break;
    case "per_employee_summary":
      openSummaryDialog({
        title: "DA Report per Employee",
        requireEmployee: true,
      });
      break;
  }
};

// for year filter
watch(
  () => details.year,
  async (newVal, oldVal) => {
    if (newVal != "") {
      await getDetails();
    }
  }
);

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = details.dump_val;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.status == newVal);
    }
  }
);

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <!-- :disable="details.is_hr == 1 ? false : true" -->
      <template v-slot:top>
        <DATableToolbar
          :filter="filter"
          :tab="tab"
          :year="details.year"
          @add="link.add_page()"
          @open-extraction="extractionDialog.show = true"
          @open-per-employee-summary="confirmAction(null, 'per_employee_summary')"
          @open-summary-report="confirmAction(null, 'summary_report')"
          @update:filter="filter = $event"
          @update:tab="tab = $event"
          @update:year="details.year = $event"
        />
      </template>

      <template v-slot:body-cell-Wname="props">
        <q-td :props="props">
          <b v-if="props.row.status == 0" style="color: black">{{
            props.row.Wname
          }}</b>

          <b v-else style="color: red">{{ props.row.Wname }} - CANCELLED</b>
        </q-td>
      </template>

      <!-- btns -->
      <template v-slot:body-cell-action="props">
        <q-td>
          <TableActionButtons
            :actions="getRowActions(props.row)"
            @action="handleTableAction($event, props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <DAExtractionDialog :dialog="extractionDialog" />
    <DADialog :dialog="summaryDialog" />
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
