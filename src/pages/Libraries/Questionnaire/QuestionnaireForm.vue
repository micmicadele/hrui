<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, reactive, ref, toRefs, watch } from "vue";
import { questionnaire_cols, } from "./constants/columns";
import { makeid, reArrangeArray } from "src/hooks/utilities";
import { useQuasar } from "quasar";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { useTableReorder } from "src/hooks/draggableTable";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const $q = useQuasar();
const utilStore = useUtilityStore();
const loading = ref(false);
const row_val = ref(null);
const report_types = ref([]);

const getDistinctTypes = async () => {
  const response = await utilStore.getDistinctReportTypes();

  report_types.value = response;

  return;
};

const addQuestion = () => {

  if (data.value?.body) {
    const question_details = {
      row_key: makeid(4),
      order: data.value.body.length + 1,
      type: `bing_${data.value.body.length}`,
      question: '',
      options: '',
    };

    data.value.body.push(question_details);

    data.value.body = reArrangeArray(data.value.body);

  }

};

const removeRow = () => {
  if (row_val.value) {
    data.value.body = data.value.body.filter((val) => val.row_key !== row_val.value);
    data.value.body = reArrangeArray(data.value.body);
  }
};

const confirmAction = (data, type) => {

  row_val.value = data;
  dialog.value.show = true;

  switch (type) {
    case 'remove':
      dialog.value.title = 'Remove this row?';
      dialog.value.icon = 'info';
      dialog.value.label = 'Confirm';
      dialog.value.action = removeRow;
      break;
    case 'save':
      dialog.value.title = 'Save this schedule?';
      dialog.value.icon = 'save';
      dialog.value.label = 'Save';
      dialog.value.action = action;
      break;
    case 'add':
      dialog.value.title = 'Add another question?';
      dialog.value.icon = 'add';
      dialog.value.label = 'Save';
      dialog.value.action = addQuestion;
      break;
  }

};
const {
  draggedRow,
  onMutation,
  onDragStart,
  onDrop,
  onDragEnd,
} = useTableReorder(data.value, reArrangeArray, 'row_key');

onMounted(async () => {
  loading.value = true;
  await getDistinctTypes();

  loading.value = false;
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Questionnaire Details</p>
      <div class="row">

        <q-input outlined class="col-xs-12 col-md-6 q-pa-md" label="Questionnaire Name" v-model="data['head'].name"
          lazy-rules :rules="[(val) => (val && val.length > 0) || 'Questionnaire Name is Required']" />

        <q-input list='report_type' id='report_type' name='report_type' outlined class="col-xs-12 col-md-6 q-pa-md"
          label="Report Type" v-model="data['head'].report_type" />
        <datalist id='report_type'>
          <option v-for="types in report_types" :key="types.index" :value='types.report_type'></option>
        </datalist>
      </div>

    </CardContainer>
    <CardContainer>
      <div>
        <q-table :dense="$q.screen.lt.md" flat :rows="data.body" :columns="questionnaire_cols" row-key="row_key"
          :rows-per-page-options="[0]" :loading="submitting">

          <template v-slot:top>
            <q-space />

            <q-btn class="q-pr-md" dense flat icon="add" label="New" color="primary"
              @click="confirmAction(null, 'add')">
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                New Question
              </q-tooltip>
            </q-btn>
          </template>

          <template #body-cell="props">
            <td v-mutation="onMutation" :class="`order-${props.row.order}`" draggable="true"
              @dragstart="onDragStart(props.row)" @dragover.prevent @drop="onDrop(props.row)" @dragend="onDragEnd">
              {{ props.row[props.col.name] }}
            </td>
          </template>

          <template v-slot:body-cell-action="props">
            <q-td>
              <q-btn color="red" dense round flat icon="remove" align="center"
                @click="confirmAction(props.row.row_key, 'remove')">
                <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                  Remove
                </q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </div>
      <div class="q-mt-md" align="right">
        <q-btn :disable="data.body?.length == 0" :label="'Save'" :icon="'save'" color="primary"
          @click="confirmAction(null, 'save')" :loading="submitting">
          <q-tooltip v-if="data.body?.length == 0" content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Please add a question to be able to save this data.
          </q-tooltip></q-btn>
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
