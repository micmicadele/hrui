<script setup>
import { makeDateReadable, newDateTime } from "src/hooks/dateTimeFormatter";
import { toRefs, ref } from "vue";
import { columns } from "./constants/columns";
import { formatDate } from "src/hooks/convertDateToDay";
import { SessionStorage, useQuasar } from "quasar";
import { useExtractDtrFetch } from "src/stores/Utility/Evaluator/Extraction/extraction-dtr-store";
import loadingGif from "src/assets/snail_loading.gif";

const props = defineProps({
  data: Object,
  rows: Array,
});

const { data, rows } = toRefs(props);
const evaluatorStore = useExtractDtrFetch();
const $q = useQuasar();
const userLoggedIn = SessionStorage.getItem("auth-store");
const isEditing = ref(false);
const isLoading = ref(false);
const currentRow = ref("");
const currentColumn = ref("");

const editLog = (row_data, column) => {
  isEditing.value = true;
  currentRow.value = row_data;
  currentColumn.value = column;
};

const saveNewLog = async () => {
  isEditing.value = false;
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

const closeEditing = () => {
  isEditing.value = false;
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

      <q-card-section
        ><q-table
          dense
          :rows="data.rows"
          :columns="columns"
          :rows-per-page-options="[0, 0]"
          no-data-label="No Records Available."
        >
          <template v-slot:body="props">
            <q-tr :props="props">
              <q-td key="trdate" :props="props">
                {{ formatDate(props.row.trdate) }}
              </q-td>
              <!-- TIME LOGS START -->
              <q-td :props="props" key="in1" @click="editLog(props.row, 'in1')">
                {{ props.row?.in1 ? newDateTime(props.row.in1) : "--:--" }}
              </q-td>
              <q-td
                key="out1"
                :props="props"
                @click="editLog(props.row, 'out1')"
              >
                {{ props.row?.out1 ? newDateTime(props.row.out1) : "--:--" }}
              </q-td>
              <q-td key="in2" :props="props" @click="editLog(props.row, 'in2')">
                {{ props.row?.in2 ? newDateTime(props.row.in2) : "--:--" }}
              </q-td>
              <q-td
                key="out2"
                :props="props"
                @click="editLog(props.row, 'out2')"
              >
                {{ props.row?.out2 ? newDateTime(props.row.out2) : "--:--" }}
              </q-td>
            </q-tr></template
          >
        </q-table>
      </q-card-section>
      <div class="q-pa-md text-bold text-h6" align="right">
        <q-btn color="primary" icon="save" @click="saveNewLog">Save</q-btn>
      </div>
      <q-inner-loading :showing="isLoading">
        <q-img
          :src="loadingGif"
          style="height: 150px; max-width: 150px"
          fit="scale-down"
        />
      </q-inner-loading>
    </q-card>
  </q-dialog>

  <q-dialog
    v-model="isEditing"
    persistent
    transition-show="scale"
    transition-hide="scale"
  >
    <q-card style="width: 700px; max-width: 80vw">
      <div class="row">
        <div class="row q-pa-sm">
          <div class="col-8 q-pa-md text-bold" align="left">
            Editing of Log for {{ makeDateReadable(currentRow.trdate) }}
          </div>
          <div class="col-4 q-pa-md text-bold text-h6" align="right">
            <q-btn color="primary" icon="close" @click="closeEditing"></q-btn>
          </div>

          <div class="col-12 q-pa-md">
            <q-input
              outline
              :label="'Date and Time'"
              v-model="currentRow[currentColumn]"
            >
              <template v-slot:prepend>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy
                    cover
                    transition-show="scale"
                    transition-hide="scale"
                  >
                    <q-date
                      v-model="currentRow[currentColumn]"
                      mask="YYYY-MM-DD HH:mm"
                    >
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
                    <q-time
                      v-model="currentRow[currentColumn]"
                      mask="YYYY-MM-DD HH:mm"
                    >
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
          <div class="col-12 q-pa-md text-bold text-h6" align="right">
            <q-btn color="primary" icon="save" @click="closeEditing"
              >Save</q-btn
            >
          </div>
        </div>
      </div>
    </q-card>
  </q-dialog>
</template>
