<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const chartStore = useChartStore();
const link = redirect();
const tab = ref("");
const dump_val = ref([]);
const row_id = ref("");
const UserID = SessionStorage.getItem("auth-store");

const getDetails = async () => {
  loading.value = true;
  const response = await chartStore.getAllOrgs();
  rows.value = dump_val.value = response;
  loading.value = false;
  return;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal !== "") {
      const filterCondition =
        tab.value === "Head Office"
          ? (row) => row.division === "Eternal Gardens - Head Office"
          : (row) => row.division !== "Eternal Gardens - Head Office";

      rows.value = rows.value.filter(filterCondition);
    }
  }
);

const printOrgchart = async (headuid) => {
  loading.value = true;

  try {
    const response = await chartStore.printOrgChart(headuid);

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        `ORGANIZATIONAL_CHART_ID#_${headuid}`,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const removeRow = async () => {
  loading.value = true;

  const formData = {
    head_uid: row_id.value,
    user_id: UserID,
  };

  try {
    const response = await chartStore.deleteOrgChart(formData);
    await getDetails();

    $q.notify({
      type: "positive",
      message: `${response?.data?.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  loading.value = false;
  return;
};

const confirmAction = (uid, action) => {
  row_id.value = uid;
  $q.dialog({
    dark: false,
    title: "Confirm",
    message: `Would you like to ${action} this orgnanization?`,
    cancel: true,
    persistent: true,
  })
    .onOk(async () => {
      switch (action) {
        case "delete":
          await removeRow();
          break;
        case "print":
          await printOrgchart(uid);
          break;
        case "view":
          link.edit_page(uid);
          break;
      }
    })
    .onCancel(() => {
      //no action
    })
    .onDismiss(() => {
      //no action
    });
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
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Head Office"
            label="Head Office"
          />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Branches"
            label="Branches"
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

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="visibility"
            align="center"
            @click="confirmAction(props.row.head_uid, 'view')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              View
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmAction(props.row.head_uid, 'print')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Print
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="confirmAction(props.row.head_uid, 'delete')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!--Dialog Component-->
    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
