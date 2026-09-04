<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useLogsEncoderStore } from "src/stores/Libraries/LogsEncoder/logs-encoder-store";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const LogsEncoderStore = useLogsEncoderStore();
const link = redirect();

const getDetails = async () => {
  loading.value = true;
  const response = await LogsEncoderStore.getAllLogsEncoder();

  rows.value = response;
  loading.value = false;
  return;
};

const removeEncoder = async (id) => {
  loading.value = true;

  try {
    const response = await LogsEncoderStore.deleteLogsEncoder(id);

    $q.notify({
      type: "positive",
      message: response?.data.message,
    });

    await getDetails();
  } catch (e) {
    $q.notify({
      type: "negative",
      message: e?.response?.data.message,
    });
  }

  loading.value = false;
  return;
};

function confirmAction(id, type) {
  $q.dialog({
    dark: false,
    title: "Confirm",
    message: `Would you like to ${type} this data?`,
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      switch (type) {
        case "delete":
          removeEncoder(id);
          break;
      }
    })
    .onCancel(() => {})
    .onDismiss(() => {
      //no action
    });
}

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
            New Encoder
          </q-tooltip>
        </q-btn>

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
            @click="link.edit_page(props.row.id)"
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
            @click="confirmAction(props.row.id, 'delete')"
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
