<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs, computed, watch } from "vue";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";
import { useQuasar } from "quasar";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const $q = useQuasar();
// Computed property for separation-related reasons
const isSeparated = computed(() => {
  return [
    "RETIRED",
    "DECEASED",
    "RESIGNED",
    "TERMINATED",
    "RETRENCHED",
    "END OF CONTRACT",
    "AWOL",
  ].includes(data.value.reason);
});

const isExcluded = computed(() => {
  return [
    "SICK LEAVE",
    "SUSPENSION",
    "MATERNITY LEAVE",
    "EXHAUSTED VL/SL CREDIT",
    "TEMPORARY PAYROLL EXCLUSION",
    "RETIRED",
    "DECEASED",
    "RESIGNED",
    "TERMINATED",
    "RETRENCHED",
    "END OF CONTRACT",
    "AWOL",
  ].includes(data.value.reason);
});

const isIncluded = computed(() => {
  return ["NEW HIRED", "RETURN TO WORK", "RESUME PAYROLL"].includes(
    data.value.reason
  );
});

// Watchers to handle input dependencies and clear conflicting values
watch(
  () => data.value.reason,
  (newReason) => {
    if (!isSeparated.value) {
      data.value.separation = null; // Clear separation if reason doesn't require it
    }

    if (isIncluded.value) {
      data.value.include = null; // Clear exclude if reason requires inclusion
    }

    if (isExcluded.value) {
      data.value.exclude = null; // Clear include if reason requires exclusion
    }
  }
);

// watch(
//   () => data.value.include,
//   (newValue) => {
//     if (newValue) {
//       data.value.exclude = null;
//       data.value.separation = null;
//     }
//   }
// );

// watch(
//   () => data.value.exclude,
//   (newValue) => {
//     if (newValue) {
//       data.value.include = null;
//     }
//   }
// );

const showDialog = () => {
  if (isIncluded.value) {
    if (!data.value.include) {
      $q.notify({
        type: "negative",
        message: "Please indicate inclusion date!",
      });
      return;
    }
  }

  if (isSeparated.value) {
    if (!data.value.separation && !data.value.exclude) {
      $q.notify({
        type: "negative",
        message: "Please indicate separation and exclusion date!",
      });
      return;
    }

    if (!data.value.separation) {
      $q.notify({
        type: "negative",
        message: "Please indicate separation date!",
      });
    }

    if (!data.value.exclude) {
      $q.notify({
        type: "negative",
        message: "Please indicate exclusion date!",
      });
      return;
    }
  }

  if (isExcluded.value) {
    if (!data.value.exclude) {
      $q.notify({
        type: "negative",
        message: "Please indicate exclusion date!",
      });
      return;
    }
  }

  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <div class="row">
        <EmployeeSelectorAll
          :data="data"
          :css="'col-xs-12 col-md-6'"
          :customLabel="'Employee'"
        />
        <q-select
          outlined
          label="Select Reason"
          class="col-xs-12 col-md-6 q-pa-md"
          :options="[
            'AWOL',
            'RETIRED',
            'DECEASED',
            'RESIGNED',
            'NEW HIRED',
            'SICK LEAVE',
            'SUSPENSION',
            'TERMINATED',
            'RETRENCHED',
            'RETURN TO WORK',
            'END OF CONTRACT',
            'MATERNITY LEAVE',
            'EXHAUSTED VL/SL CREDIT',
            'TEMPORARY PAYROLL EXCLUSION',
            'RESUME PAYROLL',
          ]"
          v-model="data.reason"
        />
      </div>

      <div class="row">
        <q-input
          class="col-xs-12 col-md-4 q-pa-md"
          label="Separation Date"
          outlined
          readonly
          :disable="!isSeparated"
          v-model="data.separation"
        >
          <template v-slot:append>
            <q-icon name="event">
              <q-popup-proxy
                v-if="isSeparated"
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.separation" mask="YYYY-MM-DD" />
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-input
          class="col-xs-12 col-md-4 q-pa-md"
          label="Include to payroll"
          outlined
          readonly
          :disable="!isIncluded"
          v-model="data.include"
        >
          <template v-slot:append>
            <q-icon name="event">
              <q-popup-proxy
                v-if="isIncluded"
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.include" mask="YYYY-MM-DD" />
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-input
          class="col-xs-12 col-md-4 q-pa-md"
          label="Exclude to payroll"
          outlined
          readonly
          :disable="!isExcluded"
          v-model="data.exclude"
        >
          <template v-slot:append>
            <q-icon name="event">
              <q-popup-proxy
                v-if="isExcluded"
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.exclude" mask="YYYY-MM-DD" />
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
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
          class="q-ma-md"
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
