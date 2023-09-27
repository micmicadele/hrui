import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-entry-interview-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-entry-interview-add" });
  };

  return { dashboard_page, add_page };
};
