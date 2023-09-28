import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-entry-interview-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-entry-interview-add" });
  };

  const set_manual_interview = (headid, empid) => {
    return router.push({
      name: "hr-route-entry-interview-manual",
      params: { headid: headid, empid: empid },
    });
  };

  return { dashboard_page, add_page, set_manual_interview };
};
