<script setup>
import { computed } from "vue";
import { useQuasar } from "quasar";
import ButtonSelection from "src/components/AttendanceEvaluator/ButtonSelection.vue";
import { shortenDate } from "src/hooks/dateTimeFormatter";

const props = defineProps({
  hide: Boolean,
  empImg: String,
  employeeInfo: Object,
  pendingFilings: Object,
  info: Object,
  employeePayFreq: String,
  employeeStatus: String,
  selectedMonth: Object,
  selectedYear: Number,
  selectedBranch: [String, Number],
  selectedEmployee: [String, Number],
  disbExtract: Boolean,
  isFinalized: Number,
  months: Array,
});

const emit = defineEmits([
  "toggle-hide",
  "update:employeePayFreq",
  "update:employeeStatus",
  "update:selectedMonth",
  "update:selectedYear",
  "update:selectedBranch",
  "update:selectedEmployee",
  "reset-params",
  "change-branch",
  "change-employee",
  "filter-options",
  "main-click",
  "sub-click",
]);

const $q = useQuasar();

const payFreqModel = computed({
  get: () => props.employeePayFreq,
  set: (value) => emit("update:employeePayFreq", value),
});

const employeeStatusModel = computed({
  get: () => props.employeeStatus,
  set: (value) => emit("update:employeeStatus", value),
});

const selectedMonthModel = computed({
  get: () => props.selectedMonth,
  set: (value) => emit("update:selectedMonth", value),
});

const selectedYearModel = computed({
  get: () => props.selectedYear,
  set: (value) => emit("update:selectedYear", value),
});

const selectedBranchModel = computed({
  get: () => props.selectedBranch,
  set: (value) => emit("update:selectedBranch", value),
});

const selectedEmployeeModel = computed({
  get: () => props.selectedEmployee,
  set: (value) => emit("update:selectedEmployee", value),
});

const handleFilter = (val, update, abort, type) => {
  emit("filter-options", { val, update, abort, type });
};
</script>

<template>
  <div class="q-py-xs" style="max-width: 100%">
    <q-expansion-item
      dense
      class="shadow-1 overflow-hidden"
      style="border-radius: 4px"
      icon="person"
      label="Profile"
      header-class="bg-blue-7 text-white"
      expand-icon-class="text-white"
      hide-expand-icon
      @update:model-value="emit('toggle-hide')"
    >
      <template v-if="hide" #header>
        <table align="left"><tbody>
          <tr>
            <td>
              <q-img
                class="q-ma-sm"
                :src="empImg"
                spinner-color="white"
                style="border-radius: 300px; width: 50px; height: 50px"
              />
            </td>
            <td>
              <p style="font-size: small">
                {{ employeeInfo?.Wname + " - " + employeeInfo?.EmpID }}
              </p>
            </td>
          </tr>
        </tbody></table>
        <table v-if="$q.screen.gt.xs" align="center"><tbody>
          <tr>
            <td>
              <p
                class="q-ma-sm q-pa-sm"
                style="
                  background-color: rgb(13, 181, 223);
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="sick" size="20px" />
                SL CREDITS: {{ employeeInfo.SL }}
              </p>
            </td>
            <td>
              <p
                class="q-ma-sm q-pa-sm"
                style="
                  background-color: rgb(84, 146, 251);
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="cottage" size="20px" />
                VL CREDITS: {{ employeeInfo.VL }}
              </p>
            </td>
            <td>
              <p
                class="q-ma-sm q-pa-sm"
                style="
                  background-color: rgb(13, 181, 223);
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="health_and_safety" size="20px" />
                EL ENTERED:
                {{ employeeInfo.EL == 0 ? "" : employeeInfo.EL }}
              </p>
            </td>
            <td>
              <p
                class="q-ma-sm q-pa-sm bg-blue"
                style="
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="hotel" size="20px" />
                REST DAY
              </p>
            </td>
            <td>
              <p
                class="q-ma-sm q-pa-sm bg-yellow"
                style="
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="redeem" size="20px" />
                HOLIDAY
              </p>
            </td>
            <td>
              <p
                class="q-ma-sm q-pa-sm bg-orange"
                style="
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="night_shelter" size="20px" />
                REST DAY + HOLIDAY
              </p>
            </td>
            <td>
              <p
                class="q-ma-sm q-pa-sm bg-red"
                style="
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="person_off" size="20px" />
                WORK SUSPENSION
              </p>
            </td>
            <td>
              <p
                class="q-ma-sm q-pa-sm bg-brown-5"
                style="
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="timer_off" size="20px" />
                EARLY DISMISSAL
              </p>
            </td>
            <td>
              <p
                class="q-ma-sm q-pa-sm bg-green"
                style="
                  font-size: small;
                  color: black;
                  font-weight: bold;
                  border-radius: 5px;
                "
              >
                <q-icon name="restaurant" size="20px" />
                OFFICIAL BUSINESS LUNCH
              </p>
            </td>
          </tr>
        </tbody></table>
      </template>

      <q-card>
        <q-card-section>
          <div class="row justify-center">
            <div class="row col-xs-12">
              <q-select
                dense
                outlined
                class="col-xs-12 col-lg-1 q-ma-sm"
                :options="info.pay_freq"
                label="Pay Frequency"
                v-model="payFreqModel"
                @update:model-value="emit('reset-params')"
                option-label="label"
                option-value="value"
                emit-value
              />
              <q-select
                dense
                outlined
                class="col-xs-12 col-lg-1 q-ma-sm"
                :options="info.eRem"
                label="Employee Status"
                v-model="employeeStatusModel"
                @update:model-value="emit('reset-params')"
                option-label="label"
                option-value="value"
                emit-value
              />
              <q-select
                dense
                outlined
                class="col-xs-12 col-lg-1 q-ma-sm"
                :options="months"
                label="Select Month"
                v-model="selectedMonthModel"
                map-options
                option-label="label"
                option-value="value"
              />
              <q-select
                dense
                outlined
                class="col-xs-12 col-lg-2 q-ma-sm"
                :options="[
                  { label: +selectedYearModel - 1, value: +selectedYearModel - 1 },
                  { label: +selectedYearModel, value: +selectedYearModel },
                  { label: +selectedYearModel + 1, value: +selectedYearModel + 1 },
                ]"
                label="Year"
                v-model="selectedYearModel"
                option-label="label"
                option-value="value"
                emit-value
                map-options
              />
              <q-select
                use-input
                label="Select Branch"
                dense
                outlined
                class="col-xs-12 col-lg-2 q-ma-sm"
                :options="info.branches"
                hide-selected
                fill-input
                v-model="selectedBranchModel"
                @update:model-value="emit('change-branch', $event)"
                @filter="(val, update, abort) => handleFilter(val, update, abort, 'branches')"
                option-label="label"
                option-value="value"
                emit-value
                map-options
              >
                <template #no-option>
                  <q-item>
                    <q-item-section class="text-black"> No results </q-item-section>
                  </q-item>
                </template>
              </q-select>

              <q-select
                :readonly="info.employee_state"
                use-input
                label="Select Employee"
                dense
                outlined
                class="col-xs-12 col-lg-2 q-ma-sm"
                :options="info.employees"
                hide-selected
                fill-input
                v-model="selectedEmployeeModel"
                @update:model-value="emit('change-employee')"
                @filter="(val, update, abort) => handleFilter(val, update, abort, 'employees')"
                option-label="label"
                option-value="value"
                emit-value
                map-options
              >
                <template #no-option>
                  <q-item>
                    <q-item-section class="text-black"> No results </q-item-section>
                  </q-item>
                </template>
              </q-select>

              <ButtonSelection
                class="col-xs-12 col-lg bg-blue-7 q-ma-sm"
                :state="disbExtract"
                :data="pendingFilings"
                :mainFunction="() => emit('main-click')"
                :subFunction="(type) => emit('sub-click', type)"
                :is_finalized="isFinalized"
              />
            </div>
          </div>

          <div class="row">
            <table class="col-xs-12 col-sm-6 col-md-1" align="left"><tbody>
              <tr class="align-center">
                <td align="center">
                  <q-img
                    class="q-pa-xs"
                    :src="empImg"
                    spinner-color="white"
                    style="border-radius: 150px; width: 200px; height: 200px"
                  />
                </td>
              </tr>
            </tbody></table>
            <table class="col-xs-12 col-sm-6 col-md-3" align="left"><tbody>
              <tr>
                <td>
                  <div
                    class="row items-start example-container"
                    :style="$q.screen.gt.md ? 'font-size: 14px' : 'font-size: 16px'"
                  >
                    <div
                      class="example-cell text-weight-bold"
                      tabindex="0"
                      style="
                        font-size: 14px;
                        border-radius: 10%;
                        background-color: black;
                        color: white;
                      "
                    >
                      {{ employeeInfo?.EmpID ? employeeInfo?.EmpID : "-" }}
                    </div>
                    &nbsp;
                    <div class="example-cell" tabindex="0" style="font-size: 14px">
                      {{ employeeInfo?.Wname ? " - " + employeeInfo?.Wname : "-" }}
                    </div>
                  </div>
                  <br />
                  <div
                    class="row items-start example-container"
                    :style="$q.screen.gt.md ? 'font-size: 14px' : 'font-size: 16px'"
                  >
                    {{ employeeInfo?.Positn ? employeeInfo?.Positn : "-" }}
                  </div>
                  <br />
                  <div
                    class="row items-start example-container"
                    style="font-size: 16px"
                  >
                    {{
                      employeeInfo?.dHired
                        ? shortenDate(employeeInfo?.dHired)
                        : "-"
                    }}
                  </div>
                  <br />
                  <div
                    class="text-weight-bold row items-start example-container"
                    :style="$q.screen.gt.md ? 'font-size: 14px' : 'font-size: 16px'"
                  >
                    {{
                      employeeInfo?.YearsInService
                        ? employeeInfo?.YearsInService
                        : "-"
                    }}
                  </div>
                </td>
              </tr>
            </tbody></table>
            <table class="col-xs-12 col-sm-12 col-md-6 col-lg-4" align="center"><tbody>
              <tr>
                <td style="font-weight: bold" align="center">
                  <div
                    class="q-mx-sm q-pa-xs"
                    style="
                      border-radius: 10%;
                      background-color: rgb(13, 181, 223);
                      color: white;
                      font-size: 20px;
                    "
                  >
                    <p><q-icon name="sick" size="20px" /></p>
                    <p align="center" style="font-size: 25px">
                      {{ employeeInfo?.SL ? employeeInfo?.SL : "-" }}
                    </p>
                    <q-separator />
                    SL CREDITS
                  </div>
                </td>
                <td style="font-weight: bold" align="center">
                  <div
                    class="q-mx-sm q-pa-xs"
                    style="
                      border-radius: 10%;
                      background-color: rgb(84, 146, 251);
                      color: white;
                      font-size: 20px;
                    "
                  >
                    <p><q-icon name="cottage" size="20px" /></p>
                    <p align="center" style="font-size: 25px">
                      {{ employeeInfo?.VL ? employeeInfo?.VL : "-" }}
                    </p>
                    <q-separator />
                    VL CREDITS
                  </div>
                </td>
                <td style="font-weight: bold" align="center">
                  <div
                    class="q-mx-sm q-pa-xs"
                    style="
                      border-radius: 10%;
                      background-color: rgb(13, 181, 223);
                      color: white;
                      font-size: 20px;
                    "
                  >
                    <p><q-icon name="health_and_safety" size="20px" /></p>
                    <p align="center" style="font-size: 25px">
                      {{ employeeInfo?.EL ? employeeInfo?.EL : "--" }}
                    </p>
                    <q-separator />
                    EL ENTERED
                  </div>
                </td>
              </tr>
            </tbody></table>

            <table class="col-xs-12 col-sm-12 col-md-12 col-lg q-ma-xs"><tbody>
              <tr>
                <td style="font-weight: bold">
                  <p class="q-pa-xs bg-blue" align="left">
                    <q-icon name="hotel" size="20px" />
                    REST DAY
                  </p>
                  <p class="q-pa-xs bg-yellow" align="left">
                    <q-icon name="redeem" size="20px" />
                    HOLIDAY
                  </p>
                  <p class="q-pa-xs bg-orange" align="left">
                    <q-icon name="night_shelter" size="20px" />
                    REST DAY + HOLIDAY
                  </p>
                  <p class="q-pa-xs bg-red" align="left">
                    <q-icon name="person_off" size="20px" />
                    WORK SUSPENSION
                  </p>
                  <p class="q-pa-xs bg-brown-5" align="left">
                    <q-icon name="timer_off" size="20px" />
                    EARLY DISMISSAL
                  </p>
                  <p class="q-pa-xs bg-green" align="left">
                    <q-icon name="restaurant" size="20px" />
                    OFFICIAL BUSINESS LUNCH
                  </p>
                </td>
              </tr>
            </tbody></table>
          </div>
        </q-card-section>
      </q-card>
    </q-expansion-item>
  </div>
</template>
