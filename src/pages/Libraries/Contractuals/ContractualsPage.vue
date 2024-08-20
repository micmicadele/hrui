<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useContractualsStore } from "src/stores/Libraries/Contractuals/contractuals-store.js";
import { ref, onMounted, watch } from "vue";
import { columns } from "./constants/column";
import { redirect } from "./constants/route-names";
import ChipStatus from "./components/ChipStatus.vue";

const link = redirect();
const rows = ref([]);
const dump_val = ref([]);
const tab = ref("");
const filter = ref("");
const loading = ref(true);
const contractualsStore = useContractualsStore();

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
    </q-table>
  </PageWrapper>
</template>
