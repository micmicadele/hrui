<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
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
const type_val = ref(null);
const report_types = ref([]);

const add_questionnaire = reactive({
  show: false,
  action: null,
  no: 1,
  icon: "add",
  title: "Add New Questionnaire?",
  label: "Save",
});

const getDistinctTypes = async () => {
  const response = await utilStore.getDistinctReportTypes();

  report_types.value = response;

  return;
};

const addQuestion = (subcategoryId = null, qtype) => {
  if (add_questionnaire.no <= 0) {
    add_questionnaire.no = 1;
  }

  if (data.value?.body) {
    if (qtype == "add-question") {
      for (let i = 1; i <= add_questionnaire.no; i++) {
        const question_details = {
          id: null,
          row_key: makeid(4),
          order: data.value.body.length + 1,
          type: "",
          qType: "1",
          question: "",
          options: "",
          sub_questions: [],
          subcategoryId: subcategoryId,
        };

        data.value.body.push(question_details);
        data.value.body = reArrangeArray(data.value.body);
      }
    } else {
      const index = data.value.body.findIndex(
        (val) => val.row_key === row_val.value
      );

      if (index !== -1) {
        const question_details = {
          id: null,
          row_key: makeid(4),
          order: data.value.body[index]["sub_questions"].length + 1,
          type: "",
          qType: "3",
          question: "",
          options: "",
          sub_questions: [],
          subcategoryId: row_val.value,
        };

        data.value.body[index]["sub_questions"].push(question_details);
        data.value.body[index]["sub_questions"] = reArrangeArray(
          data.value.body[index]["sub_questions"]
        );
      }
    }
  }
};

const addSubcategory = () => {
  const subcategory_details = {
    id: null,
    row_key: makeid(4),
    order: data.value.body.length + 1,
    type: "",
    qType: "2",
    question: "",
    options: "",
    sub_questions: [],
    subcategoryId: null,
  };

  data.value.body.push(subcategory_details);
  data.value.body = reArrangeArray(data.value.body);
};

const removeRow = () => {
  if (row_val.value) {
    if (type_val.value == "remove-main") {
      data.value.body = data.value.body.filter(
        (val) => val.row_key !== row_val.value
      );

      data.value.body = reArrangeArray(data.value.body);
    } else {
      //
      const index = data.value.body.findIndex(
        (val) => val.row_key === row_val.value.subcategoryId
      );
      console.log(index);
      if (index !== -1) {
        // Alter the item at the found index
        data.value.body[index]["sub_questions"] = data.value.body[index][
          "sub_questions"
        ].filter((val) => val.row_key !== row_val.value.row_key);

        console.log(data.value.body[index]["sub_questions"]);

        data.value.body[index]["sub_questions"] = reArrangeArray(
          data.value.body[index]["sub_questions"]
        );
      }
    }
  }
};

const confirmAction = (data, type) => {
  row_val.value = data;
  type_val.value = type;
  switch (type) {
    case "remove-main":
      dialog.value.show = true;
      dialog.value.title = "Remove this question?";
      dialog.value.icon = "info";
      dialog.value.label = "Confirm";
      dialog.value.action = removeRow;
      break;
    case "remove-sub":
      dialog.value.show = true;
      dialog.value.title = "Remove this question?";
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
    case "add-question":
      addQuestion(data, type);
      break;
    case "add-sub-question":
      addQuestion(data, type);
      break;
    case "add-subcategory":
      addSubcategory();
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
              label="New Question"
              color="primary"
              @click="confirmAction('main', 'add-question')"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                New Question
              </q-tooltip>
            </q-btn>
            <q-btn
              class="q-pr-md"
              dense
              flat
              icon="add"
              label="New Subcategory"
              color="primary"
              @click="confirmAction(null, 'add-subcategory')"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                New Subcategory
              </q-tooltip>
            </q-btn>
          </template>

          <template v-slot:body="props">
            <!-- SUB QUESTION -->
            <template v-if="props.row.qType == '2'">
              <q-tr>
                <q-td>
                  <q-avatar size="md" color="red" text-color="white">{{
                    props.row.order
                  }}</q-avatar></q-td
                >
                <q-td colspan="3">
                  <q-input
                    outlined
                    class="q-pa-sm"
                    :label="`Subcategory`"
                    v-model="props.row.question"
                  >
                    <template v-slot:append>
                      <q-btn
                        icon="add"
                        @click="
                          confirmAction(props.row.row_key, 'add-sub-question')
                        "
                        label="Add Question"
                        color="primary"
                      />
                    </template>
                  </q-input>
                </q-td>
                <q-td>
                  <q-btn
                    color="red"
                    dense
                    round
                    flat
                    icon="remove"
                    align="center"
                    @click="confirmAction(props.row.row_key, 'remove-main')"
                  >
                    <q-tooltip
                      content-class="bg-grey-9 text-white"
                      :offset="[5, 5]"
                    >
                      {{ "Remove" }}
                    </q-tooltip>
                  </q-btn>
                </q-td>
              </q-tr>
              <!-- START SUBQUESTION TABLE -->
              <q-tr v-if="props.row.sub_questions?.length > 0">
                <q-td colspan="5">
                  <q-table
                    :dense="$q.screen.lt.md"
                    flat
                    :title="`${props.row.question}`"
                    :rows="props.row.sub_questions"
                    :columns="questionnaire_cols"
                    row-key="row_key"
                    :rows-per-page-options="[]"
                    hide-bottom
                    :loading="submitting"
                  >
                    <template v-slot:body="props">
                      <q-tr>
                        <q-td>
                          <q-avatar size="md" color="blue" text-color="white">
                            {{
                              String.fromCharCode(64 + props.row.order)
                            }}</q-avatar
                          >
                        </q-td>
                        <q-td>
                          <q-input
                            outlined
                            class="q-pa-sm"
                            :label="`Question ${String.fromCharCode(
                              64 + props.row.order
                            )}`"
                            v-model="props.row.question"
                            lazy-rules
                            :rules="[
                              (val) =>
                                (val && val.length > 0) ||
                                `This Field is Required`,
                            ]"
                          />
                        </q-td>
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
                        /></q-td>
                        <q-td>
                          <q-select
                            outlined
                            class="q-pa-sm"
                            :readonly="props.row.type == 'text'"
                            :options="[
                              { label: 'Yes/No', value: 'Yes,No' },
                              { label: 'Rating (1 to 3)', value: '3,2,1' },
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
                        <q-td>
                          <q-btn
                            color="red"
                            dense
                            round
                            flat
                            icon="remove"
                            align="center"
                            @click="confirmAction(props.row, 'remove-sub')"
                          >
                            <q-tooltip
                              content-class="bg-grey-9 text-white"
                              :offset="[5, 5]"
                            >
                              {{ "Remove" }}
                            </q-tooltip>
                          </q-btn>
                        </q-td>
                      </q-tr></template
                    ></q-table
                  ></q-td
                >
                <!-- END SUB QUESTIONS TABLE -->
              </q-tr>
            </template>
            <!-- MAIN QUESTION -->
            <template v-else>
              <q-tr>
                <q-td>
                  <q-avatar size="md" color="red" text-color="white">{{
                    props.row.order
                  }}</q-avatar>
                </q-td>
                <q-td>
                  <q-input
                    outlined
                    class="q-pa-sm"
                    :label="`Question ${props.row.order}`"
                    v-model="props.row.question"
                    lazy-rules
                    :rules="[
                      (val) =>
                        (val && val.length > 0) || `This Field is Required`,
                    ]"
                  />
                </q-td>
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
                /></q-td>
                <q-td>
                  <q-select
                    outlined
                    class="q-pa-sm"
                    :readonly="props.row.type == 'text'"
                    :options="[
                      { label: 'Yes/No', value: 'Yes,No' },
                      { label: 'Rating (1 to 3)', value: '3,2,1' },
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
                <q-td>
                  <q-btn
                    color="red"
                    dense
                    round
                    flat
                    icon="remove"
                    align="center"
                    @click="confirmAction(props.row.row_key, 'remove-main')"
                  >
                    <q-tooltip
                      content-class="bg-grey-9 text-white"
                      :offset="[5, 5]"
                    >
                      {{ "Remove" }}
                    </q-tooltip>
                  </q-btn>
                </q-td>
              </q-tr></template
            >
          </template>
        </q-table>
      </div>
      <div align="right">
        <q-btn
          v-if="
            (data.can_edit == true && data.state == 'editing') ||
            data.state == 'adding'
          "
          class="q-mt-md"
          color="primary"
          label="Save Questionnaire"
          icon="save"
          @click="confirmAction(null, 'save')"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Save Questionnaire
          </q-tooltip>
        </q-btn>
      </div>
    </CardContainer></q-form
  >
  <FormDialog :dialog />
</template>
