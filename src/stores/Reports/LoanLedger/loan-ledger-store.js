import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { requestPrintBlob } from "src/services/print/printService";
import {
  fetchLoanSubTypes,
  fetchReferenceData,
} from "src/services/utility/referenceDataService";
import { addRowNumbers } from "src/utils/listTransformers";

const storeName = "loan";

export const useLoanLedgerStore = defineStore(storeName, () => {
  const getLoans = async (empid) => {
    const response = await api.get(`/api/reports/loans/get-loans/${empid}`);

    const { data } = response;

    if (data.length > 0) {
      const result = data.map((dt, index) => ({
        no: index + 1,
        ...dt,
      }));

      return result;
    }
    return [];
  };

  const fetchLoan = async (formData) => {
    const response = await api.get(
      `/api/reports/loans/fetch-loan/${formData.LoanID}/${formData.EmpID}`
    );

    return response;
  };

  const saveLoan = async (formData) => {
    const response = await api.post(`/api/reports/loans/save-loan`, formData);
    return response;
  };

  const updateLoan = async (formData, loan_id) => {
    const response = await api.patch(
      `/api/reports/loans/update-loan/${loan_id}`,
      formData
    );
    return response;
  };

  const deleteLoan = async (loan_id) => {
    const response = await api.delete(
      `/api/reports/loans/delete-loan/${loan_id}`
    );
    return response;
  };

  const print = async (formData) => {
    return requestPrintBlob({
      url: `/api/reports/loans/print-loan/${formData.id}/${formData.empid}/${formData.UserID}`,
    });
  };

  const getLoanTypes = async () => {
    const loanTypes = await fetchReferenceData("loan-types");
    return addRowNumbers(loanTypes);
  };

  const getLoanSubTypes = async (type) => {
    const loanSubTypes = await fetchLoanSubTypes(type);
    return addRowNumbers(loanSubTypes);
  };

  return {
    getLoans,
    print,
    getLoanSubTypes,
    getLoanTypes,
    saveLoan,
    updateLoan,
    fetchLoan,
    deleteLoan,
  };
});
