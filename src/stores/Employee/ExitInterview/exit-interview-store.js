import { defineStore } from "pinia";
import { api } from "src/boot/axios";

const storeName = "exit-interview-store";

export const useExitInterviewStore = defineStore(storeName, () => {
  const getAllExitInterview = async () => {
    const response = await api.get(`/api/exit-interview`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((EI, index) => ({
        no: index + 1,
        status:
          EI.posted == 1 && EI.done == 1
            ? 1
            : EI.posted == 1 && EI.done == 0
            ? 0
            : 3,
        ...EI,
      }));

      return result;
    }
    return [];
  };
  const updateAssessment = async (formData, id) => {
    const response = await api.patch(
      `api/exit-interview/update/${id}`,
      formData
    );
    return response;
  };

  const getAssessmentDetails = async (headid, empid) => {
    const response = await api.get(
      `/api/exit-interview/show/${headid}/${empid}`
    );
    return response;
  };
  return { getAllExitInterview, getAssessmentDetails, updateAssessment };
});
