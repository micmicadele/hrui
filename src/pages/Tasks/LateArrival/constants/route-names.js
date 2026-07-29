import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({
      name: "hr-route-late-arrival-consideration-dashboard",
    });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-late-arrival-consideration-add" });
  };

  return { dashboard_page, add_page };
};
