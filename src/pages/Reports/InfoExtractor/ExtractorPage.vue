<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, watch } from "vue";
import { redirect } from "./constants/route-names";
import { useInfoExtractor } from "../../../stores/Reports/InfoExtractor/info-extractor-store";
import { columns } from "./constants/columns";

const $q = useQuasar();
const link = redirect();
const loading = ref(true);
const filter = ref("");
const rows = ref([]);
const tab = ref("");
const dump_val = ref([]);

const extractorStore = useInfoExtractor();

const getDetails = async () => {
  const response = await extractorStore.getDashboardInfo();
  return response;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal == "Active") {
      rows.value = rows.value.filter((row) => row.Separate_Date == newVal);
    } else if (newVal == "Inactive") {
      rows.value = rows.value.filter((row) => row.Separate_Date != "Active");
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
          class="q-pr-md"
          dense
          flat
          icon="running_with_errors"
          label="Extract"
          color="primary"
          @click="link.extract_page()"
        />
        <q-space />

        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="Active" label="Active" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Inactive"
            label="Inactive"
          />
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
    </q-table>
  </PageWrapper>
</template>
