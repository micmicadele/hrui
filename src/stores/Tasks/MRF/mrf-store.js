import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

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
    return requestPrintBlob({
      url: `/api/tasks/mrf/print/${id}`,
    });
  };

  const printJobDescription = async (id, posid) => {
    return requestPrintBlob({
      url: `/api/tasks/mrf/print-jd/${id}/${posid ?? 0}`,
    });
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

  const uploadExcelFile = async (formData, type) => {
    let url = "mrf/extract-excel";

    switch (type) {
      case "applicants":
        url = "mrf/extract-application-excel";
        break;
      default:
        url = "mrf/extract-excel";
        break;
    }

    const response = await api.post(`/api/tasks/${url}`, formData);
    return response;
  };

  //fetch graph data
  const fetchCompanies = async () => {
    const response = await api.get(`/api/tasks/mrf/company-list`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((company) => ({
        label: company.Company,
        value: company.Company,
      }));

      return [
        {
          label: "All",
          value: "all",
        },
        ...result,
      ];
    }

    return [
      {
        label: "All",
        value: "all",
      },
    ];
  };

  const fetchDivisions = async (company) => {
    const response = await api.get(`/api/tasks/mrf/branch-list/${company}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((division) => ({
        label: division.BrLoc,
        value: division.BrLoc,
      }));

      return [
        {
          label: "All",
          value: "all",
        },
        ...result,
      ];
    }

    return [
      {
        label: "All",
        value: "all",
      },
    ];
  };

  const fetchDepartments = async (divisions) => {
    const response = await api.get(
      `/api/tasks/mrf/department-list/${divisions}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((department) => ({
        label: department.department,
        value: department.department,
      }));

      return [
        {
          label: "All",
          value: "all",
        },
        ...result,
      ];
    }

    return [
      {
        label: "All",
        value: "all",
      },
    ];
  };

  const extractGraphData = async (formData) => {
    const response = await api.post(
      `/api/tasks/mrf/extract-charts-and-graph-data`,
      formData
    );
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
    // for graphs
    fetchCompanies,
    fetchDivisions,
    fetchDepartments,
    extractGraphData,
    printJobDescription,
  };
});
