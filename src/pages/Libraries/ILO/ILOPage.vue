<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useAccidentTypeStore } from "src/stores/Libraries/ILO/ilo-store";
import { truncateData } from "src/hooks/dataManipulation";

const rows = ref([]);
const dumpRows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const tab = ref("");
const accidentStore = useAccidentTypeStore();
const link = redirect();

const getDetails = async () => {
  loading.value = true;
  const response = await accidentStore.getAllAccidentType();
  rows.value = dumpRows.value = response;
  loading.value = false;
  return;
};

const deleteAccidentType = async (id) => {
  loading.value = true;

  try {
    const response = await accidentStore.deleteAccidentType(id);

    $q.notify({
      type: "positive",
      message: response?.data?.message,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Error deleting accident type",
    });
  }

  loading.value = false;
  return;
};

const confirmAction = (id, type) => {
  $q.dialog({
    title: "Confirm Action",
    message: "Are you sure you want to proceed?",
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    // Perform the action here
    if (type == "edit") {
      link.edit_page(id);
    } else if (type == "delete") {
      await deleteAccidentType(id);
    }
  });
};

const applyTabFilters = () => {
  rows.value =
    tab.value === ""
      ? dumpRows.value
      : dumpRows.value.filter((row) => row.status == tab.value);
};

watch(tab, applyTabFilters);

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
            New Accident Type
          </q-tooltip>
        </q-btn>

        <q-space />
        <q-tabs
          :model-value="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab key="All" :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab
            key="Accident"
            :ripple="{ color: 'primary' }"
            name="0"
            label="Accident"
          />
          <q-tab
            key="Types"
            :ripple="{ color: 'primary' }"
            name="1"
            label="Types"
          />
        </q-tabs>

        <q-space />

        <q-input
          class="q-pl-md"
          outlined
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
      <template v-slot:body-cell-remarks="props">
        <q-td :props="props">
          {{
            props.row.remarks
              ? truncateData(props.row.remarks, 88)
              : "No Indicated Remarks"
          }}
          <q-tooltip
            v-if="props.row.remarks"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.remarks }}
          </q-tooltip>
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
            @click="confirmAction(props.row.uid, 'edit')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="confirmAction(props.row.uid, 'delete')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
