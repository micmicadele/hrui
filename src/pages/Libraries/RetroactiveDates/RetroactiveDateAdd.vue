<script setup>
import { useRetroactiveStore } from "src/stores/Libraries/RetroactiveDates/retro-store";
import RetroactiveDateForm from "./RetroactiveDateForm.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { useQuasar, SessionStorage } from "quasar";
import { reactive } from "vue";

const link = redirect();
const utils = reactive({
  loading: false,
  UserID: SessionStorage.getItem("auth-store"),
});

const retroactiveStore = useRetroactiveStore();

const initialValue = {
  id: null,
  date_from: "",
  date_to: "",
  until: "",
  remarks: "",
  status: 3,
  UserID: utils.UserID,
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save?",
  label: "Save",
});

const data = reactive(initialValue);

const $q = useQuasar();

const storeData = async () => {
  utils.loading = true;
  const formData = {
    ...data,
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
      :data="data"
      :action="storeData"
      :dialog="dialog"
      :isSubmitting="utils.loading"
    />
  </PageWrapper>
</template>
