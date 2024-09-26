<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";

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
      <div class="row">
        <EmployeeSelector
          :readonly="true"
          :data="data"
          :css="'col-xs-12 col-md-6'"
          :customLabel="'Employee'"
        />

        <q-input
          outlined
          label="Date"
          class="col-xs-12 col-md-6 q-pa-md"
          v-model="data.Date"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.Date">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="Awards"
          v-model="data.Awards"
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
