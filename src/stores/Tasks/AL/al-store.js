import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "AL-profiling-store";

export const useALStore = defineStore(storeName, () => {
  const printLetter = async (formData) => {
    if (formData.meeting_id != "" && formData.meeting_passcode != "") {
      const encodedPasscode = btoa(formData.meeting_passcode);

      formData.zoom_link = `https://zoom.us/j/${formData.meeting_id}?pwd=${encodedPasscode}`;
    }

    return requestPrintBlob({
      method: "post",
      url: `/api/tasks/acknowledgement-letter/print`,
      data: formData,
    });
  };

  const printClearance = async (empid) => {
    return requestPrintBlob({
      method: "post",
      url: `/api/tasks/acknowledgement-letter/generate-clearance-forms`,
      data: {
        empid,
      },
    });
  };

  const printAccountability = async (empid, type) => {
    return requestPrintBlob({
      method: "post",
      url: `/api/tasks/acknowledgement-letter/generate-summary-of-accountability-forms`,
      data: {
        empid,
        type,
      },
    });
  };

  const getResignedEmployees = async () => {
    const response = await api.get(
      `/api/tasks/acknowledgement-letter/employees/resigned`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((ee, index) => ({
        no: index + 1,
        ...ee,
      }));

      return result;
    }
    return [];
  };

  return {
    printLetter,
    printClearance,
    getResignedEmployees,
    printAccountability,
  };
});
