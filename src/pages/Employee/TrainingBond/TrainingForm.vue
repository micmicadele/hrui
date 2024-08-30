<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);
//hello poooo
const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Training Bond Information</p>
      <!-- for bond -->
      <div class="row">
        <EmployeeSelector
          :data="data"
          :readonly="data.is_editing"
          :css="'col-xs-12 col-md-6'"
          :customLabel="'Employee'"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="Seminar Title"
          v-model="data.SemTitle"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="Training Location"
          v-model="data.Trainingcenter"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="Training Address"
          v-model="data.Address"
        />

        <!-- dates -->
        <q-input
          outlined
          range
          label="Start of Seminar"
          class="col-xs-12 col-md-6 q-pa-md"
          v-model="data.SemDateFrom"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.SemDateFrom" mask="YYYY-MM-DD HH:mm">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>

          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.SemDateFrom" mask="YYYY-MM-DD HH:mm">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          outlined
          range
          label="End of Seminar"
          class="col-xs-12 col-md-6 q-pa-md"
          v-model="data.SemDateTo"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.SemDateTo" mask="YYYY-MM-DD HH:mm">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>

          <template v-slot:append>
            <q-icon name="access_time" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-time v-model="data.SemDateTo" mask="YYYY-MM-DD HH:mm">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-time>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="Subject"
          v-model="data.Subject"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="CC:"
          v-model="data.copy"
        />
      </div>

      <!-- speaker -->

      <p class="text-subtitle2">Speaker Details</p>
      <!-- for bond -->
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Speaker"
          v-model="data.Speaker"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="ID Presented"
          v-model="data.IDPres"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="ID Number"
          v-model="data.IDNum"
        />
      </div>

      <!-- bond -->
      <p class="text-subtitle2">Additional Bond Details</p>
      <!-- for bond -->
      <div class="row">
        <!-- dates -->
        <q-input
          outlined
          range
          label="Start of Bond"
          class="col-xs-12 col-md-6 q-pa-md"
          v-model="data.StartBond"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.StartBond" mask="YYYY-MM-DD">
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
          range
          label="End of Bond"
          class="col-xs-12 col-md-6 q-pa-md"
          v-model="data.EndBond"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.EndBond" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <!-- report date -->
        <q-input
          outlined
          label="Report Date"
          class="col-xs-12 col-md-6 q-pa-md"
          v-model="data.Reportdate"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.Reportdate" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <!-- remarks and amount -->
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="Amount"
          v-model="data.Amount"
          type="number"
          step="any"
        />
        <q-select
          outlined
          class="col-12 q-pa-md"
          :options="[
            {
              label:
                'The training fee covers meals (lunch and snacks), lecture materials and certificate of attendance.',
              value:
                'The training fee covers meals (lunch and snacks), lecture materials and certificate of attendance.',
            },
            {
              label:
                'The training fee covers lecture materials and certificate of attendance.',
              value:
                'The training fee covers lecture materials and certificate of attendance.',
            },
          ]"
          label="Remarks"
          v-model="data.Remarks"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>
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
