<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns } from "./constants/columns";
import { ref, reactive } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useQuasar } from "quasar";
import { useManagersDTRStore } from "src/stores/Reports/ManagersDTR/managers-dtr-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import EmployeeSelectorManager from "src/components/Selectors/EmployeeSelectorManager.vue";

const InitialValues = {
  Employee: "",
};

const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const finalizedDtrStore = useManagersDTRStore();
const rows = ref([]);
const row_data = ref(null);
const data = reactive(InitialValues);

const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const extract = async () => {
  fetching.value = true;
  rows.value = await finalizedDtrStore.getCutoff(data.Employee);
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
  show.show = true;
  show.action = action;

  if (type == "extract") {
    show.title = "Extract Cutoffs for this Employee?";
  } else if (type == "print") {
    row_data.value = row;
    show.title = "Print this cutoff?";
  } else if (type == "all") {
    show.title = "Print all finalized DTR for this Employee?";
  }
};

const validator = () => {
  if (data.Employee == "") {
    $q.notify({
      type: "negative",
      message: `Employee is required!`,
    });
    return false;
  }
  return true;
};

const printDetails = async () => {
  fetching.value = true;

  const formData = {
    empid: data.Employee,
    month: row_data.value.month,
    year: row_data.value.year,
  };

  try {
    const response = await finalizedDtrStore.print(formData);

    const { responseURL } = response?.request;

    // forms
    window.open(
      responseURL,
      `finalized_managers_dtr_for_${formData.empid}_${formData.month}_${formData.year}`,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}.`,
    });
  }
  fetching.value = false;
};

const printAll = async () => {
  fetching.value = true;

  const formData = {
    empid: data.Employee,
  };

  try {
    const response = await finalizedDtrStore.printAll(formData);

    const { responseURL } = response?.request;

    // forms
    window.open(
      responseURL,
      `finalized_managers_dtr_for_${formData.empid}`,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}.`,
    });
  }
  fetching.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <EmployeeSelectorManager
        :data="data"
        :css="'col-12'"
        :customLabel="'Employee'"
      />
      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn
          class="q-mr-sm"
          color="primary"
          icon="room_preferences"
          label="Extract"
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
          <q-btn
            class="q-mx-md"
            round
            color="primary"
            icon="print"
            @click="showDialog(printAll, 'all', null)"
          >
            <q-tooltip class="bg-primary">Print All Finalized DTR</q-tooltip>
          </q-btn>
          <q-input
            borderless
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
      ></CardContainer
    >
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
  <FormDialog :dialog="show" />
</template>
