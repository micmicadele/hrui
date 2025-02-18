<script setup>
import { useQuasar } from "quasar";
import { toRefs } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const $q = useQuasar();

const confirmAction = async () => {
  dialog.value.data["EmpID"] = dialog.value.data["ee_details"].transaction_id;

  $q.dialog({
    title: "Confirm",
    message: "Would you like save this information?",
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      dialog.value.action();
    })
    .onCancel(() => {
      dialog.value.show = true;
    });
  //return
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card>
      <q-card-section class="column">
        <div class="row items-center">
          <q-avatar :icon="dialog.icon" text-color="black" />
          <span class="q-ml-sm">{{ dialog.title }}</span>
        </div>
        <p class="q-ml-md q-mt-md">
          Please Enter Mr/Ms
          <b>{{ dialog.data["ee_details"].Wname }}</b> new corporate email.
        </p>
      </q-card-section>
      <q-card-section>
        <div class="row">
          <q-input
            outlined
            type="email"
            class="col-12 q-px-sm"
            :label="`Corporate Email`"
            v-model="dialog.data.corp_email"
          />
        </div>
      </q-card-section>

      <q-card-actions align="right">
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
          label="Set Email"
          color="primary"
          @click="confirmAction"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
