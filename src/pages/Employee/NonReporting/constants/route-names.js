import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({
      name: "hr-route-employee-non-reporting-dashboard",
    });
  };

  const add_page = () => {
    return router.push({
      name: "hr-route-employee-non-reporting-add",
    });
  };

  return { dashboard_page, add_page };
};
