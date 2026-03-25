;
<script setup>
import { onMounted, reactive, ref } from "vue";
import placeholder from "src/assets/placeholder.png";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import LoadingComponent from "src/components/LoadingComponent.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { newDateTime, shortenDate } from "src/hooks/dateTimeFormatter";
import { columns, months } from "./constants/columns";
import { useManagersLogsEncodingStore } from "src/stores/Utility/ManagersLogs/evaluation-data-fetch-store";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { formatDate } from "src/hooks/convertDateToDay";
import { useExtractDtrFetch } from "src/stores/Utility/Evaluator/Extraction/extraction-dtr-store";

const $q = useQuasar();
const empid = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const rows_val = ref(null);

const managersLogsEncoding = useManagersLogsEncodingStore();
const evaluatorStore = useExtractDtrFetch();

const base_data = reactive({
  employee_info: null,
  empImg: placeholder,
  ee_data: {
    managers: [],
    options: [],
  },
  logs: [],
});

const states = reactive({
  loading: false,
  hide_form: false,
});

const details = reactive({
  month: "",
  year: new Date().getFullYear(),
  UserID: empid,
  EmpID: "",
});

const dialog = reactive({
  show: false,
  action: null,
  icon: "",
  title: "",
  label: "",
});

const showDialog = (data, type, col = null) => {
  console.log(data);
  rows_val.value = col ? { ...data, column: col } : data;

  switch (type) {
    case "initialize":
      dialog.action = initializeForm;
      dialog.icon = "info";
      dialog.title = "Fetch employee data?";
      dialog.label = "Extract";
      break;
    case "update":
      dialog.action = updateLog;
      dialog.icon = "save";
      dialog.title = "Update this log?";
      dialog.label = "Save";
      break;
  }

  dialog.show = true;
};

const getManagers = async () => {
  states.loading = true;
  try {
    const response = await managersLogsEncoding.getManagers(empid, is_hr);

    const { data } = response;

    base_data["ee_data"].managers = data;
    base_data["ee_data"].options = data;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response?.data.message}`,
    });
  }
  states.loading = false;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    base_data["ee_data"].managers = base_data["ee_data"].options.filter(
      (v) => v.Wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const initializeForm = async () => {
  states.loading = true;

  const formData = {
    ...details,
  };

  try {
    const response = await managersLogsEncoding.initializeForm(formData);

    const { data } = response;

    if (data) {
      base_data["employee_info"] = data;
      base_data.logs = data?.raw_logs;
    }

    base_data["empImg"] = base_data["employee_info"]?.img_src
      ? base_data["employee_info"]?.img_src
      : placeholder;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response?.data.message}`,
    });
  }

  states.loading = false;
};

const updateLog = async () => {
  // states.loading = true;

  const formData = {
    EmpID: rows_val.value?.empid,
    UserID: empid,
    trdate: rows_val.value?.trdate,
    new_log:
      rows_val.value[rows_val.value.column] == "" ||
      rows_val.value[rows_val.value.column] == null
        ? null
        : rows_val.value[rows_val.value.column],
    old_log:
      rows_val.value[`old_${rows_val.value.column}`] == "" ||
      rows_val.value[`old_${rows_val.value.column}`] == null
        ? null
        : rows_val.value[`old_${rows_val.value.column}`],
    column: rows_val.value.column,
  };

  try {
    const response = await evaluatorStore.updateLogs(formData);
    $q.notify({
      type: "positive",
      message: `${response?.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response?.data.message}`,
    });
  }

  rows_val.value = null;
  states.loading = false;
};

onMounted(async () => {
  await getManagers();
});
</script>
<template>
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
        @update:model-value="states.hide_form = !states.hide_form"
        hide-expand-icon
      >
        <q-card>
          <q-card-section>
            <div class="row justify-center">
              <q-select
                :readonly="states.loading"
                use-input
                label="Select Employee"
                dense
                outlined
                class="col-xs-12 col-md-3 q-ma-md"
                :options="base_data['ee_data'].managers"
                hide-selected
                fill-input
                v-model="details.EmpID"
                @filter="filterFn"
                option-label="Wname"
                option-value="EmpID"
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
              <q-select
                dense
                outlined
                class="col-xs-12 col-md-2 q-ma-md"
                :options="months"
                label="Select Month"
                v-model="details.month"
                map-options
                option-label="label"
                option-value="value"
                emit-value
                map-option
              />
              <q-select
                dense
                outlined
                class="col-xs-12 col-md-2 q-ma-md"
                :options="[
                  { label: +details.year - 1, value: +details.year - 1 },
                  { label: +details.year, value: +details.year },
                  { label: +details.year + 1, value: +details.year + 1 },
                ]"
                label="Year"
                v-model="details.year"
                option-label="label"
                option-value="value"
                emit-value
                map-options
              />

              <q-btn
                @click="showDialog(null, 'initialize')"
                label="Extract"
                class="col-xs-12 col-md-3 q-ma-md"
                color="primary"
                icon="info"
                dense
                ><q-tooltip>Initialize Form</q-tooltip></q-btn
              >
            </div>

            <div class="row">
              <table class="col-xs-12 col-md-6" align="left">
                <tr class="align-center">
                  <td align="center">
                    <q-img
                      class="q-pa-xs"
                      :src="base_data['empImg']"
                      spinner-color="white"
                      style="border-radius: 150px; width: 200px; height: 200px"
                    />
                  </td>
                </tr>
              </table>
              <table class="col-xs-12 col-md-6" align="left">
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
                        {{
                          base_data["employee_info"]?.EmpID
                            ? base_data["employee_info"]?.EmpID
                            : "-"
                        }}
                      </div>
                      &nbsp;
                      <div
                        class="example-cell"
                        tabindex="0"
                        style="font-size: 14px"
                      >
                        {{
                          base_data["employee_info"]?.Wname
                            ? " - " + base_data["employee_info"]?.Wname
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
                        {{
                          base_data["employee_info"]?.EmpID
                            ? base_data["employee_info"]?.EmpID
                            : "-"
                        }}
                      </div>
                      &nbsp;
                      <div
                        class="example-cell"
                        tabindex="0"
                        style="font-size: 14px"
                      >
                        {{
                          base_data["employee_info"]?.Wname
                            ? " - " + base_data["employee_info"]?.Wname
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
                      {{
                        base_data["employee_info"]?.Positn
                          ? base_data["employee_info"]?.Positn
                          : "-"
                      }}
                    </div>
                    <div
                      v-else
                      class="row items-start example-container"
                      style="font-size: 16px"
                    >
                      {{
                        base_data["employee_info"]?.Positn
                          ? base_data["employee_info"]?.Positn
                          : "-"
                      }}
                    </div>
                    <br />
                    <div
                      v-if="$q.screen.gt.md"
                      style="font-size: 16px"
                      class="row items-start example-container"
                    >
                      {{
                        base_data["employee_info"]?.dHired
                          ? shortenDate(base_data["employee_info"]?.dHired)
                          : "-"
                      }}
                    </div>
                    <div
                      v-else
                      class="row items-start example-container"
                      style="font-size: 16px"
                    >
                      {{
                        base_data["employee_info"]?.dHired
                          ? shortenDate(base_data["employee_info"]?.dHired)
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
                        base_data["employee_info"]?.YearsInService
                          ? base_data["employee_info"]?.YearsInService
                          : "-"
                      }}
                    </div>
                    <div
                      v-else
                      class="row items-start example-container"
                      style="font-size: 16px"
                    >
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
    <q-table
      dense
      :rows="base_data?.logs"
      :columns="columns"
      :rows-per-page-options="[0, 0]"
      no-data-label="No Records Available."
    >
      <template v-slot:body="props">
        <q-tr :props="props" class="bg-white">
          <q-td key="trdate" :props="props">
            <div class="q-mx-sm">
              {{ props.row.date }}
              {{ formatDate(props.row.trdate) }}
            </div>
          </q-td>
          <!-- TIME LOGS START -->
          <q-td :props="props" key="in1">
            <q-chip>
              <q-avatar icon="edit" />
              {{ props.row?.in1 ? newDateTime(props.row.in1) : "--:--" }}
            </q-chip>
            <q-popup-edit v-model="props.row.in1">
              <div class="row q-pa-md">
                <q-chip class="col-12" color="white">
                  <q-avatar icon="event" />
                  {{ formatDate(props.row.trdate) }}
                </q-chip>
                <q-input
                  outlined
                  readonly
                  class="col-12"
                  placeholder="--:--"
                  v-model="props.row.in1"
                >
                  <template v-slot:prepend>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <div class="q-gutter-md row items-start">
                          <q-date
                            v-model="props.row.in1"
                            mask="YYYY-MM-DD HH:mm"
                            color="primary"
                          />
                          <q-time
                            v-model="props.row.in1"
                            mask="YYYY-MM-DD HH:mm"
                            color="primary"
                          />
                        </div>
                      </q-popup-proxy>
                    </q-icon> </template
                ></q-input>
              </div>
              <div align="center">
                <q-btn label="Cancel" color="primary" flat v-close-popup />
                <q-btn
                  flat
                  label="Change"
                  color="primary"
                  @click="showDialog(props.row, 'update', 'in1')"
                />
              </div>
            </q-popup-edit>
          </q-td>
          <q-td key="out1" :props="props">
            <q-chip>
              <q-avatar icon="edit" />
              {{ props.row?.out1 ? newDateTime(props.row.out1) : "--:--" }}
            </q-chip>
            <q-popup-edit v-model="props.row.out1">
              <div class="row q-pa-md">
                <q-chip class="col-12" color="white">
                  <q-avatar icon="event" />
                  {{ formatDate(props.row.trdate) }}
                </q-chip>
                <q-input
                  outlined
                  readonly
                  class="col-12"
                  placeholder="--:--"
                  v-model="props.row.out1"
                >
                  <template v-slot:prepend>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <div class="q-gutter-md row items-start">
                          <q-date
                            v-model="props.row.out1"
                            mask="YYYY-MM-DD HH:mm"
                            color="primary"
                          />
                          <q-time
                            v-model="props.row.out1"
                            mask="YYYY-MM-DD HH:mm"
                            color="primary"
                          />
                        </div>
                      </q-popup-proxy>
                    </q-icon> </template
                ></q-input>
              </div>
              <div align="center">
                <q-btn label="Cancel" color="primary" flat v-close-popup />
                <q-btn
                  flat
                  label="Change"
                  color="primary"
                  @click="showDialog(props.row, 'update', 'out1')"
                />
              </div>
            </q-popup-edit>
          </q-td>
          <q-td key="in2" :props="props">
            <q-chip>
              <q-avatar icon="edit" />
              {{ props.row?.in2 ? newDateTime(props.row.in2) : "--:--" }}
            </q-chip>
            <q-popup-edit v-model="props.row.in2">
              <div class="row q-pa-md">
                <q-chip class="col-12" color="white">
                  <q-avatar icon="event" />

                  {{ formatDate(props.row.trdate) }}
                </q-chip>
                <q-input
                  outlined
                  readonly
                  class="col-12"
                  placeholder="--:--"
                  v-model="props.row.in2"
                >
                  <template v-slot:prepend>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <div class="q-gutter-md row items-start">
                          <q-date
                            v-model="props.row.in2"
                            mask="YYYY-MM-DD HH:mm"
                            color="primary"
                          />
                          <q-time
                            v-model="props.row.in2"
                            mask="YYYY-MM-DD HH:mm"
                            color="primary"
                          />
                        </div>
                      </q-popup-proxy>
                    </q-icon> </template
                ></q-input>
              </div>
              <div align="center">
                <q-btn color="red" label="Cancel" flat v-close-popup />
                <q-btn
                  flat
                  label="Change"
                  color="primary"
                  @click="showDialog(props.row, 'update', 'in2')"
                />
              </div>
            </q-popup-edit>
          </q-td>
          <q-td key="out2" :props="props">
            <q-chip>
              <q-avatar icon="edit" />
              {{ props.row?.out2 ? newDateTime(props.row.out2) : "--:--" }}
            </q-chip>

            <q-popup-edit v-model="props.row.out2">
              <div class="row q-pa-md">
                <q-chip class="col-12" color="white">
                  <q-avatar icon="event" />
                  {{ formatDate(props.row.trdate) }}
                </q-chip>
                <q-input
                  outlined
                  readonly
                  class="col-12"
                  placeholder="--:--"
                  v-model="props.row.out2"
                >
                  <template v-slot:prepend>
                    <q-icon name="event" class="cursor-pointer">
                      <q-popup-proxy
                        cover
                        transition-show="scale"
                        transition-hide="scale"
                      >
                        <div class="q-gutter-md row items-start">
                          <q-date
                            v-model="props.row.out2"
                            mask="YYYY-MM-DD HH:mm"
                            color="primary"
                          />
                          <q-time
                            v-model="props.row.out2"
                            mask="YYYY-MM-DD HH:mm"
                            color="primary"
                          />
                        </div>
                      </q-popup-proxy>
                    </q-icon> </template
                ></q-input>
              </div>
              <div align="center">
                <q-btn label="Cancel" color="primary" flat v-close-popup />
                <q-btn
                  flat
                  label="Change"
                  color="primary"
                  @click="showDialog(props.row, 'update', 'out2')"
                />
              </div>
            </q-popup-edit>
          </q-td>
        </q-tr>
      </template>
    </q-table>
  </PageWrapper>
  <FormDialog :dialog="dialog" />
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
