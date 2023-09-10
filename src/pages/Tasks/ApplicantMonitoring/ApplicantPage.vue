<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { useRouter } from "vue-router";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/MRF/components/ChipStatus.vue";
import FormDialog from "src/components/FormDialog.vue";
import { useApplicantStore } from "src/stores/Tasks/ApplicantMonitoring/applicant-store";

const router = useRouter();
const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const applicantStore = useApplicantStore();
const link = redirect();
const row_id = ref();
const mrfID = router.currentRoute.value.params.mrfid;

const tab = ref("");
const dump_val = ref([]);

const getDetails = async () => {
  return await applicantStore.getAllApplicants(mrfID);
};

const printApplicant = async () => {
  try {
    const response = await applicantStore.printApplicant(row_id.value);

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
};

const dialog = reactive({
  show: false,
  action: printApplicant,
  icon: "print",
  title: "Print Applicant Info?",
  label: "Confirm",
});

const confirmPrinting = (id) => {
  dialog.show = true;
  row_id.value = id;
};

// watch(
//   () => tab.value,
//   (newVal, oldVal) => {
//     rows.value = dump_val.value;
//     if (newVal != "") {
//       rows.value = rows.value.filter((row) => row.status == newVal);
//     }
//   }
// );

onMounted(async () => {
  rows.value = await getDetails();
  dump_val.value = await getDetails();
  loading.value = false;
  console.log(rows.value);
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
        />
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name=""
            label="All Applicants"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="0"
            label="Interview Status"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="1"
            label="Hired Applicants"
          />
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
          <ChipStatus :status="props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(mrfID, props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmPrinting(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Applicant Information
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
  </PageWrapper>
</template>
