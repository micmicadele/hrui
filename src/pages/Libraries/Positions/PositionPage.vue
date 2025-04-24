<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { usePositionStore } from "../../../stores/Libraries/Positions/position-store";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const positionStore = usePositionStore();
const link = redirect();

const getDetails = async () => {
  const response = await positionStore.getAllPositions();
  return response;
};

const printPositionDetails = async (position_id) => {
  loading.value = true;
  try {
    const response = await positionStore.printPositionDetails(position_id);

    const { responseURL } = response?.request;

    if (responseURL) {
      const win = window.open(
        responseURL,
        `job_description_${position_id}`,
        "width=800,height=600"
      );
      if (win) {
        win.focus();
      } else {
        $q.notify({
          type: "negative",
          message: "Print-out failed to open, Please allow popups.",
        });
      }
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Error printing position details.",
    });
  }

  loading.value = false;
  return;
};
const confirmAction = (val, type) => {
  $q.dialog({
    title: "Confirmation",
    message: `Are you sure you want to ${type} the details of this position?`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    if (type === "edit") {
      link.edit_page(val.PosID);
    } else if (type === "print") {
      //print
      await printPositionDetails(val.PosID);
    }
  });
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
      row-key="id"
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
            New Position
          </q-tooltip>
        </q-btn>
        <q-space />
        <q-input
          class="q-pl-md"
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
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="confirmAction(props.row, 'edit')"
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
            @click="confirmAction(props.row, 'print')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Job Description
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
