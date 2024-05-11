<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeWithSuspensions from "src/pages/Employee/SuspensionEntry/components/EmployeeWithSuspensions.vue";
import { useSuspensionEntryStore } from "src/stores/Employee/SuspensionEntry/suspension-store";
import { suspension_table_columns } from "./constants/columns";
import { onMounted, ref, toRefs, watch } from "vue";
import { getNumbersFromString, makeid } from "src/hooks/utilities";
import moment from "moment";
import { useQuasar } from "quasar";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});
const year = ref(new Date().getFullYear());
const minDate = moment(year.value + "/01/01").format("YYYY/MM/DD");
const $q = useQuasar();

const violations = ref([]);
const date_picker = ref();
const no_of_days_required = ref(0);
const fetching_violations = ref(true);

const suspensionEntryStore = useSuspensionEntryStore();

const { data, action, dialog, submitting } = toRefs(props);

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const handleEmployeeChange = async (EmpID) => {
  fetching_violations.value = true;

  const response = await suspensionEntryStore.getViolationsWithSuspensions(
    EmpID
  );

  violations.value = response;

  fetching_violations.value = false;

  return;
};

const handleViolationSelection = async (e) => {
  data.value.SuspensionDates = [];
  date_picker.value = "";
  no_of_days_required.value = getNumbersFromString(e.penalty);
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
  console.log(date_picker.value);
  if (
    date_picker.value != "" &&
    date_picker.value != null &&
    data.value.SuspensionDates.length < no_of_days_required.value
  ) {
    //check if existing
    const dump_arr = await data.value.SuspensionDates.filter((obj) => {
      return obj.date == date_picker.value;
    });

    if (dump_arr.length == 0) {
      data.value.SuspensionDates.push({
        id: makeid(3),
        date: date_picker.value,
      });
    } else {
      $q.notify({
        type: "negative",
        message: `Suspension date is already selected`,
      });
    }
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
  date_picker.value = "";
};

const removeRow = async (id) => {
  data.value.SuspensionDates = await data.value.SuspensionDates.filter(
    (obj) => {
      return obj.id !== id;
    }
  );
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
          class="col-6 q-mb-md"
          outlined
          label="Desired Suspension Date"
          v-model="date_picker"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="date_picker"
                  :options="(date) => date >= minDate"
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-btn
          class="q-ml-md q-mb-md"
          icon="add"
          rounded
          color="primary"
          @click="addSuspensionDate()"
          :loading="submitting"
        />

        <q-table
          class="col-12"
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
              <q-btn
                dense
                round
                flat
                icon="remove"
                align="center"
                @click="removeRow(props.row.id)"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  Remove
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
          :disable="
            data.SuspensionDates.length == 0 ||
            no_of_days_required != data.SuspensionDates.length
          "
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
