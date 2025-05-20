<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "./components/ChipStatus.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useDisciplinaryActionStore } from "src/stores/Employee/DisciplinaryAction/disciplinary-action-store";
import DADialog from "./components/DADialog.vue";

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

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        "disciplinary_action_report_id#_" + details.row_id,
        "status=1,toolbar=1,menubar=1"
      );
    }

    //
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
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

    $q.notify({
      type: "positive",
      message: response.data.message,
    });

    await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }
  loading.value = false;
};

const extractDA = async () => {
  loading.value = true;

  const formData = {
    pay_year: "",
    pay_month: "",
    pay_freq: "",
    type: "",
    type_meaning: "",
    days_param: "",
    query_mode: "",
    category: "",
  };

  try {
    const response = await disciplinaryActionStore.extractDA(formData);

    const { data, message } = response?.data;

    $q.notify({
      type: "positive",
      message: message,
    });

    exportDataToCSV(data, "");
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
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

  try {
    const response = await disciplinaryActionStore.extractSummaryOfDA(formData);

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        "disciplinary_action_report_summary_" + formData.Employee,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    $q.dialog({
      type: "negative",
      message: `${error?.response?.data?.message || "An Error Occured"}`,
    });
  }

  loading.value = false;
  return;
};

const summaryDialog = reactive({
  show: false,
  data: { Employee: null, date_from: "", date_to: "" },
  action: extractSummaryOfDA,
  title: "Extract all DA for a specific period",
});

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
        console.log("hit");
      };
      break;
    case "summary_report":
      dialog.title = "You are about to generate summary of violations.";
      dialog.action = () => {
        console.log("hit");
      };
      break;
    case "per_employee_summary":
      summaryDialog.show = true;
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
        <q-btn-dropdown color="primary" label="Disciplinary Actions">
          <q-list>
            <q-item clickable v-close-popup @click="link.add_page()">
              <q-item-section avatar>
                <q-avatar icon="save" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>New</q-item-label>
              </q-item-section>
            </q-item>
            <q-item
              clickable
              v-close-popup
              @click="confirmAction(null, 'summary_report')"
            >
              <q-item-section avatar>
                <q-avatar icon="print" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Summary Report of Violations </q-item-label>
              </q-item-section>
            </q-item>
            <!-- extract DA -->
            <q-item
              clickable
              v-close-popup
              @click="confirmAction(null, 'extract')"
            >
              <q-item-section avatar>
                <q-avatar icon="list_alt" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Extraction of Employees for DA</q-item-label>
              </q-item-section>
            </q-item>
            <!-- extract DA per emp-->
            <q-item
              clickable
              v-close-popup
              @click="confirmAction(null, 'per_employee_summary')"
            >
              <q-item-section avatar>
                <q-avatar icon="list_alt" color="primary" text-color="white" />
              </q-item-section>
              <q-item-section>
                <q-item-label>DA Report per Employee</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>

        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Cancelled" />
        </q-tabs>
        <q-space />
        <q-select
          outlined
          dense
          class="col-xs-12 col-md-2 q-pa-sm"
          :options="[
            { label: +details.year - 2, value: +details.year - 2 },
            { label: +details.year - 1, value: +details.year - 1 },
            { label: +details.year, value: +details.year },
            { label: +details.year + 1, value: +details.year + 1 },
            { label: +details.year + 2, value: +details.year + 2 },
          ]"
          label="Year"
          v-model="details.year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          class="col-xs-12 col-md-2 q-pa-sm"
          outlined
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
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
          <q-btn
            :disable="true"
            v-if="props.row.cancel == 0 && props.row.done == 0"
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="confirmAction(props.row.UniqueId, 'edit')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmAction(props.row.UniqueId, 'print')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print
            </q-tooltip>
          </q-btn>

          <q-btn
            v-if="props.row.cancel == 0"
            dense
            round
            flat
            icon="cancel"
            align="center"
            @click="confirmAction(props.row.UniqueId, 'cancel')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Cancel
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <DADialog :dialog="summaryDialog" />
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
