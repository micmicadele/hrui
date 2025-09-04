<script setup>
import { useNotify } from "src/pages/Others/QrCode/components/useNotify";
import { toRefs } from "vue";

const props = defineProps({
    dialog: Object,
});

const { dialog } = toRefs(props);

const notify = useNotify();

const downloadImage = async () => {

    if (dialog.value.img_url == '' || dialog.value.img_url == null) {
        notify.showNotify('negative', 'Failed to download image');
        return;
    }

    // Create an anchor element to trigger the download
    const link = document.createElement('a');
    link.href = dialog.value.img_url;
    link.download = `${dialog.value.EmpID}_contact_card_qr_code.png`;
    document.body.appendChild(link);
    link.click();

    // Clean up: remove link and revoke Blob URL
    document.body.removeChild(link);
};
</script>
<template>
    <!--Confirmation Dialog-->
    <q-dialog v-model="dialog.show" persistent>
        <q-card>
            <q-card-section class="row items-center">
                <q-avatar :icon="dialog.icon" color="primary" text-color="white" />
                <span class="q-ml-sm">{{ dialog.title }}</span>
            </q-card-section>
            <q-card-section class="row items-center q-pa-md">
                <q-avatar rounded class="col-12 q-pa-md">
                    <img :src="dialog.img_url">
                </q-avatar>
            </q-card-section>

            <q-card-actions align="right">
                <q-btn dense flat label="Close" color="red" v-close-popup @click="() => (dialog.show = !dialog.show)" />
                <q-btn dense flat label="Print" color="primary" @click="downloadImage" v-close-popup />
            </q-card-actions>
        </q-card>
    </q-dialog>
</template>
