<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { ref, reactive, watch } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { SessionStorage, useQuasar } from "quasar";
import { useOvertimeAuthorizationStore } from "src/stores/Reports/OTAuth/ot-authorization-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { columns } from "./constants/columns";

const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const otAuthStore = useOvertimeAuthorizationStore();
const rows = ref([]);
const row_val = ref(null);
const emp_id = SessionStorage.getItem("auth-store");

const details = reactive({
  start: "",
  end: "",
  prepared: emp_id,
  approved: 350,
  Employee: "",
});

const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const printOt = async () => {
  fetching.value = true;

  const formData = {
    ...details,
    approved: details.Employee,
  };

  try {
    const response = await otAuthStore.printOvertime(JSON.stringify(formData));

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        "OVERTIME_AUTHORIZATION",
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  fetching.value = false;
};

const extractOt = async () => {
  fetching.value = true;

  const formData = {
    ...details,
    approved: details.Employee,
  };

  try {
    const response = await otAuthStore.extractOvertime(
      JSON.stringify(formData)
    );

    const { data } = response;

    rows.value = data;
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  fetching.value = false;
};

const showDialog = (act_type = "print") => {
  const valid = validator();
  if (valid) {
    show.show = true;
    if (act_type == "print") {
      show.action = printOt;
      show.title = "Print overtime authorization?";
    } else if (act_type == "extract") {
      show.action = extractOt;
      show.title = "Extract filed overtime for the selected dates?";
    }
  }
};

const validator = () => {
  if (details.start == "" || details.end == "") {
    $q.notify({
      type: "negative",
      message: `Please complete date range!`,
    });
    return false;
  }

  return true;
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <div class="row">
        <q-input
          class="col-xs-12 col-md-6 q-pa-md"
          label="Overtime From"
          outlined
          v-model="details.start"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="details.start" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-input
          class="col-xs-12 col-md-6 q-pa-md"
          label="Overtime From"
          outlined
          v-model="details.end"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="details.end" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <!-- signatory -->
        <EmployeeSelector
          :data="details"
          :css="'col-xs-12 q-pa-md'"
          :customLabel="'Approved By'"
        />
      </div>
      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn
          class="q-mr-sm"
          color="primary"
          icon="room_preferences"
          label="Extract"
          @click="
            () => {
              showDialog('extract');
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
        row-key="id"
        :loading="fetching"
        :rows-per-page-options="[10, 20, 30, 40, 50]"
        no-data-label="No Records available."
      >
        <template v-slot:top>
          <q-space />
          <q-btn
            class="q-mr-sm"
            color="primary"
            icon="print"
            label="Print"
            @click="
              () => {
                showDialog('print');
              }
            "
          />
        </template>

        <template v-slot:body-cell-status="props">
          <q-td :props="props">
            <ChipStatus :status="+props.row.FinalStatus" />
          </q-td> </template
      ></q-table>
    </CardContainer>
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
  <FormDialog :dialog="show" />
</template>
