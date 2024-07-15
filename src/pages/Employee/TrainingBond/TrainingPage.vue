<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import { useTrainingBondStore } from "src/stores/Employee/TrainingBond/bond-store";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const trainingBondStore = useTrainingBondStore();
const link = redirect();
const year = ref(new Date().getFullYear());
const EmpID = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const row_id = ref(null);
const print_form = ref("");

const getDetails = async () => {
  const response = await trainingBondStore.getAllBonds(
    EmpID,
    is_hr,
    year.value
  );
  return response;
};

const deleteBond = async () => {
  loading.value = true;
  try {
    const response = await trainingBondStore.removeBond(row_id.value, EmpID);

    $q.notify({
      type: "positive",
      message: response.data.message,
    });

    rows.value = await getDetails();
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  loading.value = false;
};

const printBond = async () => {
  loading.value = true;
  console.log(print_form.value);
  try {
    const response = await trainingBondStore.printBond(
      row_id.value,
      print_form.value
    );

    const { responseURL } = response?.request;

    if (responseURL) {
      window.open(
        responseURL,
        "training-" + print_form.value + "-id" + row_id.value,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  loading.value = false;
};

const dialog = reactive({
  show: false,
  action: null,
  icon: "",
  title: "",
  label: "",
});

const confirmAction = (id, type) => {
  dialog.title = "Are you sure you want to " + type + " this bond?";
  dialog.show = true;
  row_id.value = id;

  switch (type) {
    case "print contract to":
      dialog.action = printBond;
      dialog.icon = "print";
      print_form.value = "contract";
      break;
    case "print notice to":
      dialog.action = printBond;
      dialog.icon = "print";
      print_form.value = "notice";
      break;
    case "remove":
      dialog.icon = "delete";
      dialog.action = deleteBond;
      break;
    case "edit":
      dialog.icon = "edit";
      dialog.action = link.edit_page(id);
      break;
  }
};

// for year filter
watch(
  () => year.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      rows.value = await getDetails();
    }
  }
);

onMounted(async () => {
  rows.value = await getDetails();
  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn
          v-if="is_hr == 1"
          class="q-pr-md"
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New Bond
          </q-tooltip>
        </q-btn>

        <q-space />
        <q-select
          borderless
          dense
          class="col-2 q-pr-xl"
          :options="[
            { label: +year - 1, value: +year - 1 },
            { label: +year, value: +year },
            { label: +year + 1, value: +year + 1 },
          ]"
          label="Filter by Year"
          v-model="year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        >
          <template v-slot:append>
            <q-icon name="filter_alt" />
          </template>
        </q-select>
        <q-input
          class="q-pl-md"
          borderless
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td v-if="is_hr == 1">
          <q-btn-dropdown class="q-ml-lg" outline color="black" icon="print">
            <q-list>
              <q-item
                clickable
                v-close-popup
                @click="confirmAction(props.row.uid, 'print contract to')"
              >
                <q-item-section avatar>
                  <q-avatar icon="print" color="black" text-color="white" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Print Contract</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>

            <q-list>
              <q-item
                clickable
                v-close-popup
                @click="confirmAction(props.row.uid, 'print notice to')"
              >
                <q-item-section avatar>
                  <q-avatar icon="print" color="black" text-color="white" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>Print Notice</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>

          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="confirmAction(props.row.uid, 'edit')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="delete"
            align="center"
            @click="confirmAction(props.row.uid, 'remove')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Delete
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
  </PageWrapper>

  <FormDialog :dialog="dialog" />
  <LoadingComponent :isSubmitting="loading" />
</template>
