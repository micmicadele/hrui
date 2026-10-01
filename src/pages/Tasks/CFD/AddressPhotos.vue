<script setup>
import { computed, onUnmounted, ref, watch } from "vue";
import { useQuasar } from "quasar";
import { api } from "src/boot/axios";
import { MAX_ADDRESS_PHOTOS, normalizePhotos } from "./enrollment-photos";

const props = defineProps({
  modelValue: [Array, String, Object],
  label: String,
  readonly: Boolean,
});
const emit = defineEmits(["update:modelValue"]);
const $q = useQuasar();
const photos = computed(() => normalizePhotos(props.modelValue));
const previews = ref([]);
const selected = ref(null);
const fileInput = ref(null);
const dragDepth = ref(0);
const remaining = computed(() => MAX_ADDRESS_PHOTOS - photos.value.length);
const chooseFiles = () => fileInput.value?.click();
const onFileChange = (event) => {
  add(Array.from(event.target.files || []));
  event.target.value = "";
};
const onDrop = (event) => {
  dragDepth.value = 0;
  add(Array.from(event.dataTransfer?.files || []));
};
const release = () =>
  previews.value.forEach((photo) => {
    if (photo.url.startsWith("blob:")) URL.revokeObjectURL(photo.url);
  });
const photoUrl = (photo) => {
  if (photo instanceof File) return URL.createObjectURL(photo);
  const path = String(photo).trim().replace(/\\/g, "/");
  if (/^(https?:|blob:|data:)/i.test(path)) return path;
  return `${api.defaults.baseURL}/${encodeURI(
    path
      .replace(/^\/+/, "")
      .replace(/^(storage\/app\/public|app\/public|public)\//i, "storage/")
  )}`;
};
watch(
  photos,
  (items) => {
    release();
    previews.value = items.map((photo, index) => ({
      url: photoUrl(photo),
      name: photo.name || `Photo ${index + 1}`,
      error: false,
    }));
  },
  { immediate: true }
);
onUnmounted(release);
const add = (files) => {
  if (props.readonly) return;
  const incoming = normalizePhotos(files);
  if (!incoming.length) return;
  if (
    incoming.some(
      (file) =>
        !/\.(jpe?g|png)$/i.test(file.name) ||
        !["image/jpeg", "image/png"].includes(file.type) ||
        file.size > 5 * 1024 * 1024
    )
  ) {
    rejected();
    return;
  }
  const next = [...photos.value, ...incoming];
  if (next.length > MAX_ADDRESS_PHOTOS) {
    $q.notify({
      type: "negative",
      message: `Choose up to ${MAX_ADDRESS_PHOTOS} photos per address.`,
    });
    return;
  }
  emit("update:modelValue", next);
};
const remove = (index) =>
  emit(
    "update:modelValue",
    photos.value.filter((_, i) => i !== index)
  );
const rejected = () =>
  $q.notify({
    type: "negative",
    message: "Choose JPG or PNG images, up to 5 MB each.",
  });
</script>

<template>
  <div class="address-photo-field">
    <section
      class="photo-studio"
      :aria-label="label"
      :class="{ 'is-dragging': dragDepth > 0 && !readonly }"
      @dragenter.prevent="dragDepth++"
      @dragover.prevent
      @dragleave.prevent="dragDepth = Math.max(0, dragDepth - 1)"
      @drop.prevent="onDrop"
    >
      <input
        ref="fileInput"
        type="file"
        class="file-input"
        multiple
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        :disabled="readonly || !remaining"
        tabindex="-1"
        :aria-label="`Choose ${label}`"
        @change="onFileChange"
      />
      <header class="studio-header">
        <div>
          <h3><q-icon name="photo_library" size="19px" />{{ label }}</h3>
          <p v-if="readonly">Photos on this request</p>
        </div>
        <div
          class="gallery-status"
          :class="{ complete: photos.length === MAX_ADDRESS_PHOTOS }"
          aria-live="polite"
        >
          <q-icon
            v-if="photos.length === MAX_ADDRESS_PHOTOS"
            name="check"
            size="14px"
          />
          <span>{{ photos.length }} / {{ MAX_ADDRESS_PHOTOS }}</span>
        </div>
      </header>
      <div v-if="!readonly && !photos.length" class="empty-upload">
        <div class="empty-upload-icon" aria-hidden="true">
          <q-icon name="image" size="52px" />
          <span><q-icon name="add" size="21px" /></span>
        </div>
        <div class="empty-upload-copy">
          <h4>Add Photos</h4>
          <p>Drag and drop photos here</p>
        </div>
        <q-btn
          unelevated
          no-caps
          label="Choose Photos"
          class="empty-upload-button"
          @click="chooseFiles"
        />
      </div>
      <div v-else-if="photos.length" class="gallery-grid">
        <template v-for="index in previews.length" :key="index">
          <article v-if="previews[index - 1]" class="gallery-card">
            <button
              type="button"
              class="photo-surface"
              :disabled="previews[index - 1].error"
              :aria-label="`Preview ${label}, photo ${index}`"
              @click="selected = previews[index - 1]"
            >
              <q-img
                v-if="!previews[index - 1].error"
                :src="previews[index - 1].url"
                fit="cover"
                class="gallery-image"
                @error="previews[index - 1].error = true"
              />
              <span v-else class="image-error"
                ><q-icon name="broken_image" size="30px" />Photo
                unavailable</span
              >
              <span
                v-if="!previews[index - 1].error"
                class="thumbnail-zoom"
                aria-hidden="true"
                ><q-icon name="open_in_full" size="16px"
              /></span>
            </button>
            <q-btn
              v-if="!readonly"
              unelevated
              round
              dense
              icon="close"
              class="remove-photo"
              :aria-label="`Remove ${label}, photo ${index}`"
              @click="remove(index - 1)"
              ><q-tooltip>Remove photo</q-tooltip></q-btn
            >
          </article>
        </template>
        <button
          v-if="!readonly && remaining"
          type="button"
          class="add-thumbnail"
          @click="chooseFiles"
        >
          <span class="add-thumbnail-icon"
            ><q-icon name="add" size="24px"
          /></span>
          <span>Add Another Photo</span>
        </button>
      </div>
      <div v-if="readonly && !photos.length" class="empty-gallery">
        <q-icon name="photo_library" size="30px" />No photos added.
      </div>
      <footer v-if="!readonly && !photos.length" class="studio-footer">
        <div class="empty-upload-note">
          You can upload up to 3 photos (JPG, PNG).<br />
          Max 5 MB per photo.
        </div>
      </footer>
      <div v-if="dragDepth > 0 && !readonly" class="drop-overlay">
        <q-icon name="cloud_upload" size="46px" /><strong
          >Drop photos to add them</strong
        ><span
          >Up to {{ remaining }} more
          {{ remaining === 1 ? "photo" : "photos" }}</span
        >
      </div>
    </section>
    <q-dialog :model-value="!!selected" @hide="selected = null">
      <q-card class="preview-dialog">
        <q-card-section class="row items-center q-gutter-sm"
          ><div>
            <div class="text-subtitle1 text-weight-medium">{{ label }}</div>
            <div class="text-caption text-grey-7">{{ selected?.name }}</div>
          </div>
          <q-space /><q-btn
            v-close-popup
            flat
            round
            dense
            icon="close"
            aria-label="Close preview"
        /></q-card-section>
        <q-card-section class="q-pt-none"
          ><q-img
            v-if="selected"
            :src="selected.url"
            fit="contain"
            style="max-height: 72vh"
        /></q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<style scoped>
.photo-studio {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  color: #2c4059;
}
.file-input {
  display: none;
}
.studio-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.studio-header h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.5;
}
.studio-header h3 > .q-icon {
  color: #6b86a5;
}
.studio-header p {
  margin: 3px 0 0;
  color: #7a899b;
  font-size: 12px;
}
.gallery-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  padding: 4px 8px;
  border: 1px solid #e4eaf2;
  border-radius: 6px;
  color: #6d8098;
  background: #fff;
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.gallery-status.complete {
  border-color: #dcece2;
  background: #f1f8f4;
  color: #3e7d5e;
}
.empty-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 14px;
  padding: 22px;
  border: 1px dashed #abc5e6;
  border-radius: 12px;
  background: linear-gradient(120deg, #f4f8ff, #fafcff);
  transition: background 0.18s, border-color 0.18s;
}
.empty-upload:focus-within,
.empty-upload:hover {
  border-color: #6492cf;
  background: #f1f6ff;
}
.empty-upload-icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a2b9d9;
}
.empty-upload-icon > span {
  position: absolute;
  top: -4px;
  right: -5px;
  width: 25px;
  height: 25px;
  border: 3px solid #f4f8ff;
  border-radius: 50%;
  background: #276fd2;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}
.empty-upload h4 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.5;
  color: #294362;
}
.empty-upload p {
  margin: 4px 0 0;
  font-size: 12px;
  color: #7b8da5;
}
.empty-upload-button {
  min-height: 36px;
  padding: 0 18px;
  border-radius: 7px;
  background: #236bd0;
  color: white;
  font-size: 12px;
  box-shadow: 0 2px 4px #236bd014;
}
.studio-footer {
  margin-top: 10px;
}
.empty-upload-note {
  font-size: 11px;
  color: #8391a4;
  line-height: 1.6;
}
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 132px));
  gap: 12px;
  padding: 12px;
  border-radius: 12px;
  background: #f6f8fb;
  border: 1px solid #edf1f6;
}
.gallery-card {
  position: relative;
  min-width: 0;
  overflow: hidden;
  border: 1px solid #e0e6ef;
  border-radius: 9px;
  background: white;
  box-shadow: 0 2px 4px #1f3d5d08;
}
.photo-surface {
  display: block;
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  border: 0;
  padding: 0;
  overflow: hidden;
  background: #eef2f7;
  cursor: zoom-in;
}
.gallery-image {
  height: 100%;
  transition: transform 0.2s;
}
.photo-surface:hover .gallery-image {
  transform: scale(1.035);
}
.thumbnail-zoom {
  position: absolute;
  bottom: 7px;
  right: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 27px;
  height: 27px;
  border-radius: 6px;
  color: white;
  background: #233c5ac9;
  opacity: 0;
  transition: opacity 0.15s;
}
.photo-surface:hover .thumbnail-zoom,
.photo-surface:focus-visible .thumbnail-zoom {
  opacity: 1;
}
.remove-photo {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 26px;
  height: 26px;
  min-height: 26px;
  font-size: 10px;
  color: #50657e;
  background: #fffffff5;
  box-shadow: 0 1px 5px #21395526;
}
.remove-photo:hover {
  color: #b14450;
  background: #fff0f2;
}
.add-thumbnail {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: 0;
  aspect-ratio: 1;
  padding: 10px 6px;
  border: 1px dashed #b9cde7;
  border-radius: 9px;
  background: #fff;
  color: #3774bc;
  cursor: pointer;
  font: inherit;
  font-size: 11px;
  font-weight: 500;
  transition: background 0.15s, border-color 0.15s;
}
.add-thumbnail-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  background: #edf4ff;
  border-radius: 50%;
  color: #3679ce;
}
.add-thumbnail:hover {
  background: #edf4ff;
  border-color: #6092cd;
}
.image-error {
  display: flex;
  height: 100%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px;
  font-size: 11px;
  color: #7d8ea4;
}
.empty-gallery {
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 10px;
  background: #f6f8fb;
  color: #8291a4;
  font-size: 12px;
}
.drop-overlay {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: #f0f6fffa;
  border: 2px dashed #6c9ad7;
  border-radius: 12px;
  color: #3475c8;
  pointer-events: none;
}
.drop-overlay strong {
  font-size: 16px;
}
.drop-overlay span {
  font-size: 12px;
}
.preview-dialog {
  width: 900px;
  max-width: 94vw;
  border-radius: 14px;
}
.add-thumbnail:focus-visible,
.photo-surface:focus-visible {
  outline: 3px solid #4386d8;
  outline-offset: -3px;
}
@media (max-width: 420px) {
  .empty-upload {
    padding: 18px 14px;
    gap: 12px;
  }
  .gallery-grid {
    padding: 8px;
    gap: 8px;
  }
  .studio-header h3 {
    font-size: 12px;
  }
  .add-thumbnail {
    font-size: 10px;
    gap: 7px;
  }
  .add-thumbnail-icon {
    width: 28px;
    height: 28px;
  }
}
@media (hover: none) {
  .thumbnail-zoom {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .gallery-image,
  .thumbnail-zoom,
  .empty-upload,
  .add-thumbnail {
    transition: none;
  }
}
</style>
