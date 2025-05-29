<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { useQuestionnaireStore } from "src/stores/Libraries/Questionnaire/questionnaire-store";
import QuestionnaireForm from "./QuestionnaireForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { makeid } from "src/hooks/utilities";
import { sub } from "date-fns";
import { utility } from "src/router/routes.utility";

const link = redirect();

let initialValue = {
  head: { name: "", report_type: "" },
  body: [],
  state: "editing",
  can_edit: true,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Questionnaire Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const questionnaireStore = useQuestionnaireStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const head_uid = router.currentRoute.value.params.id;

const getDetails = async () => {
  try {
    const response = await questionnaireStore.getQuestionnaire(head_uid);

    const { data } = response;

    if (data) {
      Object.assign(details.head, data.head);

      console.log(data.body);

      let all = data.body;

      data.body = data.body
        .filter((item) => item.category === 1 || item.category === 2)
        .map((item) => ({ ...item, qType: item.category }));

      data.body.forEach((main) => {
        all.forEach((sub) => {
          if (sub.category == 3 && sub.categoryReference == main.id) {
            main.sub_questions = main.sub_questions || [];
            main.sub_questions.push(sub);
          }
        });
      });

      let result = data.body;

      Object.assign(details.body, result);
    }
  } catch (e) {
    $q.notify({ type: "negative", message: `${e.response.data.message}` });
    details.can_edit = false;

    const { data } = e.response;

    if (data) {
      Object.assign(details.head, data.head);

      console.log(data.body);

      let all = data.body;

      data.body = data.body
        .filter((item) => item.category === 1 || item.category === 2)
        .map((item) => ({ ...item, qType: item.category }));

      data.body.forEach((main) => {
        all.forEach((sub) => {
          if (sub.category == 3 && sub.categoryReference == main.id) {
            main.sub_questions = main.sub_questions || [];
            main.sub_questions.push(sub);
          }
        });
      });

      let result = data.body;

      Object.assign(details.body, result);
    }
  }

  pageLoaded.value = true;
  return;
};

onMounted(async () => {
  await getDetails();
});

const update = async () => {
  isSubmitting.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await questionnaireStore.updateQuestionnaire(
      formData,
      head_uid
    );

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
        @click="link.dashboard_page()"
      />
      <PageTitle />
    </div>

    <QuestionnaireForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :submitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
