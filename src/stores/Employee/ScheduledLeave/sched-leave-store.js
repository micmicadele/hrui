import { defineStore } from "pinia";
import { scheduledLeaveService } from "src/services/employee/employeeWorkflowService";

const storeName = "leave-scheduling-store";

export const useScheduledLeaveStore = defineStore(storeName, () => {
  const saveScheduledLeave = (formData) => scheduledLeaveService.save(formData);

  const reScheduleLeave = (formData, id) =>
    scheduledLeaveService.update(formData, id);

  const postScheduledLeave = (formData) => scheduledLeaveService.post(formData);

  const computeScheduledLeave = (formData) =>
    scheduledLeaveService.compute(formData);

  const getAllScheduledLeaves = (EmpID, year) =>
    scheduledLeaveService.fetchDashboard(EmpID, year);

  const getScheduledLeave = (id) => scheduledLeaveService.fetchDetails(id);

  const getEmployeeDetails = (EmpID, year) =>
    scheduledLeaveService.fetchEmployeeDetails(EmpID, year);

  const printScheduledLeave = (EmpID, year) =>
    scheduledLeaveService.print(EmpID, year);

  const deleteScheduledLeave = (id) => scheduledLeaveService.deleteItem(id);

  const fetchScheduledLeave = (empid, year) =>
    scheduledLeaveService.fetchEmployeeSchedules(empid, year);

  const getForApproval = (empid) =>
    scheduledLeaveService.fetchForApproval(empid);

  const approveSched = (formData) => scheduledLeaveService.approve(formData);

  return {
    reScheduleLeave,
    fetchScheduledLeave,
    saveScheduledLeave,
    getAllScheduledLeaves,
    getScheduledLeave,
    postScheduledLeave,
    computeScheduledLeave,
    printScheduledLeave,
    deleteScheduledLeave,
    getEmployeeDetails,
    getForApproval,
    approveSched,
  };
});
