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
        status: +data.cancel,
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

  const extractDA = async (formData) => {
    const response = await api.post(
      `/api/employee/disciplinary-action/extract`,
      formData
    );

    return response;
  };

  const extractSummaryOfDA = async (formData) => {
    const response = await api.get(
      `/api/employee/disciplinary-action/details/summary/${formData.Employee}/${
        formData.date_from
      }/${formData.date_to}/${0}`
    );

    return response;
  };

  return { getDA, cancelDA, printDA, extractDA, extractSummaryOfDA };
});
