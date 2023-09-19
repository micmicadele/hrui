const routes = [
  {
    path: "/login/:id",
    component: () => import("pages/EntryPage.vue"),
  },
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
      // DEPARTMENT
      // PAYROLL
      // REPORT
      {
        path: "/reports/leave-ledger",
        name: "hr-route-leave-ledger-dashboard",
        meta: {
          requiresAuth: true,
          groupName: "Reports",
          show: true,
          linkLabel: "Leave Ledger",
          icon: "inventory_2",
          title: "Leave Ledger",
          MenuCode: "500100",
        },
        component: () => import("pages/IndexPage.vue"),
      },
      {
        path: "/reports/certificates",
        name: "hr-route-certificates-dashboard",
        meta: {
          requiresAuth: true,
          groupName: "Reports",
          show: true,
          linkLabel: "Certificates",
          icon: "inventory_2",
          title: "Certificates",
          MenuCode: "500200",
        },
        component: () => import("pages/IndexPage.vue"),
      },
      // TASKS
      {
        path: "/tasks/schedule",
        name: "hr-route-schedule-dashboard",
        meta: {
          requiresAuth: true,
          groupName: "Tasks",
          show: true,
          linkLabel: "Schedule",
          icon: "assignment_ind",
          title: "Schedule",
          MenuCode: "600100",
        },
        component: () => import("pages/IndexPage.vue"),
      },
      // MRF
      {
        path: "/tasks/manpower-request",
        name: "hr-route-manpower-request-dashboard",
        meta: {
          requiresAuth: true,
          groupName: "Tasks",
          show: true,
          linkLabel: "Manpower Request",
          icon: "assignment_ind",
          title: "Manpower Request",
          MenuCode: "600200",
        },
        component: () => import("pages/Tasks/MRF/MRFPage.vue"),
      },
      {
        path: "/tasks/manpower-request-add",
        name: "hr-route-manpower-request-add",
        meta: {
          requiresAuth: true,
          groupName: "Tasks",
          show: false,
          linkLabel: "Manpower Request",
          icon: "assignment_ind",
          title: "Manpower Request",
        },
        component: () => import("pages/Tasks/MRF/MRFAdd.vue"),
      },
      {
        path: "/tasks/manpower-request-edit/:id",
        name: "hr-route-manpower-request-edit",
        meta: {
          requiresAuth: true,
          groupName: "Tasks",
          show: false,
          linkLabel: "Manpower Request",
          icon: "assignment_ind",
          title: "Manpower Request",
        },
        component: () => import("pages/Tasks/MRF/MRFEdit.vue"),
      },
      // APPLICANT MONITORING
      {
        path: "/tasks/applicant-monitoring/:mrfid",
        name: "hr-route-applicant-monitoring-dashboard",
        meta: {
          requiresAuth: true,
          groupName: "Tasks",
          show: false,
          linkLabel: "Applicant Monitoring",
          icon: "assignment_ind",
          title: "Applicant Monitoring",
        },
        component: () =>
          import("pages/Tasks/ApplicantMonitoring/ApplicantPage.vue"),
      },
      {
        path: "/tasks/applicant-monitoring/:mrfid",
        name: "hr-route-applicant-monitoring-add",
        meta: {
          requiresAuth: true,
          groupName: "Tasks",
          show: false,
          linkLabel: "Applicant Monitoring",
          icon: "assignment_ind",
          title: "Applicant Monitoring",
        },
        component: () =>
          import("pages/Tasks/ApplicantMonitoring/ApplicantAdd.vue"),
      },
      {
        path: "/tasks/applicant-monitoring/:mrfid/edit/:id",
        name: "hr-route-applicant-monitoring-edit",
        meta: {
          requiresAuth: true,
          groupName: "Tasks",
          show: false,
          linkLabel: "Applicant Monitoring",
          icon: "assignment_ind",
          title: "Applicant Monitoring",
        },
        component: () =>
          import("pages/Tasks/ApplicantMonitoring/ApplicantEdit.vue"),
      },
      // CFE
      {
        path: "/tasks/calamity-fund",
        name: "hr-route-calamity-fund-dashboard",
        meta: {
          requiresAuth: true,
          groupName: "Tasks",
          show: true,
          linkLabel: "Calamity Fund Dismemberment",
          icon: "assignment_ind",
          title: "Calamity Fund Dismemberment",
          MenuCode: "600400",
        },
        component: () => import("pages/IndexPage.vue"),
      },
      {
        path: "/tasks/ape-result",
        name: "hr-route-ape-result-dashboard",
        meta: {
          requiresAuth: true,
          groupName: "Tasks",
          show: true,
          linkLabel: "APE Results Encoding",
          icon: "assignment_ind",
          title: "APE Results Encoding",
          MenuCode: "600600",
        },
        component: () => import("pages/IndexPage.vue"),
      },
      {
        path: "/tasks/acknowledgement-letter",
        name: "hr-route-acknowledgement-letter-dashboard",
        meta: {
          requiresAuth: true,
          groupName: "Tasks",
          show: true,
          linkLabel: "Acknowledgement Letter",
          icon: "assignment_ind",
          title: "Acknowledgement Letter",
          MenuCode: "600700",
        },
        component: () => import("pages/IndexPage.vue"),
      },
      {
        path: "/tasks/skip-level",
        name: "hr-route-skip-level-dashboard",
        meta: {
          requiresAuth: true,
          groupName: "Tasks",
          show: true,
          linkLabel: "Skip Level",
          icon: "assignment_ind",
          title: "Skip Level Assessment",
          MenuCode: "600800",
        },
        component: () => import("pages/Tasks/SkipLevel/SkipLevelPage.vue"),
      },
      {
        path: "/tasks/skip-level-add",
        name: "hr-route-skip-level-add",
        meta: {
          requiresAuth: true,
          show: false,
          linkLabel: "Skip Level",
          title: "Skip Level Assessment",
        },
        component: () => import("pages/Tasks/SkipLevel/SkipLevelAdd.vue"),
      },
      // UTILITY
      // ATTENDANCE
      {
        path: "/utilities/attendance-summary",
        name: "hr-route-attendance-summary-dashboard",
        meta: {
          requiresAuth: true,
          groupName: "Utility",
          show: true,
          linkLabel: "Extraction of Attendance",
          icon: "folder_special",
          title: "Extraction of  Attendance",
          MenuCode: "800100",
        },
        component: () =>
          import("pages/Utility/ExtractionOfAttendance/AttendancePage.vue"),
      },
      {
        path: "/utilities/attendance-extraction",
        name: "hr-route-attendance-extraction",
        meta: {
          requiresAuth: true,
          show: false,
          linkLabel: "Extraction of Attendance",
          title: "Extraction of Attendance",
        },
        component: () =>
          import("pages/Utility/ExtractionOfAttendance/AttendanceExtract.vue"),
      },
      // LIBRARY
      // HOLIDAY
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
