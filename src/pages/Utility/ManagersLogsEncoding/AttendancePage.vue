;
<script setup>
import { onMounted, reactive, ref } from "vue";
import placeholder from "src/assets/placeholder.png";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { newDateTime, shortenDate } from "src/hooks/dateTimeFormatter";
import { formatDate } from "date-fns";
import { columns, months } from "./constants/columns";
import { useManagersLogsEncodingStore } from "src/stores/Utility/ManagersLogs/evaluation-data-fetch-store";

const $q = useQuasar();
const empid = SessionStorage.getItem('auth-store');
const is_hr = SessionStorage.getItem('is_hr');

const managersLogsEncoding = useManagersLogsEncodingStore();

const base_data = reactive({
  employee_info: null,
  empImg: placeholder,
  rows: [],
  ee_data: {
    managers: [],
    options: [],
  }
});

const states = reactive({
  loading: false,
  hide_form: false,
});

const details = reactive({
  month: '',
  year: new Date().getFullYear(),
  UserID: empid,
  logs: null,
});


const getManagers = async () => {
  states.loading = true;
  try {
    const response = await managersLogsEncoding.getManagers(empid, is_hr);

    const { data } = response;

    base_data['ee_data'].managers = data;
    base_data['ee_data'].options = data;

  } catch (error) {
    $q.notify({
      type: 'negative',
      message: `${error.response?.data.message}`
    });
  }
  states.loading = false;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = employees.value.filter(
      (v) => v.Wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

//get img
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

onMounted(async () => {
  await getManagers();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <div class="q-py-xs" style="max-width: 100%">
      <q-expansion-item dense class="shadow-1 overflow-hidden" style="border-radius: 4px" icon="person" label="Profile"
        header-class="bg-blue-7 text-white" expand-icon-class="text-white"
        @update:model-value="states.hide_form = !states.hide_form;" hide-expand-icon>


        <q-card>
          <q-card-section>
            <div class="row justify-center">

              <q-select :readonly="states.loading" use-input label="Select Employee" dense outlined
                class="col-xs-12 col-md-3 q-pa-md" :options="base_data['ee_data'].managers" hide-selected fill-input
                v-model="details.EmpID" @update:model-value="onChangeOfEmployee()" @filter="filterFn" option-label="
                  Wname" option-value="EmpID" emit-value map-options>
                <template v-slot:no-option>
                  <q-item>
                    <q-item-section class="text-black">
                      No results
                    </q-item-section>
                  </q-item>
                </template>
              </q-select>
              <q-select dense outlined class="col-xs-12 col-md-3 q-pa-md" :options="months" label="Select Month"
                v-model="details.month" map-options option-label="label" option-value="value" />
              <q-select dense outlined class="col-xs-12 col-md-3 q-pa-md" :options="[
                { label: +details.year - 1, value: +details.year - 1 },
                { label: +details.year, value: +details.year },
                { label: +details.year + 1, value: +details.year + 1 },
              ]" label="Year" v-model="details.year" option-label="label" option-value="value" emit-value
                map-options />



              <q-btn @click="() => { console.log('hit') }" label="Extract" class="col-xs-12 col-md-3 q-pa-md" dense
                color="primary" icon="info"><q-tooltip>Initialize Form</q-tooltip></q-btn>


            </div>

            <div class="row">
              <table class="col-xs-12 col-sm-6 col-md-2" align="left">
                <tr class="align-center">
                  <td align="center">
                    <q-img class="q-pa-xs" :src="base_data['empImg']" spinner-color="white"
                      style="border-radius: 150px; width: 200px; height: 200px" />
                  </td>
                </tr>
              </table>
              <table class="col-xs-12 col-sm-6 col-md-10" align="left">
                <tr>
                  <td>
                    <div v-if="$q.screen.gt.md" class="row items-start example-container">
                      <div class="example-cell text-weight-bold" tabindex="0" style="
                          font-size: 14px;
                          border-radius: 10%;
                          background-color: black;
                          color: white;
                        ">
                        {{ base_data["employee_info"]?.EmpID ? base_data["employee_info"]?.EmpID : "-" }}
                      </div>
                      &nbsp;
                      <div class="example-cell" tabindex="0" style="font-size: 14px">
                        {{
                          base_data["employee_info"]?.Wname
                            ? " - " + base_data["employee_info"]?.Wname
                            : "-"
                        }}
                      </div>
                    </div>
                    <div v-else class="row items-start example-container" style="font-size: 16px">
                      <div class="example-cell text-weight-bold" tabindex="0" style="
                          font-size: 14px;
                          border-radius: 10%;
                          background-color: black;
                          color: white;
                        ">
                        {{ base_data["employee_info"]?.EmpID ? base_data["employee_info"]?.EmpID : "-" }}
                      </div>
                      &nbsp;
                      <div class="example-cell" tabindex="0" style="font-size: 14px">
                        {{
                          base_data["employee_info"]?.Wname
                            ? " - " + base_data["employee_info"]?.Wname
                            : "-"
                        }}
                      </div>
                    </div>
                    <br />
                    <div v-if="$q.screen.gt.md" class="row items-start example-container" style="font-size: 14px">
                      {{ base_data["employee_info"]?.Positn ? base_data["employee_info"]?.Positn : "-" }}
                    </div>
                    <div v-else class="row items-start example-container" style="font-size: 16px">
                      {{ base_data["employee_info"]?.Positn ? base_data["employee_info"]?.Positn : "-" }}
                    </div>
                    <br />
                    <div v-if="$q.screen.gt.md" style="font-size: 16px" class="row items-start example-container">
                      {{
                        base_data["employee_info"]?.dHired
                          ? shortenDate(base_data["employee_info"]?.dHired)
                          : "-"
                      }}
                    </div>
                    <div v-else class="row items-start example-container" style="font-size: 16px">
                      {{
                        base_data["employee_info"]?.dHired
                          ? shortenDate(base_data["employee_info"]?.dHired)
                          : "-"
                      }}
                    </div>
                    <br />
                    <div v-if="$q.screen.gt.md" style="font-size: 14px"
                      class="text-weight-bold row items-start example-container">
                      {{
                        base_data["employee_info"]?.YearsInService
                          ? base_data["employee_info"]?.YearsInService
                          : "-"
                      }}
                    </div>
                    <div v-else class="row items-start example-container" style="font-size: 16px">
                      {{
                        base_data["employee_info"]?.YearsInService
                          ? base_data["employee_info"]?.YearsInService
                          : "-"
                      }}
                    </div>
                  </td>
                </tr>
              </table>
            </div>
          </q-card-section>
        </q-card>
      </q-expansion-item>
    </div>
    <q-table dense :rows="base_data.rows" :columns="columns" :rows-per-page-options="[0, 0]"
      no-data-label="No Records Available.">

      <template v-slot:body="props">
        <q-tr :props="props" class="bg-white">
          <q-td key="trdate" :props="props">
            <div class=" q-mx-sm">
              {{ formatDate(props.row.trdate) }}
            </div>
          </q-td>
          <!-- TIME LOGS START -->
          <q-td :props="props" key="in1" @click="selectRowAction(props.row, 'in1')">
            {{ props.row?.in1 ? newDateTime(props.row.in1) : "--:--" }}
          </q-td>
          <q-td key="out1" :props="props" @click="selectRowAction(props.row, 'out1')">
            {{ props.row?.out1 ? newDateTime(props.row.out1) : "--:--" }}
          </q-td>
          <q-td key="in2" :props="props" @click="selectRowAction(props.row, 'in2')">
            {{ props.row?.in2 ? newDateTime(props.row.in2) : "--:--" }}
          </q-td>
          <q-td key="out2" :props="props" @click="selectRowAction(props.row, 'out2')">
            {{ props.row?.out2 ? newDateTime(props.row.out2) : "--:--" }}
          </q-td>
        </q-tr>
      </template>
    </q-table>
  </PageWrapper>
  <LoadingComponent :isSubmitting="states.loading" />
</template>

<style scoped>
.outlined-input {
  background-color: transparent;
  /* Transparent background */
  border: 0.1mm solid #000000;
  /* Solid border with desired color */
  padding: 0.5em;
  /* Padding for spacing */
  border-radius: 4px;
  /* Optional: rounded corners */
  font-size: 1em;
  /* Adjust font size as needed */
  color: #000000;
  /* Text color */
  outline: none;
  /* Remove default outline */
  transition: border-color 0.3s, box-shadow 0.3s;
  /* Smooth transition for focus effect */
  margin: 5px;
}
</style>
