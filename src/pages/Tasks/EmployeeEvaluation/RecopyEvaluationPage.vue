<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { useRouter } from "vue-router";
import { api } from "src/boot/axios";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import {
  cleanResponsibilityText,
  dedupeResponsibilities,
} from "./utils/dedupeResponsibilities";

const $q = useQuasar();
const router = useRouter();
const emp_id = SessionStorage.getItem("auth-store");
const link = {
  dashboard_page: () =>
    router.push({ name: "hr-route-evaluation-monitoring-dashboard" }),
};

const activeTab = ref("employee");
const loadingOptions = ref(false);
const loadingBatchEmployees = ref(false);
const processing = ref(false);
const employees = ref([]);
const employeeOptions = ref([]);
const loadingJobDescription = ref(false);
const jobDescriptionHierarchy = ref([]);
const jobDescriptionError = ref("");
const newEvaluationBlocked = ref(false);
const newEvaluationBlockMessage = ref("");
const allBranchOptions = ref([]);
const branchOptions = ref([]);
const allDepartmentOptions = ref([]);
const departmentOptions = ref([]);
const allEvaluatorOptions = ref([]);
const evaluatorOptions = ref([]);
const allFinalEvaluatorOptions = ref([]);
const finalEvaluatorOptions = ref([]);
const batchEmployees = ref([]);
const selectedBatchEmployees = ref([]);
const batchJdReviews = reactive({});
const sourcePeriodEvaluationCache = new Map();
const evaluationFormPayloadCache = new Map();
const evaluationFormResponsibilitiesCache = new Map();
const resolvedPositionJobDescriptionCache = new Map();
const newPeriodFromPopup = ref(null);
const newPeriodToPopup = ref(null);
const recopySourceFromPopup = ref(null);
const recopySourceToPopup = ref(null);
const recopyTargetFromPopup = ref(null);
const recopyTargetToPopup = ref(null);
const newEffectivityPopup = ref(null);
const newPostDatePopup = ref(null);
const recopyEffectivityPopup = ref(null);
const recopyPostDatePopup = ref(null);
let jobDescriptionRequestId = 0;

const perEmployee = reactive({
  employee: null,
  evaluationType: null,
  periodFrom: null,
  periodTo: null,
  effectivityDate: null,
  postDate: null,
  firstEvaluator: null,
  secondEvaluator: null,
  finalEvaluator: null,
});

const perBatch = reactive({
  branch: null,
  department: null,
  evaluationType: null,
  sourceFrom: null,
  sourceTo: null,
});

const common = reactive({
  evaluationType: null,
  periodFrom: null,
  periodTo: null,
  effectivityDate: null,
  postDate: null,
  firstEvaluator: null,
  secondEvaluator: null,
  finalEvaluator: null,
});

const progress = reactive({
  current: 0,
  total: 0,
  percent: 0,
  currentEmployee: "",
});

const jdDialog = reactive({
  show: false,
  mode: "",
  employee: null,
  parentIndex: -1,
  childIndex: -1,
  text: "",
  parentText: "",
  deleteMode: "with-children",
});

const evaluationTypes = [
  "3rd Month",
  "5th Month",
  "For Promotion",
  "Semi Annual",
  "Annual",
  "Contractual",
];

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const defaultEvaluationAttributeGroups = [
  {
    code: 2,
    title: "Work Attribute",
    attributes: [
      "Ability to assume the position of co-department employee in their absence.",
      "Ability to maintain harmony & harness team effort in the department.",
      "Judgement: Ability to make a decision or form an opinion objectively.",
      "Ability to handle time management and to work under pressure.",
      "Resourcefulness and reliability as a worker.",
      "Efficiency in extending assistance to co-employees.",
      "Readiness and willingness to perform other duties as need arises or as required by superiors.",
      "Clarity in communicating ideas both in oral and written.",
      "Punctuality and regularity in reporting for work.",
    ],
  },
  {
    code: 3,
    title: "Professional Attribute",
    attributes: [
      "Trustworthy: Can keep confidential information/matters to self.",
      "Integrity: Honest, morally upright.",
      "Cooperation: Ability to work harmoniously with others towards the achievement of goals.",
      "Willingly and easily fits into the group.",
      "Exemplifies desirable values and attitude. Patient and tolerant of others' shortcomings.",
      "Dignified and refined in her manner of dressing as well as bearing.",
      "Shows respect to Superiors and authority.",
      "Renders extra service to the company beyond that of normal duties.",
      "Display good customer relations.",
      "Efficiency in getting different views, opinions, concerns from others. Encourages free and open communication (suggestions, comments, criticisms).",
    ],
  },
];

const batchColumns = [
  {
    name: "name",
    label: "Name",
    align: "left",
    field: (row) => getEmployeeName(row),
    sortable: true,
  },
  {
    name: "position",
    label: "Position",
    align: "left",
    field: (row) => getEmployeePosition(row),
    sortable: true,
  },
];

const toArray = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  return payload?.data || payload?.rows || payload?.items || [];
};

const getJobDescriptionOrder = (row) =>
  Number(row?.order ?? row?.Order ?? row?.orderno ?? row?.OrderNo ?? 0);

const getJobDescriptionHead = (row) =>
  Number(row?.head ?? row?.Head ?? row?.parent_id ?? row?.parentId ?? 0);

const getJobDescriptionType = (row) =>
  Number(row?.type ?? row?.Type ?? row?.row_type ?? 0);

const getJobDescriptionText = (row) =>
  row?.desc ||
  row?.Desc ||
  row?.description ||
  row?.Description ||
  row?.attribute ||
  row?.Attribute ||
  "";

const hasJobDescriptionHierarchyFields = (row) =>
  row?.type !== undefined ||
  row?.Type !== undefined ||
  row?.head !== undefined ||
  row?.Head !== undefined;

const sortJobDescriptionRows = (rows) =>
  [...rows].sort(
    (first, second) =>
      getJobDescriptionOrder(first) - getJobDescriptionOrder(second) ||
      Number(first?.id || first?.ID || 0) - Number(second?.id || second?.ID || 0)
  );

const buildJobDescriptionHierarchy = (rows) => {
  const parents = sortJobDescriptionRows(
    rows.filter(
      (row) => getJobDescriptionType(row) === 1 || getJobDescriptionHead(row) === 0
    )
  );
  const children = rows.filter(
    (row) => getJobDescriptionType(row) === 2 && getJobDescriptionHead(row) !== 0
  );

  return parents.map((parent) => ({
    ...parent,
    children: sortJobDescriptionRows(
      children.filter(
        (child) => getJobDescriptionHead(child) === Number(parent.id || parent.ID)
      )
    ),
  }));
};

const normalizeJobDescriptionPayload = (payload) => {
  const rows = Array.isArray(payload)
    ? payload
    : payload?.data || payload?.hierarchy || payload?.rows || [];

  if (!Array.isArray(rows)) {
    return [];
  }

  if (rows.length && !rows.some(hasJobDescriptionHierarchyFields)) {
    return [
      {
        id: "job-responsibilities",
        head: 0,
        type: 1,
        order: 1,
        desc: "Job Responsibilities",
        children: rows.map((row, index) => ({
          ...row,
          id: row?.id || row?.ID || `job-responsibility-${index + 1}`,
          head: "job-responsibilities",
          type: 2,
          order: row?.order || row?.Order || index + 1,
          desc: getJobDescriptionText(row),
        })),
      },
    ];
  }

  const hasNestedRows = rows.some(
    (row) => Array.isArray(row?.children) || Array.isArray(row?.subDescription)
  );

  if (hasNestedRows) {
    return sortJobDescriptionRows(rows).map((parent) => ({
      ...parent,
      children: sortJobDescriptionRows(
        parent.children || parent.subDescription || []
      ),
    }));
  }

  return buildJobDescriptionHierarchy(rows);
};

const sortedJobDescriptionHierarchy = computed(() =>
  sortJobDescriptionRows(jobDescriptionHierarchy.value).map((parent) => ({
    ...parent,
    children: sortJobDescriptionRows(parent.children || []),
  }))
);

const getEmployeeId = (employee) =>
  employee?.EmpID ||
  employee?.EmpId ||
  employee?.empID ||
  employee?.empid ||
  employee?.EmployeeEmpID ||
  employee?.EmployeeEmpId ||
  employee?.employeeEmpID ||
  employee?.employee_id ||
  employee?.EmployeeID ||
  employee?.employeeID ||
  employee?.employeeId ||
  employee?.id;

const getEmployeeName = (employee) =>
  employee?.Wname ||
  employee?.wname ||
  employee?.name ||
  employee?.Employee ||
  employee?.employee_name ||
  "-";

const getEmployeePosition = (employee) =>
  employee?.positn ||
  employee?.Position ||
  employee?.position ||
  employee?.Positn ||
  employee?.position_name ||
  employee?.PositionName ||
  employee?.positionName ||
  employee?.position_title ||
  employee?.PositionTitle ||
  employee?.job_title ||
  employee?.JobTitle ||
  employee?.designation ||
  employee?.Designation ||
  "-";

const getEmployeePositionId = (employee) =>
  employee?.current_position_id ||
  employee?.CurrentPositionID ||
  employee?.currentPositionID ||
  employee?.currentPositionId ||
  employee?.position_uid ||
  employee?.PositionUID ||
  employee?.positionUID ||
  employee?.positionUid ||
  employee?.position_id ||
  employee?.PositionID ||
  employee?.positionID ||
  employee?.positionId ||
  employee?.position_code ||
  employee?.PositionCode ||
  employee?.positionCode ||
  employee?.poscode ||
  employee?.PosCode ||
  employee?.posid ||
  employee?.PosID ||
  "";

const getEvaluationPositionId = (evaluation) =>
  evaluation?.previous_position_id ||
  evaluation?.PreviousPositionID ||
  evaluation?.position_id ||
  evaluation?.PositionID ||
  evaluation?.positionID ||
  evaluation?.positionId ||
  evaluation?.posid ||
  evaluation?.PosID ||
  "";

const normalizePositionName = (position) =>
  String(position || "")
    .normalize("NFKD")
    .trim()
    .replace(/[‐‑‒–—―]/g, "-")
    .replace(/\s+/g, " ")
    .toLowerCase();

const removeActingTitle = (position) =>
  normalizePositionName(position).replace(/^acting(?:\s*[-/]\s*|\s+)/, "");

const hasActingTitle = (position) =>
  /^acting(?:\s*[-/]\s*|\s+)/.test(normalizePositionName(position));

const isOnlyActingChange = (
  currentPosition,
  previousPosition
) => {
  const normalizedCurrentPosition = normalizePositionName(currentPosition);
  const normalizedPreviousPosition = normalizePositionName(previousPosition);

  return (
    normalizedCurrentPosition &&
    normalizedPreviousPosition &&
    normalizedCurrentPosition !== normalizedPreviousPosition &&
    hasActingTitle(currentPosition) !==
      hasActingTitle(previousPosition) &&
    removeActingTitle(currentPosition) ===
      removeActingTitle(previousPosition)
  );
};

const normalizePositionMatchValue = (position) =>
  String(position || "")
    .normalize("NFKD")
    .trim()
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/\s+/g, " ")
    .toUpperCase();

const normalizePositionId = (positionId) =>
  String(positionId || "")
    .trim()
    .toUpperCase();

const normalizeEvaluationType = (type) =>
  String(type || "")
    .trim()
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();

const normalizePeriodValue = (period) => String(period || "").slice(0, 7);

const positionChangeMessage =
  "This employee's current position is different from the previous evaluation.";

const getEmployeeReviewKey = (employee) => String(getEmployeeId(employee) || "");

const getResponsibilityText = (responsibility) =>
  typeof responsibility === "object"
    ? responsibility.text ||
      responsibility.Text ||
      responsibility.description ||
      responsibility.Description ||
      responsibility.attribute ||
      responsibility.Attribute ||
      responsibility.title ||
      responsibility.Title ||
      responsibility.desc ||
      responsibility.Desc ||
      ""
    : responsibility;

const createJdResponsibility = (responsibility = "", meta = {}) => {
  const text = String(getResponsibilityText(responsibility) || "").trim();
  const sourceUid =
    responsibility?.sourceUid ||
    responsibility?.source_uid ||
    responsibility?.uid ||
    responsibility?.id ||
    meta.sourceUid ||
    meta.source_uid ||
    meta.uid ||
    meta.id ||
    null;
  const sourceOrdinal =
    responsibility?.sourceOrdinal ||
    responsibility?.source_ordinal ||
    responsibility?.ordinal ||
    responsibility?.order ||
    meta.sourceOrdinal ||
    meta.source_ordinal ||
    meta.ordinal ||
    meta.order ||
    null;

  return {
    id: sourceUid || `${Date.now()}-${Math.random()}`,
    sourceUid,
    sourceOrdinal: sourceOrdinal ? Number(sourceOrdinal) : null,
    text,
    originalText: text,
    isNew: !sourceUid,
    parentUid:
      responsibility?.parentUid ||
      responsibility?.parent_uid ||
      meta.parentUid ||
      meta.parent_uid ||
      null,
    clientKey: meta.clientKey || meta.client_key || null,
    parentClientKey: meta.parentClientKey || meta.parent_client_key || null,
    children: getResponsibilityChildren(responsibility, sourceUid),
  };
};

const getResponsibilityChildren = (responsibility, parentUid = null) => {
  if (!responsibility || typeof responsibility !== "object") {
    return [];
  }

  const children =
    responsibility.children ||
    responsibility.subDescription ||
    responsibility.sub_description ||
    responsibility.items ||
    [];

  return toArray(children)
    .filter((child) => {
      const childUid = child?.uid || child?.UID || child?.id || child?.ID || null;

      return (
        String(getResponsibilityText(child) || "").trim() &&
        !child?.is_parent &&
        (!parentUid || String(childUid) !== String(parentUid))
      );
    })
    .map((child) => ({
      ...createJdResponsibility({ ...child, children: [] }),
      parentUid,
    }));
};

const getReviewPositionValue = (employee, keys = []) => {
  for (const key of keys) {
    const value = employee?.[key];

    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return value;
    }
  }

  return "";
};

const getLatestPreviousEvaluation = (rows = []) => {
  const sourceTo = normalizePeriodValue(perBatch.sourceTo);
  const sourceType = normalizeEvaluationType(perBatch.evaluationType);
  const candidates = rows.filter((row) => {
    const endPeriod = normalizePeriodValue(row?.Endperiod || row?.endperiod);
    const rowType = normalizeEvaluationType(row?.Type || row?.type);

    return (
      endPeriod &&
      (!sourceTo || endPeriod <= sourceTo) &&
      (!sourceType || !rowType || rowType === sourceType)
    );
  });

  return candidates.sort((first, second) =>
    normalizePeriodValue(second?.Endperiod || second?.endperiod).localeCompare(
      normalizePeriodValue(first?.Endperiod || first?.endperiod)
    )
  )[0];
};

const sortEvaluationsNewestFirst = (rows = []) =>
  [...rows].sort((first, second) =>
    normalizePeriodValue(second?.Endperiod || second?.endperiod).localeCompare(
      normalizePeriodValue(first?.Endperiod || first?.endperiod)
    )
  );

const getEvaluationPeriodFrom = (evaluation) =>
  normalizePeriodValue(
    evaluation?.Startperiod ||
      evaluation?.startperiod ||
      evaluation?.StartPeriod ||
      evaluation?.start_period ||
      evaluation?.period_from ||
      evaluation?.PeriodFrom ||
      evaluation?.from
  );

const getEvaluationPeriodTo = (evaluation) =>
  normalizePeriodValue(
    evaluation?.Endperiod ||
      evaluation?.endperiod ||
      evaluation?.EndPeriod ||
      evaluation?.end_period ||
      evaluation?.period_to ||
      evaluation?.PeriodTo ||
      evaluation?.to
  );

const isSelectedSourcePeriodEvaluation = (evaluation) => {
  const sourceFrom = normalizePeriodValue(perBatch.sourceFrom);
  const sourceTo = normalizePeriodValue(perBatch.sourceTo);
  const periodFrom = getEvaluationPeriodFrom(evaluation);
  const periodTo = getEvaluationPeriodTo(evaluation);

  return (
    Boolean(sourceFrom && sourceTo && periodFrom && periodTo) &&
    periodFrom === sourceFrom &&
    periodTo === sourceTo
  );
};

const getEvaluationPeriodPosition = (evaluation) => ({
  id: getEvaluationPositionId(evaluation),
  name:
    getReviewPositionValue(evaluation, [
      "Position",
      "position",
      "positn",
      "Positn",
      "position_name",
      "PositionName",
      "positionName",
      "position_title",
      "PositionTitle",
      "job_title",
      "JobTitle",
      "designation",
      "Designation",
    ]),
});

const getCurrentPositionForCopySource = (employee) => ({
  id: getEmployeePositionId(employee),
  name: getEmployeePosition(employee),
});

const hasSamePeriodPosition = (sourcePosition, candidatePosition) => {
  const sourcePositionId = normalizePositionId(sourcePosition?.id);
  const candidatePositionId = normalizePositionId(candidatePosition?.id);

  if (sourcePositionId && candidatePositionId) {
    return sourcePositionId === candidatePositionId;
  }

  const sourcePositionName = normalizePositionMatchValue(sourcePosition?.name);
  const candidatePositionName = normalizePositionMatchValue(candidatePosition?.name);

  return (
    Boolean(sourcePositionName && candidatePositionName) &&
    sourcePositionName !== "-" &&
    candidatePositionName !== "-" &&
    sourcePositionName === candidatePositionName
  );
};

const hasPeriodPosition = (position) =>
  Boolean(
    normalizePositionId(position?.id) ||
      normalizePositionMatchValue(position?.name)
  );

const getEvaluationFormPayload = async (headId) => {
  if (!headId) {
    return null;
  }

  if (!evaluationFormPayloadCache.has(headId)) {
    const formResponse = await api.get(
      `/api/tasks/evaluation-monitoring/form/${headId}`
    );

    evaluationFormPayloadCache.set(headId, formResponse.data);
  }

  return evaluationFormPayloadCache.get(headId);
};

const splitJobDescriptionResponsibilities = (content) =>
  String(content || "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
    .map(createJdResponsibility);

const buildJobDescriptionContent = (review) =>
  (review?.responsibilities || [])
    .map((responsibility) => String(responsibility.text || "").trim())
    .filter(Boolean)
    .join("\n");

const buildPositionProfileResponsibilities = (review) =>
  (review?.responsibilities || [])
    .map((responsibility, index) => ({
      uid: responsibility.sourceUid || null,
      source_uid: responsibility.sourceUid || null,
      client_key: responsibility.clientKey || null,
      is_new: !responsibility.sourceUid,
      action: responsibility.sourceUid ? "update" : "insert",
      order: index + 1,
      description: String(responsibility.text || "").trim(),
      children: (responsibility.children || [])
        .map((child, childIndex) => ({
          uid: child.sourceUid || null,
          source_uid: child.sourceUid || null,
          head: responsibility.sourceUid || null,
          parent_uid: responsibility.sourceUid || null,
          parent_client_key: responsibility.clientKey || child.parentClientKey || null,
          is_new: !child.sourceUid,
          action: child.sourceUid ? "update" : "insert",
          order: childIndex + 1,
          description: String(child.text || "").trim(),
        }))
        .filter((child) => child.description),
    }))
    .filter((responsibility) => responsibility.description);

const mapJobDescriptionHierarchyToResponsibilities = (hierarchy = []) =>
  hierarchy
    .map((parent) => ({
      text: getJobDescriptionText(parent),
      uid: parent?.uid || parent?.id || parent?.UID || parent?.ID || null,
      ordinal: parent?.ordinal || parent?.order || parent?.Ordinal || parent?.Order,
      children: toArray(parent.children || parent.subDescription).map((child) => ({
        text: getJobDescriptionText(child),
        uid: child?.uid || child?.id || child?.UID || child?.ID || null,
        ordinal:
          child?.ordinal || child?.order || child?.Ordinal || child?.Order || null,
      })),
    }))
    .filter((responsibility) => responsibility.text);

const getPreviousJobDescriptionFromPayload = (payload) => {
  const value =
    payload?.previous_job_description ||
    payload?.previousJobDescription ||
    payload?.previous_jd ||
    payload?.previousJD ||
    payload?.jd ||
    payload?.job_description ||
    payload?.jobDescription ||
    payload?.jd_responsibilities ||
    payload?.responsibilities ||
    payload?.evaluatorbody ||
    payload?.evaluator_body ||
    payload?.professionalSkills ||
    payload?.data ||
    payload;

  if (typeof value === "string") {
    return splitJobDescriptionResponsibilities(value).map(
      (responsibility) => responsibility.text
    );
  }

  if (Array.isArray(value)) {
    if (value.some(hasJobDescriptionHierarchyFields)) {
      return mapJobDescriptionHierarchyToResponsibilities(
        normalizeJobDescriptionPayload(value)
      );
    }

    return value.map(getJobDescriptionText).filter(Boolean);
  }

  if (Array.isArray(value?.rows) || Array.isArray(value?.hierarchy)) {
    return mapJobDescriptionHierarchyToResponsibilities(
      normalizeJobDescriptionPayload(value)
    );
  }

  return [];
};

const getPreviousEvaluationFormResponsibilities = (payload) =>
  (payload?.professionalSkills || [])
    .map((section) => {
      const source = section?.parent || section?.items?.[0] || section || {};
      const children = toArray(section?.children || section?.items || [])
        .filter((item) => {
          const itemUid = item?.uid || item?.UID || item?.id || item?.ID || null;
          const parentUid =
            source?.uid || source?.UID || source?.id || source?.ID || null;

          return (
            !item?.is_parent &&
            (!parentUid || String(itemUid) !== String(parentUid)) &&
            String(getResponsibilityText(item) || "").trim()
          );
        });

      return {
        text:
          section?.title ||
          source?.attribute ||
          source?.Attribute ||
          "",
        uid: source?.uid || source?.UID || source?.id || source?.ID || null,
        ordinal:
          section?.ordinal ||
          section?.order ||
          source?.ordinal ||
          source?.Ordinal ||
          null,
        children,
      };
    })
    .filter((responsibility) => responsibility.text);

const cleanJdText = (value) =>
  cleanResponsibilityText(value);

const dedupeJdResponsibilities = (responsibilities = []) =>
  dedupeResponsibilities(responsibilities, {
    getParentText: getResponsibilityText,
    getChildText: getResponsibilityText,
    getChildren: (responsibility) => toArray(responsibility.children),
    setParentText: (responsibility, text) => ({
      ...responsibility,
      text,
    }),
  });

const makeJdKey = (responsibilities = []) =>
  responsibilities
    .map((responsibility) => {
      const parentText = cleanJdText(
        getResponsibilityText(responsibility)
      );
      const childText = toArray(responsibility?.children)
        .map((child) =>
          cleanJdText(getResponsibilityText(child))
        )
        .filter(Boolean)
        .join(">");

      return [parentText, childText].filter(Boolean).join(">");
    })
    .filter(Boolean)
    .join("|");

const listJdText = (responsibilities = []) =>
  responsibilities
    .flatMap((responsibility) => [
      cleanJdText(getResponsibilityText(responsibility)),
      ...toArray(responsibility?.children).map((child) =>
        cleanJdText(getResponsibilityText(child))
      ),
    ])
    .filter(Boolean)
    .join("|");

const isSameJd = (
  previousResponsibilities = [],
  currentResponsibilities = []
) => {
  const previousFingerprint = makeJdKey(
    previousResponsibilities
  );
  const currentFingerprint = makeJdKey(
    currentResponsibilities
  );
  const previousFlatText = listJdText(previousResponsibilities);
  const currentFlatText = listJdText(currentResponsibilities);

  return (
    (Boolean(previousFingerprint && currentFingerprint) &&
      previousFingerprint === currentFingerprint) ||
    (Boolean(previousFlatText && currentFlatText) &&
      previousFlatText === currentFlatText)
  );
};

const fetchPositionJd = async ({ positionId, position }) => {
  const cacheKey = [
    normalizePositionId(positionId),
    normalizePositionMatchValue(position),
  ].join("|");

  if (resolvedPositionJobDescriptionCache.has(cacheKey)) {
    return resolvedPositionJobDescriptionCache.get(cacheKey);
  }

  const response = await api.get("/api/evaluation/position-job-description", {
    params: {
      position_id: positionId || undefined,
      position: position || undefined,
    },
  });
  const responsibilities = mapJobDescriptionHierarchyToResponsibilities(
    normalizeJobDescriptionPayload(response.data?.data || [])
  );

  resolvedPositionJobDescriptionCache.set(cacheKey, responsibilities);

  return responsibilities;
};

const ensureBatchJdReview = (employee) => {
  const key = getEmployeeReviewKey(employee);

  if (!key) {
    return null;
  }

  if (!batchJdReviews[key]) {
    batchJdReviews[key] = {
      loading: false,
      loaded: false,
      positionMismatch: false,
      positionMismatchResolution: "",
      positionVerified: false,
      previousPosition: "",
      responsibilities: [],
      removedResponsibilities: [],
      samePositionSources: [],
      samePositionSource: null,
      loadingSamePositionSources: false,
      samePositionSourceError: "",
      loadingPreviousEmployeeJd: false,
      previousEmployeeJdError: "",
      childParentId: null,
      modified: false,
      updatePositionProfile: false,
      error: "",
    };
  }

  return batchJdReviews[key];
};

const getBatchJdReview = (employee) =>
  ensureBatchJdReview(employee) || {
    loading: false,
    loaded: false,
    positionMismatch: false,
    positionMismatchResolution: "",
    positionVerified: false,
    previousPosition: "",
    responsibilities: [],
    removedResponsibilities: [],
    samePositionSources: [],
    samePositionSource: null,
    loadingSamePositionSources: false,
    samePositionSourceError: "",
    loadingPreviousEmployeeJd: false,
    previousEmployeeJdError: "",
    childParentId: null,
    modified: false,
    updatePositionProfile: false,
    error: "",
  };

const setReviewResponsibilities = (review, responsibilities) => {
  review.responsibilities = dedupeJdResponsibilities(responsibilities)
    .map((responsibility) =>
      typeof responsibility === "object"
        ? responsibility
        : String(responsibility || "").trim()
    )
    .filter((responsibility) =>
      typeof responsibility === "object"
        ? String(getResponsibilityText(responsibility) || "").trim()
        : responsibility
    )
    .map(createJdResponsibility);
  review.removedResponsibilities = [];
  review.modified = false;
};

const copyResponsibilitiesForNewEvaluation = (responsibilities = []) =>
  dedupeJdResponsibilities(responsibilities)
    .map((responsibility) => {
      const parent = createJdResponsibility(
        String(getResponsibilityText(responsibility) || ""),
        {
          clientKey: `copied-parent-${Date.now()}-${Math.random()}`,
        }
      );

      parent.sourceUid = null;
      parent.sourceOrdinal = null;
      parent.isNew = true;
      parent.children = toArray(responsibility.children)
        .map((child) => {
          const copiedChild = createJdResponsibility(
            String(getResponsibilityText(child) || ""),
            {
              clientKey: `copied-child-${Date.now()}-${Math.random()}`,
              parentClientKey: parent.clientKey,
            }
          );

          copiedChild.sourceUid = null;
          copiedChild.sourceOrdinal = null;
          copiedChild.parentUid = null;
          copiedChild.isNew = true;

          return copiedChild;
        })
        .filter((child) => child.text);

      return parent;
    })
    .filter((responsibility) => responsibility.text);

const isPositionMismatchResolved = (review) =>
  !review.positionMismatch ||
  (review.positionMismatchResolution === "copy" &&
    Boolean(review.responsibilities?.length)) ||
  (review.positionMismatchResolution === "previous_employee" &&
    Boolean(review.responsibilities?.length));

const getSelectedSourcePeriodEvaluation = async (employee) => {
  const empid = getEmployeeId(employee);

  if (!empid) {
    return null;
  }

  const cacheKey = [
    empid,
    normalizePeriodValue(perBatch.sourceFrom),
    normalizePeriodValue(perBatch.sourceTo),
  ].join("|");

  if (sourcePeriodEvaluationCache.has(cacheKey)) {
    return sourcePeriodEvaluationCache.get(cacheKey);
  }

  const historyResponse = await api.get(
    `/api/tasks/evaluation-monitoring/employee-history/${empid}`
  );
  const evaluation = sortEvaluationsNewestFirst(toArray(historyResponse.data)).find(
    isSelectedSourcePeriodEvaluation
  );

  if (!evaluation) {
    sourcePeriodEvaluationCache.set(cacheKey, null);
    return null;
  }

  const result = {
    employee,
    evaluation,
    headId: getEvaluationHeadId(evaluation),
    position: getEvaluationPeriodPosition(evaluation),
  };

  sourcePeriodEvaluationCache.set(cacheKey, result);

  return result;
};

const getSourcePeriodResponsibilitiesForEmployee = async (
  employee,
  sourcePosition
) => {
  const periodEvaluation = await getSelectedSourcePeriodEvaluation(employee);

  if (
    !periodEvaluation ||
    !periodEvaluation.headId
  ) {
    return null;
  }

  if (
    !hasPeriodPosition(periodEvaluation.position) ||
    !hasSamePeriodPosition(sourcePosition, periodEvaluation.position)
  ) {
    return null;
  }

  const formPayload = await getEvaluationFormPayload(periodEvaluation.headId);

  if (!evaluationFormResponsibilitiesCache.has(periodEvaluation.headId)) {
    evaluationFormResponsibilitiesCache.set(
      periodEvaluation.headId,
      getPreviousEvaluationFormResponsibilities(formPayload)
    );
  }

  const responsibilities = evaluationFormResponsibilitiesCache.get(
    periodEvaluation.headId
  );

  if (!responsibilities.length) {
    return null;
  }

  return {
    employee,
    headId: periodEvaluation.headId,
    responsibilities,
    evaluationType:
      periodEvaluation.evaluation?.Type || periodEvaluation.evaluation?.type || "",
    periodTo:
      periodEvaluation.evaluation?.Endperiod ||
      periodEvaluation.evaluation?.endperiod ||
      "",
  };
};

const getSourceEmployeePool = () => {
  const rowsById = new Map();

  batchEmployees.value.forEach((employee) => {
    const employeeId = String(getEmployeeId(employee) || "");

    if (employeeId && !rowsById.has(employeeId)) {
      rowsById.set(employeeId, employee);
    }
  });

  return [...rowsById.values()];
};

const loadSamePositionJdSources = async (employee) => {
  const review = getBatchJdReview(employee);
  const currentEmployeeId = String(getEmployeeId(employee) || "");

  if (!review || review.loadingSamePositionSources) {
    return;
  }

  review.loadingSamePositionSources = true;
  review.samePositionSourceError = "";
  review.samePositionSources = [];
  review.samePositionSource = null;

  try {
    const selectedPeriodEvaluation = await getSelectedSourcePeriodEvaluation(
      employee
    );

    if (!selectedPeriodEvaluation?.headId) {
      review.samePositionSourceError =
        "Unable to identify this employee's evaluation for the selected period.";
      return;
    }

    const sourcePeriodPosition = getCurrentPositionForCopySource(employee);

    if (!hasPeriodPosition(sourcePeriodPosition)) {
      review.samePositionSourceError =
        "Unable to identify this employee's position for the selected evaluation period.";
      return;
    }

    const candidates = getSourceEmployeePool().filter(
      (candidate) =>
        String(getEmployeeId(candidate) || "") !== currentEmployeeId
    );
    const results = await Promise.allSettled(
      candidates.map((candidate) =>
        getSourcePeriodResponsibilitiesForEmployee(
          candidate,
          sourcePeriodPosition
        )
      )
    );

    review.samePositionSources = results
      .filter((result) => result.status === "fulfilled" && result.value)
      .map(({ value }) => ({
        label: `${getEmployeeName(value.employee)}${
          value.evaluationType ? ` - ${value.evaluationType}` : ""
        }${value.periodTo ? ` (${formatPeriodCover(value.periodTo)})` : ""}`,
        value: getEmployeeId(value.employee),
        employee: value.employee,
        responsibilities: value.responsibilities,
      }))
      .sort((first, second) => first.label.localeCompare(second.label));

    if (!review.samePositionSources.length) {
      review.samePositionSourceError =
        "No employee with the same position during the selected evaluation period has an existing evaluation with Job Description responsibilities.";
    }
  } catch (error) {
    review.samePositionSourceError =
      error?.response?.data?.message ||
      "Unable to load same-position Job Description sources.";
  } finally {
    review.loadingSamePositionSources = false;
  }
};

const openNewEvaluationForMismatch = (employee) => {
  const employeeOption = {
    label: getEmployeeName(employee),
    value: getEmployeeId(employee),
    employee,
  };

  activeTab.value = "employee";
  perEmployee.employee = employeeOption;
  perEmployee.evaluationType = common.evaluationType || perBatch.evaluationType;
  perEmployee.periodFrom = common.periodFrom;
  perEmployee.periodTo = common.periodTo;
  perEmployee.effectivityDate = common.effectivityDate;
  perEmployee.postDate = common.postDate;
  perEmployee.firstEvaluator = common.firstEvaluator;
  perEmployee.secondEvaluator = common.secondEvaluator;
  perEmployee.finalEvaluator = common.finalEvaluator;
  employeeOptions.value = buildEmployeeOptions(employees.value);
};

const copyJdFromSamePositionSource = (employee) => {
  const review = getBatchJdReview(employee);
  const source = review.samePositionSource;

  if (!source?.responsibilities?.length) {
    $q.notify({
      type: "warning",
      message: "Please select an employee to copy Job Description from.",
    });
    return;
  }

  review.responsibilities = copyResponsibilitiesForNewEvaluation(
    source.responsibilities
  );
  review.removedResponsibilities = [];
  review.positionMismatchResolution = "copy";
  review.modified = true;
  review.updatePositionProfile = false;
};

const copyPreviousEmployeeEvaluationAnyway = async (employee) => {
  const review = getBatchJdReview(employee);

  if (!review || review.loadingPreviousEmployeeJd) {
    return;
  }

  review.loadingPreviousEmployeeJd = true;
  review.previousEmployeeJdError = "";

  try {
    const selectedPeriodEvaluation = await getSelectedSourcePeriodEvaluation(
      employee
    );

    if (!selectedPeriodEvaluation?.headId) {
      review.previousEmployeeJdError =
        "Unable to identify this employee's evaluation for the selected period.";
      return;
    }

    const formPayload = await getEvaluationFormPayload(
      selectedPeriodEvaluation.headId
    );
    let responsibilities = getPreviousEvaluationFormResponsibilities(formPayload);

    if (!responsibilities.length) {
      const empid = getEmployeeId(employee);
      const response = await api.get(`/api/evaluation/job-description/${empid}`, {
        params: {
          type: perBatch.evaluationType,
          from: perBatch.sourceFrom,
          to: perBatch.sourceTo,
          prevtype: perBatch.evaluationType,
          prevfrom: perBatch.sourceFrom,
          prevto: perBatch.sourceTo,
          source: "latest-previous-evaluation",
          allow_position_mismatch_recopy: true,
        },
      });

      responsibilities = getPreviousJobDescriptionFromPayload(response.data);
    }

    if (!responsibilities.length) {
      review.previousEmployeeJdError =
        "No Job Description responsibilities were found in this employee's previous evaluation.";
      return;
    }

    review.responsibilities = copyResponsibilitiesForNewEvaluation(
      responsibilities
    );
    review.removedResponsibilities = [];
    review.positionMismatchResolution = "previous_employee";
    review.modified = true;
    review.updatePositionProfile = false;
  } catch (error) {
    review.previousEmployeeJdError =
      error?.response?.data?.message ||
      "Unable to copy this employee's previous evaluation.";
  } finally {
    review.loadingPreviousEmployeeJd = false;
  }
};

const resetJdDialog = () => {
  jdDialog.show = false;
  jdDialog.mode = "";
  jdDialog.employee = null;
  jdDialog.parentIndex = -1;
  jdDialog.childIndex = -1;
  jdDialog.text = "";
  jdDialog.parentText = "";
  jdDialog.deleteMode = "with-children";
};

const openAddParentDialog = (employee) => {
  jdDialog.show = true;
  jdDialog.mode = "add-parent";
  jdDialog.employee = employee;
  jdDialog.parentIndex = -1;
  jdDialog.childIndex = -1;
  jdDialog.text = "";
  jdDialog.parentText = "";
  jdDialog.deleteMode = "with-children";
};

const openAddChildDialog = (employee, parentIndex) => {
  const parent = getBatchJdReview(employee).responsibilities[parentIndex];

  if (!parent) {
    return;
  }

  jdDialog.show = true;
  jdDialog.mode = "add-child";
  jdDialog.employee = employee;
  jdDialog.parentIndex = parentIndex;
  jdDialog.childIndex = -1;
  jdDialog.text = "";
  jdDialog.parentText = parent.text || "";
  jdDialog.deleteMode = "with-children";
};

const openEditParentDialog = (employee, parentIndex) => {
  const parent = getBatchJdReview(employee).responsibilities[parentIndex];

  if (!parent) {
    return;
  }

  jdDialog.show = true;
  jdDialog.mode = "edit-parent";
  jdDialog.employee = employee;
  jdDialog.parentIndex = parentIndex;
  jdDialog.childIndex = -1;
  jdDialog.text = parent.text || "";
  jdDialog.parentText = "";
  jdDialog.deleteMode = "with-children";
};

const openEditChildDialog = (employee, parentIndex, childIndex) => {
  const parent = getBatchJdReview(employee).responsibilities[parentIndex];
  const child = parent?.children?.[childIndex];

  if (!parent || !child) {
    return;
  }

  jdDialog.show = true;
  jdDialog.mode = "edit-child";
  jdDialog.employee = employee;
  jdDialog.parentIndex = parentIndex;
  jdDialog.childIndex = childIndex;
  jdDialog.text = child.text || "";
  jdDialog.parentText = parent.text || "";
  jdDialog.deleteMode = "with-children";
};

const openDeleteParentDialog = (employee, parentIndex) => {
  const parent = getBatchJdReview(employee).responsibilities[parentIndex];

  if (!parent) {
    return;
  }

  jdDialog.show = true;
  jdDialog.mode = "delete-parent";
  jdDialog.employee = employee;
  jdDialog.parentIndex = parentIndex;
  jdDialog.childIndex = -1;
  jdDialog.text = parent.text || "";
  jdDialog.parentText = "";
  jdDialog.deleteMode = parent.children?.length ? "with-children" : "parent-only";
};

const addRemovedJdResponsibility = (review, removed) => {
  if (removed?.sourceUid) {
    review.removedResponsibilities.push({
      uid: removed.sourceUid,
      source_uid: removed.sourceUid,
      description: removed.originalText || removed.text,
      action: "delete",
    });
  }
};

const removeJdResponsibility = (employee, index, deleteChildren = true) => {
  const review = getBatchJdReview(employee);
  const [removed] = review.responsibilities.splice(index, 1);

  addRemovedJdResponsibility(review, removed);

  if (deleteChildren) {
    (removed?.children || []).forEach((child) => {
      addRemovedJdResponsibility(review, child);
    });
  } else if (removed?.children?.length) {
    const promotedChildren = removed.children.map((child) => ({
      ...child,
      parentUid: null,
      children: child.children || [],
    }));

    review.responsibilities.splice(index, 0, ...promotedChildren);
  }

  review.modified = true;
};

const removeJdChildResponsibility = (employee, parentIndex, childIndex) => {
  const review = getBatchJdReview(employee);
  const parent = review.responsibilities[parentIndex];

  if (!parent) {
    return;
  }

  const [removed] = parent.children.splice(childIndex, 1);

  addRemovedJdResponsibility(review, removed);

  review.modified = true;
};

const getJdDialogParentChildrenCount = () =>
  getBatchJdReview(jdDialog.employee).responsibilities[jdDialog.parentIndex]
    ?.children?.length || 0;

const saveJdDialog = () => {
  const review = getBatchJdReview(jdDialog.employee);
  const text = String(jdDialog.text || "").trim();

  if (!review) {
    resetJdDialog();
    return;
  }

  if (jdDialog.mode !== "delete-parent" && !text) {
    $q.notify({
      type: "warning",
      message: "Please enter a Job Description responsibility.",
    });
    return;
  }

  if (jdDialog.mode === "add-parent") {
    const clientKey = `parent-${Date.now()}-${Math.random()}`;
    const responsibility = createJdResponsibility(text, {
      clientKey,
    });

    review.responsibilities.push(responsibility);
    review.childParentId = responsibility.id;
  }

  if (jdDialog.mode === "add-child") {
    const parent = review.responsibilities[jdDialog.parentIndex];

    if (parent) {
      parent.children = parent.children || [];
      parent.children.push(
        createJdResponsibility(text, {
          parentUid: parent.sourceUid || parent.id,
          parentClientKey: parent.clientKey || parent.id,
        })
      );
      review.childParentId = parent.id;
    }
  }

  if (jdDialog.mode === "edit-parent") {
    const parent = review.responsibilities[jdDialog.parentIndex];

    if (parent) {
      parent.text = text;
    }
  }

  if (jdDialog.mode === "edit-child") {
    const child =
      review.responsibilities[jdDialog.parentIndex]?.children?.[
        jdDialog.childIndex
      ];

    if (child) {
      child.text = text;
    }
  }

  if (jdDialog.mode === "delete-parent") {
    removeJdResponsibility(
      jdDialog.employee,
      jdDialog.parentIndex,
      jdDialog.deleteMode === "with-children"
    );
    resetJdDialog();
    return;
  }

  review.modified = true;
  resetJdDialog();
};

const buildModifiedJdRows = (employee, review) => {
  const empid = Number(getEmployeeId(employee));
  const headuid = firstAssignedEvaluatorId(
    common.firstEvaluator,
    common.secondEvaluator,
    common.finalEvaluator
  );

  return (review.responsibilities || [])
    .map((responsibility, index) => ({
      uid: responsibility.sourceUid || null,
      source_uid: responsibility.sourceUid || null,
      client_key: responsibility.clientKey || null,
      is_new: !responsibility.sourceUid,
      action: responsibility.sourceUid ? "update" : "insert",
      empid,
      head: `${empid}1`,
      code: 1,
      sub: 0,
      attribute: String(responsibility.text || "").trim(),
      title: String(responsibility.text || "").trim(),
      type: common.evaluationType,
      punctual: 0,
      accuracy: 0,
      startperiod: common.periodFrom,
      endperiod: common.periodTo,
      evaluatorremarks: " ",
      headuid,
      ordinal: index + 1,
      no: index + 1,
      display_no: index + 1,
      display_number: index + 1,
      number: index + 1,
      group: "Job Description",
      children: (responsibility.children || [])
        .map((child, childIndex) => ({
          uid: child.sourceUid || null,
          source_uid: child.sourceUid || null,
          is_new: !child.sourceUid,
          action: child.sourceUid ? "update" : "insert",
          empid,
          head: responsibility.sourceUid || null,
          parent_uid: responsibility.sourceUid || null,
          parent_client_key: responsibility.clientKey || child.parentClientKey || null,
          code: 0,
          sub: 0,
          attribute: String(child.text || "").trim(),
          title: String(child.text || "").trim(),
          type: common.evaluationType,
          punctual: 0,
          accuracy: 0,
          startperiod: common.periodFrom,
          endperiod: common.periodTo,
          evaluatorremarks: " ",
          headuid,
          ordinal: childIndex + 1,
          no: "",
          display_no: "",
          display_number: "",
          number: "",
          group: "Job Description",
        }))
        .filter((child) => child.attribute),
    }))
    .filter((row) => row.attribute);
};

const getEvaluationHeadId = (row) => row?.HeadID || row?.headid || row?.id || row?.ID;

const getCreatedEvaluationHeadIdFromResponse = (response) => {
  const payload = response?.data || {};
  const source = payload?.data || payload?.evaluation || payload?.head || payload;

  return getEvaluationHeadId(source);
};

const findCreatedEvaluationHeadId = async (employee, response) => {
  const responseHeadId = getCreatedEvaluationHeadIdFromResponse(response);

  if (responseHeadId) {
    return responseHeadId;
  }

  const empid = getEmployeeId(employee);

  if (!empid) {
    return null;
  }

  const historyResponse = await api.get(
    `/api/tasks/evaluation-monitoring/employee-history/${empid}`
  );
  const targetType = normalizeEvaluationType(common.evaluationType);
  const targetPeriodTo = normalizePeriodValue(common.periodTo);
  const rows = toArray(historyResponse.data);
  const match = rows.find((row) => {
    const rowType = normalizeEvaluationType(row?.Type || row?.type);
    const rowPeriodTo = normalizePeriodValue(row?.Endperiod || row?.endperiod);

    return (
      (!targetType || rowType === targetType) &&
      (!targetPeriodTo || rowPeriodTo === targetPeriodTo)
    );
  });

  return getEvaluationHeadId(match);
};

const buildAttributeSaveRows = (rows = []) =>
  rows.map((row) => ({
    uid: row?.uid,
    punctual: row?.punctual || 0,
    accuracy: row?.accuracy || 0,
  }));

const buildEvaluationSpecificJdSavePayload = (formPayload, employee, review) => {
  const shouldReplaceCopiedMismatchJd = ["copy", "previous_employee"].includes(
    review.positionMismatchResolution
  );
  const existingSectionsByOrdinal = new Map(
    (formPayload?.professionalSkills || []).map((section, index) => {
      const source = section?.parent || section?.items?.[0] || section || {};
      const ordinal = Number(section?.ordinal || source?.ordinal || index + 1);

      return [ordinal, section];
    })
  );
  const professionalSkills = (review.responsibilities || [])
    .map((responsibility, index) => {
      const section = responsibility.sourceOrdinal
        ? existingSectionsByOrdinal.get(Number(responsibility.sourceOrdinal))
        : shouldReplaceCopiedMismatchJd
        ? existingSectionsByOrdinal.get(index + 1)
        : null;
      const source = section?.parent || section?.items?.[0] || section || {};
      const existingChildrenByOrdinal = new Map(
        toArray(section?.children || section?.items || [])
          .filter((item) => !item?.is_parent)
          .map((item, childIndex) => [
            Number(item?.ordinal || item?.order || childIndex + 1),
            item,
          ])
      );
      const attribute = String(responsibility.text || "").trim();
      const parentUid = source?.uid || source?.UID || source?.id || source?.ID || null;
      const shouldUpdateParent =
        Boolean(parentUid) &&
        (!responsibility.isNew || shouldReplaceCopiedMismatchJd);

      return {
        uid: shouldUpdateParent ? parentUid : null,
        source_uid: responsibility.sourceUid || null,
        client_key: responsibility.clientKey || null,
        action: shouldUpdateParent ? "update" : "insert",
        attribute,
        title: attribute,
        ordinal: index + 1,
        no: index + 1,
        display_no: index + 1,
        display_number: index + 1,
        number: index + 1,
        punctual: source?.punctual || 0,
        accuracy: source?.accuracy || 0,
        na: source?.na || false,
        remarks: source?.evaluatorremarks || "",
        evaluatorremarks: source?.evaluatorremarks || "",
        children: (responsibility.children || [])
          .map((child, childIndex) => {
            const childAttribute = String(child.text || "").trim();
            const parentReferenceUid = parentUid || responsibility.sourceUid || null;
            const childSourceOrdinal = Number(
              child.sourceOrdinal || childIndex + 1
            );
            const existingChild = existingChildrenByOrdinal.get(childSourceOrdinal);
            const existingChildUid =
              existingChild?.uid ||
              existingChild?.UID ||
              existingChild?.id ||
              existingChild?.ID ||
              null;
            const childUid =
              shouldReplaceCopiedMismatchJd || !child.isNew
                ? existingChildUid
                : null;

            return {
              uid: childUid,
              source_uid: child.sourceUid || null,
              head: parentReferenceUid,
              parent_uid: parentReferenceUid,
              parent_client_key:
                responsibility.clientKey || child.parentClientKey || null,
              action: childUid ? "update" : "insert",
              attribute: childAttribute,
              title: childAttribute,
              ordinal: childIndex + 1,
              punctual: 0,
              accuracy: 0,
              na: false,
              remarks: "",
              evaluatorremarks: "",
              no: "",
              display_no: "",
              display_number: "",
              number: "",
            };
          })
          .filter((child) => child.attribute),
      };
    })
    .filter((row) => row.attribute);
  const profileResponsibilities = buildPositionProfileResponsibilities(review);

  return {
    UserID: emp_id,
    professionalSkills,
    workAttributes: buildAttributeSaveRows(formPayload?.workAttributes || []),
    personalAttributes: buildAttributeSaveRows(formPayload?.personalAttributes || []),
    jd_responsibilities: profileResponsibilities,
    removed_jd_responsibilities: review.removedResponsibilities || [],
    jd_override: {
      content: buildJobDescriptionContent(review),
      responsibilities: profileResponsibilities,
      removed_responsibilities: review.removedResponsibilities || [],
      scope: review.updatePositionProfile ? "position" : "employee",
      update_position_profile: Boolean(review.updatePositionProfile),
      current_position: getEmployeePosition(employee),
      previous_position: review.previousPosition,
    },
    jd_modified: Boolean(review.modified),
    update_position_profile: Boolean(review.updatePositionProfile),
    apply_to_position_profile: Boolean(review.updatePositionProfile),
  };
};

const saveModifiedJdToCreatedEvaluation = async (employee, response) => {
  const review = getBatchJdReview(employee);

  if (!review.modified && !review.updatePositionProfile) {
    return;
  }

  const headId = await findCreatedEvaluationHeadId(employee, response);

  if (!headId) {
    throw new Error("Unable to find the created evaluation to save JD changes.");
  }

  const formResponse = await api.get(`/api/tasks/evaluation-monitoring/form/${headId}`);
  const payload = buildEvaluationSpecificJdSavePayload(
    formResponse.data,
    employee,
    review
  );

  await api.post(`/api/tasks/evaluation-monitoring/form/${headId}`, payload);
};

const resetBatchJdReviews = () => {
  Object.keys(batchJdReviews).forEach((key) => {
    delete batchJdReviews[key];
  });
  sourcePeriodEvaluationCache.clear();
  evaluationFormPayloadCache.clear();
  evaluationFormResponsibilitiesCache.clear();
};

const getEmployeeBranch = (employee) =>
  employee?.Branch ||
  employee?.branch ||
  employee?.Division ||
  employee?.division ||
  employee?.brloc ||
  "";

const getEmployeeDepartment = (employee) =>
  employee?.Department || employee?.department || employee?.DeptName || "";

const optionFromEmployees = (mapper) =>
  [...new Set(employees.value.map(mapper).filter(Boolean))].sort();

const buildEmployeeOptions = (rows) =>
  rows.map((employee) => ({
    label: getEmployeeName(employee),
    value: getEmployeeId(employee),
    employee,
  }));

const normalizeOption = (option) =>
  typeof option === "object" ? option.label || option.value : option;

const formatPeriodCover = (value) => {
  if (!value) {
    return "";
  }

  const [year, month] = String(value).split("-");
  const monthIndex = Number(month) - 1;

  if (!year || monthIndex < 0 || monthIndex > 11) {
    return value;
  }

  return `${monthNames[monthIndex]} ${year}`;
};

const getTodayDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const normalizeDateString = (value) => {
  if (!value) {
    return "";
  }

  return String(value).slice(0, 10).replace(/\//g, "-");
};

const getPostedStatus = (postDate) => {
  const scheduledPostDate = normalizeDateString(postDate);

  if (!scheduledPostDate) {
    return 0;
  }

  return scheduledPostDate === getTodayDateString() ? 1 : 0;
};

const firstAssignedEvaluatorId = (...evaluatorIds) =>
  evaluatorIds.map((evaluatorId) => Number(evaluatorId || 0)).find(Boolean) || 0;

const closePopup = (popup) => {
  popup?.hide?.();
};

const closePeriodPopupAfterMonthSelect = (value, reason, popup) => {
  if (reason === "month" && /^\d{4}-\d{2}$/.test(String(value ?? ""))) {
    closePopup(popup);
  }
};

const loadOptions = async () => {
  loadingOptions.value = true;

  try {
    const [
      employeeResponse,
      evaluatorResponse,
      finalEvaluatorResponse,
      branchResponse,
      departmentResponse,
    ] =
      await Promise.allSettled([
        api.get("/api/utility/libraries/employees/Active"),
        api.get("/api/utility/libraries/evaluators"),
        api.get("/api/utility/libraries/final-evaluators"),
        api.get("/api/utility/libraries/branches/0/all"),
        api.get("/api/utility/libraries/departments"),
      ]);

    if (employeeResponse.status === "fulfilled") {
      employees.value = toArray(employeeResponse.value.data);
    } else {
      const fallbackEmployees = await api.get(
        "/api/utility/employee-information/get-all-employees/Active"
      );
      employees.value = toArray(fallbackEmployees.data);
    }
    employeeOptions.value = buildEmployeeOptions(employees.value);
    allEvaluatorOptions.value =
      evaluatorResponse.status === "fulfilled"
        ? buildEmployeeOptions(toArray(evaluatorResponse.value.data))
        : buildEmployeeOptions(employees.value);
    evaluatorOptions.value = [...allEvaluatorOptions.value];
    allFinalEvaluatorOptions.value =
      finalEvaluatorResponse.status === "fulfilled"
        ? buildEmployeeOptions(toArray(finalEvaluatorResponse.value.data))
        : allEvaluatorOptions.value;
    finalEvaluatorOptions.value = [...allFinalEvaluatorOptions.value];

    allBranchOptions.value =
      branchResponse.status === "fulfilled"
        ? toArray(branchResponse.value.data).map(
            (branch) => branch.BrLoc || branch.brloc || branch.Branch || branch
          )
        : optionFromEmployees(getEmployeeBranch);
    branchOptions.value = [...allBranchOptions.value];

    allDepartmentOptions.value =
      departmentResponse.status === "fulfilled"
        ? toArray(departmentResponse.value.data).map(
            (department) =>
              department.Department ||
              department.department ||
              department.DeptName ||
              department.deptName ||
              department
          )
        : optionFromEmployees(getEmployeeDepartment);
    departmentOptions.value = [...allDepartmentOptions.value];
  } catch (error) {
    $q.notify({
      type: "negative",
      message: "Unable to load recopy options.",
    });
  } finally {
    loadingOptions.value = false;
  }
};

const filterEmployees = (value, update) => {
  update(() => {
    const needle = value.toLowerCase();
    const rows = employees.value.filter((employee) =>
      getEmployeeName(employee).toLowerCase().includes(needle)
    );

    employeeOptions.value = buildEmployeeOptions(rows);
  });
};

const filterBranches = (value, update) => {
  update(() => {
    const needle = value.toLowerCase();
    branchOptions.value = allBranchOptions.value.filter((branch) =>
      String(normalizeOption(branch)).toLowerCase().includes(needle)
    );
  });
};

const filterDepartments = (value, update) => {
  update(() => {
    const needle = value.toLowerCase();
    departmentOptions.value = allDepartmentOptions.value.filter((department) =>
      String(normalizeOption(department)).toLowerCase().includes(needle)
    );
  });
};

const filterEvaluatorOptions = (source, target) => (value, update) => {
  update(() => {
    const needle = value.toLowerCase();
    target.value = source.value.filter((option) =>
      String(normalizeOption(option)).toLowerCase().includes(needle)
    );
  });
};

const filterEvaluators = filterEvaluatorOptions(
  allEvaluatorOptions,
  evaluatorOptions
);

const filterFinalEvaluators = filterEvaluatorOptions(
  allFinalEvaluatorOptions,
  finalEvaluatorOptions
);

const resetJobDescriptionState = () => {
  jobDescriptionRequestId += 1;
  loadingJobDescription.value = false;
  jobDescriptionHierarchy.value = [];
  jobDescriptionError.value = "";
  newEvaluationBlocked.value = false;
  newEvaluationBlockMessage.value = "";
};

const setExistingEvaluationBlock = (message) => {
  newEvaluationBlocked.value = true;
  newEvaluationBlockMessage.value =
    message ||
    "This employee already has an evaluation for the same position. Please use Recopy Evaluation instead.";
  jobDescriptionHierarchy.value = [];
  jobDescriptionError.value = "";
};

const promptEncodeJobDescription = (message) => {
  $q.dialog({
    title: "Job Description",
    message:
      message ||
      "No job description found for this position. Do you want to encode it now?",
    ok: {
      label: "Yes",
      color: "primary",
      noCaps: true,
    },
    cancel: {
      label: "No",
      flat: true,
      noCaps: true,
    },
    persistent: true,
  }).onOk(() => {
    router.push({ name: "hr-route-position-dashboard" });
  });
};

const loadJobDescriptionHierarchy = async (selectedOption) => {
  const requestId = jobDescriptionRequestId + 1;
  resetJobDescriptionState();

  const empid = getEmployeeId(selectedOption?.employee || selectedOption);

  if (!empid) {
    return;
  }

  loadingJobDescription.value = true;

  try {
    let response;

    try {
      response = await api.get(`/api/evaluation/job-description/${empid}`);
    } catch (error) {
      if (error?.response?.status !== 404) {
        throw error;
      }

      response = await api.get(
        `/api/tasks/organizational-chart/show-job-description/${empid}`
      );
    }

    const payload = response.data;

    if (requestId !== jobDescriptionRequestId) {
      return;
    }

    if (payload?.has_existing_evaluation || payload?.existingEvaluation) {
      setExistingEvaluationBlock(payload?.message);
      return;
    }

    jobDescriptionHierarchy.value = normalizeJobDescriptionPayload(
      payload?.jd || payload
    );

    if (!jobDescriptionHierarchy.value.length) {
      jobDescriptionError.value =
        payload?.message ||
        "No job description found for this employee's current position.";

      if (payload?.should_encode_job_description) {
        promptEncodeJobDescription(payload?.message);
      }
    }
  } catch (error) {
    if (requestId !== jobDescriptionRequestId) {
      return;
    }

    if (error?.response?.status === 409) {
      setExistingEvaluationBlock(error?.response?.data?.message);
      return;
    }

    jobDescriptionHierarchy.value = [];
    jobDescriptionError.value =
      error?.response?.data?.message ||
      "Unable to load the job description.";
  } finally {
    if (requestId === jobDescriptionRequestId) {
      loadingJobDescription.value = false;
    }
  }
};

const loadPreviousEvaluationReview = async (employee) => {
  const review = ensureBatchJdReview(employee);
  const empid = getEmployeeId(employee);

  if (!review || !empid || !perBatch.sourceTo) {
    return;
  }

  if (review.loaded || review.loading) {
    return;
  }

  review.loading = true;
  review.loaded = false;
  review.positionMismatch = false;
  review.positionMismatchResolution = "";
  review.positionVerified = false;
  review.previousPosition = "";
  review.responsibilities = [];
  review.removedResponsibilities = [];
  review.samePositionSources = [];
  review.samePositionSource = null;
  review.loadingSamePositionSources = false;
  review.samePositionSourceError = "";
  review.modified = false;
  review.updatePositionProfile = false;
  review.error = "";

  try {
    const historyResponse = await api.get(
      `/api/tasks/evaluation-monitoring/employee-history/${empid}`
    );
    const latestEvaluation = getLatestPreviousEvaluation(
      toArray(historyResponse.data)
    );

    if (!latestEvaluation) {
      review.positionMismatch = true;
      review.error = "No latest previous evaluation record was found.";
      return;
    }

    const previousPosition = getReviewPositionValue(latestEvaluation, [
      "Position",
      "position",
    ]);
    const currentPosition =
      getReviewPositionValue(latestEvaluation, [
        "CurrentPosition",
        "currentPosition",
        "current_position",
      ]) || getEmployeePosition(employee);
    const normalizedCurrentPosition = normalizePositionName(currentPosition);
    const normalizedPreviousPosition = normalizePositionName(previousPosition);
    const currentPositionId =
      getEmployeePositionId(employee) || getEmployeePositionId(latestEvaluation);
    const previousPositionId = getEvaluationPositionId(latestEvaluation);

    review.previousPosition = previousPosition;
    review.positionVerified = Boolean(
      normalizedCurrentPosition && normalizedPreviousPosition
    );
    review.positionMismatch =
      !review.positionVerified ||
      normalizedCurrentPosition !== normalizedPreviousPosition;

    if (
      review.positionMismatch &&
      isOnlyActingChange(currentPosition, previousPosition)
    ) {
      try {
        const [currentResponsibilities, previousResponsibilities] =
          await Promise.all([
            fetchPositionJd({
              positionId: currentPositionId,
              position: currentPosition,
            }),
            fetchPositionJd({
              positionId: previousPositionId,
              position: previousPosition,
            }),
          ]);

        review.positionMismatch = !isSameJd(
          previousResponsibilities,
          currentResponsibilities
        );
      } catch (error) {
        review.positionMismatch = true;
      }
    }

    if (review.positionMismatch) {
      loadSamePositionJdSources(employee);
      return;
    }

    const headId =
      latestEvaluation.HeadID || latestEvaluation.headid || latestEvaluation.id;

    if (headId) {
      try {
        const formResponse = await api.get(
          `/api/tasks/evaluation-monitoring/form/${headId}`
        );
        const responsibilities = getPreviousEvaluationFormResponsibilities(
          formResponse.data
        );

        if (responsibilities.length) {
          setReviewResponsibilities(review, responsibilities);
          return;
        }
      } catch (error) {
        review.error = "";
      }
    }

    try {
      const response = await api.get(`/api/evaluation/job-description/${empid}`, {
        params: {
          type: perBatch.evaluationType,
          from: perBatch.sourceFrom,
          to: perBatch.sourceTo,
          prevtype: perBatch.evaluationType,
          prevfrom: perBatch.sourceFrom,
          prevto: perBatch.sourceTo,
          source: "latest-previous-evaluation",
        },
      });

      setReviewResponsibilities(
        review,
        getPreviousJobDescriptionFromPayload(response.data)
      );
    } catch (error) {
      if (!review.responsibilities.length) {
        review.error =
          error?.response?.data?.message || "Unable to load previous JD.";
      }
    }
  } catch (error) {
    review.positionMismatch = true;
    review.error =
      error?.response?.data?.message ||
      "Unable to validate the employee's latest previous evaluation.";
  } finally {
    review.loaded = true;
    review.loading = false;
  }
};

const validateSelectedBatchEmployeePositions = () => {
  if (!perBatch.sourceTo || !selectedBatchEmployees.value.length) {
    return;
  }

  selectedBatchEmployees.value.forEach((employee) => {
    loadPreviousEvaluationReview(employee);
  });
};

const loadBatchEmployees = async () => {
  if (
    !perBatch.branch ||
    !perBatch.department ||
    !perBatch.evaluationType ||
    !perBatch.sourceFrom ||
    !perBatch.sourceTo
  ) {
    batchEmployees.value = [];
    selectedBatchEmployees.value = [];
    resetBatchJdReviews();
    return;
  }

  loadingBatchEmployees.value = true;
  selectedBatchEmployees.value = [];
  resetBatchJdReviews();

  try {
    const response = await api.get("/api/evaluation/employees", {
      params: {
        branch: perBatch.branch,
        department: perBatch.department,
        prevtype: perBatch.evaluationType,
        prevfrom: perBatch.sourceFrom,
        prevto: perBatch.sourceTo,
      },
    });

    batchEmployees.value = toArray(response.data);

    if (!batchEmployees.value.length) {
      $q.notify({
        type: "warning",
        message: "No employees found for the selected recopy filters.",
      });
    }
  } catch (error) {
    batchEmployees.value = [];
    $q.notify({
      type: "negative",
      message:
        error?.response?.data?.message ||
        "Unable to load employees for batch recopy.",
    });
  } finally {
    loadingBatchEmployees.value = false;
  }
};

watch(
  selectedBatchEmployees,
  () => {
    validateSelectedBatchEmployeePositions();
  }
);

watch(
  () => perBatch.sourceTo,
  () => {
    resetBatchJdReviews();
    validateSelectedBatchEmployeePositions();
  }
);

watch(
  () => [
    perBatch.branch,
    perBatch.department,
    perBatch.evaluationType,
    perBatch.sourceFrom,
    perBatch.sourceTo,
  ],
  () => {
    if (activeTab.value === "batch") {
      loadBatchEmployees();
    }
  }
);

watch(activeTab, (tab) => {
  if (tab === "batch") {
    loadBatchEmployees();
  }
});

watch(
  () => perEmployee.employee,
  (employee) => {
    if (activeTab.value === "employee") {
      loadJobDescriptionHierarchy(employee);
    }
  }
);

const missingCommonFields = () => {
  const missing = [];

  if (activeTab.value === "employee") {
    return missing;
  }

  if (!common.evaluationType) missing.push("Evaluation Type");
  if (!common.periodFrom) missing.push("Period Cover From");
  if (!common.periodTo) missing.push("Period Cover To");
  if (!common.effectivityDate) missing.push("Effectivity Date");
  if (!common.finalEvaluator) missing.push("Final Evaluator");

  return missing;
};

const validate = () => {
  const missing = missingCommonFields();

  if (activeTab.value === "employee") {
    if (newEvaluationBlocked.value) {
      $q.notify({
        type: "warning",
        message: newEvaluationBlockMessage.value,
      });

      return false;
    }

    if (!perEmployee.employee) missing.push("Employee");
    if (perEmployee.employee && !getEmployeeId(perEmployee.employee.employee)) {
      missing.push("Valid employee ID");
    }
    if (loadingJobDescription.value) missing.push("Job Description loading");
    if (
      perEmployee.employee &&
      !loadingJobDescription.value &&
      !jobDescriptionHierarchy.value.length
    ) {
      $q.notify({
        type: "warning",
        message:
          jobDescriptionError.value ||
          "Please encode a job description before saving this evaluation.",
      });

      promptEncodeJobDescription(jobDescriptionError.value);

      return false;
    }

    if (!perEmployee.evaluationType) missing.push("Evaluation Type");
    if (!perEmployee.periodFrom) missing.push("Period Cover From");
    if (!perEmployee.periodTo) missing.push("Period Cover To");
    if (!perEmployee.effectivityDate) missing.push("Effectivity Date");
    if (!perEmployee.finalEvaluator) missing.push("Final Evaluator");
  }

  if (activeTab.value === "batch") {
    if (!perBatch.branch) missing.push("Branch");
    if (!perBatch.department) missing.push("Department");
    if (!perBatch.evaluationType) missing.push("Source Evaluation Type");
    if (!perBatch.sourceFrom) missing.push("Source Period From");
    if (!perBatch.sourceTo) missing.push("Source Period To");
    if (!selectedBatchEmployees.value.length)
      missing.push("Selected employees");
    if (selectedBatchEmployees.value.some((employee) => !getEmployeeId(employee))) {
      missing.push("Valid employee ID");
    }
    if (
      selectedBatchEmployees.value.some(
        (employee) => getBatchJdReview(employee).loading
      )
    ) {
      missing.push("Previous evaluation position validation");
    }
    if (
      selectedBatchEmployees.value.some((employee) => {
        const review = getBatchJdReview(employee);

        return !isPositionMismatchResolved(review) || !review.positionVerified;
      })
    ) {
      $q.notify({
        type: "warning",
        message:
          "Please choose how to handle employees whose current position is different from the previous evaluation.",
      });

      return false;
    }

    if (!common.finalEvaluator) missing.push("Final Evaluator");
  }

  if (missing.length) {
    $q.notify({
      type: "negative",
      message: `Please complete: ${missing.join(", ")}`,
    });

    return false;
  }

  return true;
};

const selectedEmployees = computed(() => {
  if (activeTab.value === "employee") {
    return perEmployee.employee?.employee
      ? [perEmployee.employee.employee]
      : [];
  }

  return selectedBatchEmployees.value;
});

const submitAction = computed(() =>
  activeTab.value === "employee"
    ? {
        label: "Save",
        icon: "save",
        confirmTitle: "Confirm Save",
        successMessage: "Performance evaluation saved successfully.",
      }
    : {
        label: "Recopy",
        icon: "content_copy",
        confirmTitle: "Confirm Recopy",
        successMessage: "Evaluation recopy completed successfully.",
      }
);

const buildPayload = (employee) => {
  const posted = getPostedStatus(common.postDate);
  const forwardto = firstAssignedEvaluatorId(
    common.firstEvaluator,
    common.secondEvaluator,
    common.finalEvaluator
  );

  const payload = {
    empid: Number(getEmployeeId(employee)),
    prevtype:
      activeTab.value === "employee"
        ? perEmployee.evaluationType
        : perBatch.evaluationType,
    prevto:
      activeTab.value === "employee"
        ? perEmployee.periodTo
        : perBatch.sourceTo,
    prevfrom:
      activeTab.value === "employee"
        ? perEmployee.periodFrom
        : perBatch.sourceFrom,
    etype: common.evaluationType,
    to: common.periodFrom,
    from: common.periodTo,
    post: common.postDate,
    Posted: posted,
    posted,
    Final: 0,
    final: 0,
    forwardto,
    forward_to: forwardto,
    effectivity: common.effectivityDate,
    first: Number(common.firstEvaluator || 0),
    second: Number(common.secondEvaluator || 0),
    third: Number(common.finalEvaluator || 0),
    UserID: emp_id,
  };

  if (activeTab.value === "batch") {
    const review = getBatchJdReview(employee);
    const responsibilities = buildPositionProfileResponsibilities(review);
    const content = buildJobDescriptionContent(review);
    const updatePositionProfile = Boolean(review.updatePositionProfile);
    const modifiedJdRows = buildModifiedJdRows(employee, review);

    return {
      ...payload,
      jd_modified: Boolean(review.modified),
      job_description: content,
      modified_jd: content,
      jd_responsibilities: responsibilities,
      removed_jd_responsibilities: review.removedResponsibilities || [],
      position_mismatch_resolution: review.positionMismatchResolution || "",
      allow_position_mismatch_recopy:
        review.positionMismatchResolution === "previous_employee",
      professionalSkills: modifiedJdRows,
      evaluatorbody: modifiedJdRows,
      evaluator_body: modifiedJdRows,
      jd_override: {
        content,
        responsibilities,
        removed_responsibilities: review.removedResponsibilities || [],
        evaluatorbody: modifiedJdRows,
        scope: updatePositionProfile ? "position" : "employee",
        update_position_profile: updatePositionProfile,
        position_mismatch_resolution: review.positionMismatchResolution || "",
        allow_position_mismatch_recopy:
          review.positionMismatchResolution === "previous_employee",
        current_position: getEmployeePosition(employee),
        previous_position: review.previousPosition,
      },
      jd_modification_scope: updatePositionProfile ? "position" : "employee",
      update_position_profile: updatePositionProfile,
      apply_to_position_profile: updatePositionProfile,
      position: getEmployeePosition(employee),
      previous_position: review.previousPosition,
      position_mismatch_resolution: review.positionMismatchResolution || "",
      allow_position_mismatch_recopy:
        review.positionMismatchResolution === "previous_employee",
    };
  }

  return payload;
};

const buildDefaultEvaluationBody = (employee) => {
  const empid = Number(getEmployeeId(employee));
  const headuid = firstAssignedEvaluatorId(
    perEmployee.firstEvaluator,
    perEmployee.secondEvaluator,
    perEmployee.finalEvaluator
  );

  return defaultEvaluationAttributeGroups.flatMap((group) =>
    group.attributes.map((attribute, index) => ({
      empid,
      head: `${empid}${group.code}`,
      code: group.code,
      sub: 0,
      attribute,
      type: perEmployee.evaluationType,
      punctual: 0,
      accuracy: 0,
      startperiod: perEmployee.periodFrom,
      endperiod: perEmployee.periodTo,
      evaluatorremarks: " ",
      headuid,
      ordinal: index + 1,
      group: group.title,
    }))
  );
};

const buildNewEvaluationPayload = (employee) => {
  const posted = getPostedStatus(perEmployee.postDate);
  const forwardto = firstAssignedEvaluatorId(
    perEmployee.firstEvaluator,
    perEmployee.secondEvaluator,
    perEmployee.finalEvaluator
  );

  return {
    empid: Number(getEmployeeId(employee)),
    etype: perEmployee.evaluationType,
    to: perEmployee.periodFrom,
    from: perEmployee.periodTo,
    post: perEmployee.postDate,
    Posted: posted,
    posted,
    Final: 0,
    final: 0,
    forwardto,
    forward_to: forwardto,
    effectivity: perEmployee.effectivityDate,
    first: Number(perEmployee.firstEvaluator || 0),
    second: Number(perEmployee.secondEvaluator || 0),
    third: Number(perEmployee.finalEvaluator || 0),
    evaluatorbody: buildDefaultEvaluationBody(employee),
    UserID: emp_id,
  };
};

const resetProgress = () => {
  progress.current = 0;
  progress.total = 0;
  progress.percent = 0;
  progress.currentEmployee = "";
};

const resetEmployeeForm = () => {
  Object.assign(perEmployee, {
    employee: null,
    evaluationType: null,
    periodFrom: null,
    periodTo: null,
    effectivityDate: null,
    postDate: null,
    firstEvaluator: null,
    secondEvaluator: null,
    finalEvaluator: null,
  });

  resetJobDescriptionState();
};

const resetBatchForm = () => {
  Object.assign(perBatch, {
    branch: null,
    department: null,
    evaluationType: null,
    sourceFrom: null,
    sourceTo: null,
  });

  Object.assign(common, {
    evaluationType: null,
    periodFrom: null,
    periodTo: null,
    effectivityDate: null,
    postDate: null,
    firstEvaluator: null,
    secondEvaluator: null,
    finalEvaluator: null,
  });

  batchEmployees.value = [];
  selectedBatchEmployees.value = [];
  resetBatchJdReviews();
};

const resetCompletedForm = () => {
  if (activeTab.value === "employee") {
    resetEmployeeForm();
  } else {
    resetBatchForm();
  }

  employeeOptions.value = buildEmployeeOptions(employees.value);
  evaluatorOptions.value = [...allEvaluatorOptions.value];
  finalEvaluatorOptions.value = [...allFinalEvaluatorOptions.value];
  resetProgress();
};

const submit = () => {
  if (!validate()) {
    return;
  }

  $q.dialog({
    title: submitAction.value.confirmTitle,
    message: "Are you sure you want to proceed?",
    cancel: true,
    persistent: true,
  }).onOk(processRecopy);
};

const getApiErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  (activeTab.value === "employee"
    ? "Unable to save new evaluation."
    : "Unable to complete evaluation recopy.");

const processRecopy = async () => {
  const rows = selectedEmployees.value;

  processing.value = true;
  progress.current = 0;
  progress.total = rows.length;
  progress.percent = 0;
  progress.currentEmployee = "";

  try {
    for (const [index, employee] of rows.entries()) {
      progress.current = index + 1;
      progress.currentEmployee = getEmployeeName(employee);
      progress.percent = progress.current / progress.total;

      const payload =
        activeTab.value === "employee"
          ? buildNewEvaluationPayload(employee)
          : buildPayload(employee);
      const endpoint =
        activeTab.value === "employee"
          ? "/api/evaluation/create-single"
          : "/api/evaluation/recopy-single";

      const response = await api.post(endpoint, payload);

      if (activeTab.value === "batch") {
        await saveModifiedJdToCreatedEvaluation(employee, response);
      }
    }

    $q.notify({
      type: "positive",
      message: submitAction.value.successMessage,
    });
    resetCompletedForm();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: getApiErrorMessage(error),
    });
  } finally {
    processing.value = false;
  }
};

onMounted(() => {
  resetProgress();
  loadOptions();
});
</script>

<template>
  <PageWrapper>
    <div class="flex q-mb-md">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>

    <q-card flat bordered class="recopy-page-card">
      <q-card-section>
        <q-tabs
          v-model="activeTab"
          dense
          align="justify"
          class="text-primary recopy-tabs"
          indicator-color="primary"
        >
          <q-tab name="employee" label="New Evaluation" />
          <q-tab name="batch" label="Recopy Evaluation" />
        </q-tabs>

        <q-separator class="q-mb-md" />

        <q-tab-panels v-model="activeTab" animated>
          <q-tab-panel name="employee" class="q-pa-none">
            <div class="row q-col-gutter-md">
              <div class="col-12">
                <q-select
                  v-model="perEmployee.employee"
                  :options="employeeOptions"
                  :loading="loadingOptions"
                  use-input
                  fill-input
                  hide-selected
                  outlined
                  dense
                  label="Employee Name"
                  @filter="filterEmployees"
                />
              </div>
              <div v-if="perEmployee.employee" class="col-12">
                <div class="jd-hierarchy">
                  <div class="row items-center q-mb-sm">
                    <q-icon
                      name="description"
                      color="primary"
                      size="20px"
                      class="q-mr-xs"
                    />
                    <div class="text-subtitle2">Job Description</div>
                    <q-space />
                    <q-spinner v-if="loadingJobDescription" color="primary" size="20px" />
                  </div>

                  <q-banner
                    v-if="newEvaluationBlocked"
                    dense
                    rounded
                    class="bg-orange-1 text-orange-10 q-mb-sm"
                  >
                    {{ newEvaluationBlockMessage }}
                  </q-banner>

                  <q-banner
                    v-else-if="jobDescriptionError && !loadingJobDescription"
                    dense
                    rounded
                    class="bg-grey-2 text-grey-8 q-mb-sm"
                  >
                    {{ jobDescriptionError }}
                  </q-banner>

                  <q-markup-table
                    v-else
                    flat
                    dense
                    class="jd-hierarchy-table"
                  >
                    <tbody>
                      <template
                        v-for="(parent, parentIndex) in sortedJobDescriptionHierarchy"
                        :key="parent.id || parent.ID"
                      >
                        <tr class="jd-parent-row">
                          <td colspan="2">
                            <div class="jd-parent-text">
                              {{
                                getJobDescriptionOrder(parent) ||
                                parentIndex + 1
                              }}.
                              {{ getJobDescriptionText(parent) }}
                            </div>
                          </td>
                        </tr>
                        <tr
                          v-for="child in parent.children || []"
                          :key="child.id || child.ID"
                          class="jd-child-row"
                        >
                          <td class="jd-child-number"></td>
                          <td class="jd-child-description">
                            <div class="jd-child-text">
                              {{ getJobDescriptionText(child) }}
                            </div>
                          </td>
                        </tr>
                      </template>
                    </tbody>
                  </q-markup-table>
                </div>
              </div>
              <div class="col-12">
                <div class="text-subtitle2 q-mt-sm">Evaluation Setup</div>
              </div>
              <div class="col-12 col-md-4">
                <q-select
                  v-model="perEmployee.evaluationType"
                  :options="evaluationTypes"
                  outlined
                  dense
                  label="Evaluation Type"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-input
                  :model-value="formatPeriodCover(perEmployee.periodFrom)"
                  outlined
                  dense
                  readonly
                  label="Period Cover From"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="newPeriodFromPopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perEmployee.periodFrom"
                          mask="YYYY-MM"
                          default-view="Months"
                          years-in-month-view
                          emit-immediately
                          minimal
                          @update:model-value="
                            (value, reason) =>
                              closePeriodPopupAfterMonthSelect(
                                value,
                                reason,
                                newPeriodFromPopup
                              )
                          "
                        >
                          <div class="row items-center justify-end">
                            <q-btn v-close-popup label="Close" color="primary" flat />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>
              <div class="col-12 col-md-4">
                <q-input
                  :model-value="formatPeriodCover(perEmployee.periodTo)"
                  outlined
                  dense
                  readonly
                  label="Period Cover To"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="newPeriodToPopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perEmployee.periodTo"
                          mask="YYYY-MM"
                          default-view="Months"
                          years-in-month-view
                          emit-immediately
                          minimal
                          @update:model-value="
                            (value, reason) =>
                              closePeriodPopupAfterMonthSelect(
                                value,
                                reason,
                                newPeriodToPopup
                              )
                          "
                        >
                          <div class="row items-center justify-end">
                            <q-btn v-close-popup label="Close" color="primary" flat />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>
              <div class="col-12 col-md-6">
                <q-input
                  v-model="perEmployee.effectivityDate"
                  outlined
                  dense
                  readonly
                  label="Effectivity Date"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="newEffectivityPopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perEmployee.effectivityDate"
                          mask="YYYY-MM-DD"
                          @update:model-value="closePopup(newEffectivityPopup)"
                        >
                          <div class="row items-center justify-end">
                            <q-btn v-close-popup label="Close" color="primary" flat />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>
              <div class="col-12 col-md-6">
                <q-input
                  v-model="perEmployee.postDate"
                  outlined
                  dense
                  readonly
                  label="Post Date"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="newPostDatePopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perEmployee.postDate"
                          mask="YYYY-MM-DD"
                          @update:model-value="closePopup(newPostDatePopup)"
                        >
                          <div class="row items-center justify-end">
                            <q-btn v-close-popup label="Close" color="primary" flat />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>
              <div class="col-12 col-md-4">
                <q-select
                  v-model="perEmployee.firstEvaluator"
                  :options="evaluatorOptions"
                  outlined
                  dense
                  use-input
                  fill-input
                  hide-selected
                  emit-value
                  map-options
                  label="First Evaluator"
                  @filter="filterEvaluators"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-select
                  v-model="perEmployee.secondEvaluator"
                  :options="evaluatorOptions"
                  outlined
                  dense
                  use-input
                  fill-input
                  hide-selected
                  emit-value
                  map-options
                  label="Second Evaluator"
                  @filter="filterEvaluators"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-select
                  v-model="perEmployee.finalEvaluator"
                  :options="finalEvaluatorOptions"
                  outlined
                  dense
                  use-input
                  fill-input
                  hide-selected
                  emit-value
                  map-options
                  label="Final Evaluator"
                  @filter="filterFinalEvaluators"
                />
              </div>
            </div>
          </q-tab-panel>

          <q-tab-panel name="batch" class="q-pa-none">
            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-6">
                <q-select
                  v-model="perBatch.branch"
                  :options="branchOptions"
                  :loading="loadingOptions"
                  use-input
                  fill-input
                  hide-selected
                  outlined
                  dense
                  clearable
                  label="Branch"
                  @filter="filterBranches"
                />
              </div>
              <div class="col-12 col-md-6">
                <q-select
                  v-model="perBatch.department"
                  :options="departmentOptions"
                  :loading="loadingOptions"
                  use-input
                  fill-input
                  hide-selected
                  outlined
                  dense
                  clearable
                  label="Department"
                  @filter="filterDepartments"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-select
                  v-model="perBatch.evaluationType"
                  :options="evaluationTypes"
                  outlined
                  dense
                  label="Evaluation Type"
                />
              </div>
              <div class="col-12 col-md-4">
                <q-input
                  :model-value="formatPeriodCover(perBatch.sourceFrom)"
                  outlined
                  dense
                  readonly
                  label="Period Cover From"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="recopySourceFromPopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perBatch.sourceFrom"
                          mask="YYYY-MM"
                          default-view="Months"
                          years-in-month-view
                          emit-immediately
                          minimal
                          @update:model-value="
                            (value, reason) =>
                              closePeriodPopupAfterMonthSelect(
                                value,
                                reason,
                                recopySourceFromPopup
                              )
                          "
                        >
                          <div class="row items-center justify-end">
                            <q-btn v-close-popup label="Close" color="primary" flat />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>
              <div class="col-12 col-md-4">
                <q-input
                  :model-value="formatPeriodCover(perBatch.sourceTo)"
                  outlined
                  dense
                  readonly
                  label="Period Cover To"
                >
                  <template #append>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        ref="recopySourceToPopup"
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <q-date
                          v-model="perBatch.sourceTo"
                          mask="YYYY-MM"
                          default-view="Months"
                          years-in-month-view
                          emit-immediately
                          minimal
                          @update:model-value="
                            (value, reason) =>
                              closePeriodPopupAfterMonthSelect(
                                value,
                                reason,
                                recopySourceToPopup
                              )
                          "
                        >
                          <div class="row items-center justify-end">
                            <q-btn v-close-popup label="Close" color="primary" flat />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>
              <div class="col-12">
                <q-table
                  v-model:selected="selectedBatchEmployees"
                  :rows="batchEmployees"
                  :columns="batchColumns"
                  :loading="loadingBatchEmployees"
                  row-key="EmpID"
                  selection="multiple"
                  flat
                  bordered
                  dense
                  class="recopy-employee-table"
                  :rows-per-page-options="[5, 10, 20]"
                  no-data-label="Select branch, department, evaluation type, and source period to load employees."
                />
              </div>
              <div v-if="selectedBatchEmployees.length" class="col-12">
                <div class="jd-review-panel">
                  <div class="row items-center q-mb-md jd-review-header">
                    <div class="row items-center">
                      <q-icon
                        name="rate_review"
                        color="primary"
                        size="20px"
                        class="q-mr-sm"
                      />
                      <div>
                        <div class="text-subtitle2">
                          Review Previous Evaluation Job Description
                        </div>
                      </div>
                    </div>
                    <q-space />
                    <q-chip dense square color="primary" text-color="white">
                      {{ selectedBatchEmployees.length }} selected
                    </q-chip>
                  </div>

                  <q-list bordered separator class="jd-review-list">
                    <q-expansion-item
                      v-for="employee in selectedBatchEmployees"
                      :key="getEmployeeReviewKey(employee)"
                      dense-toggle
                      expand-separator
                      class="jd-employee-expansion"
                    >
                      <template #header>
                        <q-item-section>
                          <div class="row items-center jd-employee-header-row">
                            <div class="col jd-employee-identity">
                              <div class="jd-employee-name">
                                {{ getEmployeeName(employee) }}
                              </div>
                              <div class="jd-employee-position">
                                {{ getEmployeePosition(employee) }}
                              </div>
                            </div>
                          </div>
                        </q-item-section>
                      </template>
                      <div class="q-pa-md q-gutter-md jd-employee-review-body">
                        <q-banner
                          v-if="getBatchJdReview(employee).loading"
                          dense
                          rounded
                          class="bg-blue-1 text-blue-10"
                        >
                          <template #avatar>
                            <q-spinner color="primary" size="18px" />
                          </template>
                          Validating latest previous evaluation position...
                        </q-banner>

                        <q-banner
                          v-else-if="
                            getBatchJdReview(employee).positionMismatch &&
                            !getBatchJdReview(employee).positionVerified
                          "
                          dense
                          rounded
                          class="bg-orange-1 text-orange-10"
                        >
                          {{
                            getBatchJdReview(employee).error ||
                            "Unable to validate the employee's latest previous evaluation."
                          }}
                        </q-banner>

                        <q-banner
                          v-else-if="
                            getBatchJdReview(employee).positionMismatch &&
                            getBatchJdReview(employee).positionVerified &&
                            !isPositionMismatchResolved(getBatchJdReview(employee))
                          "
                          dense
                          rounded
                          class="position-mismatch-panel"
                        >
                          <div class="position-mismatch-message">
                            <q-icon name="info" size="18px" />
                            <span>{{ positionChangeMessage }}</span>
                          </div>
                          <div class="row q-col-gutter-md q-mt-md">
                            <div class="col-12 col-md-4">
                              <div class="mismatch-option">
                                <div class="mismatch-option-header">
                                  <q-icon name="note_add" color="primary" size="20px" />
                                  <div>
                                    <div class="mismatch-option-title">
                                      Use New Evaluation
                                    </div>
                                    <div class="mismatch-option-subtitle">
                                      Start this employee with a blank job description.
                                    </div>
                                  </div>
                                </div>
                                <q-btn
                                  color="primary"
                                  unelevated
                                  icon="note_add"
                                  label="Use New Evaluation"
                                  no-caps
                                  class="mismatch-option-action"
                                  @click="openNewEvaluationForMismatch(employee)"
                                />
                              </div>
                            </div>
                            <div class="col-12 col-md-4">
                              <div class="mismatch-option">
                                <div class="mismatch-option-header">
                                  <q-icon
                                    name="content_copy"
                                    color="primary"
                                    size="20px"
                                  />
                                  <div>
                                    <div class="mismatch-option-title">
                                      Copy Job Description
                                    </div>
                                    <div class="mismatch-option-subtitle">
                                      Choose an employee who held the same position
                                      during the selected evaluation period.
                                    </div>
                                  </div>
                                </div>
                                <div class="row q-col-gutter-sm items-start q-mt-sm">
                                  <div class="col-12 col-md">
                                    <q-select
                                      v-model="
                                        getBatchJdReview(employee)
                                          .samePositionSource
                                      "
                                      :options="
                                        getBatchJdReview(employee)
                                          .samePositionSources
                                      "
                                      :loading="
                                        getBatchJdReview(employee)
                                          .loadingSamePositionSources
                                      "
                                      option-label="label"
                                      outlined
                                      dense
                                      label="Source Employee"
                                      no-options-label="No same-position JD source found"
                                    />
                                    <div
                                      v-if="
                                        getBatchJdReview(employee)
                                          .samePositionSourceError
                                      "
                                      class="mismatch-option-error"
                                    >
                                      {{
                                        getBatchJdReview(employee)
                                          .samePositionSourceError
                                      }}
                                    </div>
                                  </div>
                                  <div class="col-12 col-md-auto">
                                    <q-btn
                                      color="primary"
                                      icon="content_copy"
                                      label="Copy JD"
                                      no-caps
                                      unelevated
                                      class="mismatch-option-action"
                                      :disable="
                                        !getBatchJdReview(employee)
                                          .samePositionSource
                                      "
                                      @click="copyJdFromSamePositionSource(employee)"
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div class="col-12 col-md-4">
                              <div class="mismatch-option">
                                <div class="mismatch-option-header">
                                  <q-icon
                                    name="assignment_return"
                                    color="primary"
                                    size="20px"
                                  />
                                  <div>
                                    <div class="mismatch-option-title">
                                      Recopy Previous Evaluation
                                    </div>
                                    <div class="mismatch-option-subtitle">
                                      Use this employee's previous evaluation even
                                      though the current designation is different.
                                    </div>
                                  </div>
                                </div>
                                <q-btn
                                  color="primary"
                                  outline
                                  icon="assignment_return"
                                  label="Recopy Anyway"
                                  no-caps
                                  class="mismatch-option-action"
                                  :loading="
                                    getBatchJdReview(employee)
                                      .loadingPreviousEmployeeJd
                                  "
                                  @click="
                                    copyPreviousEmployeeEvaluationAnyway(employee)
                                  "
                                />
                                <div
                                  v-if="
                                    getBatchJdReview(employee)
                                      .previousEmployeeJdError
                                  "
                                  class="mismatch-option-error"
                                >
                                  {{
                                    getBatchJdReview(employee)
                                      .previousEmployeeJdError
                                  }}
                                </div>
                              </div>
                            </div>
                          </div>
                        </q-banner>

                        <template v-else>
                          <div class="row items-center jd-section-heading">
                            <q-space />
                            <q-btn
                              outline
                              color="primary"
                              icon="add"
                              label="Add Primary Responsibility"
                              no-caps
                              dense
                              class="jd-primary-action-btn"
                              @click="openAddParentDialog(employee)"
                            />
                          </div>

                          <q-banner
                            v-if="getBatchJdReview(employee).error"
                            dense
                            rounded
                            class="bg-orange-1 text-orange-10"
                          >
                            {{ getBatchJdReview(employee).error }}
                          </q-banner>

                          <q-banner
                            v-if="
                              getBatchJdReview(employee).loaded &&
                              !getBatchJdReview(employee).responsibilities.length
                            "
                            dense
                            rounded
                            class="bg-grey-2 text-grey-8"
                          >
                            No previous evaluation JD details were returned for this
                            employee. You can add responsibilities before recopying.
                          </q-banner>

                          <q-list
                            v-if="getBatchJdReview(employee).responsibilities.length"
                            bordered
                            separator
                            class="jd-tree-list"
                          >
                            <q-expansion-item
                              v-for="(responsibility, index) in getBatchJdReview(
                                employee
                              ).responsibilities"
                              :key="responsibility.id"
                              dense
                              dense-toggle
                              expand-separator
                              default-opened
                              class="jd-parent-node"
                              :class="{
                                'jd-node-new': responsibility.isNew,
                                'jd-node-edited':
                                  !responsibility.isNew &&
                                  responsibility.originalText !== responsibility.text,
                              }"
                            >
                              <template #header>
                                <q-item-section avatar class="jd-parent-number">
                                  {{ index + 1 }}
                                </q-item-section>
                                <q-item-section>
                                  <div class="row items-center q-gutter-xs">
                                    <q-badge
                                      v-if="
                                        responsibility.originalText !== responsibility.text
                                      "
                                      color="warning"
                                      text-color="black"
                                      label="Edited"
                                    />
                                  </div>
                                  <div class="jd-parent-title q-mt-xs">
                                    {{ responsibility.text || "Untitled parent JD" }}
                                  </div>
                                </q-item-section>
                                <q-item-section side>
                                  <div class="row items-center jd-action-group">
                                    <q-btn
                                      dense
                                      color="primary"
                                      icon="add"
                                      label="Add Sub-Responsibility"
                                      no-caps
                                      outline
                                      class="jd-sub-action-btn"
                                      @click.stop="openAddChildDialog(employee, index)"
                                    />
                                    <q-btn
                                      dense
                                      flat
                                      color="primary"
                                      icon="edit"
                                      class="jd-row-icon-btn"
                                      @click.stop="openEditParentDialog(employee, index)"
                                    >
                                      <q-tooltip>Edit parent responsibility</q-tooltip>
                                    </q-btn>
                                    <q-btn
                                      dense
                                      flat
                                      color="negative"
                                      icon="delete"
                                      class="jd-row-icon-btn"
                                      @click.stop="openDeleteParentDialog(employee, index)"
                                    >
                                      <q-tooltip>Delete parent responsibility</q-tooltip>
                                    </q-btn>
                                  </div>
                                </q-item-section>
                              </template>

                              <div
                                v-if="responsibility.children.length"
                                class="jd-child-list"
                              >
                                <div
                                  v-for="(child, childIndex) in responsibility.children"
                                  :key="child.id"
                                  class="row items-start no-wrap jd-child-node"
                                  :class="{
                                    'jd-node-new': child.isNew,
                                    'jd-node-edited':
                                      !child.isNew && child.originalText !== child.text,
                                  }"
                                >
                                  <div class="jd-child-connector">
                                    <q-icon name="subdirectory_arrow_right" size="16px" />
                                  </div>
                                  <div class="col jd-child-title">
                                    <div class="row items-center q-gutter-xs q-mb-xs">
                                      <q-badge
                                        v-if="child.originalText !== child.text"
                                        color="warning"
                                        text-color="black"
                                        label="Edited"
                                      />
                                    </div>
                                    <div>{{ child.text || "Untitled child JD" }}</div>
                                  </div>
                                  <div class="col-auto row items-center no-wrap jd-child-actions">
                                    <q-btn
                                      dense
                                      flat
                                      color="primary"
                                      icon="edit"
                                      class="jd-row-icon-btn"
                                      @click="
                                        openEditChildDialog(
                                          employee,
                                          index,
                                          childIndex
                                        )
                                      "
                                    >
                                      <q-tooltip>Edit child responsibility</q-tooltip>
                                    </q-btn>
                                    <q-btn
                                      dense
                                      flat
                                      color="negative"
                                      icon="delete"
                                      class="jd-row-icon-btn"
                                      @click="
                                        removeJdChildResponsibility(
                                          employee,
                                          index,
                                          childIndex
                                        )
                                      "
                                    >
                                      <q-tooltip>Delete sub-responsibility</q-tooltip>
                                    </q-btn>
                                  </div>
                                </div>
                              </div>
                              <div v-else class="jd-child-empty">
                                <q-icon name="info" size="16px" class="q-mr-xs" />
                                No sub-responsibilities yet.
                              </div>
                            </q-expansion-item>
                          </q-list>

                          <div class="jd-profile-option">
                            <q-checkbox
                              v-model="getBatchJdReview(employee).updatePositionProfile"
                              dense
                              color="primary"
                              label="Update Position Profiling job description with these changes"
                            />
                          </div>
                        </template>
                      </div>
                    </q-expansion-item>
                  </q-list>
                </div>
              </div>
            </div>
          </q-tab-panel>
        </q-tab-panels>
      </q-card-section>

      <q-separator />

      <q-card-section v-if="activeTab === 'batch'">
        <div class="text-subtitle2 q-mb-sm">Evaluation Setup</div>
        <div class="row q-col-gutter-md">
          <div class="col-12 col-md-4">
            <q-select
              v-model="common.evaluationType"
              :options="evaluationTypes"
              outlined
              dense
              label="Evaluation Type"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              :model-value="formatPeriodCover(common.periodFrom)"
              outlined
              dense
              readonly
              label="Period Cover From"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    ref="recopyTargetFromPopup"
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date
                      v-model="common.periodFrom"
                      mask="YYYY-MM"
                      default-view="Months"
                      years-in-month-view
                      emit-immediately
                      minimal
                      @update:model-value="
                        (value, reason) =>
                          closePeriodPopupAfterMonthSelect(
                            value,
                            reason,
                            recopyTargetFromPopup
                          )
                      "
                    >
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Close" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
          <div class="col-12 col-md-4">
            <q-input
              :model-value="formatPeriodCover(common.periodTo)"
              outlined
              dense
              readonly
              label="Period Cover To"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    ref="recopyTargetToPopup"
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date
                      v-model="common.periodTo"
                      mask="YYYY-MM"
                      default-view="Months"
                      years-in-month-view
                      emit-immediately
                      minimal
                      @update:model-value="
                        (value, reason) =>
                          closePeriodPopupAfterMonthSelect(
                            value,
                            reason,
                            recopyTargetToPopup
                          )
                      "
                    >
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Close" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="common.effectivityDate"
              outlined
              dense
              readonly
              label="Effectivity Date"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    ref="recopyEffectivityPopup"
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date
                      v-model="common.effectivityDate"
                      mask="YYYY-MM-DD"
                      @update:model-value="closePopup(recopyEffectivityPopup)"
                    >
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Close" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
          <div class="col-12 col-md-6">
            <q-input
              v-model="common.postDate"
              outlined
              dense
              readonly
              label="Post Date"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    ref="recopyPostDatePopup"
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date
                      v-model="common.postDate"
                      mask="YYYY-MM-DD"
                      @update:model-value="closePopup(recopyPostDatePopup)"
                    >
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Close" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
          <div class="col-12 col-md-4">
            <q-select
              v-model="common.firstEvaluator"
              :options="evaluatorOptions"
              outlined
              dense
              use-input
              fill-input
              hide-selected
              emit-value
              map-options
              label="First Evaluator"
              @filter="filterEvaluators"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-select
              v-model="common.secondEvaluator"
              :options="evaluatorOptions"
              outlined
              dense
              use-input
              fill-input
              hide-selected
              emit-value
              map-options
              label="Second Evaluator"
              @filter="filterEvaluators"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-select
              v-model="common.finalEvaluator"
              :options="finalEvaluatorOptions"
              outlined
              dense
              use-input
              fill-input
              hide-selected
              emit-value
              map-options
              label="Final Evaluator"
              @filter="filterFinalEvaluators"
            />
          </div>
        </div>
      </q-card-section>

      <q-card-section v-if="processing" class="q-pt-none">
        <q-linear-progress
          rounded
          size="10px"
          :value="progress.percent"
          color="primary"
        />
        <div class="row items-center q-mt-sm text-caption text-grey-8">
          <div>Processing {{ progress.current }} / {{ progress.total }}</div>
          <q-space />
          <div>Current: {{ progress.currentEmployee }}</div>
        </div>
      </q-card-section>

      <q-separator />

      <q-card-actions align="right">
        <q-btn
          color="primary"
          :icon="submitAction.icon"
          :label="submitAction.label"
          no-caps
          :loading="processing"
          :disable="
            processing || (activeTab === 'employee' && newEvaluationBlocked)
          "
          @click="submit"
        />
      </q-card-actions>
    </q-card>

    <q-dialog v-model="jdDialog.show" persistent>
      <q-card class="jd-dialog-card">
        <q-card-section class="row items-center jd-dialog-header">
          <q-avatar
            size="34px"
            :color="jdDialog.mode === 'delete-parent' ? 'negative' : 'primary'"
            text-color="white"
            :icon="
              jdDialog.mode === 'delete-parent'
                ? 'delete'
                : jdDialog.mode === 'add-child'
                  ? 'subdirectory_arrow_right'
                  : jdDialog.mode === 'add-parent'
                    ? 'add'
                    : 'edit'
            "
            class="q-mr-sm"
          />
          <div>
            <div class="text-subtitle1">
              {{
                jdDialog.mode === "add-parent"
                  ? "Add Primary Responsibility"
                  : jdDialog.mode === "add-child"
                    ? "Add Sub-Responsibility"
                    : jdDialog.mode === "delete-parent"
                      ? "Delete Primary Responsibility"
                      : "Edit Responsibility"
              }}
            </div>
            <div class="text-caption text-grey-7">
              {{
                jdDialog.mode === "delete-parent"
                  ? "Confirm how this primary responsibility and its sub-responsibilities should be handled."
                  : "Keep the responsibility concise and aligned with the JD hierarchy."
              }}
            </div>
          </div>
          <q-space />
          <q-btn flat round dense icon="close" @click="resetJdDialog" />
        </q-card-section>

        <q-separator />

        <q-card-section class="q-gutter-md jd-dialog-body">
          <template v-if="jdDialog.mode === 'delete-parent'">
            <q-banner dense rounded class="bg-orange-1 text-orange-10 jd-dialog-banner">
              <template #avatar>
                <q-icon name="warning" color="orange-10" />
              </template>
              Choose how to delete this primary responsibility.
            </q-banner>
            <q-input
              :model-value="jdDialog.text"
              outlined
              dense
              readonly
              type="textarea"
              autogrow
              label="Primary Responsibility"
            />
            <q-option-group
              v-model="jdDialog.deleteMode"
              type="radio"
              class="jd-delete-options"
              :options="[
                {
                  label: 'Delete only the primary responsibility',
                  value: 'parent-only',
                },
                {
                  label: `Delete the primary responsibility together with ${
                    getJdDialogParentChildrenCount()
                  } sub-responsibilities`,
                  value: 'with-children',
                },
              ]"
            />
          </template>

          <template v-else>
            <q-input
              v-if="
                jdDialog.mode === 'add-child' || jdDialog.mode === 'edit-child'
              "
              :model-value="jdDialog.parentText"
              outlined
              dense
              readonly
              type="textarea"
              autogrow
              label="Primary Responsibility"
              class="jd-readonly-field"
            />
            <q-input
              v-model="jdDialog.text"
              outlined
              dense
              autofocus
              type="textarea"
              autogrow
              :label="
                jdDialog.mode === 'add-child' || jdDialog.mode === 'edit-child'
                  ? 'Sub-Responsibility'
                  : 'Primary Responsibility'
              "
              @keyup.ctrl.enter="saveJdDialog"
            />
          </template>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right">
          <q-btn flat label="Cancel" no-caps @click="resetJdDialog" />
          <q-btn
            :color="jdDialog.mode === 'delete-parent' ? 'negative' : 'primary'"
            :icon="jdDialog.mode === 'delete-parent' ? 'delete' : 'check'"
            :label="jdDialog.mode === 'delete-parent' ? 'Delete' : 'Save'"
            no-caps
            @click="saveJdDialog"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <LoadingComponent :isSubmitting="processing" />
  </PageWrapper>
</template>

<style scoped>
.recopy-page-card {
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.recopy-tabs {
  border: 1px solid #e8edf3;
  border-radius: 8px;
}

.jd-hierarchy {
  border-radius: 2px;
  background: #ffffff;
  padding: 10px;
}

.jd-review-panel {
  background: #fbfcfe;
  border: 1px solid #dfe7f0;
  border-radius: 8px;
  padding: 14px;
}

.jd-review-header {
  gap: 10px;
}

.jd-review-list {
  background: #ffffff;
  border-radius: 6px;
  overflow: hidden;
}

.jd-employee-expansion :deep(.q-expansion-item__container > .q-item) {
  align-items: center;
  background: #f8fafc;
  min-height: 44px;
  padding: 6px 10px;
  position: relative;
  z-index: 1;
}

.jd-employee-expansion :deep(.q-expansion-item__toggle-icon) {
  color: #64748b;
}

.jd-employee-header-row {
  gap: 10px;
  width: 100%;
}

.jd-employee-identity {
  min-width: 0;
}

.jd-employee-name {
  color: #111827;
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.25;
  min-width: 220px;
}

.jd-employee-position {
  color: #64748b;
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.25;
  margin-top: 1px;
  text-transform: uppercase;
}

.jd-employee-expansion :deep(.q-expansion-item__content) {
  background: #ffffff;
  border-top: 1px solid #e5ebf2;
  clear: both;
  display: block;
  position: relative;
  z-index: 0;
}

.jd-employee-review-body {
  background: #ffffff;
  margin-top: 0;
  padding-top: 10px;
}

.position-mismatch-panel {
  background: #fff7e8;
  border: 1px solid #f7d9ad;
  color: #9a3d00;
  padding: 12px;
}

.position-mismatch-message {
  align-items: center;
  display: flex;
  font-weight: 700;
  gap: 8px;
  line-height: 1.3;
}

.mismatch-option {
  background: #ffffff;
  border: 1px solid #f1d3a6;
  border-radius: 6px;
  height: 100%;
  padding: 12px;
}

.mismatch-option-header {
  align-items: flex-start;
  display: flex;
  gap: 8px;
}

.mismatch-option-title {
  color: #1f2937;
  font-size: 0.88rem;
  font-weight: 700;
  line-height: 1.25;
}

.mismatch-option-subtitle {
  color: #64748b;
  font-size: 0.78rem;
  line-height: 1.25;
  margin-top: 2px;
}

.mismatch-option-action {
  min-height: 32px;
  white-space: nowrap;
}

.mismatch-option .mismatch-option-action {
  margin-top: 10px;
}

.mismatch-option .row .mismatch-option-action {
  margin-top: 0;
  width: 100%;
}

.mismatch-option-error {
  color: #c2410c;
  font-size: 0.74rem;
  line-height: 1.25;
  margin-top: 5px;
}

.recopy-employee-table {
  border-radius: 8px;
}

.jd-section-heading {
  background: #f7f9fc;
  border: 1px solid #e5ebf2;
  border-radius: 6px;
  gap: 10px;
  min-height: 42px;
  padding: 7px 10px;
}

.jd-tree-list {
  background: #ffffff;
  border-color: #e3e9f0;
  border-radius: 6px;
}

.jd-parent-node :deep(.q-item) {
  align-items: center;
  min-height: 44px;
  padding: 6px 10px;
}

.jd-parent-node :deep(.q-item__section:not(.q-item__section--avatar):not(.q-item__section--side)) {
  min-width: 0;
}

.jd-parent-node :deep(.q-item__section--side) {
  flex-shrink: 0;
}

.jd-parent-number {
  color: #4b5563;
  font-weight: 700;
  min-width: 32px;
}

.jd-parent-number :deep(.q-item__section--avatar) {
  min-width: 32px;
}

.jd-parent-title {
  color: #111827;
  font-weight: 700;
  line-height: 1.2;
  white-space: normal;
}

.jd-type-chip {
  font-size: 0.68rem;
  line-height: 1;
  margin: 0;
}

.jd-action-group {
  gap: 6px;
  justify-content: flex-end;
  min-width: max-content;
}

.jd-primary-action-btn,
.jd-sub-action-btn {
  min-height: 30px;
  white-space: nowrap;
}

.jd-sub-action-btn {
  min-width: 166px;
}

.jd-row-icon-btn {
  height: 28px;
  min-height: 28px;
  min-width: 28px;
  padding: 0;
  width: 28px;
}

.jd-row-icon-btn :deep(.q-icon) {
  font-size: 20px;
}

.jd-node-new :deep(.q-item),
.jd-node-new.jd-child-node {
  background: #f4fbf6;
}

.jd-node-edited :deep(.q-item),
.jd-node-edited.jd-child-node {
  background: #fffaf0;
}

.jd-child-list {
  padding: 2px 10px 5px 58px;
}

.jd-child-node {
  border-top: 1px solid #edf1f5;
  border-radius: 4px;
  gap: 8px;
  padding: 5px 6px;
}

.jd-child-connector {
  color: #6b7280;
  padding-top: 2px;
  width: 20px;
}

.jd-child-title {
  color: #1f2937;
  line-height: 1.25;
  padding-top: 0;
  white-space: normal;
}

.jd-child-actions {
  gap: 4px;
  min-width: 60px;
}

.jd-child-empty {
  align-items: center;
  color: #6b7280;
  display: flex;
  font-size: 0.78rem;
  padding: 5px 10px 8px 58px;
}

.jd-profile-option {
  background: #f7f9fc;
  border: 1px solid #e5ebf2;
  border-radius: 6px;
  padding: 6px 10px;
}

.jd-dialog-card {
  max-width: 640px;
  width: min(640px, calc(100vw - 32px));
}

.jd-dialog-header {
  padding: 16px 18px;
}

.jd-dialog-body {
  padding: 16px 18px;
}

.jd-dialog-banner {
  border: 1px solid rgba(194, 94, 0, 0.18);
}

.jd-delete-options {
  border: 1px solid #e5ebf2;
  border-radius: 6px;
  padding: 8px 10px;
}

.jd-readonly-field :deep(.q-field__control) {
  background: #f7f9fc;
}

@media (max-width: 720px) {
  .jd-review-header {
    align-items: flex-start;
  }

  .jd-employee-header-row {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }

  .jd-employee-name,
  .jd-employee-position,
  .jd-employee-identity {
    min-width: 0;
    width: 100%;
  }

  .jd-section-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .jd-parent-node :deep(.q-item) {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .jd-parent-node :deep(.q-item__section--side) {
    align-items: flex-start;
    margin-left: 42px;
    width: calc(100% - 42px);
  }

  .jd-action-group {
    justify-content: flex-start;
    margin-top: 6px;
    white-space: normal;
  }

  .jd-sub-action-btn {
    min-width: 166px;
  }

  .jd-child-list {
    padding-left: 28px;
  }

  .jd-child-node {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .jd-child-actions {
    margin-left: 30px;
  }

  .jd-child-empty {
    padding-left: 28px;
  }
}

.jd-hierarchy-table {
  overflow: hidden;
  border-radius: 0;
}

.jd-hierarchy-table :deep(table) {
  border-collapse: collapse;
}

.jd-hierarchy-table :deep(td) {
  border: 0;
}

.jd-hierarchy-table :deep(tbody tr:hover td) {
  background: inherit;
}

.jd-parent-row td,
.jd-child-row td {
  padding: 3px 8px;
}

.jd-parent-row td {
  background: #f5f6f8;
}

.jd-parent-row:first-child td {
  border-top: 0;
}

.jd-parent-text {
  color: #1f2937;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.25;
}

.jd-child-number {
  background: #ffffff;
  vertical-align: middle;
  width: 46px;
}

.jd-child-description {
  background: #ffffff;
  vertical-align: top;
}

.jd-child-text {
  color: #111827;
  font-weight: 400;
  line-height: 1.25;
  min-height: 18px;
  text-align: left;
}
</style>

