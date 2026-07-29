<script setup>
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs, reactive } from "vue";
import { monthChoices } from "../../../hooks/choices";

const props = defineProps({
  data: Object,
  action: Function,
  reFinalize: Function,
  submitting: Boolean,
});

const { data, action, reFinalize, submitting } = toRefs(props);

const dialog = reactive({
  show: false,
  action: null,
  title: "",
  icon: "",
});

const showDialog = (type) => {
  dialog.show = true;

  switch (type) {
    case "extract":
      dialog.action = action;
      dialog.icon = "send_and_archive";
      dialog.title = "Generate attendance?";
      break;
    case "refinalize":
      dialog.action = reFinalize;
      dialog.icon = "redo";
      dialog.title = "Request for refinalization?";
      break;
  }
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Extraction Details</p>
      <p class="text-caption text-red">
        Note: Please leave the Division and Pay Frequency fields blank when
        generating the Total Manpower Report.
      </p>
      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="monthChoices"
          label="Month"
          v-model="data.pay_month"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Pay Month is Required',
          ]"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="[
            { label: +data.pay_year - 1, value: +data.pay_year - 1 },
            { label: +data.pay_year, value: +data.pay_year },
            { label: +data.pay_year + 1, value: +data.pay_year + 1 },
          ]"
          label="Year"
          v-model="data.pay_year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Pay Year is Required',
          ]"
        />
        <BranchSelector :data="data" :css="'col-xs-12 col-md-6 q-pa-md'" />

        <q-select
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          :options="[
            {
              label: 'Monthly',
              value: 'Monthly',
            },
            { label: 'Semi-Monthly', value: 'Semi-Monthly' },
          ]"
          label="Pay Frequency"
          v-model="data.pay_freq"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Pay Frequency is Required',
          ]"
        />
      </div>

      <div align="right" class="q-gutter-md">
        <q-btn
          label="Extract"
          icon="send_and_archive"
          color="primary"
          @click="showDialog('extract')"
          :loading="submitting"
        />
        <q-btn
          label="Request to re-finalize"
          icon="redo"
          color="red"
          @click="showDialog('refinalize')"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
