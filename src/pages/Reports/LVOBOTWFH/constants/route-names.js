import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-lvobotwfh-monitoring-dashboard" });
  };

  const new_page = (empid, type) => {
    return router.push({
      name: "hr-route-lvobotwfh-monitoring-new",
      params: { empid: empid, type: type },
    });
  };

  return { dashboard_page, new_page };
};
