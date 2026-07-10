import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";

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

export const trainingRecordService = {
  fetchCertificates: (year, empid) =>
    fetchSequencedRows(`/api/employee/certificate/${year}/${empid}`),

  printCertificate: (eventId, empid) =>
    requestPrintBlob({
      url: `/api/employee/certificate/print/${eventId}/${empid}`,
    }),

  saveBond: (formData) =>
    api.post(`/api/tasks/training-bond/save-details`, formData),

  fetchBonds: ({ empId, isHr, year }) => {
    const url =
      isHr == 1
        ? `/api/tasks/training-bond/get-all/${year}`
        : `/api/tasks/training-bond/get-details/${year}/${empId}`;

    return fetchSequencedRows(url);
  },

  fetchBondDetails: (id) =>
    api.get(`/api/tasks/training-bond/get-bond-details/${id}`),

  removeBond: (id, userId) =>
    api.delete(`/api/tasks/training-bond/remove-details/${id}/${userId}`),

  printBond: (id, type) =>
    requestPrintBlob({
      url:
        type == "notice"
          ? `/api/tasks/training-bond/print-notice/${id}`
          : `/api/tasks/training-bond/print-contract/${id}`,
    }),
};
