<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { reactive, onMounted, ref } from "vue";
import PayCoForm from "./PayCoForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { usePayCoStore } from "src/stores/Libraries/PayingCompany/payco-store";

const link = redirect();

let initialValue = {
  PayCo: "",
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "update",
  title: "Update paying company details?",
  label: "Update",
});

const router = useRouter();
const details = reactive(initialValue);
const payCoStore = usePayCoStore();
const pageLoaded = ref(false);
const isSubmitting = ref(false);
const $q = useQuasar();
const payco_id = router.currentRoute.value.params.id;

const getDetails = async () => {
  const response = await payCoStore.getPayCo(payco_id);

  const { data } = response;

  if (data) {
    const { PayCo } = data;

    details.PayCo = PayCo;
  }

  pageLoaded.value = true;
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
    const response = await payCoStore.updatePayCo(formData, payco_id);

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

    <PayCoForm
      :data="details"
      :action="update"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>
  <LoadingComponent :isSubmitting="!pageLoaded" />
</template>
