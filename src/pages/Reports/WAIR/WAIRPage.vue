<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useWAIRStore } from "src/stores/Reports/WAIR/wair-store";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";

const data = reactive({
  main: [],
  dup: [],
});

const $q = useQuasar();
const wairStore = useWAIRStore();
const link = redirect();
const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

const utils = reactive({
  filter: "",
  loading: false,
  year: new Date().getFullYear(),
});

const getDetails = async () => {
  utils.loading = true;
  try {
    const response = await wairStore.getAllData(utils.year);
    data.main = data.dup = response;
  } catch (error) {
    notifyError(error, "Error fetching WAIR details.");
  }
  utils.loading = false;
  return;
};

const deleteWAIR = async (id) => {
  utils.loading = true;

  try {
    const response = await wairStore.deleteWAIR(id);
    notifySuccess(response?.data?.message || "WAIR deleted successfully");
  } catch (error) {
    notifyError(error, "Error deleting WAIR");
  }

  utils.loading = false;
  return;
};

const printWAIR = async (id) => {
  utils.loading = true;

  try {
    // printing from
    const form_res = await wairStore.printWAIR(id, "form");
    openBlobUrl(form_res, "wair_form_#_" + id);

    // check employees count
    const emp_count = await wairStore.fetching("wair-body", id);

    // double print if more than 1 employee
    if (emp_count.data.count > 1) {
      // printing employees
      const emp_res = await wairStore.printWAIR(id, "employees");
      openBlobUrl(emp_res, "wair_employees_#_" + id);
    }
  } catch (error) {
    notifyError(error, "Error printing WAIR");
  }

  utils.loading = false;
  return;
};

const confirmAction = (id, type) => {
  $q.dialog({
    title: "Confirm Action",
    message: "Are you sure you want to proceed?",
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    switch (type) {
      case "edit":
        link.edit_page(id);
        break;
      case "print":
        await printWAIR(id);
        break;
      case "delete":
        await deleteWAIR(id);
        await getDetails();
        break;
      case "new":
        link.add_page();
        break;
    }
    // Perform the action here
  });
};

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.main"
      :columns="columns"
      row-key="id"
      :filter="utils.filter"
      :loading="utils.loading"
      :rows-per-page-options="[10, 20, 30, 40, 50, 60]"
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
          @click="confirmAction(null, 'new')"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New WAIR
          </q-tooltip>
        </q-btn>

        <q-space />

        <q-input
          class="q-pl-md"
          borderless
          dense
          debounce="300"
          v-model="utils.filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-status="props">
        <q-td>
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="confirmAction(props.row.uid, 'edit')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmAction(props.row.uid, 'print')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="confirmAction(props.row.uid, 'delete')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
