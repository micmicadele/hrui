import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "AL-profiling-store";

export const useALStore = defineStore(storeName, () => {
  const printLetter = async (formData) => {
    if (formData.meeting_id != "" && formData.meeting_passcode != "") {
      const encodedPasscode = btoa(formData.meeting_passcode);

      formData.zoom_link = `https://zoom.us/j/${formData.meeting_id}?pwd=${encodedPasscode}`;
    }

    const response = await api.post(
      `/api/tasks/acknowledgement-letter/print`,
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
    const printURL = window.URL.createObjectURL(blob);

    return printURL;
  };

  const printClearance = async (empid) => {
    const response = await api.post(
      `/api/tasks/acknowledgement-letter/generate-clearance-forms`,
      {
        empid: empid,
      },
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );
    const { data } = response;

    const blob = new Blob([data], { type: "application/pdf" });
    const printURL = window.URL.createObjectURL(blob);

    return printURL;
  };

  const printAccountability = async (empid, type) => {
    const response = await api.post(
      `/api/tasks/acknowledgement-letter/generate-summary-of-accountability-forms`,
      {
        empid: empid,
        type: type,
      },
      {
        responseType: "blob",
        headers: {
          Accept: "application/pdf",
        },
      }
    );
    const { data } = response;

    const blob = new Blob([data], { type: "application/pdf" });
    const printURL = window.URL.createObjectURL(blob);

    return printURL;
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
