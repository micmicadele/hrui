<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/SkipLevel/components/ChipStatus.vue";
import FormDialog from "src/components/FormDialog.vue";
import { useSkipLevelStore } from "src/stores/Tasks/SkipLevel/skip-level-store";
import PrintForm from "src/components/PrintForm.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const skipLevelStore = useSkipLevelStore();
const link = redirect();
const row_id = ref("");
const print_data = ref();
const isLoading = ref(false);
const tab = ref("");
const dump_val = ref([]);

const printData = reactive({
  reportType: "Overall-Skip-Level-Assessment",
  printing: false,
});

const getDetails = async () => {
  return await skipLevelStore.getAllSkipLevel();
};

const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await skipLevelStore.printOverallAssessment(row_id.value);

    printData.printing = !printData.printModal;
    print_data.value = response.data;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }
  isLoading.value = false;
};

const postAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await skipLevelStore.postAssessment(row_id.value);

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
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: printAssessment,
  icon: "print",
  title: "Print Assessment Result?",
  label: "Confirm",
});

const confirmPrinting = (id) => {
  dialog.show = true;
  row_id.value = id;
};

const postDialog = reactive({
  show: false,
  action: postAssessment,
  icon: "publish",
  title: "Post Assessment?",
  label: "Confirm",
});

const confirmPosting = (id) => {
  postDialog.show = true;
  row_id.value = id;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.status == newVal);
      console.log(newVal);
    } else {
      rows.value = dump_val.value;
    }
  }
);

onMounted(async () => {
  rows.value = await getDetails();
  dump_val.value = await getDetails();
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
          <q-tab :ripple="{ color: 'indigo-14' }" name="0" label="Pending" />
          <q-tab :ripple="{ color: 'indigo-14' }" name="1" label="Posted" />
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
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            v-if="props.row.status == 0"
            dense
            round
            flat
            icon="publish"
            align="center"
            @click="confirmPosting(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Post Assessment
            </q-tooltip>
          </q-btn>
          <q-btn
            :disable="props.row.status == 0 ? true : false"
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmPrinting(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.status == 0
                  ? "Assessment not yet posted"
                  : "Print Results"
              }}
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="group"
            align="center"
            @click="link.evaluators_page(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Evaluators
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <FormDialog :dialog="postDialog" />
    <PrintForm :data="print_data" :printData="printData" />
    <q-inner-loading
      :showing="isLoading"
      label="Please wait..."
      label-class="secondary"
      label-style="font-size: 1.1em"
    >
      <q-spinner-cube size="150px" color="indigo-14" />
    </q-inner-loading>
  </PageWrapper>
</template>
