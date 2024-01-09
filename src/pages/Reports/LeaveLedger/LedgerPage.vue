<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useLeaveLedgerStore } from "../../../stores/Reports/LeaveLedger/leave-ledger-store";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const link = redirect();
const is_hr = SessionStorage.getItem("is_hr");
const emp_id = SessionStorage.getItem("auth-store");
const useLedgerStore = useLeaveLedgerStore();
const tab = ref("");
const dump_val = ref([]);

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.PayFreq == newVal);
    }
  }
);

const getDetails = async () => {
  if (is_hr == 0) {
    return await useLedgerStore.getEmployeeLeave(emp_id);
  } else if (is_hr == 1) {
    return await useLedgerStore.getAllLeave();
  }
};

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
      row-key="EmpID"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-space />
        <q-tabs
          v-if="is_hr == 1"
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'indigo-14' }" name="" label="All" />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Monthly"
            label="Monthly"
          />
          <q-tab
            :ripple="{ color: 'indigo-14' }"
            name="Semi-Monthly"
            label="Semi-Monthly"
          />
        </q-tabs>
        <q-space />
        <q-btn
          class="bg-indigo-14 text-white"
          flat
          align="center"
          @click="console.log(';asd')"
          >Generate Excel
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Generate Excel
          </q-tooltip>
        </q-btn>
        <q-space />
        <q-input
          v-if="is_hr == 1"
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
      <template v-slot:header="props">
        <q-tr :props="props">
          <q-th auto-width />
          <q-th v-for="col in props.cols" :key="col.name" :props="props">
            {{ col.label }}
          </q-th>
        </q-tr>
      </template>
      <template v-slot:body="props">
        <q-tr :props="props">
          <q-td auto-width>
            <q-btn
              size="sm"
              color="indigo-14"
              round
              dense
              @click="props.expand = !props.expand"
              :icon="props.expand ? 'remove' : 'add'"
            />
          </q-td>
          <q-td v-for="col in props.cols" :key="col.name" :props="props">
            {{ col.value }}
          </q-td>
        </q-tr>
        <q-tr v-show="props.expand" :props="props">
          <q-td colspan="100%">
            <div class="text-left">
              <q-table
                :dense="$q.screen.lt.md"
                :rows="rows"
                :columns="columns"
                row-key="EmpID"
                :hide-pagination="true"
                :rows-per-page-options="[0]"
                no-data-label="No Records Available."
              >
              </q-table>
            </div>
          </q-td>
        </q-tr>
      </template>
    </q-table>
  </PageWrapper>
</template>
