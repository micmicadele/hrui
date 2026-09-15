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
import { dedupeResponsibilities } from "./utils/dedupeResponsibilities";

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
const savedFormSnapshot = ref("");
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

const getProfessionalSectionTitle = (section) => {
  const parentSource = section.parent || {};

  return section.title || parentSource.attribute || parentSource.title || "";
};

const dedupeProfessionalSections = (sections = []) =>
  dedupeResponsibilities(sections, {
    getParentText: getProfessionalSectionTitle,
    getChildText: (row) => row?.attribute || row?.title,
  });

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
  dedupeProfessionalSections(sections).map((section, sectionIndex) => {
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
  no: parent ? "" : ordinal,
  display_no: parent ? "" : ordinal,
  display_number: parent ? "" : ordinal,
  number: parent ? "" : ordinal,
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

const getFormSnapshot = () =>
  JSON.stringify({
    professionalSkills: form.professionalSkillSections.map((section) => ({
      uid: section.uid || null,
      title: String(section.title || "").trim(),
      ordinal: Number(section.ordinal || 0),
      hasChildren: Boolean(section.hasChildren),
      parent: {
        uid: section.parent?.uid || null,
        attribute: String(section.parent?.attribute || "").trim(),
        punctual: section.parent?.na ? 0 : section.parent?.punctual || 0,
        accuracy: section.parent?.na ? 0 : section.parent?.accuracy || 0,
        na: Boolean(section.parent?.na),
        remarks: section.parent?.remarks || "",
      },
      rows: section.rows.map((row) => ({
        uid: row.uid || null,
        attribute: String(row.attribute || "").trim(),
        punctual: row.na ? 0 : row.punctual || 0,
        accuracy: row.na ? 0 : row.accuracy || 0,
        na: Boolean(row.na),
        remarks: row.remarks || "",
      })),
    })),
    workAttributes: form.workAttributes.map((row) => ({
      uid: row.uid || null,
      accuracy: row.accuracy || 0,
    })),
    personalAttributes: form.personalAttributes.map((row) => ({
      uid: row.uid || null,
      accuracy: row.accuracy || 0,
    })),
    evaluationRemarks: {
      ...form.evaluationRemarks,
      employmentAction: shouldShowEmploymentAction.value
        ? normalizeEmploymentAction(form.evaluationRemarks.employmentAction)
        : "",
    },
    employeeRemarks: { ...form.employeeRemarks },
    evaluatorSlot: activeEvaluatorSlot.value,
  });

const markFormSaved = () => {
  savedFormSnapshot.value = getFormSnapshot();
};

const isFormSaved = () =>
  Boolean(savedFormSnapshot.value) &&
  getFormSnapshot() === savedFormSnapshot.value;

const syncAutosaveStatus = () => {
  if (autosaveInFlight.value) {
    autosaveQueued = true;
    return false;
  }

  if (isFormSaved()) {
    clearPendingAutoSave();
    autosaveErrorMessage.value = "";
    autosaveStatus.value = "saved";
    return true;
  }

  autosaveStatus.value = "dirty";
  return false;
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

  if (!autosaveInFlight.value && isFormSaved()) {
    autosaveStatus.value = "saved";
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
    const payload = buildEvaluationPayload();

    const response = await evaluationStore.autosaveEvaluationForm(
      evaluationHeadId.value,
      {
        ...payload,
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

    if (!autosaveQueued) {
      markFormSaved();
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

  if (syncAutosaveStatus()) {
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
    markFormSaved();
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

    markFormSaved();
    autosaveStatus.value = "saved";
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

    markFormSaved();
    autosaveStatus.value = "saved";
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

  syncAutosaveStatus();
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
  syncAutosaveStatus();
};

const addProfessionalSubResponsibility = (section) => {
  if (!section.hasChildren) {
    section.hasChildren = true;
    section.rows = [];
  }

  section.rows.push(buildProfessionalRow());
  refreshProfessionalDisplayNumbers();
  syncAutosaveStatus();
};

const removeNewProfessionalResponsibility = (section) => {
  if (section.parent?.uid) {
    return;
  }

  form.professionalSkillSections = form.professionalSkillSections.filter(
    (item) => item !== section
  );
  refreshProfessionalDisplayNumbers();
  syncAutosaveStatus();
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
  syncAutosaveStatus();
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
                  <td colspan="12">
                    <div class="section-heading">
                      <div class="section-title">
                        <span class="professional-section-no"
                          >{{ section.displayNo }}.</span
                        >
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
                    </div>
                  </td>
                  <td
                    v-if="canEditProfessionalStructure"
                    class="professional-action-cell section-action-cell"
                  >
                    <div class="professional-row-actions">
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
                      <span
                        v-else
                        class="professional-action-placeholder"
                        aria-hidden="true"
                      ></span>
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
                      <span
                        v-else
                        class="professional-action-placeholder"
                        aria-hidden="true"
                      ></span>
                      <q-btn
                        v-if="row.isNew"
                        dense
                        flat
                        icon="delete"
                        round
                        color="negative"
                        class="professional-icon-btn"
                        @click="
                          section.hasChildren
                            ? removeNewProfessionalSubResponsibility(
                                section,
                                row
                              )
                            : removeNewProfessionalResponsibility(section)
                        "
                      >
                        <q-tooltip>
                          {{
                            section.hasChildren
                              ? "Remove new sub responsibility"
                              : "Remove new responsibility"
                          }}
                        </q-tooltip>
                      </q-btn>
                      <span
                        v-else
                        class="professional-action-placeholder"
                        aria-hidden="true"
                      ></span>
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
                <td class="text-left" style="width: 34%">
                  {{ row.attribute }}
                </td>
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

<style scoped src="./EvaluationFormPage.css"></style>

<style scoped>
table {
  width: 100%;
  max-width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}

th,
td {
  white-space: normal !important;
  overflow-wrap: anywhere;
  word-break: break-word;
  vertical-align: top;
}

/* No. column */
th:first-child,
td:first-child {
  width: 60px;
  text-align: center;
}

/* Particulars column */
th:nth-child(2),
td:nth-child(2) {
  width: auto;
  text-align: left;
}
</style>
