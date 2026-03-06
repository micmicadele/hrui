/* eslint-env node */

/*
 * This file runs in a Node context (it's NOT transpiled by Babel), so use only
 * the ES6 features that are supported by your Node version. https://node.green/
 */

// Configuration for your app
// https://v2.quasar.dev/quasar-cli-vite/quasar-config-js

const { configure } = require("quasar/wrappers");

module.exports = configure(function (/* ctx */) {
  return {
    eslint: {
      // fix: true,
      // include: [],
      // exclude: [],
      // rawOptions: {},
      warnings: true,
      errors: true,
    },

    // https://v2.quasar.dev/quasar-cli/prefetch-feature
    // preFetch: true,

    // app boot file (/src/boot)
    // --> boot files are part of "main.js"
    // https://v2.quasar.dev/quasar-cli/boot-files
    boot: ["axios", "echarts"],

    // https://v2.quasar.dev/quasar-cli-vite/quasar-config-js#css
    css: ["app.css", "quasar-typography-override.scss"],

    // https://github.com/quasarframework/quasar/tree/dev/extras
    extras: [
      // 'ionicons-v4',
      // 'mdi-v5',
      // 'fontawesome-v6',
      // 'eva-icons',
      // 'themify',
      // 'line-awesome',
      // 'roboto-font-latin-ext', // this or either 'roboto-font', NEVER both!

      "roboto-font", // optional, you are not bound to it
      "material-icons", // optional, you are not bound to it
    ],

    // Full list of options: https://v2.quasar.dev/quasar-cli-vite/quasar-config-js#build
    build: {
      target: {
        browser: ["es2019", "edge88", "firefox78", "chrome87", "safari13.1"],
        node: "node16",
      },

      vueRouterMode: "hash", // available values: 'hash', 'history'
      // vueRouterBase,
      // vueDevtools,
      // vueOptionsAPI: false,

      // rebuildCache: true, // rebuilds Vite/linter/etc cache on startup

      publicPath: "/human-resource",
      //   publicPath: "/human-resources-test",
      // analyze: true,
      //env: {},
      // rawDefine: {}
      // ignorePublicFolder: true,
      // minify: false,
      // polyfillModulePreload: true,
      // distDir

      // extendViteConf (viteConf) {},
      // viteVuePluginOptions: {},

      // vitePlugins: [
      //   [ 'package-name', { ..options.. } ]
      // ]
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli-vite/quasar-config-js#devServer
    devServer: {
      // https: true
      open: true, // opens browser window automatically
    },

    // https://v2.quasar.dev/quasar-cli-vite/quasar-config-js#framework
    framework: {
      config: {
        screen: {
          bodyClasses: true,
        },
        brand: {
          primary: "#0060bf",
          secondary: "#2f70af",
          accent: "#806491",

          dark: "#02315e",
          "dark-page": "#121212",

          positive: "#21BA45",
          negative: "#C10015",
          info: "#31CCEC",
          warning: "#F2C037",
        },
      },

      // iconSet: 'material-icons', // Quasar icon set
      // lang: 'en-US', // Quasar language pack

      // For special cases outside of where the auto-import strategy can have an impact
      // (like functional components as one of the examples),
      // you can manually specify Quasar components/directives to be available everywhere:
      //
      // components: [],
      // directives: [],

      // Quasar plugins
      plugins: ["Notify", "Cookies", "LocalStorage", "Dialog"],
    },

    // animations: 'all', // --- includes all animations
    // https://v2.quasar.dev/options/animations
    animations: [],

    // https://v2.quasar.dev/quasar-cli-vite/quasar-config-js#property-sourcefiles
    // sourceFiles: {
    //   rootComponent: 'src/App.vue',
    //   router: 'src/router/index',
    //   store: 'src/store/index',
    //   registerServiceWorker: 'src-pwa/register-service-worker',
    //   serviceWorker: 'src-pwa/custom-service-worker',
    //   pwaManifestFile: 'src-pwa/manifest.json',
    //   electronMain: 'src-electron/electron-main',
    //   electronPreload: 'src-electron/electron-preload'
    // },

    // https://v2.quasar.dev/quasar-cli/developing-ssr/configuring-ssr
    ssr: {
      // ssrPwaHtmlFilename: 'offline.html', // do NOT use index.html as name!
      // will mess up SSR

      // extendSSRWebserverConf (esbuildConf) {},
      // extendPackageJson (json) {},

      pwa: true,
      pwa: {
        // workboxPluginMode: 'InjectManifest',
        // workboxOptions: {},
        manifest: {
          // ...
        },

        // Use this OR metaVariablesFn, but not both;
        // variables used to inject specific PWA
        // meta tags (below are default values);
        metaVariables: {
          appleMobileWebAppCapable: "yes",
          appleMobileWebAppStatusBarStyle: "default",
          appleTouchIcon120: "icons/apple-icon-120x120.png",
          appleTouchIcon180: "icons/apple-icon-180x180.png",
          appleTouchIcon152: "icons/apple-icon-152x152.png",
          appleTouchIcon167: "icons/apple-icon-167x167.png",
          appleSafariPinnedTab: "icons/safari-pinned-tab.svg",
          msapplicationTileImage: "icons/ms-icon-144x144.png",
          msapplicationTileColor: "#000000",
        },

        // Optional, overrides metaVariables above;
        // Use this OR metaVariables, but not both;
        metaVariablesFn(manifest) {
          // ...
          return [
            {
              // this entry will generate:
              // <meta name="theme-color" content="ff0">

              tagName: "meta",
              attributes: {
                name: "theme-color",
                content: "#ff0",
              },
            },

            {
              // this entry will generate:
              // <link rel="apple-touch-icon" sizes="180x180" href="icons/icon-180.png">
              // references /public/icons/icon-180.png

              tagName: "link",
              attributes: {
                rel: "apple-touch-icon",
                sizes: "180x180",
                href: "icons/icon-180.png",
              },
              closeTag: false, // this is optional;
              // specifies if tag also needs an explicit closing tag;
              // it's Boolean false by default
            },
          ];
        },

        // optional; webpack config Object for
        // the custom service worker ONLY (/src-pwa/custom-service-worker.[js|ts])
        // if using workbox in InjectManifest mode
        extendWebpackCustomSW(cfg) {
          // directly change props of cfg;
          // no need to return anything
        },

        // optional; EQUIVALENT to extendWebpackCustomSW() but uses webpack-chain;
        // for the custom service worker ONLY (/src-pwa/custom-service-worker.[js|ts])
        // if using workbox in InjectManifest mode
        chainWebpackCustomSW(chain) {
          // chain is a webpack-chain instance
          // of the Webpack configuration
          // example:
          // chain.plugin('eslint-webpack-plugin')
          //   .use(ESLintPlugin, [{ extensions: [ 'js' ] }])
        },
      },
      // manualStoreHydration: true,
      // manualPostHydrationTrigger: true,

      prodPort: 3000, // The default port that the production server should use
      // (gets superseded if process.env.PORT is specified at runtime)

      middlewares: [
        "render", // keep this as last one
      ],
    },

    // https://v2.quasar.dev/quasar-cli/developing-pwa/configuring-pwa
    pwa: {
      workboxMode: "generateSW", // or 'injectManifest'
      injectPwaMetaTags: true,
      swFilename: "sw.js",
      manifestFilename: "manifest.json",
      useCredentialsForManifestTag: false,
      // useFilenameHashes: true,
      // extendGenerateSWOptions (cfg) {}
      // extendInjectManifestOptions (cfg) {},
      // extendManifestJson (json) {}
      // extendPWACustomSWConf (esbuildConf) {}
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli/developing-cordova-apps/configuring-cordova
    cordova: {
      // noIosLegacyBuildFlag: true, // uncomment only if you know what you are doing
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli/developing-capacitor-apps/configuring-capacitor
    capacitor: {
      hideSplashscreen: true,
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli/developing-electron-apps/configuring-electron
    electron: {
      // extendElectronMainConf (esbuildConf)
      // extendElectronPreloadConf (esbuildConf)

      // specify the debugging port to use for the Electron app when running in development mode
      inspectPort: 5858,

      bundler: "packager", // 'packager' or 'builder'

      packager: {
        // https://github.com/electron-userland/electron-packager/blob/master/docs/api.md#options
        // OS X / Mac App Store
        // appBundleId: '',
        // appCategoryType: '',
        // osxSign: '',
        // protocol: 'myapp://path',
        // Windows only
        // win32metadata: { ... }
      },

      builder: {
        // https://www.electron.build/configuration/configuration

        appId: "hr-ui",
      },
    },

    // Full list of options: https://v2.quasar.dev/quasar-cli-vite/developing-browser-extensions/configuring-bex
    bex: {
      contentScripts: ["my-content-script"],

      // extendBexScriptsConf (esbuildConf) {}
      // extendBexManifestJson (json) {}
    },
  };
});
