import { library } from "./routes.library";
import { tasks } from "./routes.tasks";
import { utility } from "./routes.utility";
import { employees } from "./routes.employee";
import { reports } from "./routes.reports";
const routes = [
  {
    path: "/",
    component: () => import("layouts/MainLayout.vue"),
    children: [{ path: "", component: () => import("pages/IndexPage.vue") }],
  },

  {
    path: "/page",
    name: "hr-route",
    component: () => import("layouts/MainLayout.vue"),

    meta: {
      requiresAuth: true,
    },

    children: [
      {
        path: "/login/:empid",
        name: "hr-login-index",

        meta: {
          requiresAuth: true,
          show: false,
          title: "Welcome",
        },
        component: () => import("pages/EntryPage.vue"),
      },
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
          MenuCode: "100",
        },
        component: () => import("pages/IndexPage.vue"),
      },
      // EMPLOYEES
      ...(employees.employee_routes ?? []),
      // REPORT
      ...(reports.reports_dashboard ?? []),
      // TASKS
      ...(tasks.tasks_routes ?? []),
      // UTILITY
      ...(utility.utility_routes ?? []),
      // LIBRARY
      ...(library.library_routes ?? []),
      // UAC
      {
        path: "/uac/menu-creator",
        name: "hr-route-menu-creator-dashboard",
        meta: {
          requiresAuth: true,
          groupName: "Others",
          show: true,
          linkLabel: "UAC",
          icon: "admin_panel_settings",
          title: "Menu Creator",
          MenuCode: "700",
        },
        component: () => import("pages/UAC/MenuCreator/MenuCreatorPage.vue"),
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
