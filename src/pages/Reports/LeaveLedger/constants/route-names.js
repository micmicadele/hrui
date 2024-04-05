import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-leave-ledger-dashboard" });
  };

  const extract_page = () => {
    return router.push({ name: "hr-route-leave-ledger-extract" });
  };

  return { dashboard_page, extract_page };
};
