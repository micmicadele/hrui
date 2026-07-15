import { ref } from "vue";
import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "employee-monitoring-store";

export const useEvaluationMonitoringStore = defineStore(storeName, () => {
  const selectedEmployee = ref(null);
  const selectedHistory = ref([]);
  const isHistoryExpanded = ref(false);

  const getEvaluation = async (year, params = {}, config = {}) => {
    const response = await api.get(`api/tasks/evaluation-monitoring/${year}`, {
      ...config,
      params: {
        ...params,
        period_cover_to_year: year,
        year_filter_basis: "period_cover_to",
      },
    });

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        no: ++index,
        ...data,
      }));

      return result;
    }

    return [];
  };

  const deleteEvaluation = async (headid, UserID) => {
    const response = await api.post(
      `api/tasks/evaluation-monitoring/delete-evaluation`,
      { HeadID: headid, UserID }
    );

    return response;
  };

  const requestDeleteEvaluation = async (formData) =>
    api.post(`api/tasks/evaluation-monitoring/delete-request`, formData);

  const getDeleteRequestsForApproval = async (EmpID) => {
    const response = await api.get(
      `api/tasks/evaluation-monitoring/delete-request/for-approval/${EmpID}`
    );
    const { data } = response;

    if (data.length > 0) {
      return data.map((row, index) => ({
        no: index + 1,
        ...row,
      }));
    }

    return [];
  };

  const approveDeleteRequests = async (formData) =>
    api.post(`api/tasks/evaluation-monitoring/delete-request/approve`, formData);

  const postDueEvaluations = async ({ year, today }) =>
    api.get(`api/tasks/evaluation-monitoring/post-due-evaluations`, {
      params: {
        year,
        today,
      },
    });

  const postEvaluation = async ({ HeadID, postdate, UserID }) =>
    api.post(`api/tasks/evaluation-monitoring/post-evaluation`, {
      HeadID,
      postdate,
      UserID,
    });

  const reassignEvaluators = async (formData) =>
    api.post(`api/tasks/evaluation-monitoring/reassign-evaluators`, formData);

  const extractExcel = async (formData) =>
    api.post(`api/tasks/evaluation-monitoring/extract-excel`, formData);

  const extractPdf = async (formData) =>
    requestPrintBlob({
      method: "post",
      url: `/api/tasks/evaluation-monitoring/extract-pdf`,
      data: formData,
    });

  const getEmployeeEvaluationHistory = async (empid, params = {}) => {
    const response = await api.get(
      `api/tasks/evaluation-monitoring/employee-history/${empid}`,
      { params }
    );

    selectedHistory.value = response.data?.data || response.data || [];

    return selectedHistory.value;
  };

  const getPendingAssessments = async (empid, params = {}) => {
    const response = await api.get(
      `api/tasks/evaluation-monitoring/pending-assessments/${empid}`,
      { params }
    );

    const rows = response.data?.data || response.data || [];

    return rows.map((row, index) => ({
      no: index + 1,
      ...row,
    }));
  };

  const openHistoryPanel = (employee) => {
    selectedEmployee.value = employee;
    isHistoryExpanded.value = true;
  };

  const toggleHistoryPanel = () => {
    isHistoryExpanded.value = !isHistoryExpanded.value;
  };

  const printEvaluation = async (id, params = {}) =>
    requestPrintBlob({
      url: `/api/tasks/evaluation-monitoring/print-evaluation-form/${id}`,
      params,
    });

  const printJobDescription = async (data) =>
    requestPrintBlob({
      method: "post",
      url: `/api/tasks/employee-evaluation/print-job-description`,
      data,
    });

  const getEvaluationForm = async (headId, empid = null, config = {}) =>
    api.get(
      empid
        ? `/api/tasks/evaluation-monitoring/form/${headId}/${empid}`
        : `/api/tasks/evaluation-monitoring/form/${headId}`,
      config
    );

  const saveEvaluationForm = async (headId, formData, config = {}) =>
    api.post(`/api/tasks/evaluation-monitoring/form/${headId}`, formData, config);

  const autosaveEvaluationForm = async (headId, formData, config = {}) =>
    api.post(
      `/api/tasks/evaluation-monitoring/form/${headId}/autosave`,
      formData,
      config
    );

  return {
    selectedEmployee,
    selectedHistory,
    isHistoryExpanded,
    getEvaluation,
    deleteEvaluation,
    requestDeleteEvaluation,
    getDeleteRequestsForApproval,
    approveDeleteRequests,
    postDueEvaluations,
    postEvaluation,
    reassignEvaluators,
    extractExcel,
    extractPdf,
    getPendingAssessments,
    getEmployeeEvaluationHistory,
    openHistoryPanel,
    toggleHistoryPanel,
    printEvaluation,
    printJobDescription,
    getEvaluationForm,
    saveEvaluationForm,
    autosaveEvaluationForm,
  };
});
