<script setup>
import { onMounted, ref, watch } from "vue";
import { SessionStorage } from "quasar";
import { useAuthStore } from "src/stores/auth/auth-store";
import routes from "src/router/routes";
import { useRouter } from "vue-router";

const props = defineProps({
  data: Object,
});

const router = useRouter();
const options = ref([]);
const rows = ref([]);
const authStore = useAuthStore();
const selected = ref([]);
const model = ref("");
const User_Details = SessionStorage.getItem("hr_emp_id");
const menus = ref(null);
const filtered_menu = ref(null);
const userStore = {
  role: "hr",
};

const populateMenus = async () => {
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
    menu_code: item.meta.MenuCode,
    menu_title: item.meta.title,
    menu_route: item.name,
  }));
};

const getUAC = async () => {
  await populateMenus();

  const arr = await authStore.getUAC(User_Details);

  const { codes } = arr;

  codes.forEach((existing) => {
    const matchingItem = rows.value.find(
      (all) => all.menu_code == existing.code
    );
    if (matchingItem) {
      selected.value.push(matchingItem);
      options.value.push(matchingItem);
    }
  });
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = selected.value.filter(
      (v) => v.menu_title.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const action = () => {
  router.push({ name: model.value });
};

onMounted(async () => {
  await User_Details;
  if (User_Details == null && User_Details == undefined) {
    window.location.reload();
    return;
  } else {
    await getUAC();
  }
});
</script>
<template>
  <q-select
    use-input
    color="black"
    rounded
    bg-color="white"
    outlined
    class="q-pa-sm col-4"
    :options="options"
    v-model="model"
    hide-selected
    fill-input
    label="Find"
    @filter="filterFn"
    @update:model-value="action()"
    option-label="menu_title"
    option-value="menu_route"
    emit-value
    map-options
  >
    <template v-slot:prepend>
      <q-icon name="search" />
    </template>
    <template v-slot:no-option>
      <q-item>
        <q-item-section class="text-black"> No results </q-item-section>
      </q-item>
    </template>
  </q-select>
</template>
