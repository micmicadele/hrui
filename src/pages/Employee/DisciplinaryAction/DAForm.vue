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

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Violation Information</p>
      <div class="row">
        <EmployeeSelector
          :data="data"
          :css="'col-xs-12 col-md-4'"
          :customLabel="'Employee'"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Memo Served on"
          v-model="data.memoserved"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.memoserved" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon> </template
        ></q-input>
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Date of Violation"
          v-model="data.vdate"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.vdate" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon> </template
        ></q-input>
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="[]"
          label="Violation"
          v-model="data.violationtype"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="[]"
          label="Penalty"
          v-model="data.penalty"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          type="textarea"
          class="col-12 q-pa-md"
          label="Description"
          v-model="data.description"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="Particulars"
          v-model="data.detail"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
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
