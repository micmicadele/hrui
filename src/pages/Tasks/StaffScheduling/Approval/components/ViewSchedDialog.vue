<script setup>
import { useQuasar } from "quasar";
import { ref, toRefs } from "vue";
import { view_sched_cols } from "../constants/columns";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const $q = useQuasar();
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 700px; max-width: 80vw">
      <q-card-section class="row items-center">
        <q-avatar :icon="dialog.icon" color="primary" text-color="white" />
        <span class="q-ml-md">{{ dialog.title }}</span>
        <q-table
          class="col-12 q-pa-md"
          flat
          :dense="$q.screen.lt.md"
          :rows="dialog.data.sched"
          :columns="view_sched_cols"
          row-key="head_id"
          :rows-per-page-options="[0]"
          no-data-label="No Records Available."
        >
        </q-table>
      </q-card-section>

      <q-card-actions class="q-px-md q-mb-md" align="right">
        <q-btn
          dense
          flat
          label="Ok"
          color="primary"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
