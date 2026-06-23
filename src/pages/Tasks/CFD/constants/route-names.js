import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-calamity-fund-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-calamity-fund-add" });
  };

  const enrollment_add_page = () => {
    return router.push({ name: "hr-route-calamity-fund-enrollment-add" });
  };

  return { dashboard_page, add_page, enrollment_add_page };
};
