<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { columns } from "./constants/columns.js";
import { onMounted, ref, reactive } from "vue";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useApplicantStore } from "src/stores/Tasks/ApplicantMonitoring/applicant-store";
import InterviewStatusDialog from "../components/InterviewStatusDialog.vue";

const rows = ref([]);
const $q = useQuasar();
const router = useRouter();
const loading = ref(true);
const filter = ref("");
const applicantStore = useApplicantStore();
const empid = router.currentRoute.value.params.empid;

const dialog = reactive({
  show: false,
  data: {
    applicantID: null,
    result: "",
    type: "",
  },
  action: null,
  icon: "update",
  title: "Tag Interview Result",
  label: "Update",
});

const getDetails = async () => {
  rows.value = await applicantStore.getPendingInterviews(empid);
  loading.value = false;
  return;
};

const tagInterviewResult = async () => {
  loading.value = true;

  const formData = {
    applicantID: dialog.data.applicantID,
    interviewResult: dialog.data.result,
    type: dialog.data.type,
  };

  try {
    const response = await applicantStore.tagInterviewResult(formData);

    $q.dialog({
      title: "Success",
      message: response.data.message || "Interview result tagged successfully.",
      ok: true,
    });
    dialog.show = false;
    await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message:
        error?.response?.data?.message ||
        "An error occurred while tagging the interview result.",
    });
  }

  loading.value = false;
  return;
};

const confirmAction = (type, id) => {
  dialog.data.type = type;
  dialog.show = true;
  dialog.data.applicantID = id;
  dialog.action = tagInterviewResult;
};

onMounted(async () => {
  await sessionStorage.setItem("hr_emp_id", empid);
  await getDetails();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[0]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-space />
        <q-input
          borderless
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-zoomLink="props">
        <q-td :props="props">
          <a
            v-if="props.row.zoomLink"
            :href="props.row.zoomLink"
            target="_blank"
          >
            Join Zoom Meeting
            <q-tooltip>Join Zoom Meeting</q-tooltip>
            <q-icon size="sm" name="video_call" color="primary" />
          </a>

          <span v-else>No Zoom Link Provided</span>
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td :props="props">
          <q-btn
            dense
            round
            flat
            icon="check_circle"
            color="green"
            @click="confirmAction(props.row.type, props.row.id)"
          >
            <q-tooltip>Tag Status</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <InterviewStatusDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
