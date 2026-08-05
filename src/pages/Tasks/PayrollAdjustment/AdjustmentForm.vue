<script setup>
import moment from "moment";
import { SessionStorage } from "quasar";
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { usePayrollAdjustmentStore } from "src/stores/Tasks/PayrollAdjustment/payroll-adj-store";
import { onMounted, reactive, watch, toRefs, computed } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const adjStore = usePayrollAdjustmentStore();
const minDate = moment().format("YYYY/MM/DD");
const userID = SessionStorage.getItem("auth-store");

const select_props = reactive({
  adjustment_types: [],
  adjustment_types_copy: [],
  overtime_types: [],
  overtime_types_copy: [],
});

const displayedComputation = reactive({
  computed_amt: 0,
  amt: 0,
  excess_amt: 0,
  BSAmt: 0,
  minute_rate: 0,
  daily_rate: 0,
});

const emp_details = reactive({
  BSAmt: 0,
  minute_rate: 0,
  daily_rate: 0,
  Wname: "",
  month: "",
  year: "",
  pay_period: "",
  LevelID: 0,
  PayFreq: "",
  UserLevel: 4,
});

const notValid = () => {
  if (parseInt(emp_details?.LevelID) < parseInt(emp_details?.UserLevel)) {
    return true;
  }

  return false;
};

const getEmployeeDetails = async () => {
  const response = await adjStore.getEmployeeDetails(data.value.empid, userID);

  const { data: details } = response;

  Object.assign(emp_details, details);
  console.log(notValid());
  emp_details.minute_rate = details.minute_rate.toFixed(4);
  //
  displayedComputation.BSAmt = notValid() ? 0 : details.BSAmt;
  displayedComputation.minute_rate = notValid()
    ? 0
    : details.minute_rate.toFixed(4);

  displayedComputation.daily_rate = notValid() ? 0 : details.daily_rate;

  //
  data.value.pay_period = emp_details.pay_period;
  data.value.month = emp_details.month;
  data.value.year = emp_details.year;
  data.value.payfreq = emp_details.PayFreq;
};

const getAdjustmentTypes = async () => {
  const response = await adjStore.getAdjustmentTypes();

  select_props.adjustment_types = response;
  select_props.adjustment_types_copy = response;
};

const getOvertimeTypes = async () => {
  const response = await adjStore.getOvertimeTypes();

  select_props.overtime_types = response;
  select_props.overtime_types_copy = response;
};

const showDialog = () => {
  dialog.value.icon = "save";
  dialog.value.title = "Are you sure you want to save the details?";
  dialog.value.label = "Save";
  dialog.value.action = action;
  dialog.value.show = true;
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    switch (type) {
      case "adjustment":
        select_props.adjustment_types =
          select_props.adjustment_types_copy.filter(
            (v) => v.Description.toLocaleLowerCase().indexOf(needle) > -1
          );
        break;
      case "overtime":
        select_props.overtime_types = select_props.overtime_types_copy.filter(
          (v) => v.OvDesc.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
    }
  });
};

const totalAmount = computed(() => {
  const total = () => {
    let x = data.value.particular;

    let rate =
      data.value.type == "day"
        ? emp_details.daily_rate
        : emp_details.minute_rate;

    let computed = 0;
    let excess = 0;

    if (data.value.type == "day") {
      computed = x * rate;
    }

    if (data.value.type == "min" && data.value.otno != null) {
      const computed_overtime = computeOvertime(x, rate, data.value.otno);
      computed = computed_overtime.computed;
      excess = computed_overtime.excess;
    }

    if (data.value.type == "min" && data.value.otno == null) {
      computed = x * rate;

      if (data.value.adjustment == 16 || data.value.adjustment == 19) {
        computed = x * rate * 0.1;
      }
    }

    if (x == 0 || x == null || rate == "" || rate == null) {
      computed = 0;
      excess = 0;
    }

    if (data.value.type == "amt") {
      computed = data.value.computed_amt;
    }

    //indicate if deduction or not
    let multiplier = data.value.is_deduction == true ? -1 : 1;

    data.value.computed_amt = computed.toFixed(4) * multiplier;
    data.value.excess_amt = excess.toFixed(4) * multiplier;
    data.value.amt = (computed + excess).toFixed(4) * multiplier;

    displayedComputation.computed_amt = notValid()
      ? 0
      : computed.toFixed(4) * multiplier;
    displayedComputation.excess_amt = notValid()
      ? 0
      : excess.toFixed(4) * multiplier;
    displayedComputation.amt = notValid()
      ? 0
      : (computed + excess).toFixed(4) * multiplier;

    const total = notValid() ? 0 : (computed + excess) * multiplier;

    return total.toFixed(2);
  };

  return total();
});

watch(
  () => data.value.adjustment,
  async (newVal, oldVal) => {
    if (newVal != "") {
      checkIfMinDay(newVal);
      if (data.value.firstChange) {
        data.value.firstChange = false;
      } else {
        select_props.overtime_types = [];
        select_props.overtime_types_copy = [];

        data.value.otno = null;
        data.value.otdetails = " ";
        data.value.particular = 0;
        data.value.computed_amt = 0;
        data.value.excess_amt = 0;
      }
      //get
      if (newVal == 1 || newVal == 20) {
        await getOvertimeTypes();
      }
    }
  }
);

const checkIfMinDay = (adjid) => {
  switch (true) {
    //positive
    case adjid == 1 || adjid == 2 || adjid == 3 || adjid == 16:
      data.value.type = "min";
      data.value.is_deduction = false;
      break;
    case adjid == 4 || adjid == 5 || adjid == 6 || adjid == 8 || adjid == 9:
      data.value.type = "day";
      data.value.is_deduction = false;
      break;

    case adjid == 7 || adjid == 10 || adjid == 17 || adjid == 18 || adjid == 21:
      data.value.type = "amt";
      data.value.is_deduction = false;
      break;

    // deduct
    case adjid == 13 || adjid == 14 || adjid == 19 || adjid == 20:
      data.value.type = "min";
      data.value.is_deduction = true;
      break;

    case adjid == 11 || adjid == 12 || adjid == 15:
      data.value.type = "day";
      data.value.is_deduction = true;
      break;
  }
};

const computeOvertime = (particulars, rate, overtime_code) => {
  let computed = 0;
  let excess = 0;

  if (
    parseInt(emp_details.LevelID ?? 4) == 3 ||
    parseInt(emp_details.LevelID ?? 4) == 4
  ) {
    //ot details
    const overtime_details = select_props.overtime_types_copy.filter(
      (obj) => obj.OvID === overtime_code
    );

    data.value.otdetails = overtime_details[0]?.OvDesc;

    let overtime_rate =
      +parseInt(emp_details.LevelID ?? 4) === 3
        ? 1
        : +overtime_details[0]?.OvRate / 100;
    let overtime_rate_excess =
      +parseInt(emp_details.LevelID ?? 4) === 3
        ? 1
        : +overtime_details[0]?.PlusXS / 100;

    //params
    let less_8 = 0;
    let excess_8 = 0;

    //determine if with excess
    if (particulars >= 480) {
      less_8 = 480;
      excess_8 = particulars - 480;
    } else {
      less_8 = particulars;
    }

    //for excess
    if (overtime_code == 1) {
      excess = rate * excess_8 * overtime_rate;
    } else {
      excess = rate * excess_8 * overtime_rate * overtime_rate_excess;
    }

    if (
      emp_details.PayFreq == "Semi-Monthly" &&
      (overtime_code == 3 || overtime_code == 7)
    ) {
      overtime_rate -= 1;
    }

    //for regular
    computed = less_8 * rate * overtime_rate;
  }

  return { computed: computed, excess: excess };
};

onMounted(async () => {
  await getAdjustmentTypes();

  //get employee details
  await getEmployeeDetails();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Adjustment Details</p>
      <div class="row items-center">
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-3 q-pa-md"
          label="Employee Name"
          v-model="emp_details.Wname"
        />

        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-3 q-pa-md"
          label="Adjustment Period"
          v-model="emp_details.pay_period"
        />

        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-3 q-pa-md"
          label="Pay Month"
          v-model="emp_details.month"
        />
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-3 q-pa-md"
          label="Pay Year"
          v-model="emp_details.year"
        />
      </div>

      <div class="row items-center">
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-4 q-pa-md"
          label="Basic Salary"
          type="number"
          v-model="displayedComputation.BSAmt"
        />
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-4 q-pa-md"
          label="Daily Rate"
          type="number"
          v-model="displayedComputation.daily_rate"
        />
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-4 q-pa-md"
          label="Minute Rate"
          type="number"
          v-model="displayedComputation.minute_rate"
        />
      </div>

      <div class="row items-center">
        <q-input
          class="col-xs-12 col-md-4 q-pa-md"
          label="Date to be Adjusted"
          outlined
          v-model="data.adjdate"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="data.adjdate"
                  :options="(date) => date <= minDate"
                  mask="YYYY-MM-DD"
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-select
          use-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          :options="select_props.adjustment_types"
          hide-selected
          fill-input
          label="Adjustment Type"
          v-model="data.adjustment"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'adjustment')
          "
          option-label="Description"
          option-value="Adjid"
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>

        <q-select
          :readonly="select_props.overtime_types.length == 0"
          use-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          :options="select_props.overtime_types"
          hide-selected
          fill-input
          label="Overtime Type"
          v-model="data.otno"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'overtime')
          "
          option-label="OvDesc"
          option-value="OvID"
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

      <div class="row items-center">
        <q-input
          :readonly="data.type == 'amt' || data.type == ''"
          outlined
          type="number"
          step="any"
          class="col-xs-12 col-md-3 q-pa-md"
          :label="
            data.type == 'min'
              ? 'Minute(s)'
              : data.type == 'day'
              ? 'Day(s)'
              : 'Minute(s) / Day(s)'
          "
          v-model="data.particular"
        />

        <q-input
          outlined
          :readonly="
            data.type == 'min' || data.type == 'day' || data.type == ''
          "
          class="col-xs-12 col-md-3 q-pa-md"
          label="Amount"
          type="number"
          step="any"
          v-model="displayedComputation.computed_amt"
        />

        <q-input
          outlined
          readonly
          type="number"
          step="any"
          class="col-xs-12 col-md-3 q-pa-md"
          label="Excess"
          v-model="displayedComputation.excess_amt"
        />

        <q-input
          outlined
          readonly
          step="any"
          class="col-xs-12 col-md-3 q-pa-md"
          label="Total"
          v-model="totalAmount"
        />
      </div>

      <div class="row items-center">
        <q-input
          outlined
          class="col-12 q-pa-md"
          label="Reason"
          type="textarea"
          v-model="data.remarks"
        />
      </div>
      <!-- save form -->
      <div align="right">
        <q-btn
          :label="'Save'"
          :icon="'save'"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>
  </q-form>
  <!--Dialog Component-->
  <FormDialog :dialog="dialog" />
</template>
