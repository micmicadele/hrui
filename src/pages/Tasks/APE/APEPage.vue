<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/FormDialog.vue";
import PrintForm from "src/components/PrintForm.vue";
import { useAPEStore } from "src/stores/Tasks/APE/ape-store";
import ChipStatus from "./components/ChipStatus.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const apeStore = useAPEStore();
const link = redirect();
const row_id = ref();
const print_data = ref();
const isLoading = ref(false);

const tab = ref("");
const dump_val = ref([]);

const printData = reactive({
  reportType: "APE",
  printing: false,
});

const getDetails = async () => {
  return await apeStore.getAllAPE();
};

const printAPE = async () => {
  isLoading.value = true;
  try {
    const response = await apeStore.getAPEDetails(row_id.value);
    console.log(response);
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
  action: printAPE,
  icon: "print",
  title: "Print this APE?",
  label: "Confirm",
});

const tagAPEasDone = async () => {
  isLoading.value = true;

  try {
    const response = await apeStore.tagAPEasDone(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails();
    dump_val.value = await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isLoading.value = false;
};

const ape_done_dialog = reactive({
  show: false,
  action: tagAPEasDone,
  icon: "publish",
  title: "Tag this APE as done?",
  label: "Confirm",
});

const confirmAPEDone = (id) => {
  ape_done_dialog.show = true;
  row_id.value = id;
};

const confirmPrinting = (id) => {
  dialog.show = true;
  row_id.value = id;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.medical == newVal);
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
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Pending"
            label="Pending"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Class A"
            label="Class A"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Class B"
            label="Class B"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Class C"
            label="Class C"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Class D"
            label="Class D"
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

      <template v-slot:body-cell-medical="props">
        <q-td
          :props="props"
          v-bind:class="
            props.row.medical == 'Pending' ? 'text-red' : 'text-black'
          "
        >
          {{ props.row.medical }}
        </q-td>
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
            @click="link.edit_page(props.row.id)"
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
              Print APE
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="props.row.status == 0"
            dense
            round
            flat
            icon="publish"
            align="center"
            @click="confirmAPEDone(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Tag APE as Done
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="ape_done_dialog" />
    <FormDialog :dialog="dialog" />
    <PrintForm :data="print_data" :printData="printData" />
    <q-inner-loading :showing="isLoading">
      <q-spinner-cube size="150px" color="indigo-14" />
    </q-inner-loading>
  </PageWrapper>
</template>
