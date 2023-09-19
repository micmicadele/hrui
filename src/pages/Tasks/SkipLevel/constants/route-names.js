import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-skip-level-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-skip-level-add" });
  };

  return { dashboard_page, add_page };
};
