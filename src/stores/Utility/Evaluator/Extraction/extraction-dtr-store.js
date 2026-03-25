import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "extraction-dtr-fetching-store";

export const useExtractDtrFetch = defineStore(storeName, () => {
  const extractDtr = async (EmpID, month, year, UserID) => {
    const response = await api.get(
      `/api/utility/dtr-extraction/calculate/${EmpID}/${month}/${year}/${UserID}`
    );
    const { data } = response;

    if (data.rows.length > 0) {
      const result = data.rows.map((dt) => ({
        ...dt,
        pml: dt.pl + dt.ml,
      }));

      return { rows: result, is_finalized: data.is_finalized };
    }
    return { rows: [], is_finalized: 0 };
  };

  const updateRemarks = async (formData) => {
    const response = await api.post(
      `/api/utility/libraries/update-remarks`,
      formData
    );
    return response;
  };

  const updateLogs = async (formData) => {
    const response = await api.post(
      `/api/utility/libraries/update-logs`,
      formData
    );
    return response;
  };
  const updateMassLogs = async (formData) => {
    const response = await api.post(
      `/api/utility/libraries/update-mass-logs`,
      formData
    );
    return response;
  };

  const updateSingleTimeID = async (formData) => {
    const response = await api.post(
      `/api/utility/libraries/update-single-time-id`,
      formData
    );
    return response;
  };

  const updateRangeTimeID = async (formData) => {
    const response = await api.post(
      `/api/utility/libraries/update-range-time-id`,
      formData
    );
    return response;
  };

  const finalizeDTR = async (formData) => {
    const response = await api.post(
      `/api/utility/dtr-extraction/finalize-dtr`,
      formData
    );
    return response;
  };

  const printAttendanceSheet = async (formData) => {
    return requestPrintBlob({
      url: `/api/utility/print/generate-timekeeper/${formData.empid}/${formData.month}/${formData.year}`,
    });
  };

  const checkDTR = async (formData) => {
    const response = await api.post(
      `/api/utility/dtr-extraction/check-unextracted-dtr`,
      formData
    );
    return response;
  };

  return {
    printAttendanceSheet,
    extractDtr,
    updateRemarks,
    updateSingleTimeID,
    updateLogs,
    updateRangeTimeID,
    updateMassLogs,
    finalizeDTR,
    checkDTR,
  };
});
