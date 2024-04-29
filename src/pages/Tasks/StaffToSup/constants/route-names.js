import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-staff-to-supervisor-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-staff-to-supervisor-add" });
  };

  const evaluators_page = (headid) => {
    return router.push({
      name: "hr-route-staff-to-supervisor-evaluatee-dashboard",
      params: { headid: headid },
    });
  };

  return { dashboard_page, add_page, evaluators_page };
};
