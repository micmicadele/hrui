<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { useALStore } from "../../../stores/Tasks/AL/al-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import ALForm from "./ALForm.vue";
import { types } from "./constants/options";

const link = redirect();

const reverse_type = {
  "Online Interview": 1,
  "Face to Face Interview": 2,
};

let initialValue = {
  empId: "",
  type: "",
  meetingId: "",
  interviewDateTime: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Transaction Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const ALStore = useALStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const emp_id = router.currentRoute.value.params.id;

const getDetails = async () => {
  const response = await ALStore.getAL(emp_id);

  const { data } = response;

  if (data) {
    const { empId, type, meetingId, interviewDateTime } = data;

    details.empId = empId;
    details.type = types[type];
    details.meetingId = meetingId;
    details.interviewDateTime = interviewDateTime;
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const redirectToParent = () => {
  router.push({
    name: "hr-route-acknowledgement-letter-dashboard",
  });
};

const update = async () => {
  isSubmitting.value = true;

  if (details.type != 1 && details.type != 2) {
    details.type = reverse_type[details.type];
  }

  if (
    details.type == 1 &&
    (details.meetingId == "" || details.meetingId == null)
  ) {
    $q.notify({
      type: "negative",
      message: `Meeting ID is required for Online Interview`,
    });

    return;
  }
  const formData = {
    ...details,
  };

  try {
    const response = await ALStore.updateAL(formData, emp_id);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    redirectToParent();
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
        @click="link.dashboard_page()"
      />
      <PageTitle />
    </div>

    <ALForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
