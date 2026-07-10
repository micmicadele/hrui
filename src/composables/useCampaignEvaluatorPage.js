import { reactive, ref, watch } from "vue";
import { useQuasar } from "quasar";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { usePrintBlob } from "src/composables/usePrintBlob";

const createAttendeeDialog = () => ({
  show: false,
  action: null,
  icon: "question_mark",
  title: "Add more attendees?",
  label: "Confirm",
});

const createConfirmDialog = () => ({
  show: false,
  action: null,
  icon: "",
  title: "",
  label: "Confirm",
});

export const useCampaignEvaluatorPage = ({
  eventId,
  userId,
  fetchDetails,
  fetchBranches,
  fetchEvaluators,
  addAttendees,
  removeAttendee,
  printAssessment,
}) => {
  const $q = useQuasar();
  const { openBlobUrl } = usePrintBlob();
  const { notifyError, notifySuccess } = useAsyncAction();

  const rows = ref([]);
  const loading = ref(true);
  const filter = ref("");
  const rowId = ref("");
  const isLoading = ref(false);
  const tab = ref("");
  const branchCode = ref("");
  const dumpRows = ref([]);
  const branchOptions = ref([]);

  const data = reactive({
    event_id: eventId,
    with_bond: false,
    event_name: "",
    event_date_time: "",
    selected_attendees: [],
    UserID: userId,
  });

  const attendeeDialog = reactive(createAttendeeDialog());
  const dialog = reactive(createConfirmDialog());

  const applyTabFilters = () => {
    rows.value =
      tab.value === ""
        ? dumpRows.value
        : dumpRows.value.filter((row) => row.status == tab.value);
  };

  const loadEventDetails = async () => {
    const response = await fetchDetails(eventId);
    const { data: details } = response;

    data.event_date_time = details.event_date_time;
    data.event_name = details.event_name;
    data.with_bond = details.with_bond == 0 ? false : true;
  };

  const loadBranches = async () => {
    branchOptions.value = await fetchBranches(eventId);
  };

  const loadEvaluators = async () => {
    if (!branchCode.value) {
      dumpRows.value = [];
      applyTabFilters();
      return;
    }

    dumpRows.value = await fetchEvaluators(eventId, branchCode.value);
    applyTabFilters();
  };

  const refreshBranchRows = async () => {
    await loadBranches();

    if (branchCode.value) {
      await loadEvaluators();
      return;
    }

    dumpRows.value = [];
    applyTabFilters();
  };

  const addAttendeeToCampaign = async () => {
    $q.dialog({
      dark: false,
      title: "Confirm",
      message: "Would you like to add these new attendees?",
      cancel: true,
      persistent: true,
    })
      .onOk(async () => {
        isLoading.value = true;

        try {
          const response = await addAttendees({ ...data });

          notifySuccess(response?.data.message);
          data.selected_attendees = [];
          attendeeDialog.show = false;
          await refreshBranchRows();
        } catch (error) {
          notifyError(error);
        } finally {
          isLoading.value = false;
        }
      })
      .onCancel(() => {
        attendeeDialog.show = false;
      });
  };

  const printRowAssessment = async () => {
    isLoading.value = true;

    try {
      const response = await printAssessment(rowId.value);
      openBlobUrl(response, `individual_printing_result_${rowId.value}`);
      dialog.show = false;
    } catch (error) {
      notifyError(error, "Printing has failed!");
    } finally {
      isLoading.value = false;
    }
  };

  const removeSelectedAttendee = async () => {
    isLoading.value = true;

    try {
      const response = await removeAttendee(rowId.value);

      notifySuccess(response.data.message);
      dialog.show = false;
      await refreshBranchRows();
    } catch (error) {
      notifyError(error, "Action has failed!");
    } finally {
      isLoading.value = false;
    }
  };

  const confirmAction = (id, type) => {
    rowId.value = id;
    dialog.icon = type;

    switch (type) {
      case "print":
        dialog.action = printRowAssessment;
        dialog.title = "Print Feedback Form?";
        dialog.show = true;
        break;
      case "delete":
        dialog.action = removeSelectedAttendee;
        dialog.title = "Remove this attendee?";
        dialog.show = true;
        break;
      case "add":
        attendeeDialog.action = addAttendeeToCampaign;
        attendeeDialog.show = true;
        break;
    }
  };

  const initialize = async () => {
    loading.value = true;

    try {
      await Promise.all([loadBranches(), loadEventDetails()]);
    } catch (error) {
      notifyError(error, "Unable to load event details.");
    } finally {
      loading.value = false;
    }
  };

  watch(tab, applyTabFilters);

  watch(branchCode, async () => {
    loading.value = true;

    try {
      await loadEvaluators();
    } catch (error) {
      notifyError(error, "Unable to load attendees.");
    } finally {
      loading.value = false;
    }
  });

  return {
    attendeeDialog,
    branchCode,
    branchOptions,
    confirmAction,
    data,
    dialog,
    filter,
    initialize,
    isLoading,
    loading,
    rows,
    tab,
  };
};
