import { computed, reactive, ref } from "vue";
import { SessionStorage } from "quasar";
import placeholder from "src/assets/placeholder.png";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { useManagersLogsEncodingStore } from "src/stores/Utility/ManagersLogs/evaluation-data-fetch-store";
import { useAttendanceEvaluatorExtractionStore } from "src/stores/Utility/Evaluator/Extraction/extraction-dtr-store";

const buildLogUpdatePayload = ({ row, column, userId }) => ({
  EmpID: row?.empid,
  UserID: userId,
  trdate: row?.trdate,
  new_log:
    row?.[column] === "" || row?.[column] === null ? null : row?.[column],
  old_log:
    row?.[`old_${column}`] === "" || row?.[`old_${column}`] === null
      ? null
      : row?.[`old_${column}`],
  column,
});

export const useManagersLogsPage = () => {
  const userId = SessionStorage.getItem("auth-store");
  const isHr = SessionStorage.getItem("is_hr");
  const { notifySuccess, runAsync } = useAsyncAction();
  const managersLogsEncodingStore = useManagersLogsEncodingStore();
  const attendanceEvaluatorStore = useAttendanceEvaluatorExtractionStore();

  const selectedLogEdit = ref(null);
  const isLoading = ref(false);
  const employeeInfo = ref(null);
  const employeeImage = ref(placeholder);
  const managerOptions = ref([]);
  const allManagerOptions = ref([]);
  const logs = ref([]);

  const details = reactive({
    month: "",
    year: new Date().getFullYear(),
    UserID: userId,
    EmpID: "",
  });

  const dialog = reactive({
    show: false,
    action: null,
    icon: "",
    title: "",
    label: "",
  });

  const yearOptions = computed(() => [
    { label: details.year - 1, value: details.year - 1 },
    { label: details.year, value: details.year },
    { label: details.year + 1, value: details.year + 1 },
  ]);

  const openInitializeDialog = () => {
    selectedLogEdit.value = null;
    dialog.action = initializeForm;
    dialog.icon = "info";
    dialog.title = "Fetch employee data?";
    dialog.label = "Extract";
    dialog.show = true;
  };

  const openUpdateDialog = ({ row, column }) => {
    selectedLogEdit.value = { row, column };
    dialog.action = updateLog;
    dialog.icon = "save";
    dialog.title = "Update this log?";
    dialog.label = "Save";
    dialog.show = true;
  };

  const getManagers = async () => {
    try {
      await runAsync(
        async () => managersLogsEncodingStore.getManagers(userId, isHr),
        {
          loadingRef: isLoading,
          errorMessage: "Failed to load managers.",
          onSuccess: ({ data }) => {
            const managers = data ?? [];
            managerOptions.value = managers;
            allManagerOptions.value = managers;
          },
        },
      );
    } catch {
      managerOptions.value = [];
      allManagerOptions.value = [];
    }
  };

  const filterManagers = (val, update) => {
    update(() => {
      const needle = val.toLocaleLowerCase();

      managerOptions.value = allManagerOptions.value.filter((manager) =>
        `${manager.Wname ?? manager.wname ?? ""}`
          .toLocaleLowerCase()
          .includes(needle),
      );
    });
  };

  const initializeForm = async () => {
    try {
      await runAsync(
        async () => managersLogsEncodingStore.initializeForm({ ...details }),
        {
          loadingRef: isLoading,
          errorMessage: "Failed to load employee logs.",
          onSuccess: ({ data }) => {
            employeeInfo.value = data ?? null;
            logs.value = data?.raw_logs ?? [];
            employeeImage.value = data?.img_src || placeholder;
          },
        },
      );
    } catch {
      employeeInfo.value = null;
      logs.value = [];
      employeeImage.value = placeholder;
    } finally {
      selectedLogEdit.value = null;
    }
  };

  const updateLog = async () => {
    if (!selectedLogEdit.value?.column || !selectedLogEdit.value?.row) {
      return;
    }

    const { row, column } = selectedLogEdit.value;

    try {
      const response = await runAsync(
        async () =>
          attendanceEvaluatorStore.updateLogs(
            buildLogUpdatePayload({
              row,
              column,
              userId,
            }),
          ),
        {
          successMessage: false,
          errorMessage: "Failed to update log.",
        },
      );

      row[`old_${column}`] = row[column];
      notifySuccess(response?.data?.message);
    } catch {
      row[column] = row[`old_${column}`];
      return;
    } finally {
      selectedLogEdit.value = null;
    }
  };

  return {
    details,
    dialog,
    employeeImage,
    employeeInfo,
    filterManagers,
    getManagers,
    isLoading,
    logs,
    managerOptions,
    openInitializeDialog,
    openUpdateDialog,
    yearOptions,
  };
};
