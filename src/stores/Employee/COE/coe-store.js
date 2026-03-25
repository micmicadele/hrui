import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "coe-store";

export const useCOEStore = defineStore(storeName, () => {
  const saveCOE = async (formData) => {
    const response = await api.post(
      `/api/employee/coe-application/save`,
      formData
    );
    return response;
  };

  const updateCOE = async (formData, id) => {
    const response = await api.patch(
      `api/employee/coe-application/update/${id}`,
      formData
    );
    return response;
  };

  const getCOEDetails = async (id) => {
    const response = await api.get(`/api/employee/coe-application/${id}`);
    return response;
  };

  const printCOE = async (id, empid) => {
    return requestPrintBlob({
      url: `/api/employee/coe-application/print/${id}/${empid}`,
    });
  };

  const getAllCOE = async () => {
    const response = await api.get(`/api/employee/coe-application`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((COE, index) => ({
        no: index + 1,
        ...COE,
      }));

      return result;
    }
    return [];
  };

  const getCOEByRequestor = async (id) => {
    const response = await api.get(
      `/api/employee/coe-application/requestor/${id}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((COE, index) => ({
        no: index + 1,

        ...COE,
      }));

      return result;
    }
    return [];
  };

  return {
    saveCOE,
    getAllCOE,
    updateCOE,
    getCOEDetails,
    printCOE,
    getCOEByRequestor,
  };
});
