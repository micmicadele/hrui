import { api } from "src/boot/axios";

const mapRowsWithSequence = (rows = []) =>
  rows.map((row, index) => ({
    no: index + 1,
    ...row,
  }));

const fetchSequencedRows = async (url) => {
  const response = await api.get(url);
  const { data } = response;

  if (data?.length > 0) {
    return mapRowsWithSequence(data);
  }

  return [];
};

export const employeeHistoryService = {
  fetchRecords: (employeeId, UserID) =>
    fetchSequencedRows(
      `/api/employee/records/get-dashboard/${employeeId}/${UserID}`
    ),

  saveRecord: (formData) => api.post(`api/employee/records/save`, formData),

  deleteRecord: (id, userId) =>
    api.delete(`api/employee/records/delete/${id}/${userId}`),

  fetchEmployeeRecordDetails: (employeeId) =>
    api.get(`api/employee/records/show/${employeeId}`),

  fetchAwardsAndRecognition: (employeeId) =>
    fetchSequencedRows(`/api/employee/awards-and-recognition/${employeeId}`),

  saveAwardAndRecognition: (formData) =>
    api.post(`api/employee/awards-and-recognition/save`, formData),

  deleteAwardAndRecognition: (id, userId) =>
    api.delete(`api/employee/awards-and-recognition/delete/${id}/${userId}`),
};
