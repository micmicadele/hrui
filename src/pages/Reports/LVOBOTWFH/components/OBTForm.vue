<script setup>
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { onMounted, reactive, toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
const utilityStore = useUtilityStore();

const utilities = reactive({
  loading: false,
  branches: [],
  employees: [],
  dump_employees: [],
});

const getDetails = async () => {
  utilities.loading = true;

  const branches = await utilityStore.getAllBranches();
  const employees = await utilityStore.getActiveEmployees();

  utilities.branches = branches;
  utilities.employees = utilities.dump_employees = employees;

  utilities.loading = false;

  return;
};

const filterFn = (val, update) => {
  if (val === "") {
    update(() => {
      utilities.employees = utilities.dump_employees;
    });
  } else {
    const needle = val.toLowerCase();
    update(() => {
      utilities.employees = utilities.dump_employees.filter((v) =>
        v.wname.toLowerCase().includes(needle)
      );
    });
  }
};

onMounted(() => {
  getDetails();
});
</script>

<template>
  <p class="text-subtitle2">Business Trip Origin/Destination</p>
  <div class="row">
    <q-input
      v-model="data[data.type].Origin"
      label="Origin"
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
    />
    <q-input
      v-model="data[data.type].Destination"
      label="Destination"
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
    />
  </div>

  <p class="text-subtitle2">Departure Details</p>
  <div class="row">
    <q-input
      outlined
      label="Departure Date and Time"
      class="col-xs-12 col-md-6 q-pa-md"
      v-model="data[data.type].DepDate"
    >
      <template v-slot:prepend>
        <q-icon name="event" class="cursor-pointer">
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-card class="q-pa-md">
              <div class="row items-center justify-end q-pa-sm">
                <q-date
                  flat
                  v-model="data[data.type].DepDate"
                  :options="(date) => dateLimiter(date, 'start')"
                  mask="YYYY/MM/DD HH:mm"
                />
                <q-time
                  flat
                  now-btn
                  v-model="data[data.type].DepDate"
                  mask="YYYY/MM/DD HH:mm"
                />
              </div>
              <div class="row justify-end q-mt-md">
                <q-btn v-close-popup label="Close" color="primary" flat />
              </div>
            </q-card>
          </q-popup-proxy>
        </q-icon>
      </template>
    </q-input>
    <q-input
      v-model="data[data.type].EstNoDays"
      label="No. of Days"
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
    />

    <q-input
      v-model="data[data.type].PerDiem"
      label="Per Diem"
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
    />
    <q-input
      v-model="data[data.type].Transpo"
      label="Transpo"
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
    />
    <q-input
      v-model="data[data.type].Hotel"
      label="Hotel"
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
    />
    <q-input
      v-model="data[data.type].Others"
      label="Others"
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
    />
  </div>
  <div class="row">
    <q-input
      type="textarea"
      v-model="data[data.type].Purpose"
      label="Purpose"
      outlined
      class="col-12 q-pa-md"
    />
  </div>

  <p class="text-subtitle2">Contact Person and Signatories</p>
  <div class="row">
    <!-- select employees -->
    <q-select
      use-input
      fill-input
      map-options
      hide-selected
      label="Noted By"
      v-model="data[data.type].Notedby"
      :options="utilities.employees"
      option-label="wname"
      option-value="EmpID"
      @filter="filterFn"
      emit-value
      outlined
      class="col-xs-12 col-md-4 q-pa-md q-pb-md"
    />

    <q-select
      use-input
      fill-input
      map-options
      hide-selected
      label="Noted By"
      v-model="data[data.type].Approvedby"
      :options="utilities.employees"
      option-label="wname"
      option-value="EmpID"
      @filter="filterFn"
      emit-value
      outlined
      class="col-xs-12 col-md-4 q-pa-md q-pb-md"
    />
    <q-input
      list="employees"
      id="employees"
      name="employees"
      class="col-xs-12 col-md-4 q-pa-md q-pb-md"
      outlined
      label="Contact Person"
      v-model="data[data.type].ContactId"
    />
    <datalist id="employees">
      <option
        v-for="employee in utilities.employees"
        :key="employee.EmpID"
        :value="employee.wname"
      ></option>
    </datalist>
  </div>
</template>
