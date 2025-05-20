<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { columns } from "./constants/columns.js";
import { onMounted, ref, reactive } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useInfoSheetStore } from "src/stores/Employee/InfoSheet/infosheet-store.js";
import SetEmail from "src/components/CustomDialogs/SetEmail.vue";

const rows = ref([]);
const $q = useQuasar();
const router = useRouter();
const loading = ref(true);
const isLoading = ref(false);
const filter = ref("");
const infoSheetStore = useInfoSheetStore();
const emp_id = SessionStorage.getItem("auth-store");
const row_val = ref();
const empid = router.currentRoute.value.params.empid;

const getDetails = async () => {
  rows.value = await infoSheetStore.fetchRequestsForEmail();
};

const details = reactive({
  corp_email: "xxx@eternalgardens.ph",
  EmpID: "",
  UserID: emp_id,
  ee_details: null,
});

const setEmail = async () => {
  isLoading.value = true;

  const formData = {
    ...details,
  };

  try {
    const response = await infoSheetStore.setEmail(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    await getDetails();
    details.EmpID = "";
    details.corp_email = "xxx@eternalgardens.ph";
    details.ee_details = null;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
    dialog.show = true;
  }
  dialog.show = false;
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: null,
  data: details,
  icon: "help",
  title: "Are you sure?",
  label: "Confirm",
});

const confirmAction = (action, val) => {
  details.ee_details = { ...val };

  switch (action) {
    case "set":
      dialog.icon = "alternate_email";
      dialog.label = "Set Email";
      dialog.title = "Please indicate corporate email!";
      dialog.action = setEmail;
      break;
  }

  dialog.show = true;
};

onMounted(async () => {
  await sessionStorage.setItem("hr_emp_id", empid);
  await getDetails();
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[0]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-space />
        <q-input
          borderless
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td :props="props">
          <q-btn
            dense
            round
            flat
            icon="alternate_email"
            color="primary"
            @click="confirmAction('set', props.row)"
          >
            <q-tooltip>Set Email</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <LoadingComponent :isSubmitting="isLoading" />
    <SetEmail :dialog="dialog" />
  </PageWrapper>
</template>
