<script setup>
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import JobClassForm from "./JobClassForm.vue";
import { reactive, onMounted, ref } from "vue";
import { redirect } from "./constants/route-names";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useJobClassStore } from "src/stores/Libraries/JobClass/job-class-store";

const link = redirect();

let initialValue = {
  job_classification: "",
  uid: null,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Job Class Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const jobClassStore = useJobClassStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const job_class_id = router.currentRoute.value.params.id;

const getDetails = async () => {
  try {
    const response = await jobClassStore.getJobClass(job_class_id);

    const { data } = response;

    if (data) {
      const { job_classification } = data;

      details.job_classification = job_classification;
      details.uid = job_class_id;
    }
  } catch (err) {
    console.log(err);
    $q.notify({
      type: "negative",
      message: "No data found, redirecting back to dashboard...",
    });
    link.dashboard_page();
  }
  pageLoaded.value = true;
  return;
};

const update = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await jobClassStore.saveJobClass(formData);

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

onMounted(async () => {
  await getDetails();
});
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
        @click="link.dashboard_page()"
      />
      <PageTitle />
    </div>

    <JobClassForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
