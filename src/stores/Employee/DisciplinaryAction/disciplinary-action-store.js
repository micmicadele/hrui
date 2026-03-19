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

  const saveDA = async (formData) => {
    const response = await api.post(
      `/api/employee/disciplinary-action/save-da`,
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

  const fetchAllDA = async (UserID) => {
    const response = await api.get(
      `api/employee/disciplinary-action/fetch/${UserID}`
    );

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((data, index) => ({
        ...data,
      }));

      return result;
    }

    return [];
  };

  const extractDA = async (formData) => {
    const response = await api.post(
      `/api/employee/disciplinary-action/extract`,
      formData
    );

    return response;
  };

  const extractFilings = async (formData) => {
    const response = await api.post(
      `/api/employee/disciplinary-action/extract-filings`,
      formData
    );

    return response;
  };

  const printExtractedDA = async (formData) => {
    const response = await api.post(
      `/api/employee/disciplinary-action/print`,
      formData,
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );

    const { data } = response;

    const blob = new Blob([data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);

    return url;
  };

  const extractSummaryOfDA = async (formData) => {
    const response = await api.get(
      `/api/employee/disciplinary-action/details/summary/${formData.Employee}/${
        formData.date_from
      }/${formData.date_to}/${0}`
    );

    return response;
  };

  const fetchViolationTypes = async () => {
    const response = await api.get(`/api/utility/libraries/da-violations`);

    const { data } = response;

    if (data?.length > 0) {
      const result = data.map((types, index) => ({
        label: types.vtype,
        value: types.vid,
      }));

      return result;
    }

    return [];
  };

  const fetchPenalties = async () => {
    const response = await api.get(`/api/utility/libraries/da-penalties`);

    const { data } = response;

    if (data?.length > 0) {
      const result = data.map((penalties, index) => ({
        label: penalties.penalty,
        value: penalties.penalty,
      }));

      return result;
    }

    return [];
  };

  const fetchPreviousViolations = async (vid, date, empid) => {
    const response = await api.get(
      `/api/employee/disciplinary-action/details/${vid}/${date}/${empid}`
    );

    return response;
  };

  const fetchDAFromID = async (id) => {
    const response = await api.get(
      `/api/employee/disciplinary-action/show-da/${id}`
    );

    return response;
  };

  return {
    getDA,
    cancelDA,
    printDA,
    extractDA,
    extractSummaryOfDA,
    fetchPenalties,
    fetchViolationTypes,
    fetchPreviousViolations,
    fetchAllDA,
    saveDA,
    fetchDAFromID,
    printExtractedDA,
    extractFilings,
  };
});
