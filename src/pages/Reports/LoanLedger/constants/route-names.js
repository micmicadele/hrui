import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-loan-ledger-dashboard" });
  };

  const new_loan_page = (empid) => {
    return router.push({
      name: "hr-route-loan-ledger-new",
      params: { empid: empid },
    });
  };

  const edit_loan_page = (loanid, empid) => {
    return router.push({
      name: "hr-route-loan-ledger-edit",
      params: { empid: empid, loanid: loanid },
    });
  };

  return { dashboard_page, new_loan_page, edit_loan_page };
};
