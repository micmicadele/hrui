<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import NumberInputDialog from "src/components/CustomDialogs/NumberInputDialog.vue";
import { onMounted, reactive, ref, toRefs, watch } from "vue";
import { questionnaire_cols } from "./constants/columns";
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

const add_questionnaire = reactive({
  show: false,
  action: null,
  no: 1,
  icon: "add",
  title: "Add New Questionnaire?",
  label: "Save",
});

const newCol = (cols) => {
  return cols.filter((item) => item.name !== "action");
};

const getDistinctTypes = async () => {
  const response = await utilStore.getDistinctReportTypes();

  report_types.value = response;

  return;
};

const addQuestion = () => {
  if (add_questionnaire.no <= 0) {
    add_questionnaire.no = 1;
  }

  if (data.value?.body) {
    for (let i = 1; i <= add_questionnaire.no; i++) {
      const question_details = {
        id: null,
        row_key: makeid(4),
        order: data.value.body.length + 1,
        type: "",
        question: "",
        options: "",
        is_removable: true,
      };

      data.value.body.push(question_details);

      data.value.body = reArrangeArray(data.value.body);
    }
  }
};

const removeRow = () => {
  if (row_val.value) {
    data.value.body = data.value.body.filter(
      (val) => val.row_key !== row_val.value
    );
    data.value.body = reArrangeArray(data.value.body);
  }
};

const confirmAction = (data, type) => {
  row_val.value = data;

  switch (type) {
    case "remove":
      dialog.value.show = true;
      dialog.value.title = "Remove this row?";
      dialog.value.icon = "info";
      dialog.value.label = "Confirm";
      dialog.value.action = removeRow;
      break;
    case "save":
      dialog.value.show = true;
      dialog.value.title = "Save this schedule?";
      dialog.value.icon = "save";
      dialog.value.label = "Save";
      dialog.value.action = action;
      break;
    case "add":
      add_questionnaire.show = true;
      add_questionnaire.title = "Add question(s)?";
      add_questionnaire.icon = "add";
      add_questionnaire.label = "Save";
      add_questionnaire.action = addQuestion;
      break;
  }
};
const { draggedRow, onMutation, onDragStart, onDrop, onDragEnd } =
  useTableReorder(data.value, "row_key");

onMounted(async () => {
  loading.value = true;
  await getDistinctTypes();

  loading.value = false;
});

// v-mutation="onMutation"
//               draggable="true"
//               @dragstart="onDragStart(props.row)"
//               @dragover.prevent
//               @drop="onDrop(props.row)"
//               @dragend="onDragEnd"
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Questionnaire Details</p>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="Questionnaire Name"
          v-model="data['head'].name"
          lazy-rules
          :rules="[
            (val) =>
              (val && val.length > 0) || 'Questionnaire Name is Required',
          ]"
        />

        <q-input
          list="report_type"
          id="report_type"
          name="report_type"
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="Report Type"
          v-model="data['head'].report_type"
          aria-autocomplete="none"
        />
        <datalist id="report_type">
          <option
            v-for="types in report_types"
            :key="types.report_type"
            :value="types.report_type"
          ></option>
        </datalist>
      </div>
    </CardContainer>
    <CardContainer>
      <div>
        <q-table
          :dense="$q.screen.lt.md"
          flat
          :rows="data.body"
          :columns="questionnaire_cols"
          row-key="row_key"
          :rows-per-page-options="[0]"
          :loading="submitting"
        >
          <template v-slot:top>
            <q-space />

            <q-btn
              class="q-pr-md"
              dense
              flat
              icon="add"
              label="New"
              color="primary"
              @click="confirmAction(null, 'add')"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                New Question
              </q-tooltip>
            </q-btn>
          </template>

          <template v-slot:body-cell-order="props">
            <td>
              <q-avatar size="md" color="red" text-color="white">{{
                props.row.order
              }}</q-avatar>
            </td>
          </template>

          <template v-slot:body-cell-question="props">
            <q-td>
              <q-input
                outlined
                class="q-pa-sm"
                :label="`Question ${props.row.order}`"
                v-model="props.row.question"
                lazy-rules
                :rules="[
                  (val) => (val && val.length > 0) || `This Field is Required`,
                ]"
              />
            </q-td>
          </template>

          <template v-slot:body-cell-type="props">
            <q-td>
              <q-select
                outlined
                class="q-pa-sm"
                :options="[
                  { label: 'Text Input', value: 'text' },
                  { label: 'Radio Button', value: 'radio' },
                ]"
                label="Type"
                v-model="props.row.type"
                option-label="label"
                option-value="value"
                emit-value
                map-options
                @update:model-value="
                  () => {
                    props.row.options = '';
                  }
                "
              />
            </q-td>
          </template>

          <template v-slot:body-cell-options="props">
            <q-td>
              <q-select
                outlined
                class="q-pa-sm"
                :readonly="props.row.type == 'text'"
                :options="[
                  { label: 'Yes/No', value: 'Yes,No' },
                  { label: 'Rating (1 to 5)', value: '5,4,3,2,1' },
                ]"
                label="Options"
                v-model="props.row.options"
                option-label="label"
                option-value="value"
                emit-value
                map-options
              />
            </q-td>
          </template>

          <template v-slot:body-cell-action="props">
            <q-td>
              <q-btn
                :disable="props.row.is_removable == false"
                color="red"
                dense
                round
                flat
                :icon="props.row.is_removable == false ? 'remove' : 'cancel'"
                align="center"
                @click="confirmAction(props.row.row_key, 'remove')"
              >
                <q-tooltip
                  content-class="bg-grey-9 text-white"
                  :offset="[5, 5]"
                >
                  {{
                    props.row.is_removable == false
                      ? "Can`t Remove existing question"
                      : "Remove"
                  }}
                </q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </div>
      <div class="q-mt-md" align="right">
        <q-btn
          :disable="data.body?.length == 0"
          :label="'Save'"
          :icon="'save'"
          color="primary"
          @click="confirmAction(null, 'save')"
          :loading="submitting"
        >
          <q-tooltip
            v-if="data.body?.length == 0"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            Please add a question to be able to save this data.
          </q-tooltip></q-btn
        >
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
    <NumberInputDialog :dialog="add_questionnaire" />
  </q-form>
</template>
