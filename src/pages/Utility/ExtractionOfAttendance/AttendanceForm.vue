<script setup>
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import { monthChoices } from "../../../hooks/choices";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Extraction Details</p>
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
        <BranchSelector :data="data" :css="'col-12'" />
      </div>

      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
../ManagersAttendance/constants/choices
