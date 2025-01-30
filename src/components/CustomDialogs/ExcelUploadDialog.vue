<script setup>
import CardContainer from "../CardContainer.vue";
import { toRefs } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const closePopup = () => {
  dialog.value.data.file = null;
  dialog.value.show = !dialog.value.show;
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <div class="row">
        <q-card-section class="column">
          <div class="row items-center">
            <q-avatar :icon="dialog.icon" text-color="black" />
            <span class="q-ml-sm">{{ dialog.title }}</span>
          </div>
          <p class="q-ml-sm">
            * Please note that only Excel files are accepted.
          </p>
          <!-- Additional rows -->
          <div class="row q-ml-sm">
            <span
              >To be able to upload the leave credits you must follow the ff
              header format:
            </span>
            <ul>
              <li>Employee ID : "empid"</li>
              <li>Earned Sick Leave : "sl"</li>
              <li>Earned Vacation Leave : "vl"</li>
            </ul>
          </div>
        </q-card-section>

        <div class="col-12 text-center q-px-lg">
          <q-file
            class="q-pa-xs"
            outlined
            label="Upload Excel File (Required)"
            v-model="dialog.data.file"
          >
            <template v-slot:prepend>
              <q-icon name="attach_file" />
            </template>
          </q-file>
          <q-select
            readonly
            class="q-pa-xs"
            outlined
            label="Year (Can't be changed)"
            v-model="dialog.data.year"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>

        <div class="col-12">
          <q-card-actions align="right">
            <q-btn
              dense
              flat
              label="Cancel"
              color="red"
              v-close-popup
              @click="closePopup"
            />
            <q-btn
              dense
              flat
              :label="dialog.label"
              color="primary"
              @click="dialog.action"
              v-close-popup
            />
          </q-card-actions>
        </div>
      </div>
    </CardContainer>
  </q-dialog>
</template>
