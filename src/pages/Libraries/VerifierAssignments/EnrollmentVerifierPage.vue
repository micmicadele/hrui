<script setup>
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { SessionStorage } from "quasar";
import { computed, onMounted, reactive, ref } from "vue";
import "./EnrollmentVerifierPage.css";

const cfdStore = useCFDStore();
const utilityStore = useUtilityStore();
const { notifyError, notifySuccess } = useAsyncAction();
const currentUser = SessionStorage.getItem("auth-store");

const loading = ref(false);
const saving = ref(false);
const filter = ref("");
const rows = ref([]);
const employees = ref([]);
const employeeOptions = ref([]);
const selectedVerifier = ref(null);
const pendingStatus = ref(null);
const verifierDepartment = "HRMD";

const columns = [
  {
    name: "name",
    label: "Verifier",
    align: "left",
    field: (row) => getEmployeeLabel(row.employee),
    sortable: true,
  },
  {
    name: "position",
    label: "Position",
    align: "left",
    field: (row) => row.employee?.position ?? "",
    sortable: true,
  },
  {
    name: "department",
    label: "Department",
    align: "left",
    field: (row) => row.employee?.department ?? "",
    sortable: true,
  },
  {
    name: "active",
    label: "Status",
    align: "center",
    field: "active",
    sortable: true,
  },
  {
    name: "action",
    label: "Action",
    align: "center",
  },
];

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save enrollment verifier?",
  label: "Save",
});

const activeVerifier = computed(() =>
  rows.value.find((assignment) => assignment.active)
);

const activeVerifierName = computed(() =>
  activeVerifier.value ? getEmployeeLabel(activeVerifier.value.employee) : ""
);

const getEmployeeLabel = (employee) =>
  employee?.wname ?? employee?.name ?? employee?.Wname ?? "";

const getEmployeePosition = (employee) =>
  employee?.position ?? employee?.Positn ?? "";

const filterEmployees = (val, update) => {
  update(() => {
    const needle = String(val ?? "").toLowerCase();
    employeeOptions.value = employees.value.filter((employee) =>
      getEmployeeLabel(employee).toLowerCase().includes(needle)
    );
  });
};

const loadDetails = async () => {
  loading.value = true;

  try {
    const [assignmentResponse, employeeResponse] = await Promise.all([
      cfdStore.getEnrollmentVerifierAssignments(),
      utilityStore.getActiveEmployeesByDepartment(verifierDepartment),
    ]);

    rows.value = assignmentResponse;
    employees.value = employeeResponse;
    employeeOptions.value = employeeResponse;
    selectedVerifier.value = activeVerifier.value?.empid ?? null;
  } catch (error) {
    notifyError(error, "Unable to load enrollment verifier assignments.");
  } finally {
    loading.value = false;
  }
};

const saveVerifier = async () => {
  if (!selectedVerifier.value) {
    notifyError(null, "Please select an enrollment verifier.");
    return;
  }

  saving.value = true;

  try {
    const response = await cfdStore.updateEnrollmentVerifier({
      empid: selectedVerifier.value,
      UserID: currentUser,
    });

    notifySuccess(response.data.message);
    await loadDetails();
  } catch (error) {
    notifyError(error, "Unable to update enrollment verifier.");
  } finally {
    saving.value = false;
  }
};

const updateStatus = async () => {
  if (!pendingStatus.value) return;

  loading.value = true;

  try {
    const response = await cfdStore.updateEnrollmentVerifierAssignmentStatus(
      pendingStatus.value.id,
      {
        active: pendingStatus.value.active,
        UserID: currentUser,
      }
    );

    notifySuccess(response.data.message);
    await loadDetails();
  } catch (error) {
    notifyError(error, "Unable to update verifier status.");
  } finally {
    pendingStatus.value = null;
    loading.value = false;
  }
};

const confirmSave = () => {
  dialog.action = saveVerifier;
  dialog.icon = "save";
  dialog.title = "Save enrollment verifier?";
  dialog.label = "Save";
  dialog.show = true;
};

const confirmStatus = (row, active) => {
  pendingStatus.value = {
    id: row.id,
    active,
  };

  dialog.action = updateStatus;
  dialog.icon = active ? "check_circle" : "block";
  dialog.title = active
    ? "Set this verifier as active?"
    : "Set this verifier as inactive?";
  dialog.label = "Confirm";
  dialog.show = true;
};

onMounted(loadDetails);
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <q-table
      flat
      bordered
      class="verifier-table"
      :rows="rows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No verifier assignments available."
    >
      <template v-slot:top>
        <div class="verifier-toolbar full-width">
          <div class="verifier-picker">
            <q-select
              outlined
              dense
              use-input
              hide-selected
              fill-input
              :options="employeeOptions"
              label="Enrollment Verifier"
              v-model="selectedVerifier"
              :option-label="getEmployeeLabel"
              option-value="EmpID"
              emit-value
              map-options
              @filter="filterEmployees"
            >
              <template v-slot:prepend>
                <q-icon name="person_search" />
              </template>

              <template v-slot:option="scope">
                <q-item v-bind="scope.itemProps">
                  <q-item-section avatar>
                    <q-avatar color="primary" text-color="white" size="32px">
                      {{ getEmployeeLabel(scope.opt).charAt(0) }}
                    </q-avatar>
                  </q-item-section>

                  <q-item-section>
                    <q-item-label>
                      {{ getEmployeeLabel(scope.opt) }}
                    </q-item-label>
                    <q-item-label caption>
                      {{ getEmployeePosition(scope.opt) || verifierDepartment }}
                    </q-item-label>
                  </q-item-section>
                </q-item>
              </template>

              <template v-slot:no-option>
                <q-item>
                  <q-item-section class="text-grey-7">
                    No results
                  </q-item-section>
                </q-item>
              </template>
            </q-select>

            <q-btn
              unelevated
              color="primary"
              icon="save"
              label="Save"
              class="verifier-save-button"
              :loading="saving"
              :disable="!selectedVerifier"
              @click="confirmSave"
            />
          </div>

          <div class="verifier-tools">
            <q-chip
              v-if="activeVerifier"
              outline
              color="positive"
              text-color="positive"
              icon="verified_user"
              class="verifier-active-chip"
            >
              {{ activeVerifierName }}
            </q-chip>

            <q-input
              outlined
              dense
              debounce="300"
              v-model="filter"
              placeholder="Search"
              class="verifier-search"
            >
              <template v-slot:prepend>
                <q-icon name="search" />
              </template>

              <template v-slot:append v-if="filter">
                <q-icon
                  name="close"
                  class="cursor-pointer"
                  @click="filter = ''"
                />
              </template>
            </q-input>
          </div>
        </div>
      </template>

      <template v-slot:body-cell-active="props">
        <q-td align="center">
          <q-badge
            rounded
            :outline="!props.row.active"
            :color="props.row.active ? 'positive' : 'grey-7'"
            class="verifier-status-badge"
          >
            {{ props.row.active ? "Active" : "Inactive" }}
          </q-badge>
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td align="center">
          <q-btn
            v-if="!props.row.active"
            dense
            round
            unelevated
            color="positive"
            icon="check_circle"
            @click="confirmStatus(props.row, true)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Set Active
            </q-tooltip>
          </q-btn>

          <q-btn
            v-else
            dense
            round
            outline
            color="negative"
            icon="block"
            @click="confirmStatus(props.row, false)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Set Inactive
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <FormDialog :dialog="dialog" />
    <LoadingComponent :isSubmitting="loading" />
  </PageWrapper>
</template>
