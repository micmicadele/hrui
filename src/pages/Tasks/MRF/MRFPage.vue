<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/MRF/components/ChipStatus.vue";
import FormDialog from "src/components/FormDialog.vue";
import { useMRFStore } from "src/stores/Tasks/MRF/mrf-store";
import PrintForm from "src/components/PrintForm.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const mrfStore = useMRFStore();
const link = redirect();
const row_id = ref();
const emp_id = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const print_data = ref();
const isLoading = ref(false);

const tab = ref("");
const dump_val = ref([]);

const printData = reactive({
  reportType: "MRF",
  printing: false,
});

const getDetails = async () => {
  if (is_hr == 1) {
    return await mrfStore.getMRFByRequestor(emp_id);
  } else {
    return await mrfStore.getAllMRF();
  }
};

const printMRF = async () => {
  isLoading.value = true;
  try {
    const response = await mrfStore.printMRF(row_id.value);
    printData.printing = !printData.printModal;
    print_data.value = response.data.data;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: printMRF,
  icon: "print",
  title: "Print this MRF?",
  label: "Confirm",
});

const confirmPrinting = (id) => {
  dialog.show = true;
  row_id.value = id;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.status == newVal);
    }
  }
);

onMounted(async () => {
  rows.value = await getDetails();
  dump_val.value = await getDetails();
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
        />
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'indigo-14' }" name="" label="All" />
          <q-tab :ripple="{ color: 'indigo-14' }" name="0" label="Sourcing" />
          <q-tab :ripple="{ color: 'indigo-14' }" name="1" label="Interview" />
          <q-tab :ripple="{ color: 'indigo-14' }" name="2" label="Pool" />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="3"
            label="Pre-Employment"
          />
          <q-tab :ripple="{ color: 'indigo-14' }" name="4" label="Hired" />
        </q-tabs>
        <q-space />
        <q-btn
          class="bg-indigo-14 text-white"
          flat
          align="center"
          @click="link.see_applicants(props.row.rsno)"
          >Generate Excel
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Generate Excel
          </q-tooltip>
        </q-btn>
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
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.rsno)"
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
            @click="confirmPrinting(props.row.rsno)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print MRF
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="group"
            align="center"
            @click="link.see_applicants(props.row.rsno)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Applicant Monitoring
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <PrintForm :data="print_data" :printData="printData" />
    <q-inner-loading :showing="isLoading">
      <q-spinner-cube size="150px" color="indigo-14" />
    </q-inner-loading>
  </PageWrapper>
</template>
