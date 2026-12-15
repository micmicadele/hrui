import { route } from "quasar/wrappers";
import { ref } from "vue";
import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory,
} from "vue-router";
import routes from "./routes";
import { useAuthStore } from "src/stores/auth/auth-store";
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

  Router.beforeEach((to, from, next) => {
    // No employee id in this session: go to the employee number page
    // (instead of components reloading the page forever).
    const publicRoutes = [
      "route-login-index",
      "route-login-empno",
      "route-ape-entry-public-index",
    ];
    if (
      !sessionStorage.getItem("hr_emp_id") &&
      !publicRoutes.includes(to.name)
    ) {
      return next({ name: "route-login-empno" });
    }

    const authStore = useAuthStore();
    if (to.meta.requiresAuth && !authStore.isLoggedIn()) {
      next({ name: "route-dashboard" });
    } else {
      /**For future update if neeed ko ng roles per user*/
      if (authStore.isLoggedIn()) {
        // redirect to dashboard
        if (menu_code.value.length > 0) {
          // Check if the user's menu code allows access to the route
          const result = menu_code.value.filter(
            (menu) => menu.MenuCode === to.meta.MenuCode
          );

          if (result.length > 0) {
            next();
          } else if (to.fullPath === "/human-resource") {
            next();
          } else {
            //back to the current page if you access the route that not is assigned to current account
            next({ name: from.name });
          }
        }
      }
      next();
    }
  });

  return Router;
});
