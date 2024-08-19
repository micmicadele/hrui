<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import DateDialog from "src/components/CustomDialogs/DateDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { useBranchAssignmentStore } from "src/stores/Employee/BranchAssignment/branch-assignment-store";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const branchAssignment = useBranchAssignmentStore();
const hr_emp_id = SessionStorage.getItem("hr_emp_id");
const is_hr = SessionStorage.getItem("is_hr");
const link = redirect();
const row_id = ref("");
const year = ref(new Date().getFullYear());
const isLoading = ref(false);
const tab = ref("");
const dump_val = ref([]);

const getDetails = async () => {
  return await branchAssignment.getAll(+is_hr, {
    year: year.value,
    UserID: hr_emp_id,
  });
};

const deleteDetails = async () => {
  isLoading.value = true;

  try {
    const response = await branchAssignment.deleteData(row_id.value);

    row_id.value = "";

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

const tagAsDone = async () => {
  isLoading.value = true;

  if (dialog.end_date == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate actual return date.`,
    });
    isLoading.value = false;
    return;
  }

  try {
    const response = await branchAssignment.tagData(
      row_id.value,
      dialog.end_date
    );

    row_id.value = "";

    rows.value = await getDetails();
    dump_val.value = await rows.value;
    dialog.end_date = "";
    dialog.show = false;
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

const dialog = reactive({
  show: false,
  action: deleteDetails,
  icon: "question_mark",
  title: "Are you sure you want to delete this?",
  label: "Confirm",
  type: "delete",
  end_date: "",
});

const confirm_action = (id, type) => {
  dialog.type = type;

  switch (type) {
    case "delete":
      dialog.title = "Are you sure you want to delete this data?";
      dialog.action = deleteDetails;
      break;
    case "tag":
      dialog.title = "Are you sure you want to tag this as done?";
      dialog.action = tagAsDone;
      break;
  }
  dialog.show = true;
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

// for year filter
watch(
  () => year.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      dump_val.value = await getDetails();
      rows.value = await dump_val.value;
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
          v-if="is_hr == 1"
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
          <q-badge v-if="is_hr == 0" rounded color="grey" label="No Actions" />

          <q-btn
            v-if="props.row.status == 0 && is_hr == 1"
            dense
            round
            flat
            icon="check"
            align="center"
            @click="confirm_action(props.row.id, 'tag')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Tag as Done
            </q-tooltip>
          </q-btn>
          <q-btn
            :disable="props.row.status == 1 ? true : false"
            v-if="is_hr == 1"
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.status == 1
                  ? "Unable to Edit, already tagged as done."
                  : "Edit Details"
              }}
            </q-tooltip>
          </q-btn>

          <q-btn
            v-if="props.row.status == 0 && is_hr == 1"
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="confirm_action(props.row.id, 'delete')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <!-- Printing -->
    <FormDialog v-if="dialog.type != 'tag'" :dialog="dialog" />
    <DateDialog v-if="dialog.type == 'tag'" :dialog="dialog" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
