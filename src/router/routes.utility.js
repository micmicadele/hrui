export const utility = {
  utility_routes: [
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
  ],
};
