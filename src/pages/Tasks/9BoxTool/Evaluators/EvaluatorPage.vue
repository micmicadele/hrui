<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, reactive, ref, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useRouter } from "vue-router";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { use9BoxToolstore } from "src/stores/Tasks/9BoxTool/9-box-tool-store";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const boxToolStore = use9BoxToolstore();
const link = redirect();
const router = useRouter();
const row_id = ref("");
const isLoading = ref(false);
const is_hr = SessionStorage.getItem("is_hr");
const headid = router.currentRoute.value.params.headid;
const evaluator = router.currentRoute.value.params.evaluator;

const tab = ref("");
const dump_val = ref([]);
const { openBlobUrl } = usePrintBlob();
const { notifyError } = useAsyncAction();

const getDetails = async () => {
  return await boxToolStore.getEvaluators(headid);
};

const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await boxToolStore.printAssessment(row_id.value);
    openBlobUrl(response, "assessment_no_" + row_id.value);
  } catch (error) {
    notifyError(error, "Failed to print, please try again.");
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

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.status == newVal);
    }
  }
);

onMounted(async () => {
  const currLogged = await sessionStorage.getItem("hr_emp_id");

  if (currLogged == null) {
    console.log("hit");
    await sessionStorage.setItem("hr_emp_id", evaluator);
  }

  rows.value = await getDetails();
  dump_val.value = await rows.value;
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <q-btn
      v-if="is_hr == 1"
      dense
      flat
      round
      color="primary"
      icon="arrow_back"
      class="q-pa-sm q-mr-sm self-center"
      @click="link.evaluators_page(headid, evaluator)"
    />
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
          <ChipStatus :status="+props.row.posted" />
        </q-td>
      </template>
      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="props.row.posted == 0 ? true : false"
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmPrinting(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.posted == 0
                  ? "Assessment not yet posted"
                  : "Print Assessment"
              }}
            </q-tooltip>
          </q-btn>

          <q-btn
            :disable="props.row.posted == 0 ? false : true"
            dense
            round
            flat
            icon="description"
            align="center"
            @click="
              link.assessment_page(props.row.box_tool_head_id, props.row.empid)
            "
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.posted == 1
                  ? "Assessment already posted"
                  : "Answer Assessment"
              }}
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
