<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import QRplaceholder from "./assets/qr-code-placeholder.png";
import InputForm from "./components/InputForm.vue";
import { reactive, ref } from "vue";
import { useNotify } from "./components/useNotify";
import { useQrCodeStore } from "src/stores/Others/qr-code-store";

const svgToPng = async (dataUrl) => {
  const img = new Image();
  img.src = "data:image/svg+xml;base64," + dataUrl.split(",")[1];
  await img.decode();

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 600;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 600, 600);
  ctx.drawImage(img, 0, 0, 600, 600);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
};

const InitialValue = {
  empid: "",
  fname: "",
  lname: "",
  phone1: "",
  phone2: "",
  email: "",
  website: "https://eternalgardens.ph/",
  company: "Eternal Gardens",
  title: "",
};

const contactForm = reactive(InitialValue);
const base64Image = ref('');
const imageLoading = ref(false);
const imageLoaded = ref(false);
const extracting = ref(false);
const qrCodeStore = useQrCodeStore();
const notify = useNotify();
const imageUrl = ref(QRplaceholder);

const downloadImage = async () => {
  if (imageUrl.value == '' || imageUrl.value == null) {
    notify.showNotify('negative', 'Failed to download image');
    return;
  }

  // Create an anchor element to trigger the download
  const link = document.createElement('a');
  link.href = imageUrl.value;
  link.download = 'qr_code.png';
  document.body.appendChild(link);
  link.click();

  // Clean up: remove link and revoke Blob URL
  document.body.removeChild(link);
  URL.revokeObjectURL(blobUrl);
};

const resetQrCode = () => {
  imageLoaded.value = false;
  imageUrl.value = QRplaceholder;
};

const extract = async () => {
  if (contactForm.empid == '' || contactForm.empid == null) {
    notify.showNotify('warning', 'Please provide employee id.');
    return;
  }

  extracting.value = true;
  try {
    const response = await qrCodeStore.getEmpData(contactForm.empid);
    if (response.status == 200) {
      notify.showNotify('positive', 'Record found.');
      populateForm(response.data.data);
      resetQrCode();
    } else {
      notify.showNotify('warning', `Response status ${response.status}`);
    }
  } catch (error) {
    notify.showNotify(
      "negative",
      `${error.response?.data?.message || "An error occurred."}`
    );
  }
  extracting.value = false;
};

const populateForm = (data) => {
  console.log(data.HTelno == null);
  contactForm.fname = data.Fname != null ? data.Fname : '';
  contactForm.lname = data.Lname != null ? data.Lname : '';
  contactForm.phone1 = data.HTelno != null ? data.HTelno : '';
  contactForm.email = data.Email != null ? data.Email : '';
  contactForm.title = data.Positn != null ? data.Positn : '';
};

const validate = () => {
  imageLoading.value = true;

  if (contactForm.fname == "") {
    notify.showNotify('warning', 'Please provide a first name.');
  } else if (contactForm.phone1 == "") {
    notify.showNotify('warning', 'Please provide a mobile number.');
  } else if (contactForm.phone1.length != 11 || contactForm.phone1[0] != '0') {
    notify.showNotify('warning', 'Please follow this mobile number format: 09123456789');
  } else if (contactForm.phone1 == "") {
    notify.showNotify('warning', 'Please provide atleast 1 contact number');
  } else {
    sumbit();
  }

  imageLoading.value = false;
};

const sumbit = async () => {
  try {
    const response = await qrCodeStore.generateQrCode(contactForm);
    if (response.status == 200) {
      base64Image.value = response.data.image;

      // Create a Blob from the base64 image data
      const blob = await svgToPng(base64Image.value);
      imageUrl.value = URL.createObjectURL(blob);

      imageLoaded.value = true;
      notify.showNotify('positive', 'Successfully generate qrcode.');
    } else {
      notify.showNotify('warning', `Response status ${response.status}`);
    }
  } catch (error) {
    notify.showNotify(
      "negative",
      `${error.response?.data?.message || "An error occurred."}`
    );
  }
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <div class="row flex justify-center ">
      <div class="q-col-gutter-x-md col-12 row" style="max-width: 1000px; width: 100%">

        <!-- Left Panel  -->
        <div class="col-12 col-sm-4">
          <div class="row">

            <!-- system -->
            <div class="col-12 col-sm-12 q-pb-md">
              <q-card>
                <q-card-section class="q-px-lg">
                  <div class="q-pb-sm text-weight-bold">System</div>
                  <div class="row ">
                    <InputForm design="col-8 col-sm-12 q-pa-none q-pb-sm" dense :model="contactForm" id="empid"
                      label="Empid" icon="person" type="integer">
                    </InputForm>
                    <div class=" col-4 col-sm-12 q-pb-sm flex justify-end ">
                      <q-btn color="yellow-7 text-weight-bolder" @click="extract" :loading="extracting">extract</q-btn>
                    </div>
                  </div>
                </q-card-section>
              </q-card>
            </div>

            <!-- qr code -->
            <div class="col-6 col-sm-12 q-pb-md">
              <q-card>
                <q-card-section class="q-pa-lg">
                  <div class="flex justify-center">
                    <q-img :src="imageUrl" fit="contain" :style="{ opacity: imageLoaded ? 1 : 0.5 }">
                      <template v-slot:imageLoading>
                        <q-spinner-gears color="white" />
                      </template>
                    </q-img>
                  </div>
                </q-card-section>
              </q-card>
            </div>

            <!-- donwload button -->
            <div class="col-6 col-sm-12 q-pb-md">
              <div class="row justify-end col-2">
                <q-btn color="deep-orange-5" push :disabled="!imageLoaded" @click="downloadImage" style="width: 100%">
                  <div class="flex row items-center q-pr-md q-pl-sm q-py-sm">
                    <div class="flex justify-center items-center q-pr-md">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                        class="lucide lucide-download">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" x2="12" y1="15" y2="3" />
                      </svg>
                    </div>
                    <div class="text-center">
                      <div class="text-weight-bolder text-subtitle1">DOWNLOAD PNG</div>
                    </div>
                  </div>
                </q-btn>
              </div>
            </div>

          </div>
        </div>

        <!-- Rigth Panel -->
        <div class="col-12 col-sm-8">
          <q-card>
            <q-card-section class="q-pt-lg q-px-lg">
              <div class="text-h6">Contact Information</div>
            </q-card-section>
            <q-card-section class="q-pt-lg q-px-lg q-pb-none">
              <div class="flex row q-col-gutter-x-lg q-col-gutter-y-xs">
                <InputForm design="col-12 col-sm-6" :model="contactForm" id="fname" label="First Name" icon="person"
                  required>
                </InputForm>
                <InputForm design="col-12 col-sm-6" :model="contactForm" id="lname" label="Last Name" icon="person">
                </InputForm>
                <InputForm design="col-12 col-sm-6" :model="contactForm" id="phone1" label="Phone 1" maxlength="11"
                  icon="person" required type="phone"></InputForm>
                <InputForm design="col-12 col-sm-6" :model="contactForm" id="phone2" label="Phone 2" maxlength="11"
                  icon="person" type="phone">
                </InputForm>
                <InputForm design="col-12" :model="contactForm" id="email" label="Email" icon="person" type="email">
                </InputForm>
                <InputForm design="col-12 col-sm-6" :model="contactForm" id="company" label="Company" icon="person">
                </InputForm>
                <InputForm design="col-12 col-sm-6" :model="contactForm" id="title" label="Position" icon="person">
                </InputForm>
                <InputForm design="col-12" :model="contactForm" id="website" label="Website" icon="person">
                </InputForm>
              </div>
            </q-card-section>
            <q-card-section class="q-px-lg q-pt-none q-pb-lg flex justify-end">
              <q-btn class="q-pa-sm q-pr-md" color="primary" icon="autorenew" rounded label="Generate Qr code"
                @click="validate" />
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>
  </PageWrapper>
</template>
