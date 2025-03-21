<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { ref, toRefs, onMounted, reactive } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useQuasar } from "quasar";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import DepartmentSelector from "src/components/Selectors/DepartmentSelector.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import ImageView from "./components/ImageView.vue";
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";
import JDPopup from "./components/JDPopup.vue";
import { rank } from "./constants/columns";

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
  data: { name: "", position: "", levelid: "", jd: [] },
});

const getDetails = async () => {
  loading.value;
  const response = await utilityStore.getActiveEmployees();
  employees.val = employees.options = response;
  loading.value;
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
      dialog.value.title = "Are you sure you want to remove this row?";
      dialog.value.action = () => {
        console.log(row);
      };
      break;
    case "job_description":
      dialog.value.icon = "visibility";
      dialog.value.title =
        "Are you sure you want to view his/her job description?";
      dialog.value.action = getJobDescription;
      break;
    case "add_employee":
      dialog.value.icon = "add";
      dialog.value.title = "";
      dialog.value.action = () => console.log("t");
  }
};

//filter Columns
const filteredColumns = (row, col) => {
  const result = data.value.cols.filter(
    (colItem) => colItem.row === row && colItem.col === col
  );

  return result;
};

onMounted(async () => {
  await getDetails();
  loading.value = isSubmitting.value;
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
        <!-- Loop through each row -->
        <template v-for="(row, rowIndex) in data.rows" :key="rowIndex">
          <div>
            <hr v-if="rowIndex > 0" />
            {{ rank[row.row] }}
            <div class="row justify-center">
              <!-- Loop through each unique col value -->
              <template v-for="col in data.uniqueCols">
                <!-- Filter data.cols for columns with the current col value and row -->
                <div
                  v-if="filteredColumns(row.row, col.col).length > 0"
                  class="q-pa-md"
                  :key="col.col"
                >
                  <q-avatar size="32px">
                    <ImageView :imgSrc="col.img_visor" />
                  </q-avatar>
                  <!-- Loop through filtered columns and display them horizontally -->
                  <template
                    v-for="(colItem, colIndex) in filteredColumns(
                      row.row,
                      col.col
                    )"
                    :key="colIndex"
                  >
                    <div class="col" align="center">
                      <q-item v-if="colItem.empid !== ''" v-ripple>
                        <q-item-section side>
                          <q-btn round readonly>
                            <q-avatar
                              size="84px"
                              clickable
                              @click="showDialog(colItem, 'job_description')"
                            >
                              <ImageView :imgSrc="colItem.img_src" />
                            </q-avatar>
                          </q-btn>
                        </q-item-section>
                        <q-item-section align="left">
                          <q-item-label>
                            <span
                              class="text-subtitle text-green text-weight-bolder q-px-sm"
                              >{{ colItem.Name }}</span
                            >
                          </q-item-label>
                          <q-item-label>
                            <q-chip
                              class="text-weight-bolder q-px-sm"
                              color="blue"
                              text-color="white"
                              style="font-size: small"
                            >
                              {{ colItem.Position }}
                            </q-chip>
                          </q-item-label>
                          <q-item-label
                            ><div class="q-gutter-md">
                              <q-btn
                                class="text-black"
                                size="small"
                                icon="change_circle"
                                color="amber"
                                @click="showDialog(colItem, 'change_col')"
                              >
                                Change
                              </q-btn>
                              <q-btn
                                class="text-black"
                                size="small"
                                color="red"
                                icon="delete"
                                @click="showDialog(colItem, 'remove_col')"
                              >
                                Remove
                              </q-btn>
                            </div>
                          </q-item-label>
                        </q-item-section></q-item
                      >
                    </div>
                  </template>

                  <!-- ADD NEW EMPLOYEE -->
                  <div class="col" align="center">
                    <q-item v-ripple>
                      <q-item-section side>
                        <q-btn round readonly>
                          <q-avatar size="84px" clickable>
                            <ImageView :imgSrc="''" />
                          </q-avatar>
                        </q-btn>
                      </q-item-section>
                      <q-item-section align="left">
                        <q-item-label
                          ><div class="q-gutter-md">
                            <q-btn
                              class="text-black"
                              size="small"
                              icon="add"
                              color="green"
                              @click="showDialog(null, 'add_employee')"
                              >Add Employee
                            </q-btn>
                          </div>
                        </q-item-label>
                      </q-item-section></q-item
                    >
                  </div>
                </div>
              </template>
            </div>
          </div>
        </template>
      </div>
    </CardContainer>
  </q-form>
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
</style>
