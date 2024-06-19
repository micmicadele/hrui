<script setup>
import { onMounted, ref, reactive } from "vue";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import placeholder from "src/assets/placeholder.png";
import JDPopup from "./components/JDPopup.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useChartStore } from "src/stores/Tasks/OrgChart/org-chart-store";

const imageURLS = ref([]);
const loading = ref(true);
const orgChartStore = useChartStore();

const getJobDescription = async (empid) => {
  const response = await orgChartStore.getJobDescriptionOfEmployee(empid);

  return response;
};

const sampleRow = [
  { row: "head", title: "Department Head" },
  { row: "body1", title: "Team Leads" },
  { row: "body2", title: "Team Members" },
];

const sampleCol = ref([
  {
    row: "head",
    col: "col1",
    name: "Geoffrey Coberos",
    empid: "274",
    position: "AVP - MIS",
  },

  {
    row: "body1",
    col: "col2",
    name: "Marvin A. Andres",
    empid: "1348",
    position: "Full-stack Developer",
  },
  {
    row: "body1",
    col: "col1",
    name: "Denmark Louie O. Irog",
    empid: "1347",
    position: "Full-stack Developer",
  },
  {
    row: "body1",
    col: "col3",
    name: "John Lemuel Lipio",
    empid: "1496",
    position: "Full-stack Developer",
  },
  {
    row: "body1",
    col: "col4",
    name: "Lovely C. Reyes",
    empid: "1483",
    position: "Senior Business Analyst",
  },
  {
    row: "body2",
    col: "col2",
    name: "John Paul D. Salvador",
    empid: "1463",
    position: "Jr. Full-stack Developer",
  },
  {
    row: "body2",
    col: "col1",
    name: "Christian R. Asilo",
    empid: "1428",
    position: "Jr. Full-stack Developer",
  },
  {
    row: "body2",
    col: "col2",
    name: "Christian John D. Borjal",
    empid: "1429",
    position: "Jr. Full-stack Developer",
  },
  {
    row: "body2",
    col: "col1",
    name: "Kerby Marcelino",
    empid: "1462",
    position: "Jr. Full-stack Developer",
  },
  {
    row: "body2",
    col: "col3",
    name: "Aira Medina",
    empid: "1466",
    position: "Jr. Full-stack Developer",
  },
  {
    row: "body2",
    col: "col4",
    name: "Rona M. Cabanyog",
    empid: "1427",
    position: "System Support",
  },
  {
    row: "body2",
    col: "col4",
    name: "Annirose Q. Bonzo",
    empid: "1366",
    position: "System Support",
  },
  {
    row: "body1",
    col: "col5",
    name: "Ismael C. Balaba",
    empid: "210",
    position: "Tech",
  },
  {
    row: "body1",
    col: "col6",
    name: "Mark Anthony Fontelo",
    empid: "814",
    position: "Tech",
  },
]);

const dialog = reactive({
  show: false,
  data: [],
  image: null,
});

const confirmAction = async (empid) => {
  dialog.show = true;
  dialog.data = await getJobDescription(empid);
  dialog.image = imageURLS[empid];
};

//get unique columns from the column array
const uniqueCols = Array.from(new Set(sampleCol.value.map((col) => col.col)));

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
    for (let i = 0; i < sampleCol.value.length; i++) {
      const url = await getImage(sampleCol.value[i].empid);

      imageURLS.value[sampleCol.value[i].empid] = url;
    }
  } catch (error) {
    return placeholder;
  }
};

//load images upon opening
onMounted(async () => {
  await returnImage();

  loading.value = false;
});

//filter Columns
const filteredColumns = (row, col) => {
  return sampleCol.value.filter(
    (colItem) => colItem.row === row && colItem.col === col
  );
};
</script>
<template>
  <JDPopup :dialog="dialog" />
  <PageWrapper>
    <PageTitle />
    <div id="parent" class="q-px-md text-weight-bold text-h6" align="center">
      <!-- Loop through each row -->
      <template v-for="(row, rowIndex) in sampleRow" :key="rowIndex">
        <div>
          <hr v-if="rowIndex > 0" />
          {{ row.title }}
          <div class="row justify-center">
            <!-- Loop through each unique col value -->
            <template v-for="col in uniqueCols">
              <!-- Filter sampleCol for columns with the current col value and row -->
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
                            <img :src="imageURLS[colItem.empid]" />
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
