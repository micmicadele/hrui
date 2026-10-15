import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({
      name: "hr-route-attendance-yearly-summary-dashboard",
    });
  };

  const extract_page = () => {
    return router.push({
      name: "hr-route-annual-work-summary-summary-dashboard",
    });
  };

  const edit_data = (empid) => {
    return router.push({
      name: "hr-route-attendance-yearly-breakdown",
      params: { empid: empid },
    });
  };

  return { dashboard_page, extract_page, edit_data };
};
