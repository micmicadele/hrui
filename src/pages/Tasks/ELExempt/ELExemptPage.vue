<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { watch, onMounted, ref, reactive } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { useELExemptionStore } from "src/stores/Tasks/ELExempt/el-exempt";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const elExemptionStore = useELExemptionStore();
const link = redirect();
const year = ref(new Date().getFullYear());
const row_id = ref(null);
const UserID = SessionStorage.getItem("auth-store");

const getDetails = async () => {
  const response = await elExemptionStore.getAllELExemption();
  return response;
};

const cancelELExempt = async () => {
  loading.value = true;

  try {
    const response = await elExemptionStore.cancelELExemption(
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
      dialog.title = "Edit EL Exemption?";
      break;
    case "cancel":
      dialog.action = cancelELExempt;
      dialog.icon = "cancel";
      dialog.title = "Cancel EL Exemption?";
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
            New EL Exemption
          </q-tooltip>
        </q-btn>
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
        <q-td>
          <!-- delete -->
          <q-btn
            dense
            round
            flat
            icon="cancel"
            align="center"
            @click="confirmAction(props.row.id, 'cancel')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ "Cancel" }}
            </q-tooltip>
          </q-btn>
          <!-- edit -->
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="confirmAction(props.row.id, 'edit')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ "Edit" }}
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <FormDialog :dialog="dialog" />
  </PageWrapper>
</template>
