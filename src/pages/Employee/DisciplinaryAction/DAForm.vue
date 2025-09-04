<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";
import { useDisciplinaryActionStore } from "src/stores/Employee/DisciplinaryAction/disciplinary-action-store";
import { employee_da_columns } from "./constants/columns";
import { onMounted, toRefs, watchEffect, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { truncateData } from "src/hooks/dataManipulation";
import ChipStatus from "./components/ChipStatus.vue";
import { watch } from "vue";
import { redirect } from "./constants/route-names";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  isSubmitting: Boolean,
});

const { data, action, dialog, isSubmitting } = toRefs(props);

const link = redirect();
const UserID = SessionStorage.getItem("hr_emp_id");
const $q = useQuasar();
const row_val = ref(null);
const selectedViolation = ref(null);

const options = reactive({
  violation: [],
  violationCopy: [],
  penalties: [],
  penaltiesCopy: [],
});

const utils = reactive({
  loading: false,
  rows: [],
});

const daStore = useDisciplinaryActionStore();

const fetchDADetails = async () => {
  try {
    const response = await daStore.fetchDAFromID(data.value.UniqueId);

    const { data: details } = response || {};

    for (const key in data.value) {
      if (
        (key == "vid" &&
          details[key] > 0 &&
          typeof details[key] === "number") ||
        Number.isInteger(details[key])
      ) {
        data.value[key] = +details[key];
        continue;
      }

      if (
        (typeof data.value.vid === "number" ||
          Number.isInteger(data.value.vid)) &&
        data.value.vid === 0
      ) {
        data.value.vid = data.value.violationtype;
      }

      data.value[key] = details[key] ?? "";
    }

    data.value.Employee = +details.empid;
  } catch (error) {
    data.value.UniqueId = null;

    for (const key in data.value) {
      if (key == "Employee" || key == "UserID" || key == "MemoFrom") {
        continue;
      }

      data.value[key] = "";
      $q.notify({
        type: "negative",
        message: `${error?.response?.data?.message || "No Data"}`,
      });
    }
  }

  return;
};

const printDA = async () => {
  utils.loading = true;
  try {
    const response = await daStore.printDA(row_val.value, UserID);

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        "disciplinary_action_report_id#_" + row_val.value,
        "status=1,toolbar=1,menubar=1"
      );
    }
    row_val.value = null;
    //
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${
        error?.response?.data?.message || "An Error Occurred, Failed to Print"
      }`,
    });
  }
  utils.loading = false;
  return;
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options[`${type}`] = options[`${type}Copy`].filter(
      (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const cancelDA = async () => {
  utils.loading = true;

  const formData = {
    cancel: 1,
    UserID: UserID,
  };

  try {
    const response = await daStore.cancelDA(formData, row_val.value);

    $q.notify({
      type: "positive",
      message: response.data.message,
    });

    await getEmployeeDA();
    row_val.value = null;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "An Error Occurred"}`,
    });
  }
  utils.loading = false;
  return;
};

const getDetails = async () => {
  const violations = await daStore.fetchViolationTypes();
  const penalties = await daStore.fetchPenalties();

  options.violationCopy = options.violation = violations;
  options.penaltiesCopy = options.penalties = penalties;
  return;
};

const getEmployeeDA = async () => {
  const response = await daStore.fetchAllDA(data?.value?.Employee);
  utils.rows = response;
  return;
};

const getPreviousViolation = async () => {
  if (
    data.value?.Employee === null ||
    data.value?.Employee === "" ||
    data.value?.vdate === null ||
    data.value?.vdate === ""
  ) {
    return;
  }

  isSubmitting.value = true;

  try {
    const response = await daStore.fetchPreviousViolations(
      data.value?.vid,
      data.value?.vdate,
      data.value.Employee
    );

    const { penalty_details, other_details } = response?.data || {};

    data.value.violationtype = penalty_details?.type?.vtype ?? "";
    data.value.PrevVio = penalty_details?.PrevVio?.UniqueId ?? 0;
    data.value.vid = +penalty_details?.type?.vid ?? null;
    data.value.penalty = other_details?.current_penalty ?? "";
    data.value.description = penalty_details?.sub_type?.svtype ?? "";
    data.value.ordinal = other_details?.current_ordinal ?? 0;
    data.value.remarks = other_details?.next_penalty ?? "";
  } catch (error) {
    data.value.penalty = "";
    data.value.description = "";
    data.value.ordinal = 0;
    data.value.remarks = "";
  }

  isSubmitting.value = false;
  return;
};

watchEffect(async () => {
  const { vid, vdate, Employee } = data.value ?? {};
  if (
    vid &&
    vdate &&
    Employee &&
    (typeof vid === "number" || Number.isInteger(vid)) &&
    vid > 0 &&
    !data.value?.UniqueId
  ) {
    await getPreviousViolation();
    return;
  }

  if (
    vid &&
    vdate &&
    Employee &&
    (typeof vid !== "number" || !Number.isInteger(vid)) &&
    data.value?.UniqueId
  ) {
    data.value.violationtype = vid;
    return;
  }

  if (Employee) {
    await getEmployeeDA();
    return;
  }
});

watch(
  () => data.value?.UniqueId,
  async (newVal) => {
    await fetchDADetails();
  }
);

onMounted(async () => {
  await getDetails();

  if (data.value?.UniqueId !== null) {
    await fetchDADetails();
  }
});

const confirmAction = (type, val) => {
  row_val.value = val;

  $q.dialog({
    dark: false,
    title: "Confirm",
    message: `Would you like to proceed on ${type} this violation?`,
    cancel: true,
    persistent: true,
  })
    .onOk(async () => {
      switch (type) {
        case "saving":
          await action.value();
          await getEmployeeDA();
          break;
        case "cancelling":
          await cancelDA();
          break;
        case "printing":
          await printDA();
          break;
        case "editing":
          data.value.UniqueId = row_val.value;
          link.edit_page(row_val.value);
          break;
      }
    })
    .onCancel(() => {
      row_val.value = null;
    })
    .onDismiss(() => {
      //no action
    });
};

const handleViolationChange = (val) => {
  if (!isNaN(val) && Number.isInteger(+val)) {
    data.value.vid = +val; // Ensure `vid` is stored as a number
    const matchedOption = options.violation.find((v) => v.value == +val);
    selectedViolation.value = matchedOption ? matchedOption.label.trim() : val;
    return;
  }

  // Preserve the entered value if it doesn’t match
  selectedViolation.value = val;
  data.value.violationtype = val; // Store the raw value
  data.value.vid = val;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Violation Information</p>
      <div class="row">
        <EmployeeSelectorAll
          :data="data"
          :css="'col-xs-12 col-md-4'"
          :customLabel="'Employee'"
        />

        <q-input
          readonly
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Memorandum From"
          v-model="data.MemoFrom"
        />
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-4 q-pa-md"
          label="Memo Served on"
          v-model="data.memoserved"
        />
        <q-input
          outlined
          readonly
          class="col-xs-12 col-md-4 q-pa-md"
          label="Date of Violation"
          v-model="data.vdate"
          mask="####-##-##"
          fill-mask
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.vdate" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon> </template
        ></q-input>

        <q-input
          list="violation"
          id="violation"
          name="violation"
          class="col-xs-12 col-md-4 q-pa-md q-pb-md"
          outlined
          label="Violation"
          v-model="selectedViolation"
          @update:model-value="handleViolationChange"
        />
        <datalist id="violation">
          <option
            v-bind:key="violation.value"
            v-for="violation in options.violation"
            :value="violation.value"
          >
            {{ violation.label }}
          </option>
        </datalist>

        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="options.penalties"
          label="Penalty"
          v-model="data.penalty"
          option-label="label"
          option-value="value"
          emit-value
          map-options
          use-input
          fill-input
          hide-selected
          clearable
          new-value-mode="add"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'penalties')
          "
        />
        <q-separator />
        <q-editor
          placeholder="Please enter description"
          class="col-12 q-pa-md"
          v-model="data.description"
          :toolbar="[
            [
              {
                label: $q.lang.editor.align,
                icon: $q.iconSet.editor.align,
                fixedLabel: true,
                list: 'only-icons',
                options: ['left', 'center', 'right', 'justify'],
              },
            ],
            [
              'bold',
              'italic',
              'strike',
              'underline',
              'subscript',
              'superscript',
            ],
            ['quote', 'unordered', 'ordered', 'indent', 'outdent'],
          ]"
        />

        <q-input
          outlined
          type="textarea"
          class="col-12 q-mt-sm"
          label="Particulars"
          v-model="data.detail"
        />

        <q-input
          outlined
          class="col-12 q-mt-sm"
          label="Remarks"
          v-model="data.remarks"
        />
      </div>

      <div align="right">
        <q-btn
          class="q-ma-md"
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="confirmAction('saving', null)"
          :loading="isSubmitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
  <q-table
    v-if="utils.rows.length > 0"
    :dense="$q.screen.lt.md"
    :rows="utils.rows"
    :columns="employee_da_columns"
    row-key="UniqueId"
    :loading="utils.loading"
    :rows-per-page-options="[5, 10, 15, 20]"
    no-data-label="No Records Available."
  >
    <template v-slot:body-cell-description="props">
      <q-td :props="props">
        {{
          props.row.description
            ? truncateData(props.row.description, 60)
            : "No Indicated Description"
        }}
        <q-tooltip
          v-if="props.row.description"
          content-class="bg-grey-9 text-white"
          :offset="[5, 5]"
        >
          {{ props.row.description }}
        </q-tooltip>
      </q-td>
    </template>

    <template v-slot:body-cell-suspensionDates="props">
      <q-td :props="props">
        {{
          props.row.suspensionDates
            ? truncateData(props.row.suspensionDates, 35)
            : "No Suspension Dates"
        }}
        <q-tooltip
          v-if="props.row.suspensionDates"
          content-class="bg-grey-9 text-white"
          :offset="[5, 5]"
        >
          {{ props.row.suspensionDates }}
        </q-tooltip>
      </q-td>
    </template>

    <template v-slot:body-cell-cancel="props">
      <q-td :props="props">
        <ChipStatus :status="props.row.cancel" />
      </q-td>
    </template>

    <template v-slot:body-cell-action="props">
      <q-td>
        <q-btn
          dense
          round
          flat
          icon="edit"
          align="center"
          @click="confirmAction('editing', props.row.UniqueId)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Edit
          </q-tooltip>
        </q-btn>
        <q-btn
          dense
          round
          flat
          icon="cancel"
          align="center"
          @click="confirmAction('cancelling', props.row.UniqueId)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Cancel
          </q-tooltip>
        </q-btn>
        <q-btn
          dense
          round
          flat
          icon="print"
          align="center"
          @click="confirmAction('printing', props.row.UniqueId)"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Print
          </q-tooltip>
        </q-btn>
      </q-td>
    </template>
  </q-table>
</template>
