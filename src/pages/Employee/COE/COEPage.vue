<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Employee/COE/components/ChipStatus.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useCOEStore } from "src/stores/Employee/COE/coe-store";
import PrintForm from "src/components/PrintForm.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const coeStore = useCOEStore();
const link = redirect();
const emp_id = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const print_data = ref();
const isLoading = ref(false);

const tab = ref("");
const dump_val = ref([]);

const printData = reactive({
  reportType: "COE",
  printing: false,
});

const getDetails = async () => {
  if (is_hr == 0) {
    return await coeStore.getCOEByRequestor(emp_id);
  } else if (is_hr == 1) {
    return await coeStore.getAllCOE();
  }
};

const printCOE = async (id) => {
  isLoading.value = true;
  try {
    const response = await coeStore.printCOE(id);

    const { responseURL } = response.request;

    window.open(responseURL, "COE Document", "width=800,height=600");
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "No Data"}`,
    });
  }
  isLoading.value = false;
  return;
};

const changeStatusOfCOE = async (id, type) => {
  isLoading.value = true;
  const formData = {
    status: type,
  };
  try {
    const response = await coeStore.updateCOE(formData, id);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails();
    dump_val.value = await rows.value;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isLoading.value = false;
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
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Cancelled" />
          <q-tab :ripple="{ color: 'primary' }" name="2" label="Disapproved" />
          <q-tab :ripple="{ color: 'primary' }" name="3" label="Approved" />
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
            v-if="is_hr == 1 && props.row.status == 0"
            dense
            round
            flat
            icon="recommend"
            align="center"
            @click="changeStatusOfCOE(props.row.id, 3)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Approve Request
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="props.row.status == 0"
            dense
            round
            flat
            icon="cancel"
            align="center"
            @click="changeStatusOfCOE(props.row.id, is_hr == 1 ? 2 : 1)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ is_hr == 1 ? "Deny Request" : "Cancel Request" }}
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="props.row.status == 3"
            :disable="is_hr == 1 ? false : true"
            dense
            round
            flat
            icon="print"
            align="center"
            @click="printCOE(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ is_hr == 1 ? "Print COE" : "NOT AUTHORIZED" }}
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <PrintForm :data="print_data" :printData="printData" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
