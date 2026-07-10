<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import { useSSSStore } from "../../../../stores/Libraries/SSS/sss-store";
import PositionForm from "./SSSForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const link = redirect();

let initialValue = {
  SSS: [],
  MPF: [],
  type: "SSS",
  key: "SConID",
};

const router = useRouter();
const details = reactive(initialValue);
const sssStore = useSSSStore();
const isSubmitting = ref(false);
const UserID = SessionStorage.getItem("auth-store");
const $q = useQuasar();
const type = router.currentRoute.value.params.id;

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: `Update ${type} Details?`,
  label: "Update",
});

const getDetails = async () => {
  isSubmitting.value = true;
  const response = await sssStore.getAllSSS(type);

  if (response) {
    details[type] = response;
  }

  isSubmitting.value = false;
};

const update = async () => {
  isSubmitting.value = true;

  const formData = {
    data: { ...details[type] },
    UserID: UserID,
    type: details.type,
  };

  try {
    const response = await sssStore.updateSSS(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  isSubmitting.value = false;
};

onMounted(async () => {
  await getDetails();
  details.type = type;
  details.key = type === "SSS" ? "SConID" : "uid";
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
        @click="link.dashboard_page()"
      />
      <PageTitle />
    </div>

    <PositionForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
