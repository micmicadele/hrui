<script setup>
import moment from "moment";
import { useLVOBOTWFHStore } from "src/stores/Reports/LVOBOT/lvobot-records-store";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { useQuasar } from "quasar";
import { onMounted, reactive, toRefs, watch } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
const utilityStore = useUtilityStore();
const lvobotwfhStore = useLVOBOTWFHStore();
const $q = useQuasar();

const utilities = reactive({
  loading: false,
  branches: [],
  dump_branches: [],
  employees: [],
  dump_employees: [],
  message: "",
  ContactPerson: "",
});

const getDetails = async () => {
  utilities.loading = true;

  const branches = await utilityStore.getAllBranches();
  const employees = await utilityStore.getActiveEmployees();

  utilities.branches = utilities.dump_branches = branches;
  utilities.employees = utilities.dump_employees = employees;

  utilities.loading = false;

  return;
};

const filterFn = (val, update, abort, name) => {
  let key = "wname";

  if (name == "branches") {
    key = "brloc";
  }

  if (val === "") {
    update(() => {
      utilities[name] = utilities["dump_" + name];
    });
  } else {
    const needle = val.toLowerCase();
    update(() => {
      utilities[name] = utilities["dump_" + name].filter((v) =>
        v[key].toLowerCase().includes(needle)
      );
    });
  }
};

const checkIfForDA = async () => {
  const formData = {
    EmpId: data.value.EmpId,
    type: data.value.type,
    ...data.value[data.value.type],
  };

  try {
    await lvobotwfhStore.checkIfForDA(formData);
    utilities.message = "";
  } catch (error) {
    utilities.message = `${error?.response?.data?.message || ""}`;
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || ""}`,
    });
  } finally {
    return;
  }
};

watch(
  () => [data.value[data.value.type].DepDate],
  ([newValStart]) => {
    if (newValStart) {
      utilities.message = "";

      checkIfForDA();
      return;
    }
  },
  { immediate: true }
);

watch(
  () => [utilities.ContactPerson],
  ([newValContactId]) => {
    if (newValContactId) {
      const employee = utilities.employees.find(
        (val, i) => val.wname == newValContactId
      );

      if (!employee) {
        data.value[data.value.type].ContactId = 0;
        data.value[data.value.type].ContactName = newValContactId;
        return;
      }

      data.value[data.value.type].ContactId = employee?.EmpID;
      data.value[data.value.type].ContactName = employee?.wname;
      return;
    }

    data.value[data.value.type].ContactId = "";
    data.value[data.value.type].ContactName = "";
    return;
  },
  { immediate: true }
);

onMounted(() => {
  getDetails();
});
</script>

<template>
  <p class="text-subtitle2">Business Trip Origin/Destination</p>
  <div class="row">
    <q-input
      list="branches"
      id="branches"
      name="Origin"
      class="col-xs-12 col-md-6 q-pa-md"
      outlined
      label="Origin"
      v-model="data[data.type].Origin"
    />
    <q-input
      list="branches"
      id="branches"
      name="Destination"
      class="col-xs-12 col-md-6 q-pa-md"
      outlined
      label="Destination"
      v-model="data[data.type].Destination"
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
      outlined
      label="Estimated No. of Days"
      class="col-xs-12 col-md-6 q-pa-md"
      v-model.number="data[data.type].EstNoDays"
      min="0"
      type="number"
      step="0.5"
      @update:model-value="
        (val) => {
          if (val < 0) data[data.type].EstNoDays = 0;
        }
      "
    />

    <q-input
      v-model="data[data.type].PerDiem"
      label="Per Diem"
      type="number"
      step="0.1"
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
    />
    <q-input
      v-model="data[data.type].Transpo"
      label="Transpo"
      type="number"
      step="0.1"
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
    />
    <q-input
      v-model="data[data.type].Hotel"
      label="Hotel"
      type="number"
      step="0.1"
      outlined
      class="col-xs-12 col-md-6 q-pa-md"
    />
    <q-input
      v-model="data[data.type].Others"
      label="Others"
      type="number"
      step="0.1"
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
      @filter="
        (val, update, abort) => filterFn(val, update, abort, 'employees')
      "
      emit-value
      outlined
      class="col-xs-12 col-md-4 q-pa-md"
    />

    <q-select
      use-input
      fill-input
      map-options
      hide-selected
      label="Approved By"
      v-model="data[data.type].Approvedby"
      :options="utilities.employees"
      option-label="wname"
      option-value="EmpID"
      @filter="
        (val, update, abort) => filterFn(val, update, abort, 'employees')
      "
      emit-value
      outlined
      class="col-xs-12 col-md-4 q-pa-md"
    />

    <q-input
      list="employees"
      id="employees"
      name="employees"
      class="col-xs-12 col-md-4 q-pa-md"
      outlined
      label="Contact Person"
      v-model="utilities.ContactPerson"
    />

    <datalist id="employees">
      <option
        v-for="employee in utilities.employees"
        :key="employee.EmpID"
        :value="employee.wname"
      ></option>
    </datalist>

    <datalist id="branches">
      <option
        v-for="branch in utilities.branches"
        :key="branch.brcode"
        :value="branch.brloc"
      ></option>
    </datalist>
  </div>

  <p v-if="utilities.message != ''" class="q-pa-md text-subtitle1 text-red">
    {{ utilities.message }}
  </p>
</template>
