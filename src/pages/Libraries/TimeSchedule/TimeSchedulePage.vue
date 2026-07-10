<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, reactive, ref } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useTimeScheduleStore } from "src/stores/Libraries/TimeSchedule/time-schedule-store";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const timeSchedStore = useTimeScheduleStore();
const link = redirect();
const row_val = ref(null);

const getDetails = async () => {
  const response = await timeSchedStore.getAllTimeSchedule();
  return response;
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Disable this Time Schedule?",
  label: "Save",
});

const changeStatus = async () => {
  loading.value = true;

  try {
    const response = await timeSchedStore.updateStatus(row_val.value);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = rows.value.filter((row) => row.timeid !== row_val.value);
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${error.response?.data.message}`,
    });
  }

  loading.value = false;
  return;
};

const confirmAction = (id, type) => {
  row_val.value = id;
  dialog.show = true;
  switch (type) {
    case "change-status":
      dialog.action = changeStatus;
      dialog.title = "Disable this Time Schedule?";
      dialog.label = "Save";
      dialog.icon = "save";
      break;
  }
  return;
};

onMounted(async () => {
  rows.value = await getDetails();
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
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        />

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
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.timeid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="do_not_disturb_off"
            color="red"
            align="center"
            @click="confirmAction(props.row.timeid, 'change-status')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Disable Time ID
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
  </PageWrapper>
</template>
