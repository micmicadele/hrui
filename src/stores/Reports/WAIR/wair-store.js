import { defineStore } from "pinia";
import { useQuasar } from "quasar";
import { api } from "src/boot/axios";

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

    return response;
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

  const fetching = async (type) => {
    const urls = {
      personnels: "/api/reports/work-accident-report/personnels",
      "accident-types": "/api/reports/work-accident-report/accident-types",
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

  return {
    fetching,
    getAllData,
    getWAIR,
    deleteWAIR,
    saveWAIR,
  };
});
