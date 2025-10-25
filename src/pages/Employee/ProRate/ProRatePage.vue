<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useProRateStore } from "src/stores/Employee/ProRate/pro-rate-store";
import { printPopUp } from "src/hooks/printUtility";
import LoadingComponent from "src/components/LoadingComponent.vue";

const $q = useQuasar();
const link = redirect();
const utility = reactive({
  loading: false,
  filter: "",
  data: { rows: [], dump: [] },
});

const { fetchData, printReport } = useProRateStore();

const getDetails = async () => {
  try {
    utility.loading = true;
    const response = await fetchData({}, "dashboard");

    utility.data.rows = utility.data.dump = response.data;
  } catch (error) {
    utility.data.rows = utility.data.dump = [];
    console.error("Error fetching data:", error);
  } finally {
    utility.loading = false;
  }
};

const print = async (id) => {
  try {
    utility.loading = true;
    const response = await printReport({ uid: id }, "report");

    printPopUp("ProRate Report #" + id, response);
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Error generating report.",
    });
    console.error("Error fetching data:", error);
  } finally {
    utility.loading = false;
  }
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
      :rows="utility.data.rows"
      :columns="columns"
      row-key="uid"
      :filter="utility.filter"
      :loading="utility.loading"
      :rows-per-page-options="[10, 20, 30, 40, 50, 100]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          color="primary"
          icon="add"
          label="New"
          @click="link.add_page()"
        />
        <q-space />
        <q-input
          class="q-pl-md"
          borderless
          dense
          debounce="300"
          v-model="utility.filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-posted="props">
        <q-td :props="props">
          <q-chip
            color="green"
            size="12px"
            text-color="white"
            v-show="props.row.posted === 1"
          >
            Posted
          </q-chip>
          <q-chip
            color="orange"
            size="12px"
            text-color="white"
            v-show="props.row.posted === 0"
          >
            Unposted
          </q-chip>
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            :disable="props.row.posted != 0"
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.uid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.posted != 0
                  ? "Cannot Edit Posted Record"
                  : "Edit Record"
              }}
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="print"
            align="center"
            @click="print(props.row.uid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print Report
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <LoadingComponent :isSubmitting="utility.loading" />
  </PageWrapper>
</template>
