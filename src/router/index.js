import { route } from "quasar/wrappers";
import { ref } from "vue";
import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory,
} from "vue-router";
import routes from "./routes";
// import { useAuthStore } from "src/stores/auth/auth-store";

/*
 * If not building with SSR mode, you can
 * directly export the Router instantiation;
 *
 * The function below can be async too; either use
 * async/await or return a Promise which resolves
 * with the Router instance.
 */

export default route(async function (/* { store, ssrContext } */) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === "history"
    ? createWebHistory
    : createWebHashHistory;

  // const authStore = useAuthStore();
  const menu_code = ref([]);

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,

    // Leave this as is and make changes in quasar.conf.js instead!
    // quasar.conf.js -> build -> vueRouterMode
    // quasar.conf.js -> build -> publicPath
    history: createHistory(process.env.VUE_ROUTER_BASE),
  });

  Router.beforeEach(async (to, from, next) => {
    // console.log("Current menuCode:", to.meta.NavCode);
    // console.log(from);
    // Checker if user is logged in or not
    // if (to.meta.requiresAuth && !authStore.isLoggedIn()) {

    if (to.meta.requiresAuth) {
      // next({ name: "route-index" });
      next();
    } else {
      // If logged in is true
      if (menu_code.value.length == 0) {
        //pag may store na
        // const getUserMenu = async () => await authStore.getUserMenu();
        // menu_code.value = await getUserMenu();
      }

      if (menu_code.value.length > 0) {
        // Check if the user's menu code allows access to the route
        const result = menu_code.value.filter(
          (menu) => menu.NavCode === to.meta.NavCode
        );
        if (result.length > 0) {
          next();
        } else if (to.fullPath === "/marketing") {
          next();
        } else if (to.fullPath === "/") {
        } else {
          //back to the current page if you access the route that not is assigned to current account
          next({ name: from.name });
        }
      }

      if (to.fullPath === "/") {
        next();
      }
    }
  });

  return Router;
});
