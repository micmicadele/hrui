export const tasks = {
  tasks_routes: [
    {
      path: "/tasks/staff-scheduling",
      name: "hr-route-staff-scheduling-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Staff Scheduling",
        icon: "assignment_ind",
        title: "Staff Scheduling",
        MenuCode: "600100",
      },
      component: () =>
        import("pages/Tasks/StaffScheduling/StaffSchedulingPage.vue"),
    },
    {
      path: "/tasks/staff-scheduling-add",
      name: "hr-route-staff-scheduling-add",
      meta: {
        requiresAuth: true,
        show: false,
        icon: "assignment_ind",
        title: "Staff Scheduling",
      },
      component: () =>
        import("pages/Tasks/StaffScheduling/StaffSchedulingAdd.vue"),
    },
    {
      path: "/tasks/staff-scheduling-edit/:id",
      name: "hr-route-staff-scheduling-edit",
      meta: {
        requiresAuth: true,
        show: false,
        icon: "assignment_ind",
        title: "Staff Scheduling",
      },
      component: () =>
        import("pages/Tasks/StaffScheduling/StaffSchedulingEdit.vue"),
    },
    // MRF
    {
      path: "/tasks/manpower-request",
      name: "hr-route-manpower-request-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "MRF",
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
      path: "/tasks/applicant-monitoring/:mrfid/edit/:id/:empid",
      name: "hr-route-applicant-monitoring-edit",
      meta: {
        requiresAuth: false,
        groupName: "Tasks",
        show: false,
        linkLabel: "Applicant Monitoring",
        icon: "assignment_ind",
        title: "Applicant Monitoring",
      },
      component: () =>
        import("pages/Tasks/ApplicantMonitoring/ApplicantEdit.vue"),
    },
    {
      path: "/tasks/applicant-monitoring/pending-interviews/:empid",
      name: "hr-route-applicant-monitoring-pending-interviews",
      meta: {
        requiresAuth: false,
        groupName: "Tasks",
        show: false,
        icon: "assignment_ind",
        title: "Pending Interviews (Job Applicants)",
      },
      component: () =>
        import(
          "pages/Tasks/ApplicantMonitoring/InterviewStatus/PendingInterviews.vue"
        ),
    },
    // CFD
    {
      path: "/tasks/calamity-fund",
      name: "hr-route-calamity-fund-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Calamity Fund",
        icon: "assignment_ind",
        title: "Employee Calamity Fund",
        MenuCode: "600400",
      },
      component: () => import("pages/Tasks/CFD/CFDPage.vue"),
    },
    {
      path: "/tasks/calamity-fund/add",
      name: "hr-route-calamity-fund-add",
      meta: {
        requiresAuth: true,
        show: true,
        title: "Calamity Fund Dismemberment",
      },
      component: () => import("pages/Tasks/CFD/CFDAdd.vue"),
    },
    {
      path: "/tasks/calamity-fund/enrollment/add",
      name: "hr-route-calamity-fund-enrollment-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Calamity Fund Enrollment",
      },
      component: () => import("pages/Tasks/CFD/EnrollmentAdd.vue"),
    },
    {
      path: "/tasks/calamity-fund/enrollment/view/:id",
      name: "hr-route-calamity-fund-enrollment-view",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Calamity Fund Enrollment",
      },
      component: () => import("pages/Tasks/CFD/EnrollmentView.vue"),
    },
    {
      path: "/tasks/calamity-fund/enrollment/update/:empid",
      name: "hr-route-calamity-fund-enrollment-update",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Update Address / Home Photos",
      },
      component: () => import("pages/Tasks/CFD/EnrollmentUpdate.vue"),
    },
    //APE
    {
      path: "/tasks/ape-result",
      name: "hr-route-ape-result-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "APE",
        icon: "assignment_ind",
        title: "APE Results Encoding",
        MenuCode: "600600",
      },
      component: () => import("pages/Tasks/APE/APEPage.vue"),
    },
    {
      path: "/tasks/ape-result/add",
      name: "hr-route-ape-result-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "APE Results Encoding",
      },
      component: () => import("pages/Tasks/APE/APEAdd.vue"),
    },
    {
      path: "/tasks/ape-result/edit/:id",
      name: "hr-route-ape-result-edit",
      meta: {
        requiresAuth: true,
        show: false,
        title: "APE Results Encoding",
      },
      component: () => import("pages/Tasks/APE/APEEdit.vue"),
    },
    //AL
    {
      path: "/tasks/acknowledgement-letter",
      name: "hr-route-acknowledgement-letter-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "AL",
        icon: "assignment_ind",
        title: "Acknowledgement Letter",
        MenuCode: "600700",
      },
      component: () => import("pages/Tasks/AcknowledgementLetter/ALPage.vue"),
    },

    //SKIP LEVEL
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
        title: "Skip Level Assessment",
      },
      component: () => import("pages/Tasks/SkipLevel/SkipLevelAdd.vue"),
    },
    {
      path: "/tasks/skip-level-evaluator/:headid",
      name: "hr-route-skip-level-evaluator-dashboard",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Evaluators",
      },
      component: () =>
        import("pages/Tasks/SkipLevel/Evaluators/EvaluatorPage.vue"),
    },
    {
      path: "/tasks/skip-level-assessment/:headid/:empid",
      name: "hr-route-skip-level-assessment",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Assessment",
      },
      component: () =>
        import("pages/Tasks/SkipLevel/Evaluators/EvaluatorAssessment.vue"),
    },
    //Staff to Supervisor
    {
      path: "/tasks/staff-to-supervisor",
      name: "hr-route-staff-to-supervisor-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Staff to Supervisor",
        icon: "assignment_ind",
        title: "Staff to Supervisor",
        MenuCode: "600900",
      },
      component: () => import("pages/Tasks/StaffToSup/StaffToSupPage.vue"),
    },
    {
      path: "/tasks/staff-to-supervisor-add",
      name: "hr-route-staff-to-supervisor-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Staff to Supervisor",
      },
      component: () => import("pages/Tasks/StaffToSup/StaffToSupAdd.vue"),
    },
    {
      path: "/tasks/staff-to-supervisor-evaluator/:headid",
      name: "hr-route-staff-to-supervisor-evaluatee-dashboard",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Evaluators",
      },
      component: () =>
        import("pages/Tasks/StaffToSup/Evaluators/EvaluatorPage.vue"),
    },
    {
      path: "/tasks/staff-to-supervisor-assessment/:headid/:empid",
      name: "hr-route-staff-to-supervisor-assessment",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Assessment",
      },
      component: () =>
        import("pages/Tasks/StaffToSup/Evaluators/EvaluatorAssessment.vue"),
    },

    // New organizational chart creator (uses the existing org chart permission).
    {
      path: "/tasks/organizational-chart-v2",
      name: "hr-route-organizational-chart-v2",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Org Chart V2",
        icon: "assignment_ind",
        title: "Organizational Charts V2",
        MenuCode: "601000",
      },
      component: () =>
        import("pages/Tasks/OrganizationalChartV2/ChartDashboardPage.vue"),
    },
    {
      path: "/tasks/organizational-chart-v2/add",
      name: "hr-route-organizational-chart-v2-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Create Organizational Chart",
        MenuCode: "601000",
      },
      component: () =>
        import("pages/Tasks/OrganizationalChartV2/ChartCreatePage.vue"),
    },
    {
      path: "/tasks/organizational-chart-v2/edit/:id",
      name: "hr-route-organizational-chart-v2-edit",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Edit Organizational Chart",
        MenuCode: "601000",
      },
      component: () =>
        import("pages/Tasks/OrganizationalChartV2/ChartCreatePage.vue"),
    },
    //org chart
    {
      path: "/tasks/organizational-chart",
      name: "hr-route-organizational-chart-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Org Chart",
        icon: "assignment_ind",
        title: "Organizational Chart",
        MenuCode: "601000",
      },
      component: () => import("pages/Tasks/OrganizationalChart/ChartPage.vue"),
    },
    {
      path: "/tasks/organizational-chart/add",
      name: "hr-route-organizational-chart-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Organizational Chart",
      },
      component: () => import("pages/Tasks/OrganizationalChart/ChartEntry.vue"),
    },
    {
      path: "/tasks/organizational-chart/:id",
      name: "hr-route-organizational-chart-edit",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Organizational Chart",
      },
      component: () => import("pages/Tasks/OrganizationalChart/ChartEdit.vue"),
    },

    //training
    {
      path: "/tasks/training-and-evaluation",
      name: "hr-route-training-and-evaluation-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Trainings",
        icon: "assignment_ind",
        title: "Trainings",
        MenuCode: "601100",
      },
      component: () =>
        import("pages/Tasks/TrainingAndEvaluation/TrainingAndEvalPage.vue"),
    },
    {
      path: "/tasks/training-and-evaluation-add",
      name: "hr-route-training-and-evaluation-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Trainings",
      },
      component: () =>
        import("pages/Tasks/TrainingAndEvaluation/TrainingAndEvalAdd.vue"),
    },
    {
      path: "/tasks/training-and-evaluation/:eventid",
      name: "hr-route-training-and-evaluation-edit",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Trainings",
      },
      component: () =>
        import("pages/Tasks/TrainingAndEvaluation/TrainingAndEvalEdit.vue"),
    },
    {
      path: "/tasks/training-and-evaluation-evaluator/:eventid",
      name: "hr-route-training-and-evaluation-evaluator-dashboard",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Training Evaluation",
      },
      component: () =>
        import(
          "pages/Tasks/TrainingAndEvaluation/Evaluators/EvaluatorPage.vue"
        ),
    },
    {
      path: "/tasks/training-and-evaluation-assessment/:eventid/:empid",
      name: "hr-route-training-and-evaluation-assessment",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Feedback Form",
      },
      component: () =>
        import(
          "pages/Tasks/TrainingAndEvaluation/Evaluators/EvaluatorAssessment.vue"
        ),
    },

    //9box to tool
    {
      path: "/tasks/9-box-tool",
      name: "hr-route-9-box-tool-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "9 Box Tool",
        icon: "assignment_ind",
        title: "9 Box Tool",
        MenuCode: "601200",
      },
      component: () => import("pages/Tasks/9BoxTool/9BoxToolPage.vue"),
    },
    {
      path: "/tasks/9-box-tool-add",
      name: "hr-route-9-box-tool-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "9 Box Tool",
      },
      component: () => import("pages/Tasks/9BoxTool/9BoxToolAdd.vue"),
    },
    {
      path: "/tasks/9-box-tool-evaluator/:headid/:evaluator",
      name: "hr-route-9-box-tool-evaluatee-dashboard",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Staff to be Evaluated",
      },
      component: () =>
        import("pages/Tasks/9BoxTool/Evaluators/EvaluatorPage.vue"),
    },
    {
      path: "/tasks/9-box-tool-assessment/:headid/:empid",
      name: "hr-route-9-box-tool-assessment",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Assessment",
      },
      component: () =>
        import("pages/Tasks/9BoxTool/Evaluators/EvaluatorAssessment.vue"),
    },

    // Skeletal Schedule
    {
      path: "/tasks/skeletal-schedule",
      name: "hr-route-skeletal-schedule-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Skeletal",
        icon: "assignment_ind",
        title: "Skeletal Schedule",
        MenuCode: "601300",
      },
      component: () => import("pages/Tasks/SkeletalSchedule/SkeletalPage.vue"),
    },
    {
      path: "/tasks/skeletal-schedule/add/:brcode",
      name: "hr-route-skeletal-schedule-add",
      meta: {
        requiresAuth: true,
        show: true,
        title: "Skeletal Schedule",
      },
      component: () => import("pages/Tasks/SkeletalSchedule/SkeletalAdd.vue"),
    },

    //payroll adjustment
    {
      path: "/tasks/payroll-adjustment",
      name: "hr-route-payroll-adjustment-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Payroll Adjustment",
        icon: "assignment_ind",
        title: "Payroll Adjustment",
        MenuCode: "601400",
      },
      component: () =>
        import("pages/Tasks/PayrollAdjustment/AdjustmentPage.vue"),
    },

    {
      path: "/tasks/payroll-adjustment/:empid",
      name: "hr-route-payroll-adjustment-new",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        title: "Payroll Adjustment Entry",
      },
      component: () =>
        import("pages/Tasks/PayrollAdjustment/AdjustmentEntry.vue"),
    },

    {
      path: "/tasks/payroll-adjustment/:empid/:adjid",
      name: "hr-route-payroll-adjustment-edit",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        title: "Payroll Adjustment Edit",
      },
      component: () =>
        import("pages/Tasks/PayrollAdjustment/AdjustmentEdit.vue"),
    },

    //approver enrollment
    {
      path: "/tasks/approval-enrollment",
      name: "hr-route-approval-enrollment-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Approver Enrollment",
        icon: "assignment_ind",
        title: "Enrollment of Approvers",
        MenuCode: "601500",
      },
      component: () =>
        import("pages/Tasks/ApproverEnrollment/ApproverEnrollmentAdd.vue"),
    },
    //work sus

    {
      path: "/tasks/work-suspension",
      name: "hr-route-work-suspension-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Work Suspension",
        icon: "assignment_ind",
        title: "Work Suspension Profiling",
        MenuCode: "601600",
      },
      component: () => import("pages/Tasks/WorkSuspension/WorkSusPage.vue"),
    },
    {
      path: "/tasks/work-suspension-profiling",
      name: "hr-route-work-suspension-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Work Suspension",
        title: "Work Suspension Profiling",
      },
      component: () => import("pages/Tasks/WorkSuspension/WorkSusAdd.vue"),
    },
    {
      path: "/tasks/work-suspension-profiling/:id",
      name: "hr-route-work-suspension-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Work Suspension",
        title: "Work Suspension Profiling",
      },
      component: () => import("pages/Tasks/WorkSuspension/WorkSusEdit.vue"),
    },
    //event
    {
      path: "/tasks/event-evaluation",
      name: "hr-route-event-evaluation-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Events",
        icon: "assignment_ind",
        title: "Events",
        MenuCode: "601700",
      },
      component: () => import("pages/Tasks/EventEvaluation/EventEvalPage.vue"),
    },
    {
      path: "/tasks/event-evaluation-add",
      name: "hr-route-event-evaluation-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Events",
      },
      component: () => import("pages/Tasks/EventEvaluation/EventEvalAdd.vue"),
    },
    {
      path: "/tasks/event-evaluation/:eventid",
      name: "hr-route-event-evaluation-edit",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Events",
      },
      component: () => import("pages/Tasks/EventEvaluation/EventEvalEdit.vue"),
    },
    {
      path: "/tasks/event-evaluation-evaluator/:eventid",
      name: "hr-route-event-evaluation-evaluator-dashboard",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Event Evaluation",
      },
      component: () =>
        import("pages/Tasks/EventEvaluation/Evaluators/EvaluatorPage.vue"),
    },
    {
      path: "/tasks/event-evaluation-assessment/:eventid/:empid",
      name: "hr-route-event-evaluation-assessment",
      meta: {
        requiresAuth: false,
        show: false,
        title: "Feedback Form",
      },
      component: () =>
        import(
          "pages/Tasks/EventEvaluation/Evaluators/EvaluatorAssessment.vue"
        ),
    },
    //evaluation-monitoring
    {
      path: "/tasks/evaluation-monitoring",
      name: "hr-route-evaluation-monitoring-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Evaluation Monitoring",
        icon: "assignment_ind",
        title: "Evaluation Monitoring",
        MenuCode: "601800",
      },
      component: () =>
        import("pages/Tasks/EmployeeEvaluation/EmployeeEvalPage.vue"),
    },
    {
      path: "/tasks/evaluation-monitoring/recopy",
      name: "hr-route-evaluation-monitoring-recopy",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: false,
        title: "Performance Evaluation",
      },
      component: () =>
        import("pages/Tasks/EmployeeEvaluation/RecopyEvaluationPage.vue"),
    },
    {
      path: "/tasks/evaluation-monitoring/page/:empid",
      name: "hr-route-evaluation-monitoring-form",
      meta: {
        requiresAuth: false,
        groupName: "Tasks",
        show: false,
        title: "Pending Evaluations for Assessment",
      },
      component: () =>
        import("pages/Tasks/EmployeeEvaluation/EvaluationAssessmentList.vue"),
    },
    {
      path: "/tasks/evaluation-monitoring/form/:id",
      name: "hr-route-evaluation-monitoring-form-view",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: false,
        title: "Performance Evaluation Form",
      },
      component: () =>
        import("pages/Tasks/EmployeeEvaluation/EvaluationFormPage.vue"),
    },
    {
      path: "/tasks/evaluation-monitoring/manual/:id",
      name: "hr-route-manual-evaluation-form",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: false,
        title: "Manual Evaluation",
      },
      component: () =>
        import("pages/Tasks/EmployeeEvaluation/EvaluationFormPage.vue"),
    },
    //early dismissal
    {
      path: "/tasks/early-dismissal",
      name: "hr-route-early-dismissal-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Early Dismissal",
        icon: "assignment_ind",
        title: "Early Dismissal Profiling",
        MenuCode: "601900",
      },
      component: () =>
        import("pages/Tasks/EarlyDismissal/EarlyDismissalPage.vue"),
    },
    {
      path: "/tasks/early-dismissal-profiling",
      name: "hr-route-early-dismissal-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Early Dismissal",
        title: "Early Dismissal Profiling",
      },
      component: () =>
        import("pages/Tasks/EarlyDismissal/EarlyDismissalAdd.vue"),
    },
    {
      path: "/tasks/early-dismissal-profiling/:id",
      name: "hr-route-early-dismissal-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "Early Dismissal",
        title: "Early Dismissal Profiling",
      },
      component: () =>
        import("pages/Tasks/EarlyDismissal/EarlyDismissalEdit.vue"),
    }, //el exemption

    {
      path: "/tasks/el-exemption",
      name: "hr-route-el-exemption-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "EL Exemption",
        icon: "assignment_ind",
        title: "EL Exemption",
        MenuCode: "602000",
      },
      component: () => import("pages/Tasks/ELExempt/ELExemptPage.vue"),
    },
    {
      path: "/tasks/el-exemption-profiling",
      name: "hr-route-el-exemption-add",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "EL Exemption",
        title: "EL Exemption Profiling",
      },
      component: () => import("pages/Tasks/ELExempt/ELExemptAdd.vue"),
    },
    {
      path: "/tasks/el-exemption-profiling/:id",
      name: "hr-route-el-exemption-edit",
      meta: {
        requiresAuth: true,
        show: false,
        linkLabel: "EL Exemption",
        title: "EL Exemption Profiling",
      },
      component: () => import("pages/Tasks/ELExempt/ELExemptEdit.vue"),
    },

    ///Time logs Extraction
    {
      path: "tasks/time-logs-extraction",
      name: "hr-route-time-logs-extraction",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Time Logs Extraction",
        icon: "assignment_ind",
        title: "Time Logs Extraction",
        MenuCode: "602100",
      },
      component: () =>
        import("pages/Tasks/TimeLogsExtraction/TLExtractionPage.vue"),
    },

    //Late Arrival Consideration
    {
      path: "/tasks/late-arrival-consideration",
      name: "hr-route-late-arrival-consideration-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Late Arrival",
        icon: "assignment_ind",
        title: "Late Arrival Consideration",
        MenuCode: "602200",
      },
      component: () => import("pages/Tasks/LateArrival/LateArrivalPage.vue"),
    },
    {
      path: "/tasks/late-arrival-consideration/add",
      name: "hr-route-late-arrival-consideration-add",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Late Arrival Consideration",
      },
      component: () => import("pages/Tasks/LateArrival/LateArrivalAdd.vue"),
    },

    // Parental Leave Sharing
    {
      path: "/tasks/parental-leave-sharing",
      name: "hr-route-parental-leave-sharing-dashboard",
      meta: {
        requiresAuth: true,
        groupName: "Tasks",
        show: true,
        linkLabel: "Parental Leave Sharing",
        icon: "assignment_ind",
        title: "Parental Leave Sharing",
        MenuCode: "602300",
      },
      component: () =>
        import("pages/Tasks/ParentalLeaveSharing/ParentalLeaveSharingPage.vue"),
    },
    {
      path: "/tasks/parental-leave-sharing-add",
      name: "hr-route-parental-leave-sharing-add",
      meta: {
        requiresAuth: true,
        show: false,

        title: "Parental Leave Sharing",
      },
      component: () =>
        import("pages/Tasks/ParentalLeaveSharing/ParentalLeaveSharingAdd.vue"),
    },
    {
      path: "/tasks/parental-leave-sharing-edit/:id",
      name: "hr-route-parental-leave-sharing-edit",
      meta: {
        requiresAuth: true,
        show: false,
        title: "Parental Leave Sharing",
      },
      component: () =>
        import("pages/Tasks/ParentalLeaveSharing/ParentalLeaveSharingEdit.vue"),
    },
  ],
};
