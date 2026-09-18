<script setup>
import moment from "moment";
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs, watch } from "vue";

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

const today = moment().format("YYYY/MM/DD");

const dateLimiter = (date, type) => {
  // Nothing after today
  if (date > today) return false;

  if (type === "start") {
    return date <= (data.value.date_to || today);
  }

  if (type === "end") {
    return date >= (data.value.date_from || "0000/01/01");
  }

  return true;
};

//listen to changes in date and set end month or month start on date periods
watch(
  () => data.value.date_from,
  (newVal, oldVal) => {
    if (newVal != "" && data.value.date_to == "") {
      //if start date is set set end date to same month but end day
      const startDate = moment(newVal, "YYYY/MM/DD");
      data.value.date_to = startDate.clone().format("YYYY/MM/DD");
    }
  }
);
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Details</p>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          readonly
          label="From"
          v-model="data.date_from"
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || 'Date is Required']"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="data.date_from"
                  :options="(date) => dateLimiter(date, 'start')"
                >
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
          class="col-xs-12 col-md-4 q-pa-md"
          readonly
          label="To"
          v-model="data.date_to"
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || 'Date is Required']"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="data.date_to"
                  :options="(date) => dateLimiter(date, 'end')"
                >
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
          class="col-xs-12 col-md-4 q-pa-md"
          readonly
          label="Effective Until"
          v-model="data.until"
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || 'Date is Required']"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="data.until"
                  :options="(date) => (date < today ? false : true)"
                >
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
          class="col-12 q-pa-md"
          type="textarea"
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
