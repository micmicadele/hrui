import { apiClient } from "src/services/api/client";
import { requestPrintBlob } from "src/services/print/printService";
import {
  buildFinalizedDtrAllRows,
  buildFinalizedDtrRangeRows,
} from "src/services/reports/finalizedDtrExportService";
import { addRowNumbers, toArray } from "src/utils/listTransformers";

const mapCutoffRows = (rows) => addRowNumbers(toArray(rows));

export const fetchFinalizedDtrCutoffs = async ({ particulars, type }) => {
  const { data } = await apiClient.post(`/api/reports/finalized-dtr/get-cutoff`, {
    particulars,
    type,
  });

  return mapCutoffRows(data);
};

export const printFinalizedDtrDetail = (formData) =>
  requestPrintBlob({
    method: "post",
    url: `/api/reports/finalized-dtr/print`,
    data: formData,
  });

const runFinalizedDtrOutput = async ({ scope, formData }) => {
  const url =
    scope === "range"
      ? `/api/reports/finalized-dtr/print-range`
      : `/api/reports/finalized-dtr/print-all`;

  if (formData.typeOfDoc === "print") {
    return requestPrintBlob({
      method: "post",
      url,
      data: formData,
    });
  }

  const response = await apiClient.post(url, formData);

  return scope === "range"
    ? buildFinalizedDtrRangeRows(response.data)
    : buildFinalizedDtrAllRows(response.data);
};

export const printAllFinalizedDtr = (formData) =>
  runFinalizedDtrOutput({ scope: "all", formData });

export const printFinalizedDtrRange = (formData) =>
  runFinalizedDtrOutput({ scope: "range", formData });

export const fetchManagersDtrCutoffs = async (empid) => {
  const { data } = await apiClient.get(
    `/api/utility/managers-attendance/get-cutoff/${empid}`
  );

  return mapCutoffRows(data);
};

export const printManagersDtrDetail = ({ empid, month, year }) =>
  requestPrintBlob({
    url: `/api/utility/print/generate-managers-attendance/${empid}/${month}/${year}`,
  });

export const printAllManagersDtr = ({ empid }) =>
  requestPrintBlob({
    url: `/api/utility/print/generate-managers-attendance-range/${empid}`,
  });

export const printManagersDtrRange = ({ empid, start_period, end_period }) =>
  requestPrintBlob({
    url: `/api/utility/print/generate-managers-attendance-date-range/${empid}/${start_period}/${end_period}`,
  });

export const fetchManagersDtrSummary = async (formData) => {
  const { data } = await apiClient.post(
    `/api/utility/managers-attendance/extract-summary`,
    formData
  );

  return data;
};
