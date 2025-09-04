import { defineStore } from "pinia";
import { ref } from "vue";
import { api } from "src/boot/axios";
import { makeDateReadableBasic } from "src/hooks/dateTimeFormatter";

const storeName = "employee";

export const useEmployeeStatusStore = defineStore(storeName, () => {
  const getEmployees = async (year, month) => {
    const response = await api.get(`api/employee/status/${month}/${year}`);

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        no: ++index,
        ...data,
        encoded_by: `${data?.encoder ? data?.encoder : ""} - ${
          data?.dateEncoded ? makeDateReadableBasic(data?.dateEncoded) : ""
        }`,
      }));

      return result;
    }

    return [];
  };

  const getEmployeeStatus = async (id) => {
    const response = await api.get(
      `api/employee/status/show/status/details/${id}`
    );

    return response;
  };

  const saveEmployeeStatus = async (formData) => {
    const response = await api.post(`api/employee/status/save`, formData);

    return response;
  };

  const cancelEncodedStatus = async (id) => {
    const response = await api.patch(`api/employee/status/cancel/${id}`);

    return response;
  };

  return {
    getEmployees,
    getEmployeeStatus,
    cancelEncodedStatus,
    saveEmployeeStatus,
  };
});
