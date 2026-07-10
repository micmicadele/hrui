import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({
      name: "hr-route-manager-attendance-summary-dashboard",
    });
  };

  const extract_page = () => {
    return router.push({ name: "hr-route-manager-attendance-extraction" });
  };

  return { dashboard_page, extract_page };
};
