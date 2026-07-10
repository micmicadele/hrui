<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, date, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import DAForm from "./DAForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useDisciplinaryActionStore } from "src/stores/Employee/DisciplinaryAction/disciplinary-action-store";

const disciplinaryAction = useDisciplinaryActionStore();
const emp_id = SessionStorage.getItem("auth-store");
const link = redirect();
const isSubmitting = ref(false);
const router = useRouter();
const violationId = router.currentRoute.value.params.id;

let initialValue = {
  UniqueId: violationId,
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
  PrevVio: 0,
  details: "",
  UserID: emp_id,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Update DA for this employee?",
  label: "Save",
});

const data = reactive(initialValue);
const $q = useQuasar();

const storeData = async () => {
  isSubmitting.value = true;

  if (typeof data.vid !== "number" || !Number.isInteger(data.vid)) {
    data.violationtype = data.violationtype;
    data.vid = 0;
  }

  const formData = {
    ...data,
  };

  try {
    const response = await disciplinaryAction.saveDA(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    for (const key in initialValue) {
      if (key == "Employee" || key == "UserID" || key == "MemoFrom") {
        continue;
      }

      data[key] = "";
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
    if (typeof data.vid !== "number" || !Number.isInteger(data.vid)) {
      data.vid = data.violationtype;
    }
  }
  isSubmitting.value = false;
  return;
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
    <DAForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
