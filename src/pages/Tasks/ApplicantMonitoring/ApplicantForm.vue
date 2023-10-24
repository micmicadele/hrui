<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import {
  BIStatus,
  natureOfEmploymentChoices,
  qualificationChoices,
} from "./constants/options";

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
      <p class="text-subtitle2">Basic Information</p>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md q-pb-md"
          label="First Name"
          v-model="data.firstName"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md q-pb-md"
          label="Middle Name"
          v-model="data.middleName"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md q-pb-md"
          label="Last Name"
          v-model="data.lastName"
        />

        <q-select
          outlined
          class="col-12 q-py-md q-px-md"
          :options="natureOfEmploymentChoices"
          label="Status of Employment"
          v-model="data.statusOfEmployment"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
      </div>
    </CardContainer>
    <CardContainer>
      <p class="text-subtitle2">Additional Details</p>

      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="qualificationChoices"
          label="HR Interview"
          v-model="data.hrInterview"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          outlined
          v-model="data.interviewDate"
          label="HR Interview Date"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.interviewDate">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="qualificationChoices"
          label="Department Head Interview"
          v-model="data.deptHeadInterview"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          outlined
          v-model="data.deptHeadInterviewDate"
          label="Department Head Interview Date"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.deptHeadInterviewDate">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          outlined
          v-model="data.presidentApprovalDate"
          label="President Approval Date"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.presidentApprovalDate">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          outlined
          v-model="data.preEmpDate"
          label="Pre Employment Date"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.preEmpDate">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md q-pb-md"
          label="Pre Employment Status"
          v-model="data.preEmpStatus"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="BIStatus"
          label="Background Investigation Status"
          v-model="data.BIreport"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          outlined
          v-model="data.targetHiringdate"
          label="Target Hiring Date"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.targetHiringdate">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          outlined
          v-model="data.dateHired"
          label="Date Hired"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.dateHired">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          outlined
          type="number"
          class="col-xs-12 col-md-6 q-py-md q-px-md q-pb-md"
          label="Salary"
          v-model="data.salary"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md q-pb-md"
          label="Additional Remarks"
          v-model="data.remarks"
        />
      </div>
      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="indigo-14"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
