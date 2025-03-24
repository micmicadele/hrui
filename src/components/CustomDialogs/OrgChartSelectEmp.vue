<script setup>
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";
import { onMounted, reactive, toRefs } from "vue";
import CardContainer from "../CardContainer.vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const orgChartStore = useChartStore();
const ee_info = reactive({
  main: [],
  dump: [],
  loading: false,
});

const getDetails = async () => {
  ee_info.loading = true;
  const response = await orgChartStore.getAllEmployees();
  ee_info.main = response;
  ee_info.dump = response;
  ee_info.loading = false;
  return;
};

onMounted(async () => {
  await getDetails();
});
</script>

<template>
  <q-dialog v-model="dialog.show">
    <q-card style="width: 1100px; max-width: 80vw">
      <q-card-section class="row items-center justify-center text-center">
        <div class="col">
          <q-avatar :icon="dialog.icon" text-color="black" />
          <span class="q-mx-sm text-h6">{{ dialog.title }}</span>
        </div>
      </q-card-section>

      <q-card-section>
        <div class="row">
          <q-select
            outlined
            class="col-12 q-pa-sm"
            clearable
            label="Select an Employee"
            v-model="dialog.data.selectedEmp"
            :options="ee_info.main"
            :loading="ee_info.loading"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>
      </q-card-section>
      <div class="row q-gutter-md q-pa-md">
        <q-card-actions class="col-12" align="right">
          <q-btn
            dense
            flat
            label="Cancel"
            color="red"
            v-close-popup
            @click="() => (dialog.show = !dialog.show)"
          />
          <q-btn
            dense
            flat
            :label="dialog.label"
            color="primary"
            @click="dialog.action"
          />
        </q-card-actions>
      </div>
    </q-card>
  </q-dialog>
</template>
