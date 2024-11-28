<script setup>
import { useQuasar } from "quasar";
import { ref, toRefs } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const $q = useQuasar();

const columns = [{
  name: "Wname",
  required: true,
  label: "Name",
  align: "left",
  field: "Wname",
  format: (val) => `${val}`,
  sortable: true,
}];

const filter = ref('');


function confirm() {
  $q.dialog({
    dark: false,
    title: 'Confirm',
    message: 'Would you like to post this training anyway?',
    cancel: true,
    persistent: true
  }).onOk(() => {
    dialog.value.action();
  }).onCancel(() => {
    dialog.value.show = true;
  }).onDismiss(() => {
    //no action
  });
}
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar :icon="dialog.icon" color="primary" text-color="white" />
        <span class="q-ml-md">{{ dialog.title }}</span>
        <q-table class="col-12 q-pa-md" flat :dense="$q.screen.lt.md" :rows="dialog.affected" :columns="columns"
          row-key="event_id" :filter="filter" :rows-per-page-options="[5, 10, 15, 20, dialog.affected?.length]"
          no-data-label="No Records Available.">
        </q-table>
      </q-card-section>

      <q-card-actions class="q-px-md q-mb-md" align="right">
        <q-btn dense flat label="Cancel" color="red" v-close-popup @click="() => (dialog.show = !dialog.show)" />
        <q-btn dense flat label="Post anyway" color="primary" @click="confirm" v-close-popup />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
