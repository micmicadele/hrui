<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import LVSuppDocsForm from "./LVSuppDocsForm.vue";
import { useQuasar } from "quasar";
import { useSupportingDocsStore } from "src/stores/Employee/LeaveSupportingDocs/supporting-docs-store.js";

const link = redirect();
const supportingDocsStore = useSupportingDocsStore();
const isSubmitting = ref(false);

const initialValue = {
  EmpId: null,
  LvType: "",
  FilingPeriod: "",
  Remarks: "",
  data: [],
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Division Details?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  const formData = new FormData();

  formData.append("EmpId", data.EmpId);
  formData.append("LvType", data.LvType);
  formData.append("FilingPeriod", data.FilingPeriod);
  formData.append("Remarks", data.Remarks);

  const details = data.data.map((element, index) => {
    if (element.attachment) {
      formData.append(`attachments[${index}]`, element.attachment);
    }

    return {
      index: index,
      DocNo: element.DocNo,
    };
  });

  formData.append("data", JSON.stringify(details));
  isSubmitting.value = true;

  try {
    const response = await supportingDocsStore.saveDetails(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    link.dashboard_page();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "Something went wrong!"}`,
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
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>
    <LVSuppDocsForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
