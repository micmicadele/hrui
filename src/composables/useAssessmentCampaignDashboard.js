import { onMounted, reactive, ref, watch } from "vue";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { usePrintBlob } from "src/composables/usePrintBlob";

const createDialog = () => ({
  show: false,
  action: null,
  icon: "",
  title: "",
  label: "",
});

export const useAssessmentCampaignDashboard = ({
  fetchList,
  printOverallAssessment,
  postAssessment,
  buildPrintFileName,
  onOpenEvaluators,
  evaluatorsTooltip = "Evaluators",
  extraConfirmActions = {},
  handlePostError = null,
  resetTabOnPost = false,
}) => {
  const { notifyError, notifySuccess } = useAsyncAction();
  const { openBlobUrl } = usePrintBlob();

  const rows = ref([]);
  const loading = ref(true);
  const filter = ref("");
  const rowId = ref("");
  const isLoading = ref(false);
  const tab = ref("");
  const dumpRows = ref([]);
  const year = ref(new Date().getFullYear());
  const dialog = reactive(createDialog());

  const applyTabFilter = () => {
    rows.value =
      tab.value === ""
        ? dumpRows.value
        : dumpRows.value.filter((row) => row.status == tab.value);
  };

  const refreshRows = async () => {
    rows.value = await fetchList(year.value);
    dumpRows.value = rows.value;
    applyTabFilter();
  };

  const printAssessment = async () => {
    isLoading.value = true;

    try {
      const response = await printOverallAssessment(rowId.value);
      openBlobUrl(response, buildPrintFileName(rowId.value));
      dialog.show = false;
    } catch (error) {
      notifyError(error, "Failed to print, please try again.");
    } finally {
      isLoading.value = false;
    }
  };

  const postCurrentAssessment = async () => {
    isLoading.value = true;

    try {
      const response = await postAssessment(rowId.value);
      if (!response) {
        return;
      }

      notifySuccess(response.data.message);
      if (resetTabOnPost) {
        tab.value = "";
      }
      await refreshRows();
      dialog.show = false;
    } catch (error) {
      if (handlePostError) {
        const handled = await handlePostError({
          error,
          retry: postCurrentAssessment,
        });

        if (handled) {
          return;
        }
      }

      notifyError(error);
    } finally {
      isLoading.value = false;
    }
  };

  const runExtraConfirmAction = async (type) => {
    const actionConfig = extraConfirmActions[type];

    if (!actionConfig) {
      return;
    }

    isLoading.value = true;

    try {
      await actionConfig.action(rowId.value);
      dialog.show = false;
    } catch (error) {
      notifyError(error, actionConfig.errorMessage);
    } finally {
      isLoading.value = false;
    }
  };

  const confirmAction = (id, type) => {
    rowId.value = id;

    const actionConfig = {
      print: {
        action: printAssessment,
        icon: "print",
        title: "Print Assessment Results?",
      },
      post: {
        action: postCurrentAssessment,
        icon: "publish",
        title: "Post Assessment Results?",
      },
      ...Object.fromEntries(
        Object.entries(extraConfirmActions).map(([key, value]) => [
          key,
          {
            action: () => runExtraConfirmAction(key),
            icon: value.icon,
            title: value.title,
          },
        ])
      ),
    }[type];

    if (!actionConfig) {
      return;
    }

    dialog.show = true;
    dialog.action = actionConfig.action;
    dialog.icon = actionConfig.icon;
    dialog.title = actionConfig.title;
  };

  const getRowActions = (row) => [
    {
      key: "post",
      icon: "publish",
      tooltip: "Post Assessment",
      show: row.status == 0,
    },
    {
      key: "print",
      icon: "print",
      disable: row.status == 0,
      tooltip:
        row.status == 0 ? "Assessment not yet posted" : "Print Results",
    },
    {
      key: "evaluators",
      icon: "group",
      tooltip: evaluatorsTooltip,
    },
  ];

  const handleTableAction = (action, row) => {
    if (action === "evaluators") {
      onOpenEvaluators(row);
      return;
    }

    confirmAction(row.id, action);
  };

  watch(tab, applyTabFilter);

  watch(year, async (newYear) => {
    if (newYear != "") {
      loading.value = true;
      tab.value = "";

      try {
        await refreshRows();
      } finally {
        loading.value = false;
      }
    }
  });

  onMounted(async () => {
    await refreshRows();
    loading.value = false;
  });

  return {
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
