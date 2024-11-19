<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns } from "./constants/columns";
import { ref, reactive } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { SessionStorage, useQuasar } from "quasar";
import { useLoanLedgerStore } from "src/stores/Reports/LoanLedger/loan-ledger-store";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { redirect } from "src/pages/Reports/LoanLedger/constants/route-names";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";

const InitialValues = {
  Employee: "",
};

const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const link = redirect();
const loanStore = useLoanLedgerStore();
const rows = ref([]);
const EmpID = SessionStorage.getItem("auth-store");
const row_id = ref(null);

const ledger = reactive(InitialValues);
const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const extract = async () => {
  fetching.value = true;
  rows.value = await loanStore.getLoans(ledger.Employee);
  if (rows.value.length == 0) {
    $q.notify({
      type: "negative",
      message: `No Records Found!`,
    });
  }
  fetching.value = false;
};

const deleteLoan = async () => {
  fetching.value = true;

  try {
    const response = await loanStore.deleteLoan(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    //
    rows.value = await loanStore.getLoans(ledger.Employee);
    if (rows.value.length == 0) {
      $q.notify({
        type: "negative",
        message: `No Records Found!`,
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
};

const showDialog = (action, type, LoanID = null) => {
  const valid = validator();
  if (valid) {
    show.show = true;
    show.action = action;
    switch (type) {
      case "extract":
        show.title = "Extract Loans for this Employee?";
        break;
      case "new":
        show.title = "Create new loan entry for this Employee?";
        break;
      case "delete":
        row_id.value = LoanID;
        show.title = "Delete Loan with ID# " + LoanID + "?";
    }
  }
};

const validator = () => {
  if (ledger.Employee == "") {
    $q.notify({
      type: "negative",
      message: `Employee is required!`,
    });
    return false;
  }
  return true;
};

const printDetails = async (row) => {
  fetching.value = true;

  const formData = {
    UserID: EmpID,
    empid: row.EmpID,
    id: row.LoanID,
  };

  try {
    const response = await loanStore.print(formData);

    const { responseURL } = response?.request;

    // forms
    window.open(
      responseURL,
      "loan-ledger" + formData.empid + "-" + formData.id,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Failed to print, please try again.`,
    });
  }

  fetching.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <EmployeeSelectorAll
        :data="ledger"
        :css="'col-12'"
        :customLabel="'Employee'"
      />
      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn-group outline>
          <q-btn
            class="q-mr-sm"
            color="primary"
            icon="add"
            label="New Loan"
            @click="
              showDialog(() => {
                link.new_loan_page(ledger.Employee);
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
        row-key="LoanID"
        :filter="filter"
        :loading="fetching"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records available."
      >
        <template v-slot:top>
          <h5>Loans</h5>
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
        <template v-slot:body-cell-Done="props">
          <q-td :props="props">
            <ChipStatus :status="+props.row.Done" />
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
              @click="printDetails(props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "PRINT" }}
              </q-tooltip>
            </q-btn>

            <q-btn
              dense
              v-if="props.row.no_of_times_deducted == 0"
              round
              flat
              icon="edit"
              align="center"
              @click="link.edit_loan_page(props.row.LoanID, props.row.EmpID)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "EDIT" }}
              </q-tooltip>
            </q-btn>

            <q-btn
              dense
              v-if="props.row.no_of_times_deducted == 0"
              round
              flat
              icon="delete"
              align="center"
              @click="showDialog(deleteLoan, 'delete', props.row.LoanID)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "DELETE" }}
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
