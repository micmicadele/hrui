<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useRetroactiveStore } from "src/stores/Libraries/RetroactiveDates/retro-store";
import { truncateData } from "src/hooks/dataManipulation";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { util } from "echarts";
import ChipStatus from "./components/ChipStatus.vue";

const $q = useQuasar();
const rows = reactive({
  main: [],
  dump: [],
});

const utils = reactive({
  loading: false,
  filter: "",
  row_id: "",
  UserID: SessionStorage.getItem("auth-store"),
});

const retroactiveDateStore = useRetroactiveStore();
const link = redirect();

const getDetails = async () => {
  utils.loading = true;
  const response = await retroactiveDateStore.getDashboard();

  rows.main = rows.dump = response ?? [];
  utils.loading = false;
  return;
};

const cancelEntry = async () => {
  utils.loading = true;
  try {
    const response = await retroactiveDateStore.cancelEntry({
      UserID: utils.UserID,
      id: utils.row_id,
    });

    $q.notify({
      type: "positive",
      message: response.data.message,
    });

    await getDetails();
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }
  utils.loading = false;
};

const dialog = reactive({
  show: false,
  action: cancelEntry,
  icon: "cancel",
  title: "Cancel this entry?",
  label: "Confirm",
});

const confirmCancel = (id) => {
  dialog.show = true;
  utils.row_id = id;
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
      :rows="rows.main"
      :columns="columns"
      row-key="id"
      :filter="utils.filter"
      :loading="utils.loading"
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

        <q-input
          class="q-pl-md"
          outlined
          dense
          debounce="300"
          v-model="utils.filter"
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

      <template v-slot:body-cell-remarks="props">
        <q-td :props="props">
          {{
            props.row.remarks
              ? truncateData(props.row.remarks, 24)
              : "No Remarks"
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
            :disable="props.row.status != 0"
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
          <q-btn
            :disable="props.row.status != 0"
            dense
            round
            flat
            icon="cancel"
            align="center"
            @click="confirmCancel(props.row.id)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Cancel
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="utils.loading" />
  </PageWrapper>
</template>
