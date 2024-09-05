<script setup>
import { onMounted, ref, reactive } from "vue";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import placeholder from "src/assets/placeholder.png";
import JDPopup from "./components/JDPopup.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";
import { useRouter } from "vue-router";
import { redirect } from "./constants/route-names";
import { useQuasar } from "quasar";

const imageURLS = ref([]);
const $q = useQuasar();
const loading = ref(true);
const router = useRouter();
const orgChartStore = useChartStore();
const head_uid = router.currentRoute.value.params.id;
const uniqueCols = ref([]);
const link = redirect();

const data = reactive({
  rows: [],
  cols: [],
});

const getJobDescription = async (empid) => {
  try {
    const response = await orgChartStore.getJobDescriptionOfEmployee(empid);

    return response;
  } catch (error) {
    console.log(error.response.data.message);
    $q.notify({
      type: "negative",
      message: `${error.response.data?.message}`,
    });

    return false;
  }
};

const getOrganization = async () => {
  const response = await orgChartStore.getOrganization(head_uid);

  data.rows = response.rows;
  data.cols = response.cols;
  return;
};

const dialog = reactive({
  show: false,
  EmpID: null,
  data: { name: "", position: "", levelid: "", jd: [] },
});

const confirmAction = async (empid) => {
  const result = await getJobDescription(empid);

  if (result != false) {
    dialog.data = result;
    dialog.EmpID = empid;
    dialog.show = true;
  }
};

//get image (check all formats)
const getImage = (empid) => {
  return new Promise((resolve, reject) => {
    const filetype = [".png", ".jpg", ".jpeg"];
    let foundUrl = false;

    const checkNextImage = (index) => {
      if (index >= filetype.length || foundUrl) {
        // If foundUrl is true or we've checked all file types, resolve with the result
        if (foundUrl) {
          resolve(img_val);
        } else {
          reject("Image not found");
        }
        return;
      }

      const type = filetype[index];
      const sample = "http://172.28.1.2/photo/" + empid + type;
      const img = new Image();
      img.src = sample;

      img.onload = function () {
        foundUrl = true;
        resolve(sample);
      };

      img.onerror = function () {
        checkNextImage(index + 1); // Check the next file type
      };
    };

    // Start checking images
    checkNextImage(0);
  });
};

//returns the images and pushes them into an array to be dynamically called below in html
const returnImage = async () => {
  for (let i = 0; i < data.cols.length; i++) {
    try {
      const url = await getImage(data.cols[i].empid);

      imageURLS.value[data.cols[i].empid] = url;
    } catch (error) {
      imageURLS.value[data.cols[i].empid] = placeholder;
      return;
    }
  }
};

//filter Columns
const filteredColumns = (row, col) => {
  const result = data.cols.filter(
    (colItem) => colItem.row === row && colItem.col === col
  );

  return result;
};

//load images upon opening
onMounted(async () => {
  await getOrganization();

  //get unique columns from the column array
  uniqueCols.value = Array.from(new Set(data.cols.map((col) => col.col)));
  loading.value = false;

  //set images
  await returnImage();
});

const rank = {
  1: "Executive",
  2: "Manager",
  3: "Supervisor",
  4: "Rank & File",
};
</script>
<template>
  <JDPopup :dialog="dialog" />
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>

    <div id="parent" class="q-px-md text-weight-bold text-h6" align="center">
      <!-- Loop through each row -->
      <template v-for="(row, rowIndex) in data.rows" :key="rowIndex">
        <div>
          <hr v-if="rowIndex > 0" />
          {{ rank[row.row] }}
          <div class="row justify-center">
            <!-- Loop through each unique col value -->
            <template v-for="col in uniqueCols">
              <!-- Filter data.cols for columns with the current col value and row -->
              <div
                v-if="filteredColumns(row.row, col).length > 0"
                class="q-pa-md"
                :key="col"
              >
                <q-avatar size="32px">
                  <img :src="imageURLS[col] ? imageURLS[col] : placeholder" />
                </q-avatar>
                <!-- Loop through filtered columns and display them horizontally -->
                <template
                  v-for="(colItem, colIndex) in filteredColumns(row.row, col)"
                  :key="colIndex"
                >
                  <div class="col" align="center">
                    <q-item
                      v-if="colItem.empid !== ''"
                      v-ripple
                      clickable
                      @click="confirmAction(colItem.empid)"
                    >
                      <q-item-section side>
                        <q-btn round readonly>
                          <q-avatar size="84px">
                            <img
                              :src="
                                imageURLS[colItem.empid]
                                  ? imageURLS[colItem.empid]
                                  : placeholder
                              "
                            />
                          </q-avatar>
                        </q-btn>
                      </q-item-section>
                      <q-item-section align="left">
                        <q-item-label>
                          <span
                            class="text-subtitle text-green text-weight-bolder q-px-sm"
                            >{{ colItem.Name }}</span
                          >
                        </q-item-label>
                        <q-item-label>
                          <q-chip
                            class="text-weight-bolder q-px-sm"
                            color="blue"
                            text-color="white"
                            style="font-size: small"
                          >
                            {{ colItem.Position }}
                          </q-chip>
                        </q-item-label>
                      </q-item-section>
                    </q-item>
                  </div>
                </template>
              </div>
            </template>
          </div>
        </div>
      </template>
    </div>
  </PageWrapper>

  <LoadingComponent :isSubmitting="loading" />
</template>
