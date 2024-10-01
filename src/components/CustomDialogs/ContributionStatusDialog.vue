<script setup>
import CardContainer from "../CardContainer.vue";
import { toRefs, reactive } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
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
              <q-radio
                v-model="dialog.details.sect"
                val="PAGIBIG"
                label="Yes"
              />
              <q-radio v-model="dialog.details.sect" val="" label="No" />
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
