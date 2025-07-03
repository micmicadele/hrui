<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { reactive, onMounted, ref } from "vue";
import { useLogsEncoderStore } from "src/stores/Libraries/LogsEncoder/logs-encoder-store";
import { useRouter } from "vue-router";
import LogsEncoderForm from "./LogsEncoderForm.vue";
import { useQuasar } from "quasar";

const link = redirect();
const LogsEncoderStore = useLogsEncoderStore();
const isSubmitting = ref(false);
const router = useRouter();

const initialValue = {
  encoder: "",
  manager_id: "",
  Employee: "",
  selected: [],
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Details?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  isSubmitting.value = true;

  const is_valid = validate();

  if (!is_valid) {
    $q.notify({
      type: "negative",
      message: `Please complete the form!`,
    });
  }

  let arr = data?.selected.map((value) => value.EmpID);

  const formData = {
    encoder: data?.Employee.toString(),
    manager_id: arr?.join(","),
  };

  try {
    const response = await LogsEncoderStore.saveLogsEncoder(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    data.Employee = "";
    data.manager_id = "";
    data.selected = [];
    data.encoder = "";
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isSubmitting.value = false;
};

const validate = () => {
  if (data.Employee == "" || data.selected.length == 0) {
    return false;
  }

  return true;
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
    <LogsEncoderForm
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
</template>
