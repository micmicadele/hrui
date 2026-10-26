/* eslint-disable vue/no-mutating-props */
<script setup>
import moment from "moment";
import { toRef, reactive, onMounted } from "vue";
import { SessionStorage } from "quasar";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import { useLVOBOTWFHStore } from "src/stores/Reports/LVOBOT/lvobot-records-store";

const props = defineProps({
  currentDate: {
    type: String,
    required: true,
  },
  data: {
    type: Object,
    required: true,
  },
  isHr: {
    type: [String, Number],
    required: true,
  },
});

defineEmits(["submit"]);

const form = toRef(props, "data");

const lvobotwfhStore = useLVOBOTWFHStore();
const EmpID = SessionStorage.getItem("auth-store");

const data_dump = reactive({
  employees: [],
  dump_val: [],
});

const getDetails = async () => {
  const response = await lvobotwfhStore.getEmployees(EmpID);
  console.log(response);
  data_dump.employees = response;
  data_dump.dump_val = response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    data_dump["dump_val"] = data_dump["employees"].filter(
      (v) => v.Wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(() => {
  getDetails();
});
</script>

<template>
  <div class="q-gutter-sm" v-if="isHr == 1 || isHr == 2">
    <q-radio v-model="form.type" val="emp" label="Per Employee" />
    <q-radio v-model="form.type" val="division" label="Per Division" />
  </div>
  <div class="row">
    <EmployeeSelectorAll
      v-if="form.type == 'emp' && (isHr == 1 || isHr == 2)"
      :data="form"
      :css="'col-12'"
      :customLabel="'Employee'"
    />
    <q-select
      v-else
      outlined
      class="col-12 q-pa-md"
      :options="data_dump.dump_val"
      label="Employee *"
      v-model="form.Employee"
      option-label="Wname"
      option-value="EmpID"
      @filter="filterFn"
      emit-value
      use-input
      fill-input
      hide-selected
      map-options
      clearable
    >
      <template v-slot:prepend>
        <q-icon name="assignment_ind" class="cursor-pointer" />
        {{ form.Employee ? form.Employee : "" }} |
      </template>
    </q-select>
    <div class="col-12 row" v-if="form.type == 'division'">
      <BranchSelector
        :isRange="false"
        :data="form"
        :css="'col-xs-12 col-md-6 q-pa-md'"
      />
      <q-select
        outlined
        class="col-xs-12 col-md-6 q-pa-md"
        :options="[
          { label: 'Monthly', value: 'Monthly' },
          { label: 'Semi-Monthly', value: 'Semi-Monthly' },
        ]"
        label="Pay Frequency"
        v-model="form.pay_freq"
        option-label="label"
        option-value="value"
        emit-value
        map-options
      />
    </div>

    <q-input
      outlined
      label="From"
      readonly
      class="col-xs-12 col-md-6 q-pa-md"
      v-model="form.start_period"
      mask="date"
    >
      <template v-slot:append>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date
              v-model="form.start_period"
              :options="(date) => date <= currentDate"
            >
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
      label="To"
      readonly
      class="col-xs-12 col-md-6 q-pa-md"
      v-model="form.end_period"
      mask="date"
    >
      <template v-slot:append>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date
              v-model="form.end_period"
              :options="
                (date) => {
                  const maxDate = moment(form.start_period)
                    .add(30, 'days')
                    .format('YYYY/MM/DD');
                  return (
                    date >= form.start_period &&
                    date <= maxDate &&
                    date <= currentDate
                  );
                }
              "
            >
              <div class="row items-center justify-end">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-date>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
  </div>
  <div class="text-right q-mt-sm q-mr-sm">
    <q-btn
      color="primary"
      icon="print"
      label="Print"
      @click="$emit('submit')"
    />
  </div>
</template>
