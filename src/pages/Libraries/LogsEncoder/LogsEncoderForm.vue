<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { onMounted, toRefs, ref } from "vue";
import { managers_columns } from "./constants/columns";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const manager = ref([]);
const filter = ref("");
const utilityStore = useUtilityStore();

const getManagers = async () => {
  const response = await utilityStore.getManagersAndUp();
  return response;
};

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

onMounted(async () => {
  manager.value = await getManagers();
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
          :loading="submitting"
          :hide-pagination="true"
          :rows-per-page-options="[0]"
          no-data-label="No Items Available."
        >
          <template v-slot:top>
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
