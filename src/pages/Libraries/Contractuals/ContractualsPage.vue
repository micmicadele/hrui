<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useContractualsStore } from "src/stores/Libraries/Contractuals/contractuals-store.js";
import { ref, onMounted, watch, reactive } from "vue";
import { columns } from "./constants/column";
import { redirect } from "./constants/route-names";
import ChipStatus from "./components/ChipStatus.vue";
import { useQuasar } from "quasar";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";

const link = redirect();
const rows = ref([]);
const dump_val = ref([]);
const tab = ref("");
const filter = ref("");
const loading = ref(true);
const contractualsStore = useContractualsStore();
const $q = useQuasar();
const row_id = ref(null);

const getDetails = async () => {
  const response = await contractualsStore.getAllContractuals();

  rows.value = response;
  dump_val.value = rows.value;

  loading.value = false;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.type == newVal);
    }
  }
);

const tagAsInactive = async () => {
  loading.value = true;

  if (row_id.value == null) {
    $q.notify({
      type: "negative",
      message: "Please select a contractual to tag as inactive.",
    });
    loading.value = false;
    return;
  }
  try {
    const response = await contractualsStore.tagAsInactive(row_id.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    await getDetails();
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "An error occurred."}`,
    });
  }

  loading.value = false;
};

const dialog = reactive({
  show: false,
  action: tagAsInactive,
  title: "Tag this Contractual as Inactive?",
  label: "Save",
  icon: "info",
});

const confirmAction = (id) => {
  row_id.value = id;
  dialog.show = true;
};

onMounted(async () => {
  await getDetails();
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
          class="q-pr-md"
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Contractual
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
          <q-tab :ripple="{ color: 'primary' }" name="sec" label="SEC" />
          <q-tab :ripple="{ color: 'primary' }" name="fav" label="FAV" />
        </q-tabs>

        <q-space />

        <q-input
          class="q-pl-md"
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

      <template v-slot:body-cell-type="props">
        <q-td :props="props">
          <ChipStatus :status="props.row.type" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td :props="props">
          <q-btn
            dense
            flat
            round
            color="black"
            icon="change_circle"
            @click="confirmAction(props.row.empid, 'tagging')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Tag as Inactive
            </q-tooltip>
          </q-btn>

          <q-btn
            dense
            flat
            round
            color="black"
            icon="print"
            @click="confirmAction(props.row.empid, 'printing')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Extract Logs
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <FormDialog :dialog="dialog" />
  </PageWrapper>
</template>
