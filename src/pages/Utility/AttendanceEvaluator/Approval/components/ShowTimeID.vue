<script setup>
import { reactive, toRefs, watch } from "vue";
import { viewTimeID } from "../constants/columns";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const closePopup = () => {
  dialog.value.show = !dialog.value.show;
  dialog.value.rows = [];
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 1100px; max-width: 80vw">
      <div class="row">
        <q-card-section>
          <div class="col-12 items-center">
            <q-avatar :icon="dialog.icon" text-color="black" />
            <span class="q-ml-sm">{{ dialog.title }}</span>
          </div>
        </q-card-section>

        <q-table
          flat
          :columns="viewTimeID"
          class="col-12 q-pa-lg q-mt-sm"
          :rows="dialog.rows"
          row-key="no"
          :rows-per-page-options="[0]"
        />
        <div class="col-12 q-px-lg">
          <q-card-actions align="right">
            <q-btn
              dense
              flat
              label="Cancel"
              color="red"
              v-close-popup
              @click="closePopup"
            />
          </q-card-actions>
        </div>
      </div>
    </q-card>
  </q-dialog>
</template>
