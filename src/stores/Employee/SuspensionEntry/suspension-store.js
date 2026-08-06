import { defineStore } from "pinia";
import { suspensionEntryService } from "src/services/employee/employeeWorkflowService";

const storeName = "suspension-entry-store";

export const useSuspensionEntryStore = defineStore(storeName, () => {
  const getEmployeesWithViolations = () =>
    suspensionEntryService.fetchEmployeesWithViolations();

  const getSuspensionsForApproval = (EmpID, is_hr) =>
    suspensionEntryService.fetchDashboard(EmpID, is_hr);

  const getViolationsWithSuspensions = (EmpID) =>
    suspensionEntryService.fetchEmployeeSuspensions(EmpID);

  const saveSuspensions = (formData) => suspensionEntryService.save(formData);

  const getSuspensionDetails = (headuid) =>
    suspensionEntryService.fetchDetails(headuid);

  const deleteSuspension = (formData) =>
    suspensionEntryService.deleteSuspensionDate(formData);

  const tagSuspension = (id) => suspensionEntryService.tag(id);

  const getUnrenderedSuspensions = (formData) =>
    suspensionEntryService.fetchUnrendered(formData);

  const getRenderedSuspensions = (id) =>
    suspensionEntryService.fetchRendered(id);

  const getForApprovals = (EmpID) =>
    suspensionEntryService.fetchForApproval(EmpID);

  const getForApprovalsHRStaff = (EmpID) =>
    suspensionEntryService.fetchForApprovalHrStaff(EmpID);

  const approveSuspension = (formData) =>
    suspensionEntryService.approve(formData);

  const markAsRead = (formData) => suspensionEntryService.markAsRead(formData);

  // request for removal
  const getAllRequestforRemoval = (empid) =>
    suspensionEntryService.fetchRemovalRequests(empid);

  const approveRemovalRequest = (formData) =>
    suspensionEntryService.approveRemovalRequest(formData);

  const getNotifications = (empid) =>
    suspensionEntryService.getNotifications(empid);

  const markNotificationAsRead = (formData) =>
    suspensionEntryService.markNotificationAsRead(formData);
  return {
    getEmployeesWithViolations,
    approveRemovalRequest,
    getViolationsWithSuspensions,
    getSuspensionsForApproval,
    deleteSuspension,
    getSuspensionDetails,
    saveSuspensions,
    getUnrenderedSuspensions,
    tagSuspension,
    getRenderedSuspensions,
    getForApprovals,
    approveSuspension,
    getForApprovalsHRStaff,
    markAsRead,
    getAllRequestforRemoval,
    getNotifications,
    markNotificationAsRead,
  };
});
