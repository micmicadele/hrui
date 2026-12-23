<script setup>
import CardContainer from "src/components/CardContainer.vue";
import DAHistoryTable from "./components/DAHistoryTable.vue";
import DAViolationFormSection from "./components/DAViolationFormSection.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useDisciplinaryActionStore } from "src/stores/Employee/DisciplinaryAction/disciplinary-action-store";
import { employee_da_columns } from "./constants/columns";
import { onMounted, toRefs, watchEffect, reactive, ref } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { watch } from "vue";
import { redirect } from "./constants/route-names";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";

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
const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

const fetchDADetails = async () => {
  if (!data.value?.UniqueId) return;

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
    openBlobUrl(response, "disciplinary_action_report_id#_" + row_val.value);
    row_val.value = null;
    //
  } catch (error) {
    notifyError(error, "An Error Occurred, Failed to Print");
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
    notifySuccess(response.data.message);

    await getEmployeeDA();
    row_val.value = null;
  } catch (error) {
    notifyError(error, "An Error Occurred");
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
    <DAViolationFormSection
      :form-data="data"
      :description="data.description"
      :detail="data.detail"
      :memo-from="data.MemoFrom"
      :memo-served="data.memoserved"
      :penalty-options="options.penalties"
      :penalty-value="data.penalty"
      :remarks="data.remarks"
      :selected-violation="selectedViolation"
      :violation-date="data.vdate"
      :violation-options="options.violation"
      @update:description="data.description = $event"
      @update:detail="data.detail = $event"
      @update:penalty-value="data.penalty = $event"
      @update:remarks="data.remarks = $event"
      @update:selected-violation="handleViolationChange($event)"
      @update:violation-date="data.vdate = $event"
      @filter-penalties="
        ({ val, update, abort }) => filterFn(val, update, abort, 'penalties')
      "
    />

    <CardContainer>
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
  <DAHistoryTable
    v-if="utils.rows.length > 0"
    :columns="employee_da_columns"
    :dense="$q.screen.lt.md"
    :loading="utils.loading"
    :rows="utils.rows"
    @cancel="confirmAction('cancelling', $event)"
    @edit="confirmAction('editing', $event)"
    @print="confirmAction('printing', $event)"
  />
</template>
