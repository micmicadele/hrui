<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/FormDialog.vue";
import { useSkipLevelStore } from "src/stores/Tasks/SkipLevel/skip-level-store";
import { useRouter } from "vue-router";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const skipLevelStore = useSkipLevelStore();
const link = redirect();
const router = useRouter();

const headid = router.currentRoute.value.params.headid;

const tab = ref("");
const dump_val = ref([]);

const getDetails = async () => {
  return await skipLevelStore.getEvaluators(headid);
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
    <q-btn
      dense
      flat
      round
      color="primary"
      icon="arrow_back"
      class="q-pa-sm q-mr-sm self-center"
      @click="link.dashboard_page"
    />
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

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="props.row.posted == 0 ? true : false"
            dense
            round
            flat
            icon="print"
            align="center"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.posted == 0
                  ? "Assessment not yet posted"
                  : "Print Assessment"
              }}
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
