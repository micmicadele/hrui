<script setup>
import { computed } from "vue";
import { makeDateReadable, shortenDate } from "src/hooks/dateTimeFormatter";
import { obCols } from "src/pages/Utility/AttendanceEvaluator/constants/columns";

const props = defineProps({
  editLogs: Boolean,
  pending: Boolean,
  editTable: Boolean,
  editRemarks: Boolean,
  confirm: Boolean,
  extractType: String,
  selectedRow: Object,
  editingOfDateTime: String,
  subOBRows: Array,
  subRows: Array,
  subCols: Array,
  inputedRange: String,
  timeIdRange: [Object, String],
  currentTimeId: [String, Number],
  timeIdOptions: Array,
  selectedBranch: [String, Number],
  selectedMonth: Object,
  leaveData: Array,
  fileColumns: Array,
  colSel: String,
  remarksValue: String,
  editType: String,
});

const emit = defineEmits([
  "update:editLogs",
  "update:pending",
  "update:editTable",
  "update:editRemarks",
  "update:confirm",
  "update:editingOfDateTime",
  "update:inputedRange",
  "update:timeIdRange",
  "update:currentTimeId",
  "update:remarksValue",
  "show-confirm",
  "get-range",
  "filter-timeid",
  "finalize-dtr",
  "save-remarks",
  "update-timeid-range",
  "update-log",
  "update-timeid-single",
]);

const editLogsModel = computed({
  get: () => props.editLogs,
  set: (value) => emit("update:editLogs", value),
});

const pendingModel = computed({
  get: () => props.pending,
  set: (value) => emit("update:pending", value),
});

const editTableModel = computed({
  get: () => props.editTable,
  set: (value) => emit("update:editTable", value),
});

const editRemarksModel = computed({
  get: () => props.editRemarks,
  set: (value) => emit("update:editRemarks", value),
});

const confirmModel = computed({
  get: () => props.confirm,
  set: (value) => emit("update:confirm", value),
});

const editingOfDateTimeModel = computed({
  get: () => props.editingOfDateTime,
  set: (value) => emit("update:editingOfDateTime", value),
});

const inputedRangeModel = computed({
  get: () => props.inputedRange,
  set: (value) => emit("update:inputedRange", value),
});

const timeIdRangeModel = computed({
  get: () => props.timeIdRange,
  set: (value) => emit("update:timeIdRange", value),
});

const currentTimeIdModel = computed({
  get: () => props.currentTimeId,
  set: (value) => emit("update:currentTimeId", value),
});

const remarksValueModel = computed({
  get: () => props.remarksValue,
  set: (value) => emit("update:remarksValue", value),
});
</script>

<template>
  <q-dialog v-model="editLogsModel">
    <q-card style="width: 100%">
      <div class="row q-pa-sm">
        <div class="col-12 q-pa-md text-bold">
          Editing of Log for {{ makeDateReadable(selectedRow?.trdate) }}
        </div>
        <div class="col-12 q-pa-md">
          <q-input
            outline
            :label="'Date and Time'"
            v-model="editingOfDateTimeModel"
          >
            <template #prepend>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date
                    v-model="editingOfDateTimeModel"
                    mask="YYYY-MM-DD HH:mm"
                  >
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>

            <template #append>
              <q-icon name="access_time" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-time
                    v-model="editingOfDateTimeModel"
                    mask="YYYY-MM-DD HH:mm"
                  >
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-time>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>
      </div>
      <div class="q-pa-lg" align="right">
        <q-btn
          label="Update Log"
          color="primary"
          @click="emit('show-confirm', { type: 'TimeLogs' })"
        />
      </div>
    </q-card>
  </q-dialog>

  <q-dialog v-model="pendingModel">
    <q-card style="width: 100%">
      <q-card-section
        v-if="extractType == 'OB'"
        class="q-pa-lg"
        style="font-weight: bold"
      >
        <div class="row">
          Pending {{ extractType }}
          <q-table
            class="col-md-12 col-xs-12 q-mt-sm q-mb-md"
            :rows="subOBRows"
            :columns="obCols"
          />
          Unedited {{ extractType }}
          <q-table
            class="col-md-12 col-xs-12 q-mt-sm"
            :rows="subRows"
            :columns="subCols"
          />
        </div>
        <q-card-actions align="right">
          <q-btn flat label="OK" color="primary" v-close-popup />
        </q-card-actions>
      </q-card-section>

      <q-card-section
        v-if="
          extractType != 'OB' &&
          extractType != 'TID' &&
          extractType != 'Finalize' &&
          extractType != 'Logs'
        "
        class="q-pa-lg"
        style="font-weight: bold"
      >
        Pending {{ extractType }}
        <q-table :rows="subRows" :columns="subCols" />
        <q-card-actions align="right">
          <q-btn flat label="OK" color="primary" v-close-popup />
        </q-card-actions>
      </q-card-section>

      <q-card-section
        v-else-if="extractType == 'TID'"
        class="q-pa-md"
        style="font-weight: bold"
      >
        <div class="q-px-sm">Change Time ID Details</div>
        <div>
          <q-input
            outlined
            label="Select Date Range"
            dense
            v-model="inputedRangeModel"
            class="col-xs-12 col-lg-2 q-ma-sm"
          >
            <template #append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy
                  cover
                  transition-show="scale"
                  transition-hide="scale"
                >
                  <q-date
                    v-model="timeIdRangeModel"
                    @update:model-value="emit('get-range')"
                    range
                  >
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
          <q-select
            use-input
            label="Select Time ID"
            dense
            outlined
            class="col-xs-12 col-lg-2 q-ma-sm"
            :options="timeIdOptions"
            hide-selected
            fill-input
            v-model="currentTimeIdModel"
            @filter="
              (val, update, abort) =>
                emit('filter-timeid', { val, update, abort, type: 'timeid' })
            "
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
          <q-btn
            flat
            label="Change"
            color="primary"
            @click="emit('show-confirm', { type: 'BatchTimeId' })"
          />
        </div>
      </q-card-section>

      <q-card-section
        v-else-if="extractType == 'Finalize'"
        class="q-pa-md"
        style="font-weight: bold"
      >
        <div class="q-pa-sm">
          Are you sure you want to finalize the DTR of
          {{ selectedBranch }} for {{ selectedMonth?.label }}?
        </div>
        <div align="right">
          <q-btn
            flat
            label="Cancel"
            color="red"
            @click="pendingModel = false"
          />
          <q-btn
            flat
            label="Finalize"
            color="primary"
            @click="emit('finalize-dtr')"
          />
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>

  <q-dialog v-model="editTableModel">
    <q-card style="max-width: 100%">
      <q-card-section>
        Filed {{ colSel }}
        <q-table hide-bottom :rows="leaveData" :columns="fileColumns" />
      </q-card-section>
    </q-card>
  </q-dialog>

  <q-dialog v-model="editRemarksModel">
    <q-card style="width: 100%">
      <div class="q-px-md q-pt-md q-mx-md text-bold">
        Remarks for {{ makeDateReadable(selectedRow?.trdate) }}
      </div>
      <q-card-section>
        <q-input
          outlined
          type="text"
          class="col-xs-12 col-md-6 q-py-md q-px-md q-pb-md"
          label="Remarks"
          v-model="remarksValueModel"
        />
        <div align="right">
          <q-btn
            :label="
              selectedRow?.Remarks == '' || selectedRow?.Remarks == null
                ? 'Save'
                : 'Update'
            "
            @click="emit('show-confirm', { type: 'Remarks' })"
            color="primary"
          />
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>

  <q-dialog v-model="confirmModel" persistent>
    <q-card v-if="editType == 'Remarks'">
      <q-card-section class="row items-center">
        <q-avatar icon="help" color="primary" text-color="white" />
        <span class="q-ml-sm">Are you sure you want to update remarks ?.</span>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Cancel" color="red" v-close-popup />
        <q-btn
          flat
          label="Confirm"
          color="primary"
          v-close-popup
          @click="emit('save-remarks')"
        />
      </q-card-actions>
    </q-card>

    <q-card v-if="editType == 'BatchTimeId'">
      <q-card-section class="row items-center">
        <q-avatar icon="help" color="primary" text-color="white" />
        <span class="q-ml-sm">
          Are you sure you want to update all time ID in range of
          {{
            "(" +
            shortenDate(timeIdRange?.from) +
            ") To (" +
            shortenDate(timeIdRange?.to) +
            ")"
          }}
          ?.
        </span>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Cancel" color="red" v-close-popup />
        <q-btn
          flat
          label="Confirm"
          color="primary"
          v-close-popup
          @click="emit('update-timeid-range')"
        />
      </q-card-actions>
    </q-card>

    <q-card v-if="editType == 'TimeLogs'">
      <q-card-section class="row items-center">
        <q-avatar icon="help" color="primary" text-color="white" />
        <span class="q-ml-sm"
          >Are you sure you want to update time logs ?.</span
        >
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Cancel" color="red" v-close-popup />
        <q-btn
          flat
          label="Confirm"
          color="primary"
          v-close-popup
          @click="emit('update-log')"
        />
      </q-card-actions>
    </q-card>

    <q-card v-if="editType == 'TimeIdIndi'">
      <q-card-section class="row items-center">
        <q-avatar icon="help" color="primary" text-color="white" />
        <span class="q-ml-sm">Are you sure you want to update time ID ?.</span>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Cancel" color="red" v-close-popup />
        <q-btn
          flat
          label="Confirm"
          color="primary"
          v-close-popup
          @click="emit('update-timeid-single')"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
