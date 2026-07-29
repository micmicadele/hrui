<script setup>
import { useRoute } from "vue-router";
import { ref, onMounted } from "vue";
import routes from "src/router/routes";

import hr_logo from "src/assets/PeopleHub.jpg";
import { useAuthStore } from "src/stores/auth/auth-store";
import LoadingComponent from "./LoadingComponent.vue";

const loginStore = useAuthStore();

const isLoading = ref(true);
// store users access here
const menu_list = ref();

const route = useRoute();

const menus = ref(null);
const menus_parent = ref(null);
const currentRouteName = ref(route.name);

const setActiveRoute = (name) => {
  currentRouteName.value = name;
};

const userStore = {
  role: "hr",
};

const users_menu = ref([]);

const populateMenus = () => {
  let targetMenu = routes.filter(
    (route) => route.name?.indexOf(userStore.role) > -1
  );

  menus.value = targetMenu.filter(
    (item) => item.children !== undefined
  )[0]?.children;
};

onMounted(async () => {
  populateMenus();

  const employee_id = sessionStorage.getItem("hr_emp_id");

  if (employee_id == null && employee_id == undefined) {
    isLoading.value = false;
    menus_parent.value = [];
    users_menu.value = [];
    window.location.reload();
    return;
  }

  const userDetails = {
    empid: employee_id,
  };

  const response = await loginStore.login(userDetails.empid);

  if (response) {
    isLoading.value = false;

    menu_list.value = [
      ...response,
      { code: "200100" },
      { code: "200200" },
      { code: "200900" },
      { code: "201100" },
      { code: "201200" },
      { code: "500200" },
      { code: "500600" },
      { code: "600400" },
    ];

    users_menu.value = menus.value.filter((item1) =>
      menu_list.value.some(
        (item2) => item2.code === item1.meta.MenuCode && item1.meta.show
      )
    );

    menus_parent.value = users_menu.value
      ? Array.from(
          new Set(
            users_menu.value
              .map((item) => ({
                groupName: item.meta.groupName,
                icon: item.meta.icon,
              }))
              .filter(
                (item, index, self) =>
                  index ===
                  self.findIndex(
                    (t) =>
                      t.groupName === item.groupName && t.icon === item.icon
                  )
              )
          )
        )
      : [];
  }
});
</script>

<template>
  <LoadingComponent :isSubmitting="isLoading" />
  <q-img class="absolute-top" :src="hr_logo" style="height: 150px"> </q-img>
  <q-scroll-area style="height: calc(100vh - 170px)">
    <q-list>
      <q-item-label header> </q-item-label>

      <div
        target="_blank"
        v-for="(menuTitle, index) in menus_parent"
        :key="index"
      >
        <q-expansion-item
          header-class="text-black"
          :icon="menuTitle.icon"
          expand-separator
          :label="menuTitle.groupName"
        >
          <span v-for="menu in users_menu" :key="menu.index">
            <span v-if="menu.meta.groupName == menuTitle.groupName">
              <q-item
                :to="{ name: menu.name }"
                clickable
                v-ripple
                :active="currentRouteName == menu.name"
                @click="setActiveRoute(menu.name)"
                active-class="bg-blue-1 rounded-borders"
                dense
                class="rounded-borders"
              >
                <q-item-section class="q-pl-md" style="font-size: 1em">
                  <div class="q-pl-lg">
                    <q-icon name="horizontal_rule" />
                    {{ menu.meta.linkLabel }}
                  </div>
                </q-item-section>
              </q-item>
            </span>
          </span>
        </q-expansion-item>
      </div>
    </q-list>
  </q-scroll-area>
</template>
