import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "training-bond-store";

export const useTrainingBondStore = defineStore(storeName, () => {
  const saveTrainingBond = async (formData) => {
    const response = await api.post(
      `/api/tasks/training-bond/save-details`,
      formData
    );
    return response;
  };

  const getAllBonds = async (EmpID, is_hr, year) => {
    let url = `/api/tasks/training-bond/get-details/${year}/${EmpID}`;

    if (is_hr == 1) {
      url = `/api/tasks/training-bond/get-all/${year}`;
    }

    const response = await api.get(url);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const getBondDetails = async (id) => {
    const response = await api.get(
      `/api/tasks/training-bond/get-bond-details/${id}`
    );
    return response;
  };

  const removeBond = async (id, UserID) => {
    const response = await api.delete(
      `/api/tasks/training-bond/remove-details/${id}/${UserID}`
    );
    return response;
  };

  const printBond = async (id, type) => {
    let url = `/api/tasks/training-bond/print-contract/${id}`;

    if (type == "notice") {
      url = `/api/tasks/training-bond/print-notice/${id}`;
    }

    return requestPrintBlob({
      url,
    });
  };

  return {
    saveTrainingBond,
    getAllBonds,
    removeBond,
    printBond,
    getBondDetails,
  };
});
