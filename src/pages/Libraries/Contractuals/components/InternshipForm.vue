<script setup>
import { useTimeScheduleStore } from "src/stores/Libraries/TimeSchedule/time-schedule-store";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { onMounted, reactive, toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
const utilityStore = useUtilityStore();
const timeSchedStore = useTimeScheduleStore();

const utils = reactive({
  timescheds: { main: [], dup: [] },
  departments: { main: [], dup: [] },
  divisions: { main: [], dup: [] },
});

const filterFn = (val, update, abort, type, filter) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    utils[type].main = utils[type].dup.filter(
      (v) => v[filter].indexOf(needle) > -1
    );
  });
};

const fetchUtilities = async () => {
  const timescheds = await timeSchedStore.getAllTimeSchedule();

  utils.timescheds.main = utils.timescheds.dup = timescheds ?? [];

  const departments = await utilityStore.getDepartments();
  utils.departments.main = utils.departments.dup = departments ?? [];

  const divisions = await utilityStore.getAllBranches();
  utils.divisions.main = utils.divisions.dup = divisions ?? [];
};

//fetch utils
onMounted(fetchUtilities);
</script>
<template>
  <p class="text-subtitle1">Additional Details</p>
  <div class="row">
    <q-select
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Time Schedule"
      v-model="data.timeschedule"
      use-input
      :options="utils.timescheds.main"
      hide-selected
      fill-input
      @filter="
        (val, update, abort) =>
          filterFn(val, update, abort, 'timescheds', 'descript')
      "
      option-label="descript"
      option-value="timeid"
      emit-value
      map-options
    >
      <template v-slot:no-option>
        <q-item>
          <q-item-section class="text-black"> No results </q-item-section>
        </q-item>
      </template>
    </q-select>
    <q-input
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Required Hours"
      v-model="data.required_hours"
      type="number"
      min:0
      step="0.5"
    />
    <q-input
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Allowance"
      v-model="data.allowance"
      type="number"
      min:0
      step="0.5"
    />
  </div>

  <div class="row">
    <q-input
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Role"
      v-model="data.role"
    />

    <q-select
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Department"
      v-model="data.department"
      use-input
      :options="utils.departments.main"
      hide-selected
      fill-input
      @filter="
        (val, update, abort) =>
          filterFn(val, update, abort, 'departments', 'DeptName')
      "
      option-label="DeptName"
      option-value="DeptName"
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
      outlined
      class="col-xs-12 col-md-4 q-py-md q-px-md"
      label="Division"
      v-model="data.division"
      use-input
      :options="utils.divisions.main"
      hide-selected
      fill-input
      @filter="
        (val, update, abort) =>
          filterFn(val, update, abort, 'divisions', 'brloc')
      "
      option-label="brloc"
      option-value="brloc"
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
</template>
