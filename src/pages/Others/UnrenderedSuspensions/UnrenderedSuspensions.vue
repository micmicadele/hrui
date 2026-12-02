<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { columns } from "./constants/columns.js";
import { computed, onMounted, ref, reactive } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useSuspensionEntryStore } from "src/stores/Employee/SuspensionEntry/suspension-store.js";

const rows = ref([]);
const selected = ref([]);
const $q = useQuasar();
const router = useRouter();
const loading = ref(true);
const isLoading = ref(false);
const filter = ref("");
const empid = router.currentRoute.value.params.empid;
const emp_id = SessionStorage.getItem("auth-store");
const suspensionEntryStore = useSuspensionEntryStore();
const row_val = ref();

const getDetails = async () => {
  loading.value = true;

  const response = await suspensionEntryStore.getNotifications(empid);

  rows.value = response;
  loading.value = false;
  return;
};

const action = async () => {
  isLoading.value = true;
  const action = ref("read");

  const formData = {
    Data: row_val.value.Data.map((row) => ({
      id: row.uid,
      action: action.value,
    })),
    type: 24,
    action: action.value,
    UserID: emp_id,
  };

  try {
    const response = await suspensionEntryStore.markNotificationAsRead(
      formData
    );

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    await getDetails();
    selected.value = [];
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: action,
  icon: "help",
  title: "Are you sure?",
  label: "Confirm",
});

const confirmAction = (val) => {
  const itemCount = val.Data.length;

  dialog.show = true;
  dialog.title =
    "Are you sure you want to tag" +
    (itemCount > 1 ? " these" : " this") +
    "  notification" +
    (itemCount > 1 ? "s" : "") +
    " as " +
    val.action;
  row_val.value = val;
};

onMounted(async () => {
  await sessionStorage.setItem("hr_emp_id", empid);
  await getDetails();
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
      selection="multiple"
      v-model:selected="selected"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          dense
          color="primary"
          label="Mark selected as read"
          size="small"
          class="q-pa-sm q-mr-sm"
          icon="visibility_off"
          @click="confirmAction({ action: 'read', Data: selected })"
        />

        <q-space />
        <q-input
          outlined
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

      <template v-slot:body-cell-action="props" v-if="selected.length === 0">
        <q-td :props="props">
          <q-btn
            dense
            round
            flat
            icon="visibility_off"
            color="primary"
            @click.stop="confirmAction({ action: 'read', Data: [props.row] })"
          >
            <q-tooltip>Mark as Read</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
