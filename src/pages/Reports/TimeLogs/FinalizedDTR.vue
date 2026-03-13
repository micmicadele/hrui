<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns } from "./constants/columns";
import { ref, reactive, onMounted, watch } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";
import { SessionStorage, useQuasar } from "quasar";
import { useFinalizedDTRStore } from "src/stores/Reports/FinalDTRPerEmp/final-dtr-emp-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import DatePeriodDialog from "src/components/CustomDialogs/DatePeriodDialog.vue";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";

const InitialValues = {
  Employee: "",
  type: "employee",
  Branches: "",
};

const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const finalizedDtrStore = useFinalizedDTRStore();
const rows = ref([]);
const row_data = ref(null);
const data = reactive(InitialValues);
const is_hr = SessionStorage.getItem("is_hr");
const EmpID = SessionStorage.getItem("auth-store");
const transactionType = ref("print");

const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const date_dialog = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
  data: { start_date: "", end_date: "" },
  state: false,
});

const extract = async () => {
  fetching.value = true;
  rows.value = await finalizedDtrStore.getCutoff(
    data.type == "division" ? data.Branches : data.Employee,
    data.type
  );
  if (rows.value.length == 0) {
    $q.notify({
      type: "negative",
      message: `No Records Found!`,
    });
  }
  fetching.value = false;
};

const showDialog = (action, type, row) => {
  const valid = validator();
  if (!valid) {
    return;
  }

  if (type == "extract") {
    show.show = true;
    show.action = action;
    show.title =
      "Extract Cutoffs for this " +
      (data.type == "division" ? "Division" : "Employee") +
      "?";
  } else if (type == "print") {
    show.show = true;
    show.action = action;
    row_data.value = row;
    show.title = "Print this cutoff?";
    transactionType.value = "print";
  } else if (type == "all") {
    show.show = true;
    show.action = action;
    show.title =
      "Print all finalized DTR for this " +
      (data.type == "division" ? "Division" : "Employee") +
      "?";
    transactionType.value = "print";
  } else if (type == "range") {
    date_dialog.show = true;
    date_dialog.action = action;
    date_dialog.title =
      "Extract DTR for this " +
      (data.type == "division" ? "Division" : "Employee") +
      "?";
    transactionType.value = "print";
  } else if (type == "excel-all") {
    show.show = true;
    show.action = action;
    show.title =
      "Generate excel - all finalized DTR for this " +
      (data.type == "division" ? "Division" : "Employee") +
      "?";
    transactionType.value = "excel";
  } else if (type == "excel-range") {
    date_dialog.show = true;
    date_dialog.action = action;
    date_dialog.title =
      "Extract DTR for this " +
      (data.type == "division" ? "Division" : "Employee") +
      "?";
    transactionType.value = "excel";
  }
};

const validator = () => {
  let particulars = data.type == "division" ? data.Branches : data.Employee;
  if (particulars == "") {
    $q.notify({
      type: "negative",
      message: `${
        data.type == "division" ? "Division" : "Employee"
      } is required!`,
    });
    return false;
  }
  return true;
};

const printDetails = async () => {
  fetching.value = true;

  const formData = {
    particulars: data.type == "division" ? data.Branches : data.Employee,
    month: row_data.value.month,
    type: data.type,
    year: row_data.value.year,
  };

  try {
    const response = await finalizedDtrStore.print(formData);

    // forms
    window.open(
      response,
      `finalized_dtr_for_${formData.particulars}_${formData.month}_${formData.year}`,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message || "An Error Occured"}.`,
    });
  }
  fetching.value = false;
};

const printAll = async () => {
  fetching.value = true;

  const formData = {
    particulars: data.type == "division" ? data.Branches : data.Employee,
    type: data.type,
    typeOfDoc: transactionType.value,
  };

  try {
    const response = await finalizedDtrStore.printAll(formData);

    // forms
    if (transactionType.value == "print") {
      window.open(
        response,
        `finalized_dtr_for_${formData.particulars}`,
        "status=1,toolbar=1,menubar=1"
      );
    } else {
      exportDataToCSV(response);
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message || "An Error Occured"}.`,
    });
  }
  fetching.value = false;
};

const printRange = async () => {
  fetching.value = true;
  date_dialog.state = true;

  if (date_dialog.data.start_date == "" || date_dialog.data.end_date == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate date period.`,
    });
    fetching.value = false;
    return;
  }

  const formData = {
    particulars: data.type == "division" ? data.Branches : data.Employee,
    type: data.type,
    start_period: date_dialog.data.start_date,
    end_period: date_dialog.data.end_date,
    typeOfDoc: transactionType.value,
  };

  try {
    const response = await finalizedDtrStore.printRange(formData);

    // forms
    if (transactionType.value == "print") {
      window.open(
        response,
        `finalized_dtr_for_${formData.particulars}_${formData.start_period}_${formData.end_period}`,
        "status=1,toolbar=1,menubar=1"
      );
    } else {
      //excel
      exportDataToCSV(response);
    }

    date_dialog.show = false;
    date_dialog.data.start_date = "";
    date_dialog.data.end_date = "";
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message || "An Error Occured"}.`,
    });
  }
  date_dialog.state = false;
  fetching.value = false;
};

onMounted(async () => {
  if (is_hr == 0) {
    data.Employee = +EmpID;
    await extract();
  }
});

watch(
  () => data.type,
  (newVal) => {
    // Reset selections when type changes
    if (newVal == "employee") {
      data.Employee = "";
    } else if (newVal == "division") {
      data.Branches = "";
    }
    rows.value = [];
  }
);
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer v-if="is_hr == 1">
      <div class="text-left q-gutter-md q-mt-sm q-mr-md">
        <q-radio
          v-model="data.type"
          checked-icon="task_alt"
          unchecked-icon="panorama_fish_eye"
          val="employee"
          label="Per Employee"
        />
        <q-radio
          v-model="data.type"
          checked-icon="task_alt"
          unchecked-icon="panorama_fish_eye"
          val="division"
          label="Per Division"
        />
      </div>
      <BranchSelector
        :data="data"
        :css="'col-12 q-pa-md'"
        :custom_label="'Branch'"
        v-if="data.type == 'division'"
      />
      <EmployeeSelectorAll
        :data="data"
        :css="'col-12'"
        :customLabel="'Employee'"
        v-if="data.type == 'employee'"
      />
      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn
          color="primary"
          icon="room_preferences"
          label="Extract Cutoff"
          @click="showDialog(extract, 'all', null)"
        />
      </div>
    </CardContainer>

    <CardContainer v-if="rows.length > 0">
      <q-table
        flat
        bordered
        dense
        :rows="rows"
        :columns="columns"
        row-key="id"
        :filter="filter"
        :loading="fetching"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records available."
      >
        <template v-slot:top>
          <h5>Payroll Cutoffs</h5>
          <q-space />
          <q-btn-dropdown
            class="q-mr-md"
            split
            color="primary"
            push
            glossy
            no-caps
            icon="print"
            label="Print"
          >
            <q-list>
              <q-item
                clickable
                v-close-popup
                @click="showDialog(printAll, 'all', null)"
              >
                <q-item-section>
                  <q-item-label>All Finalized DTR</q-item-label>
                </q-item-section>

                <q-tooltip class="bg-primary"
                  >Print all finalized DTR</q-tooltip
                >
              </q-item>
              <q-item
                clickable
                v-close-popup
                @click="showDialog(printAll, 'excel-all', null)"
              >
                <q-item-section>
                  <q-item-label>Generate Excel for Finalized DTR</q-item-label>
                </q-item-section>

                <q-tooltip class="bg-primary"
                  >Generate all finalized DTR</q-tooltip
                >
              </q-item>

              <q-item
                clickable
                v-close-popup
                @click="showDialog(printRange, 'range', null)"
              >
                <q-item-section>
                  <q-item-label>Finalized DTR by date</q-item-label>
                </q-item-section>

                <q-tooltip class="bg-primary"
                  >Print finalized DTR by date</q-tooltip
                >
              </q-item>

              <q-item
                clickable
                v-close-popup
                @click="showDialog(printRange, 'excel-range', null)"
              >
                <q-item-section>
                  <q-item-label
                    >Generate Excel Finalized DTR by date</q-item-label
                  >
                </q-item-section>

                <q-tooltip class="bg-primary"
                  >Generate finalized DTR by date</q-tooltip
                >
              </q-item>
            </q-list>
          </q-btn-dropdown>

          <q-input
            outlined
            dense
            debounce="300"
            class="col-xs-12 col-md-2 q-mr-md"
            v-model="filter"
            placeholder="Search"
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>

        <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="print"
              align="center"
              @click="showDialog(printDetails, 'print', props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "PRINT DTR" }}
              </q-tooltip>
            </q-btn>
          </q-td>
        </template></q-table
      >
    </CardContainer>
    <DatePeriodDialog :dialog="date_dialog" />
    <FormDialog :dialog="show" />
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
</template>
