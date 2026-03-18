<script setup>
import moment from "moment";
import { SessionStorage } from "quasar";
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useNotify } from "src/pages/Others/QrCode/components/useNotify";
import { useTimeRecordAdjustmentStore } from "src/stores/Reports/TimeAdjustment/time-adj-store";
import { ref, toRefs, watch } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const timeAdjustmentStore = useTimeRecordAdjustmentStore();

const loading = ref(false);
const tab = ref("date");
const notify = useNotify();
const maxDate = moment().format("YYYY/MM/DD");
const minDate = moment().subtract(21, "days").format("YYYY/MM/DD");

const dateOptions = (date) => {
  return date > minDate && date < maxDate;
};

const fetchLogs = async () => {
  loading.value = true;
  try {
    const result = await timeAdjustmentStore.fetchLogs({
      trdate: data.value.trdate,
      empid: data.value.empid,
    });

    if (result) {
      Object.assign(data.value, result);
    }
  } catch (e) {
    //
    notify.showNotify("warning", e?.response?.data?.message);
  }

  loading.value = false;
  return;
};

watch(
  () => data.value.trdate,
  async (newVal, oldVal) => {
    if (newVal != oldVal) {
      await fetchLogs();
    }
  }
);

const showDialog = () => {
  dialog.value.action = action;
  dialog.value.show = true;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Adjustment Details</p>

      <p class="text-caption text-red">
        NOTE: *PLEASE ATTACH PROOF OF DOCUMENTS FOR THIS REQUEST** *THE CURRENT
        DATE CAN ONLY BE ADJUSTED AFTER ALL LOGS ARE COMPLETED TODAY.**
      </p>
      <div class="row items-center">
        <q-input
          class="col-xs-12 col-md-4 q-pa-md"
          label="Date to be Adjusted"
          outlined
          v-model="data.trdate"
          readonly
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="data.trdate"
                  :options="dateOptions"
                  mask="YYYY-MM-DD"
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <p class="text-caption text-red">
        KINDLY USE THIS FORMAT (YYYY-MM-DD H:M AM/PM)
      </p>
      <div class="row items-center">
        <q-input
          class="col-xs-12 col-md-3 q-pa-md"
          label="CURRENT IN"
          outlined
          v-model="data.in1"
          readonly
        />
        <q-input
          class="col-xs-12 col-md-3 q-pa-md"
          label="CURRENT OUT"
          outlined
          v-model="data.out1"
          readonly
        />
        <q-input
          class="col-xs-12 col-md-3 q-pa-md"
          label="CURRENT IN"
          outlined
          readonly
          v-model="data.in2"
        />
        <q-input
          class="col-xs-12 col-md-3 q-pa-md"
          label="CURRENT OUT"
          outlined
          readonly
          v-model="data.out2"
        />
      </div>
      <div class="row items-center">
        <q-input
          class="col-xs-12 col-md-3 q-pa-md"
          label="CORRECTED IN"
          outlined
          v-model="data.edit1in"
          readonly
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy cover>
                <q-card class="q-pa-sm">
                  <q-tabs v-model="tab" dense>
                    <q-tab name="date" label="Date" />
                    <q-tab name="time" label="Time" />
                  </q-tabs>

                  <q-tab-panels v-model="tab">
                    <q-tab-panel name="date">
                      <q-date
                        v-model="data.edit1in"
                        mask="YYYY-MM-DD hh:mm A"
                      />
                    </q-tab-panel>

                    <q-tab-panel name="time">
                      <q-time
                        v-model="data.edit1in"
                        mask="YYYY-MM-DD hh:mm A"
                      />
                    </q-tab-panel>
                  </q-tab-panels>

                  <q-card-actions align="right">
                    <q-btn v-close-popup label="Close" flat color="primary" />
                  </q-card-actions>
                </q-card>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          class="col-xs-12 col-md-3 q-pa-md"
          label="CORRECTED OUT"
          outlined
          v-model="data.edit1out"
          readonly
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy cover>
                <q-card class="q-pa-sm">
                  <q-tabs v-model="tab" dense>
                    <q-tab name="date" label="Date" />
                    <q-tab name="time" label="Time" />
                  </q-tabs>

                  <q-tab-panels v-model="tab">
                    <q-tab-panel name="date">
                      <q-date
                        v-model="data.edit1out"
                        mask="YYYY-MM-DD hh:mm A"
                      />
                    </q-tab-panel>

                    <q-tab-panel name="time">
                      <q-time
                        v-model="data.edit1out"
                        mask="YYYY-MM-DD hh:mm A"
                      />
                    </q-tab-panel>
                  </q-tab-panels>

                  <q-card-actions align="right">
                    <q-btn v-close-popup label="Close" flat color="primary" />
                  </q-card-actions>
                </q-card>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          class="col-xs-12 col-md-3 q-pa-md"
          label="CORRECTED IN"
          outlined
          readonly
          v-model="data.edit2in"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy cover>
                <q-card class="q-pa-sm">
                  <q-tabs v-model="tab" dense>
                    <q-tab name="date" label="Date" />
                    <q-tab name="time" label="Time" />
                  </q-tabs>

                  <q-tab-panels v-model="tab">
                    <q-tab-panel name="date">
                      <q-date
                        v-model="data.edit2in"
                        mask="YYYY-MM-DD hh:mm A"
                      />
                    </q-tab-panel>

                    <q-tab-panel name="time">
                      <q-time
                        v-model="data.edit2in"
                        mask="YYYY-MM-DD hh:mm A"
                      />
                    </q-tab-panel>
                  </q-tab-panels>

                  <q-card-actions align="right">
                    <q-btn v-close-popup label="Close" flat color="primary" />
                  </q-card-actions>
                </q-card>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          class="col-xs-12 col-md-3 q-pa-md"
          label="CORRECTED OUT"
          outlined
          readonly
          v-model="data.edit2out"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy cover>
                <q-card class="q-pa-sm">
                  <q-tabs v-model="tab" dense>
                    <q-tab name="date" label="Date" />
                    <q-tab name="time" label="Time" />
                  </q-tabs>

                  <q-tab-panels v-model="tab">
                    <q-tab-panel name="date">
                      <q-date
                        v-model="data.edit2out"
                        mask="YYYY-MM-DD hh:mm A"
                      />
                    </q-tab-panel>

                    <q-tab-panel name="time">
                      <q-time
                        v-model="data.edit2out"
                        mask="YYYY-MM-DD hh:mm A"
                      />
                    </q-tab-panel>
                  </q-tab-panels>

                  <q-card-actions align="right">
                    <q-btn v-close-popup label="Close" flat color="primary" />
                  </q-card-actions>
                </q-card>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>
      <div class="row items-center">
        <q-input
          outlined
          class="col-12 q-pa-md"
          label="Reason"
          type="textarea"
          v-model="data.reason"
        />
      </div>
      <!-- save form -->
      <div align="right" class="q-pa-md">
        <q-btn
          :label="'Save'"
          :icon="'save'"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>
  </q-form>
  <!--Dialog Component-->
  <LoadingComponent :isSubmitting="loading" />
  <FormDialog :dialog="dialog" />
</template>
