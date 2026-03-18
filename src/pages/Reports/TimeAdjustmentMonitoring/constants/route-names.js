import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-reports-time-adjustment-dashboard" });
  };

  const new_adjustment_page = (empid) => {
    return router.push({
      name: "hr-route-time-adjustment-new",
      params: { empid: empid },
    });
  };

  return { dashboard_page, new_adjustment_page };
};
