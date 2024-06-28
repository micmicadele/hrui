import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "loan";

export const useLoanLedgerStore = defineStore(storeName, () => {
  const getLoans = async (empid) => {
    const response = await api.get(`/api/reports/loans/get-loans/${empid}`);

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
    const response = await api.get(
      `/api/reports/loans/print-loan/${formData.id}/${formData.empid}/${formData.UserID}`
    );
    return response;
  };

  return { getLoans, print };
});
