import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "awards-and-recognition";

export const useAwardsAndRecogStore = defineStore(storeName, () => {
  const getAwardsAndRecognition = async (EmpID) => {
    const response = await api.get(
      `api/employee/awards-and-recognition/${EmpID}`
    );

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

  const saveAwardsAndRecognition = async (formData) => {
    const response = await api.post(
      `api/employee/awards-and-recognition/save`,
      formData
    );

    return response;
  };

  const deleteAwardsAndRecognition = async (uid, UserID) => {
    const response = await api.delete(
      `api/employee/awards-and-recognition/delete/${uid}/${UserID}`
    );

    return response;
  };

  const getEmployeeDetails = async (EmpID) => {
    const response = await api.get(
      `api/employee/awards-and-recognition/show/${EmpID}`
    );

    return response;
  };

  return {
    getAwardsAndRecognition,
    saveAwardsAndRecognition,
    deleteAwardsAndRecognition,
    getEmployeeDetails,
  };
});
