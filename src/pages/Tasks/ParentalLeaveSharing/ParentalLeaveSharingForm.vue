<script setup>
import CardContainer from "src/components/CardContainer.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import { SessionStorage } from "quasar";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);
const is_hr = SessionStorage.getItem("is_hr");

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Details</p>
      <div class="row">
        <EmployeeSelector
          :readonly="is_hr ? false : true"
          :data="data"
          :css="'col-xs-12 col-md-3 q-pa-md'"
          :customLabel="'Employee'"
          :model="'employee_id'"
        />
        <EmployeeSelector
          :data="data"
          :css="'col-xs-12 col-md-3 q-pa-md'"
          :customLabel="'Partner'"
          :model="'employee_partner_id'"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          :options="[
            { label: +data.year - 1, value: +data.year - 1 },
            { label: +data.year, value: +data.year },
            { label: +data.year + 1, value: +data.year + 1 },
          ]"
          label="Year"
          v-model="data.year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-pa-md"
          label="Days Shared"
          v-model="data.leave_days_shared"
          min="0"
          step="0.5"
          max="7"
        />
      </div>
      <div class="row">
        <q-input
          outlined
          type="textarea"
          class="col-12 q-pa-md"
          label="Remarks"
          v-model="data.remarks"
        />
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
