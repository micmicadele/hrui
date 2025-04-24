import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-training-and-evaluation-dashboard" });
  };

  return { dashboard_page };
};
