<script setup>
import { useQuasar } from "quasar";
import { truncateData } from "src/hooks/dataManipulation";
import {
  newDateForMonitoring,
  newDateTimeForMonitoring,
} from "src/hooks/dateTimeFormatter";
import { ref, toRefs } from "vue";
import { filingRequests } from "../constants/columns";
import HRFIlingChip from "./HRFIlingChip.vue";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const filter = ref("");

const confirmAction = () => {
  dialog.value.action();
};
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 1100px; max-width: 80vw">
      <q-card-section class="row items-center">
        <span class="q-ml-sm">{{ dialog.title }}</span>
      </q-card-section>
      <q-card-section class="items-left q-ml-sm">
        <div>
          <p>Employee ID: {{ dialog?.rowData?.EmpID }}</p>
          <p>Name: {{ dialog?.rowData?.Wname }}</p>
        </div>
        <hr />
      </q-card-section>
      <q-card-section>
        <q-table
          flat
          title="Record List"
          dense
          :rows="dialog.filings"
          :columns="filingRequests"
          row-key="RecordNo"
          :filter="filter"
          :rows-per-page-options="[5, 10, 15, 20, 25, 30]"
          no-data-label="No Records available."
        >
          <template v-slot:top>
            <q-space />
            <q-input
              outlined
              dense
              debounce="300"
              class="col-xs-12 col-md-2 q-mr-md"
              v-model="filter"
              placeholder="Search"
            >
              <template v-slot:append>
                <q-icon name="search" />
              </template>
            </q-input>
          </template>

          <template v-slot:body-cell-dates="props">
            <q-td :props="props">
              {{
                props.row.typeOfFiling === "OBT"
                  ? newDateTimeForMonitoring(props.row.first_date) +
                    " | " +
                    (props.row.second_date === "1900-01-01 00:00:00.000" ||
                    props.row.second_date === "1900-01-01 00:00:00"
                      ? props.row.is_deleted == 1
                        ? "Cancelled"
                        : "No Arrival Date Set"
                      : newDateTimeForMonitoring(props.row.second_date))
                  : props.row.typeOfFiling === "LV" ||
                    props.row.typeOfFiling === "LTCONSIDERATION"
                  ? newDateForMonitoring(props.row.first_date) +
                    " | " +
                    newDateForMonitoring(props.row.second_date)
                  : newDateTimeForMonitoring(props.row.first_date) +
                    " | " +
                    newDateTimeForMonitoring(props.row.second_date)
              }}
            </q-td>
          </template>

          <template v-slot:body-cell-particulars="props">
            <q-td :props="props">
              {{
                props.row.particulars
                  ? truncateData(props.row.particulars, 24)
                  : "No Particulars"
              }}
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ props.row.particulars }}
              </q-tooltip>
            </q-td>
          </template>

          <template v-slot:body-cell-status="props">
            <q-td :props="props">
              <HRFIlingChip
                :status="props.row.is_deleted == 1 ? 99 : +props.row.status"
              />
            </q-td>
          </template>
        </q-table>
        <hr />
      </q-card-section>

      <q-card-actions align="right" class="q-mr-md">
        <q-btn
          dense
          label="Close"
          color="red"
          v-close-popup
          @click="() => (dialog.show = !dialog.show)"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
