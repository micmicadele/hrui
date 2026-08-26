import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-leave-ledger-dashboard" });
  };

  const extract_page = () => {
    return router.push({ name: "hr-route-leave-ledger-extract" });
  };

  const leave_sharing = () => {
    return router.push({ name: "hr-route-parental-leave-sharing-add" });
  };

  return { dashboard_page, extract_page, leave_sharing };
};
