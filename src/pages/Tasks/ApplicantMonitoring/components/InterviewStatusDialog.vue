<script setup>
import { toRefs } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const confirmAction = () => {
  if (dialog.value.data.result) {
    dialog.value.action();
  }
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card>
      <q-card-section class="row items-center">
        <q-avatar :icon="dialog.icon" color="primary" text-color="white" />
        <span class="q-ml-sm">{{ dialog.title }}</span>
      </q-card-section>

      <q-card-section>
        <div class="row">
          <q-select
            outlined
            class="col-12 q-pa-md"
            :options="[
              { label: 'Qualified', value: 'Qualified' },
              { label: 'Not Qualified', value: 'Not Qualified' },
            ]"
            label="Interview Result"
            v-model="dialog.data.result"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn
          dense
          flat
          label="No"
          color="red"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
        <q-btn
          dense
          flat
          label="Yes"
          color="primary"
          @click="confirmAction()"
          v-close-popup
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
