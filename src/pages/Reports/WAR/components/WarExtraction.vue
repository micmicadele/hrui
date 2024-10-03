<script setup>
import LoadingComponent from "src/components/LoadingComponent.vue";
import CardContainer from "src/components/CardContainer.vue";
import IndivForm from "./form-extensions/IndivForm.vue";
import DeptForm from "./form-extensions/DeptForm.vue";
import { reactive, ref, watch } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useWarStore } from "src/stores/Reports/WAR/war-store";

const loading = ref(false);
const warStore = useWarStore();
const $q = useQuasar();

const initialValue = {
  type: "",
  Department: "",
  Branches: "",
  Employee: "",
  date: "",
  UserID: SessionStorage.getItem("hr_emp_id"),
};

const data = reactive(initialValue);

const extractData = async () => {
  loading.value = true;

  const formData = {
    ...data,
  };

  if (data.type == "individual") {
    if (data.Employee == "") {
      $q.notify({
        type: "negative",
        message: `Please indicate employee.`,
      });
      loading.value = false;
      return;
    }

    if (data.date_from == "" && data.date_to == "") {
      $q.notify({
        type: "negative",
        message: `Please indicate date.`,
      });
      loading.value = false;
      return;
    }
  }

  if (data.type == "department") {
    if (data.Branches == "") {
      $q.notify({
        type: "negative",
        message: `Please indicate division.`,
      });
      loading.value = false;
      return;
    }

    if (data.Department == "") {
      $q.notify({
        type: "negative",
        message: `Please indicate department.`,
      });
      loading.value = false;
      return;
    }

    if (data.date_from == "" && data.date_to == "") {
      $q.notify({
        type: "negative",
        message: `Please indicate date.`,
      });
      loading.value = false;
      return;
    }
  }
  try {
    const response = await warStore.printReports(formData);

    const { responseURL } = response?.request;

    if (responseURL) {
      $q.notify({
        type: "positive",
        message: `Data has been extracted, please wait...`,
      });

      window.open(responseURL, formData.type, "status=1,toolbar=1,menubar=1");
    }
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  loading.value = false;
};

const formattedDate = ref("");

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
      <div class="row">
        <q-select
          outlined
          class="col-12 q-pa-md"
          :options="[
            { label: 'Individual', value: 'individual' },
            { label: 'Per Department', value: 'department' },
          ]"
          v-model:model-value="data.type"
          label="Item to Extract"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
      </div>
      <div class="row">
        <!--  -->
        <IndivForm :data="data" v-if="data.type == 'individual'" />
        <DeptForm :data="data" v-if="data.type == 'department'" />

        <!-- Dates -->
        <q-input
          v-if="data.type != ''"
          v-bind:class="data.type == 'individual' ? 'col-md-6 ' : 'col-md-4'"
          class="col-xs-12 q-pa-md"
          outlined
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
      </div> </CardContainer
  ></q-form>

  <LoadingComponent :isSubmitting="loading" />
</template>
