<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useQuestionnaireStore } from "src/stores/Libraries/Questionnaire/questionnaire-store";
import ChipStatus from "./components/ChipStatus.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const questionnaireStore = useQuestionnaireStore();
const link = redirect();
const row_val = ref(null);

const getDetails = async () => {
  const response = await questionnaireStore.getAllQuestionnaires();
  return response;
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Data?",
  label: "Save",
});

const showDialog = (data, type) => {

  row_val.value = data;

  switch (type) {
    case 'edit':
      dialog.action = editPage;
      dialog.icon = 'edit';
      dialog.title = 'Edit this questionnaire?';
      dialog.label = 'Go';
      break;
    case 'change-status':
      dialog.action = changeStatus;
      dialog.icon = 'change_circle';
      dialog.title = 'Change this questionnaire`s status?';
      dialog.label = 'Confirm';
      break;
  }

  dialog.show = true;
};

const changeStatus = async () => {
  loading.value = true;

  try {
    const response = await questionnaireStore.changeQuestionnaireStatus(row_val.value);

    const index = rows.value.findIndex((data) => data.head_uid == row_val.value);

    rows.value[index]["status"] = rows.value[index]["status"] == 1 ? 0 : 1;

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  loading.value = false;
};

const editPage = () => {
  link.edit_page(row_val.value);
};

onMounted(async () => {
  rows.value = await getDetails();
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table :dense="$q.screen.lt.md" :rows="rows" :columns="columns" row-key="head_uid" :filter="filter"
      :loading="loading" :rows-per-page-options="[10, 20, rows.length]" no-data-label="No Records Available.">
      <template v-slot:top>
        <q-btn class="q-pr-md" dense flat icon="add" label="New" color="primary" @click="link.add_page()">
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Questionnaire
          </q-tooltip>
        </q-btn>

        <q-space />

        <q-input class="q-pl-md" borderless dense debounce="300" v-model="filter" placeholder="Search">
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>
      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>
      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn dense round flat icon="change_circle" align="center" :color="+props.row.status == 1 ? 'green' : 'red'"
            @click="showDialog(props.row.head_uid, 'change-status')">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Change Status
            </q-tooltip>
          </q-btn>
          <q-btn dense round flat icon="edit" align="center" @click="showDialog(props.row.head_uid, 'edit')">
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <FormDialog :dialog="dialog" />
  </PageWrapper>
</template>
