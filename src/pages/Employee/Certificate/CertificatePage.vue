<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, watch } from "vue";
import { columns } from "./constants/columns";
import ChipStatus from "src/pages/Employee/Certificate/components/ChipStatus.vue";
import { useCertificateStore } from "src/stores/Employee/Certificate/certificate-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { copyText } from "src/hooks/dataManipulation";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const certificateStore = useCertificateStore();
const emp_id = SessionStorage.getItem("auth-store");
const tab = ref("");
const year = ref(new Date().getFullYear());
const dump_val = ref([]);

const getDetails = async () => {
  const response = await certificateStore.getAllTrainings(year.value, emp_id);

  return response;
};

const printCertificate = async (dt) => {
  loading.value = true;

  try {
    const response = await certificateStore.printCertificate(dt.id, dt.empid);

    const { responseURL } = response?.request;

    if (responseURL) {
      $q.notify({
        type: "positive",
        message: `Printing Certificate, please wait...`,
      });
      window.open(
        responseURL,
        "event_with_id_#_" + dt.id,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Printing failed, please try again!`,
    });
  }
  loading.value = false;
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

watch(
  () => year.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      rows.value = await getDetails();
      dump_val.value = await rows.value;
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
      :rows-per-page-options="[10, 20, 30, 40, 50]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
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
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Posted" />
        </q-tabs>

        <q-space />

        <q-select
          borderless
          dense
          class="col-2 q-pr-xl"
          :options="[
            { label: +year - 1, value: +year - 1 },
            { label: +year, value: +year },
            { label: +year + 1, value: +year + 1 },
          ]"
          label="Filter by Year"
          v-model="year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        >
          <template v-slot:append>
            <q-icon name="filter_alt" />
          </template>
        </q-select>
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

      <template v-slot:body-cell-type_of_event="props">
        <q-td :props="props">
          <q-btn
            v-if="props.row.type_of_event == 1"
            dense
            round
            flat
            icon="content_copy"
            align="center"
            @click="copyText(props.row.meeting_id)"
          >
          </q-btn>
          {{
            props.row.type_of_event == 1 ? "Via Zoom (Online)" : "Face to Face"
          }}
          <q-tooltip
            v-if="props.row.type_of_event == 2"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.location }}
          </q-tooltip>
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
            :disable="props.row.status != 1"
            dense
            round
            flat
            icon="print"
            align="center"
            @click="
              printCertificate({
                id: props.row.event_id,
                empid: props.row.empid,
              })
            "
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Certificate
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
