<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { useLoanLedgerStore } from "src/stores/Reports/LoanLedger/loan-ledger-store";
import { onMounted, reactive, watch, toRefs, computed, ref } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const loanLedgerStore = useLoanLedgerStore();

const select_props = reactive({
  loan_types: [],
  loan_types_copy: [],
  sub_types: [],
  sub_types_copy: [],
});

const getLoanTypes = async () => {
  const response = await loanLedgerStore.getLoanTypes();

  select_props.loan_types = response;
  select_props.loan_types_copy = response;
};

const getLoanSubTypes = async (loanid) => {
  const response = await loanLedgerStore.getLoanSubTypes(loanid);

  select_props.sub_types = response;
  select_props.sub_types_copy = response;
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
      case "loan":
        select_props.loan_types = select_props.loan_types_copy.filter(
          (v) => v.LoanType.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      case "sub_type":
        select_props.sub_types = select_props.sub_types_copy.filter(
          (v) => v.SubType.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
    }
  });
};

const monthlyAmort = computed(() => {
  const total = () => {
    let x = data.value.LoanBal;
    let y = data.value.Terms;

    let amt = x / y;

    if (x == 0 || y == null || y == 0 || y == null) {
      amt = 0;
    }

    data.value.LoanDue = amt.toFixed(4); // 2026-09-01 - pinapapalit ni maam hiyas into 1 decimal place // binalik ko 2026-09-04
    return data.value.LoanDue;
  };

  return total();
});

watch(
  () => data.value.LTypeID,
  async (newVal, oldVal) => {
    if (newVal != "") {
      if (data.value.firstChange) {
        data.value.firstChange = false;
      } else {
        select_props.sub_types = [];
        select_props.sub_types_copy = [];

        data.value.LSubID = null;
      }
      //get
      await getLoanSubTypes(newVal);
    }
  }
);

onMounted(async () => {
  await getLoanTypes();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Loan Details</p>
      <div class="row items-center">
        <EmployeeSelector
          :data="data"
          :css="'col-12'"
          :customLabel="'Employee Name'"
          v-bind:readonly="true"
        />
      </div>

      <div class="row items-center">
        <q-input
          class="col-xs-12 col-md-4 q-pa-md"
          label="Loan Date"
          outlined
          v-model="data.LDate"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.LDate" mask="YYYY-MM-DD">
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
          :options="select_props.loan_types"
          hide-selected
          fill-input
          label="Loan Type"
          v-model="data.LTypeID"
          @filter="(val, update, abort) => filterFn(val, update, abort, 'loan')"
          option-label="LoanType"
          option-value="LTypeID"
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
          :readonly="select_props.sub_types.length == 0"
          use-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          :options="select_props.sub_types"
          hide-selected
          fill-input
          label="Loan Sub Type"
          v-model="data.LSubID"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'sub_type')
          "
          option-label="SubType"
          option-value="SubID"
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
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Amount"
          type="number"
          v-model="data.LoanAmt"
        />

        <q-input
          outlined
          type="number"
          class="col-xs-12 col-md-4 q-pa-md"
          label="Terms"
          v-model="data.Terms"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Monthly Amortiziation"
          v-model="monthlyAmort"
        />
      </div>

      <!--  -->

      <div class="row items-center">
        <q-input
          class="col-xs-12 col-md-4 q-pa-md"
          label="First Due Date"
          outlined
          v-model="data.FirstDueDate"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.FirstDueDate" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-input
          outlined
          type="number"
          class="col-xs-12 col-md-4 q-pa-md"
          label="Loan Balance"
          v-model="data.LoanBal"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Reference"
          v-model="data.RefNo"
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
