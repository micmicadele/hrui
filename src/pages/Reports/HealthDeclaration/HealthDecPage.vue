<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns } from "./constants/columns";
import { ref, reactive, watch } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import { useQuasar } from "quasar";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useHealthDecStore } from "src/stores/Reports/HealthDec/healthdec-store";
import moment from "moment";

const now = moment();
const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const healthDeclarationStore = useHealthDecStore();
const rows = ref([]);
const row_val = ref(null);

const InitialValues = {
  dateFrom: now.clone().startOf("month").format("YYYY-MM-DD"),
  Branches: "",
  type: "all",
};

const formData = reactive(InitialValues);

const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const extract = async () => {
  fetching.value = true;

  try {
    const response = await healthDeclarationStore.extractDetails(formData);
    const { data } = response;

    rows.value = data;

    if (rows.value?.length == 0) {
      $q.notify({
        type: "negative",
        message: `No Data Found.`,
      });
    }
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  fetching.value = false;
  return;
};

const printDetails = async () => {
  fetching.value = true;

  const formData = { uid: row_val.value };

  try {
    const response = await healthDeclarationStore.printHealthDec(formData);

    // forms
    if (response) {
      window.open(
        response,
        `health_declaration_form_${formData.uid}`,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}.`,
    });
  }
  fetching.value = false;
};

const showDialog = (row_data, act_type = "extract") => {
  show.show = true;
  row_val.value = row_data;

  if (act_type == "extract") {
    show.action = extract;

    show.title = "Extract data?";
  } else if (act_type == "print") {
    show.action = printDetails;

    show.title = "Print health declaration form?";
  }
};

watch(
  () => formData.type,
  (newVal, oldVal) => {
    if (newVal != oldVal) {
      rows.value = [];
    }
  }
);
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row q-col-gutter-md">
        <!-- Date Range -->
        <div class="col-xs-12 col-md-4">
          <q-input
            class="q-pa-md"
            outlined
            v-model="formData.dateFrom"
            label="Date"
            readonly
          >
            <template v-slot:append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date v-model="formData.dateFrom" mask="YYYY-MM-DD">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>

        <!-- Company -->
        <div class="col-xs-12 col-md-4">
          <BranchSelector :data="formData" :css="'q-pa-md'" />
        </div>
        <div class="col-xs-12 col-md-4">
          <q-select
            outlined
            class="q-pa-md"
            :options="[
              {
                label: 'Extraction of All Applications',
                value: 'all',
              },
              {
                label: 'List of Alarming Scores',
                value: 'alarming',
              },
              { label: 'No Health Declarations', value: 'nodec' },
            ]"
            label="Type"
            v-model="formData.type"
            option-label="label"
            option-value="value"
            emit-value
            map-options
          />
        </div>
      </div>
      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn
          class="q-mr-sm"
          color="primary"
          icon="room_preferences"
          label="Extract"
          @click="
            () => {
              showDialog(null, 'extract');
            }
          "
        />
      </div>
    </CardContainer>

    <CardContainer v-if="rows.length > 0">
      <q-table
        flat
        bordered
        dense
        :rows="rows"
        :columns="columns"
        row-key="EmpID"
        :filter="filter"
        :loading="fetching"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records available."
      >
        <template v-slot:top>
          <q-space />
          <q-input
            borderless
            dense
            debounce="300"
            class="col-xs-12 col-md-2 q-mr-md"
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
              :disable="formData.type == 'nodec'"
              dense
              round
              flat
              icon="print"
              align="center"
              @click="
                () => {
                  showDialog(props.row.uid, 'print');
                }
              "
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "PRINT HEALTH DECLARATION FORM" }}
              </q-tooltip>
            </q-btn>
          </q-td>
        </template>
      </q-table>
    </CardContainer>
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
  <FormDialog :dialog="show" />
</template>
