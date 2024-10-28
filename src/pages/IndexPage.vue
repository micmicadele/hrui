<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
// import { useUtilityStore } from "src/stores/Utilities/utility-store";
// import { onMounted, ref } from "vue";

// const utilStore = useUtilityStore();

// const imageURLS = ref([]);
// const employees = ref([]);

// const getAllActive = async () => {
//   const response = await utilStore.getActiveEmployees();

//   return response;
// };

// //get image (check all formats)
// const getImage = (empid) => {
//   return new Promise((resolve, reject) => {
//     const filetype = [".png", ".jpg", ".jpeg"];
//     let foundUrl = false;

//     const checkNextImage = (index) => {
//       if (index >= filetype.length || foundUrl) {
//         // If foundUrl is true or we've checked all file types, resolve with the result
//         if (foundUrl) {
//           resolve(img_val);
//         } else {
//           reject("Image not found");
//         }
//         return;
//       }

//       const type = filetype[index];
//       const sample = "http://172.28.1.2/photo/" + empid + type;
//       const img = new Image();
//       img.src = sample;

//       img.onload = function () {
//         foundUrl = true;
//         resolve(sample);
//       };

//       img.onerror = function () {
//         checkNextImage(index + 1); // Check the next file type
//       };
//     };

//     // Start checking images
//     checkNextImage(0);
//   });
// };

// //returns the images and pushes them into an array to be dynamically called below in html
// const returnImage = async () => {
//   for (let i = 0; i < employees.value.length; i++) {
//     try {
//       const url = await getImage(employees.value[i].EmpID);

//       const formData = {
//         EmpID: employees.value[i].EmpID,
//         img_src: url,
//       };
//       imageURLS.value.push(formData);
//     } catch (error) {
//       continue;
//       //imageURLS.value[employees.value[i].EmpID] = null;
//     }
//   }
// };

// const saveAllImages = async () => {
//   const formData = {
//     body: imageURLS.value,
//   };

//   try {
//     const save = await utilStore.saveImageUrl(formData);

//     console.log(save);
//   } catch (error) {
//     console.log(error);
//   }
// };

// //load images upon opening
// onMounted(async () => {
//   employees.value = await getAllActive();

//   await returnImage();

//   console.log(imageURLS.value);
//   await saveAllImages();
// });
</script>
<template>
  <PageWrapper>
    <PageTitle />
  </PageWrapper>
</template>
