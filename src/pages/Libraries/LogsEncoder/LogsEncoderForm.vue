<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { onMounted, toRefs, watch, ref } from "vue";
import { managers_columns } from "./constants/columns";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const loading = ref(true);
const level = ref("");
const manager = ref([]);
const dump_val = ref([]);
const filter = ref("");
const tab = ref("");
const utilityStore = useUtilityStore();

const getDetails = async () => {
  const response = await utilityStore.getAllEmployees();
  manager.value = dump_val.value = response;

  loading.value = false;
  return;
};

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

watch([() => tab.value, () => level.value], ([newTab, newLevel]) => {
  manager.value = dump_val.value;

  const levelValue = newLevel?.value ?? newLevel ?? "";

  manager.value = manager.value.filter((row) => {
    const matchTab = newTab === "" || row.eRem == newTab;

    const matchLevel = levelValue === "" || row.Level == levelValue;

    return matchTab && matchLevel;
  });
});

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Encoder Information</p>
      <div class="row">
        <EmployeeSelector
          :data="data"
          :css="'col-12'"
          :customLabel="'Encoder'"
        />
        <q-table
          class="col-12 q-pa-md"
          :dense="$q.screen.lt.md"
          :rows="manager"
          flat
          selection="multiple"
          v-model:selected="data.selected"
          :columns="managers_columns"
          row-key="EmpID"
          :filter="filter"
          :loading="loading || submitting"
          hide-pagination
          :rows-per-page-options="[0]"
          no-data-label="No Items Available."
        >
          <template v-slot:top>
            <q-select
              class="col-12 col-md-2"
              dense
              outlined
              v-model="level"
              :options="[
                { label: 'All', value: '' },
                { label: 'Executives', value: '1' },
                { label: 'Managers', value: '2' },
                { label: 'Supervisors', value: '3' },
                { label: 'Rank & File', value: '4' },
                { label: 'Consultants', value: '4.1' },
              ]"
              label="Filter by Level"
              placeholder="Filter by Level"
              option-value="value"
              option-label="label"
            >
              <template v-slot:append>
                <q-icon name="search" />
              </template>
            </q-select>
            <q-space />
            <q-tabs
              v-model="tab"
              narrow-indicator
              dense
              align="justify"
              class="text-secondary"
            >
              <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="Active"
                label="Active"
              />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="Inactive"
                label="Inactive"
              />
            </q-tabs>
            <q-space />
            <q-input
              outlined
              dense
              debounce="300"
              v-model="filter"
              placeholder="Search"
            >
              <template v-slot:append>
                <q-icon name="search" />
              </template>
            </q-input>
          </template>
        </q-table>
      </div>

      <div class="q-mt-md" align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
