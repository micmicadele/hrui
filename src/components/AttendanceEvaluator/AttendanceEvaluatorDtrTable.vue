<script setup>
import { computed } from "vue";
import { makeDateReadable, newDateTime } from "src/hooks/dateTimeFormatter";
import { formatDate } from "src/hooks/convertDateToDay";
import { styles } from "src/pages/Utility/AttendanceEvaluator/constants/colors";

const props = defineProps({
  rows: Array,
  cols: Array,
  currentTimeId: [String, Number],
  timeIdReason: String,
  timeIdOptions: Array,
});

const emit = defineEmits([
  "print",
  "select-row-action",
  "show-data",
  "update:currentTimeId",
  "update:timeIdReason",
  "filter-timeid",
  "show-confirm",
]);

const timeIdModel = computed({
  get: () => props.currentTimeId,
  set: (value) => emit("update:currentTimeId", value),
});

const editingOftimeIDReason = computed({
  get: () => props.timeIdReason,
  set: (value) => emit("update:timeIdReason", value),
});

const handleTimeIdFilter = (val, update, abort) => {
  emit("filter-timeid", { val, update, abort, type: "timeid" });
};
</script>

<template>
  <q-table
    class="text-subtitle1"
    dense
    :rows="rows"
    :columns="cols"
    :rows-per-page-options="[0, 0]"
    no-data-label="No Records Available."
  >
    <template #top>
      <q-btn
        v-if="rows.length > 0"
        dense
        flat
        icon="print"
        label="Print"
        color="primary"
        @click="emit('print')"
      >
        <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
          Print DTR
        </q-tooltip>
      </q-btn>
    </template>

    <template #body="props">
      <q-tr :props="props" :class="styles(props.row)">
        <q-td
          key="trdate"
          :props="props"
          @click="
            emit('select-row-action', { row: props.row, type: 'Remarks' })
          "
        >
          <div class="row">
            <div class="col-4 q-mx-sm">
              {{ formatDate(props.row.trdate) }}
            </div>
            <div
              v-if="props.row.Remarks !== null && props.row.Remarks !== ''"
              class="col-4"
            >
              <q-badge color="black">
                <q-icon name="chat_bubble" color="white" />
              </q-badge>
            </div>
          </div>
        </q-td>

        <q-td
          :props="props"
          key="in"
          @click="emit('select-row-action', { row: props.row, type: 'in1' })"
        >
          {{ props.row?.in1 ? newDateTime(props.row.in1) : "--:--" }}
        </q-td>
        <q-td
          key="out"
          :props="props"
          @click="emit('select-row-action', { row: props.row, type: 'out1' })"
        >
          {{ props.row?.out1 ? newDateTime(props.row.out1) : "--:--" }}
        </q-td>
        <q-td
          key="in2"
          :props="props"
          @click="emit('select-row-action', { row: props.row, type: 'in2' })"
        >
          {{ props.row?.in2 ? newDateTime(props.row.in2) : "--:--" }}
        </q-td>
        <q-td
          key="out2"
          :props="props"
          @click="emit('select-row-action', { row: props.row, type: 'out2' })"
        >
          {{ props.row?.out2 ? newDateTime(props.row.out2) : "--:--" }}
        </q-td>

        <q-td
          key="late"
          :props="props"
          :class="props.row?.late ? 'text-red' : 'text-black'"
        >
          {{ props.row?.late ? props.row.late + "m" : "-" }}
        </q-td>
        <q-td
          key="ut"
          :props="props"
          :class="props.row?.ut ? 'text-red' : 'text-black'"
        >
          {{ props.row?.ut ? props.row.ut + "m" : "-" }}
        </q-td>
        <q-td
          key="absent"
          :props="props"
          class="text-weight-bolder"
          :class="props.row?.absent ? 'text-red' : 'text-black'"
        >
          {{ props.row?.absent ? props.row.absent + "d" : "-" }}
        </q-td>
        <q-td>{{ props.row?.sus ? props.row.sus + "d" : "-" }}</q-td>

        <q-td
          v-if="props.row.ob != 0"
          key="ob"
          :props="props"
          @click="emit('show-data', { type: 'OB', data: props.row.obInfo })"
        >
          {{ props.row?.ob ? props.row.ob + "d" : "-" }}
        </q-td>
        <q-td v-else>{{ props.row?.ob ? props.row.ob + "d" : "-" }}</q-td>

        <q-td
          v-if="props.row.ot != 0"
          key="ot"
          :props="props"
          @click="emit('show-data', { type: 'OT', data: props.row.otInfo })"
        >
          {{ props.row?.ot ? props.row.ot + "m" : "-" }}
        </q-td>
        <q-td v-else>{{ props.row?.ot ? props.row.ot + "m" : "-" }}</q-td>

        <q-td key="otcode" :props="props">{{
          props.row?.otcode ? props.row.otcode : "-"
        }}</q-td>
        <q-td key="nd" :props="props">{{
          props.row?.nd ? props.row.nd + "m" : "-"
        }}</q-td>

        <q-td
          v-if="props.row.sl != 0"
          key="sl"
          :props="props"
          @click="emit('show-data', { type: 'SL', data: props.row.slInfo })"
        >
          {{ props.row?.sl ? props.row.sl + "d" : "-" }}
        </q-td>
        <q-td
          v-else-if="props.row.noSL == 1"
          @click="emit('show-data', { type: 'SL', data: props.row.slInfo })"
        >
          <q-avatar size="sm" color="warning" icon="warning" text-color="white">
            <q-tooltip> Exhausted SL </q-tooltip>
          </q-avatar>
        </q-td>
        <q-td v-else>{{ props.row?.sl ? props.row.sl + "d" : "-" }}</q-td>

        <q-td
          v-if="props.row.vl != 0"
          key="vl"
          :props="props"
          @click="emit('show-data', { type: 'VL', data: props.row.vlInfo })"
        >
          {{ props.row?.vl ? props.row.vl + "d" : "-" }}
        </q-td>
        <q-td
          v-else-if="props.row.noVL == 1"
          @click="emit('show-data', { type: 'VL', data: props.row.vlInfo })"
        >
          <q-avatar size="sm" color="warning" icon="warning" text-color="white">
            <q-tooltip> Exhausted VL </q-tooltip>
          </q-avatar>
        </q-td>
        <q-td v-else>{{ props.row?.vl ? props.row.vl + "d" : "-" }}</q-td>

        <q-td
          v-if="props.row.bl != 0"
          key="bl"
          :props="props"
          @click="emit('show-data', { type: 'BL', data: props.row.blInfo })"
        >
          {{ props.row?.bl ? props.row.bl + "d" : "-" }}
        </q-td>
        <q-td v-else>{{ props.row?.bl ? props.row.bl + "d" : "-" }}</q-td>

        <q-td
          v-if="props.row.pml != 0"
          key="pml"
          :props="props"
          @click="emit('show-data', { type: 'PML', data: props.row.pmlInfo })"
        >
          {{ props.row?.pml ? props.row.pml + "d" : "-" }}
        </q-td>
        <q-td v-else>{{ props.row?.pml ? props.row.pml + "d" : "-" }}</q-td>

        <q-td
          v-if="props.row.mcl != 0"
          key="mcl"
          :props="props"
          @click="emit('show-data', { type: 'MCL', data: props.row.mclInfo })"
        >
          {{ props.row?.mcl ? props.row.mcl + "d" : "-" }}
        </q-td>
        <q-td v-else>{{ props.row?.mcl ? props.row.mcl + "d" : "-" }}</q-td>

        <q-td
          v-if="props.row.el != 0"
          key="el"
          :props="props"
          @click="emit('show-data', { type: 'EL', data: props.row.elInfo })"
        >
          {{ props.row?.el ? props.row.el + "d" : "-" }}
        </q-td>
        <q-td
          v-else-if="props.row.noEL == 1"
          @click="emit('show-data', { type: 'EL', data: props.row.elInfo })"
        >
          <q-avatar size="sm" color="warning" icon="warning" text-color="white">
            <q-tooltip> Exhausted EL </q-tooltip>
          </q-avatar>
        </q-td>
        <q-td v-else>{{ props.row?.el ? props.row.el + "d" : "-" }}</q-td>

        <q-td
          v-if="props.row.wfh != 0"
          key="wfh"
          :props="props"
          @click="emit('show-data', { type: 'WFH', data: props.row.wfhInfo })"
        >
          {{ props.row?.wfh ? props.row.wfh + "d" : "-" }}
        </q-td>
        <q-td v-else>{{ props.row?.wfh ? props.row.wfh + "d" : "-" }}</q-td>

        <q-td key="timeid" :props="props">
          <q-badge color="positive">
            {{ props.row?.timeid ? props.row.timeid : "-" }}
          </q-badge>

          <q-popup-edit v-model="timeIdModel">
            {{ makeDateReadable(props.row.trdate) }}
            <q-select
              use-input
              label="Select Time ID"
              dense
              outlined
              class="col-xs-12 col-lg-2 q-ma-sm"
              :options="timeIdOptions"
              hide-selected
              fill-input
              v-model="timeIdModel"
              @filter="handleTimeIdFilter"
              option-label="label"
              option-value="value"
              emit-value
              map-options
            >
              <template #no-option>
                <q-item>
                  <q-item-section class="text-black">
                    No results
                  </q-item-section>
                </q-item>
              </template>
            </q-select>
            <q-input
              label="Reason"
              dense
              outlined
              class="col-xs-12 col-lg-2 q-ma-sm"
              v-model="editingOftimeIDReason"
              @update:model-value="(val) => console.log(val)"
            ></q-input>

            <q-btn
              flat
              label="Change"
              color="primary"
              @click="
                emit('show-confirm', { type: 'TimeIdIndi', row: props.row })
              "
            />
            <q-btn label="Cancel" color="primary" flat v-close-popup />
          </q-popup-edit>
        </q-td>
      </q-tr>
    </template>
  </q-table>
</template>
