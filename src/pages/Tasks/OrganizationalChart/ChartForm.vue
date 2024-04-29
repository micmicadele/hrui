<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/FormDialog.vue";
import { ref, toRefs, onMounted, watch, reactive } from "vue";
import { formOptions } from "./constants/options";
import { useUtilityStore } from "src/stores/Others/Utilities/utility-store";
import { useQuasar } from "quasar";
import { makeid } from "src/hooks/dataManipulation";
import LoadingComponent from "src/components/LoadingComponent.vue";

const signStore = useSignatoryProfilingStore();
const $q = useQuasar();
const utilityStore = useUtilityStore();
const fieldName = ref("");
const pageLoaded = ref(true);
const isHidden = ref({
  field: true,
  addBtn: false,
});

const employees = reactive({
  isFetched: false,
  employeeOptions: [],
  employees: [],
});

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  isSubmitting: Boolean,
});

const { data, action, dialog, isSubmitting } = toRefs(props);

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getEmployees = async () => {
  pageLoaded.value = false;
  employees.employees = await utilityStore.getActiveEmployees();
  employees.employeeOptions = await employees.employees;
  employees.isFetched = true;
  pageLoaded.value = true;
};

const handleInput = () => {
  fieldName.value = fieldName.value
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const handleRemoveFieldOnClick = async (no) => {
  data.value.signatories = await data.value.signatories.filter((obj) => {
    return obj.no !== no;
  });

  isHidden.value.addBtn = true;
};

const handleAddFieldOnClick = async () => {
  isHidden.value.field = true;
  isHidden.value.addBtn = false;
  fieldName.value = "";
};

const handleFieldOnSelect = async (row) => {
  if (isHidden.value.addBtn == false && isHidden.value.field == false) {
    isHidden.value.addBtn = !isHidden.value.addBtn;
  }

  row.position = row.signatory.Positn;
};

const handleAddFieldNameOnClick = async () => {
  if (fieldName.value !== `` || fieldName.value !== "Prepared By") {
    data.value.signatories.push({
      no: makeid(3),
      signatoryfield: fieldName.value,
    });

    isHidden.value.field = false;
  } else {
    $q.notify({
      type: "negative",
      message: `Field Name is required.`,
    });
  }
};

const handlePrintingFormOnSelect = async () => {
  pageLoaded.value = false;
  data.value.signatories = [];

  const response = await signStore.getSignatoryById(
    data.value.brcode,
    data.value.printingform
  );

  if (response.data) {
    const { printingform } = response.data;
    console.log(response.data);
    data.value.printingform = printingform ?? data.value.printingform;
    data.value.signatories = response.data.map((sign) => ({
      no: makeid(3),
      ...sign,
    }));
  }
  isHidden.value.field = true;
  pageLoaded.value = true;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    employees.employees = employees.employeeOptions.filter(
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};
onMounted(async () => {
  await getEmployees();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">{{ data.printingform }} Signatory</p>
      <div class="row justify-center">
        <q-select
          outlined
          class="q-py-md q-mx-md col-sm-12 col-md-8"
          :options="formOptions"
          label="Printing Form"
          v-model="data.printingform"
          option-label="form"
          option-value="form"
          @update:model-value="handlePrintingFormOnSelect"
          emit-value
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Printing Form is Required',
          ]"
        />
      </div>
      <hr class="q-mx-md" />
      <div class="row" align="right">
        <q-btn
          label="Add Signatory"
          v-show="isHidden.addBtn"
          class="q-mx-md q-my-md q-py-md"
          icon="add"
          color="black"
          @click="handleAddFieldOnClick"
        />
      </div>
      <div class="row justify-center">
        <div class="col" v-for="row in data.signatories" :key="row.no">
          <q-select
            use-input
            outlined
            :class="{
              'q-py-md': true,
              'q-mx-md': true,
            }"
            :readonly="
              row.signatoryfield == `Prepared By` ||
              row.signatoryfield == `Prepare By`
            "
            :options="employees.employees"
            hide-selected
            fill-input
            :label="row.signatoryfield"
            v-model="row.signatory"
            @update:modelValue="handleFieldOnSelect(row)"
            @filter="filterFn"
            option-label="wname"
            option-value="obj"
            emit-value
            map-options
          >
            <template v-slot:after>
              <q-btn
                class="text-black"
                flat
                round
                dense
                size="18px"
                icon="close"
                @click.stop="handleRemoveFieldOnClick(row.no)"
              >
                <q-tooltip>Remove</q-tooltip>
              </q-btn>
            </template>

            <template v-slot:no-option>
              <q-item>
                <q-item-section class="text-black"> No results </q-item-section>
              </q-item>
            </template>
          </q-select>
          <div class="hint">
            {{ row.position }}
          </div>
        </div>
        <q-input
          outlined
          label="Add Field Name"
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          v-show="isHidden.field"
          v-model="fieldName"
          @change="handleInput"
        >
          <template v-slot:after>
            <q-btn
              flat
              round
              dense
              size="18px"
              icon="add"
              class="text-black"
              @click.stop="handleAddFieldNameOnClick"
            >
              <q-tooltip>Enter</q-tooltip>
            </q-btn>
          </template></q-input
        >
      </div>

      <hr />
      <div align="right">
        <q-btn
          class="q-mx-md q-my-md q-py-sm"
          icon="save"
          label="Save"
          color="black"
          @click="showDialog"
          :loading="isSubmitting"
        />
      </div>
    </CardContainer>

    <FormDialog :dialog="dialog" />
  </q-form>
  <LoadingComponent :isLoading="!pageLoaded" />
</template>

<style scoped>
.hint {
  margin-left: 24px;
  font-size: 12px;
  color: #666;
  margin-top: 0px;
}
</style>
