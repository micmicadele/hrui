import { boot } from "quasar/wrappers";
import axios from "axios";

const PRODUCTION_MODE = false;

const PRODUCTION_HOST = "http://172.28.1.16:8181/hr-rest-api";
const DEV_HOST = "http://127.0.0.1:8000";

const APIUrl = PRODUCTION_MODE == true ? PRODUCTION_HOST : DEV_HOST;

axios.defaults.withCredentials = false;

const api = axios.create({ baseURL: APIUrl });

const parser_api = axios.create({
  baseURL: `http://172.28.1.16:7000`,
});

export default boot(({ app }) => {
  app.config.globalProperties.$axios = axios;

  app.config.globalProperties.$api = api;
});

export { api, parser_api };
