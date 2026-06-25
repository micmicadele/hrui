<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, toRefs, watch } from "vue";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const employees = ref([]);
const options = ref([]);
const cfdStore = useCFDStore();
const $q = useQuasar();
const sessionEmpId = SessionStorage.getItem("auth-store");
const isHrAccess = Number(data.value.is_hr) === 1;

const toUpperValue = (value) => String(value ?? "").toUpperCase();

const buildEmployeeName = (employee) => {
  const lastName = employee?.Lname ?? employee?.lname ?? "";
  const firstName = employee?.Fname ?? employee?.fname ?? "";
  const middleName = employee?.Mname ?? employee?.mname ?? "";

  return `${lastName}${lastName ? ", " : ""}${firstName}${
    middleName ? ` ${middleName}` : ""
  }`;
};

const getEmployeeName = (employee) =>
  toUpperValue(
    employee?.Name ??
      employee?.name ??
      employee?.employeeName ??
      employee?.EmployeeName ??
      employee?.wname ??
      employee?.Wname ??
      buildEmployeeName(employee)
  );

const getEmployeeId = (employee) =>
  employee?.EmpID ?? employee?.empid ?? employee?.EmpId ?? employee?.empId;

const getEmployeePosition = (employee) =>
  toUpperValue(employee?.Position ?? employee?.position ?? employee?.positn);

const getEmployeeBranch = (employee) =>
  toUpperValue(employee?.Branch ?? employee?.branch ?? employee?.division);

const getEmployeeDepartment = (employee) =>
  toUpperValue(employee?.Department ?? employee?.department);

const cleanAddress = (address) =>
  String(address ?? "")
    .replace(/\s+/g, " ")
    .trim();

const getPresentAddress = (employee) =>
  toUpperValue(
    cleanAddress(
      employee?.["Present Address"] ??
        employee?.presentAddress ??
        employee?.present_address
    )
  );

const getProvincialAddress = (employee) =>
  toUpperValue(
    cleanAddress(
      employee?.["Provincial Address"] ??
        employee?.provincialAddress ??
        employee?.provincial_address
    )
  );

const getEmployeeOptionLabel = (employee) => getEmployeeName(employee);
const getEmployeeOptionValue = (employee) => getEmployeeId(employee);
const getEmployeeDisplayValue = () => {
  if (data.value.employeeName) {
    return data.value.employeeName;
  }

  const employee = options.value.find(
    (item) => getEmployeeId(item) == data.value.empId
  );

  return getEmployeeName(employee);
};

const getMissingPhotoFields = () =>
  [
    {
      value: data.value.presentAddressPhoto,
      label: "Present Address Photo",
    },
    {
      value: data.value.provincialAddressPhoto,
      label: "Provincial Address Photo",
    },
  ]
    .filter((field) => !field.value)
    .map((field) => field.label);

const showDialog = () => {
  const missingPhotoFields = getMissingPhotoFields();

  if (missingPhotoFields.length > 0) {
    $q.notify({
      type: "negative",
      message: `${missingPhotoFields.join(" and ")} ${
        missingPhotoFields.length === 1 ? "is" : "are"
      } required.`,
    });
    return;
  }

  dialog.value.show = true;
  dialog.value.action = action;
};

const setEmployeeInfo = (employee) => {
  const details = Array.isArray(employee) ? employee[0] : employee;

  data.value.employeeName = getEmployeeName(details);
  data.value.position = getEmployeePosition(details);
  data.value.branch = getEmployeeBranch(details);
  data.value.department = getEmployeeDepartment(details);
  data.value.presentAddress = getPresentAddress(details);
  data.value.provincialAddress = getProvincialAddress(details);
};

const getEmployees = async () => {
  return await cfdStore.getEnrollmentEmployees();
};

const getEmployee = async (empid) => {
  if (!empid) return;

  const employee = await cfdStore.getEnrollmentEmployee(empid);
  setEmployeeInfo(employee);

  return Array.isArray(employee) ? employee[0] : employee;
};

const filterFn = (val, update) => {
  update(() => {
    if (!isHrAccess) {
      options.value = employees.value;
      return;
    }

    const needle = val.toLocaleLowerCase();

    options.value = employees.value.filter(
      (employee) =>
        getEmployeeName(employee).toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

watch(
  () => data.value.empId,
  (empid) => {
    if (!isHrAccess) {
      return;
    }

    const employee = employees.value.find(
      (item) => getEmployeeId(item) == empid
    );

    if (employee) {
      setEmployeeInfo(employee);
      return;
    }

    getEmployee(empid);
  }
);

onMounted(async () => {
  if (!isHrAccess) {
    data.value.empId = Number(sessionEmpId || data.value.empId || 0);
    const employee = await getEmployee(data.value.empId);

    employees.value = employee ? [employee] : [];
    options.value = employees.value;
    return;
  }

  employees.value = await getEmployees();
  options.value = employees.value;
  await getEmployee(data.value.empId);
});
</script>

<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Employee Information</p>
      <div class="row">
        <q-select
          v-if="isHrAccess"
          :readonly="!isHrAccess"
          :use-input="isHrAccess"
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="options"
          hide-selected
          fill-input
          label="Employee Full Name"
          v-model="data.empId"
          :display-value="getEmployeeDisplayValue()"
          @filter="filterFn"
          :option-label="getEmployeeOptionLabel"
          :option-value="getEmployeeOptionValue"
          emit-value
          map-options
          lazy-rules
          :rules="[(val) => !!val || 'Employee is Required']"
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>

        <q-input
          v-else
          outlined
          readonly
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Employee Name"
          v-model="data.employeeName"
          lazy-rules
          :rules="[(val) => !!val || 'Employee is Required']"
        />

        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Position"
          v-model="data.position"
        />

        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Branch"
          v-model="data.branch"
        />

        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Department"
          v-model="data.department"
        />
      </div>

      <p class="text-subtitle2 q-mt-lg">Address Information</p>
      <div class="row">
        <q-input
          outlined
          type="textarea"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Present Address"
          v-model="data.presentAddress"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Present Address is Required',
          ]"
        />

        <q-input
          outlined
          type="textarea"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Provincial Address"
          v-model="data.provincialAddress"
          lazy-rules
          :rules="[
            (val) =>
              (val && val.length > 0) || 'Provincial Address is Required',
          ]"
        />
      </div>

      <p class="text-subtitle2 q-mt-lg">Address Photos</p>
      <div class="row">
        <q-file
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Present Address Photo"
          v-model="data.presentAddressPhoto"
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          lazy-rules
          :rules="[(val) => !!val || 'Present Address Photo is Required']"
        >
          <template v-slot:prepend>
            <q-icon name="image" />
          </template>
        </q-file>

        <q-file
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Provincial Address Photo"
          v-model="data.provincialAddressPhoto"
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          lazy-rules
          :rules="[(val) => !!val || 'Provincial Address Photo is Required']"
        >
          <template v-slot:prepend>
            <q-icon name="image" />
          </template>
        </q-file>
      </div>

      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
