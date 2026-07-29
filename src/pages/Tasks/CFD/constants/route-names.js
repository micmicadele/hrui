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

  const enrollment_view_page = (id) => {
    return router.push({
      name: "hr-route-calamity-fund-enrollment-view",
      params: { id },
    });
  };

  return {
    dashboard_page,
    add_page,
    enrollment_add_page,
    enrollment_view_page,
  };
};
