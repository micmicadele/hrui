import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "advances";

export const useAdvancesLedgerStore = defineStore(storeName, () => {
  const getAdvances = async (empid, userID) => {
    const response = await api.get(
      `/api/reports/advances/get-advances/${empid}/${userID}`,
    );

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

  const print = async (formData) => {
    return requestPrintBlob({
      url: `/api/reports/advances/print-advances/${formData.id}/${formData.empid}/${formData.UserID}`,
    });
  };

  return { getAdvances, print };
});
