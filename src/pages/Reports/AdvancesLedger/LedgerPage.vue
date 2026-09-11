<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns } from "./constants/columns";
import { ref, reactive } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";
import { SessionStorage, useQuasar } from "quasar";
import { redirect } from "./constants/route-name";
import ChipStatus from "./components/ChipStatus.vue";
import { useAdvancesLedgerStore } from "src/stores/Reports/AdvancesLedger/advances-ledger-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import TableSearchToolbar from "src/components/tables/TableSearchToolbar.vue";

const InitialValues = {
  Employee: "",
};

const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const advancesStore = useAdvancesLedgerStore();
const rows = ref([]);
const EmpID = SessionStorage.getItem("auth-store");
const { openBlobUrl } = usePrintBlob();
const { new_advances_page } = redirect();

const ledger = reactive(InitialValues);
const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const extract = async () => {
  fetching.value = true;
  rows.value = await advancesStore.getAdvances(ledger.Employee, EmpID);

  if (rows.value.length == 0) {
    $q.notify({
      type: "negative",
      message: `No Records Found!`,
    });
  }
  fetching.value = false;
};

const showDialog = (action, type) => {
  const valid = validator();
  if (valid) {
    show.show = true;
    show.action = action;
    switch (type) {
      case "extract":
        show.title = "Extract Advances for this Employee?";
        break;
      // UNCOMMENT FOR CPMC
      // case "new":
      //   show.title = "Create new advances entry for this Employee?";
      //   break;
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
    empid: row.empid,
    id: row.AdvNumber,
  };
  try {
    const response = await advancesStore.print(formData);

    openBlobUrl(
      response,
      "advances-ledger" + formData.empid + "-" + formData.id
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
          <!-- UNCOMMENT FOR CPMC -->
          <!-- <q-btn
            class="q-mr-sm"
            color="primary"
            icon="add"
            label="New Advances"
            @click="
              showDialog(() => {
                new_advances_page(ledger.Employee);
              }, 'new')
            "
          /> -->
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
        row-key="AdvNumber"
        :filter="filter"
        :loading="fetching"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records available."
      >
        <template v-slot:top>
          <TableSearchToolbar v-model="filter" title="Advances" />
        </template>
        <template v-slot:body-cell-done="props">
          <q-td :props="props">
            <ChipStatus :status="+props.row.done" />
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
          </q-td>
        </template></q-table
      ></CardContainer
    >
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
  <FormDialog :dialog="show" />
</template>
