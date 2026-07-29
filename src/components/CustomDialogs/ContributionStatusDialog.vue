<script setup>
import CardContainer from "../CardContainer.vue";
import { toRefs, reactive, watch } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const util = reactive({
  pag: null,
  sss: null,
});

watch(
  () => [util.pag, util.sss],
  (newVal) => {
    //set value if one only is selected but combined with & if both
    if (newVal[0] && newVal[1]) {
      dialog.value.details.sect = `${newVal[0]} & ${newVal[1]}`;
    } else if (newVal[0] || newVal[1]) {
      dialog.value.details.sect = newVal[0] || newVal[1];
    } else {
      dialog.value.details.sect = null;
    }
  },
  { deep: true }
);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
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
            label="Premiums Status"
            v-model="dialog.details.eSSSstat"
            :options="[
              { label: 'Active', value: 'Active' },
              { label: 'Inactive', value: 'Inactive' },
            ]"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
          <div class="col-12" v-if="dialog.details.eSSSstat == 'Inactive'">
            <b class="q-px-md col-12">Continue Pag-ibig contributions?</b>
            <div
              class="q-px-md col-12 q-gutter-sm items-center justify-center text-center"
            >
              <q-radio v-model="util.pag" val="PAGIBIG" label="Yes" />
              <q-radio v-model="util.pag" val="" label="No" />
            </div>
            <!-- sss -->
            <b class="q-px-md col-12">Continue SSS?</b>
            <div
              class="q-px-md col-12 q-gutter-sm items-center justify-center text-center"
            >
              <q-radio v-model="util.sss" val="SSS" label="Yes" />
              <q-radio v-model="util.sss" val="" label="No" />
            </div>
          </div>
        </div>
      </q-card-section>
      <div class="row">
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
            label="Change"
            color="primary"
            @click="dialog.action"
          />
        </q-card-actions>
      </div>
    </CardContainer>
  </q-dialog>
</template>
