<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useDisciplinaryActionStore } from "src/stores/Employee/DisciplinaryAction/disciplinary-action-store";
import { useRouter } from "vue-router";
import DAForm from "./DAForm.vue";

const link = redirect();
const disciplinaryAction = useDisciplinaryActionStore();
const isSubmitting = ref(false);
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");

let initialValue = {
  Employee: null,
  empid: "",
  violationtype: "",
  description: "",
  vid: "",
  ordinal: "",
  vdate: "",
  penalty: "",
  susdates: "",
  memoserved: "",
  MemoFrom: "HRD",
  PrevVio: "",
  details: "",
  UserID: emp_id,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Add new DA for this employee?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const redirectToParent = (mrfID) => {
  router.push({
    name: "hr-route-applicant-monitoring-dashboard",
    params: { mrfid: mrfID },
  });
};

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...data,
  };

  try {
    const response = await disciplinaryAction.saveApplicant(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    redirectToParent(mrfID);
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
        @click="link.dashboard_page(mrfID)"
      />
      <PageTitle />
    </div>
    <DAForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
