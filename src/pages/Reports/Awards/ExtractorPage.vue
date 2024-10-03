<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import CardContainer from "src/components/CardContainer.vue";
import AttendanceForm from "./components/AttendanceForm.vue";
import ServiceYearForm from "./components/ServiceYearForm.vue";
import BirthdayCelebrantForm from "./components/BirthdayCelebrantForm.vue";
import { useAwardeeExtractor } from "src/stores/Reports/Awards/awards-store";
import { SessionStorage, useQuasar } from "quasar";
import { ref, reactive } from "vue";

const $q = useQuasar();
const awardeeStore = useAwardeeExtractor();
const loading = ref(false);
const empid = SessionStorage.getItem("hr_emp_id");

const details = reactive({
  type: "",
  quarter: "",
  year: new Date().getFullYear(),
  month: "",
  UserID: empid,
  brcode: "",
});

const extractData = async () => {
  loading.value = true;

  if (details.type == "") {
    $q.notify({
      type: "negative",
      message: `Please select a type.`,
    });
    loading.value = false;
    return;
  }

  if (details.type == "birthday" && details.month == "") {
    $q.notify({
      type: "negative",
      message: `Please select month.`,
    });
    loading.value = false;
    return;
  }

  if (
    details.type == "attendance" &&
    (details.quarter == "" || details.brcode == "")
  ) {
    $q.notify({
      type: "negative",
      message: `Please complete form.`,
    });
    loading.value = false;
    return;
  }

  const formData = {
    ...details,
  };

  try {
    const response = await awardeeStore.extractDetails(formData);

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(responseURL, formData.type, "status=1,toolbar=1,menubar=1");
    }

    $q.notify({
      type: "positive",
      message: `Printing details now...`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  loading.value = false;
};
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-form @submit.prevent="null">
      <CardContainer>
        <p class="text-subtitle2">Extraction Parameters</p>
        <div class="row">
          <q-select
            outlined
            class="col-12 q-pa-md"
            :options="[
              { label: 'Best In Attendance', value: 'attendance' },
              { label: 'Service Year Awardees', value: 'service' },
              { label: 'Birthday Celebrants', value: 'birthday' },
            ]"
            v-model="details.type"
            label="Item to Extract"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>
        <!-- change form depending on type -->
        <AttendanceForm v-if="details.type == 'attendance'" :data="details" />
        <ServiceYearForm v-if="details.type == 'service'" :data="details" />
        <BirthdayCelebrantForm
          v-if="details.type == 'birthday'"
          :data="details"
        />

        <div align="right" v-if="details.type !== ''">
          <q-btn
            label="Extract and Print"
            icon="print"
            color="primary"
            @click="extractData"
          />
        </div> </CardContainer
    ></q-form>

    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
