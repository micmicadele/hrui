export const library = {
  library_routes: [
    {
      path: "/libraries/holiday",
      name: "hr-route-holiday-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Libraries",
        show: true,
        linkLabel: "Holiday Entry",
        icon: "event_available",
        title: "Holiday Entry",
        MenuCode: "900100",
      },
      component: () => import("pages/Libraries/Holiday/HolidayPage.vue"),
    },
    {
      path: "/libraries/holiday-profiling",
      name: "hr-route-holiday-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Holiday Entry",
        title: "Holiday Entry",
      },
      component: () => import("pages/Libraries/Holiday/HolidayAdd.vue"),
    },
  ],
};
