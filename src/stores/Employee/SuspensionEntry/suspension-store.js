import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "suspension-entry-store";

export const useSuspensionEntryStore = defineStore(storeName, () => {
  const getEmployeesWithViolations = async () => {
    const response = await api.get(`/api/employee/suspension-entry/`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((EE, index) => ({
        no: index + 1,
        ...EE,
      }));
      return result;
    }
    return [];
  };

  return { getEmployeesWithViolations };
});
