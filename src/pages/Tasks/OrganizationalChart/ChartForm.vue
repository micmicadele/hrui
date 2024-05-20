<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { ref, toRefs, onMounted, reactive } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { makeid } from "src/hooks/utilities";
import { useQuasar } from "quasar";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import DepartmentSelector from "src/components/Selectors/DepartmentSelector.vue";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";

const $q = useQuasar();
const rowName = ref("");
const loading = ref(false);

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  isSubmitting: Boolean,
});

const { data, action, dialog, isSubmitting } = toRefs(props);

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

const addCol = async (row) => {
  console.log(row);
  row.push({ Employee: "" });
};

const removeCol = async (ee_list, Employee) => {
  console.log(ee_list);

  ee_list = await ee_list.filter((obj) => {
    return obj.Employee !== Employee;
  });
};
const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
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
          class="col-xs-12 col-md-11 q-pa-md"
          outlined
          type="text"
          label="Row Title"
          v-model="rowName"
        />
        <q-btn
          flat
          class="col-xs-12 col-md-1"
          icon="add"
          color="primary"
          @click="addRow"
        />
      </div>
    </CardContainer>
    <CardContainer>
      <div v-for="row in data.rows" :key="row.id" class="row text-center">
        <span class="col-12 text-weight-bold q-pa-md text-h5">{{
          row.title
        }}</span>
        <div v-for="(employee, index) in row.employees" :key="index">
          <EmployeeSelector
            :data="employee"
            :css="'col-xs-12 col-md-11'"
            :customLabel="'Employee ' + (index + 1)"
          />
          <q-btn
            v-if="index + 1 < row.employees.length"
            flat
            class="col-xs-12 col-md-1 q-pa-md"
            icon="delete"
            color="primary"
            @click="removeCol(row.employees, employee.Employee)"
          />
        </div>
        <q-btn
          v-if="!row.employee"
          flat
          class="col-xs-12 col-md-1 q-pa-md"
          icon="add"
          color="primary"
          @click="addCol(row.employees)"
        />
      </div>

      <div align="right">
        <q-btn
          class="q-mx-md q-my-md q-py-sm"
          icon="save"
          label="Save"
          color="primary"
          @click="showDialog"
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
