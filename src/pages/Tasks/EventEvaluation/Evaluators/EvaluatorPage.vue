<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, reactive, ref, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useRouter } from "vue-router";
import ChipStatus from "./components/ChipStatus.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import SetAttendees from "../components/SetAttendees.vue";
import { useEventAndEvalStore } from "src/stores/Tasks/EventEvaluation/event-eval-store";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const eventAndEvalStore = useEventAndEvalStore();
const link = redirect();
const router = useRouter();
const row_id = ref("");
const isLoading = ref(false);
const event_id = router.currentRoute.value.params.eventid;
const tab = ref("");
const branch_code = ref("");
const dump_val = ref([]);
const empid = SessionStorage.getItem("auth-store");

const selectProps = reactive({
  division: [],
  options: [],
});

const data = reactive({
  event_id: event_id,
  with_bond: false,
  event_name: "",
  event_date_time: "",
  selected_attendees: [],
  UserID: empid,
});

const fetchEventDetails = async () => {
  const response = await eventAndEvalStore.getDetails(event_id);

  const { data: details } = response;

  data.event_date_time = details.event_date_time;
  data.event_name = details.event_name;
  data.with_bond = details.with_bond == 0 ? false : true;
};

const getBranches = async () => {
  const response = await eventAndEvalStore.getBranches(event_id);

  selectProps.division = response;
  selectProps.options = response;
};

const getDetails = async (eventid, brcode) => {
  return await eventAndEvalStore.getEvaluators(eventid, brcode);
};

const attendee_dialog = reactive({
  show: false,
  action: null,
  icon: "question_mark",
  title: "Add more attendees?",
  label: "Confirm",
});

const addAttendee = async () => {
  $q.dialog({
    dark: false,
    title: "Confirm",
    message: "Would you like to add these new attendees?",
    cancel: true,
    persistent: true,
  })
    .onOk(async () => {
      isLoading.value = true;
      const formData = {
        ...data,
      };

      let status = true;

      try {
        const response = await eventAndEvalStore.addAttendeesToEvent(formData);
        status = false;

        $q.notify({
          type: "positive",
          message: `${response?.data.message}`,
        });
        //
        data.selected_attendees = [];
        branch_code.value = "";
        await getBranches();
      } catch (error) {
        $q.notify({
          type: "negative",
          message: `${error.response?.data.message}`,
        });
      }

      isLoading.value = false;
      attendee_dialog.show = status;
    })
    .onCancel(() => {
      attendee_dialog.show = false;
    })
    .onDismiss(() => {
      //no action
    });
};

const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await eventAndEvalStore.printAssessment(row_id.value);
    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        "individual_printing_result_" + row_id.value,
        "print-eval-training-individual"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Printing has failed!`,
    });
  }
  isLoading.value = false;
};

const removeAttendee = async () => {
  isLoading.value = true;

  try {
    const response = await eventAndEvalStore.removeAttendeeFromEvent(
      row_id.value
    );

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });

    branch_code.value = "";
    await getBranches();

    rows.value = [];
    dump_val.value = [];
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Action has failed!`,
    });
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "",
  title: "",
  label: "Confirm",
});

const confirmAction = (id, type) => {
  row_id.value = id;
  dialog.icon = type;
  switch (type) {
    case "print":
      dialog.action = printAssessment;
      dialog.title = "Print Feedback Form?";
      break;

    case "delete":
      dialog.action = removeAttendee;
      dialog.title = "Remove this attendee?";
      break;

    case "add":
      attendee_dialog.action = addAttendee;
      break;
  }

  type == "add" ? (attendee_dialog.show = true) : (dialog.show = true);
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
  () => branch_code.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      loading.value = true;
      rows.value = await getDetails(event_id, newVal);
      dump_val.value = await rows.value;

      loading.value = false;
    }
  }
);

onMounted(async () => {
  await getBranches();
  await fetchEventDetails();
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>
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
        <q-btn
          flat
          class="q-pa-sm"
          dense
          icon="add"
          align="center"
          color="primary"
          @click="confirmAction(null, 'add')"
        >
          Add Attendee
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Add Attendee
          </q-tooltip>
        </q-btn>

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
          class="q-px-sm"
          :options="selectProps.options"
          label="Filter by Branch"
          v-model="branch_code"
          option-label="BrLoc"
          option-value="BrCode"
          emit-value
          map-options
        >
          <template v-slot:prepend>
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

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>
      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="props.row.status == 0 ? true : false"
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmAction(props.row.id, 'print')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.status == 0
                  ? "Assessment not yet posted"
                  : "Print Assessment"
              }}
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon=" delete"
            align="center"
            @click="confirmAction(props.row.id, 'delete')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Remove Attendee
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <SetAttendees :dialog="attendee_dialog" :data="data" />
    <LoadingComponent :isSubmitting="isLoading" />
  </PageWrapper>
</template>
