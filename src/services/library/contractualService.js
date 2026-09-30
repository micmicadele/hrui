import {
  createLibraryCrudService,
  mapRowsWithSequence,
} from "src/services/library/libraryCrudService";
import {
  makeDateReadableBasic,
  newTimeForMonitoring,
} from "src/hooks/dateTimeFormatter";
import { requestPrintBlob } from "src/services/print/printService";

const contractualService = createLibraryCrudService({
  resourcePath: "contractuals",
});

export const fetchAllContractuals = () => contractualService.fetchList();

export const saveContractual = (formData) => contractualService.save(formData);

export const saveOvertime = (formData) =>
  contractualService.postToPath(
    "/api/libraries/contractuals/file-overtime",
    formData
  );

export const fetchContractual = (id) => contractualService.fetchOne(id);

export const tagContractualAsInactive = (id) =>
  contractualService.patchToPath(
    `/api/libraries/contractuals/change-status/${id}`
  );

export const extractContractualTimeLogs = async (formData) => {
  if (formData.reporttype == "print") {
    return requestPrintBlob({
      method: "post",
      url: `/api/libraries/contractuals/extract-logs`,
      data: formData,
    });
  }

  const response = await contractualService.postToPath(
    `/api/libraries/contractuals/extract-logs`,
    formData
  );

  const { head, logs } = response.data;

  if (logs?.length > 0) {
    return mapRowsWithSequence(logs).map(({ no, ...log }) => ({
      employeeid: head?.empid,
      name: head?.fullname,
      ...(head?.type === "sec"
        ? log
        : {
            date: makeDateReadableBasic(log.trdate),
            in1: log.in1 ? newTimeForMonitoring(log.in1) : "-- : --",
            out1: log.out1 ? newTimeForMonitoring(log.out1) : "-- : --",
            in2: log.in2 ? newTimeForMonitoring(log.in2) : "-- : --",
            out2: log.out2 ? newTimeForMonitoring(log.out2) : "-- : --",
          }),
    }));
  }

  return [];
};

export const generateInternCertificates = async (formData) => {
  return requestPrintBlob({
    method: "post",
    url: `/api/libraries/contractuals/generate-certificates`,
    data: formData,
  });
};
