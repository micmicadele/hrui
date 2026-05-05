<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import AssessmentForm from "src/pages/Tasks/9BoxTool/Evaluators/AssessmentForm.vue";
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, reactive, ref, watch } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useWarStore } from "src/stores/Reports/WAR/war-store";
import moment from "moment/moment";

const warStore = useWarStore();
const isSubmitting = ref(false);
const router = useRouter();
const empid = router.currentRoute.value.params.empid;
const $q = useQuasar();
const userID = SessionStorage.getItem("hr_emp_id");
const curr_date = moment().format("YYYY/MM/DD");

const initialValue = {
  id: null,
  EmpID: empid,
  accomplishment: "",
  tr_date: moment().format("YYYY-MM-DD"),
  UserID: userID,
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
  isSubmitting.value = true;
  const response = await warStore.getDetails(details.EmpID, details.tr_date);

  if (response) {
    const { data } = response;

    details.accomplishment = data.accomplishment ? data.accomplishment : "";
    details.id = data.id;
  }

  isSubmitting.value = false;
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

    // pushToHome();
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

const options = (date) => {
  return date <= curr_date;
};

watch(
  () => details.tr_date,
  async (newVal, oldVal) => {
    if (newVal != "") {
      await getDetails();
    }
  }
);
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        label="Go back"
        color="primary"
        icon="home"
        class="q-pa-sm q-mr-lg self-center"
        @click="pushToHome"
      />
      <PageTitle />
    </div>
    <q-form @submit.prevent="storeData">
      <CardContainer>
        <p class="text-subtitle2">Report Details</p>
        <div class="row">
          <q-input
            class="col-xs-12 q-pb-md"
            outlined
            v-model="details.tr_date"
            label="Transaction Date"
          >
            <template v-slot:append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date
                    v-model="details.tr_date"
                    mask="YYYY-MM-DD"
                    :options="options"
                  >
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
          <p class="text-subtitle2">Accomplishment Details</p>
          <q-editor
            class="col-12 q-pa-md"
            v-model="details.accomplishment"
            :toolbar="[
              [
                {
                  label: $q.lang.editor.align,
                  icon: $q.iconSet.editor.align,
                  fixedLabel: true,
                  list: 'only-icons',
                  options: ['left', 'center', 'right', 'justify'],
                },
                {
                  label: $q.lang.editor.align,
                  icon: $q.iconSet.editor.align,
                  fixedLabel: true,
                  options: ['left', 'center', 'right', 'justify'],
                },
              ],
              [
                'bold',
                'italic',
                'strike',
                'underline',
                'subscript',
                'superscript',
              ],
              ['quote', 'unordered', 'ordered', 'outdent', 'indent'],
            ]"
          />
        </div>

        <div align="right" class="q-pt-md">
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
