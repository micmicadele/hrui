<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/SkipLevel/components/ChipStatus.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { truncateData } from "src/hooks/dataManipulation";
import { use9BoxToolstore } from "src/stores/Tasks/9BoxTool/9-box-tool-store";

const rows = ref([]);
const continueAction = ref("no");
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const boxToolStore = use9BoxToolstore();
const link = redirect();
const row_id = ref("");
const isLoading = ref(false);
const tab = ref("");
const dump_val = ref([]);
const year = ref(new Date().getFullYear());
const userLoggedIn = SessionStorage.getItem("auth-store");

const getDetails = async (year) => {
  return await boxToolStore.getAll9BoxTool(year);
};

const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await boxToolStore.printOverallAssessment(row_id.value);
    const { responseURL } = response?.request;

    // forms
    window.open(
      responseURL,
      "overall_9_box_assessment_" + row_id.value,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Failed to print, please try again.`,
    });
  }
  isLoading.value = false;
};

const printBlankForm = async () => {
  isLoading.value = true;

  try {
    const response = await boxToolStore.printBlankForm(userLoggedIn);
    const { responseURL } = response?.request;

    // forms
    window.open(
      responseURL,
      "blank_form_9_box_assessment",
      "status=1,toolbar=1,menubar=1"
    );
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
    const response = await boxToolStore.postAssessment(
      row_id.value,
      continueAction.value
    );

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails(year.value);
    dump_val.value = await rows.value;
    tab.value = "";
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });

    if (error?.response?.data?.status == 1) {
      continueAction.value = "yes";

      $q.dialog({
        title: "Continue Posting?",
        message:
          "Some evaluators have not submitted their assessments. Do you want to continue posting the assessment?",
        cancel: true,
        persistent: true,
      }).onOk(async () => {
        await postAssessment();
      });
    }
  }
  isLoading.value = false;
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
    case "print":
      dialog.action = printAssessment;
      dialog.icon = "print";
      dialog.title = "Print Assessment Results?";
      break;
    case "post":
      dialog.action = postAssessment;
      dialog.icon = "publish";
      dialog.title = "Post Assessment Results?";
      break;
  }
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.status == newVal);
    } else {
      rows.value = dump_val.value;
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
          dense
          class="q-pa-md"
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Entry
          </q-tooltip>
        </q-btn>
        <q-btn
          dense
          class="q-pa-md"
          flat
          icon="print"
          label="Print Blank Form"
          color="primary"
          @click="printBlankForm"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Print Blank Assessment Form
          </q-tooltip>
        </q-btn>
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Posted" />
        </q-tabs>
        <q-space />
        <q-select
          borderless
          dense
          class="col-2 q-pr-xl"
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
        <!-- Search -->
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
      <template v-slot:body-cell-not_posted="props">
        <q-td :props="props">
          {{
            props.row.not_posted
              ? truncateData(props.row.not_posted, 24)
              : "COMPLETED"
          }}
          <q-tooltip
            v-if="props.row.not_posted"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.not_posted }}
          </q-tooltip>
        </q-td>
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
            @click="confirmAction(props.row.id, 'post')"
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
            @click="confirmAction(props.row.id, 'print')"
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
            @click="link.evaluators_page(props.row.id, props.row.evaluee)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Staff to be Evaluated
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />

    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
