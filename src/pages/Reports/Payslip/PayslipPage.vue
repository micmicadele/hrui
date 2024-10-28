<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns } from "./constants/columns";
import { ref, reactive, watch } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import { SessionStorage, useQuasar } from "quasar";
import { usePayslipStore } from "src/stores/Reports/Payslip/payslip-store";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const InitialValues = {
  Employee: "",
  Division: "",
  pay_freq: "",
  type: "extract",
};

const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const payslipStore = usePayslipStore();
const rows = ref([]);
const row_val = ref(null);
const emp_id = SessionStorage.getItem("auth-store");

const payslip = reactive(InitialValues);

const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const extract = async () => {
  fetching.value = true;
  const formData = {
    UserID: emp_id,
    empid: payslip.Employee,
    month: payslip.month,
    year: payslip.year,
    division: payslip.Division,
    payfreq: payslip.pay_freq,
    type: payslip.type,
  };

  try {
    const response = await payslipStore.getPayrollCutoffs(formData);

    rows.value = response;

    if (rows.value > 0) {
      $q.notify({
        type: "negative",
        message: `No Data Found.`,
      });
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  fetching.value = false;
};

const showDialog = (row_data, act_type = "extract") => {
  const valid = validator();
  if (valid) {
    show.show = true;
    row_val.value = row_data;

    if (act_type == "extract") {
      show.action = extract;

      if (payslip.type == "extract") {
        show.title = "Extract All Cutoffs for this Employee?";
      } else if (payslip.type == "batch") {
        show.title = "Generate payslips for this division?";
      }
    }

    if (act_type == "print") {
      if (payslip.type == "extract") {
        show.action = printIndividual;
        show.title = "Print this cutoff?";
      } else if (payslip.type == "batch") {
        show.action = printBatchPayslips;
        show.title = "Generate payslips for this division?";
      }
    }
  }
};

const validator = () => {
  if (payslip.Employee == "" && payslip.type == "extract") {
    $q.notify({
      type: "negative",
      message: `Employee is required!`,
    });
    return false;
  }

  if (payslip.type == "batch") {
    if (payslip.Division == "") {
      $q.notify({
        type: "negative",
        message: `Division is required!`,
      });
      return false;
    }
    if (payslip.pay_freq == "") {
      $q.notify({
        type: "negative",
        message: `Pay Frequency is required!`,
      });
      return false;
    }
  }
  return true;
};

const printBatchPayslips = async () => {
  fetching.value = true;

  const formData = {
    UserID: emp_id,
    division: payslip.Division,
    payfreq: payslip.pay_freq,
    month: row_val.value.pmonth,
    year: row_val.value.pyear,
  };

  try {
    const response = await payslipStore.print(formData, payslip.type);

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        "batchPAYSLIP_" +
          formData.division +
          "_" +
          formData.pay_freq +
          "_FOR_" +
          formData.month +
          "_" +
          formData.year,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  fetching.value = false;
};

const printIndividual = async () => {
  fetching.value = true;

  const formData = {
    UserID: emp_id,
    empid: payslip.Employee,
    month: row_val.value.pmonth,
    year: row_val.value.pyear,
    type: "officer",
  };

  try {
    const response = await payslipStore.print(formData);

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        "myPAYSLIP_" +
          formData.empid +
          "_FOR_" +
          formData.month +
          "_" +
          formData.year,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  fetching.value = false;
};

watch(
  () => payslip.type,
  (newVal, oldVal) => {
    rows.value = [];
  }
);
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="q-gutter-sm">
        <q-radio v-model="payslip.type" val="extract" label="Per Employee" />
        <q-radio v-model="payslip.type" val="batch" label="Per Division" />
      </div>
      <div class="row">
        <EmployeeSelectorAll
          v-if="payslip.type == 'extract'"
          :data="payslip"
          :css="'col-xs-12 q-pa-md'"
          :custom_label="'Employee'"
        />
        <BranchSelector
          v-if="payslip.type == 'batch'"
          :data="payslip"
          :css="'col-xs-12 col-md-6 q-pa-md'"
          :custom_label="'Branch'"
        />
        <q-select
          use-input
          v-if="payslip.type == 'batch'"
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          :options="[{ value: 'Monthly' }, { value: 'Semi-Monthly' }]"
          hide-selected
          fill-input
          label="Pay Frequency"
          v-model="payslip.pay_freq"
          option-label="value"
          option-value="value"
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>
      </div>
      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn
          class="q-mr-sm"
          color="primary"
          icon="room_preferences"
          label="Extract"
          @click="
            () => {
              showDialog(null, 'extract');
            }
          "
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
        row-key="EmpID"
        :filter="filter"
        :loading="fetching"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records available."
      >
        <template v-slot:top>
          <h5>Cutoffs</h5>
          <q-space />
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
        <template v-slot:body-cell-status="props">
          <q-td :props="props">
            <ChipStatus :status="+props.row.status" />
          </q-td>
        </template>

        <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="print"
              align="center"
              @click="
                () => {
                  showDialog(props.row, 'print');
                }
              "
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "PRINT" }}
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
