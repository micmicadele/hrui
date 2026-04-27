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
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">
        Late Arrival Consideration - (Waiver from Disciplinary Action and Late
        Deduction)
      </p>
      <div class="row">
        <EmployeeSelector
          :data="data"
          :css="'col-xs-12 col-md-4'"
          :customLabel="'Employee'"
          :model="'EmpId'"
        />
        <q-input
          outlined
          label="Date of Late Arrival"
          class="col-xs-12 col-md-4 q-pa-md"
          v-model="data.trdate"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-card class="q-pa-md">
                  <q-date flat v-model="data.trdate" mask="YYYY/MM/DD" />

                  <div class="row justify-end q-mt-md">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-card>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          name="Reason"
          class="col-xs-12 col-md-4 q-pa-md"
          outlined
          label="Reason"
          v-model="data.reason"
        />
      </div>
      <div align="right" class="q-px-md">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="action"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
