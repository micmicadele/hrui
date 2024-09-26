<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, reactive, ref, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "./components/ChipStatus.vue";
import { useInfoSheetStore } from "src/stores/Employee/InfoSheet/infosheet-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const InfoSheetStore = useInfoSheetStore();
const link = redirect();
const isLoading = ref(false);
const tab = ref("Active");
const emp_id = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const row_val = ref(null);

const dump_val = ref([]);

const getDetails = async () => {
  return await InfoSheetStore.getAllEmployees(is_hr, emp_id);
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.status == newVal);
    }
  }
);

const printPR = async () => {
  loading.value = true;

  try {
    const response = await InfoSheetStore.printPersonnelRecord(row_val.value);

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        `Personnel_Record_${row_val.value}`,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const dialog = reactive({
  show: false,
  action: printPR,
  title: "",
  label: "",
  icon: "",
});

const confirmAction = (EmpID) => {
  row_val.value = EmpID;
  dialog.show = true;
  dialog.title = "Print this personnel`s record?";
  dialog.label = "Print";
  dialog.icon = "print";
};

onMounted(async () => {
  rows.value = await getDetails();
  dump_val.value = await rows.value;

  //default tab
  rows.value = rows.value.filter((row) => row.status == "Active");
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
          v-if="is_hr == 1"
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        />
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="Active" label="Active" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Inactive"
            label="Inactive"
          />
        </q-tabs>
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

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="props.row.status" />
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
            @click="link.edit_page(props.row.EmpID)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit Employee Details
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmAction(props.row.EmpID)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print personnel record
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="contact_page"
            align="center"
            @click="link.records_page(props.row.EmpID)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Add Records
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="emoji_events"
            align="center"
            @click="link.awards_page(props.row.EmpID)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Add Awards and Recognition
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <LoadingComponent :isSubmitting="isLoading" />
    <FormDialog :dialog="dialog" />
  </PageWrapper>
</template>
