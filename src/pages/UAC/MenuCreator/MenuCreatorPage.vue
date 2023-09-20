<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import EmployeeSelectorVue from "src/components/Selectors/EmployeeSelector.vue";
import routes from "src/router/routes";
import { useAuthStore } from "src/stores/auth/auth-store";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const authStore = useAuthStore();
const isSubmitting = ref(false);
const selected = ref([]);

const menus = ref(null);
const filtered_menu = ref(null);

const userStore = {
  role: "hr",
};

const initialValue = {
  codes: "",
  Employee: "",
};

const data = reactive(initialValue);

const saveMenu = async () => {
  isSubmitting.value = true;
  let arr = selected.value.map((value) => value.menu_code);
  data.codes = arr.join(",");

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
      console.log(arr);
      arr.forEach((existing) => {
        const matchingItem = rows.value.find(
          (all) => all.menu_code == existing.code
        );
        if (matchingItem) {
          selected.value.push(matchingItem);
        }
      });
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
          :columnSize="2"
          :customLabel="'Employee'"
        />

        <q-btn
          v-if="selected.length > 0"
          class="q-pr-md"
          dense
          icon="save"
          label="Save"
          color="indigo-14"
          @click="saveMenu"
        />
        <q-space />
      </template>
    </q-table>
    <q-inner-loading
      :showing="isSubmitting"
      label="Please wait..."
      label-class="secondary"
      label-style="font-size: 1.1em"
    >
      <q-spinner-cube size="150px" color="indigo-14" />
    </q-inner-loading>
  </PageWrapper>
</template>
