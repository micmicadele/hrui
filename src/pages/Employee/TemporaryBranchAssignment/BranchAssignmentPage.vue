<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { useBranchAssignmentStore } from "src/stores/Employee/BranchAssignment/branch-assignment-store";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const branchAssignment = useBranchAssignmentStore();
const link = redirect();
const row_id = ref("");
const isLoading = ref(false);
const tab = ref("");
const dump_val = ref([]);

const getDetails = async () => {
  return await branchAssignment.getAll();
};

const deleteDetails = async () => {
  isLoading.value = true;

  try {
    const response = await branchAssignment.deleteData(row_id.value);

    row_id.value = "";
    row_emp_id.value = "";

    rows.value = await getDetails();
    dump_val.value = await rows.value;

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isLoading.value = false;
};

const delete_dialog = reactive({
  show: false,
  action: deleteDetails,
  icon: "question_mark",
  title: "Are you sure you want to delete this?",
  label: "Confirm",
});

const confirm_delete = (id) => {
  delete_dialog.show = true;
  row_id.value = id;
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

onMounted(async () => {
  rows.value = await getDetails();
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
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New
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
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Ongoing" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Done" />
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
            :disable="props.row.status == 1 ? true : false"
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ "Edit Details" }}
            </q-tooltip>
          </q-btn>

          <q-btn
            v-if="props.row.status !== 1"
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="confirm_delete(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <!-- Printing -->
    <FormDialog :dialog="dialog" />
    <!-- Tagging -->
    <FormDialog :dialog="tagging_dialog" />
    <!-- Interview date Set -->
    <InterviewDialog :dialog="zoom_dialog" />
    <PrintForm :data="print_data" :printData="printData" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
