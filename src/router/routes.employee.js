export const employees = {
  employee_routes: [
    // COE
    {
      path: "/employee/coe",
      name: "hr-route-coe-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "COE Request",
        icon: "groups",
        title: "Certificate of Employment",
        MenuCode: "200100",
      },
      component: () => import("pages/Employee/COE/COEPage.vue"),
    },
    {
      path: "/employee/coe-add",
      name: "hr-route-coe-add",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: false,
        title: "Certificate of Employment",
      },
      component: () => import("pages/Employee/COE/COEAdd.vue"),
    },
    // SUS
    {
      path: "/employee/suspension",
      name: "hr-route-suspension-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Suspension Entry",
        icon: "groups",
        title: "Suspension Entry",
        MenuCode: "200200",
      },
      component: () => import("pages/IndexPage.vue"),
    },
    {
      path: "/employee/entry-interview",
      name: "hr-route-entry-interview-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Entry Interview",
        icon: "groups",
        title: "Entry Interview",
        MenuCode: "200300",
      },
      component: () => import("pages/IndexPage.vue"),
    },
  ],
};
