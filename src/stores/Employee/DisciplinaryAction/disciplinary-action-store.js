import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "disciplinary-action-store";

export const useDisciplinaryActionStore = defineStore(storeName, () => {
  const getDA = async (year) => {
    const response = await api.get(`api/employee/disciplinary-action/${year}`);

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        no: ++index,
        status: data.cancel == 1 ? 2 : data.done,
        ...data,
      }));

      return result;
    }

    return [];
  };

  const cancelDA = async (formData, id) => {
    const response = await api.patch(
      `/api/employee/disciplinary-action/update/${id}`,
      formData
    );

    return response;
  };

  const printDA = async (id, UserID) => {
    const response = await api.get(
      `api/employee/disciplinary-action/print/${id}/${UserID}`
    );

    return response;
  };

  return { getDA, cancelDA, printDA };
});
