<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, reactive, ref, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useStaffToSupStore } from "src/stores/Tasks/StaffToSup/staff-to-sup-store";
import { useRouter } from "vue-router";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const staffToSupStore = useStaffToSupStore();
const link = redirect();
const router = useRouter();
const row_id = ref("");
const isLoading = ref(false);
const headid = router.currentRoute.value.params.headid;

const tab = ref("");
const dump_val = ref([]);

const getDetails = async () => {
  return await staffToSupStore.getEvaluators(headid);
};

const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await staffToSupStore.printAssessment(row_id.value);
    const { responseURL } = response?.request;

    // forms
    window.open(responseURL, "w2", "status=1,toolbar=1,menubar=1");
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Failed to print, please try again.`,
    });
  }
  isLoading.value = false;
};

const postAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await staffToSupStore.postSingleAssessment(row_id.value);

    // forms
    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails();
    dump_val.value = await rows.value;
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `Failed to post, please try again.`,
    });
  }
  isLoading.value = false;
};
//Bad
const dialog = reactive({
  show: false,
  action: printAssessment,
  icon: "print",
  title: "",
  label: "Confirm",
});

const confirmAction = (id, type) => {
  dialog.show = true;
  row_id.value = id;

  switch (type) {
    case "print":
      dialog.title = "Print Assessment Result?";
      dialog.icon = "print";
      dialog.action = printAssessment;
      break;

    case "post":
      dialog.title = "Post this Assessment?";
      dialog.icon = "save";
      dialog.action = postAssessment;
      break;
  }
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
  rows.value = await getDetails();
  dump_val.value = await rows.value;
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>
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
            @click="confirmAction(props.row.id, 'print')"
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
            v-if="props.row.posted == 0"
            dense
            round
            flat
            icon="publish"
            align="center"
            @click="confirmAction(props.row.id, 'post')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Post Assessment
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
