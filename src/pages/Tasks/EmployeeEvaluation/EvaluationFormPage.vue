<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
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

const loading = ref(false);
const saving = ref(false);
const activeTab = ref("professional");
const passwordDialog = ref(false);
const employeePassword = ref("");
const evaluators = ref([]);
const activeEvaluatorSlot = ref(0);
const autosaveStatus = ref("saved");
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
  },
  employeeRemarks: {
    comments: "",
    suggestion: "",
    transfer: "",
    status: "",
  },
});

const ratingOptions = [1, 2, 3, 4];

const baseTabItems = [
  { name: "professional", label: "Professional Skills" },
  { name: "work", label: "Work Attributes" },
  { name: "personal", label: "Personal Attributes" },
  { name: "evaluation", label: "Evaluation Remarks" },
  { name: "employee", label: "Employee Remarks" },
];

const ratingGuide = [
  { value: "1", label: "Needs Improvement", color: "negative" },
  { value: "2", label: "Average", color: "warning" },
  { value: "3", label: "Above Average", color: "primary" },
  { value: "4", label: "Excellent", color: "positive" },
  { value: "NA", label: "Not Applicable", color: "grey-7" },
];

const professionalSkillRows = computed(() =>
  form.professionalSkillSections.flatMap((section) =>
    section.rows.map((row) => ({
      sectionTitle: section.title,
      ...row,
    }))
  )
);

const hasEvaluatorRemarks = (evaluator) =>
  Boolean(
    evaluator?.strengths ||
      evaluator?.weaknesses ||
      evaluator?.recommendations
  );

const resolveActiveEvaluatorIndex = (rows = [], head = {}) => {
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

  return emptyIndex >= 0 ? emptyIndex : 0;
};

const previousEvaluatorRemarks = computed(() =>
  evaluators.value
    .slice(0, activeEvaluatorSlot.value)
    .filter(hasEvaluatorRemarks)
);

const finalEvaluatorSlot = computed(() => {
  const assignedEvaluators = evaluators.value.filter(
    (evaluator) => Number(evaluator.employee_id || 0) > 0
  );
  const finalEvaluator = assignedEvaluators.at(-1) || evaluators.value.at(-1);

  return Number(finalEvaluator?.slot ?? 0);
});

const isFinalEvaluator = computed(
  () => Number(activeEvaluatorSlot.value) === finalEvaluatorSlot.value
);

const tabItems = computed(() =>
  baseTabItems.filter((tab) => tab.name !== "employee" || isFinalEvaluator.value)
);

const isEvaluationPosted = computed(() => {
  const value = form.head.is_posted ?? form.head.status ?? form.head.final ?? 0;

  return value === true || Number(value) === 1 || String(value).trim() === "1";
});

const autosaveIndicator = computed(() => {
  if (isEvaluationPosted.value) {
    return {
      color: "grey-7",
      icon: "lock",
      text: "Posted",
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
      text: "Unsaved Changes",
    };
  }

  return {
    color: "positive",
    icon: "check_circle",
    text: "Changes Saved",
  };
});

const buildProfessionalSections = (sections = []) =>
  sections.map((section) => {
    const hasChildren = Boolean(section.children?.length);
    const rows = (hasChildren ? section.children : [section.parent])
      .filter((row) => row?.uid)
      .map((row, index) => ({
        uid: row.uid,
        no: hasChildren ? index + 1 : Number(section.ordinal || index + 1),
        attribute: row.attribute,
        punctual: Number(row.punctual || 0),
        accuracy: Number(row.accuracy || 0),
        na: Boolean(row.na),
      }));

    return {
      title: section.title,
      ordinal: section.ordinal,
      hasChildren,
      rows,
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

const buildEvaluationPayload = () => ({
  professionalSkills: professionalSkillRows.value.map((row) => ({
    uid: row.uid,
    punctual: row.punctual,
    accuracy: row.accuracy,
    na: row.na,
  })),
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
  evaluationRemarks: { ...form.evaluationRemarks },
  evaluator_slot: activeEvaluatorSlot.value,
  employeeRemarks: isFinalEvaluator.value ? { ...form.employeeRemarks } : {},
});

const runAutoSave = async () => {
  if (loading.value || isEvaluationPosted.value) {
    return;
  }

  if (autosaveInFlight.value) {
    autosaveQueued = true;
    return;
  }

  autosaveInFlight.value = true;
  autosaveStatus.value = "saving";

  try {
    await evaluationStore.autosaveEvaluationForm(
      route.params.id,
      buildEvaluationPayload()
    );
    autosaveStatus.value = autosaveQueued ? "saving" : "saved";
  } catch (error) {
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
  if (loading.value || isEvaluationPosted.value) {
    return;
  }

  if (autosaveTimer) {
    clearTimeout(autosaveTimer);
    autosaveTimer = null;
  }

  autosaveStatus.value = "saving";

  if (immediate) {
    runAutoSave();
    return;
  }

  autosaveTimer = setTimeout(runAutoSave, 1200);
};

const loadEvaluation = async () => {
  loading.value = true;

  try {
    const response = await evaluationStore.getEvaluationForm(route.params.id);
    const payload = response.data;

    form.head = payload.head || {};
    evaluators.value = payload.evaluators || [];
    activeEvaluatorSlot.value = resolveActiveEvaluatorIndex(
      evaluators.value,
      form.head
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
    form.employeeRemarks.comments = payload.remarks?.employee_comments || "";
    form.employeeRemarks.suggestion =
      payload.remarks?.other_areas_to_explore || "";
    form.employeeRemarks.transfer = payload.remarks?.transfer || "";
    form.employeeRemarks.status = payload.remarks?.employment_status || "";
    autosaveStatus.value = "saved";
  } catch (error) {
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

const validateForm = () => {
  if (missingProfessionalRating()) {
    activeTab.value = "professional";
    notifyError(null, "Please complete Professional Skills ratings.");
    return false;
  }

  if (missingAttributeRating(form.workAttributes)) {
    activeTab.value = "work";
    notifyError(null, "Please complete Work Attributes ratings.");
    return false;
  }

  if (missingAttributeRating(form.personalAttributes)) {
    activeTab.value = "personal";
    notifyError(null, "Please complete Personal Attributes ratings.");
    return false;
  }

  if (
    !form.evaluationRemarks.strengths ||
    !form.evaluationRemarks.weaknesses ||
    !form.evaluationRemarks.recommendations
  ) {
    activeTab.value = "evaluation";
    notifyError(null, "Please complete Evaluation Remarks.");
    return false;
  }

  if (
    isFinalEvaluator.value &&
    (!form.employeeRemarks.comments ||
      !form.employeeRemarks.suggestion ||
      !form.employeeRemarks.transfer)
  ) {
    activeTab.value = "employee";
    notifyError(null, "Please complete Employee Remarks.");
    return false;
  }

  return true;
};

const promptPassword = () => {
  if (isEvaluationPosted.value) {
    return;
  }

  if (!validateForm()) {
    return;
  }

  employeePassword.value = "";
  passwordDialog.value = true;
};

const saveEvaluation = async () => {
  if (isEvaluationPosted.value) {
    passwordDialog.value = false;
    return;
  }

  if (!employeePassword.value) {
    notifyError(null, "Please enter the employee password.");
    return;
  }

  saving.value = true;

  try {
    const payload = {
      ...buildEvaluationPayload(),
      password: employeePassword.value,
    };

    const response = await evaluationStore.saveEvaluationForm(
      route.params.id,
      payload
    );

    notifySuccess(response.data?.message || "Evaluation saved successfully.");
    passwordDialog.value = false;
    router.push({ name: "hr-route-evaluation-monitoring-dashboard" });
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

onMounted(loadEvaluation);

watch(isFinalEvaluator, (value) => {
  if (!value && activeTab.value === "employee") {
    activeTab.value = "evaluation";
  }
});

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
        @click="router.push({ name: 'hr-route-evaluation-monitoring-dashboard' })"
      />
      <PageTitle />
      <q-space />
      <q-btn
        v-if="!isEvaluationPosted"
        color="primary"
        icon="save"
        label="Save"
        no-caps
        :loading="saving"
        @click="promptPassword"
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

      <q-tabs
        v-model="activeTab"
        dense
        align="left"
        class="text-primary evaluation-tabs"
        indicator-color="primary"
        narrow-indicator
      >
        <q-tab
          v-for="tab in tabItems"
          :key="tab.name"
          :name="tab.name"
          :label="tab.label"
        />
      </q-tabs>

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

          <q-markup-table flat bordered dense class="rating-table">
            <thead>
              <tr>
                <th>No</th>
                <th class="text-left">Particulars</th>
                <th colspan="4" class="professional-group-header">
                  Punctuality / Timeliness
                </th>
                <th colspan="4" class="professional-group-header accuracy-group">
                  Accuracy / Correctness
                </th>
                <th>NA</th>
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
              </tr>
            </thead>
            <tbody>
              <template
                v-for="section in form.professionalSkillSections"
                :key="section.ordinal || section.title"
              >
                <tr v-if="section.hasChildren" class="section-row">
                  <td colspan="11">
                    {{ section.ordinal }}. {{ section.title }}
                  </td>
                </tr>
                <tr v-for="row in section.rows" :key="row.uid">
                  <td>{{ section.hasChildren ? "" : row.no }}</td>
                  <td class="text-left">{{ row.attribute }}</td>
                  <td v-for="rating in ratingOptions" :key="`p-${row.uid}-${rating}`">
                    <q-radio
                      v-model="row.punctual"
                      :val="rating"
                      dense
                      :disable="row.na"
                      @update:model-value="queueAutoSave(true)"
                    />
                  </td>
                  <td
                    v-for="rating in ratingOptions"
                    :key="`a-${row.uid}-${rating}`"
                    :class="{ 'accuracy-group': rating === 1 }"
                  >
                    <q-radio
                      v-model="row.accuracy"
                      :val="rating"
                      dense
                      :disable="row.na"
                      @update:model-value="queueAutoSave(true)"
                    />
                  </td>
                  <td>
                    <q-checkbox v-model="row.na" dense @update:model-value="markNa(row)" />
                  </td>
                </tr>
              </template>
            </tbody>
          </q-markup-table>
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
                <th v-for="rating in ratingOptions" :key="rating">{{ rating }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in form.workAttributes" :key="row.uid">
                <td>{{ row.no }}</td>
                <td class="text-left">{{ row.attribute }}</td>
                <td v-for="rating in ratingOptions" :key="`${row.uid}-${rating}`">
                  <q-radio
                    v-model="row.accuracy"
                    :val="rating"
                    dense
                    @update:model-value="queueAutoSave(true)"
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
                <th v-for="rating in ratingOptions" :key="rating">{{ rating }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in form.personalAttributes" :key="row.uid">
                <td>{{ row.no }}</td>
                <td class="text-left">{{ row.attribute }}</td>
                <td v-for="rating in ratingOptions" :key="`${row.uid}-${rating}`">
                  <q-radio
                    v-model="row.accuracy"
                    :val="rating"
                    dense
                    @update:model-value="queueAutoSave(true)"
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
                :rules="[(value) => !!value || 'Required']"
                @update:model-value="queueAutoSave()"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="form.evaluationRemarks.weaknesses"
                outlined
                type="textarea"
                label="2. Among subject's weaknesses, the most limiting or least appreciated is his/her"
                :rules="[(value) => !!value || 'Required']"
                @update:model-value="queueAutoSave()"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="form.evaluationRemarks.recommendations"
                outlined
                type="textarea"
                label="3. Recommendations (Trainings / Promotion, pls. specify)"
                :rules="[(value) => !!value || 'Required']"
                @update:model-value="queueAutoSave()"
              />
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
                :rules="[(value) => !!value || 'Required']"
                @update:model-value="queueAutoSave()"
              />
            </div>
            <div class="col-12">
              <q-input
                v-model="form.employeeRemarks.suggestion"
                outlined
                type="textarea"
                label="Other areas/department that you would want to explore at work"
                :rules="[(value) => !!value || 'Required']"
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
                @update:model-value="queueAutoSave(true)"
              />
            </div>
          </div>
        </q-tab-panel>
      </q-tab-panels>
    </q-card>

    <q-dialog v-model="passwordDialog" persistent>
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
            v-if="!isEvaluationPosted"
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

.evaluation-tabs {
  overflow-x: auto;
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

.section-row td {
  background: #f1f5f9;
  color: #111827;
  font-weight: 700;
  font-size: 1.04rem;
  text-align: left !important;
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

.professional-group-header {
  background: #f8fafc;
}

.accuracy-group {
  border-left: 2px solid #64748b !important;
}
</style>
