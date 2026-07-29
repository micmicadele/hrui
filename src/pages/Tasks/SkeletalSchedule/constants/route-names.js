import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-skeletal-schedule-dashboard" });
  };

  const add_page = (brcode) => {
    return router.push({
      name: "hr-route-skeletal-schedule-add",
      params: { brcode: brcode },
    });
  };

  return { dashboard_page, add_page };
};
