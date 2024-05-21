<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";
import BadgePercent from "./components/BadgePercent.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useSkeletalScheduleStore } from "src/stores/Tasks/SkeletalSchedule/skeletal-schedule-store";

const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const skeletalStore = useSkeletalScheduleStore();
const link = redirect();
const emp_id = SessionStorage.getItem("auth-store");

const details = reactive({
  year: new Date().getFullYear(),
  tab: "",
});
const rows = ref([]);
const dump_val = ref([]);
const row_val = ref();

const getDetails = async () => {
  const response = await skeletalStore.getSkeletalSched(details.year, emp_id);
  rows.value = response;
  dump_val.value = response;

  loading.value = false;
};

const action = async () => {
  loading.value = true;

  try {
    const response = await skeletalStore.printSchedule(row_val.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        "print-skeletal-schedule",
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
  action: action,
  icon: "help",
  title: "Are you sure you want to print this schedule?.",
  label: "Confirm",
});

const confirmAction = (row) => {
  row_val.value = row;
  dialog.show = true;
};

watch(
  () => details.tab,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.Posted == newVal);
    }
  }
);

onMounted(async () => {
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
      row-key="headuid"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        />
        <q-space />
        <q-tabs
          v-model="details.tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Approved" />
          <q-tab :ripple="{ color: 'primary' }" name="2" label="Disapproved" />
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

      <template v-slot:body-cell-Percentduty="props">
        <q-td :props="props">
          <BadgePercent :percent="props.row.Percentduty" />
        </q-td>
      </template>
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.Posted" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmAction(props.row.headuid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!-- dialog -->
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
