<script setup>
import { toRefs, watch, ref, reactive, onMounted } from "vue";
import { SessionStorage } from "quasar";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
const is_hr = SessionStorage.getItem("is_hr");
const userID = SessionStorage.getItem("auth-store");

const options = reactive({
  main: [],
  dump: [],
});

const utilityStore = useUtilityStore();

const getDetails = async () => {
  const response = await utilityStore.getStaff([userID]);
  options.main = options.dump = response;

  return;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.main = options.dump.filter(
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <q-select
    use-input
    outlined
    class="q-pa-md col-xs-12 col-md-6"
    :options="options.main"
    hide-selected
    fill-input
    label="Employee"
    v-model="data.Employee"
    @filter="filterFn"
    option-label="wname"
    option-value="EmpID"
    emit-value
    map-options
    clearable
  >
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-black"> No results </q-item-section>
      </q-item>
    </template>
    <template v-slot:prepend>
      <q-icon name="assignment_ind" class="cursor-pointer" />
      {{ data.Employee ? data.Employee : "" }}
    </template>
  </q-select>
</template>
