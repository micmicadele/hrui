import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-advances-ledger-dashboard" });
  };

  const new_advances_page = (empid) => {
    return router.push({
      name: "hr-route-advances-ledger-entry",
      params: { empid: empid },
    });
  };

  return { dashboard_page, new_advances_page };
};
