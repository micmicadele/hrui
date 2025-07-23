<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { watch, onMounted, ref, reactive } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useEarlyDismissalStore } from "src/stores/Tasks/EarlyDismissal/early-dismissal";
import ChipStatus from "./components/ChipStatus.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const earlyDismissalStore = useEarlyDismissalStore();
const link = redirect();
const year = ref(new Date().getFullYear());
const row_id = ref(null);
const UserID = SessionStorage.getItem("auth-store");

const getDetails = async () => {
  const response = await earlyDismissalStore.getAllEarlyDismissal(year.value);
  return response;
};

const deleteEarlyDismissal = async () => {
  loading.value = true;

  try {
    const response = await earlyDismissalStore.removeEarlyDismissal(
      row_id.value,
      UserID
    );

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  loading.value = false;
};

const editPage = () => {
  link.edit_page(row_id.value);
};

watch(
  () => year.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      rows.value = await getDetails();
    }
  }
);

const dialog = reactive({
  show: false,
  action: null,
  icon: "",
  title: "",
  label: "",
});

const confirmAction = (id, type) => {
  dialog.show = true;
  row_id.value = id;

  switch (type) {
    case "edit":
      dialog.action = editPage;
      dialog.icon = "edit";
      dialog.title = "Edit Early Dismissal?";
      break;
    case "delete":
      dialog.action = deleteEarlyDismissal;
      dialog.icon = "delete";
      dialog.title = "Delete Early Dismissal?";
      break;
  }
};

onMounted(async () => {
  rows.value = await getDetails();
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
      row-key="recordno"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          class="q-pr-md"
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Early Dismissal Order
          </q-tooltip>
        </q-btn>
        <q-space />
        <q-select
          borderless
          dense
          class="col-2 q-pr-xl"
          :options="[
            { label: +year - 2, value: +year - 2 },
            { label: +year - 1, value: +year - 1 },
            { label: +year, value: +year },
            { label: +year + 1, value: +year + 1 },
            { label: +year + 2, value: +year + 2 },
          ]"
          label="Filter by Year"
          v-model="year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        >
          <template v-slot:append>
            <q-icon name="filter_alt" />
          </template>
        </q-select>
      </template>

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="props.row.posted == 1 ? 3 : +props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <!-- delete -->
          <q-btn
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="confirmAction(props.row.recordno, 'delete')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ props.row.posted == 0 ? "Delete" : "Already Posted" }}
            </q-tooltip>
          </q-btn>
          <!-- edit -->
          <q-btn
            :disable="props.row.posted == 1"
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="confirmAction(props.row.recordno, 'edit')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ props.row.posted == 0 ? "Edit" : "Already Posted" }}
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <FormDialog :dialog="dialog" />
  </PageWrapper>
</template>
