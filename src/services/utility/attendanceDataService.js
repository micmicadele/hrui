import moment from "moment";
import { apiClient } from "src/services/api/client";
import {
  fetchAllEmployees,
  fetchBranchEmployees,
  fetchEmployeeInformation,
} from "src/services/utility/employeeLookupService";
import {
  fetchBranches,
  fetchReferenceData,
  fetchTimeSchedules,
} from "src/services/utility/referenceDataService";
import { addRowNumbers, mapItems, toArray } from "src/utils/listTransformers";

const trimText = (value) => `${value ?? ""}`.trim();

const mapEmployeeOptions = (employees = []) =>
  mapItems(employees, (employee) => ({
    value: employee.EmpID,
    label: trimText(employee.Wname ?? employee.wname),
  }));

export const fetchAttendanceBranchOptions = async (options = {}) =>
  mapItems(await fetchBranches(options), (branch) => {
    const label = trimText(branch.brloc);

    return {
      value: label,
      label,
    };
  });

export const fetchAttendanceTimeIdOptions = async () =>
  mapItems(await fetchTimeSchedules(), (timeSchedule) => ({
    value: timeSchedule.timeid,
    label: `${timeSchedule.timeid} - ${timeSchedule.description}`,
  }));

export const fetchAttendanceEmployeeOptions = async (eRem) =>
  mapEmployeeOptions(await fetchAllEmployees(eRem));

export const fetchAttendanceBranchEmployeeOptions = async (params) =>
  mapEmployeeOptions(await fetchBranchEmployees(params));

export const fetchManagersAttendanceOptions = async () =>
  mapEmployeeOptions(await fetchReferenceData("managers"));

export const fetchAttendanceEmployeeInformation = fetchEmployeeInformation;

const fetchPendingRows = async (url) => {
  const { data } = await apiClient.get(url);
  return toArray(data);
};

export const fetchPendingOfficialBusiness = (empId, month, year) =>
  fetchPendingRows(
    `/api/utility/pending-applications/get-pending-ob/${empId}/${month}/${year}`
  );

export const fetchUneditedOfficialBusiness = (empId, month, year) =>
  fetchPendingRows(
    `/api/utility/pending-applications/get-unedited-ob/${empId}/${month}/${year}`
  );

export const fetchPendingLeaveApplications = (empId, month, year, type) =>
  fetchPendingRows(
    `/api/utility/pending-applications/get-pending-leave/${empId}/${month}/${year}/${type}`
  );

export const fetchTotalEmergencyLeave = async (empId, month, year, division) => {
  const formattedDate = moment(`${year}-${month}-01`).format("YYYY-MM-DD");
  const { data } = await apiClient.get(
    `/api/utility/dtr-extraction/getTotalEL/${empId}/${formattedDate}/${division}`
  );

  return data;
};

export const fetchCrdEditApprovals = async (empId) => {
  const { data } = await apiClient.get(
    `/api/utility/pending-applications/get-crd-edit-for-approval/${empId}`
  );

  return addRowNumbers(toArray(data));
};

export const approveCrdEditRequest = (formData) =>
  apiClient.post(`/api/utility/libraries/approve-crd-edit`, formData);
