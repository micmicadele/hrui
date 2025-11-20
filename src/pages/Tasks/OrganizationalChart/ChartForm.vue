<script setup>
import { useQuasar } from "quasar";
import { rank } from "./constants/columns";
import JDPopup from "./components/JDPopup.vue";
import ImageView from "./components/ImageView.vue";
import { ref, toRefs, onMounted, reactive } from "vue";
import CardContainer from "src/components/CardContainer.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";
import DepartmentSelector from "src/components/Selectors/DepartmentSelector.vue";
import OrgChartSelectEmp from "src/components/CustomDialogs/OrgChartSelectEmp.vue";

const $q = useQuasar();
const employees = reactive({
  val: [],
  options: [],
});
const utilityStore = useUtilityStore();
const orgChartStore = useChartStore();
const loading = ref(false);
const curr_row = ref(null);

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  isSubmitting: Boolean,
});

const { data, action, dialog, isSubmitting } = toRefs(props);

const jd_dialog = reactive({
  show: false,
  EmpID: null,
  data: { name: "", position: "", levelid: "", job_classification: "", jd: [] },
});

const alter_ee_dialog = reactive({
  show: false,
  icon: "edit",
  title: "Employee Details",
  label: "Save",
  action: null,
  data: { selectedEmp: null },
});

const getDetails = async () => {
  loading.value = true;
  const response = await utilityStore.getActiveEmployees();
  employees.val = employees.options = response;
  loading.value = false;
  return;
};

const getJobDescription = async () => {
  loading.value = true;

  if (!curr_row.value) {
    $q.notify({
      type: "negative",
      message: `Something went wrong, please try again.`,
    });
    loading.value = false;
    return;
  }

  try {
    const response = await orgChartStore.getJobDescriptionOfEmployee(
      curr_row.value?.empid
    );
    console.log(response);
    if (response) {
      jd_dialog.data = response;
      jd_dialog.EmpID = curr_row.value?.empid;
      jd_dialog.show = true;
    }

    curr_row.value = null;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data?.message}`,
    });
  }
  loading.value = false;
  return;
};

//remove row from list
const removeRow = async () => {
  data.value.rows = await data.value.rows.filter((obj) => {
    return obj.row !== curr_row.value;
  });

  data.value.cols = await data.value.cols.filter((obj) => {
    return obj.row !== curr_row.value.row;
  });
};

const removeCol = async () => {
  data.value.cols = await data.value.cols.filter((obj) => {
    return obj.empid !== curr_row.value.empid;
  });

  return;
};

const changeColumn = () => {
  const col_position = data.value.cols.findIndex(
    (col) => col.empid === curr_row.value.empid
  );

  data.value.cols[col_position] = {
    ...data.value.cols[col_position],
    empid: alter_ee_dialog.data.selectedEmp.empid,
    img_src: alter_ee_dialog.data.selectedEmp.img_src,
    Name: alter_ee_dialog.data.selectedEmp.Name,
    Position: alter_ee_dialog.data.selectedEmp.Position,
  };

  alter_ee_dialog.action = null;
  alter_ee_dialog.data.selectedEmp = null;
  alter_ee_dialog.show = false;
  return;
};

const addEmployee = () => {
  const new_col = {
    row: curr_row.value.row,
    col: curr_row.value.col,
    empid: alter_ee_dialog.data.selectedEmp.empid,
    img_src: alter_ee_dialog.data.selectedEmp.img_src,
    Name: alter_ee_dialog.data.selectedEmp.Name,
    img_visor: curr_row.value.img_visor,
    Position: alter_ee_dialog.data.selectedEmp.Position,
  };

  data.value.cols.push(new_col);

  alter_ee_dialog.action = null;
  alter_ee_dialog.data.selectedEmp = null;
  alter_ee_dialog.show = false;
  return;
};

const showDialog = (row = null, type) => {
  dialog.value.show = true;
  curr_row.value = row;
  switch (type) {
    case "save":
      dialog.value.icon = "save";
      dialog.value.title = "Are you sure you want to save this data?";
      dialog.value.action = action;
      break;
    case "remove_row":
      dialog.value.icon = "delete";
      dialog.value.title = "Are you sure you want to remove this row?";
      dialog.value.action = removeRow;
      break;
    case "remove_col":
      dialog.value.icon = "delete";
      dialog.value.title = "Are you sure you want to remove this employee?";
      dialog.value.action = removeCol;
      break;
    case "job_description":
      dialog.value.icon = "visibility";
      dialog.value.title =
        "Are you sure you want to view his/her job description?";
      dialog.value.action = getJobDescription;
      break;
    case "change_col":
      dialog.value.show = false;
      alter_ee_dialog.show = true;
      alter_ee_dialog.icon = "edit";
      alter_ee_dialog.label = "Change";
      alter_ee_dialog.action = changeColumn;
      break;
    case "add_employee":
      dialog.value.show = false;
      alter_ee_dialog.icon = "add";
      alter_ee_dialog.show = true;
      alter_ee_dialog.label = "Add";
      alter_ee_dialog.action = addEmployee;
      break;
  }
};

//filter Columns
const filteredColumns = (row, col) => {
  const colData = data.value.cols.filter(
    (colItem) => colItem.row === row && colItem.col === col
  );

  // Group by job_classification
  const groupedByJobClass = colData.reduce((acc, emp) => {
    const jobClass = emp.job_classification || "Others";
    if (!acc[jobClass]) {
      acc[jobClass] = [];
    }
    acc[jobClass].push(emp);
    return acc;
  }, {});

  return groupedByJobClass;
};

const formatPosition = (position) => {
  if (!position) return "";
  const words = position.trim().split(" ");
  if (words.length <= 1) return position;

  // Insert manual line break (converted to actual newline)
  return words.slice(0, 1).join(" ") + "\n" + words.slice(1).join(" ");
};

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Set Organizational Chart</p>
      <div class="row">
        <q-input
          class="col-12 q-pa-md"
          outlined
          type="text"
          label="Organization Name"
          v-model="data.org_name"
        />
      </div>
      <div class="row">
        <BranchSelector
          :data="data"
          :isRange="false"
          :css="'col-xs-12 col-md-6'"
        />
        <DepartmentSelector
          :data="data"
          :css="'col-xs-12 col-md-6'"
          :disabled="data.Branches == '' ? true : false"
        />
      </div>

      <div align="right">
        <q-btn
          class="q-ma-md q-py-sm"
          icon="save"
          label="Save"
          color="primary"
          @click="showDialog(null, 'save')"
          :loading="isSubmitting"
        />
      </div>
    </CardContainer>
    <CardContainer>
      <p class="text-subtitle2">Organization Details</p>

      <div id="parent" class="q-px-md text-weight-bold text-h6" align="center">
        <template v-for="(row, rowIndex) in data.rows" :key="rowIndex">
          <div>
            <hr v-if="rowIndex > 0" />
            {{ rank[row.row] }}
            <div class="row justify-center">
              <template v-for="(col, index) in data.uniqueCols" :key="index">
                <table>
                  <tr>
                    <div
                      v-if="
                        Object.keys(filteredColumns(row.row, col.col)).length >
                        0
                      "
                      class="q-pa-md"
                      style="text-align: center"
                      :key="col.col"
                    >
                      <q-avatar
                        :size="
                          Object.keys(filteredColumns(row.row, col.col))
                            .length > 4
                            ? `50px`
                            : `84px`
                        "
                      >
                        <ImageView :imgSrc="''" />
                        <!-- TODO:  -->
                      </q-avatar>

                      <!-- Loop through job classifications -->
                      <template
                        v-for="(employees, jobClass) in filteredColumns(
                          row.row,
                          col.col
                        )"
                        :key="jobClass"
                      >
                        <td>
                          <div class="q-my-md" align="center">
                            <p class="text-weight-bold text-blue text-subtitle">
                              <q-chip
                                color="primary"
                                class="text-white"
                                square
                                icon="category"
                              >
                                {{ jobClass }}</q-chip
                              >
                            </p>

                            <!-- Loop through employees in each job classification -->
                            <template
                              v-for="(colItem, colIndex) in employees"
                              :key="colIndex"
                            >
                              <div class="col" align="center">
                                <q-item v-if="colItem.empid !== ''" v-ripple>
                                  <q-item-section side>
                                    <q-btn round readonly>
                                      <q-avatar
                                        :size="
                                          Object.keys(
                                            filteredColumns(row.row, col.col)
                                          ).length > 4
                                            ? '50px'
                                            : '84px'
                                        "
                                        clickable
                                        @click="
                                          showDialog(colItem, 'job_description')
                                        "
                                      >
                                        <ImageView :imgSrc="''" />
                                        <!-- TODO:  -->
                                      </q-avatar>
                                    </q-btn>
                                  </q-item-section>
                                  <q-item-section align="center">
                                    <q-item-label>
                                      <div class="q-gutter-md">
                                        <q-btn
                                          class="text-black"
                                          :size="
                                            Object.keys(
                                              filteredColumns(row.row, col.col)
                                            ).length > 4
                                              ? `xs`
                                              : `small`
                                          "
                                          icon="change_circle"
                                          color="amber"
                                          @click="
                                            showDialog(colItem, 'change_col')
                                          "
                                        >
                                          {{
                                            Object.keys(
                                              filteredColumns(row.row, col.col)
                                            ).length > 4
                                              ? ``
                                              : `Change`
                                          }}
                                        </q-btn>
                                        <q-btn
                                          class="text-black"
                                          :size="
                                            Object.keys(
                                              filteredColumns(row.row, col.col)
                                            ).length > 4
                                              ? `xs`
                                              : `small`
                                          "
                                          color="red"
                                          icon="delete"
                                          @click="
                                            showDialog(colItem, 'remove_col')
                                          "
                                        >
                                          {{
                                            Object.keys(
                                              filteredColumns(row.row, col.col)
                                            ).length > 4
                                              ? ``
                                              : `Remove`
                                          }}
                                        </q-btn>
                                      </div>
                                    </q-item-label>
                                  </q-item-section>
                                </q-item>
                                <q-item-label>
                                  <span
                                    :class="
                                      Object.keys(
                                        filteredColumns(row.row, col.col)
                                      ).length > 4
                                        ? `text-caption`
                                        : `text-subtitle`
                                    "
                                    class="text-green text-weight-bolder q-px-sm"
                                    >{{ colItem.Name }}</span
                                  >
                                </q-item-label>
                                <q-item-label>
                                  <q-chip
                                    class="text-weight-bolder q-px-sm wrap-chip full-height-chip"
                                    color="blue"
                                    text-color="white"
                                    :style="{
                                      fontSize:
                                        Object.keys(
                                          filteredColumns(row.row, col.col)
                                        ).length > 4
                                          ? 'xx-small'
                                          : 'small',
                                    }"
                                  >
                                    <!-- {{ colItem.Position }} -->
                                    <div class="chip-text">
                                      {{ formatPosition(colItem.Position) }}
                                    </div>
                                  </q-chip>
                                </q-item-label>
                              </div>
                            </template>
                          </div>
                        </td>
                      </template>

                      <!-- Add Employee -->
                      <div class="col flex flex-center">
                        <q-item v-ripple style="justify-content: center">
                          <q-item-section side>
                            <q-btn round readonly>
                              <q-avatar size="84px" clickable>
                                <ImageView :imgSrc="''" />
                              </q-avatar>
                            </q-btn>
                          </q-item-section>
                          <q-item-section align="left">
                            <q-item-label>
                              <div class="q-gutter-md">
                                <q-btn
                                  class="text-black"
                                  size="small"
                                  icon="add"
                                  color="green"
                                  @click="
                                    showDialog(
                                      { col: col.col, row: row.row },
                                      'add_employee'
                                    )
                                  "
                                >
                                  Add Employee
                                </q-btn>
                              </div>
                            </q-item-label>
                          </q-item-section>
                        </q-item>
                      </div>
                    </div>
                  </tr>
                </table>
              </template>
            </div>
          </div>
        </template>
      </div>
    </CardContainer>
  </q-form>
  <OrgChartSelectEmp :dialog="alter_ee_dialog" />
  <JDPopup :dialog="jd_dialog" />
  <FormDialog :dialog="dialog" />
  <LoadingComponent :isLoading="!loading" />
</template>

<style scoped>
.hint {
  margin-left: 24px;
  font-size: 12px;
  color: #666;
  margin-top: 0px;
}

.wrap-chip {
  white-space: normal !important;
  word-break: break-word;
  align-items: center;
  justify-content: center;
  height: auto !important;
  min-height: 36px;
  text-align: center;
  padding: 8px;
}

.chip-text {
  white-space: pre-line;
  text-align: center;
  line-height: 1.2;
}
</style>
