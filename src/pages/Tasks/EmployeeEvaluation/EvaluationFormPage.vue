<script setup>
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRoute, useRouter } from "vue-router";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useEvaluationMonitoringStore } from "src/stores/Tasks/EmployeeEvaluation/evaluation-monitoring-store";
import { useAsyncAction } from "src/composables/useAsyncAction";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const evaluationStore = useEvaluationMonitoringStore();
const { notifyError, notifySuccess } = useAsyncAction();
const hasHrAccess = Number(SessionStorage.getItem("is_hr") || 0) === 1;

const isManualEvaluationRoute = computed(
  () =>
    route.name === "hr-route-manual-evaluation-form" ||
    route.path.includes("/manual/") ||
    route.meta?.title === "Manual Evaluation"
);

const manualEvaluationUserId = computed(() =>
  String(loggedEmployeeId.value || "")
);

const manualEvaluationRequestConfig = computed(() =>
  isManualEvaluationRoute.value
    ? {
        params: {
          manual_evaluation: 1,
          bypass_forwardto: 1,
          bypass_employee_password: 1,
          skip_employee_password: 1,
          UserID: manualEvaluationUserId.value,
        },
      }
    : {}
);

const isNotificationRoute = computed(
  () =>
    route.name === "hr-route-evaluation-monitoring-form" &&
    Boolean(route.params.empid)
);

const notificationEmployeeId = computed(() =>
  isNotificationRoute.value ? route.params.empid : 0
);

const evaluationHeadId = computed(() =>
  route.query.view === "form"
    ? route.params.id || route.params.empid
    : route.params.id
);

const loginNotificationEmployee = () => {
  if (!isNotificationRoute.value || !notificationEmployeeId.value) {
    return;
  }

  sessionStorage.setItem("hr_emp_id", notificationEmployeeId.value);
  SessionStorage.set("auth-store", notificationEmployeeId.value);
};

const loading = ref(false);
const saving = ref(false);
const activeTab = ref("professional");
const passwordDialog = ref(false);
const employeePassword = ref("");
const evaluators = ref([]);
const activeEvaluatorSlot = ref(0);
const autosaveStatus = ref("saved");
const autosaveErrorMessage = ref("");
const autosaveInFlight = ref(false);
let autosaveTimer = null;
let autosaveQueued = false;

const form = reactive({
  head: {},
  professionalSkillSections: [],
  workAttributes: [],
  personalAttributes: [],
  evaluationRemarks: {
    strengths: "",
    weaknesses: "",
    recommendations: "",
    employmentAction: "",
  },
  employeeRemarks: {
    comments: "",
    suggestion: "",
    transfer: "",
    status: "",
  },
});

const validationMarks = reactive({
  professional: {},
  work: {},
  personal: {},
  employee: {},
});

const ratingOptions = [1, 2, 3, 4];
let professionalTempKey = 0;

const employmentActionOptionsByEvaluationType = [
  {
    types: ["2nd Month", "3rd Month", "5th Month"],
    options: [
      "For Continuation of Probationary Status",
      "For Regularization Status",
      "End of Contract",
    ],
  },
  {
    types: ["For Promotion", "Promotion"],
    options: ["For Extension of 3 Months", "Recommended for the Position"],
  },
];

const baseTabItems = [
  {
    name: "professional",
    label: "Professional Skills",
    icon: "engineering",
  },
  { name: "work", label: "Work Attributes", icon: "work" },
  { name: "personal", label: "Personal Attributes", icon: "person_search" },
  {
    name: "evaluation",
    label: "Evaluation Remarks",
    icon: "rate_review",
  },
  { name: "employee", label: "Employee Remarks", icon: "record_voice_over" },
];

const ratingGuide = [
  { value: "1", label: "Needs Improvement", color: "negative" },
  { value: "2", label: "Average", color: "warning" },
  { value: "3", label: "Above Average", color: "primary" },
  { value: "4", label: "Excellent", color: "positive" },
  { value: "NA", label: "Not Applicable", color: "grey-7" },
];

const ratingWeights = {
  1: 6.5,
  2: 7.5,
  3: 8.5,
  4: 10,
};

const professionalSkillWeight = 0.6;
const attributeWeight = 0.2;
const attributeMaxScore = 90;
const percentMultiplier = 100;

const professionalSkillRows = computed(() =>
  form.professionalSkillSections.flatMap((section) =>
    section.rows.map((row) => ({
      sectionTitle: section.title,
      ...row,
    }))
  )
);

const canEditProfessionalStructure = computed(() => !isFormReadOnly.value);

const hasEvaluatorRemarks = (evaluator) =>
  Boolean(
    evaluator?.strengths || evaluator?.weaknesses || evaluator?.recommendations
  );

const resolveActiveEvaluatorIndex = (
  rows = [],
  head = {},
  routeEmpid = 0,
  { ignoreForwardTo = false } = {}
) => {
  const routeEvaluatorId = Number(routeEmpid || 0);

  if (routeEvaluatorId > 0) {
    const routeIndex = rows.findIndex(
      (row) => Number(row.employee_id || 0) === routeEvaluatorId
    );

    if (routeIndex >= 0) {
      return routeIndex;
    }
  }

  const assignedEvaluatorIndexes = rows
    .map((row, index) => (Number(row.employee_id || 0) > 0 ? index : -1))
    .filter((index) => index >= 0);
  const firstAssignedIndex = assignedEvaluatorIndexes[0] ?? 0;
  const finalAssignedIndex = assignedEvaluatorIndexes.at(-1) ?? rows.length - 1;
  const isPosted =
    Number(head.is_posted ?? head.status ?? head.final ?? 0) === 1 ||
    head.is_posted === true;
  const forwardTo = Number(head.forward_to ?? head.forwardto ?? 0);

  if (ignoreForwardTo) {
    return firstAssignedIndex;
  }

  if (!ignoreForwardTo && isPosted && forwardTo === 0) {
    return finalAssignedIndex;
  }

  const loggedEmployeeId = Number(SessionStorage.getItem("auth-store") || 0);
  const loggedIndex = rows.findIndex(
    (row) => Number(row.employee_id || 0) === loggedEmployeeId
  );

  if (loggedIndex >= 0) {
    return loggedIndex;
  }

  const forwardIndex = rows.findIndex(
    (row) => Number(row.employee_id || 0) === Number(head.forward_to || 0)
  );

  if (forwardIndex >= 0) {
    return forwardIndex;
  }

  const emptyIndex = rows.findIndex((row) => !hasEvaluatorRemarks(row));

  return emptyIndex >= 0 ? emptyIndex : finalAssignedIndex;
};

const previousEvaluatorRemarks = computed(() =>
  evaluators.value
    .slice(0, activeEvaluatorSlot.value)
    .filter(hasEvaluatorRemarks)
);

const finalEvaluatorIndex = computed(() => {
  const assignedEvaluatorIndexes = evaluators.value
    .map((evaluator, index) =>
      Number(evaluator.employee_id || 0) > 0 ? index : -1
    )
    .filter((index) => index >= 0);

  return assignedEvaluatorIndexes.at(-1) ?? evaluators.value.length - 1;
});

const isFinalEvaluator = computed(
  () => Number(activeEvaluatorSlot.value) === finalEvaluatorIndex.value
);

const loggedEmployeeId = computed(() =>
  Number(
    SessionStorage.getItem("auth-store") || notificationEmployeeId.value || 0
  )
);

const thirdEvaluator = computed(
  () =>
    evaluators.value.find((evaluator) => Number(evaluator.slot) === 2) ||
    evaluators.value[2] ||
    {}
);

const isLoggedThirdEvaluator = computed(
  () =>
    Number(thirdEvaluator.value?.employee_id || 0) > 0 &&
    Number(thirdEvaluator.value?.employee_id || 0) === loggedEmployeeId.value
);

const roundScore = (value) => Number(Number(value || 0).toFixed(2));

const sumRatingWeights = (ratings = []) =>
  ratings.reduce(
    (total, rating) => total + (ratingWeights[Number(rating)] || 0),
    0
  );

const calculateProfessionalScore = (rows = []) => {
  const ratedRows = rows.filter((row) => !row.na);
  const scoreBase = ratedRows.length * 2 * 10;

  if (!scoreBase) {
    return 0;
  }

  const totalCode = roundScore(
    sumRatingWeights(ratedRows.flatMap((row) => [row.punctual, row.accuracy]))
  );
  const weightedScore = roundScore(totalCode * professionalSkillWeight);
  const scoreRatio = roundScore(weightedScore / scoreBase);

  return roundScore(scoreRatio * percentMultiplier);
};

const calculateAttributeScore = (rows = []) => {
  const total = roundScore(sumRatingWeights(rows.map((row) => row.accuracy)));
  const weightedScore = roundScore(total * attributeWeight);
  const scoreRatio = roundScore(weightedScore / attributeMaxScore);

  return roundScore(scoreRatio * percentMultiplier);
};

const normalizeEmploymentAction = (value) => {
  const action = String(value || "").trim();

  return action.toLowerCase() === "for extension of 3 months"
    ? "For Extension of 3 Months"
    : action;
};

const normalizeEvaluationType = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const currentEvaluationType = computed(
  () =>
    form.head.evaluation_type ||
    form.head.Type ||
    form.head.type ||
    form.head.EvaluationType ||
    ""
);

const employmentActionOptions = computed(() => {
  const type = normalizeEvaluationType(currentEvaluationType.value);
  const optionGroup = employmentActionOptionsByEvaluationType.find((group) =>
    group.types.some((item) => normalizeEvaluationType(item) === type)
  );

  return (optionGroup?.options || []).map((option) => ({
    label: option,
    value: option,
  }));
});

const shouldShowEmploymentAction = computed(
  () => employmentActionOptions.value.length > 0
);

const ratingScores = computed(() => {
  const professional = calculateProfessionalScore(professionalSkillRows.value);
  const work = calculateAttributeScore(form.workAttributes);
  const personal = calculateAttributeScore(form.personalAttributes);

  return {
    professional,
    work,
    personal,
    total: Math.min(roundScore(professional + work + personal), 100),
  };
});

const getTodayDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getNextAssignedEvaluatorId = () => {
  const nextEvaluator = evaluators.value
    .slice(Number(activeEvaluatorSlot.value) + 1)
    .find((evaluator) => Number(evaluator.employee_id || 0) > 0);

  return Number(nextEvaluator?.employee_id || 0);
};

const buildEvaluationWorkflowPayload = () => {
  const today = getTodayDateString();

  if (isFinalEvaluator.value) {
    return {
      ThirdEvaluateDate: today,
      third_evaluate_date: today,
      Final: 1,
      final: 1,
      forwardto: 0,
      forward_to: 0,
    };
  }

  const forwardto = getNextAssignedEvaluatorId();

  if (Number(activeEvaluatorSlot.value) === 0) {
    return {
      FirstEvaluateDate: today,
      first_evaluate_date: today,
      forwardto,
      forward_to: forwardto,
    };
  }

  return {
    SecondEvaluateDate: today,
    second_evaluate_date: today,
    forwardto,
    forward_to: forwardto,
  };
};

const tabItems = computed(() =>
  baseTabItems.filter(
    (tab) => tab.name !== "employee" || canViewEmployeeRemarks.value
  )
);

const getTabIndex = (tabName) =>
  tabItems.value.findIndex((tab) => tab.name === tabName);

const isEvaluationPosted = computed(() => {
  const value = form.head.is_posted ?? form.head.status ?? form.head.final ?? 0;

  return value === true || Number(value) === 1 || String(value).trim() === "1";
});

const currentForwardTo = computed(() =>
  Number(
    form.head.forward_to ??
      form.head.forwardto ??
      form.head.Forwardto ??
      form.head.ForwardTo ??
      0
  )
);

const isFinalReadOnlyEvaluation = computed(
  () => isEvaluationPosted.value && currentForwardTo.value === 0
);

const isCurrentUserForwardTo = computed(
  () =>
    currentForwardTo.value > 0 &&
    currentForwardTo.value === loggedEmployeeId.value
);

const isFormReadOnly = computed(
  () =>
    isEvaluationPosted.value ||
    (!isManualEvaluationRoute.value && !isCurrentUserForwardTo.value)
);

const canEditEmployeeRemarks = computed(
  () =>
    !isFormReadOnly.value &&
    (isManualEvaluationRoute.value || isLoggedThirdEvaluator.value)
);

const requiresEmployeePassword = computed(
  () =>
    canEditEmployeeRemarks.value &&
    !isManualEvaluationRoute.value &&
    route.meta?.title !== "Manual Evaluation"
);

const canViewEmployeeRemarks = computed(
  () =>
    isManualEvaluationRoute.value ||
    canEditEmployeeRemarks.value ||
    isFinalReadOnlyEvaluation.value
);

const autosaveIndicator = computed(() => {
  if (isEvaluationPosted.value) {
    return {
      color: "grey-7",
      icon: "lock",
      text: "Posted",
    };
  }

  if (isFormReadOnly.value) {
    return {
      color: "grey-7",
      icon: "visibility",
      text: "Read Only",
    };
  }

  if (autosaveStatus.value === "saving") {
    return {
      color: "primary",
      icon: "sync",
      text: "Saving...",
    };
  }

  if (autosaveStatus.value === "dirty") {
    return {
      color: "warning",
      icon: "edit",
      text: "Unsaved Changes",
    };
  }

  if (autosaveStatus.value === "error") {
    return {
      color: "negative",
      icon: "error_outline",
      text: autosaveErrorMessage.value || "Unsaved Changes",
    };
  }

  return {
    color: "positive",
    icon: "check_circle",
    text: "Changes Saved",
  };
});

const makeProfessionalClientKey = () =>
  `professional-${Date.now()}-${++professionalTempKey}`;

const buildProfessionalRow = (row = {}, { no = "", isParent = false } = {}) => {
  const uid = row.uid ? Number(row.uid) : null;
  const clientKey =
    row.client_key ||
    row.clientKey ||
    (!uid ? makeProfessionalClientKey() : "");

  return {
    uid,
    client_key: clientKey,
    rowKey: uid ? `professional-${uid}` : clientKey,
    no,
    attribute: row.attribute || row.title || "",
    punctual: Number(row.punctual || 0),
    accuracy: Number(row.accuracy || 0),
    na: Boolean(row.na),
    remarks:
      row.evaluatorremarks ??
      row.evaluator_remarks ??
      row.remarks ??
      row.Remarks ??
      "",
    isNew: !uid,
    isParent,
  };
};

const refreshProfessionalDisplayNumbers = () => {
  form.professionalSkillSections.forEach((section, index) => {
    section.ordinal = index + 1;
    section.displayNo = index + 1;

    if (!section.hasChildren && section.rows[0]) {
      section.rows[0].no = index + 1;
    }
  });
};

const buildProfessionalSections = (sections = []) =>
  sections.map((section, sectionIndex) => {
    const displayNo = sectionIndex + 1;
    const parent = buildProfessionalRow(section.parent || {}, {
      no: displayNo,
      isParent: true,
    });
    const rows = (section.children || [])
      .filter((row) => row?.uid || row?.attribute)
      .map((row) => buildProfessionalRow(row));
    const hasChildren = rows.length > 0;

    return {
      uid: parent.uid,
      client_key: parent.client_key,
      title: section.title || parent.attribute,
      ordinal: section.ordinal || displayNo,
      displayNo,
      hasChildren,
      parent,
      rows: hasChildren ? rows : [parent],
    };
  });

const buildAttributeRows = (rows = []) =>
  rows.map((row, index) => ({
    uid: row.uid,
    no: Number(row.ordinal || index + 1),
    attribute: row.attribute,
    punctual: Number(row.punctual || 0),
    accuracy: Number(row.accuracy || 0),
  }));

const professionalRowPayload = (row, ordinal, parent = null) => ({
  uid: row.uid || null,
  ...(row.uid ? {} : { client_key: row.client_key }),
  ...(parent?.uid ? { parent_uid: parent.uid } : {}),
  ...(!parent?.uid && parent?.client_key
    ? { parent_client_key: parent.client_key }
    : {}),
  attribute: String(row.attribute || "").trim(),
  title: String(row.attribute || "").trim(),
  ordinal,
  punctual: row.na ? 0 : row.punctual || 0,
  accuracy: row.na ? 0 : row.accuracy || 0,
  na: row.na,
  remarks: row.remarks || "",
  evaluatorremarks: row.remarks || "",
});

const hasProfessionalText = (row) =>
  Boolean(String(row?.attribute || "").trim());

const isProfessionalSectionReadyToSave = (section) => {
  if (!hasProfessionalText(section.parent || section.rows[0])) {
    return false;
  }

  if (!section.hasChildren) {
    return true;
  }

  return section.rows.some((row) => hasProfessionalText(row));
};

const buildProfessionalSkillPayload = () =>
  form.professionalSkillSections
    .map((section, index) => {
      const parent = section.parent || section.rows[0] || {};
      const children = section.hasChildren ? section.rows : [];

      if (!parent.uid && !isProfessionalSectionReadyToSave(section)) {
        return null;
      }

      return {
        ...professionalRowPayload(parent, index + 1),
        children: children
          .map((row, childIndex) =>
            professionalRowPayload(row, childIndex + 1, parent)
          )
          .filter((row) => row.uid || row.attribute),
      };
    })
    .filter((row) => row && (row.uid || row.attribute || row.children.length));

const hasTemporaryProfessionalSkills = () =>
  form.professionalSkillSections.some(
    (section) =>
      isProfessionalSectionReadyToSave(section) &&
      (!section.parent?.uid ||
        section.rows.some(
          (row) => !row.uid && String(row.attribute || "").trim()
        ))
  );

const applySavedProfessionalSkills = (professionalSkills = []) => {
  if (!Array.isArray(professionalSkills)) {
    return false;
  }

  form.professionalSkillSections =
    buildProfessionalSections(professionalSkills);
  return true;
};

const syncSavedProfessionalSkills = async () => {
  const response = await evaluationStore.getEvaluationForm(
    evaluationHeadId.value,
    notificationEmployeeId.value,
    manualEvaluationRequestConfig.value
  );

  applySavedProfessionalSkills(response.data?.professionalSkills || []);
};

const buildEvaluationPayload = () => {
  const employmentAction = shouldShowEmploymentAction.value
    ? normalizeEmploymentAction(form.evaluationRemarks.employmentAction)
    : "";
  const evaluationRemarks = {
    ...form.evaluationRemarks,
    employmentAction,
  };

  return {
    professionalSkills: buildProfessionalSkillPayload(),
    workAttributes: form.workAttributes.map((row) => ({
      uid: row.uid,
      punctual: row.punctual || 0,
      accuracy: row.accuracy || 0,
    })),
    personalAttributes: form.personalAttributes.map((row) => ({
      uid: row.uid,
      punctual: row.punctual || 0,
      accuracy: row.accuracy || 0,
    })),
    evaluationRemarks,
    evaluator_slot: activeEvaluatorSlot.value,
    employeeRemarks:
      canEditEmployeeRemarks.value ||
      (isManualEvaluationRoute.value && activeTab.value === "employee")
        ? { ...form.employeeRemarks }
        : {},
    scores: {
      professionalSkills: ratingScores.value.professional,
      workAttributes: ratingScores.value.work,
      personalAttributes: ratingScores.value.personal,
      totalRate: ratingScores.value.total,
    },
    profscore: ratingScores.value.professional,
    workscore: ratingScores.value.work,
    perscore: ratingScores.value.personal,
    totalrate: ratingScores.value.total,
    ProfAttrib: ratingScores.value.professional,
    WorkAttrib: ratingScores.value.work,
    PerAttrib: ratingScores.value.personal,
    TotalRate: ratingScores.value.total,
  };
};

const buildManualEvaluationAuditPayload = (action) => {
  if (!isManualEvaluationRoute.value) {
    return {};
  }

  const auditDateTime = new Date().toISOString();

  return {
    manual_evaluation: 1,
    manualEvaluation: true,
    bypass_forwardto: 1,
    bypass_employee_password: 1,
    skip_employee_password: 1,
    password: "",
    employee_password: "",
    employeePassword: "",
    audit_trail: {
      module: "Manual Evaluation",
      action,
      UserID: manualEvaluationUserId.value,
      performed_by: manualEvaluationUserId.value,
      performed_at: auditDateTime,
    },
    manual_evaluation_audit: {
      action,
      UserID: manualEvaluationUserId.value,
      performed_by: manualEvaluationUserId.value,
      performed_at: auditDateTime,
    },
    manual_evaluation_action: action,
    manual_evaluation_by: manualEvaluationUserId.value,
    manual_evaluation_at: auditDateTime,
    UserID: manualEvaluationUserId.value,
  };
};

const runAutoSave = async () => {
  if (loading.value || isFormReadOnly.value) {
    return;
  }

  if (autosaveInFlight.value) {
    autosaveQueued = true;
    return;
  }

  autosaveInFlight.value = true;
  autosaveStatus.value = "saving";
  autosaveErrorMessage.value = "";

  try {
    const shouldRefreshProfessionalSkills = hasTemporaryProfessionalSkills();

    const response = await evaluationStore.autosaveEvaluationForm(
      evaluationHeadId.value,
      {
        ...buildEvaluationPayload(),
        ...buildManualEvaluationAuditPayload("autosave"),
      },
      manualEvaluationRequestConfig.value
    );

    if (shouldRefreshProfessionalSkills) {
      const applied = applySavedProfessionalSkills(
        response.data?.professionalSkills
      );

      if (!applied) {
        await syncSavedProfessionalSkills();
      }
    }

    autosaveStatus.value = autosaveQueued ? "saving" : "saved";
  } catch (error) {
    autosaveErrorMessage.value =
      error?.response?.data?.message ||
      Object.values(error?.response?.data?.errors || {})?.[0]?.[0] ||
      "Unsaved Changes";
    autosaveStatus.value = "error";
  } finally {
    autosaveInFlight.value = false;

    if (autosaveQueued) {
      autosaveQueued = false;
      queueAutoSave(true);
    }
  }
};

const queueAutoSave = (immediate = false) => {
  if (loading.value || isFormReadOnly.value) {
    return;
  }

  if (autosaveTimer) {
    clearTimeout(autosaveTimer);
    autosaveTimer = null;
  }

  autosaveStatus.value = "saving";
  autosaveErrorMessage.value = "";

  if (immediate) {
    runAutoSave();
    return;
  }

  autosaveTimer = setTimeout(runAutoSave, 1200);
};

const clearPendingAutoSave = () => {
  if (autosaveTimer) {
    clearTimeout(autosaveTimer);
    autosaveTimer = null;
  }
};

const loadEvaluation = async () => {
  loading.value = true;

  try {
    if (isManualEvaluationRoute.value && !hasHrAccess) {
      $q.notify({
        type: "negative",
        message: "Unauthorized Access",
      });
      router.replace({ name: "route-dashboard" });
      return;
    }

    const response = await evaluationStore.getEvaluationForm(
      evaluationHeadId.value,
      notificationEmployeeId.value,
      manualEvaluationRequestConfig.value
    );
    const payload = response.data;

    loginNotificationEmployee();

    form.head = payload.head || {};
    evaluators.value = payload.evaluators || [];
    activeEvaluatorSlot.value = resolveActiveEvaluatorIndex(
      evaluators.value,
      form.head,
      notificationEmployeeId.value,
      {
        ignoreForwardTo: isManualEvaluationRoute.value,
      }
    );

    const evaluatorRemarks = evaluators.value[activeEvaluatorSlot.value] || {};

    form.professionalSkillSections = buildProfessionalSections(
      payload.professionalSkills
    );
    form.workAttributes = buildAttributeRows(payload.workAttributes);
    form.personalAttributes = buildAttributeRows(payload.personalAttributes);
    form.evaluationRemarks.strengths = evaluatorRemarks.strengths || "";
    form.evaluationRemarks.weaknesses = evaluatorRemarks.weaknesses || "";
    form.evaluationRemarks.recommendations =
      evaluatorRemarks.recommendations || "";
    form.evaluationRemarks.employmentAction = normalizeEmploymentAction(
      evaluatorRemarks.employmentAction ||
        payload.remarks?.employmentAction ||
        ""
    );
    form.employeeRemarks.comments = payload.remarks?.employee_comments || "";
    form.employeeRemarks.suggestion =
      payload.remarks?.other_areas_to_explore || "";
    form.employeeRemarks.transfer = payload.remarks?.transfer || "";
    form.employeeRemarks.status = payload.remarks?.employment_status || "";
    autosaveStatus.value = "saved";
  } catch (error) {
    if (error?.response?.status === 403) {
      $q.notify({
        type: "negative",
        message: "Unauthorized Access",
      });
      router.replace({ name: "route-dashboard" });
      return;
    }

    notifyError(error, "Unable to load evaluation form.");
  } finally {
    loading.value = false;
  }
};

const missingProfessionalRating = () =>
  professionalSkillRows.value.some(
    (row) => !row.na && (!row.punctual || !row.accuracy)
  );

const missingAttributeRating = (rows) => rows.some((row) => !row.accuracy);

const resetValidationMarks = (group) => {
  Object.keys(validationMarks[group]).forEach((key) => {
    delete validationMarks[group][key];
  });
};

const setProfessionalMark = (row, fields) => {
  validationMarks.professional[row.uid] = {
    ...(validationMarks.professional[row.uid] || {}),
    ...fields,
  };
};

const markMissingProfessionalRatings = () => {
  resetValidationMarks("professional");

  professionalSkillRows.value.forEach((row) => {
    if (row.na || (row.punctual && row.accuracy)) {
      return;
    }

    const hasAnyRating = Boolean(row.punctual || row.accuracy);

    setProfessionalMark(row, {
      punctual: !row.punctual,
      accuracy: !row.accuracy,
      na: !hasAnyRating,
    });
  });
};

const markMissingAttributeRatings = (group, rows) => {
  resetValidationMarks(group);

  rows.forEach((row) => {
    if (!row.accuracy) {
      validationMarks[group][row.uid] = true;
    }
  });
};

const isProfessionalFieldMissing = (row, field) =>
  Boolean(validationMarks.professional[row.uid]?.[field]);

const isAttributeRatingMissing = (group, row) =>
  Boolean(validationMarks[group][row.uid]);

const clearProfessionalValidation = (row) => {
  delete validationMarks.professional[row.uid];
};

const clearAttributeMark = (group, row) => {
  delete validationMarks[group][row.uid];
};

const clearEmployeeMark = (field) => {
  delete validationMarks.employee[field];
};

const isEmployeeFieldMissing = (field) =>
  Boolean(validationMarks.employee[field]);

const firstMissingProfessionalRating = () =>
  professionalSkillRows.value.find(
    (row) => !row.na && (!row.punctual || !row.accuracy)
  );

const firstMissingAttributeRating = (rows) => rows.find((row) => !row.accuracy);

const missingProfessionalLabel = (row) => {
  const missing = [];

  if (!row.punctual) {
    missing.push("Punctuality / Timeliness");
  }

  if (!row.accuracy) {
    missing.push("Accuracy / Correctness");
  }

  return `Select ${missing.join(" and ")}, or check NA if not applicable.`;
};

const showRequiredQuestionMessage = () => {
  notifyError(null, "All required questions must be answered.");
};

const validateCurrentTabRequiredQuestions = () => {
  if (isFormReadOnly.value) {
    return true;
  }

  if (activeTab.value === "professional" && missingProfessionalRating()) {
    markMissingProfessionalRatings();
    showRequiredQuestionMessage();
    return false;
  }

  if (
    activeTab.value === "work" &&
    missingAttributeRating(form.workAttributes)
  ) {
    markMissingAttributeRatings("work", form.workAttributes);
    showRequiredQuestionMessage();
    return false;
  }

  if (
    activeTab.value === "personal" &&
    missingAttributeRating(form.personalAttributes)
  ) {
    markMissingAttributeRatings("personal", form.personalAttributes);
    showRequiredQuestionMessage();
    return false;
  }

  if (
    activeTab.value === "employee" &&
    canEditEmployeeRemarks.value &&
    !form.employeeRemarks.transfer
  ) {
    validationMarks.employee.transfer = true;
    showRequiredQuestionMessage();
    return false;
  }

  return true;
};

const handleTabChange = (nextTab) => {
  if (isTabDisabled(nextTab)) {
    return;
  }

  const currentIndex = tabItems.value.findIndex(
    (tab) => tab.name === activeTab.value
  );
  const nextIndex = tabItems.value.findIndex((tab) => tab.name === nextTab);
  const isMovingForward =
    currentIndex >= 0 && nextIndex >= 0 && nextIndex > currentIndex;

  if (isMovingForward && !validateCurrentTabRequiredQuestions()) {
    return;
  }

  activeTab.value = nextTab;
};

const wordCount = (value) =>
  String(value || "")
    .trim()
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

const hasMinimumWords = (value, minimum = 2) => wordCount(value) >= minimum;

const remarksMinimumRule = (value) =>
  hasMinimumWords(value) || "At least 2 words are required.";

const hasIncompleteRemarks = (...values) =>
  values.some((value) => !hasMinimumWords(value));

const isTabComplete = (tabName) => {
  if (isFormReadOnly.value) {
    return true;
  }

  if (tabName === "professional") {
    return !missingProfessionalRating();
  }

  if (tabName === "work") {
    return !missingAttributeRating(form.workAttributes);
  }

  if (tabName === "personal") {
    return !missingAttributeRating(form.personalAttributes);
  }

  if (tabName === "evaluation") {
    return (
      !hasIncompleteRemarks(
        form.evaluationRemarks.strengths,
        form.evaluationRemarks.weaknesses,
        form.evaluationRemarks.recommendations
      ) &&
      (!shouldShowEmploymentAction.value ||
        Boolean(form.evaluationRemarks.employmentAction))
    );
  }

  if (tabName === "employee") {
    return (
      !canEditEmployeeRemarks.value ||
      (!hasIncompleteRemarks(
        form.employeeRemarks.comments,
        form.employeeRemarks.suggestion
      ) &&
        Boolean(form.employeeRemarks.transfer))
    );
  }

  return true;
};

const isTabDisabled = (tabName) => {
  const targetIndex = getTabIndex(tabName);

  if (targetIndex <= 0) {
    return false;
  }

  const firstIncompleteIndex = tabItems.value.findIndex(
    (tab) => !isTabComplete(tab.name)
  );

  return firstIncompleteIndex >= 0 && targetIndex > firstIncompleteIndex;
};

const firstAvailableTabName = computed(() => {
  const firstDisabledIndex = tabItems.value.findIndex((tab) =>
    isTabDisabled(tab.name)
  );

  if (firstDisabledIndex <= 0) {
    return tabItems.value[0]?.name || "professional";
  }

  return tabItems.value[firstDisabledIndex - 1]?.name || "professional";
});

const hasPendingAssessments = async () => {
  if (isManualEvaluationRoute.value) {
    return false;
  }

  if (!loggedEmployeeId.value) {
    return false;
  }

  const pendingAssessments = await evaluationStore.getPendingAssessments(
    loggedEmployeeId.value,
    {
      forwardto: loggedEmployeeId.value,
      posted: 1,
      sort: "postdate_desc",
    }
  );

  return pendingAssessments.some((row) => {
    const forwardTo = Number(
      row.forwardto ?? row.Forwardto ?? row.forward_to ?? row.ForwardTo ?? 0
    );
    const posted = Number(row.Posted ?? row.posted ?? 0);
    const postDate = String(
      row.PostDate || row.postdate || row.post_date || row.posted_at || ""
    ).trim();

    return forwardTo === loggedEmployeeId.value && posted === 1 && postDate;
  });
};

const validateForm = () => {
  if (missingProfessionalRating()) {
    const firstMissing = firstMissingProfessionalRating();

    markMissingProfessionalRatings();
    activeTab.value = "professional";
    notifyError(
      null,
      firstMissing
        ? missingProfessionalLabel(firstMissing)
        : "Please select Punctuality and Accuracy ratings, or check NA if not applicable."
    );
    return false;
  }

  if (missingAttributeRating(form.workAttributes)) {
    const firstMissing = firstMissingAttributeRating(form.workAttributes);

    markMissingAttributeRatings("work", form.workAttributes);
    activeTab.value = "work";
    notifyError(
      null,
      firstMissing
        ? `Select one Work Attributes rating.`
        : "Please complete Work Attributes ratings."
    );
    return false;
  }

  if (missingAttributeRating(form.personalAttributes)) {
    const firstMissing = firstMissingAttributeRating(form.personalAttributes);

    markMissingAttributeRatings("personal", form.personalAttributes);
    activeTab.value = "personal";
    notifyError(
      null,
      firstMissing
        ? `Select one Personal Attributes rating.`
        : "Please complete Personal Attributes ratings."
    );
    return false;
  }

  if (
    hasIncompleteRemarks(
      form.evaluationRemarks.strengths,
      form.evaluationRemarks.weaknesses,
      form.evaluationRemarks.recommendations
    )
  ) {
    activeTab.value = "evaluation";
    notifyError(
      null,
      "Evaluation Remarks must have at least 2 words per field."
    );
    return false;
  }

  if (
    shouldShowEmploymentAction.value &&
    !form.evaluationRemarks.employmentAction
  ) {
    activeTab.value = "evaluation";
    notifyError(null, "Please select an Employment Action.");
    return false;
  }

  if (
    canEditEmployeeRemarks.value &&
    (hasIncompleteRemarks(
      form.employeeRemarks.comments,
      form.employeeRemarks.suggestion
    ) ||
      !form.employeeRemarks.transfer)
  ) {
    activeTab.value = "employee";
    notifyError(
      null,
      "Employee Remarks must have at least 2 words per field, and transfer must be selected."
    );
    return false;
  }

  return true;
};

const submitEvaluation = () => {
  if (isFormReadOnly.value) {
    return;
  }

  if (!validateForm()) {
    return;
  }

  if (isManualEvaluationRoute.value) {
    saveManualEvaluation();
    return;
  }

  if (!requiresEmployeePassword.value) {
    saveEvaluation();
    return;
  }

  employeePassword.value = "";
  passwordDialog.value = true;
};

const goBack = () => {
  if (route.query.from === "pending-assessments") {
    router.push({
      name: "hr-route-evaluation-monitoring-form",
      params: {
        empid: Number(route.query.empid || loggedEmployeeId.value),
      },
    });
    return;
  }

  router.push({ name: "hr-route-evaluation-monitoring-dashboard" });
};

const saveManualEvaluation = async () => {
  if (isFormReadOnly.value) {
    passwordDialog.value = false;
    return;
  }

  passwordDialog.value = false;
  employeePassword.value = "";
  clearPendingAutoSave();
  saving.value = true;

  try {
    const shouldRefreshProfessionalSkills = hasTemporaryProfessionalSkills();
    const response = await evaluationStore.saveEvaluationForm(
      evaluationHeadId.value,
      {
        ...buildEvaluationPayload(),
        ...buildEvaluationWorkflowPayload(),
        ...buildManualEvaluationAuditPayload("completed"),
      },
      manualEvaluationRequestConfig.value
    );

    if (shouldRefreshProfessionalSkills) {
      const applied = applySavedProfessionalSkills(
        response.data?.professionalSkills
      );

      if (!applied) {
        await syncSavedProfessionalSkills();
      }
    }

    notifySuccess(response.data?.message || "Evaluation saved successfully.");
    router.push({ name: "hr-route-evaluation-monitoring-dashboard" });
  } catch (error) {
    notifyError(error, "Unable to save manual evaluation.");
  } finally {
    saving.value = false;
  }
};

const saveEvaluation = async () => {
  if (isFormReadOnly.value) {
    passwordDialog.value = false;
    return;
  }

  if (requiresEmployeePassword.value && !employeePassword.value) {
    notifyError(null, "Please enter the employee password.");
    return;
  }

  clearPendingAutoSave();
  saving.value = true;

  try {
    const shouldRefreshProfessionalSkills = hasTemporaryProfessionalSkills();
    const payload = {
      ...buildEvaluationPayload(),
      ...buildEvaluationWorkflowPayload(),
      ...buildManualEvaluationAuditPayload("completed"),
      ...(requiresEmployeePassword.value
        ? { password: employeePassword.value }
        : {}),
    };

    const response = await evaluationStore.saveEvaluationForm(
      evaluationHeadId.value,
      payload,
      manualEvaluationRequestConfig.value
    );

    if (shouldRefreshProfessionalSkills) {
      const applied = applySavedProfessionalSkills(
        response.data?.professionalSkills
      );

      if (!applied) {
        await syncSavedProfessionalSkills();
      }
    }

    notifySuccess(response.data?.message || "Evaluation saved successfully.");
    passwordDialog.value = false;

    if (await hasPendingAssessments()) {
      router.push({
        name: "hr-route-evaluation-monitoring-form",
        params: {
          empid: loggedEmployeeId.value,
        },
      });
      return;
    }

    router.push({ name: "hr-home-index" });
  } catch (error) {
    notifyError(error, "Unable to save evaluation.");
  } finally {
    saving.value = false;
  }
};

const markNa = (row) => {
  if (row.na) {
    row.punctual = 0;
    row.accuracy = 0;
  }

  queueAutoSave(true);
};

const queueProfessionalStructureSave = (section, row) => {
  if (row?.isParent) {
    section.title = row.attribute;
  }

  if (isProfessionalSectionReadyToSave(section)) {
    queueAutoSave();
    return;
  }

  autosaveStatus.value = "dirty";
};

const addProfessionalResponsibility = (mode = "standalone") => {
  const hasChildren = mode === "with_sub";
  const parent = buildProfessionalRow(
    {
      attribute: "",
    },
    {
      no: form.professionalSkillSections.length + 1,
      isParent: true,
    }
  );
  const child = hasChildren ? buildProfessionalRow() : null;

  form.professionalSkillSections.push({
    uid: null,
    client_key: parent.client_key,
    title: "",
    ordinal: form.professionalSkillSections.length + 1,
    displayNo: form.professionalSkillSections.length + 1,
    hasChildren,
    parent,
    rows: hasChildren ? [child] : [parent],
  });
  refreshProfessionalDisplayNumbers();
  autosaveStatus.value = "dirty";
};

const addProfessionalSubResponsibility = (section) => {
  if (!section.hasChildren) {
    section.hasChildren = true;
    section.rows = [];
  }

  section.rows.push(buildProfessionalRow());
  refreshProfessionalDisplayNumbers();
  autosaveStatus.value = "dirty";
};

const removeNewProfessionalResponsibility = (section) => {
  if (section.parent?.uid) {
    return;
  }

  form.professionalSkillSections = form.professionalSkillSections.filter(
    (item) => item !== section
  );
  refreshProfessionalDisplayNumbers();
  autosaveStatus.value = "dirty";
};

const removeNewProfessionalSubResponsibility = (section, row) => {
  if (row.uid) {
    return;
  }

  section.rows = section.rows.filter((item) => item !== row);

  if (section.rows.length === 0) {
    section.hasChildren = false;
    section.rows = [section.parent];
  }

  refreshProfessionalDisplayNumbers();
  autosaveStatus.value = "dirty";
};

onMounted(async () => {
  await loadEvaluation();
});

watch(canViewEmployeeRemarks, (value) => {
  if (!value && activeTab.value === "employee") {
    activeTab.value = "evaluation";
  }
});

watch(
  [tabItems, firstAvailableTabName],
  () => {
    if (isTabDisabled(activeTab.value)) {
      activeTab.value = firstAvailableTabName.value;
    }
  },
  { flush: "post" }
);

watch(isManualEvaluationRoute, (value) => {
  if (value) {
    passwordDialog.value = false;
    employeePassword.value = "";
  }
});

watch(
  [shouldShowEmploymentAction, employmentActionOptions],
  ([isVisible, options]) => {
    const currentAction = normalizeEmploymentAction(
      form.evaluationRemarks.employmentAction
    );

    if (!isVisible) {
      form.evaluationRemarks.employmentAction = "";
      return;
    }

    if (currentAction !== form.evaluationRemarks.employmentAction) {
      form.evaluationRemarks.employmentAction = currentAction;
    }

    if (
      currentAction &&
      !options.some((option) => option.value === currentAction)
    ) {
      form.evaluationRemarks.employmentAction = "";
    }
  }
);

onBeforeUnmount(() => {
  if (autosaveTimer) {
    clearTimeout(autosaveTimer);
  }
});
</script>

<template>
  <PageWrapper>
    <div class="row items-center q-mb-md">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm"
        @click="goBack"
      />
      <PageTitle />
      <q-space />
      <q-btn
        v-if="!isFormReadOnly"
        color="primary"
        icon="save"
        label="Save"
        no-caps
        :loading="saving"
        @click="submitEvaluation"
      />
    </div>

    <q-card flat bordered class="evaluation-form-card">
      <q-card-section class="autosave-row">
        <q-chip
          dense
          square
          :color="autosaveIndicator.color"
          text-color="white"
          :icon="autosaveIndicator.icon"
          class="autosave-chip"
        >
          {{ autosaveIndicator.text }}
        </q-chip>
      </q-card-section>

      <q-separator />

      <q-card-section class="row q-col-gutter-md evaluation-meta">
        <div class="col-12 col-md-4">
          <div class="meta-label">Employee Name</div>
          <div class="meta-value">{{ form.head.employee_name }}</div>
        </div>
        <div class="col-12 col-md-4">
          <div class="meta-label">Branch</div>
          <div class="meta-value">{{ form.head.branch }}</div>
        </div>
        <div class="col-12 col-md-4">
          <div class="meta-label">Department</div>
          <div class="meta-value">{{ form.head.department }}</div>
        </div>
        <div class="col-12 col-md-4">
          <div class="meta-label">Position</div>
          <div class="meta-value">{{ form.head.position }}</div>
        </div>
        <div class="col-12 col-md-4">
          <div class="meta-label">Evaluation Type</div>
          <div class="meta-value">{{ form.head.evaluation_type }}</div>
        </div>
        <div class="col-12 col-md-4">
          <div class="meta-label">Years in Current Position</div>
          <div class="meta-value">{{ form.head.years_in_service }}</div>
        </div>
        <div class="col-12 col-md-4">
          <div class="meta-label">Evaluation Period</div>
          <div class="meta-value">{{ form.head.period_covered }}</div>
        </div>
      </q-card-section>

      <q-separator />

      <div class="evaluation-tabs-header">
        <div
          class="evaluation-tabs"
          role="tablist"
          aria-label="Evaluation form sections"
        >
          <button
            v-for="tab in tabItems"
            :key="tab.name"
            type="button"
            class="evaluation-tab-button"
            :class="{ 'evaluation-tab-button--active': activeTab === tab.name }"
            role="tab"
            :aria-selected="activeTab === tab.name"
            :aria-disabled="isTabDisabled(tab.name)"
            :disabled="isTabDisabled(tab.name)"
            @click.prevent="handleTabChange(tab.name)"
          >
            <span class="evaluation-tab-accent"></span>
            <span class="evaluation-tab-icon">
              <q-icon :name="tab.icon" size="18px" />
            </span>
            <span class="evaluation-tab-copy">
              <span class="evaluation-tab-label">{{ tab.label }}</span>
            </span>
            <q-icon
              v-if="isTabDisabled(tab.name)"
              class="evaluation-tab-lock"
              name="lock"
              size="16px"
            />
          </button>
        </div>
      </div>

      <q-separator />

      <q-tab-panels v-model="activeTab" animated>
        <q-tab-panel name="professional">
          <div class="instruction">
            INSTRUCTIONS: Rate objectively the performance of the concerned
            personnel in doing the indicated tasks by ticking on the box
            corresponding to your chosen value, based on the following:
          </div>
          <div class="rating-guide" aria-label="Ratings guide">
            <div class="rating-guide-label">RATINGS GUIDE</div>
            <div class="rating-guide-chips">
              <q-chip
                v-for="item in ratingGuide"
                :key="item.value"
                :color="item.color"
                text-color="white"
                outline
                square
                dense
                class="rating-chip"
              >
                <span class="rating-chip-value">{{ item.value }}</span>
                <span class="rating-chip-separator">•</span>
                <span>{{ item.label }}</span>
              </q-chip>
            </div>
          </div>
          <q-markup-table
            flat
            bordered
            dense
            class="rating-table professional-rating-table"
          >
            <colgroup>
              <col class="professional-no-col" />
              <col class="professional-particulars-col" />
              <col
                v-for="rating in ratingOptions"
                :key="`p-col-${rating}`"
                class="professional-rating-col"
              />
              <col
                v-for="rating in ratingOptions"
                :key="`a-col-${rating}`"
                class="professional-rating-col"
              />
              <col class="professional-na-col" />
              <col class="professional-remarks-col" />
              <col
                v-if="canEditProfessionalStructure"
                class="professional-action-col"
              />
            </colgroup>
            <thead>
              <tr>
                <th>No</th>
                <th class="text-left">Particulars</th>
                <th colspan="4" class="professional-group-header">
                  Punctuality / Timeliness
                </th>
                <th
                  colspan="4"
                  class="professional-group-header accuracy-group"
                >
                  Accuracy / Correctness
                </th>
                <th>NA</th>
                <th class="remarks-header">Remarks</th>
                <th v-if="canEditProfessionalStructure" class="action-header">
                  Action
                </th>
              </tr>
              <tr>
                <th></th>
                <th></th>
                <th v-for="rating in ratingOptions" :key="`p-${rating}`">
                  {{ rating }}
                </th>
                <th
                  v-for="rating in ratingOptions"
                  :key="`a-${rating}`"
                  :class="{ 'accuracy-group': rating === 1 }"
                >
                  {{ rating }}
                </th>
                <th></th>
                <th></th>
                <th v-if="canEditProfessionalStructure"></th>
              </tr>
            </thead>
            <tbody>
              <template
                v-for="section in form.professionalSkillSections"
                :key="section.ordinal || section.title"
              >
                <tr
                  v-if="section.hasChildren"
                  class="section-row"
                  :class="{ 'new-section-row': section.parent?.isNew }"
                >
                  <td :colspan="canEditProfessionalStructure ? 13 : 12">
                    <div class="section-heading">
                      <div class="section-title">
                        <span>{{ section.displayNo }}.</span>
                        <q-input
                          v-if="
                            section.parent?.isNew ||
                            (!section.hasChildren && section.rows[0]?.isNew)
                          "
                          v-model="section.parent.attribute"
                          outlined
                          dense
                          autogrow
                          type="textarea"
                          class="professional-particulars-input"
                          placeholder="Responsibility"
                          :disable="isFormReadOnly"
                          hide-bottom-space
                          @update:model-value="
                            queueProfessionalStructureSave(
                              section,
                              section.parent
                            )
                          "
                        >
                          <template #prepend>
                            <q-icon name="assignment" size="18px" />
                          </template>
                        </q-input>
                        <span v-else>{{ section.title }}</span>
                      </div>
                      <div
                        v-if="canEditProfessionalStructure"
                        class="professional-row-actions"
                      >
                        <q-btn
                          dense
                          flat
                          icon="playlist_add"
                          round
                          color="primary"
                          class="professional-icon-btn"
                          @click="addProfessionalSubResponsibility(section)"
                        >
                          <q-tooltip>Add sub responsibility</q-tooltip>
                        </q-btn>
                        <q-btn
                          v-if="section.parent?.isNew"
                          dense
                          flat
                          icon="delete"
                          round
                          color="negative"
                          class="professional-icon-btn"
                          @click="removeNewProfessionalResponsibility(section)"
                        >
                          <q-tooltip>Remove new responsibility</q-tooltip>
                        </q-btn>
                      </div>
                    </div>
                  </td>
                </tr>
                <tr
                  v-for="row in section.rows"
                  :key="row.rowKey"
                  :class="{
                    'new-professional-row': row.isNew,
                    'single-parent-row': !section.hasChildren,
                  }"
                >
                  <td
                    :class="{
                      'single-parent-label-cell': !section.hasChildren,
                    }"
                  >
                    <span v-if="!section.hasChildren" class="single-inline-no">
                      {{ row.no }}.
                    </span>
                  </td>
                  <td
                    class="text-left particulars-cell"
                    :class="{
                      'single-parent-particulars': !section.hasChildren,
                    }"
                  >
                    <div
                      :class="{
                        'single-parent-content': !section.hasChildren,
                      }"
                    >
                      <q-input
                        v-if="row.isNew"
                        v-model="row.attribute"
                        outlined
                        dense
                        autogrow
                        type="textarea"
                        class="professional-particulars-input"
                        :placeholder="
                          section.hasChildren
                            ? 'Sub responsibility'
                            : 'Responsibility'
                        "
                        :disable="isFormReadOnly"
                        hide-bottom-space
                        @update:model-value="
                          queueProfessionalStructureSave(section, row)
                        "
                      >
                        <template v-if="section.hasChildren" #prepend>
                          <q-icon name="subdirectory_arrow_right" size="18px" />
                        </template>
                      </q-input>
                      <span v-else>{{ row.attribute }}</span>
                    </div>
                  </td>
                  <td
                    v-for="rating in ratingOptions"
                    :key="`p-${row.rowKey}-${rating}`"
                    :class="{
                      'rating-missing': isProfessionalFieldMissing(
                        row,
                        'punctual'
                      ),
                    }"
                  >
                    <q-radio
                      v-model="row.punctual"
                      :val="rating"
                      dense
                      :disable="isFormReadOnly || row.na"
                      @update:model-value="
                        clearProfessionalValidation(row);
                        queueAutoSave(true);
                      "
                    />
                  </td>
                  <td
                    v-for="rating in ratingOptions"
                    :key="`a-${row.rowKey}-${rating}`"
                    :class="{
                      'accuracy-group': rating === 1,
                      'rating-missing': isProfessionalFieldMissing(
                        row,
                        'accuracy'
                      ),
                    }"
                  >
                    <q-radio
                      v-model="row.accuracy"
                      :val="rating"
                      dense
                      :disable="isFormReadOnly || row.na"
                      @update:model-value="
                        clearProfessionalValidation(row);
                        queueAutoSave(true);
                      "
                    />
                  </td>
                  <td
                    :class="{
                      'rating-missing': isProfessionalFieldMissing(row, 'na'),
                    }"
                  >
                    <q-checkbox
                      v-model="row.na"
                      dense
                      :disable="isFormReadOnly"
                      @update:model-value="
                        clearProfessionalValidation(row);
                        markNa(row);
                      "
                    />
                  </td>
                  <td class="remarks-cell">
                    <q-input
                      v-model="row.remarks"
                      outlined
                      dense
                      autogrow
                      type="textarea"
                      class="professional-remarks-input"
                      :disable="isFormReadOnly"
                      @update:model-value="queueAutoSave()"
                    />
                  </td>
                  <td
                    v-if="canEditProfessionalStructure"
                    class="professional-action-cell"
                  >
                    <div class="professional-row-actions">
                      <q-btn
                        v-if="!section.hasChildren"
                        dense
                        flat
                        icon="playlist_add"
                        round
                        color="primary"
                        class="professional-icon-btn"
                        @click="addProfessionalSubResponsibility(section)"
                      >
                        <q-tooltip>Add sub responsibility</q-tooltip>
                      </q-btn>
                      <q-btn
                        v-if="row.isNew && section.hasChildren"
                        dense
                        flat
                        icon="delete"
                        round
                        color="negative"
                        class="professional-icon-btn"
                        @click="
                          removeNewProfessionalSubResponsibility(section, row)
                        "
                      >
                        <q-tooltip>Remove new sub responsibility</q-tooltip>
                      </q-btn>
                      <q-btn
                        v-if="row.isNew && !section.hasChildren"
                        dense
                        flat
                        icon="delete"
                        round
                        color="negative"
                        class="professional-icon-btn"
                        @click="removeNewProfessionalResponsibility(section)"
                      >
                        <q-tooltip>Remove new responsibility</q-tooltip>
                      </q-btn>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </q-markup-table>

          <div v-if="canEditProfessionalStructure" class="professional-actions">
            <div class="professional-add-panel">
              <div>
                <div class="professional-add-title">
                  Add to Professional Skills
                </div>
                <div class="professional-add-caption">
                  Choose the type of row to add to this evaluation.
                </div>
              </div>
              <div class="professional-add-options">
                <button
                  type="button"
                  class="professional-add-option"
                  @click="addProfessionalResponsibility('standalone')"
                >
                  <q-icon name="subject" size="22px" />
                  <span>
                    <strong>Add Single Responsibility</strong>
                    <small>Creates one rating row.</small>
                  </span>
                  <q-icon
                    name="add_circle"
                    size="20px"
                    class="add-option-plus"
                  />
                </button>
                <button
                  type="button"
                  class="professional-add-option"
                  @click="addProfessionalResponsibility('with_sub')"
                >
                  <q-icon name="account_tree" size="22px" />
                  <span>
                    <strong>Add Responsibility Group</strong>
                    <small>Creates a heading with sub-responsibilities.</small>
                  </span>
                  <q-icon
                    name="add_circle"
                    size="20px"
                    class="add-option-plus"
                  />
                </button>
              </div>
            </div>
          </div>
        </q-tab-panel>

        <q-tab-panel name="work">
          <div class="instruction">
            INSTRUCTIONS: Rate objectively the personnel concerned on the items
            below by ticking on the box corresponding to your chosen value as
            follows:
          </div>
          <div class="rating-guide" aria-label="Ratings guide">
            <div class="rating-guide-label">RATINGS GUIDE</div>
            <div class="rating-guide-chips">
              <q-chip
                v-for="item in ratingGuide"
                :key="item.value"
                :color="item.color"
                text-color="white"
                outline
                square
                dense
                class="rating-chip"
              >
                <span class="rating-chip-value">{{ item.value }}</span>
                <span class="rating-chip-separator">•</span>
                <span>{{ item.label }}</span>
              </q-chip>
            </div>
          </div>
          <q-markup-table flat bordered dense class="rating-table">
            <thead>
              <tr>
                <th>No</th>
                <th class="text-left">Particulars</th>
                <th colspan="4">Accuracy/Correctness</th>
              </tr>
              <tr>
                <th></th>
                <th></th>
                <th v-for="rating in ratingOptions" :key="rating">
                  {{ rating }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in form.workAttributes" :key="row.uid">
                <td>{{ row.no }}</td>
                <td class="text-left">{{ row.attribute }}</td>
                <td
                  v-for="rating in ratingOptions"
                  :key="`${row.uid}-${rating}`"
                  :class="{
                    'rating-missing': isAttributeRatingMissing('work', row),
                  }"
                >
                  <q-radio
                    v-model="row.accuracy"
                    :val="rating"
                    dense
                    :disable="isFormReadOnly"
                    @update:model-value="
                      clearAttributeMark('work', row);
                      queueAutoSave(true);
                    "
                  />
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <q-tab-panel name="personal">
          <div class="instruction">
            INSTRUCTIONS: Rate objectively the personnel concerned on the items
            below by ticking on the box corresponding to your chosen value as
            follows:
          </div>
          <div class="rating-guide" aria-label="Ratings guide">
            <div class="rating-guide-label">RATINGS GUIDE</div>
            <div class="rating-guide-chips">
              <q-chip
                v-for="item in ratingGuide"
                :key="item.value"
                :color="item.color"
                text-color="white"
                outline
                square
                dense
                class="rating-chip"
              >
                <span class="rating-chip-value">{{ item.value }}</span>
                <span class="rating-chip-separator">•</span>
                <span>{{ item.label }}</span>
              </q-chip>
            </div>
          </div>
          <q-markup-table flat bordered dense class="rating-table">
            <thead>
              <tr>
                <th>No</th>
                <th class="text-left">Particulars</th>
                <th colspan="4">Accuracy/Correctness</th>
              </tr>
              <tr>
                <th></th>
                <th></th>
                <th v-for="rating in ratingOptions" :key="rating">
                  {{ rating }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in form.personalAttributes" :key="row.uid">
                <td>{{ row.no }}</td>
                <td class="text-left">{{ row.attribute }}</td>
                <td
                  v-for="rating in ratingOptions"
                  :key="`${row.uid}-${rating}`"
                  :class="{
                    'rating-missing': isAttributeRatingMissing('personal', row),
                  }"
                >
                  <q-radio
                    v-model="row.accuracy"
                    :val="rating"
                    dense
                    :disable="isFormReadOnly"
                    @update:model-value="
                      clearAttributeMark('personal', row);
                      queueAutoSave(true);
                    "
                  />
                </td>
              </tr>
            </tbody>
          </q-markup-table>
        </q-tab-panel>

        <q-tab-panel name="evaluation">
          <div
            v-if="previousEvaluatorRemarks.length"
            class="previous-remarks q-mb-md"
          >
            <div class="previous-remarks-title">
              Previous Evaluator Comments
            </div>
            <div
              v-for="evaluator in previousEvaluatorRemarks"
              :key="evaluator.slot"
              class="previous-remarks-item"
            >
              <div class="previous-remarks-label">
                {{ evaluator.label }} - {{ evaluator.name || "Evaluator" }}
              </div>
              <div class="previous-remarks-grid">
                <div>
                  <span>Strengths:</span>
                  {{ evaluator.strengths || "-" }}
                </div>
                <div>
                  <span>Weaknesses:</span>
                  {{ evaluator.weaknesses || "-" }}
                </div>
                <div>
                  <span>Recommendations:</span>
                  {{ evaluator.recommendations || "-" }}
                </div>
              </div>
            </div>
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-input
                v-model="form.evaluationRemarks.strengths"
                outlined
                type="textarea"
                label="1. Among subject's strengths, I appreciate the most his/her"
                :rules="[remarksMinimumRule]"
                :disable="isFormReadOnly"
                @update:model-value="queueAutoSave()"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="form.evaluationRemarks.weaknesses"
                outlined
                type="textarea"
                label="2. Among subject's weaknesses, the most limiting or least appreciated is his/her"
                :rules="[remarksMinimumRule]"
                :disable="isFormReadOnly"
                @update:model-value="queueAutoSave()"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="form.evaluationRemarks.recommendations"
                outlined
                type="textarea"
                label="3. Recommendations (Trainings / Promotion, pls. specify)"
                :rules="[remarksMinimumRule]"
                :disable="isFormReadOnly"
                @update:model-value="queueAutoSave()"
              />
            </div>
            <div v-if="shouldShowEmploymentAction" class="col-12">
              <div class="employment-action-panel">
                <div class="row items-center q-mb-sm">
                  <q-icon
                    name="assignment_turned_in"
                    color="primary"
                    size="20px"
                    class="q-mr-sm"
                  />
                  <div>
                    <div class="text-subtitle2">Employment Action</div>
                    <div class="text-caption text-grey-7">
                      Select the recommended action for this evaluation type.
                    </div>
                  </div>
                </div>
                <q-select
                  v-model="form.evaluationRemarks.employmentAction"
                  outlined
                  emit-value
                  map-options
                  label="Employment Action"
                  behavior="menu"
                  menu-anchor="bottom left"
                  menu-self="top left"
                  :menu-offset="[0, 4]"
                  popup-content-class="employment-action-menu"
                  :popup-content-style="{
                    maxHeight: 'min(320px, calc(100vh - 32px))',
                  }"
                  :options="employmentActionOptions"
                  :rules="[
                    (value) =>
                      Boolean(value) || 'Employment Action is required.',
                  ]"
                  :disable="isFormReadOnly"
                  @update:model-value="queueAutoSave(true)"
                />
              </div>
            </div>
          </div>
        </q-tab-panel>

        <q-tab-panel name="employee">
          <div class="row q-col-gutter-md">
            <div class="col-12">
              <q-input
                v-model="form.employeeRemarks.comments"
                outlined
                type="textarea"
                label="Comments of the employee"
                :rules="[remarksMinimumRule]"
                :disable="!canEditEmployeeRemarks"
                @update:model-value="queueAutoSave()"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="form.employeeRemarks.suggestion"
                outlined
                type="textarea"
                label="Other areas/department that you would want to explore at work"
                :rules="[remarksMinimumRule]"
                :disable="!canEditEmployeeRemarks"
                @update:model-value="queueAutoSave()"
              />
            </div>
            <div class="col-12">
              <div class="text-subtitle2 q-mb-sm">
                Are you willing to relocate or transfer to another branch?
              </div>
              <q-option-group
                v-model="form.employeeRemarks.transfer"
                :options="[
                  { label: 'YES', value: 'YES' },
                  { label: 'NO', value: 'NO' },
                ]"
                type="radio"
                inline
                :disable="!canEditEmployeeRemarks"
                :class="{
                  'question-missing': isEmployeeFieldMissing('transfer'),
                }"
                @update:model-value="
                  clearEmployeeMark('transfer');
                  queueAutoSave(true);
                "
              />
            </div>
          </div>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <q-dialog
      v-if="!isManualEvaluationRoute"
      v-model="passwordDialog"
      persistent
    >
      <q-card style="min-width: 360px">
        <q-card-section>
          <div class="text-h6">Employee Password</div>
          <div class="text-caption text-grey-7">
            Enter the employee password to save this evaluation.
          </div>
        </q-card-section>
        <q-card-section>
          <q-input
            v-model="employeePassword"
            outlined
            dense
            autofocus
            type="password"
            label="Password"
            @keyup.enter="saveEvaluation"
          />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" no-caps />
          <q-btn
            v-if="!isFormReadOnly"
            color="primary"
            label="Save"
            icon="save"
            no-caps
            :loading="saving"
            @click="saveEvaluation"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <LoadingComponent :isSubmitting="loading || saving" />
  </PageWrapper>
</template>

<style scoped>
.evaluation-form-card {
  border-radius: 8px;
}

.evaluation-tabs-header {
  background: #f4f8ff;
  border-bottom: 1px solid #cfe1ff;
  padding: 10px;
}

.evaluation-tabs {
  background: #eaf2ff;
  border: 1px solid #b8d4ff;
  border-radius: 8px;
  display: grid;
  gap: 6px;
  grid-template-columns: repeat(5, minmax(128px, 1fr));
  overflow-x: auto;
  padding: 6px;
}

.evaluation-tab-button {
  align-items: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 7px;
  color: #1d4f8f;
  cursor: pointer;
  display: flex;
  gap: 9px;
  min-height: 54px;
  min-width: 0;
  padding: 8px 10px 8px 12px;
  position: relative;
  text-align: left;
  transition: background-color 0.18s ease, border-color 0.18s ease,
    box-shadow 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.evaluation-tab-button:hover {
  background: #ffffff;
  border-color: #1976d2;
  color: #0d47a1;
}

.evaluation-tab-button:disabled {
  color: #9ca3af;
  cursor: not-allowed;
  opacity: 0.7;
}

.evaluation-tab-button:disabled:hover {
  background: transparent;
  border-color: transparent;
  color: #9ca3af;
  transform: none;
}

.evaluation-tab-button:disabled .evaluation-tab-icon {
  background: #e5e7eb;
  color: #9ca3af;
}

.evaluation-tab-button:focus-visible {
  outline: 2px solid #1976d2;
  outline-offset: 2px;
}

.evaluation-tab-button--active {
  background: #ffffff;
  border-color: #1976d2;
  box-shadow: 0 10px 20px rgba(25, 118, 210, 0.18);
  color: #0d47a1;
  transform: translateY(-1px);
}

.evaluation-tab-accent {
  background: transparent;
  border-radius: 999px;
  bottom: 7px;
  left: 7px;
  position: absolute;
  top: 7px;
  width: 4px;
}

.evaluation-tab-button--active .evaluation-tab-accent {
  background: #1976d2;
}

.evaluation-tab-icon {
  align-items: center;
  background: #dbeafe;
  border-radius: 7px;
  color: #1976d2;
  display: inline-flex;
  flex: 0 0 34px;
  height: 34px;
  justify-content: center;
  margin-left: 3px;
  width: 34px;
}

.evaluation-tab-button--active .evaluation-tab-icon {
  background: #1976d2;
  color: #ffffff;
}

.evaluation-tab-lock {
  color: #9ca3af;
  flex: 0 0 auto;
  margin-left: auto;
}

.evaluation-tab-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.evaluation-tab-label {
  font-size: 0.9rem;
  font-weight: 800;
  line-height: 1.1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:global(.employment-action-menu) {
  box-sizing: border-box;
  overflow-y: auto;
}

.autosave-row {
  align-items: center;
  display: flex;
  justify-content: flex-end;
  padding-bottom: 8px;
  padding-top: 8px;
}

.autosave-chip {
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  height: 26px;
  margin: 0;
}

.employment-action-panel {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 12px;
}

.evaluation-meta {
  font-size: 1rem;
}

.meta-label {
  color: #64748b;
  font-size: 0.9rem;
  font-weight: 700;
}

.meta-value {
  color: #111827;
  font-size: 1.08rem;
  font-weight: 600;
  line-height: 1.3;
}

.instruction {
  color: #1f2937;
  font-size: 1rem;
  line-height: 1.35;
  margin-bottom: 8px;
}

.rating-guide {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 8px 0 12px;
}

.rating-guide-label {
  color: #475569;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0;
  line-height: 26px;
  margin-right: 4px;
}

.rating-guide-chips {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.rating-chip {
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  height: 26px;
  margin: 0;
  padding: 0 9px;
}

.rating-chip-value {
  min-width: 16px;
  text-align: center;
}

.rating-chip-separator {
  margin: 0 5px;
  opacity: 0.7;
}

.rating-table {
  overflow-x: auto;
  font-size: 1rem;
}

.professional-rating-table :deep(table) {
  table-layout: fixed;
  width: 100%;
}

.rating-table :deep(th),
.rating-table :deep(td) {
  text-align: center;
  vertical-align: middle;
  font-size: 1rem;
  line-height: 1.35;
}

.rating-table :deep(th:nth-child(2)),
.rating-table :deep(td:nth-child(2)) {
  min-width: 360px;
  text-align: left;
}

.professional-rating-table :deep(th:nth-child(2)),
.professional-rating-table :deep(td:nth-child(2)) {
  max-width: 360px;
  min-width: 260px;
  overflow-wrap: anywhere;
  white-space: normal;
  width: 34%;
  word-break: break-word;
}

.professional-rating-table :deep(td:nth-child(2)) {
  vertical-align: top;
}

.professional-rating-table :deep(.particulars-cell) {
  overflow-wrap: anywhere;
  white-space: normal;
  word-break: break-word;
}

.professional-rating-table :deep(.professional-no-col) {
  width: 44px;
}

.professional-rating-table :deep(.professional-particulars-col) {
  width: 34%;
}

.professional-rating-table :deep(.professional-rating-col) {
  width: 46px;
}

.professional-rating-table :deep(.professional-na-col) {
  width: 44px;
}

.professional-rating-table :deep(.professional-action-col) {
  width: 64px;
}

.professional-rating-table :deep(th.remarks-header),
.professional-rating-table :deep(td.remarks-cell) {
  min-width: 0;
  width: auto;
}

.professional-rating-table :deep(tbody td) {
  padding-bottom: 3px !important;
  padding-top: 3px !important;
}

.professional-rating-table :deep(.q-radio),
.professional-rating-table :deep(.q-checkbox) {
  min-height: 24px;
}

.remarks-cell {
  height: 1px;
  padding: 3px 8px !important;
  text-align: left !important;
  vertical-align: top !important;
  white-space: normal;
}

.professional-remarks-input {
  height: 100%;
  min-width: 0;
  width: 100%;
}

.professional-remarks-input :deep(.q-field__inner) {
  height: 100%;
}

.professional-remarks-input :deep(.q-field__control) {
  height: 100%;
  min-height: 32px;
  width: 100%;
}

.professional-remarks-input :deep(.q-field__native) {
  height: 100%;
  line-height: 1.3;
  min-height: 22px;
  padding-bottom: 4px;
  padding-top: 4px;
  resize: none;
}

.professional-remarks-input :deep(.q-field__control-container) {
  height: 100%;
  padding-top: 0;
}

.professional-actions {
  border-top: 1px solid #dbeafe;
  margin: 16px 0 0;
  padding-top: 12px;
}

.professional-add-panel {
  align-items: stretch;
  background: #f4f8ff;
  border: 1px solid #bfd8ff;
  border-radius: 8px;
  box-shadow: 0 8px 18px rgba(25, 118, 210, 0.08);
  display: grid;
  gap: 10px;
  grid-template-columns: minmax(180px, 0.7fr) minmax(360px, 1.3fr);
  padding: 14px;
}

.professional-add-title {
  color: #0d47a1;
  font-weight: 800;
}

.professional-add-caption {
  color: #475569;
  font-size: 0.86rem;
  line-height: 1.35;
  margin-top: 3px;
}

.professional-add-options {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(2, minmax(210px, 1fr));
}

.professional-add-option {
  align-items: center;
  background: #ffffff;
  border: 1px solid #cfe1ff;
  border-radius: 6px;
  color: #1d4f8f;
  cursor: pointer;
  display: flex;
  gap: 9px;
  justify-content: space-between;
  min-height: 62px;
  padding: 10px 12px;
  text-align: left;
  transition: background 0.15s ease, border-color 0.15s ease,
    box-shadow 0.15s ease, transform 0.15s ease;
}

.professional-add-option:hover {
  background: #eaf2ff;
  border-color: #1976d2;
  box-shadow: 0 6px 14px rgba(25, 118, 210, 0.14);
  color: #0d47a1;
  transform: translateY(-1px);
}

.professional-add-option span {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
}

.professional-add-option strong {
  font-size: 0.84rem;
  line-height: 1.15;
}

.professional-add-option small {
  color: #64748b;
  font-size: 0.72rem;
  line-height: 1.15;
}

.professional-add-option:hover small {
  color: #2563a5;
}

.add-option-plus {
  color: #1976d2;
  opacity: 0.85;
}

.professional-add-title {
  color: #111827;
  font-size: 0.95rem;
  font-weight: 800;
  line-height: 1.2;
}

.professional-add-caption {
  color: #64748b;
  font-size: 0.8rem;
  line-height: 1.3;
  margin-top: 2px;
}

.professional-particulars-input {
  min-width: 0;
  width: 100%;
}

.section-title .professional-particulars-input,
.new-professional-row .professional-particulars-input {
  width: 100%;
}

.professional-particulars-input :deep(.q-field__control) {
  background: #ffffff;
  min-height: 36px;
}

.professional-particulars-input :deep(.q-field__native) {
  line-height: 1.3;
  min-height: 22px;
  padding-bottom: 4px;
  padding-top: 4px;
  resize: none;
}

.professional-group-header {
  background: #f8fafc;
}

.action-header {
  min-width: 84px;
}

.professional-action-cell {
  min-width: 84px;
  padding-left: 4px !important;
  padding-right: 4px !important;
}

.single-parent-row td {
  background: #f1f5f9;
}

.single-parent-label-cell {
  color: #111827;
  font-weight: 800;
  padding-left: 6px !important;
  padding-right: 6px !important;
  text-align: right !important;
  vertical-align: top !important;
}

.single-parent-row .single-parent-particulars {
  color: #111827;
  font-weight: 800;
  vertical-align: top;
}

.single-parent-content {
  align-items: flex-start;
  display: flex;
  gap: 2px;
  min-width: 0;
  width: 100%;
}

.single-parent-content span {
  min-width: 0;
  overflow-wrap: anywhere;
  white-space: normal;
  word-break: break-word;
}

.single-parent-content .professional-particulars-input {
  flex: 1;
}

.single-inline-no {
  margin-right: 6px;
}

.professional-row-actions,
.section-heading {
  align-items: center;
  display: flex;
  gap: 6px;
}

.section-heading {
  justify-content: space-between;
}

.section-title {
  align-items: flex-start;
  display: flex;
  flex: 1;
  gap: 6px;
  min-width: 0;
  overflow-wrap: anywhere;
  white-space: normal;
  word-break: break-word;
}

.professional-icon-btn {
  background: rgba(255, 255, 255, 0.72);
}

.new-professional-row td {
  background: #fbfdff;
}

.new-professional-row td:first-child {
  border-left: 3px solid #1976d2;
}

.section-row td {
  background: #f1f5f9;
  color: #111827;
  font-weight: 700;
  font-size: 1.04rem;
  padding-bottom: 5px !important;
  padding-top: 5px !important;
  text-align: left !important;
}

.section-row.new-section-row td {
  background: #eef6ff;
}

.previous-remarks {
  border-left: 3px solid #2f70af;
  background: #f8fafc;
  padding: 10px 12px;
}

.previous-remarks-title {
  color: #1f2937;
  font-size: 0.95rem;
  font-weight: 800;
  margin-bottom: 8px;
}

.previous-remarks-item + .previous-remarks-item {
  border-top: 1px solid #e2e8f0;
  margin-top: 8px;
  padding-top: 8px;
}

.previous-remarks-label {
  color: #334155;
  font-weight: 700;
  margin-bottom: 4px;
}

.previous-remarks-grid {
  color: #111827;
  display: grid;
  font-size: 0.95rem;
  gap: 4px;
}

.previous-remarks-grid span {
  color: #475569;
  font-weight: 700;
}

.accuracy-group {
  border-left: 2px solid #64748b !important;
}

.rating-missing {
  background: #fff1f2 !important;
  box-shadow: inset 0 0 0 2px #e11d48;
}

.rating-missing :deep(.q-radio__inner),
.rating-missing :deep(.q-checkbox__inner) {
  color: #e11d48;
}

.question-missing {
  background: #fff1f2;
  border: 1px solid #e11d48;
  border-radius: 8px;
  padding: 6px 8px;
}

.question-missing :deep(.q-radio__inner) {
  color: #e11d48;
}

@media (max-width: 700px) {
  .evaluation-tabs-header {
    padding: 7px;
  }

  .evaluation-tabs {
    grid-auto-columns: minmax(176px, 72vw);
    grid-auto-flow: column;
    grid-template-columns: none;
  }

  .evaluation-tab-button {
    min-height: 52px;
  }

  .evaluation-tab-label {
    font-size: 0.84rem;
  }

  .professional-add-panel {
    align-items: stretch;
    grid-template-columns: 1fr;
  }

  .professional-add-options {
    grid-template-columns: 1fr;
  }

  .professional-rating-table :deep(th:nth-child(2)),
  .professional-rating-table :deep(td:nth-child(2)) {
    max-width: 280px;
    min-width: 200px;
    width: 32%;
  }

  .professional-remarks-input {
    min-width: 0;
  }
}
</style>
