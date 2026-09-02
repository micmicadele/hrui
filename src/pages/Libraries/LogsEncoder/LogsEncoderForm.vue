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

watch(
  () => tab.value,
  (newVal, oldVal) => {
    manager.value = dump_val.value;
    if (newVal != "") {
      manager.value = manager.value.filter((row) => row.Level == newVal);
    }
  }
);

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
          :rows-per-page-options="[10, 20, 30, 40, 50]"
          no-data-label="No Items Available."
        >
          <template v-slot:top>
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
                name="1"
                label="Executives"
              />
              <q-tab :ripple="{ color: 'primary' }" name="2" label="Managers" />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="3"
                label="Supervisors"
              />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="4"
                label="Rank & File"
              />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="4.1"
                label="Consultants"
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
