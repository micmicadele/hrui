<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import AssessmentForm from "src/pages/Tasks/9BoxTool/Evaluators/AssessmentForm.vue";
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, reactive, ref } from "vue";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useWarStore } from "src/stores/Reports/WAR/war-store";
import moment from "moment/moment";

const warStore = useWarStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = router.currentRoute.value.params.empid;
const $q = useQuasar();

const initialValue = {
  id: null,
  EmpID: empid,
  accomplishment: "",
  tr_date: moment().format("YYYY-MM-DD"),
};

const pushToHome = () => {
  router.push({ name: "hr-home-index" });
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Accomplishment Report?",
  label: "Save",
});

const details = reactive(initialValue);

const getDetails = async () => {
  const response = await warStore.getDetails(details.EmpID, details.tr_date);

  if (response) {
    const { data } = response;

    details.accomplishment = data.accomplishment;
    details.id = data.id;
  }

  return;
};

const storeData = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await warStore.saveWAR(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    pushToHome();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isSubmitting.value = false;
};

const showDialog = () => {
  dialog.show = true;
  dialog.action = storeData;
};

onMounted(async () => {
  const currLogged = await sessionStorage.getItem("hr_emp_id");

  if (currLogged == null) {
    await sessionStorage.setItem("hr_emp_id", empid);
  } else {
    await getDetails();
  }
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-form @submit.prevent="storeData">
      <CardContainer>
        <p class="text-subtitle2">Report Details</p>
        <div class="row">
          <q-input
            outlined
            readonly
            class="col-12 q-py-md q-px-md"
            label="Transaction Date"
            v-model="details.tr_date"
          />

          <q-input
            outlined
            type="textarea"
            class="col-12 q-py-md q-px-md"
            label="Accomplishments"
            v-model="details.accomplishment"
          />
        </div>

        <div align="right">
          <q-btn
            :label="dialog.label"
            :icon="dialog.icon"
            color="primary"
            @click="showDialog"
            :loading="isSubmitting"
          />
        </div>
      </CardContainer>

      <!--Dialog Component-->
      <FormDialog :dialog="dialog" />
    </q-form>
  </PageWrapper>
  <LoadingComponent :isSubmitting="isSubmitting" />
</template>
