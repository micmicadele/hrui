import { defineStore } from "pinia";
import { useQuasar } from "quasar";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

let wairStore = "wair-store";

export const useWAIRStore = defineStore(wairStore, () => {
  const $q = useQuasar();

  const getAllData = async (year) => {
    const response = await api.get(
      `/api/reports/work-accident-report/year-${year}`
    );

    const { data } = response;

    if (data?.length > 0) {
      let result = data.map((item, index) => ({
        no: index + 1,
        ...item,
      }));

      return result;
    }

    return [];
  };

  const getWAIR = async (id) => {
    const response = await api.get(
      `/api/reports/work-accident-report/show/${id}`
    );
    return response.data;
  };

  const deleteWAIR = async (id) => {
    const response = await api.delete(
      `/api/reports/work-accident-report/delete/${id}`
    );

    return response;
  };

  const saveWAIR = async (formData) => {
    const response = await api.post(
      `/api/reports/work-accident-report/save`,
      formData
    );
    return response;
  };

  const fetching = async (type, id) => {
    const urls = {
      employees: "/api/reports/work-accident-report/employees",
      personnels: "/api/reports/work-accident-report/personnels",
      "accident-types": `/api/reports/work-accident-report/accident-types/${id}`,
      "wair-body": `/api/reports/work-accident-report/personnel-involved-count/${id}`,
    };

    const use_url = urls[type];
    if (!use_url) {
      $q.notify({ type: "negative", message: "Invalid fetch type" });
      return;
    }

    try {
      return await api.get(use_url);
    } catch (error) {
      console.log("error", error);
      throw error;
    }
  };

  const printWAIR = async (id, type) => {
    const urls = {
      form: `/api/reports/work-accident-report/print-wair-form/${id}`,
      employees: `/api/reports/work-accident-report/print-wair-employees/${id}`,
    };

    const use_url = urls[type];
    if (!use_url) {
      $q.notify({ type: "negative", message: "Invalid fetch type" });
      return;
    }

    return requestPrintBlob({
      url: use_url,
    });
  };

  return {
    fetching,
    getAllData,
    getWAIR,
    deleteWAIR,
    saveWAIR,
    printWAIR,
  };
});
