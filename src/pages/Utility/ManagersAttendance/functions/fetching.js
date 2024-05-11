import { SessionStorage } from "quasar";
import { useEvalDataFetch } from "src/stores/Utility/ManagersAttendance/DataFetching/evaluation-data-fetch-store";
import { useExtractDtrFetch } from "src/stores/Utility/ManagersAttendance/Extraction/extraction-dtr-store";
import { reactive, onMounted } from "vue";

const utilityStore = useEvalDataFetch();
const extractStore = useExtractDtrFetch();
const currentLoggedUser = SessionStorage.getItem("auth-store");

export const fetchData = () => {
  const data = {
    employees: [],
    employee_state: true,
  };

  const info = reactive(data);

  const fetchEmployees = async () => {
    const response = await utilityStore.getAllManagers();
    info.employee_state = false;

    return response;
  };

  return { info, fetchEmployees };
};

export const fetchEEData = () => {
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

  const employee_info = reactive(ee);

  const fetchEmployeeDetails = async (EmpID) => {
    const response = await utilityStore.getEmployeeInformation(EmpID);

    for (const [key, value] of Object.entries(response.data)) {
      employee_info[key] = value;
    }
    return response;
  };

  return {
    employee_info,
    fetchEmployeeDetails,
  };
};

export const fetchDTR = async (EmpID, month, year) => {
  const response = await extractStore.extractDtr(EmpID, month, year);
  return response;
};
