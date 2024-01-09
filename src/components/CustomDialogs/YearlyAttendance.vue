<script setup>
import { toRefs } from "vue";
import CardContainer from "../CardContainer.vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <div class="row">
        <q-card-section class="row items-center">
          <q-avatar :icon="dialog.icon" text-color="black" />
          <span class="q-ml-sm">{{ dialog.title }}</span>
        </q-card-section>
        <q-select
          outlined
          class="col-12 q-py-md q-px-md"
          :options="[
            { label: 'Semi-Monthly', value: 'Semi-Monthly' },
            { label: 'Monthly', value: 'Monthly' },
          ]"
          label="Pay Frequency"
          v-model="dialog.data.pay_freq"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          lazy-rules
        />
        <q-select
          outlined
          class="col-12 q-py-md q-px-md"
          :options="[
            {
              label: +dialog.data.pay_year - 1,
              value: +dialog.data.pay_year - 1,
            },
            { label: +dialog.data.pay_year, value: +dialog.data.pay_year },
            {
              label: +dialog.data.pay_year + 1,
              value: +dialog.data.pay_year + 1,
            },
          ]"
          label="Select Year"
          v-model="dialog.data.year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />

        <q-card-actions>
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
            label="Generate"
            color="indigo-14"
            @click="dialog.action"
            v-close-popup
          />
        </q-card-actions>
      </div>
    </CardContainer>
  </q-dialog>
</template>
