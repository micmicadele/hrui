import { boot } from "quasar/wrappers";
import axios from "axios";

const PRODUCTION_MODE = false;

const PRODUCTION_HOST = "http://172.28.1.16:8181/hr-rest-api";
const DEV_HOST = "http://127.0.0.1:8000";

const APIUrl = PRODUCTION_MODE == true ? PRODUCTION_HOST : DEV_HOST;
// Be careful when using SSR for cross-request state pollution
// due to creating a Singleton instance here;
// If any client changes this (global) instance, it might be a
// good idea to move this instance creation inside of the
// "export default () => {}" function below (which runs individually
// for each client)
axios.defaults.withCredentials = false;

const api = axios.create({ baseURL: APIUrl });

// Add your Bearer token here
// const authToken = sessionStorage.getItem("api_token");

// // Add an interceptor to set the Authorization header
// api.interceptors.request.use((config) => {
//   // Add the Bearer token to the Authorization header
//   config.headers.Authorization = `Bearer ${authToken}`;
//   return config;
// });

export default boot(({ app }) => {
  // for use inside Vue files (Options API) through this.$axios and this.$api

  app.config.globalProperties.$axios = axios;
  // ^ ^ ^ this will allow you to use this.$axios (for Vue Options API form)
  //       so you won't necessarily have to import axios in each Vue file

  app.config.globalProperties.$api = api;
  // ^ ^ ^ this will allow you to use this.$api (for Vue Options API form)
  //       so you can easily perform requests against your app's API
});

export { api };
