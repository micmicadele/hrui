<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { ref, toRefs, onMounted, reactive } from "vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { makeid } from "src/hooks/utilities";
import { useQuasar } from "quasar";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
import DepartmentSelector from "src/components/Selectors/DepartmentSelector.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const $q = useQuasar();
const rowName = ref("");
const options = ref([]);
const employees = ref([]);
const utilityStore = useUtilityStore();
const loading = ref(false);
const curr_row = ref(null);

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  isSubmitting: Boolean,
});

const { data, action, dialog, isSubmitting } = toRefs(props);

const getDetails = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};

//remove row from list
const removeRow = async () => {
  data.value.rows = await data.value.rows.filter((obj) => {
    return obj.row !== curr_row.value;
  });
};

const showDialog = (row = null, type) => {
  dialog.value.show = true;
  curr_row.value = row;

  switch (type) {
    case "save":
      dialog.value.icon = "save";
      dialog.value.title = "Are you sure you want to save this data?";
      dialog.value.action = action;
      break;
    case "remove_row":
      dialog.value.icon = "delete";
      dialog.value.title = "Are you sure you want to remove this row?";
      dialog.value.action = removeRow;
      break;
  }
};

onMounted(async () => {
  employees.value = await getDetails();
  options.value = await employees.value;
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Set Organizational Chart</p>
      <div class="row">
        <q-input
          class="col-12 q-pa-md"
          outlined
          type="text"
          label="Organization Name"
          v-model="data.org_name"
        >
        </q-input>
      </div>
      <div class="row">
        <BranchSelector
          :data="data"
          :isRange="false"
          :css="
            data.Branches == 'Eternal Gardens - Head Office'
              ? 'col-xs-12 col-md-6'
              : 'col-12'
          "
        />
        <DepartmentSelector
          v-if="
            data.Branches == 'Eternal Gardens - Head Office' &&
            data.Branches != ''
          "
          :data="data"
          :css="'col-xs-12 col-md-6'"
        />
      </div>

      <div align="right">
        <q-btn
          class="q-mx-md q-my-md q-py-sm"
          icon="save"
          label="Save"
          color="primary"
          @click="showDialog(null, 'save')"
          :loading="isSubmitting"
        />
      </div>
    </CardContainer>

    <FormDialog :dialog="dialog" />
  </q-form>
  <LoadingComponent :isLoading="!loading" />
</template>

<style scoped>
.hint {
  margin-left: 24px;
  font-size: 12px;
  color: #666;
  margin-top: 0px;
}
</style>
