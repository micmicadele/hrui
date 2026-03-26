<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, reactive, toRefs } from "vue";
import { extracted_employees } from "./constants/columns";
import { useNonReportingStore } from "src/stores/Employee/NonReporting/non-reporting-store";
import { SessionStorage } from "quasar";

const props = defineProps({
  formData: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { formData, action, dialog, submitting } = toRefs(props);

const { extractNonReporting } = useNonReportingStore();
const currUser = SessionStorage.getItem("auth-store");

const data = reactive({
  rows: [],
});

const params = reactive({
  filter: "",
  loading: false,
});

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const fetchData = async () => {
  params.loading = true;
  try {
    const response = await extractNonReporting({ UserID: currUser });
    console.log(response);
    data.rows = response;
  } catch (error) {
    data.rows = [];
  }

  params.loading = false;
  return;
};

onMounted(async () => {
  await fetchData();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Non Reporting Form</p>
      <div class="row"></div>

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

    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.rows"
      :columns="extracted_employees"
      :filter="params.filter"
      row-key="empid"
      :loading="params.loading"
      :rows-per-page-options="[10, 20, 30, 40]"
      no-data-label="No Extracted Data Available."
    >
      <template v-slot:top>
        <q-space />
        <q-input
          outlined
          borderless
          dense
          debounce="300"
          v-model="params.filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>
    </q-table>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
