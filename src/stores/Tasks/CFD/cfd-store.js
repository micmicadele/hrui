import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

const storeName = "cfd-store";
export const useCFDStore = defineStore(storeName, () => {
  const getEnrollmentId = (enrollment) =>
    enrollment?.id ??
    enrollment?.ID ??
    enrollment?.enrollment_id ??
    enrollment?.EnrollmentID ??
    enrollment?.enrollmentId;

  const getAllCFD = async () => {
    const response = await api.get(`/api/tasks/cfd`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((CFD, index) => ({
        no: index + 1,
        Pending_Approver: CFD.Approver == "" ? "" : CFD.Approver,
        ...CFD,
      }));

      return result;
    }
    return [];
  };

  const getCFDByRequestor = async (id) => {
    const response = await api.get(`/api/tasks/cfd/requestor/${id}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((CFD, index) => ({
        no: index + 1,
        Pending_Approver: CFD.Approver == "" ? "" : CFD.Approver,
        ...CFD,
      }));

      return result;
    }
    return [];
  };

  const approveCFD = async (formData) => {
    const response = await api.patch(`/api/tasks/cfd/approve`, formData);
    return response;
  };

  const saveCFD = async (formData) => {
    const response = await api.post(`/api/tasks/cfd/save`, formData);
    return response;
  };

  const getAllEnrollment = async () => {
    const response = await api.get(`/api/tasks/cfd/enrollment`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((enrollment, index) => ({
        no: index + 1,
        Pending_Approver:
          enrollment.Approver == "" ? "" : enrollment.Approver,
        ...enrollment,
      }));

      return result;
    }
    return [];
  };

  const getEnrollmentByRequestor = async (id) => {
    const response = await api.get(`/api/tasks/cfd/enrollment/requestor/${id}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((enrollment, index) => ({
        no: index + 1,
        Pending_Approver:
          enrollment.Approver == "" ? "" : enrollment.Approver,
        ...enrollment,
      }));

      return result;
    }
    return [];
  };

  const getEnrollment = async (id) => {
    try {
      const response = await api.get(`/api/tasks/cfd/enrollment/show/${id}`);
      return response.data;
    } catch (error) {
      if (error?.response?.status !== 404) {
        throw error;
      }

      const enrollments = await getAllEnrollment();
      const enrollment = enrollments.find(
        (row) => String(getEnrollmentId(row)) === String(id)
      );

      if (!enrollment) {
        throw error;
      }

      return enrollment;
    }
  };

  const getCurrentEnrollment = async (empid) => {
    const response = await api.get(`/api/tasks/cfd/enrollment/current/${empid}`);
    return response.data;
  };

  const submitEnrollmentUpdate = async (formData) => {
    return api.post('/api/tasks/cfd/enrollment/update-request', formData);
  };

  const saveEnrollment = async (formData) => {
    const response = await api.post(`/api/tasks/cfd/enrollment/save`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response;
  };

  const approveEnrollment = async (formData) => {
    const response = await api.patch(
      `/api/tasks/cfd/enrollment/approve`,
      formData
    );
    return response;
  };

  const getEnrollmentForApproval = async (empid) => {
    const response = await api.get(
      `/api/tasks/cfd/enrollment/for-approval/${empid}`
    );
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((enrollment, index) => ({
        no: index + 1,
        ...enrollment,
      }));

      return result;
    }
    return [];
  };

  const getEnrollmentEmployees = async () => {
    const response = await api.get(`/api/tasks/cfd/enrollment/employees`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((employee, index) => ({
        no: index + 1,
        ...employee,
      }));

      return result;
    }
    return [];
  };

  const getEnrollmentEmployee = async (empid) => {
    const response = await api.get(
      `/api/tasks/cfd/enrollment/employee/${empid}`
    );
    return response.data;
  };

  const getEnrollmentStatus = async (empid) => {
    const response = await api.get(`/api/tasks/cfd/enrollment/status/${empid}`);
    return response.data;
  };

  const getEnrollmentVerifier = async () => {
    const response = await api.get(`/api/tasks/cfd/enrollment/verifier`);
    return response.data;
  };

  const getEnrollmentVerifierAssignments = async () => {
    const response = await api.get(
      `/api/tasks/cfd/enrollment/verifier/assignments`
    );
    return response.data;
  };

  const updateEnrollmentVerifier = async (formData) => {
    const response = await api.patch(
      `/api/tasks/cfd/enrollment/verifier`,
      formData
    );
    return response;
  };

  const updateEnrollmentVerifierAssignmentStatus = async (id, formData) => {
    const response = await api.patch(
      `/api/tasks/cfd/enrollment/verifier/assignments/${id}/status`,
      formData
    );
    return response;
  };

  const checkIfMember = async (empid) => {
    const response = await api.get(`/api/tasks/cfd/check-if-member/${empid}`);
    return response;
  };

  const getCFMembers = async () => {
    const response = await api.get(`/api/tasks/cfd/members`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((CFD, index) => ({
        no: index + 1,
        ...CFD,
      }));

      return result;
    }
    return [];
  };

  const getForApproval = async (empid) => {
    const response = await api.get(`/api/tasks/cfd/for-approval/${empid}`);
    const { data } = response;

    if (data.length > 0) {
      const result = data.map((CFD, index) => ({
        no: index + 1,
        ...CFD,
      }));

      return result;
    }
    return [];
  };

  const printExtractedData = async (formData) => {
    return requestPrintBlob({
      url: `/api/tasks/cfd/print-extracted-data/${formData.type}/${formData.year}/${formData.UserID}`,
    });
  };

  return {
    getAllCFD,
    getCFDByRequestor,
    approveCFD,
    saveCFD,
    getAllEnrollment,
    getEnrollmentByRequestor,
    getEnrollment,
    saveEnrollment,
    getCurrentEnrollment,
    submitEnrollmentUpdate,
    approveEnrollment,
    getEnrollmentForApproval,
    getEnrollmentEmployees,
    getEnrollmentEmployee,
    getEnrollmentStatus,
    getEnrollmentVerifier,
    getEnrollmentVerifierAssignments,
    updateEnrollmentVerifier,
    updateEnrollmentVerifierAssignmentStatus,
    getCFMembers,
    checkIfMember,
    getForApproval,
    printExtractedData,
  };
});
