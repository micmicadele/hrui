<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import PrintForm from "src/components/PrintForm.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { useEntryInterviewStore } from "src/stores/Employee/EntryInterview/entry-interview-store";
import InterviewDialog from "src/components/CustomDialogs/InterviewDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const entryInterviewStore = useEntryInterviewStore();
const link = redirect();
const row_id = ref("");
const print_data = ref();
const isLoading = ref(false);
const tab = ref("");
const dump_val = ref([]);
const row_emp_id = ref("");

const getDetails = async () => {
  return await entryInterviewStore.getAllEntryInterview();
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
          color="indigo-14"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Request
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
          <q-tab :ripple="{ color: 'indigo-14' }" name="" label="Active" />
          <q-tab :ripple="{ color: 'indigo-14' }" name="0" label="Inactive" />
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
            v-if="props.row.status == 0"
            dense
            round
            flat
            icon="edit_note"
            align="center"
            @click="link.set_manual_interview(props.row.id, props.row.empId)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Manual Entry Interview
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
