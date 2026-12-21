import { boot } from "quasar/wrappers";
import axios from "axios";

const PRODUCTION_MODE = true;

const PRODUCTION_HOST = "http://10.128.0.177:9000/hr-rest-api";
const DEV_HOST = "http://10.128.0.177:9000/hr-rest-api";

const APIUrl = PRODUCTION_MODE == true ? PRODUCTION_HOST : DEV_HOST;

axios.defaults.withCredentials = false;

const api = axios.create({ baseURL: APIUrl });

const parser_api = axios.create({
  baseURL: `http://10.128.0.177:9000`,
});

export default boot(({ app }) => {
  app.config.globalProperties.$axios = axios;

  app.config.globalProperties.$api = api;
});

export { api, parser_api };
