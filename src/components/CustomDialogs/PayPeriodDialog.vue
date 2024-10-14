<script setup>
import CardContainer from "../CardContainer.vue";
import { toRefs, reactive } from "vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const monthChoices = [
  { value: 2, label: "January" },
  { value: 3, label: "February" },
  { value: 4, label: "March" },
  { value: 5, label: "April" },
  { value: 6, label: "May" },
  { value: 7, label: "June" },
  { value: 8, label: "July" },
  { value: 9, label: "August" },
  { value: 10, label: "September" },
  { value: 11, label: "October" },
  { value: 12, label: "November" },
  { value: 1, label: "December" },
];
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <q-card-section class="row items-center justify-center text-center">
        <div class="col">
          <span class="q-ml-sm text-h6">{{ dialog.title }}</span>
        </div>
      </q-card-section>
      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          :options="monthChoices"
          label="Month"
          v-model="dialog.data.month"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          :options="[
            { label: +dialog.data.year - 1, value: +dialog.data.year - 1 },
            { label: +dialog.data.year, value: +dialog.data.year },
            { label: +dialog.data.year + 1, value: +dialog.data.year + 1 },
          ]"
          label="Year"
          v-model="dialog.data.year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-card-actions class="col-12" align="right">
          <q-btn
            :disable="dialog.state"
            dense
            flat
            label="Cancel"
            color="red"
            v-close-popup
            @click="() => (dialog.show = !dialog.show)"
          />
          <q-btn
            :disable="dialog.state"
            dense
            flat
            label="Generate"
            color="primary"
            @click="dialog.action"
          />
        </q-card-actions>
      </div>
    </CardContainer>
  </q-dialog>
</template>
