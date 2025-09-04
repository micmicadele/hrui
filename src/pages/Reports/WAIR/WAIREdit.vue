<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import WAIRForm from "./WAIRForm.vue";

const link = redirect();
const is_hr = SessionStorage.getItem("is_hr");

const initialValue = {};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "?",
  label: "Update",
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
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="!pageLoaded" />
  </PageWrapper>
</template>
