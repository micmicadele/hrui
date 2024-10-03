import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-payroll-adjustment-dashboard" });
  };

  const new_adjustment_page = (empid) => {
    return router.push({
      name: "hr-route-payroll-adjustment-new",
      params: { empid: empid },
    });
  };

  const edit_adjustment_page = (adjid, empid) => {
    return router.push({
      name: "hr-route-payroll-adjustment-edit",
      params: { empid: empid, adjid: adjid },
    });
  };

  return { dashboard_page, new_adjustment_page, edit_adjustment_page };
};
