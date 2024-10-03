<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar, SessionStorage } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import ChipStatus from "src/pages/Tasks/CFD/components/ChipStatus.vue";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import CFDExcel from "src/components/CustomDialogs/CFDExcel.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const cfdStore = useCFDStore();
const link = redirect();
const emp_id = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const isLoading = ref(false);
const is_member = ref(0);
const tab = ref("");
const dump_val = ref([]);
const row_val = ref();

const getDetails = async () => {
  if (is_hr == 0) {
    return await cfdStore.getCFDByRequestor(emp_id);
  } else if (is_hr == 1) {
    return await cfdStore.getAllCFD();
  }
};

const checkIfMember = async () => {
  if (is_hr == 0) {
    const response = await cfdStore.checkIfMember(emp_id);
    if (response.data.is_cfd_member == true) {
      is_member.value = 1;
    }
  }
};

const action = async () => {
  isLoading.value = true;

  const formData = {
    Data: [
      {
        id: row_val.value.id,
        action: "Cancelled",
        approver: row_val.value.approved,
      },
    ],
    action: "Cancelled",
  };

  try {
    const response = await cfdStore.approveCFD(formData);

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    rows.value = await getDetails();
    dump_val.value = await rows.value;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: action,
  icon: "help",
  title: "Are you sure?",
  label: "Confirm",
  type: "",
});

const confirmAction = (type, val) => {
  dialog.show = true;
  dialog.type = type;

  //
  switch (type) {
    case "cancel":
      dialog.title =
        "Are you sure you want to " +
        val.action +
        " this dismemberment request?";
      row_val.value = val;
      dialog.action = action;
      break;
    case "print":
      dialog.title = "Please select parameters for extraction.";
  }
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
  await checkIfMember();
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
      row-key="rsno"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          v-if="is_hr == 1 || is_member == 1"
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
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Approved" />
          <q-tab :ripple="{ color: 'primary' }" name="2" label="Disapproved" />
          <q-tab :ripple="{ color: 'primary' }" name="3" label="Cancelled" />
        </q-tabs>
        <q-space />
        <q-btn
          v-if="is_hr == 1 || is_member == 1"
          color="primary q-px-md"
          dense
          flat
          icon="archive"
          align="center"
          @click="confirmAction('print', { action: 'print' })"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Generate Excel
          </q-tooltip>
        </q-btn>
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

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            v-if="
              (props.row.empId == emp_id || is_hr == 1) && props.row.status == 0
            "
            dense
            round
            flat
            icon="cancel"
            align="center"
            @click="confirmAction('cancel', { action: 'cancel', ...props.row })"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Cancel
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!-- dialog -->
    <FormDialog v-if="dialog.type == 'cancel'" :dialog="dialog" />
    <CFDExcel v-if="dialog.type != 'cancel'" :dialog="dialog" />

    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
