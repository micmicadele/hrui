export const employees = {
  employee_routes: [
    {
      path: "/employee/information",
      name: "hr-route-employee-info-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Information Sheet",
        icon: "groups",
        title: "Employee Information",
        MenuCode: "200000",
      },
      component: () => import("pages/Employee/InfoSheet/InfoSheetPage.vue"),
    },
    {
      path: "/employee/information-new",
      name: "hr-route-employee-info-add",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Employee Information",
      },
      component: () => import("pages/Employee/InfoSheet/InfoSheetAdd.vue"),
    },
    {
      path: "/employee/information-edit/:empid",
      name: "hr-route-employee-info-edit",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Employee Information",
      },
      component: () => import("pages/Employee/InfoSheet/InfoSheetEdit.vue"),
    },
    {
      path: "/employee/information/records/:empid",
      name: "hr-route-employee-info-records-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Records",
      },
      component: () =>
        import("pages/Employee/InfoSheet/Records/RecordsPage.vue"),
    },
    {
      path: "/employee/information/records-add/:empid",
      name: "hr-route-employee-info-records-add",
      meta: {
        requiresAuth: false,
        show: false,
        title: "New Records",
      },
      component: () =>
        import("pages/Employee/InfoSheet/Records/RecordsAdd.vue"),
    },
    // awards
    {
      path: "/employee/information/awards-and-recognition/:empid",
      name: "hr-route-employee-info-awards-and-recognition",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Awards and Recognition",
      },
      component: () =>
        import(
          "pages/Employee/InfoSheet/AwardsAndRecognition/AwardsAndRecognitionPage.vue"
        ),
    },
    {
      path: "/employee/information/awards-and-recognition-add/:empid",
      name: "hr-route-employee-info-awards-and-recognition-add",
      meta: {
        requiresAuth: false,
        show: false,
        title: "New Awards and Recognition",
      },
      component: () =>
        import(
          "pages/Employee/InfoSheet/AwardsAndRecognition/AwardsAndRecognitionAdd.vue"
        ),
    },
    // COE
    {
      path: "/employee/coe",
      name: "hr-route-coe-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "COE",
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
      component: () =>
        import("pages/Employee/SuspensionEntry/SuspensionPage.vue"),
    },
    {
      path: "/employee/suspension-unrendered-dashboard",
      name: "hr-route-suspension-unrendered-dashboard",
      meta: {
        requiresAuth: true,
        show: false,
        groupName: "Employee",
        title: "Unrendered Suspensions Monitoring",
      },
      component: () =>
        import("pages/Employee/SuspensionEntry/SuspensionUnrenderedPage.vue"),
    },
    {
      path: "/employee/suspension-add",
      name: "hr-route-suspension-add",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: false,
        title: "Suspension Entry",
      },
      component: () =>
        import("pages/Employee/SuspensionEntry/SuspensionAdd.vue"),
    },
    //Entry Interview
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
      component: () =>
        import("pages/Employee/EntryInterview/EntryInterviewPage.vue"),
    },
    {
      path: "/employee/entry-interview-add",
      name: "hr-route-entry-interview-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Entry Interview",
      },
      component: () =>
        import("pages/Employee/EntryInterview/EntryInterviewAdd.vue"),
    },
    {
      path: "/employee/entry-interview/:headid/:empid",
      name: "hr-route-entry-interview",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Entry Interview",
      },
      component: () =>
        import(
          "pages/Employee/EntryInterview/InterviewForm/EntryInterview.vue"
        ),
    },
    {
      path: "/employee/entry-interview-manual/:headid/:empid",
      name: "hr-route-entry-interview-manual",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Entry Interview",
      },
      component: () =>
        import(
          "pages/Employee/EntryInterview/InterviewForm/ManualEntryInterview.vue"
        ),
    },
    //Exit Interview
    {
      path: "/employee/exit-interview",
      name: "hr-route-exit-interview-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Exit Interview",
        icon: "groups",
        title: "Exit Interview",
        MenuCode: "200400",
      },
      component: () =>
        import("pages/Employee/ExitInterview/ExitInterviewPage.vue"),
    },
    {
      path: "/employee/exit-interview/:headid/:empid",
      name: "hr-route-exit-interview",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Exit Interview",
      },
      component: () =>
        import("pages/Employee/ExitInterview/InterviewForm/ExitInterview.vue"),
    },
    {
      path: "/employee/exit-interview-manual/:headid/:empid",
      name: "hr-route-exit-interview-manual",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Exit Interview",
      },
      component: () =>
        import(
          "pages/Employee/ExitInterview/InterviewForm/ManualExitInterview.vue"
        ),
    },
    //employee status
    {
      path: "/employee/employee-status",
      name: "hr-route-employee-status-dashboard",
      meta: {
        requiresAuth: false,
        groupName: "Employee",
        show: true,
        linkLabel: "Status",
        icon: "groups",
        title: "Employee Status Monitoring",
        MenuCode: "200500",
      },
      component: () =>
        import("pages/Employee/EmployeeStatus/EmpStatusPage.vue"),
    },
    {
      path: "/employee/employee-status-add",
      name: "hr-route-employee-status-add",
      meta: {
        requiresAuth: false,
        groupName: "Employee",
        show: false,
        title: "New Employee Status",
      },
      component: () => import("pages/Employee/EmployeeStatus/EmpStatusAdd.vue"),
    },
    {
      path: "/employee/employee-status/:id",
      name: "hr-route-employee-status-edit",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Edit Employee Status",
      },
      component: () =>
        import("pages/Employee/EmployeeStatus/EmpStatusEdit.vue"),
    },
    //salary entry
    {
      path: "/employee/employee-salary-entry",
      name: "hr-route-employee-salary-entry-dashboard",
      meta: {
        requiresAuth: false,
        groupName: "Employee",
        show: true,
        linkLabel: "Salary Entry",
        icon: "groups",
        title: "Salary Entry",
        MenuCode: "200600",
      },
      component: () =>
        import("src/pages/Employee/SalaryEntry/SalaryEntryPage.vue"),
    },
    {
      path: "/employee/employee-salary-entry-edit/:id",
      name: "hr-route-employee-salary-entry-edit",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Salary Entry",
      },
      component: () =>
        import("src/pages/Employee/SalaryEntry/SalaryEntryEdit.vue"),
    },
    //tempo branch

    {
      path: "/employee/temporary-branch-assignment",
      name: "hr-route-temporary-branch-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Branch Assignment",
        icon: "groups",
        title: "Temporary Branch Assignment",
        MenuCode: "200700",
      },
      component: () =>
        import(
          "pages/Employee/TemporaryBranchAssignment/BranchAssignmentPage.vue"
        ),
    },
    {
      path: "/employee/temporary-branch-assignment",
      name: "hr-route-temporary-branch-add",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Temporary Branch Assignment",
      },
      component: () =>
        import(
          "pages/Employee/TemporaryBranchAssignment/BranchAssignmentAdd.vue"
        ),
    },
    {
      path: "/employee/temporary-branch-assignment/:id",
      name: "hr-route-temporary-branch-edit",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Temporary Branch Assignment",
      },
      component: () =>
        import(
          "pages/Employee/TemporaryBranchAssignment/BranchAssignmentEdit.vue"
        ),
    },
    // //da entry
    {
      path: "/employee/disciplinary-action",
      name: "hr-route-employee-disciplinary-action-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Disciplinary Action",
        icon: "groups",
        title: "Disciplinary Action",
        MenuCode: "200800",
      },
      component: () =>
        import("src/pages/Employee/DisciplinaryAction/DAPage.vue"),
    },
    {
      path: "/employee/employee-disciplinary-action-add",
      name: "hr-route-employee-disciplinary-action-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Disciplinary Action",
      },
      component: () =>
        import("src/pages/Employee/DisciplinaryAction/DAAdd.vue"),
    },
    {
      path: "/employee/employee-disciplinary-action-edit/:id",
      name: "hr-route-employee-disciplinary-action-edit",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Disciplinary Action",
      },
      component: () =>
        import("src/pages/Employee/DisciplinaryAction/DAEdit.vue"),
    },

    //cert
    {
      path: "/employee/certificates",
      name: "hr-route-certificates-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Certificates",
        icon: "groups",
        title: "Certificates",
        MenuCode: "200900",
      },
      component: () => import("pages/Employee/Certificate/CertificatePage.vue"),
    },

    //training bond
    {
      path: "/employee/training-bond",
      name: "hr-route-employee-training-bond-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Training Bond",
        icon: "groups",
        title: "Training Bond",
        MenuCode: "201000",
      },
      component: () =>
        import("src/pages/Employee/TrainingBond/TrainingPage.vue"),
    },
    {
      path: "/employee/employee-training-bond-add",
      name: "hr-route-employee-training-bond-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Training Bond",
      },
      component: () =>
        import("src/pages/Employee/TrainingBond/TrainingAdd.vue"),
    },
    {
      path: "/employee/employee-training-bond-edit/:id",
      name: "hr-route-employee-training-bond-edit",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Training Bond",
      },
      component: () =>
        import("src/pages/Employee/TrainingBond/TrainingEdit.vue"),
    },

    // sched leave
    {
      path: "/employee/scheduled-leave",
      name: "hr-route-employee-scheduled-leave-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Scheduled Leave",
        icon: "groups",
        title: "Employee Scheduled Leave",
        MenuCode: "201100",
      },
      component: () =>
        import("pages/Employee/ScheduledLeave/SchedLeavePage.vue"),
    },
    {
      path: "/employee/scheduled-leave-add",
      name: "hr-route-employee-scheduled-leave-add",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Employee Scheduled Leave",
      },
      component: () =>
        import("pages/Employee/ScheduledLeave/SchedLeaveAdd.vue"),
    },
    // time logs
    {
      path: "/employee/dtr",
      name: "hr-route-employee-dtr-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Time Logs",
        icon: "groups",
        title: "Employee`s Daily Time Records",
        MenuCode: "201200",
      },
      component: () => import("pages/Employee/TimeLogs/FinalizedDTR.vue"),
    },
    //pro rate
    {
      path: "/employee/pro-rate",
      name: "hr-route-employee-pro-rate-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Pro Rated Salary",
        icon: "groups",
        title: "Employee Pro Rated Salary",
        MenuCode: "201300",
      },
      component: () => import("pages/Employee/ProRate/ProRatePage.vue"),
    },
    {
      path: "/employee/pro-rate-add",
      name: "hr-route-employee-pro-rate-add",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Employee Pro Rated Salary",
      },
      component: () => import("pages/Employee/ProRate/ProRateAdd.vue"),
    },
    {
      path: "/employee/pro-rate-edit/:id",
      name: "hr-route-employee-pro-rate-edit",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Employee Pro Rated Salary",
      },
      component: () => import("pages/Employee/ProRate/ProRateEdit.vue"),
    },
    //non reporting
    {
      path: "/employee/non-reporting",
      name: "hr-route-employee-non-reporting-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        linkLabel: "Non Reporting",
        icon: "groups",
        title: "Non Reporting Employees",
        MenuCode: "201400",
      },
      component: () =>
        import("pages/Employee/NonReporting/NonReportingPage.vue"),
    },
    {
      path: "/employee/non-reporting-add",
      name: "hr-route-employee-non-reporting-add",
      meta: {
        requiresAuth: false,
        show: false,
        title: "New Non Reporting Employee",
      },
      component: () =>
        import("pages/Employee/NonReporting/NonReportingAdd.vue"),
    },
    {
      path: "/employee/non-reporting/:id",
      name: "hr-route-employee-non-reporting-edit",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Edit Filed Non Reporting Employee",
      },
      component: () =>
        import("pages/Employee/NonReporting/NonReportingEdit.vue"),
    },

    //supporting
    {
      path: "/employee/leave-supporting-documents",
      name: "hr-route-employee-leave-supporting-documents-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Employee",
        show: true,
        icon: "groups",
        linkLabel: "Leave Supporting Documents",
        title: "Leave Supporting Documents",
        MenuCode: "201500",
      },
      component: () => import("pages/Employee/LVSuppDocs/LVSuppDocsPage.vue"),
    },
    {
      path: "/employee/leave-supporting-documents/new",
      name: "hr-route-employee-leave-supporting-documents-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Leave Supporting Documents",
        title: "Leave Supporting Documents Entry",
      },
      component: () => import("pages/Employee/LVSuppDocs/LVSuppDocsAdd.vue"),
    },
  ],
};
