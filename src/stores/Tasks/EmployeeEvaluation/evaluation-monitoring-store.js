import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "employee-monitoring-store";

export const useEvaluationMonitoringStore = defineStore(storeName, () => {
  const getEvaluation = async (year) => {
    const response = await api.get(`api/tasks/evaluation-monitoring/${year}`);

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

  const deleteEvaluation = async (headid) => {
    const response = await api.post(
      `api/tasks/evaluation-monitoring/delete-evaluation`,
      { HeadID: headid }
    );

    return response;
  };

  const printEvaluation = async (id) =>
    requestPrintBlob({
      url: `/api/tasks/evaluation-monitoring/print-evaluation-form/${id}`,
    });

  const printJobDescription = async (position_id) =>
    requestPrintBlob({
      method: "post",
      url: `/api/tasks/employee-evaluation/print-job-description`,
      data: { position_id },
    });

  return {
    getEvaluation,
    deleteEvaluation,
    printEvaluation,
    printJobDescription,
  };
});
