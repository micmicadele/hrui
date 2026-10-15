<script setup>
import {
  computed,
  nextTick,
  onMounted,
  onBeforeUnmount,
  reactive,
  ref,
  watch,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import { SessionStorage, useQuasar } from "quasar";
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import ChartTreeNode from "./components/ChartTreeNode.vue";
import { buildHierarchy, removeEmployee, employeeId } from "./hierarchy.mjs";
import {
  loadCurrentChart,
  fetchCurrentEmployees,
  refreshChart,
} from "./currentChart.mjs";
import { applyChartOverrides } from "./chartOverrides.mjs";
import { chartSnapshot } from "./chartSnapshot.mjs";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";

const $q = useQuasar();
const route = useRoute();
const router = useRouter();
const editingId = computed(() => route.params.id || null);
const loadingChart = ref(false);
const hydrating = ref(false);
const chartLoadError = ref(false);
const utilityStore = useUtilityStore();
const chartStore = useChartStore();
const form = ref(null);
const data = reactive({ org_name: "", Branches: "", Department: "" });
const branches = ref([]);
const departments = ref([]);
const branchSearch = ref("");
const departmentSearch = ref("");
const filteredBranches = computed(() =>
  branches.value.filter((branch) =>
    String(branch.brloc ?? "")
      .toLowerCase()
      .includes(branchSearch.value)
  )
);
const filteredDepartments = computed(() =>
  departments.value.filter((department) =>
    String(department.DeptName ?? "")
      .toLowerCase()
      .includes(departmentSearch.value)
  )
);
function filterBranches(value, update) {
  update(() => {
    branchSearch.value = value.trim().toLowerCase();
  });
}
function filterDepartments(value, update) {
  update(() => {
    departmentSearch.value = value.trim().toLowerCase();
  });
}
const loadingOptions = ref(false);
const optionsError = ref(false);
const generating = ref(false);
const saving = ref(false);
const generated = ref(false);
const saved = ref(false);
const rows = ref([]);
const cols = ref([]);
const savedSnapshot = ref(chartSnapshot({}));
const hasUnsavedChanges = computed(
  () =>
    !loadingChart.value &&
    !chartLoadError.value &&
    !saved.value &&
    chartSnapshot({ ...data, cols: cols.value }) !== savedSnapshot.value
);
const busy = computed(
  () =>
    generating.value ||
    saving.value ||
    loadingChart.value ||
    chartLoadError.value
);
const required = (value) =>
  !!String(value ?? "").trim() || "This field is required";
const directory = ref([]);
const zoom = ref(100);
const chartViewport = ref(null);
const chartTree = ref(null);
const fitZoom = ref(100);
const autoFit = ref(true);
const displayZoom = computed(() =>
  autoFit.value ? Math.max(75, Math.min(zoom.value, fitZoom.value)) : zoom.value
);
function setZoom(value) {
  autoFit.value = false;
  zoom.value = Math.max(10, Math.min(150, value));
}
let dragStart = null;
function startPan(event) {
  if (
    event.pointerType !== "mouse" ||
    event.button !== 0 ||
    event.target.closest(".person-card, button")
  )
    return;
  dragStart = { x: event.clientX, left: chartViewport.value.scrollLeft };
  chartViewport.value.setPointerCapture(event.pointerId);
  event.preventDefault();
}
function panChart(event) {
  if (dragStart)
    chartViewport.value.scrollLeft =
      dragStart.left + dragStart.x - event.clientX;
}
function stopPan() {
  dragStart = null;
}
let chartObserver;
function measureChart() {
  if (!chartViewport.value || !chartTree.value) return;
  const available = Math.max(1, chartViewport.value.clientWidth - 48);
  fitZoom.value = Math.min(
    150,
    (available / Math.max(1, chartTree.value.scrollWidth)) * 100
  );
}
watch(
  [chartViewport, chartTree],
  () => {
    chartObserver?.disconnect();
    if (!chartViewport.value || !chartTree.value) return;
    chartObserver = new ResizeObserver(measureChart);
    chartObserver.observe(chartViewport.value);
    chartObserver.observe(chartTree.value);
    measureChart();
  },
  { flush: "post" }
);
onBeforeUnmount(() => chartObserver?.disconnect());
const tree = computed(() => buildHierarchy(cols.value));
const addDialog = ref(false);
const selectedEmployee = ref(null);
const selectedParent = ref(null);
const employeeSearch = ref("");
const availableEmployees = computed(() =>
  directory.value.filter(
    (person) =>
      !cols.value.some(
        (existing) => employeeId(existing.empid) === employeeId(person.empid)
      ) &&
      `${person.Name} ${person.empid}`
        .toLowerCase()
        .includes(employeeSearch.value)
  )
);
function filterEmployees(value, update) {
  update(() => {
    employeeSearch.value = value.trim().toLowerCase();
  });
}
function openAdd(parent = null) {
  selectedParent.value = parent;
  selectedEmployee.value = null;
  employeeSearch.value = "";
  addDialog.value = true;
}
function addEmployee() {
  if (!selectedEmployee.value || busy.value || saved.value) return;
  const person = selectedEmployee.value;
  if (
    cols.value.some(
      (existing) => employeeId(existing.empid) === employeeId(person.empid)
    )
  )
    return;
  let ancestor = selectedParent.value;
  const visited = new Set();
  while (ancestor && !visited.has(employeeId(ancestor.empid))) {
    visited.add(employeeId(ancestor.empid));
    if (employeeId(ancestor.col) === employeeId(person.empid)) {
      $q.notify({
        type: "negative",
        message:
          "This employee is already an approver of the selected person. Adding them here would create a circular hierarchy.",
      });
      return;
    }
    ancestor = cols.value.find(
      (candidate) => employeeId(candidate.empid) === employeeId(ancestor.col)
    );
  }
  const entry = {
    ...person,
    col: selectedParent.value ? selectedParent.value.empid : person.col,
  };
  cols.value = [...cols.value, entry];
  addDialog.value = false;
}
function removePerson(person) {
  $q.dialog({
    title: `Remove ${person.Name}?`,
    message:
      "Remove this person from the chart only. Their direct reports will move to their approver. Employee records and enrolled approvers will not change.",
    cancel: true,
  }).onOk(() => {
    if (!busy.value && !saved.value)
      cols.value = removeEmployee(cols.value, person.empid);
  });
}

function notifyError(error, fallback) {
  $q.notify({
    type: "negative",
    message: error?.response?.data?.message || error?.message || fallback,
  });
}

async function loadOptions() {
  loadingOptions.value = true;
  optionsError.value = false;
  try {
    const result = await Promise.all([
      utilityStore.getAllBranches("all"),
      utilityStore.getDepartments(),
    ]);
    branches.value = result[0];
    departments.value = result[1];
  } catch (error) {
    optionsError.value = true;
    notifyError(
      error,
      "Unable to load branches and departments. Please retry."
    );
  } finally {
    loadingOptions.value = false;
  }
}

watch(
  () => data.Branches,
  () => {
    if (hydrating.value) return;
    data.Department = "";
    departmentSearch.value = "";
  }
);
watch(
  () => [data.Branches, data.Department],
  () => {
    if (hydrating.value) return;
    directory.value = [];
    rows.value = [];
    cols.value = [];
    generated.value = false;
    saved.value = false;
  }
);

async function generateChart() {
  if (busy.value || !(await form.value.validate())) return;
  generating.value = true;
  generated.value = false;
  saved.value = false;
  rows.value = [];
  cols.value = [];
  try {
    const employees = await fetchCurrentEmployees(
      chartStore,
      data.Branches,
      data.Department
    );
    directory.value = applyChartOverrides(employees);
    rows.value = [...new Set(employees.map((person) => person.row))].map(
      (row) => ({ row })
    );
    cols.value = directory.value.map((person) => ({ ...person }));
    generated.value = true;
  } catch (error) {
    notifyError(
      error,
      "Unable to generate the organizational chart. Please try again."
    );
  } finally {
    generating.value = false;
  }
}

async function saveChart() {
  if (
    busy.value ||
    saved.value ||
    !generated.value ||
    !cols.value.length ||
    !(await form.value.validate())
  )
    return;
  saving.value = true;
  try {
    const currentEmployees = await fetchCurrentEmployees(
      chartStore,
      data.Branches,
      data.Department
    );
    cols.value = refreshChart({ cols: cols.value }, currentEmployees).cols;
    if (!cols.value.length)
      throw new Error(
        "No active employees remain in the selected branch and department."
      );
    const uniqueCols = Array.from(
      new Map(
        cols.value.map((col) => [
          col.col,
          {
            col: col.col,
            img_visor: col.img_visor,
          },
        ])
      ).values()
    );
    const response = await chartStore.saveOrganization({
      ...data,
      Department: data.Department || "",
      org_name: data.org_name.trim(),
      UserID: SessionStorage.getItem("auth-store"),
      is_hr: SessionStorage.getItem("is_hr") == 1,
      head_uid: editingId.value,
      rows: [...new Set(cols.value.map((person) => person.row))].map((row) => ({
        row,
      })),
      cols: cols.value,
      uniqueCols,
    });
    if (response?.data?.success === false) {
      throw new Error(response.data.message || "Unable to save chart");
    }
    savedSnapshot.value = chartSnapshot({ ...data, cols: cols.value });
    saved.value = true;
    $q.notify({
      type: "positive",
      message: response?.data?.message || "Organizational chart saved.",
    });
    await router.push({ name: "hr-route-organizational-chart-v2" });
  } catch (error) {
    notifyError(
      error,
      "Unable to save the organizational chart. Please try again."
    );
  } finally {
    saving.value = false;
  }
}

function reset() {
  branchSearch.value = "";
  departmentSearch.value = "";
  Object.assign(data, { org_name: "", Branches: "", Department: "" });
  rows.value = [];
  cols.value = [];
  generated.value = false;
  saved.value = false;
  form.value.resetValidation();
}

async function loadSavedChart() {
  if (!editingId.value) return;
  loadingChart.value = true;
  chartLoadError.value = false;
  hydrating.value = true;
  generated.value = false;
  saved.value = false;
  directory.value = [];
  rows.value = [];
  cols.value = [];
  try {
    const { chart, employees, savedChart } = await loadCurrentChart(
      chartStore,
      editingId.value
    );
    savedSnapshot.value = chartSnapshot(savedChart);
    directory.value = employees;
    Object.assign(data, {
      org_name: chart.org_name || "",
      Branches: chart.division || "",
      Department: chart.Department || "",
    });
    rows.value = chart.rows;
    cols.value = chart.cols;
    generated.value = true;
    await nextTick();
  } catch (error) {
    chartLoadError.value = true;
    notifyError(error, "Unable to load saved chart.");
  } finally {
    await nextTick();
    hydrating.value = false;
    loadingChart.value = false;
  }
}
onMounted(async () => {
  await loadOptions();
  await loadSavedChart();
});
</script>

<template>
  <PageWrapper>
    <div class="editor-heading row items-center q-gutter-x-sm q-mb-md">
      <q-btn
        flat
        round
        icon="arrow_back"
        aria-label="Back to charts"
        :to="{ name: 'hr-route-organizational-chart-v2' }"
      />
      <PageTitle class="q-ma-none" />
    </div>
    <q-banner v-if="chartLoadError" class="bg-red-1 q-mb-md">
      Unable to load this chart.
      <template #action
        ><q-btn flat label="Retry" @click="loadSavedChart"
      /></template>
    </q-banner>
    <q-inner-loading :showing="loadingChart" />
    <q-form ref="form" @submit="generateChart">
      <q-card flat bordered class="editor-card q-mb-md">
        <q-card-section class="details-section">
          <div class="section-title q-mb-md">Organization details</div>
          <q-banner v-if="optionsError" class="bg-red-1 q-mb-md" rounded>
            Branches and departments could not be loaded.
            <template #action
              ><q-btn flat label="Retry" color="primary" @click="loadOptions"
            /></template>
          </q-banner>
          <div class="row q-col-gutter-md">
            <q-input
              v-model="data.org_name"
              class="col-12 col-md-4"
              outlined
              dense
              hide-bottom-space
              label="Organization Name"
              :rules="[required]"
              :disable="busy || saved"
              lazy-rules
            />
            <q-select
              v-model="data.Branches"
              class="col-12 col-sm-6 col-md-4"
              outlined
              dense
              hide-bottom-space
              label="Branch"
              :options="filteredBranches"
              use-input
              fill-input
              hide-selected
              :input-debounce="0"
              @filter="filterBranches"
              option-label="brloc"
              option-value="brloc"
              emit-value
              map-options
              clearable
              :rules="[required]"
              :loading="loadingOptions"
              :disable="busy || saved || loadingOptions || optionsError"
              lazy-rules
            >
              <template #no-option>
                <q-item
                  ><q-item-section class="text-grey"
                    >No branches found</q-item-section
                  ></q-item
                >
              </template>
            </q-select>
            <q-select
              v-model="data.Department"
              class="col-12 col-sm-6 col-md-4"
              outlined
              dense
              hide-bottom-space
              label="Department (optional)"
              :options="filteredDepartments"
              use-input
              fill-input
              hide-selected
              :input-debounce="0"
              @filter="filterDepartments"
              option-label="DeptName"
              option-value="DeptName"
              emit-value
              map-options
              clearable
              :loading="loadingOptions"
              :disable="
                busy ||
                saved ||
                loadingOptions ||
                optionsError ||
                !data.Branches
              "
            >
              <template #no-option>
                <q-item
                  ><q-item-section class="text-grey"
                    >No departments found</q-item-section
                  ></q-item
                >
              </template>
            </q-select>
          </div>
        </q-card-section>
        <q-card-actions align="right" class="form-actions">
          <q-btn
            v-if="!editingId"
            flat
            no-caps
            color="grey-7"
            label="Reset"
            :disable="busy"
            @click="reset"
          />
          <q-btn
            outline
            no-caps
            color="primary"
            icon="account_tree"
            label="Generate chart"
            type="submit"
            :loading="generating"
            :disable="saving || saved || loadingOptions || optionsError"
          />
          <q-btn
            color="primary"
            unelevated
            no-caps
            icon="save"
            :label="editingId ? 'Save changes' : 'Save chart'"
            :loading="saving"
            :disable="generating || saved || !generated || !cols.length"
            @click="saveChart"
          />
        </q-card-actions>
      </q-card>
    </q-form>
    <q-banner v-if="saved" rounded class="bg-green-1 q-mb-md">
      Chart saved. You can view and manage it in the Org Chart V2 dashboard.
      <template #action
        ><q-btn
          flat
          color="primary"
          label="View saved charts"
          :to="{ name: 'hr-route-organizational-chart-v2' }"
      /></template>
    </q-banner>
    <q-card flat bordered class="editor-card">
      <q-card-section class="preview-heading">
        <div class="section-title">
          {{ data.org_name.trim() || "Chart preview" }}
        </div>
        <div v-if="generated" class="text-grey-7 text-body2 q-mt-xs">
          {{ data.Branches }} · {{ data.Department || "All departments" }}
        </div>
        <q-banner
          v-if="hasUnsavedChanges"
          rounded
          class="bg-red-1 text-red-9 q-mt-sm"
          role="status"
        >
          You have unsaved changes. Please click
          {{ editingId ? "Save changes" : "Save chart" }} to save your updates.
        </q-banner>
      </q-card-section>
      <q-separator />
      <q-card-section
        v-if="!generated || !cols.length"
        class="preview-empty text-center text-grey-7"
        role="status"
      >
        {{
          generated
            ? "No employees found for this branch and department."
            : "Complete the fields and select Generate chart to preview the organization."
        }}
      </q-card-section>
      <q-card-section
        v-if="generated"
        class="chart-toolbar row items-center q-gutter-sm"
      >
        <q-btn
          outline
          color="primary"
          icon="person_add"
          label="Add employee"
          :disable="busy || saved"
          @click="openAdd()"
          no-caps
          dense
        />
        <q-space />
        <div class="zoom-controls row items-center no-wrap">
          <q-btn
            flat
            round
            dense
            icon="remove"
            aria-label="Zoom out"
            :disable="displayZoom <= 10"
            @click="setZoom(displayZoom - 10)"
          />
          <q-btn
            flat
            dense
            :label="`${Math.round(displayZoom)}%`"
            aria-label="Reset zoom to 100 percent"
            @click="setZoom(100)"
          />
          <q-btn
            flat
            round
            dense
            icon="add"
            aria-label="Zoom in"
            :disable="displayZoom >= 150"
            @click="setZoom(displayZoom + 10)"
          />
        </div>
      </q-card-section>
      <div
        v-if="generated && cols.length"
        ref="chartViewport"
        class="chart-tree-scroll"
        tabindex="0"
        role="region"
        aria-label="Organizational chart"
        @pointerdown="startPan"
        @pointermove="panChart"
        @pointerup="stopPan"
        @pointercancel="stopPan"
        @lostpointercapture="stopPan"
      >
        <div class="chart-scale" :style="{ zoom: displayZoom / 100 }">
          <ul ref="chartTree" class="chart-tree-roots">
            <ChartTreeNode
              v-for="node in tree.roots"
              :key="node.empid"
              :node="node"
              :disabled="busy || saved"
              @add="openAdd"
              @remove="removePerson"
            />
          </ul>
        </div>
      </div>
    </q-card>
    <q-dialog v-model="addDialog">
      <q-card style="width: 500px; max-width: 95vw">
        <q-card-section>
          <div class="text-h6">Add employee</div>
          <p>
            {{
              selectedParent
                ? `Reports to ${selectedParent.Name} in this chart`
                : "Uses the enrolled first approver for this employee"
            }}
          </p>
          <q-select
            v-model="selectedEmployee"
            outlined
            use-input
            label="Search employee"
            :options="availableEmployees"
            option-label="Name"
            :input-debounce="0"
            @filter="filterEmployees"
          >
            <template #no-option
              ><q-item
                ><q-item-section>No employees available</q-item-section></q-item
              ></template
            >
          </q-select>
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancel" v-close-popup />
          <q-btn
            color="primary"
            label="Add to chart"
            :disable="!selectedEmployee || busy || saved"
            @click="addEmployee"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </PageWrapper>
</template>

<style scoped>
.editor-heading {
  color: #1e3347;
}
.editor-card {
  border-color: #dfe5eb;
  border-radius: 10px;
  box-shadow: 0 2px 6px #24313c05;
}
.details-section {
  padding: 20px;
}
.section-title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.5;
  color: #24384b;
  overflow-wrap: anywhere;
}
.form-actions {
  padding: 12px 20px;
  gap: 8px;
  border-top: 1px solid #edf0f3;
  background: #f8fafc;
}
.form-actions :deep(.q-btn) {
  border-radius: 6px;
  min-height: 36px;
}
.preview-heading {
  padding: 16px 20px;
}
.preview-empty {
  padding: 40px 20px;
  background: #fafbfc;
  font-size: 13px;
}
@media (max-width: 599px) {
  .details-section,
  .preview-heading {
    padding: 16px;
  }
  .form-actions {
    padding: 12px;
  }
}
.chart-toolbar {
  padding: 12px 20px;
}
.zoom-controls {
  border: 1px solid #e0e7ed;
  border-radius: 8px;
  background: #fff;
  color: #486478;
}

.chart-tree-scroll {
  overflow-x: auto;
  scrollbar-width: none;
  cursor: grab;
  padding: 32px 24px 48px;
  min-height: 400px;
  background: #fff;
  border-top: 1px solid #e5ebf0;
}
.chart-tree-scroll::-webkit-scrollbar {
  display: none;
}
.chart-tree-scroll:active {
  cursor: grabbing;
}
.chart-scale {
  width: max-content;
  margin-inline: auto;
}
.chart-tree-roots {
  display: flex;
  width: max-content;
  justify-content: center;
  padding: 0;
  margin: 0;
}
.chart-tree-roots > :deep(.tree-node)::before,
.chart-tree-roots > :deep(.tree-node)::after {
  display: none;
}
</style>
