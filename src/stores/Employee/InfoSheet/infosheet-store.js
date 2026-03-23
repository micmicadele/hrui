import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";
import { fetchBranches } from "src/services/utility/referenceDataService";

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

  const getEmployeeInformation = async (id, hrid) => {
    const response = await api.get(
      `/api/employee/information-sheet/show/${id}/${hrid}`
    );
    return response;
  };

  const getAllEmployees = async (is_hr, EmpID) => {
    const API_URL_NON_HR = `/api/employee/information-sheet/fetch-non-hr-data/${EmpID}`;
    const API_URL_HR = `/api/employee/information-sheet`;

    const response = await api.get(
      is_hr == 1 || is_hr == 2 ? API_URL_HR : API_URL_NON_HR
    );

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
    let data = [];

    if (type !== "branches") {
      const response = await api.get(`/api/utility/libraries/${type}`);
      data = response.data;
    } else {
      data = await fetchBranches();
    }

    if (data.length > 0) {
      const result = data.map((lib) => ({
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
    return requestPrintBlob({
      url: `/api/employee/records/print/${EmpID}`,
    });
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

  const uploadExcelFile = async (formData, type) => {
    let url = "awards-and-recognition";

    switch (type) {
      case "job classification":
        url = "information-sheet/job-classification";
        break;
      case "employee records":
        url = "records";
    }

    const response = await api.post(
      `/api/employee/${url}/upload-excel-file`,
      formData
    );
    return response;
  };

  const fetchRequestsForEmail = async () => {
    const response = await api.get(
      `/api/employee/information-sheet/get-requests-for-email`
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

  const setEmail = async (formData) => {
    const response = await api.post(
      `/api/employee/information-sheet/set-email`,
      formData
    );
    return response;
  };

  //for extraction of info
  const getExtractColumns = async () => {
    const response = await api.get(`/api/utility/libraries/extract-columns`);

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        ...dt,
      }));
      return result;
    }

    return [];
  };

  const extractInfosheet = async (formData) => {
    if (formData.type == "print") {
      return requestPrintBlob({
        method: "post",
        url: `/api/employee/information-sheet/extract-information-sheet`,
        data: formData,
      });
    }

    const response = await api.post(
      `/api/employee/information-sheet/extract-information-sheet`,
      formData
    );

    const { data } = response;
    return data;
  };

  return {
    extractInfosheet,
    saveImage,
    getExtractColumns,
    uploadExcelFile,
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
    setEmail,
    fetchRequestsForEmail,
  };
});
