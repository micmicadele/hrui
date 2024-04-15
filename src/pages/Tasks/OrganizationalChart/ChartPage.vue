<script setup>
import { onMounted, ref, reactive } from "vue";
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import JDPopup from "./components/JDPopup.vue";

const imageURLS = ref([]);

const sampleRow = [
  { row: "head", title: "Department Head" },
  { row: "body1", title: "Team Leads" },
  { row: "body2", title: "Team Members" },
];
const expanded = ref([
  "Satisfied customers (with avatar)",
  "Good food (with icon)",
]);

const simple = [
  {
    label: "Satisfied customers (with avatar)",
    avatar: "https://cdn.quasar.dev/img/boy-avatar.png",
    children: [
      {
        label: "Good food (with icon)",
        icon: "restaurant_menu",
        children: [{ label: "Quality ingredients" }, { label: "Good recipe" }],
      },
      {
        label: "Good service (disabled node with icon)",
        icon: "room_service",
        children: [
          { label: "Prompt attention" },
          { label: "Professional waiter" },
        ],
      },
      {
        label: "Pleasant surroundings (with icon)",
        icon: "photo",
        children: [
          {
            label: "Happy atmosphere (with image)",
            img: "https://cdn.quasar.dev/img/logo_calendar_128px.png",
          },
          { label: "Good table presentation" },
          { label: "Pleasing decor" },
        ],
      },
    ],
  },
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
    col: "col5",
    name: "Mark Anthony Fontelo",
    empid: "814",
    position: "Network Specialist",
  },
  {
    row: "body1",
    col: "col5",
    name: "Ismael Balaba",
    empid: "210",
    position: "Network Specialist",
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
    col: "col1",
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
    col: "col2",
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
]);

const dialog = reactive({
  show: false,

  icon: "help",
  title: "View this employee's Job Description?",
  label: "Confirm",
});

const confirmAction = (empid) => {
  dialog.show = true;
  console.log(empid);
};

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

const returnImage = async () => {
  try {
    for (let i = 0; i < sampleCol.value.length; i++) {
      const url = await getImage(sampleCol.value[i].empid);

      imageURLS.value[sampleCol.value[i].empid] = url;
    }
  } catch (error) {
    return "http://172.28.1.2/photo/1483.png";
  }
};

onMounted(async () => {
  await returnImage();
});

const filteredSampleCol = (row) => {
  return sampleCol.value.filter((col) => col.row === row);
};
</script>
<template>
  <JDPopup :dialog="dialog" />
  <PageWrapper>
    <PageTitle />
    <q-tree
      :nodes="simple"
      accordion
      node-key="label"
      v-model:expanded="expanded"
    />
    <div
      id="parent"
      class="q-px-md text-weight-bold text-h6"
      align="center"
      v-for="(row, index) in sampleRow"
      :key="index + 1"
    >
      <hr />
      {{ row.title }}
      <div class="row justify-center">
        <div
          class="q-pa-md"
          v-for="(col, colIndex) in filteredSampleCol(row.row)"
          :key="colIndex + 1"
        >
          <div class="col" align="center">
            <q-item v-ripple clickable @click="confirmAction(col.empid)">
              <q-item-section side>
                <q-btn round readonly>
                  <q-avatar size="84px">
                    <img :src="imageURLS[col.empid]" /> </q-avatar
                ></q-btn>
              </q-item-section>
              <q-item-section align="left">
                <q-item-label>
                  <span
                    class="text-subtitle text-green text-weight-bolder q-px-sm"
                  >
                    {{ col.name }}</span
                  ></q-item-label
                >
                <q-item-label>
                  <q-chip
                    class="text-weight-bolder q-px-sm"
                    color="blue"
                    text-color="white"
                    style="font-size: small"
                  >
                    {{ col.position }}
                  </q-chip>
                </q-item-label>
              </q-item-section>
            </q-item>
          </div>
        </div>
      </div>
    </div>
  </PageWrapper>
</template>
