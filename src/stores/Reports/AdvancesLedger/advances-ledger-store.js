import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "/api/reports/advances";

export const useAdvancesLedgerStore = defineStore(storeName, () => {
  const getAdvances = async (empid, userID) => {
    const response = await api.get(
      `${storeName}/get-advances/${empid}/${userID}`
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

  const getAdvanceList = async () =>
    (await api.get(`${storeName}/get-advances-list`)).data;

  const print = async (formData) => {
    return requestPrintBlob({
      url: `${storeName}/print-advances/${formData.id}/${formData.empid}/${formData.UserID}`,
    });
  };

  const save = async (formdata) =>
    (await api.post(`${storeName}/save`, formdata)).data;

  return { getAdvances, getAdvanceList, print, save };
});
