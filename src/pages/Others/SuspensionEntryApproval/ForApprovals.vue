<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { columns } from "./constants/columns.js";
import { onMounted, ref, reactive } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useRouter } from "vue-router";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useSuspensionEntryStore } from "src/stores/Employee/SuspensionEntry/suspension-store.js";

const rows = ref([]);
const selected = ref([]);
const $q = useQuasar();
const router = useRouter();
const loading = ref(false);
const isLoading = ref(false);
const filter = ref("");
const suspensionEntryStore = useSuspensionEntryStore();
const emp_id = SessionStorage.getItem("auth-store");
const row_val = ref();
const empid = router.currentRoute.value.params.empid;
const type = router.currentRoute.value.params.type;

const getDetails = async () => {
  loading.value = true;

  rows.value = await suspensionEntryStore.getForApprovalsHRStaff(empid);
  loading.value = false;
};

const action = async () => {
  loading.value = true;
  let action = "mark-as-read";

  const formData = {
    Data: row_val.value.Data.map((row) => ({
      id: row.UniqueId,
      EmpID: row.empID,
      action: action,
    })),
    action: action,
  };

  try {
    const response = await suspensionEntryStore.markAsRead(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    await getDetails();
    selected.value = [];
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  loading.value = false;
};

const dialog = reactive({
  show: false,
  action: action,
  icon: "help",
  title: "Are you sure?",
  label: "Confirm",
});

const confirmAction = (val) => {
  dialog.show = true;
  dialog.title =
    "Are you sure you want to " +
    val.action +
    (selected.value.length > 1 ? " these" : " this") +
    "  suspension request" +
    (selected.value.length > 1 ? "s?" : "?");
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
          label="Mark as read"
          v-if="selected.length > 0"
          size="small"
          class="q-pa-sm q-mr-sm"
          icon="visibility"
          @click="confirmAction({ action: 'mark-as-read', Data: selected })"
        />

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

      <template v-slot:body-cell-action="props" v-if="selected.length === 0">
        <q-td :props="props">
          <q-btn
            dense
            round
            flat
            icon="visibility"
            color="primary"
            @click="
              confirmAction({ action: 'mark-as-read', Data: [props.row] })
            "
          >
            <q-tooltip>Mark as read</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
