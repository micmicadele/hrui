<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { ref, toRefs, onMounted, reactive } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { makeid } from "src/hooks/utilities";
import { useQuasar } from "quasar";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import DepartmentSelector from "src/components/Selectors/DepartmentSelector.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const $q = useQuasar();
const rowName = ref("");
const options = ref([]);
const employees = ref([]);
const utilityStore = useUtilityStore();
const loading = ref(false);
const curr_row = ref(null);

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  isSubmitting: Boolean,
});

const { data, action, dialog, isSubmitting } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};

const addRow = async () => {
  if (rowName.value == "") {
    $q.notify({
      type: "negative",
      message: `Please indicate row title.`,
    });
    return;
  }

  //create row data
  const row_data = {
    row: makeid(3),
    title: rowName.value,
    employees: [{ Employee: "" }],
  };

  data.value.rows.push(row_data);

  rowName.value = "";
};

//remove row from list
const removeRow = async () => {
  data.value.rows = await data.value.rows.filter((obj) => {
    return obj.row !== curr_row.value;
  });
};

const addCol = async (row) => {
  row.push({ Employee: "" });
};

const removeCol = async (row_id, Employee) => {
  console.log(row_id);
  data.value.rows = await data.value.rows.filter((obj) => {
    if (obj.row == row_id) {
      obj.row.employees.filter((col) => {
        console.log(col.Employee);
        return col.Employee !== Employee;
      });
    }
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
  }
};

const returnRowIcon = (row) => {
  switch (row) {
    case 1:
      return "person";

    case 2:
      return "supervisor_account";

    default:
      return "groups";
  }
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = employees.value.filter(
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  employees.value = await getDetails();
  options.value = await employees.value;
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Set Organizational Chart</p>
      <div class="row">
        <BranchSelector
          :data="data"
          :isRange="false"
          :css="'col-xs-12 col-md-6'"
        />
        <DepartmentSelector :data="data" :css="'col-xs-12 col-md-6'" />
      </div>
      <div class="row">
        <q-input
          class="col-12 q-pa-md"
          outlined
          type="text"
          label="Row Title"
          v-model="rowName"
        >
          <template v-slot:append>
            <q-btn flat icon="add" color="primary" @click="addRow" />
          </template>
        </q-input>
      </div>
    </CardContainer>
    <CardContainer v-if="data.rows.length > 0">
      <div
        v-for="(row, rowIndex) in data.rows"
        :key="row.row"
        class="row text-center"
      >
        <span class="col-12 text-weight-bold q-pa-md q-gutter-md text-h5">
          <q-chip
            class="q-pa-lg"
            removable
            dense
            size="xl"
            @remove="showDialog(row.row, 'remove_row')"
            color="primary"
            text-color="white"
            :icon="returnRowIcon(rowIndex + 1)"
          >
            {{ row.title }}
          </q-chip>
        </span>
        <div v-for="(employee, index) in row.employees" :key="index">
          <q-select
            use-input
            outlined
            class="q-pa-md col-xs-12 col-md-11"
            :options="options"
            hide-selected
            fill-input
            :label="'Employee ' + (index + 1)"
            v-model="employee.Employee"
            @filter="filterFn"
            option-label="wname"
            option-value="EmpID"
            emit-value
            map-options
          >
            <!-- remove column -->
            <template v-slot:prepend v-if="index + 1 < row.employees.length">
              <q-btn
                dense
                flat
                round
                color="red"
                icon="delete"
                @mousedown.stop="removeCol(row.row, employee.Employee)"
              />
            </template>

            <!-- add column -->
            <template v-slot:append v-if="index + 1 == row.employees.length">
              <q-btn
                dense
                flat
                round
                color="primary"
                icon="add"
                @mousedown.stop="addCol(row.employees)"
              />
            </template>

            <template v-slot:no-option>
              <q-item>
                <q-item-section class="text-black"> No results </q-item-section>
              </q-item>
            </template>
          </q-select>
        </div>
      </div>

      <div align="right">
        <q-btn
          class="q-mx-md q-my-md q-py-sm"
          icon="save"
          label="Save"
          color="primary"
          @click="showDialog(null, 'save')"
          :loading="isSubmitting"
        />
      </div>
    </CardContainer>

    <FormDialog :dialog="dialog" />
  </q-form>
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
