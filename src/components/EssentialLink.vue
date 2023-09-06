<script setup>
import { useRoute } from "vue-router";
import { useRouter } from "vue-router";
import { ref, onMounted } from "vue";
import routes from "src/router/routes";
import hr_logo from "src/assets/hrv2_logo.png";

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
  role: "marketing",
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

  const response = [{ code: "000000" }];

  if (response) {
    isLoading.value = false;
    menu_list.value = response;

    users_menu.value = menus.value.filter((item1) =>
      menu_list.value.some(
        (item2) => item2.code === item1.meta.MenuCode && item1.meta.show
      )
    );

    menus_parent.value = users_menu.value
      ? Array.from(
          new Set(
            users_menu.value
              .map((item) => item.meta.groupName)
              .filter((item) => item !== undefined)
          )
        )
      : [];
  }
});
</script>

<template>
  <q-inner-loading :showing="isLoading">
    <q-spinner-gears size="150px" color="black" />
  </q-inner-loading>
  <q-list>
    <q-item-label header>
      <q-img :src="hr_logo" style="height: 100px; max-width: 250px" />
    </q-item-label>

    <div
      target="_blank"
      v-for="(menuTitle, index) in menus_parent"
      :key="index"
    >
      <q-expansion-item expand-separator :label="menuTitle">
        <span v-for="menu in users_menu" :key="menu.index">
          <span v-if="menu.meta.groupName == menuTitle">
            <q-item
              :to="{ name: menu.name }"
              clickable
              v-ripple
              :active="currentRouteName == menu.name"
              @click="setActiveRoute(menu.name)"
              active-class="bg-blue-3 rounded-borders"
              dense
              class="rounded-borders"
            >
              <q-item-section avatar>
                <q-icon :name="menu.meta.icon" size="1.5em" />
              </q-item-section>
              <q-item-section style="font-size: 1em">
                {{ menu.meta.linkLabel }}
              </q-item-section>
            </q-item>
          </span>
        </span>
      </q-expansion-item>
    </div>

    <div style="position: absolute; bottom: 0; width: 100%">
      <q-separator width="100%" />
      <q-card>
        <q-card-section class="q-flex q-items-center">
          <q-avatar size="15px">
            <img src="../assets/copyright.png" />
          </q-avatar>
          <span class="text-caption text-bold text-size-sm">
            Eternal Gardens MIS {{ new Date().getFullYear() }}
          </span>
        </q-card-section>
      </q-card>
    </div>
  </q-list>
</template>
