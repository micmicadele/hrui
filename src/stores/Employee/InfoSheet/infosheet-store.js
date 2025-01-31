import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "infosheet-store";

export const useInfoSheetStore = defineStore(storeName, () => {
  const getLastEmpID = async () => {
    const response = await api.get(
      `/api/employee/information-sheet/last-emp-id`
    );

    return response;
  };

  const updateEmployeeInformation = async (formData, empid) => {
    const response = await api.patch(
      `/api/employee/information-sheet/update/${empid}`,
      formData
    );
    return response;
  };

  const saveEmployeeInformation = async (formData) => {
    const response = await api.post(
      `/api/employee/information-sheet/store`,
      formData
    );
    return response;
  };

  const getEmployeeInformation = async (id) => {
    const response = await api.get(
      `/api/employee/information-sheet/show/${id}`
    );
    return response;
  };

  const getAllEmployees = async (is_hr, EmpID) => {
    const API_URL_NON_HR = `/api/employee/information-sheet/fetch-non-hr-data/${EmpID}`;
    const API_URL_HR = `/api/employee/information-sheet`;

    const response = await api.get(is_hr == 1 ? API_URL_HR : API_URL_NON_HR);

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

  const getLibraries = async (type) => {
    let url = `branches\{}`;
    const response = await api.get(`/api/utility/libraries/${type}`);

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((lib, index) => ({
        ...lib,
      }));
      return result;
    }
    return [];
  };

  const saveImage = async (formData) => {
    const response = await api.post(
      `/api/employee/information-sheet/upload-image`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response;
  };

  const printPersonnelRecord = async (EmpID) => {
    const response = await api.get(`/api/employee/records/print/${EmpID}`);

    return response;
  };

  const updateContriStatus = async (formData, empid) => {
    const response = await api.patch(
      `/api/employee/information-sheet/change-contribution-status/${empid}`,
      formData
    );
    return response;
  };

  const getContributionStatus = async (EmpID) => {
    const response = await api.get(
      `/api/employee/information-sheet/get-contribution-status/${EmpID}`
    );

    return response;
  };

  const fetchGeneratedVCard = async (EmpID) => {
    const response = await api.get(`/api/qr-code/generate-v-card/${EmpID}`);

    return response;
  };

  const resetUserPassword = async (EmpID) => {
    const formData = {
      EmpID: EmpID,
    };

    const response = await api.post(
      `/api/employee/information-sheet/reset-password`,
      formData
    );

    return response;
  };

  return {
    saveImage,
    fetchGeneratedVCard,
    getContributionStatus,
    updateContriStatus,
    getLastEmpID,
    getLibraries,
    getAllEmployees,
    getEmployeeInformation,
    saveEmployeeInformation,
    updateEmployeeInformation,
    printPersonnelRecord,
    resetUserPassword,
  };
});
