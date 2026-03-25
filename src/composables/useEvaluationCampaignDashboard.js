import { onMounted, reactive, ref, watch } from "vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import { useAsyncAction } from "src/composables/useAsyncAction";

const createDialog = () => ({
  show: false,
  action: null,
  icon: "print",
  title: "Print Assessment Result?",
  label: "Confirm",
});

const createAffectedDialog = (forcePostAction) => ({
  show: false,
  affected: [],
  action: forcePostAction,
  icon: "question_mark",
  title: "The following employees have not yet answered the evaluation.",
  label: "Post",
});

export const useEvaluationCampaignDashboard = ({
  fetchList,
  printOverallAssessment,
  postItem,
  forcePostItem,
  deleteItem,
  buildCsvName,
  entityLabel,
  deleteLabel,
  onOpenEvaluators,
}) => {
  const { notifyError, notifySuccess } = useAsyncAction();

  const rows = ref([]);
  const loading = ref(true);
  const isLoading = ref(false);
  const filter = ref("");
  const rowId = ref("");
  const tab = ref("");
  const year = ref(new Date().getFullYear());
  const dumpRows = ref([]);

  const applyTabFilter = () => {
    rows.value =
      tab.value === ""
        ? dumpRows.value
        : dumpRows.value.filter((row) => row.status == tab.value);
  };

  const setPostedStatus = () => {
    const index = rows.value.findIndex((data) => data.event_id == rowId.value);

    if (index !== -1) {
      rows.value[index].status = 1;
      dumpRows.value = rows.value;
      applyTabFilter();
    }
  };

  const loadRows = async (selectedYear = year.value) => {
    const response = await fetchList(selectedYear);
    rows.value = response;
    dumpRows.value = response;
    applyTabFilter();
  };

  const printAssessment = async () => {
    isLoading.value = true;

    try {
      const response = await printOverallAssessment(rowId.value);

      exportDataToCSV(response.data.body, buildCsvName(response));
      dialog.show = false;
    } catch (error) {
      notifyError(error, "Generation of excel file has failed");
    } finally {
      isLoading.value = false;
    }
  };

  const forcePosting = async () => {
    isLoading.value = true;

    try {
      const response = await forcePostItem(rowId.value);

      notifySuccess(response.data.message);
      setPostedStatus();
      affectedDialog.show = false;
    } catch (error) {
      notifyError(error);
    } finally {
      isLoading.value = false;
    }
  };

  const affectedDialog = reactive(createAffectedDialog(forcePosting));

  const postCurrentItem = async () => {
    isLoading.value = true;

    try {
      const response = await postItem(rowId.value);

      notifySuccess(response.data.message);
      setPostedStatus();
      dialog.show = false;
    } catch (error) {
      notifyError(error);

      if (error?.response?.data?.affected?.length > 0) {
        affectedDialog.affected = error.response.data.affected;
        affectedDialog.show = true;
      }
    } finally {
      isLoading.value = false;
    }
  };

  const deleteCurrentItem = async () => {
    isLoading.value = true;

    try {
      const response = await deleteItem(rowId.value);

      notifySuccess(response.data.message);
      rows.value = rows.value.filter((data) => data.event_id !== rowId.value);
      dumpRows.value = rows.value;
      dialog.show = false;
    } catch (error) {
      notifyError(error);
    } finally {
      isLoading.value = false;
    }
  };

  const dialog = reactive(createDialog());

  const confirmAction = (id, type) => {
    rowId.value = id;

    switch (type) {
      case "printing":
        dialog.title =
          "You are about to generate an excel file report, are you sure?";
        dialog.action = printAssessment;
        dialog.icon = "list_alt";
        dialog.show = true;
        break;
      case "posting":
        dialog.title = `Are you sure you want to post this ${entityLabel}?`;
        dialog.action = postCurrentItem;
        dialog.icon = "question_mark";
        dialog.show = true;
        break;
      case "delete":
        dialog.title = `Are you sure you want to delete this ${entityLabel}?`;
        dialog.action = deleteCurrentItem;
        dialog.icon = "delete";
        dialog.show = true;
        break;
    }
  };

  const getRowActions = (row) => [
    {
      key: "printing",
      icon: "list_alt",
      disable: row.status == 0,
      tooltip:
        row.status == 0 ? "Feedback Forms not yet posted" : "Generate Excel",
    },
    {
      key: "evaluators",
      icon: "group",
      tooltip: "Evaluation and Feedback",
      show: row.attending_branches.length > 0,
    },
    {
      key: "posting",
      icon: "publish",
      tooltip: "Post Evaluation",
      show: row.status == 0 && row.attending_branches.length > 0,
    },
    {
      key: "delete",
      icon: "delete",
      tooltip: deleteLabel,
      show: row.attending_branches.length == 0,
    },
  ];

  const handleTableAction = (action, row) => {
    if (action === "evaluators") {
      onOpenEvaluators(row.event_id);
      return;
    }

    confirmAction(row.event_id, action);
  };

  watch(tab, applyTabFilter);

  watch(year, async (newYear) => {
    if (newYear != "") {
      loading.value = true;
      tab.value = "";

      try {
        await loadRows(newYear);
      } finally {
        loading.value = false;
      }
    }
  });

  onMounted(async () => {
    await loadRows();
    loading.value = false;
  });

  return {
    affectedDialog,
    confirmAction,
    dialog,
    filter,
    getRowActions,
    handleTableAction,
    isLoading,
    loading,
    rows,
    tab,
    year,
  };
};
