<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeWithSuspensions from "src/pages/Employee/SuspensionEntry/components/EmployeeWithSuspensions.vue";
import { useSuspensionEntryStore } from "src/stores/Employee/SuspensionEntry/suspension-store";
import { suspension_table_columns } from "./constants/columns";
import { onMounted, ref, toRefs, watch, reactive } from "vue";
import { getNumbersFromString, makeid } from "src/hooks/utilities";
import moment from "moment";
import { SessionStorage, useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const loading = ref(false);
const year = ref(new Date().getFullYear());
const minDate = moment(year.value + "/01/01").format("YYYY/MM/DD");
const empid = SessionStorage.getItem("auth-store");
const inputDate = ref("");
const $q = useQuasar();
const violations = ref([]);
const date_picker = ref([]);
const no_of_days_required = ref(0);
const fetching_violations = ref(true);
const row_id = ref("");

const suspensionEntryStore = useSuspensionEntryStore();

const { data, action, dialog, submitting } = toRefs(props);

const actionDialog = reactive({
  show: false,
  title: "Are you sure?",
  action: null,
  icon: "question_mark",
  label: "Confirm",
});

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const handleEmployeeChange = async (EmpID) => {
  loading.value = true;
  fetching_violations.value = true;
  violations.value = [];

  const response = await suspensionEntryStore.getViolationsWithSuspensions(
    EmpID
  );

  violations.value = response;

  fetching_violations.value = false;
  loading.value = false;
  return;
};

const handleViolationSelection = async (e) => {
  loading.value = true;
  data.value.SuspensionDates = [];
  date_picker.value = [];
  inputDate.value = "";
  no_of_days_required.value = getNumbersFromString(e.penalty);

  const sus_dates = await violations.value.filter((obj) => {
    return obj.violation_id == e.violation_id;
  });

  if (sus_dates.length > 0) {
    data.value.SuspensionDates = sus_dates[0]?.SuspensionDates;
  }

  loading.value = false;
  return;
};

watch(
  () => data.value.EmpID,
  async (newVal, oldVal) => {
    if (newVal != "") {
      violations.value = [];
      no_of_days_required.value = 0;
      data.value.SuspensionDates = [];
      data.value.ViolationID = "";
      handleEmployeeChange(newVal);
    }
  }
);

const addSuspensionDate = async () => {
  if (
    date_picker.value.length > 0 &&
    date_picker.value != null &&
    data.value.SuspensionDates.length < no_of_days_required.value
  ) {
    //check if existing
    date_picker.value.forEach((date) => {
      const dump_arr = data.value.SuspensionDates.filter((obj) => {
        return obj.date == date;
      });

      if (dump_arr.length == 0) {
        data.value.SuspensionDates.push({
          id: makeid(3),
          date: date,
          done: 0,
          is_new: true,
        });
      } else {
        $q.notify({
          type: "negative",
          message: `Suspension date is already selected`,
        });
      }
    });
  } else {
    $q.notify({
      type: "negative",
      message:
        data.value.SuspensionDates.length == no_of_days_required.value
          ? "You are only required to set " +
            no_of_days_required.value +
            " days."
          : "Invalid Suspension date",
    });
  }

  inputDate.value = "";
  date_picker.value = [];
};

const removeRow = async () => {
  loading.value = true;
  const susDates = await data.value.SuspensionDates.filter((obj) => {
    return obj.id !== row_id.value.id;
  });

  const formData = {
    susDates: susDates.map((date) => moment(date.date).format("YYYY-MM-DD")),
    empid: data.value.EmpID,
    UserID: empid,
    ...row_id.value,
  };

  try {
    const response = await suspensionEntryStore.deleteSuspension(formData);

    if (response) {
      data.value.SuspensionDates = await data.value.SuspensionDates.filter(
        (obj) => {
          return obj.id !== row_id.value.id;
        }
      );
    }

    $q.notify({
      type: "positive",
      message: `Suspension date was removed.`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response?.data.message}`,
    });
  }

  loading.value = false;
  return;
};

const tagRow = async () => {
  loading.value = true;
  try {
    const response = await suspensionEntryStore.tagSuspension(row_id.value?.id);

    $q.notify({
      type: "positive",
      message: `${response?.data.message}`,
    });

    const index = data.value.SuspensionDates.findIndex(
      (dt) => dt.id == row_id.value?.id
    );

    data.value.SuspensionDates[index]["done"] = 1;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response?.data.message}`,
    });
  }

  loading.value = false;
  return;
};

const confirmAction = async (row, action) => {
  row_id.value = row;
  actionDialog.show = true;
  console.log(row);
  switch (action) {
    case "remove":
      actionDialog.action = removeRow;
      break;
    case "add":
      actionDialog.action = addSuspensionDate;
      break;
    case "tag":
      actionDialog.action = tagRow;
      break;
  }
};

const updateInputValue = () => {
  inputDate.value = date_picker.value.join(", ");
};

onMounted(() => {
  if (data.value.is_hr == false) {
    handleEmployeeChange(data.value.EmpID);
  }
});
//HI AKO PO SI RMs
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Suspension Information</p>
      <div class="row">
        <EmployeeWithSuspensions v-if="data.is_hr == true" :data="data" />
        <q-select
          outlined
          v-bind:class="data.is_hr == true ? 'col-md-6' : 'col-md-12'"
          class="col-xs-12 q-py-md q-px-md"
          :options="violations"
          label="Violation"
          v-model="data.ViolationID"
          @update:model-value="(e) => handleViolationSelection(e)"
          option-label="penalty"
          option-value="UniqueId"
          map-options
          :readonly="fetching_violations"
        />
      </div>
    </CardContainer>
    <!--  -->
    <CardContainer v-if="no_of_days_required > 0">
      <p class="text-subtitle2">Suspension Dates</p>
      <div class="row q-mb-md">
        <q-input
          readonly
          class="col-xs-12 col-md-6 q-pa-md"
          outlined
          label="Desired Suspension Date"
          v-model="inputDate"
        >
          <template v-slot:prepend>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="date_picker"
                  multiple
                  mask="YYYY-MM-DD"
                  @update:model-value="updateInputValue"
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>

          <template v-slot:append>
            <q-btn
              icon="add"
              color="red-8"
              @click="confirmAction('', 'add')"
              :loading="submitting"
            />
          </template>
        </q-input>

        <q-table
          class="col-12 q-pa-md"
          flat
          title="Suspension Dates"
          dense
          :rows="data.SuspensionDates"
          :columns="suspension_table_columns"
          row-key="no"
          :rows-per-page-options="[0]"
          no-data-label="No data yet."
        >
          <template v-slot:body-cell-action="props">
            <q-td>
              <!-- v-if="data.is_hr == true || props.row.is_new == true"
                :disabled="props.row.done == 1 ? true : false"

                   props.row.done == 1
                      ? "Suspension is already tagged as done"
                      :
                      -->
              <q-btn
                dense
                round
                flat
                icon="remove"
                align="center"
                @click="confirmAction(props.row, 'remove')"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  {{ "Remove filed suspension" }}
                </q-tooltip>
              </q-btn>
              <q-btn
                v-if="
                  props.row.done == 0 &&
                  props.row.is_new == false &&
                  data.is_hr == true
                "
                dense
                round
                flat
                icon="check"
                color="green"
                align="center"
                @click="confirmAction(props.row, 'tag')"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  {{ "Tag as done" }}
                </q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </div>

      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :disable="data.SuspensionDates.length == 0"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
    <FormDialog :dialog="actionDialog" />
    <LoadingComponent :isSubmitting="loading" />
  </q-form>
</template>
