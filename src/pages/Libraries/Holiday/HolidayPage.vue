<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useHolidayProfilingStore } from "../../../stores/Libraries/Holiday/holiday-store";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const holidayStore = useHolidayProfilingStore();
const link = redirect();
const tab = ref("");
const dump_val = ref([]);
const row_id = ref("");
const UserID = SessionStorage.getItem("auth-store");
const isLoading = ref(false);
const year = ref(new Date().getFullYear());

const getDetails = async (year) => {
  const response = await holidayStore.getAllHolidays(year);
  return response;
};

const loadHolidays = async () => {
  try {
    const response = await holidayStore.loadLegalHolidays();
    $q.notify({
      type: "positive",
      message: "Legal Holidays has been added.",
    });
    loading.value = true;
    rows.value = await getDetails(year.value);
    dump_val.value = await rows.value;
    loading.value = false;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Something went wrong.`,
    });
  }
};

const deleteHoliday = async () => {
  isLoading.value = true;
  try {
    const response = await holidayStore.deleteHoliday(UserID, row_id.value);
    $q.notify({
      type: "positive",
      message: response.data.message,
    });
    loading.value = true;
    rows.value = await getDetails(year.value);
    dump_val.value = await rows.value;
    loading.value = false;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: deleteHoliday,
  icon: "delete",
  title: "Delete this holiday?",
  label: "Confirm",
});

const confirmDelete = (id) => {
  dialog.show = true;
  row_id.value = id;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.HolType == newVal);
    }
  }
);

// for year filter
watch(
  () => year.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      tab.value = "";
      rows.value = await getDetails(year.value);
      dump_val.value = await rows.value;
      loading.value = false;
    }
  }
);

onMounted(async () => {
  rows.value = await getDetails(year.value);
  dump_val.value = await rows.value;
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
          color="indigo-14"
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
          <q-tab :ripple="{ color: 'indigo-14' }" name="" label="All" />
          <q-tab :ripple="{ color: 'indigo-14' }" name="Legal" label="Legal" />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Special"
            label="Special"
          />
        </q-tabs>
        <q-space />
        <q-btn
          dense
          round
          flat
          icon="autorenew"
          align="center"
          @click="loadHolidays()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Load Legal Holidays
          </q-tooltip>
        </q-btn>
        <q-select
          borderless
          dense
          class="col-2 q-px-xl"
          :options="[
            { label: +year - 1, value: +year - 1 },
            { label: +year, value: +year },
            { label: +year + 1, value: +year + 1 },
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
            @click="link.edit_page(props.row.HCalID)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="props.row.holcode1 != 1"
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="confirmDelete(props.row.HCalID)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
