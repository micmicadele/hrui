import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "AL-profiling-store";

export const useALStore = defineStore(storeName, () => {
  const printLetter = async (formData) => {
    const response = await api.get(
      `/api/tasks/acknowledgement-letter/print/${formData.empid}/${
        formData.interview_type
      }/${formData.interview_date}/${
        formData.meeting_id ? formData.meeting_id : "none"
      }/${formData.meeting_passcode ? formData.meeting_passcode : "none"}/${
        formData.language
      }/${formData.notice}/${formData.resignation_date}/${formData.UserID}`,
      formData
    );
    return response;
  };

  const printClearance = async (empid) => {
    const response = await api.get(
      `/api/tasks/acknowledgement-letter/generate-clearance-forms/${empid}`
    );
    return response;
  };

  const printAccountability = async (empid, type) => {
    const response = await api.get(
      `/api/tasks/acknowledgement-letter/generate-summary-of-accountability-forms/${empid}/${type}`
    );
    return response;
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
