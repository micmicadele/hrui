<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns } from "./constants/columns";
import { ref, reactive } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { SessionStorage, useQuasar } from "quasar";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { redirect } from "src/pages/Tasks/PayrollAdjustment/constants/route-names";
import { usePayrollAdjustmentStore } from "src/stores/Tasks/PayrollAdjustment/payroll-adj-store";
import { truncateData } from "src/hooks/dataManipulation";

const InitialValues = {
  Employee: "",
};

const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const link = redirect();
const adjStore = usePayrollAdjustmentStore();
const rows = ref([]);
const EmpID = SessionStorage.getItem("auth-store");
const row_id = ref(null);

const adjustments = reactive(InitialValues);

const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const extract = async () => {
  fetching.value = true;
  rows.value = await adjStore.getAdjustments(adjustments.Employee);
  if (rows.value.length == 0) {
    $q.notify({
      type: "negative",
      message: `No Records Found!`,
    });
  }
  fetching.value = false;
};

const deleteAdjustment = async () => {
  fetching.value = true;

  try {
    const response = await adjStore.deleteAdjustment(row_id.value, EmpID);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    //
    rows.value = await adjStore.getAdjustments(adjustments.Employee);
    if (rows.value.length == 0) {
      $q.notify({
        type: "negative",
        message: `No Records Found!`,
      });
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  fetching.value = false;
};

const showDialog = (action, type, AdjID = null) => {
  const valid = validator();
  if (valid) {
    show.show = true;
    show.action = action;
    switch (type) {
      case "extract":
        show.title = "Extract Adjustments for this Employee?";
        break;
      case "new":
        show.title = "Create new adjustment request for this Employee?";
        break;
      case "cancel":
        row_id.value = AdjID;
        show.title = "Cancel Adjustment with ID# " + AdjID + "?";
    }
  }
};

const validator = () => {
  if (adjustments.Employee == "") {
    $q.notify({
      type: "negative",
      message: `Employee is required!`,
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
      <EmployeeSelector
        :data="adjustments"
        :css="'col-12'"
        :customLabel="'Employee'"
      />
      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn-group outline>
          <q-btn
            class="q-mr-sm"
            color="primary"
            icon="add"
            label="New Adjustment"
            @click="
              showDialog(() => {
                link.new_adjustment_page(adjustments.Employee);
              }, 'new')
            "
          />
          <q-btn
            class="q-mr-sm"
            color="primary"
            icon="room_preferences"
            label="Extract"
            @click="showDialog(extract, 'extract')"
          />
        </q-btn-group>
      </div>
    </CardContainer>

    <CardContainer v-if="rows.length > 0">
      <q-table
        flat
        bordered
        dense
        :rows="rows"
        :columns="columns"
        row-key="adjid"
        :filter="filter"
        :loading="fetching"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records available."
      >
        <template v-slot:top>
          <h5>Adjustments</h5>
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

        <template v-slot:body-cell-remarks="props">
          <q-td :props="props">
            {{
              props.row.remarks
                ? truncateData(props.row.remarks, 30)
                : "No Remarks"
            }}
            <q-tooltip
              v-if="props.row.remarks"
              content-class="bg-grey-9 text-white"
              :offset="[5, 5]"
            >
              {{ props.row.remarks }}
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
            <!-- <q-btn
            :disable=""
              dense
              round
              flat
              icon="print"
              align="center"
              @click="printDetails(props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "PRINT" }}
              </q-tooltip>
            </q-btn> -->

            <q-btn
              dense
              :disable="props.row.status != 0"
              round
              flat
              icon="edit"
              align="center"
              @click="
                link.edit_adjustment_page(props.row.adjid, props.row.empid)
              "
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{
                  props.row.status != 0
                    ? "Already approved, editing is disabled"
                    : "Edit"
                }}
              </q-tooltip>
            </q-btn>

            <q-btn
              dense
              :disable="
                +props.row.status == 6 ||
                +props.row.status == 5 ||
                +props.row.status == 9 ||
                +props.row.status == 7
              "
              round
              flat
              icon="cancel"
              align="center"
              @click="showDialog(deleteAdjustment, 'cancel', props.row.adjid)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{
                  +props.row.status == 6 ||
                  +props.row.status == 5 ||
                  +props.row.status == 9 ||
                  +props.row.status == 7
                    ? "Already approved, cancellation of filed adjustment is disabled"
                    : "Cancel"
                }}
              </q-tooltip>
            </q-btn>
          </q-td>
        </template></q-table
      ></CardContainer
    >
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
  <FormDialog :dialog="show" />
</template>
