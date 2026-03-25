import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { makeDateReadable } from "src/hooks/dateTimeFormatter";
import { classTypes } from "src/pages/Tasks/APE/constants/options";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "ape-store";

export const useAPEStore = defineStore(storeName, () => {
  const saveAPE = async (formData) => {
    const response = await api.post(
      `/api/tasks/annual-physical-exam/save`,
      formData
    );
    return response;
  };

  const generateExcel = async (formData) => {
    const response = await api.post(
      `/api/tasks/annual-physical-exam/generateExcel`,
      formData
    );

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((APE, index) => ({
        name: APE.wname,
        position: APE.positn,
        division: APE.division,
        DateOfAPE: APE.dateApe ? APE.dateApe : "N/A",
        MedicalAssessmentRatingAndRecommendation: APE.medical
          ? classTypes[APE.medical]
          : "TBA",
        clinicalAssessmentAndRecommendations: APE.clinical ? APE.clinical : "",
        FollowUpCheckUP: APE.dateFollowUp
          ? APE.dateFollowUp
          : APE.status == 1
          ? "N/A"
          : "TBA",
        FollowUpMedicalAssessmentRatingAndRecommendation: APE.followUpMedical
          ? classTypes[APE.followUpMedical]
          : APE.dateFollowUp
          ? "TBA"
          : "N/A",
        FollowUpclinicalAssessmentAndRecommendations: APE.followUpClinical
          ? APE.followUpClinical
          : "",

        MedicalExaminationAndRecommendation: "",
      }));

      return result;
    }
    return [];
  };

  const updateAPE = async (formData, id) => {
    const response = await api.patch(
      `/api/tasks/annual-physical-exam/update/${id}`,
      formData
    );
    return response;
  };

  const tagAPEasDone = async (id) => {
    const response = await api.patch(
      `/api/tasks/annual-physical-exam/tag/${id}`
    );
    return response;
  };

  const getAPEDetails = async (id) => {
    const response = await api.get(
      `/api/tasks/annual-physical-exam/show/${id}`
    );
    return response;
  };

  const getAllAPE = async (year) => {
    const response = await api.get(`/api/tasks/annual-physical-exam/${year}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((APE, index) => ({
        id: APE.id,
        division: APE.division,
        wname: APE.wname,
        Positn: APE.Positn,
        empId: APE.empId,
        year: APE.year,
        medical: APE.medical ? APE.medical : "TBA",
        dateApe: APE.dateApe ? makeDateReadable(APE.dateApe) : "TBA",
        dateFollowUp: APE.dateFollowUp
          ? makeDateReadable(APE.dateFollowUp)
          : APE.status == 1
          ? "N/A"
          : "TBA",
        followUpMedical: APE.followUpMedical
          ? APE.followUpMedical
          : APE.dateFollowUp
          ? "TBA"
          : "N/A",
        status: APE.status,
        deadlineMedical: APE.deadlineMedical,
      }));

      return result;
    }
    return [];
  };

  const getAllAPEByDivision = async (division) => {
    const response = await api.get(
      `/api/tasks/annual-physical-exam/branch/${division}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((APE, index) => ({
        id: APE.id,
        division: APE.division,
        wname: APE.wname,
        Positn: APE.Positn,
        empId: APE.empId,
        year: APE.year,
        medical: APE.medical ? APE.medical : "TBA",
        dateApe: APE.dateApe ? makeDateReadable(APE.dateApe) : "TBA",
        dateFollowUp: APE.dateFollowUp
          ? makeDateReadable(APE.dateFollowUp)
          : APE.status == 1
          ? "N/A"
          : "TBA",
        followUpMedical: APE.followUpMedical
          ? APE.followUpMedical
          : APE.dateFollowUp
          ? "TBA"
          : "N/A",
        status: APE.status,
      }));

      return result;
    }
    return [];
  };
  const getALLAPEByEmpid = async (empid) => {
    const response = await api.get(
      `/api/tasks/annual-physical-exam/employee/${empid}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((APE, index) => ({
        id: APE.id,
        division: APE.division,
        wname: APE.wname,
        Positn: APE.Positn,
        empId: APE.empId,
        year: APE.year,
        medical: APE.medical ? APE.medical : "TBA",
        dateApe: APE.dateApe ? makeDateReadable(APE.dateApe) : "TBA",
        dateFollowUp: APE.dateFollowUp
          ? makeDateReadable(APE.dateFollowUp)
          : APE.status == 1
          ? "N/A"
          : "TBA",
        followUpMedical: APE.followUpMedical
          ? APE.followUpMedical
          : APE.dateFollowUp
          ? "TBA"
          : "N/A",
        status: APE.status,
      }));

      return result;
    }
    return [];
  };

  const printNoticeForAPE = async (formData) => {
    return requestPrintBlob({
      url: `/api/tasks/annual-physical-exam/print-notice/${formData.EmpID}/${formData.year}`,
    });
  };

  return {
    saveAPE,
    getAllAPEByDivision,
    getALLAPEByEmpid,
    getAllAPE,
    updateAPE,
    getAPEDetails,
    tagAPEasDone,
    generateExcel,
    printNoticeForAPE,
  };
});
