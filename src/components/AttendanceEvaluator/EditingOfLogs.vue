<script setup>
import { toRefs, ref } from "vue";

import { SessionStorage, useQuasar } from "quasar";
import { useExtractDtrFetch } from "src/stores/Utility/Evaluator/Extraction/extraction-dtr-store";
import loadingGif from "src/assets/snail_loading.gif";
import moment from "moment";

const props = defineProps({
  data: Object,
  rows: Array,
});

const { data, rows } = toRefs(props);
const evaluatorStore = useExtractDtrFetch();
const $q = useQuasar();
const userLoggedIn = SessionStorage.getItem("auth-store");

const isLoading = ref(false);
const currentRow = ref("");
const currentColumn = ref("");

const saveNewLog = async () => {
  isLoading.value = true;
  const formData = {
    logs: data.value.rows,
    UserID: userLoggedIn,
  };

  try {
    const response = await evaluatorStore.updateMassLogs(formData);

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
  isLoading.value = false;
  currentColumn.value = "";
  currentRow.value = "";
};
</script>
<template>
  <q-dialog v-model="data.show" persistent full-width>
    <q-card>
      <div class="row">
        <div class="col q-pa-md text-bold text-h6" align="left">
          Editing of Time Logs
        </div>
        <div class="col q-pa-md text-bold text-h6" align="right">
          <q-btn
            color="primary"
            icon="close"
            @click="data.show = false"
          ></q-btn>
        </div>
      </div>

      <q-card-section>
        <div
          class="row q-pa-xs justify-center bg-primary text-black text-weight-bolder text-h6"
        >
          <div class="col-1 q-pa-xs">#</div>
          <div class="col q-pa-xs" align="center">IN</div>
          <div class="col q-pa-xs" align="center">OUT</div>
          <div class="col q-pa-xs" align="center">IN</div>
          <div class="col q-pa-xs" align="center">OUT</div>
        </div>

        <div class="row q-pa-xs" v-for="row in data.rows" :key="row.trdate">
          <div class="col-1 q-pa-xs text-black text-weight-bolder" align="left">
            <span>{{ moment(row.trdate).format("Do ddd") }}</span>
          </div>
          <div class="col q-pa-xs">
            <q-input outlined label="IN" v-model="row.in1">
              <template v-slot:prepend>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date v-model="row.in1" mask="YYYY-MM-DD HH:mm">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>

              <template v-slot:append>
                <q-icon name="access_time" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-time v-model="row.in1" mask="YYYY-MM-DD HH:mm">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-time>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
          <div class="col q-pa-xs">
            <q-input outlined label="OUT" v-model="row.out1">
              <template v-slot:prepend>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date v-model="row.out1" mask="YYYY-MM-DD HH:mm">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>

              <template v-slot:append>
                <q-icon name="access_time" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-time v-model="row.out1" mask="YYYY-MM-DD HH:mm">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-time>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
          <div class="col q-pa-xs">
            <q-input outlined label="IN" v-model="row.in2">
              <template v-slot:prepend>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date v-model="row.in2" mask="YYYY-MM-DD HH:mm">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>

              <template v-slot:append>
                <q-icon name="access_time" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-time v-model="row.in2" mask="YYYY-MM-DD HH:mm">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-time>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
          <div class="col q-pa-xs">
            <q-input outlined label="OUT" v-model="row.out2">
              <template v-slot:prepend>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date v-model="row.out2" mask="YYYY-MM-DD HH:mm">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>

              <template v-slot:append>
                <q-icon name="access_time" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-time v-model="row.out2" mask="YYYY-MM-DD HH:mm">
                      <div class="row items-center justify-end">
                        <q-btn
                          v-close-popup
                          label="Close"
                          color="primary"
                          flat
                        />
                      </div>
                    </q-time>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
        </div>
      </q-card-section>
      <div class="q-pa-md text-bold text-h6" align="right">
        <q-btn color="primary" icon="save" @click="saveNewLog">Save</q-btn>
      </div>
    </q-card>
    <q-inner-loading :showing="isLoading">
      <q-img
        :src="loadingGif"
        style="height: 150px; max-width: 150px"
        fit="scale-down"
      />
    </q-inner-loading>
  </q-dialog>
</template>
