import { useRouter } from "vue-router";

export const redirect = () => {
  const router = useRouter();

  const dashboard_page = () => {
    return router.push({ name: "hr-route-employee-info-dashboard" });
  };

  const add_page = () => {
    return router.push({ name: "hr-route-employee-info-add" });
  };

  const edit_page = (empid) => {
    return router.push({
      name: "hr-route-employee-info-edit",
      params: { empid: empid },
    });
  };

  const awards_page = (empid) => {
    return router.push({
      name: "hr-route-employee-info-awards-and-recognition",
      params: { empid: empid },
    });
  };

  const awards_add_page = (empid) => {
    return router.push({
      name: "hr-route-employee-info-awards-and-recognition-add",
      params: { empid: empid },
    });
  };

  const records_page = (empid) => {
    return router.push({
      name: "hr-route-employee-info-records-dashboard",
      params: { empid: empid },
    });
  };

  const records_add_page = (empid) => {
    return router.push({
      name: "hr-route-employee-info-records-add",
      params: { empid: empid },
    });
  };

  return {
    dashboard_page,
    add_page,
    edit_page,
    awards_page,
    awards_add_page,
    records_page,
    records_add_page,
  };
};
