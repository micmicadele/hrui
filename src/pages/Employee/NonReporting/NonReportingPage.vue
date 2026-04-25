<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { useNonReportingStore } from "src/stores/Employee/NonReporting/non-reporting-store";
import { onMounted, reactive } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { columns } from "./constants/columns";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { redirect } from "./constants/route-names";
import ChipStatus from "./components/ChipStatus.vue";
import ChipStatusType from "./components/ChipStatusType.vue";

const $q = useQuasar();
const userID = SessionStorage.getItem("auth-store");

const link = redirect();
const params = reactive({
  loading: false,
  filter: "",
});

const data = reactive({
  rows: [],
});

const { fetchDashboard, printMemo, cancelMemo } = useNonReportingStore();
const { openBlobUrl } = usePrintBlob();

const fetchData = async () => {
  params.loading = true;
  try {
    const response = await fetchDashboard();
    data.rows = response;
  } catch (error) {
    $q.notify({ type: "negative", message: "No data found" });
  }

  params.loading = false;
  return;
};

const printMemorandum = async (row) => {
  params.loading = true;
  try {
    const response = await printMemo(row);
    openBlobUrl(response, "non-reporting" + "-id" + row);
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Failed to print, please try again.",
    });
  }

  params.loading = false;
  return;
};

const cancelNotice = async (row) => {
  params.loading = true;
  try {
    const response = await cancelMemo(row);

    $q.notify({
      type: "positive",
      message: `${response?.data?.message || "Data has been cancelled."}`,
    });

    await fetchData();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Failed to print, please try again.",
    });
  }

  params.loading = false;
  return;
};

const confirmAction = (row, type) => {
  $q.dialog({
    dark: false,
    title: "Confirm",
    message: `Would you like to ${type} this?`,
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      switch (type) {
        case "print":
          printMemorandum(row);
          break;
        case "cancel":
          cancelNotice(row);
          break;
        case "edit":
          link.edit_page(row);
          break;
      }
    })
    .onCancel(() => {
      //
    })
    .onDismiss(() => {
      //no action
    });
};

onMounted(async () => {
  await fetchData();
});
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.rows"
      :columns="columns"
      :filter="params.filter"
      row-key="EmpID"
      :loading="params.loading"
      :rows-per-page-options="[10, 20, 30, 40]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          flat
          dense
          color="primary"
          icon="add"
          label="Extract"
          @click="link.add_page"
        />
        <q-space />
        <q-input
          outlined
          borderless
          dense
          debounce="300"
          v-model="params.filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-status="props">
        <q-td> <ChipStatus :status="+props.row.status" /> </q-td
      ></template>
      <template v-slot:body-cell-type="props">
        <q-td> <ChipStatusType :status="+props.row.type" /> </q-td
      ></template>
      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="props.row.status != 0"
            flat
            dense
            color="black"
            icon="edit"
            @click="confirmAction(props.row.uid, 'edit')"
          />
          <q-btn
            :disable="props.row.status != 1"
            flat
            dense
            color="primary"
            icon="print"
            @click="confirmAction(props.row.uid, 'print')"
          />
          <q-btn
            :disable="props.row.status != 0"
            flat
            dense
            color="red"
            icon="cancel"
            @click="confirmAction(props.row.uid, 'cancel')"
          />
        </q-td>
      </template>
    </q-table>
    <LoadingComponent :isSubmitting="params.loading" />
  </PageWrapper>
</template>
