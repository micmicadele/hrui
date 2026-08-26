<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useParentalLeaveSharingStore } from "src/stores/Tasks/ParentalLeaveSharing/parental-leave-sharing-store";
import { truncateData } from "src/hooks/dataManipulation";

const rows = ref([]);
const $q = useQuasar();
const tab = ref("");
const loading = ref(true);
const filter = ref("");
const parentalLeaveSharingStore = useParentalLeaveSharingStore();
const link = redirect();
const UserID = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");

const getDetails = async () => {
  loading.value = true;

  const response = await parentalLeaveSharingStore.fetchAllData({
    UserID: UserID,
    is_hr: is_hr,
  });

  rows.value = response;

  loading.value = false;
  return;
};

const cancelFiledApplication = async (id) => {
  loading.value = true;

  try {
    const response = await parentalLeaveSharingStore.cancelData({
      UniqueID: id,
      UserID: UserID,
    });

    $q.notify({
      type: "positive",
      message: `${response?.data?.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${
        error?.response?.data?.message ||
        "Failed to check details. Please try again."
      }`,
    });
  }

  await getDetails();
  loading.value = false;
  return;
};

const confirmAction = (row, type) => {
  $q.dialog({
    dark: false,
    title: "Confirm",
    message: `Would you like to ${type} this?`,
    cancel: true,
    persistent: true,
  })
    .onOk(() => {
      switch (type) {
        case "cancel":
          cancelFiledApplication(row);
          break;
        case "edit":
          link.edit_page(row);
          break;
      }
    })
    .onCancel(() => {
      //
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
          dense0
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            File New Parental Leave Sharing
          </q-tooltip>
        </q-btn>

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
              ? truncateData(props.row.remarks, 17)
              : "No Indicated remarks"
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

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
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
            @click="confirmAction(props.row.UniqueID, 'edit')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="change_circle"
            align="center"
            @click="confirmAction(props.row.UniqueID, 'cancel')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Cancel
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>
</template>
