<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import { premiums } from "./constants/columns";
import { makeid } from "src/hooks/utilities";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const removeRow = async (curr_row) => {
  data.value[data.value.type] = await data.value[data.value.type].filter(
    (obj) => {
      return obj.SConID !== curr_row;
    }
  );
};

const addRow = () => {
  const idKey = data.value.type === "SSS" ? "SConID" : "uid";

  data.value[data.value.type].push(
    form_Col[data.value.type].reduce((obj, key) => {
      obj[idKey] = makeid(4, "numbers");
      obj[key] = 0;
      return obj;
    }, {})
  );
};

const form_Col = {
  SSS: ["Range1", "Range2", "MSC", "ERCon", "EECon", "PremTotal", "ERec"],
  MPF: ["range1", "range2", "er", "ee"],
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">{{ data.type }} Information</p>
      <div class="row">
        <q-table
          class="col-12 q-pa-md"
          flat
          dense
          :rows="data[data.type]"
          :columns="premiums[data.type]"
          row-key="no"
          :rows-per-page-options="[0]"
          no-data-label="No data yet."
        >
          <template v-slot:bottom>
            <q-btn
              class="q-pb-md"
              dense
              flat
              icon="add"
              label="New"
              color="primary"
              @click="addRow"
            />
          </template>
          <template
            v-for="field in form_Col[data.type]"
            v-slot:[`body-cell-${field}`]="props"
            :key="field"
          >
            <q-td>
              <q-input
                outlined
                type="number"
                step="any"
                class="q-pa-sm"
                v-model="props.row[field]"
                lazy-rules
                :rules="[
                  (val) => (val && val.length > 0) || `This Field is Required`,
                ]"
              />
            </q-td>
          </template>
          <template v-slot:body-cell-action="props">
            <q-td>
              <q-btn
                color="red"
                dense
                round
                flat
                icon="remove"
                align="center"
                @click="removeRow(props.row.SConID)"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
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
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
