import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "leave-ledger-store";

export const useLeaveLedgerStore = defineStore(storeName, () => {
  const getAllLeave = async () => {
    const response = await api.get(`/api/reports/leave-ledger`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        no: index + 1,
        ...data,
      }));

      return result;
    }
    return [];
  };

  const getEmployeeLeave = async (EmpID) => {
    const response = await api.get(`/api/reports/leave-ledger/${EmpID}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        no: index + 1,
        ...data,
      }));

      return result;
    }
    return [];
  };

  return {
    getAllLeave,
    getEmployeeLeave,
  };
});
