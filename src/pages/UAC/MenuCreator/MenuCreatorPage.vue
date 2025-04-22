<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import EmployeeSelectorVue from "src/components/Selectors/EmployeeSelector.vue";
import routes from "src/router/routes";
import { useAuthStore } from "src/stores/auth/auth-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const authStore = useAuthStore();
const isSubmitting = ref(false);
const selected = ref([]);
const branches = ref({
  row: [],
  dump: [],
});

const utilityStore = useUtilityStore();
const menus = ref(null);
const filtered_menu = ref(null);

const userStore = {
  role: "hr",
};

const initialValue = {
  codes: "",
  Employee: "",
  Branches: null,
  PayFreq: null,
  user_access: 0,
};

const data = reactive(initialValue);

const getDetails = async () => {
  const response = await utilityStore.getAllBranches("all");
  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    branches.value.row = branches.value.dump.filter(
      (v) => v.brloc.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const saveMenu = async () => {
  isSubmitting.value = true;
  let arr = selected.value.map((value) => value.menu_code);
  data.codes = arr.join(",");

  data.Branches = data.Branches?.length > 0 ? data.Branches.join(",") : null;

  if (data.codes == "") {
    $q.notify({
      type: "negative",
      message: `Please select an item.`,
    });
    return;
  }

  if (data.Employee == undefined && data.Employee == "") {
    $q.notify({
      type: "negative",
      message: `Please select an employee.`,
    });
    return;
  }

  try {
    const response = await authStore.saveMenu(data);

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

  isSubmitting.value = false;
};

const getUAC = async (empid) => {
  return await authStore.getUAC(empid);
};

watch(
  () => data.Employee,
  async (newVal, oldVal) => {
    if (newVal !== undefined && newVal !== "") {
      isSubmitting.value = true;
      selected.value = [];
      const arr = await getUAC(newVal);

      const { codes, branches, pay_freq, access_level } = arr;

      codes.forEach((existing) => {
        const matchingItem = rows.value.find(
          (all) => all.menu_code == existing.code
        );
        if (matchingItem) {
          selected.value.push(matchingItem);
        }
      });

      data.Branches = branches;
      data.PayFreq = pay_freq;
      data.user_access = +access_level;
      isSubmitting.value = false;
    }
  }
);

const populateMenus = () => {
  let targetMenu = routes.filter(
    (route) => route.name?.indexOf(userStore.role) > -1
  );

  menus.value = targetMenu.filter(
    (item) => item.children !== undefined
  )[0]?.children;

  filtered_menu.value = menus.value.filter(
    (item) => item.meta.MenuCode !== undefined && item.meta.MenuCode !== null
  );

  rows.value = filtered_menu.value.map((item, index) => ({
    no: index + 1,
    menu_title: item.meta.title,
    menu_code: item.meta.MenuCode,
  }));

  loading.value = false;
};

onMounted(async () => {
  populateMenus();
  branches.value.row = branches.value.dump = await getDetails();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      selection="multiple"
      v-model:selected="selected"
      :columns="columns"
      row-key="menu_code"
      :filter="filter"
      :loading="loading"
      :hide-pagination="true"
      :rows-per-page-options="[0]"
      no-data-label="No Items Available."
    >
      <template v-slot:top>
        <EmployeeSelectorVue
          :data="data"
          :css="'col-12'"
          :customLabel="'Employee'"
          type="uac"
        />
        <!-- <q-select
          outlined
          fill-input
          use-input
          multiple
          class="q-pa-md col-12"
          @filter="filterFn"
          :options="branches.row"
          label="Select Branch"
          v-model="data.Branches"
          option-label="brloc"
          option-value="brcode"
          emit-value
          map-options
        >
          <template v-if="data.Branches" v-slot:append>
            <q-icon
              name="cancel"
              @click.stop.prevent="data.Branches = null"
              class="cursor-pointer"
            /> </template
        ></q-select>
        <q-select
          outlined
          class="col-12 q-pa-md"
          :options="[
            { label: 'All', value: 'All' },
            { label: 'Monthly', value: 'Monthly' },
            { label: 'Semi-Monthly', value: 'Semi-Monthly' },
          ]"
          label="Select Pay Frequency"
          v-model="data.PayFreq"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        >
        </q-select> -->
        <div class="col-12 q-px-md">
          <fieldset class="custom-fieldset">
            <legend class="custom-legend">Access Level</legend>
            <q-radio
              keep-color
              v-model="data.user_access"
              :val="0"
              label="General Access"
              color="teal"
              ><q-tooltip>For Regular Employees</q-tooltip></q-radio
            >
            <q-radio
              keep-color
              v-model="data.user_access"
              :val="2"
              label="Intermediate Access"
              color="orange"
              ><q-tooltip
                >Can access some reports, but with limited controls.</q-tooltip
              ></q-radio
            >
            <q-radio
              keep-color
              v-model="data.user_access"
              :val="1"
              label="Full Access"
              color="red"
              ><q-tooltip
                >Full Human Resources Access and Control</q-tooltip
              ></q-radio
            >
          </fieldset>
        </div>

        <div class="col-12 q-gutter-md q-mt-md" align="right">
          <q-btn
            v-if="selected.length > 0"
            class="q-ma-md q-pa-sm"
            dense
            icon="save"
            label="Save"
            color="primary"
            @click="saveMenu"
          />
        </div>
      </template>
    </q-table>
    <LoadingComponent :isSubmitting="isSubmitting" />
  </PageWrapper>
</template>
