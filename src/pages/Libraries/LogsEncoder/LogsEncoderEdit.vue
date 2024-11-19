<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { useLogsEncoderStore } from "src/stores/Libraries/LogsEncoder/logs-encoder-store";
import LogsEncoderForm from "./LogsEncoderForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const link = redirect();

let initialValue = {
  id: '',
  encoder: '',
  manager_id: '',
  managers: null,
  selected: [],
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update Encoder Details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const LogsEncoderStore = useLogsEncoderStore();
const utilityStore = useUtilityStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const data_id = router.currentRoute.value.params.id;

const getDetails = async () => {
  const response = await LogsEncoderStore.getLogsEncoder(data_id);

  const { data } = response;

  if (data) {
    for (let key in data) {
      details[key] = data[key];
    }

    details.Employee = +data?.encoder;

    const managers = await utilityStore.getManagersAndUp();

    managers.forEach((manager) => {
      const matchingItem = details.managers.find(
        (all) => all == manager.EmpID
      );
      if (matchingItem) {
        details.selected.push(manager);
      }
    });
  }

  pageLoaded.value = true;
};

onMounted(async () => {
  await getDetails();
});

const update = async () => {
  isSubmitting.value = true;

  const is_valid = validate();

  if (!is_valid) {
    $q.notify({
      type: "negative",
      message: `Please complete the form!`,
    });
  }

  let arr = details?.selected.map((value) => value.EmpID);

  const formData = {
    id: data_id,
    encoder: details?.Employee.toString(),
    manager_id: arr?.join(','),
  };

  try {
    const response = await LogsEncoderStore.updateLogsEncoder(formData, data_id);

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

const validate = () => {
  if (details.Employee == '' || details.selected.length == 0) {

    return false;
  }

  return true;
};
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn dense flat round color="primary" icon="arrow_back" class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page()" />
      <PageTitle />
    </div>

    <LogsEncoderForm :data="details" :action="update" :dialog="dialog" :isSubmitting="isSubmitting" />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
