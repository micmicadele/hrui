import { library } from "./routes.library";
import { tasks } from "./routes.tasks";
import { utility } from "./routes.utility";
import { employees } from "./routes.employee";
import { reports } from "./routes.reports";
import { others } from "./routes.others";
const routes = [
  {
    path: "/",
    component: () => import("layouts/MainLayout.vue"),
    children: [
      {
        path: "",
        name: "route-dashboard",
        component: () => import("pages/IndexPage.vue"),
      },
      {
        path: "/login/:empid",
        name: "route-login-index",

        meta: {
          show: false,
          title: "Welcome",
        },
        component: () => import("pages/EntryPage.vue"),
      },
    ],
  },

  // Employee number entry: outside MainLayout so layout components
  // (which reload when no employee id is stored) are not mounted here.
  {
    path: "/login",
    name: "route-login-empno",
    meta: {
      show: false,
      title: "Welcome",
    },
    component: () => import("pages/EmployeeNumberPage.vue"),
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

      // CPMC
      {
        path: "/utilities/upload-excel",
        name: "Upload Excel Data",
        meta: {
          requiresAuth: true,
          groupName: "Others",
          show: true,
          linkLabel: "Upload Excel Data",
          icon: "admin_panel_settings",
          title: "Upload Excel Data",
          MenuCode: "700100",
        },
        component: () => import("pages/Tasks/UploadExcel/UploadExcelPage.vue"),
      },

      //Others
      ...(others.others_routes ?? []),
    ],
  },

  //open route for interns
  {
    path: "/open-routes/ape-entry/public",
    name: "route-ape-entry-public-index",
    meta: {
      show: false,
      title: "APE Entry Form",
    },
    component: () => import("pages/Tasks/APE/Util/APEAdd.vue"),
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: "/:catchAll(.*)*",
    component: () => import("pages/ErrorNotFound.vue"),
  },
];

export default routes;
