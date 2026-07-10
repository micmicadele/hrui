import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-exit-interview-dashboard" });
  };

  const set_manual_interview = (headid, empid) => {
    return router.push({
      name: "hr-route-exit-interview-manual",
      params: { headid: headid, empid: empid },
    });
  };

  return { dashboard_page, set_manual_interview };
};
