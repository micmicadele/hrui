const routes = [
  {
    path: "/",
    component: () => import("layouts/MainLayout.vue"),
    children: [{ path: "", component: () => import("pages/IndexPage.vue") }],
  },
  {
    path: "/hr",
    name: "hr-route",
    component: () => import("layouts/MainLayout.vue"),

    meta: {
      requiresAuth: true,
    },

    children: [
      {
        path: "/home",
        name: "hr-home-index",

        meta: {
          requiresAuth: true,
          groupName: "Dashboard",
          show: true,
          linkLabel: "Home",
          icon: "home",
          title: "Home",
          MenuCode: "000000",
        },
        component: () => import("pages/IndexPage.vue"),
      },
    ],
  },
  // Always leave this as last one,
  // but you can also remove it
  {
    path: "/:catchAll(.*)*",
    component: () => import("pages/ErrorNotFound.vue"),
  },
];

export default routes;
