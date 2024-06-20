<script setup>
import { onMounted, ref, reactive } from "vue";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import placeholder from "src/assets/placeholder.png";
import JDPopup from "./components/JDPopup.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";
import { useRouter } from "vue-router";

const imageURLS = ref([]);
const loading = ref(true);
const router = useRouter();
const orgChartStore = useChartStore();
const head_uid = router.currentRoute.value.params.id;
const uniqueCols = ref([]);

const data = reactive({
  rows: [],
  cols: [],
});

const getJobDescription = async (empid) => {
  const response = await orgChartStore.getJobDescriptionOfEmployee(empid);

  return response;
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
  dialog.data = await getJobDescription(empid);
  dialog.EmpID = empid;
  dialog.show = true;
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
  try {
    for (let i = 0; i < data.cols.length; i++) {
      const url = await getImage(data.cols[i].empid);

      imageURLS.value[data.cols[i].empid] = url;
    }
  } catch (error) {
    imageURLS.value[data.cols[i].empid] = placeholder;
    return;
  }
};

//filter Columns
const filteredColumns = (row, col) => {
  return data.cols.filter(
    (colItem) => colItem.row === row && colItem.col === col
  );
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
</script>
<template>
  <JDPopup :dialog="dialog" />
  <PageWrapper>
    <PageTitle />
    <div id="parent" class="q-px-md text-weight-bold text-h6" align="center">
      <!-- Loop through each row -->
      <template v-for="(row, rowIndex) in data.rows" :key="rowIndex">
        <div>
          <hr v-if="rowIndex > 0" />
          {{ row.title }}
          <div class="row justify-center">
            <!-- Loop through each unique col value -->
            <template v-for="col in uniqueCols">
              <!-- Filter data.cols for columns with the current col value and row -->
              <div
                v-if="filteredColumns(row.row, col).length > 0"
                class="q-pa-md"
                :key="col"
              >
                <!-- Loop through filtered columns and display them horizontally -->
                <template
                  v-for="(colItem, colIndex) in filteredColumns(row.row, col)"
                  :key="colIndex"
                >
                  <div class="col" align="center">
                    <q-item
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
                            >{{ colItem.name }}</span
                          >
                        </q-item-label>
                        <q-item-label>
                          <q-chip
                            class="text-weight-bolder q-px-sm"
                            color="blue"
                            text-color="white"
                            style="font-size: small"
                          >
                            {{ colItem.position }}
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
