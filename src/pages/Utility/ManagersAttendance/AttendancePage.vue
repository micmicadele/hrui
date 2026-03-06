;
<script setup>
import { shortenDate, newDateTime } from "src/hooks/dateTimeFormatter";
import { formatDate } from "src/hooks/convertDateToDay";
import { onMounted, reactive, ref } from "vue";
import { columns, months } from "../ManagersAttendance/constants/columns";
import placeholder from "src/assets/placeholder.png";
import PageTitle from "src/components/PageTitle.vue";
import { styles } from "./constants/colors";
import { fetchData, fetchEEData, fetchDTR } from "./functions/fetching";
import { useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useExtractDtrFetch } from "src/stores/Utility/ManagersAttendance/Extraction/extraction-dtr-store";
import CardContainer from "src/components/CardContainer.vue";

const { info, fetchEmployees } = fetchData();
const { employee_info, fetchEmployeeDetails } = fetchEEData();

const extractStore = useExtractDtrFetch();

const $q = useQuasar();
const eeData = reactive({
  employee: [],
  employeeSrch: [],
  selectedMonth:
    months[parseFloat(new Date().getMonth().toLocaleString()).toLocaleString()],
  selectedYear: new Date().getFullYear(),
  selectedEmployee: "",
});

const imgload = ref(false);
const cols = ref(columns);
const rows = ref([]);
const summary = ref([]);
const isLoading = ref(false);
const hide = ref(true);
const empImg = ref(placeholder);

function toHoursAndMinutes(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0 && minutes > 0) {
    return `${hours}h ${Math.round(minutes)}m`;
  } else if (hours > 0 && minutes === 0) {
    return `${hours}h`;
  } else if (hours === 0 && minutes > 0) {
    return `${Math.round(minutes)}m`;
  }
}

const getImage = (empid) => {
  return new Promise((resolve, reject) => {
    const filetype = [".png", ".jpg", ".jpeg"];
    let foundUrl = false;

    const checkNextImage = (index) => {
      if (index >= filetype.length || foundUrl) {
        // If foundUrl is true or we've checked all file types, resolve with the result
        if (foundUrl) {
          resolve(img_val);
        } else {
          reject("Image not found");
        }
        return;
      }

      const type = filetype[index];
      const sample = "http://172.28.1.2/photo/" + empid + type;
      const img = new Image();
      img.src = sample;

      img.onload = function () {
        foundUrl = true;
        resolve(sample);
      };

      img.onerror = function () {
        checkNextImage(index + 1); // Check the next file type
      };
    };

    // Start checking images
    checkNextImage(0);
  });
};

const mainClick = async () => {
  isLoading.value = true;

  if (eeData.selectedEmployee == "" || eeData.selectedEmployee == null) {
    $q.notify({
      type: "negative",
      message: `Please select an employee.`,
    });

    isLoading.value = false;

    return;
  }
  const formData = {
    EmpID: eeData.selectedEmployee,
    month: eeData.selectedMonth.value,
    year: eeData.selectedYear,
  };

  try {
    const extractedDtr = await fetchDTR(formData);

    if (extractedDtr.rows.length > 0) {
      rows.value = extractedDtr.rows;
      summary.value = extractedDtr.summary;
      cols.value[0].label = eeData.selectedMonth.short;

      await fetchEmployeeDetails(eeData.selectedEmployee);

      getImage(eeData.selectedEmployee)
        .then((url) => {
          empImg.value = url;
          return;
        })
        .catch((error) => {
          return "";
        });
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
    rows.value = [];
  }

  isLoading.value = false;
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    switch (type) {
      case "employees":
        eeData.employee = eeData.employeeSrch.filter(
          (v) => v.label.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
    }
  });
};

const print = async () => {
  isLoading.value = true;
  const formData = {
    EmpID: eeData.selectedEmployee,
    month: eeData.selectedMonth.value,
    year: eeData.selectedYear,
  };

  const response = await extractStore.printAttendance(formData);

  const { responseURL } = response?.request;

  // forms
  window.open(responseURL, "w1", "status=1,toolbar=1,menubar=1");

  isLoading.value = false;
};

onMounted(async () => {
  eeData.employee = await fetchEmployees();
  eeData.employeeSrch = await eeData.employee;
});
</script>
<template>
  <LoadingComponent :isSubmitting="isLoading" />

  <PageWrapper>
    <PageTitle />

    <div class="q-py-xs" style="max-width: 100%">
      <q-expansion-item
        dense
        class="shadow-1 overflow-hidden"
        style="border-radius: 4px"
        icon="person"
        label="Profile"
        header-class="bg-blue-7 text-white"
        expand-icon-class="text-white"
        @update:model-value="!hide"
        hide-expand-icon
      >
        <template v-slot:header v-if="hide">
          <table align="left">
            <tr>
              <td :loading="imgload">
                <q-img
                  class="q-ma-sm"
                  :src="empImg"
                  spinner-color="white"
                  style="border-radius: 300px; width: 50px; height: 50px"
                />
              </td>
              <td>
                <p style="font-size: small">
                  {{ employee_info?.Wname + " - " + employee_info?.EmpID }}
                </p>
              </td>
            </tr>
          </table>

          <table v-if="$q.screen.gt.sm">
            <tr>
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
                  <q-icon name="hotel" size="20px"></q-icon> REST DAY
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
                  <q-icon name="redeem" size="20px"></q-icon> HOLIDAY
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
                  <q-icon name="night_shelter" size="20px"></q-icon> REST DAY +
                  HOLIDAY
                </p>
              </td>
            </tr>
          </table>
        </template>

        <q-card>
          <q-card-section>
            <div class="row justify-center">
              <div class="row col-xs-12">
                <q-select
                  dense
                  outlined
                  class="col-xs-12 col-lg q-ma-sm"
                  :options="months"
                  label="Select Month"
                  v-model="eeData.selectedMonth"
                  map-options
                  option-label="label"
                  option-value="value"
                />
                <q-select
                  dense
                  outlined
                  class="col-xs-12 col-lg q-ma-sm"
                  :options="[
                    {
                      label: +eeData.selectedYear - 1,
                      value: +eeData.selectedYear - 1,
                    },
                    {
                      label: +eeData.selectedYear,
                      value: +eeData.selectedYear,
                    },
                    {
                      label: +eeData.selectedYear + 1,
                      value: +eeData.selectedYear + 1,
                    },
                  ]"
                  label="Year"
                  v-model="eeData.selectedYear"
                  option-label="label"
                  option-value="value"
                  emit-value
                  map-options
                />

                <q-select
                  :readonly="info.employee_state"
                  use-input
                  label="Select Employee"
                  dense
                  outlined
                  class="col-xs-12 col-lg q-ma-sm"
                  :options="eeData.employee"
                  hide-selected
                  fill-input
                  v-model="eeData.selectedEmployee"
                  @filter="
                    (val, update, abort) =>
                      filterFn(val, update, abort, 'employees')
                  "
                  option-label="label"
                  option-value="value"
                  emit-value
                  map-options
                >
                  <template v-slot:no-option>
                    <q-item>
                      <q-item-section class="text-black">
                        No results
                      </q-item-section>
                    </q-item>
                  </template>
                </q-select>

                <q-btn
                  class="col-xs-12 col-lg-2 q-ma-sm"
                  color="primary"
                  label="Extract"
                  @click="mainClick"
                />
              </div>
            </div>

            <div class="row">
              <table class="col-xs-12 col-md-2" align="left">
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
              </table>
              <table class="col-xs-12 col-md-4" align="left">
                <tr>
                  <td>
                    <div
                      v-if="$q.screen.gt.md"
                      class="row items-start example-container"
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
                        {{ employee_info?.EmpID ? employee_info?.EmpID : "-" }}
                      </div>
                      &nbsp;
                      <div
                        class="example-cell"
                        tabindex="0"
                        style="font-size: 14px"
                      >
                        {{
                          employee_info?.Wname
                            ? " - " + employee_info?.Wname
                            : "-"
                        }}
                      </div>
                    </div>
                    <div
                      v-else
                      class="row items-start example-container"
                      style="font-size: 16px"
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
                        {{ employee_info?.EmpID ? employee_info?.EmpID : "-" }}
                      </div>
                      &nbsp;
                      <div
                        class="example-cell"
                        tabindex="0"
                        style="font-size: 14px"
                      >
                        {{
                          employee_info?.Wname
                            ? " - " + employee_info?.Wname
                            : "-"
                        }}
                      </div>
                    </div>
                    <br />
                    <div
                      v-if="$q.screen.gt.md"
                      class="row items-start example-container"
                      style="font-size: 14px"
                    >
                      {{ employee_info?.Positn ? employee_info?.Positn : "-" }}
                    </div>
                    <div
                      v-else
                      class="row items-start example-container"
                      style="font-size: 16px"
                    >
                      {{ employee_info?.Positn ? employee_info?.Positn : "-" }}
                    </div>
                    <br />
                    <div
                      v-if="$q.screen.gt.md"
                      style="font-size: 16px"
                      class="row items-start example-container"
                    >
                      {{
                        employee_info?.dHired
                          ? shortenDate(employee_info?.dHired)
                          : "-"
                      }}
                    </div>
                    <div
                      v-else
                      class="row items-start example-container"
                      style="font-size: 16px"
                    >
                      {{
                        employee_info?.dHired
                          ? shortenDate(employee_info?.dHired)
                          : "-"
                      }}
                    </div>
                    <br />
                    <div
                      v-if="$q.screen.gt.md"
                      style="font-size: 14px"
                      class="text-weight-bold row items-start example-container"
                    >
                      {{
                        employee_info?.YearsInService
                          ? employee_info?.YearsInService
                          : "-"
                      }}
                    </div>
                    <div
                      v-else
                      class="row items-start example-container"
                      style="font-size: 16px"
                    >
                      {{
                        employee_info?.YearsInService
                          ? employee_info?.YearsInService
                          : "-"
                      }}
                    </div>
                  </td>
                </tr>
              </table>

              <table class="col-xs-12 col-md-6" align="right">
                <tr>
                  <td style="font-weight: bold">
                    <p class="q-pa-xs bg-blue" align="left">
                      <q-icon name="hotel" size="20px"></q-icon>
                      REST DAY
                    </p>
                    <p class="q-pa-xs bg-yellow" align="left">
                      <q-icon name="redeem" size="20px"></q-icon>
                      HOLIDAY
                    </p>
                    <p class="q-pa-xs bg-orange" align="left">
                      <q-icon name="night_shelter" size="20px"></q-icon>
                      REST DAY + HOLIDAY
                    </p>
                  </td>
                </tr>
              </table>
            </div>
          </q-card-section>
        </q-card>
      </q-expansion-item>
    </div>
    <q-table
      class="q-mb-md"
      dense
      :rows="rows"
      :columns="cols"
      :rows-per-page-options="[0, 0]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          v-if="rows.length > 0"
          dense
          flat
          icon="print"
          label="Print"
          color="primary"
          @click="print()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Print
          </q-tooltip>
        </q-btn>
      </template>
      <template v-slot:body="props">
        <q-tr :props="props" :class="styles(props.row)">
          <q-td key="trdate" :props="props">
            {{ formatDate(props.row.trdate) }}
          </q-td>
          <q-td :props="props" key="in1">
            {{ props.row?.in1 ? newDateTime(props.row.in1) : "--:--" }}
          </q-td>
          <q-td key="out1" :props="props">
            {{ props.row?.out1 ? newDateTime(props.row.out1) : "--:--" }}
          </q-td>
          <q-td key="rendered_hours" :props="props">{{
            props.row?.rendered_hours
              ? toHoursAndMinutes(props.row.rendered_hours)
              : "-"
          }}</q-td>

          <q-td key="required_hours" :props="props">{{
            props.row?.required_hours
              ? toHoursAndMinutes(props.row.required_hours)
              : "-"
          }}</q-td>
          <q-td key="lost_hours" :props="props">{{
            props.row?.lost_hours
              ? toHoursAndMinutes(props.row.lost_hours)
              : "-"
          }}</q-td>

          <q-td key="excess_hours" :props="props">{{
            props.row?.excess_hours
              ? toHoursAndMinutes(props.row.excess_hours)
              : "-"
          }}</q-td>

          <q-td
            key="awop"
            class="text-weight-bolder"
            v-bind:class="props.row?.awop ? 'text-red' : 'text-black'"
            style=""
            >{{ props.row?.awop ? props.row.awop + "d" : "-" }}</q-td
          >
          <q-td key="el">{{ props.row?.el ? props.row.el + "d" : "-" }}</q-td>
          <q-td key="vl">{{ props.row?.vl ? props.row.vl + "d" : "-" }}</q-td>

          <q-td key="sl">{{ props.row?.sl ? props.row.sl + "d" : "-" }}</q-td>
          <q-td key="pml">{{
            props.row?.pml ? props.row.pml + "d" : "-"
          }}</q-td>
          <q-td key="bl">{{ props.row?.bl ? props.row.bl + "d" : "-" }}</q-td>

          <q-td key="ob">{{ props.row?.ob ? props.row.ob + "d" : "-" }}</q-td>

          <q-td key="wfh">{{
            props.row?.wfh ? props.row.wfh + "d" : "-"
          }}</q-td>

          <q-td key="timeid" :props="props">
            <q-badge color="positive">
              {{ props.row?.timeid ? props.row.timeid : "-" }}
            </q-badge>
          </q-td>
        </q-tr>
      </template>
    </q-table>
    <CardContainer v-if="rows.length > 0">
      <div class="q-pa-md" align="center">
        <span class="text-h6">SUMMARY</span>
      </div>
      <div class="row q-pa-md">
        <table
          class="col"
          style="border: 1px solid black; border-collapse: collapse"
        >
          <tr>
            <th>Required Working Hours</th>
            <th>Actual Hours Worked</th>
            <th>Excess Hours Worked</th>
            <th>Working Hours Lost</th>
          </tr>
          <tr align="center">
            <td>{{ toHoursAndMinutes(summary["required_rendered_hours"]) }}</td>
            <td>{{ toHoursAndMinutes(summary["total_rendered_hours"]) }}</td>
            <td>
              {{ toHoursAndMinutes(summary["excess_hours"]) ?? "-" }}
            </td>
            <td>
              {{ toHoursAndMinutes(summary["lost_hours"]) ?? "-" }}
            </td>
          </tr>
        </table>
      </div>
      <div class="row q-pa-md">
        <table
          class="col"
          style="border: 1px solid black; border-collapse: collapse"
        >
          <tr>
            <th>Days Worked</th>
            <th>AWOP</th>
            <th>OB</th>
            <th>WFH</th>
            <th>EL</th>
            <th>SL</th>
            <th>VL</th>
            <th>PML</th>
            <th>BL</th>

            <th>HOL</th>
            <th>RD</th>
          </tr>
          <tr align="center">
            <td>{{ summary["total_days_of_month"] }}</td>
            <td>{{ summary["awop"] }}</td>
            <td>{{ summary["ob"] }}</td>
            <td>{{ summary["wfh"] }}</td>
            <td>{{ summary["el"] }}</td>
            <td>{{ summary["sl"] }}</td>
            <td>{{ summary["vl"] }}</td>
            <td>{{ summary["pl"] + summary["ml"] }}</td>
            <td>{{ summary["bl"] }}</td>
            <td>{{ summary["hol"] }}</td>
            <td>{{ summary["rd"] }}</td>
          </tr>
        </table>
      </div>
    </CardContainer>
  </PageWrapper>
</template>
