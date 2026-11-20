<script setup>
import { habitualColumns } from "../constants/columns";
import { toRefs } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const closeDialog = () => {
  dialog.value.show = !dialog.value.show;
  return;
};
</script>
<template>
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 880px; max-width: 80vw">
      <q-card-section class="q-gutter-md">
        <div align="right">
          <q-btn icon="close" color="red" v-close-popup @click="closeDialog" />
        </div>
      </q-card-section>

      <q-card-section>
        <div class="row">
          <q-table
            class="col-12 q-pa-md"
            dense
            :rows="dialog.data"
            :columns="habitualColumns"
            row-key=""
            :hide-pagination="true"
            :rows-per-page-options="[0]"
            no-data-label="No Records Available."
          />
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>
