<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import WAIRForm from "./WAIRForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();
const isSubmitting = ref(true);
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const initialValue = {
  no_of_male_employees: 0,
  no_of_female_employees: 0,
};

const data = reactive(initialValue);

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "?",
  label: "Save",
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
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>
    <WAIRForm
      :data="data"
      :action="null"
      :dialog="dialog"
      :submitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="!isSubmitting" />
  </PageWrapper>
</template>
