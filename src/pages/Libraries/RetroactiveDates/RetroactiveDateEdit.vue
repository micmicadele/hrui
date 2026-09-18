<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { onMounted, reactive } from "vue";
import { useRetroactiveStore } from "src/stores/Libraries/RetroactiveDates/retro-store";
import { useRouter } from "vue-router";
import RetroactiveDateForm from "./RetroactiveDateForm.vue";
import { useQuasar, SessionStorage } from "quasar";
import moment from "moment";

const link = redirect();
const utils = reactive({
  loading: false,
  UserID: SessionStorage.getItem("auth-store"),
});

const retroactiveStore = useRetroactiveStore();

const router = useRouter();
const uid = router.currentRoute.value.params.id;

const $q = useQuasar();

const initialValue = {
  id: uid,
  date_from: "",
  date_to: "",
  until: "",
  remarks: "",
  UserID: utils.UserID,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Update Entry?",
  label: "Save",
});

const details = reactive(initialValue);

const getDetails = async () => {
  utils.loading = true;

  const response = await retroactiveStore.showDetails(details.id);

  const { data } = response;

  if (data) {
    details.id = data.id;
    details.date_from = moment(data.date_from).format("YYYY/MM/DD");
    details.date_to = moment(data.date_to).format("YYYY/MM/DD");
    details.until = moment(data.until).format("YYYY/MM/DD");
  }

  utils.loading = false;
};

const storeData = async () => {
  utils.loading = true;
  const formData = {
    ...details,
  };

  try {
    const response = await retroactiveStore.saveEntry(formData);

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
  utils.loading = false;
};

onMounted(async () => {
  await getDetails();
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
    <RetroactiveDateForm
      :data="details"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="utils.loading"
    />
  </PageWrapper>
</template>
