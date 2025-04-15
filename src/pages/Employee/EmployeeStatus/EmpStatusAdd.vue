<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useQuasar, SessionStorage } from "quasar";
import { useRouter } from "vue-router";
import EmpStatusForm from "./EmpStatusForm.vue";

const link = redirect();
const isSubmitting = ref(false);
const router = useRouter();
const empid = SessionStorage.getItem("auth-store");

const initialValue = {
  UserID: empid,
  empid: "",
  reason: "",
  include: "",
  exclude: "",
  separation: "",
  remarks: "",
  in_payroll: "",
  cancel: 0,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save new employee status?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();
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
    <EmpStatusForm
      :data="data"
      :action="() => console.log('')"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
