<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useTrainingBondStore } from "src/stores/Employee/TrainingBond/bond-store";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import TrainingBondActionCell from "./components/TrainingBondActionCell.vue";
import TrainingBondTableToolbar from "./components/TrainingBondTableToolbar.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const trainingBondStore = useTrainingBondStore();
const link = redirect();
const year = ref(new Date().getFullYear());
const EmpID = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const row_id = ref(null);
const print_form = ref("");
const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

const getDetails = async () => {
  const response = await trainingBondStore.getAllBonds(
    EmpID,
    is_hr,
    year.value
  );
  return response;
};

const deleteBond = async () => {
  loading.value = true;
  try {
    const response = await trainingBondStore.removeBond(row_id.value, EmpID);
    notifySuccess(response.data.message);

    rows.value = await getDetails();
  } catch (error) {
    notifyError(error);
  }
  loading.value = false;
};

const printBond = async () => {
  loading.value = true;
  try {
    const response = await trainingBondStore.printBond(
      row_id.value,
      print_form.value
    );
    openBlobUrl(
      response,
      "training-" + print_form.value + "-id" + row_id.value
    );
  } catch (error) {
    notifyError(error);
  }
  loading.value = false;
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "",
  title: "",
  label: "",
});

const confirmAction = (id, type) => {
  dialog.title = "Are you sure you want to " + type + " this bond?";
  dialog.show = true;
  row_id.value = id;

  switch (type) {
    case "print contract to":
      dialog.action = printBond;
      dialog.icon = "print";
      print_form.value = "contract";
      break;
    case "print notice to":
      dialog.action = printBond;
      dialog.icon = "print";
      print_form.value = "notice";
      break;
    case "remove":
      dialog.icon = "delete";
      dialog.action = deleteBond;
      break;
    case "edit":
      dialog.icon = "edit";
      dialog.action = () => {
        link.edit_page(id);
      };
      break;
  }
};

// for year filter
watch(
  () => year.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      rows.value = await getDetails();
    }
  }
);

onMounted(async () => {
  rows.value = await getDetails();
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
        <TrainingBondTableToolbar
          :filter="filter"
          :year="year"
          :is-hr="is_hr"
          @add="link.add_page()"
          @update:filter="filter = $event"
          @update:year="year = $event"
        />
      </template>

      <template v-slot:body-cell-action="props">
        <TrainingBondActionCell
          :row="props.row"
          :is-hr="is_hr"
          @edit="confirmAction($event, 'edit')"
          @print-contract="confirmAction($event, 'print contract to')"
          @print-notice="confirmAction($event, 'print notice to')"
          @remove="confirmAction($event, 'remove')"
        />
      </template>
    </q-table>
  </PageWrapper>

  <FormDialog :dialog="dialog" />
  <LoadingComponent :isSubmitting="loading" />
</template>
