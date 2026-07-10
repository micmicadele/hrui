<script setup>
import moment from "moment";
import { reactive, ref, watch } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import DeptForm from "./form-extensions/DeptForm.vue";
import IndivForm from "./form-extensions/IndivForm.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import CardContainer from "src/components/CardContainer.vue";
import { useWarStore } from "src/stores/Reports/WAR/war-store";
import { useAsyncAction } from "src/composables/useAsyncAction";
import LoadingComponent from "src/components/LoadingComponent.vue";

const startDate = moment().format("YYYY-MM-01");
const endDate = moment().endOf("week").format("YYYY-MM-DD");

const is_hr = SessionStorage.getItem("is_hr");
const userID = SessionStorage.getItem("auth-store");

const loading = ref(false);
const formattedDate = ref(`${startDate} - ${endDate}`);

const warStore = useWarStore();

const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

const initialValue = {
  type: "individual",
  Department: "",
  Branches: "",
  Employee: "",
  date: {
    from: startDate,
    to: endDate,
  },
  date_from: startDate,
  date_to: endDate,
  UserID: userID,
};

const data = reactive(initialValue);

const extractData = async () => {
  loading.value = true;

  const formData = {
    ...data,
  };

  try {
    const response = await warStore.printReports(formData);
    notifySuccess("Data has been extracted, please wait...");
    openBlobUrl(response, formData.type);
  } catch (error) {
    notifyError(error);
  }

  loading.value = false;
  return;
};

watch(
  () => data.date,
  (newVal, oldVal) => {
    if (newVal != "") {
      //if range
      if (typeof newVal === "object") {
        formattedDate.value = newVal.from + " - " + newVal.to;
        data.date_from = newVal.from;
        data.date_to = newVal.to;

        return;
      }

      //non obj
      formattedDate.value = newVal;
      data.date_from = newVal;
      data.date_to = newVal;
    }
  }
);
</script>

<template>
  <q-form @submit.prevent="null">
    <CardContainer>
      <p class="text-subtitle2">Extraction Parameters</p>

      <div class="q-gutter-sm" v-if="is_hr == 1">
        <q-radio v-model="data.type" val="individual" label="Individual" />
        <q-radio v-model="data.type" val="department" label="Per Department" />
      </div>

      <div class="row">
        <IndivForm :data="data" v-if="data.type == 'individual'" />
        <DeptForm :data="data" v-if="data.type == 'department'" />

        <!-- Dates -->
        <q-input
          v-if="data.type != ''"
          v-bind:class="data.type == 'individual' ? 'col-md-6 ' : 'col-md-4'"
          class="col-xs-12 q-pa-md"
          outlined
          readonly
          v-model="formattedDate"
          label="Date Range"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.date" mask="YYYY-MM-DD" range>
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <div align="right" v-if="data.type != ''">
        <q-btn
          label="Extract and Print"
          icon="print"
          color="primary"
          @click="extractData"
        />
      </div>
    </CardContainer>
  </q-form>

  <LoadingComponent :isSubmitting="loading" />
</template>
