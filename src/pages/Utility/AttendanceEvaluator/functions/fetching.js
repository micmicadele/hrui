import { SessionStorage } from "quasar";
import { useAttendanceEvaluatorDataStore } from "src/stores/Utility/Evaluator/DataFetching/evaluation-data-fetch-store";
import { useAttendanceEvaluatorExtractionStore } from "src/stores/Utility/Evaluator/Extraction/extraction-dtr-store";
import { reactive, onMounted } from "vue";

const utilityStore = useAttendanceEvaluatorDataStore();
const extractStore = useAttendanceEvaluatorExtractionStore();
const currentLoggedUser = SessionStorage.getItem("auth-store");

export const fetchData = () => {
  const data = {
    employees: [],
    employee_state: true,
    branches: [],
    timeid: [],
    pay_freq: [
      { label: "Monthly", value: "Monthly" },
      { label: "Semi-Monthly", value: "Semi-Monthly" },
    ],
    eRem: [
      { label: "Active", value: "Active" },
      { label: "Inactive", value: "Inactive" },
    ],
  };

  const info = reactive(data);

  const fetchBranches = async () => {
    const response = await utilityStore.getAllBranches("all");

    info.employees = [];
    info.branches = response;
  };

  const fetchTimeIds = async () => {
    const response = await utilityStore.getAllTimeIds();
    info.timeid = response;
  };
  const fetchEmployees = async (status, division, freq) => {
    const response = await utilityStore.getBranchEmployees(
      status,
      division,
      freq,
      currentLoggedUser
    );
    info.employee_state = false;
    return response;
  };

  onMounted(async () => {
    await fetchBranches();
    await fetchTimeIds();
  });

  const handleOnchangeBranch = async (status, e, freq) => {
    info.employees = await fetchEmployees(status, e, freq);

    if (info.employees.length == 0) {
      info.employee_state = true;
    }
  };

  return { info, handleOnchangeBranch, fetchBranches, fetchTimeIds };
};

export const fetchAllPendings = () => {
  const data = {
    pending_ob: [],
    unedited_ob: [],
    pending_vl: [],
    pending_sl: [],
    pending_pml: [],
    pending_el: [],
    pending_bl: [],
  };

  const ee = {
    EmpID: "",
    Fname: "",
    Lname: "",
    Wname: "",
    LevelID: "",
    Division: "",
    dHired: "",
    eRem: "",
    separateDate: "",
    Sex: "",
    TimeID: "",
    PayFreq: "",
    SL: "",
    VL: "",
    EL: "",
    YearsInService: "",
  };

  const info = reactive(data);

  const employee_info = reactive(ee);

  const fetchPendings = async (EmpID, month, year, Division) => {
    info.pending_ob = await utilityStore.getPendingOBT(EmpID, month, year);
    info.unedited_ob = await utilityStore.getUneditedOBT(EmpID, month, year);
    info.pending_vl = await utilityStore.getPendingLV(EmpID, month, year, "VL");
    info.pending_sl = await utilityStore.getPendingLV(EmpID, month, year, "SL");
    info.pending_pml = await utilityStore.getPendingLV(
      EmpID,
      month,
      year,
      "ATERNITY"
    );
    info.pending_el = await utilityStore.getPendingLV(EmpID, month, year, "EL");
    info.pending_bl = await utilityStore.getPendingLV(EmpID, month, year, "BL");

    let totalEL = await utilityStore.getTotalEL(EmpID, month, year, Division);

    employee_info["EL"] = totalEL;
  };

  const fetchEmployeeDetails = async (EmpID) => {
    const response = await utilityStore.getEmployeeInformation(EmpID);

    for (const [key, value] of Object.entries(response.data)) {
      employee_info[key] = value;
    }
    return response;
  };

  return {
    info,
    fetchPendings,
    employee_info,
    fetchEmployeeDetails,
  };
};

export const fetchDTR = async (EmpID, month, year, UserID) => {
  const response = await extractStore.extractDtr(EmpID, month, year, UserID);
  return response;
};
