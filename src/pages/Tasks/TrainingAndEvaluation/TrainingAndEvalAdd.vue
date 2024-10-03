<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useTrainingAndEvalStore } from "src/stores/Tasks/TrainingAndEvaluation/training-and-eval-store";
import TrainingAndEvalForm from "./TrainingAndEvalForm.vue";

const link = redirect();
const trainingAndEvalStore = useTrainingAndEvalStore();
const isSubmitting = ref(false);
const empid = SessionStorage.getItem("auth-store");

const initialValue = {
  event_name: "",
  event_date_time: "",
  event_date_time_end: "",
  type_of_event: 1,
  location: null,
  Trainor: null,
  Branch: null,
  meeting_id: null,
  meeting_password: null,
  select_attendees: false,
  selected_attendees: [],
  with_bond: false,
  status: 0,
  UserID: empid,
};

const bond_data = reactive({
  Remarks: "",
  StartBond: "",
  EndBond: "",
  Reportdate: "",
  Amount: 0,
  copy: "201 File/",
});

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save New Training?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const storeData = async () => {
  //isSubmitting.value = true;

  if (data.type_of_event == 1) {
    data.location =
      "Meeting ID:" +
      (data?.meeting_id ? data.meeting_id : "Not Indicated") +
      " | Password:" +
      (data?.meeting_password ? data.meeting_password : "Not Indicated");
  }

  const formData = {
    ...data,
    bond_details: {
      ...bond_data,
    },
  };

  try {
    const response = await trainingAndEvalStore.saveTraining(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    link.dashboard_page();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isSubmitting.value = false;
};
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>
    <TrainingAndEvalForm
      :data="data"
      :bond_data="bond_data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
