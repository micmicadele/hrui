import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "mrf-store";

export const useMRFStore = defineStore(storeName, () => {
  const saveMRF = async (formData) => {
    const response = await api.post(`/api/tasks/mrf/save`, formData);
    return response;
  };

  const moveToDiffMRF = async (formData) => {
    const response = await api.post(`/api/tasks/mrf/move-to-mrf`, formData);
    return response;
  };

  const updateMRF = async (formData, id) => {
    const response = await api.patch(`/api/tasks/mrf/update/${id}`, formData);
    return response;
  };

  const tagMRFasInactive = async (id) => {
    const response = await api.patch(`/api/tasks/mrf/delete/${id}`);
    return response;
  };

  const approveMRF = async (id) => {
    const response = await api.get(`/api/tasks/mrf/approve/${id}`);
    return response;
  };

  const getMRFDetails = async (id) => {
    const response = await api.get(`/api/tasks/mrf/${id}`);
    return response;
  };

  const printMRF = async (id) => {
    const response = await api.get(`/api/tasks/mrf/print/${id}`);
    return response;
  };

  const getAllMRF = async () => {
    const response = await api.get(`/api/tasks/mrf`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((mrf, index) => ({
        no: index + 1,
        ...mrf,
      }));

      return result;
    }
    return [];
  };

  const getAllForPool = async () => {
    const response = await api.get(`/api/tasks/mrf/for-pool`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((applicants, index) => ({
        no: index + 1,
        ...applicants,
      }));

      return result;
    }
    return [];
  };

  const getMRFByRequestor = async (id) => {
    const response = await api.get(`/api/tasks/mrf/requestor/${id}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((mrf, index) => ({
        no: index + 1,
        ...mrf,
      }));

      return result;
    }
    return [];
  };

  const generateExcel = async (formData) => {
    if (formData.type == "Applicants" || formData.type == "Status") {
      const response = await api.post(`/api/tasks/mrf/generate`, formData);
      return response;
    } else {
      const response = await api.post(`/api/tasks/mrf/extract-positions`);
      return response;
    }
  };

  const getRequestsForAssessments = async (id) => {
    const response = await api.get(
      `/api/tasks/mrf/requests-for-tech-assessments`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((mrf, index) => ({
        no: index + 1,
        ...mrf,
      }));

      return result;
    }
    return [];
  };

  const tagAsDone = async (formData) => {
    const response = await api.post(
      `/api/tasks/mrf/tag-requests-as-done`,
      formData
    );
    return response;
  };

  const uploadExcelFile = async (formData) => {
    const response = await api.post(`/api/tasks/mrf/extract-excel`, formData);
    return response;
  };

  return {
    saveMRF,
    getAllMRF,
    updateMRF,
    getMRFDetails,
    printMRF,
    getMRFByRequestor,
    generateExcel,
    approveMRF,
    getRequestsForAssessments,
    tagAsDone,
    tagMRFasInactive,
    getAllForPool,
    moveToDiffMRF,
    uploadExcelFile,
  };
});
