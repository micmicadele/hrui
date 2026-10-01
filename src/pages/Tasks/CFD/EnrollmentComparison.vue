<script setup>
import { computed, ref } from "vue";
import { api } from "src/boot/axios";
import { normalizeEnrollment } from "./enrollment-data";
import { normalizePhotos } from "./enrollment-photos";
const props = defineProps({ current: Object, proposed: Object, compare: { type: Boolean, default: true } });
const currentData = computed(() => normalizeEnrollment(props.current || {}));
const proposedData = computed(() => normalizeEnrollment(props.proposed || {}));
const preview = ref(null);
const fields = [["unit", "House number"], ["street", "Street"], ["lot", "Lot"], ["building", "Building"], ["subd", "Subdivision"], ["region", "Region"], ["province", "Province"], ["city", "City / Municipality"], ["brgy", "Barangay"]];
const text = (value) => String(value?.label ?? value ?? "").trim();
const differs = (a, b) => text(a).toLowerCase() !== text(b).toLowerCase();
const sections = computed(() => [
  { prefix: "h", title: "Present address", key: "presentAddress", icon: "home" },
  { prefix: "p", title: "Provincial address", key: "provincialAddress", icon: "location_on" },
].map((section) => {
  const rows = fields.map(([key, label]) => ({ label,
    before: text(currentData.value[section.prefix + key]), after: text(proposedData.value[section.prefix + key]),
    changed: props.compare && differs(currentData.value[section.prefix + key], proposedData.value[section.prefix + key]),
  }));
  if (!rows.some((row) => row.before || row.after)) rows.push({ label: "Address", before: text(currentData.value[section.key]), after: text(proposedData.value[section.key]), changed: props.compare && differs(currentData.value[section.key], proposedData.value[section.key]) });
  const photoKey = section.key + "Photo";
  const photoChanged = props.compare && text(currentData.value[photoKey]) !== text(proposedData.value[photoKey]);
  return { ...section, rows: rows.filter((row) => row.before || row.after), photoChanged,
    photos: (props.compare ? [{ label: "Previous photo", path: currentData.value[photoKey] }, { label: "Submitted photo", path: proposedData.value[photoKey], submitted: true }] : [{ label: "Home photo", path: proposedData.value[photoKey] }]).flatMap((group) => {
      const paths = normalizePhotos(group.path);
      return paths.length ? paths.map((path, index) => ({ ...group, path, label: `${group.label} ${index + 1}` })) : [{ ...group, path: "" }];
    }),
  };
}));
const photoUrl = (value) => {
  if (!value) return "";
  const path = String(value).trim().replace(/\\/g, "/");
  if (/^(https?:|blob:|data:)/i.test(path)) return path;
  return `${api.defaults.baseURL}/${encodeURI(path.replace(/^\/+/, "").replace(/^(storage\/app\/public|app\/public|public)\//i, "storage/"))}`;
};
</script>

<template>
  <div class="enrollment-review">
    <section class="employee-summary">
      <div class="employee-details">
        <h2>{{ proposedData.employeeName || 'Employee' }}</h2>
        <div class="employee-meta">
          <span v-if="proposedData.empId">ID {{ proposedData.empId }}</span>
          <span v-if="proposedData.position">{{ proposedData.position }}</span>
          <span v-if="proposedData.department">{{ proposedData.department }}</span>
          <span v-if="proposedData.branch">{{ proposedData.branch }}</span>
        </div>
      </div>
    </section>
    <section v-for="section in sections" :key="section.key" class="address-review">
      <header class="address-header">
        <q-icon :name="section.icon" size="23px" color="primary" /><h3>{{ section.title }}</h3>
      </header>
      <div class="address-body">
        <div class="address-values" :class="{ single: !compare }" role="table" :aria-label="section.title">
          <div class="values-head" role="row"><span role="columnheader">Address details</span><span v-if="compare" role="columnheader">Previous</span><span role="columnheader">{{ compare ? 'Submitted changes' : 'Submitted address' }}</span></div>
          <div v-for="row in section.rows" :key="row.label" class="values-row" :class="{ changed: row.changed }" role="row">
            <div class="field-label" role="rowheader">{{ row.label }}</div>
            <div v-if="compare" class="previous-value" role="cell">{{ row.before || 'Not provided' }}</div>
            <div class="submitted-value" role="cell"><q-icon v-if="row.changed" name="east" size="14px" color="primary" class="q-mr-sm" aria-label="Changed" />{{ row.after || 'Not provided' }}</div>
          </div>
          <div v-if="!section.rows.length" class="q-pa-md text-grey-7">No address details provided.</div>
        </div>
        <div class="review-photos">
          <div v-for="photo in section.photos" :key="photo.label">
            <div class="photo-label">{{ photo.label }} <q-badge v-if="section.photoChanged && photo.submitted" color="amber-2" text-color="brown-9" label="Changed" /></div>
            <button v-if="photo.path" type="button" class="photo-button" :aria-label="`View ${section.title}: ${photo.label}`" @click="preview = { url: photoUrl(photo.path), title: `${section.title} — ${photo.label}` }">
              <q-img :src="photoUrl(photo.path)" fit="contain" height="200px"><template #error><div class="absolute-full flex flex-center bg-grey-2 text-grey-7">Photo unavailable</div></template></q-img>
              <span class="photo-expand"><q-icon name="open_in_full" /> View full photo</span>
            </button>
            <div v-else class="photo-empty"><q-icon name="image_not_supported" size="28px" /><span>No photo provided</span></div>
          </div>
        </div>
      </div>
    </section>
    <q-dialog :model-value="!!preview" @update:model-value="preview = null">
      <q-card v-if="preview" class="photo-preview">
        <q-toolbar><div class="text-weight-medium">{{ preview.title }}</div><q-space /><q-btn flat round icon="close" aria-label="Close photo" v-close-popup /></q-toolbar>
        <q-img :src="preview.url" fit="contain" style="height: 75vh"><template #error><div class="absolute-full flex flex-center bg-grey-2 text-grey-7">Photo unavailable</div></template></q-img>
      </q-card>
    </q-dialog>
  </div>
</template>

<style scoped>
.enrollment-review { max-width: 1240px; margin: 0 auto; padding: 28px 32px; color: #263a50; }
.employee-summary { padding: 16px 20px; background: #fff; border: 1px solid #e3eaf2; border-radius: 10px; }
.employee-details { flex: 1; min-width: 0; }
.employee-details h2 { font-size: 18px; line-height: 1.4; margin: 0 0 6px; font-weight: 600; }
.employee-meta { display: flex; flex-wrap: wrap; gap: 6px 0; font-size: 14px; line-height: 1.6; color: #53677d; }
.employee-meta span { overflow-wrap: anywhere; }
.employee-meta span + span::before { content: "\00b7"; padding: 0 10px; color: #8292a3; }
.address-review { margin-top: 24px; background: white; border: 1px solid #e3eaf2; border-radius: 14px; overflow: hidden; }
.address-review:first-child { margin-top: 0; }
.address-header { display: flex; align-items: center; gap: 10px; padding: 18px 24px; border-bottom: 1px solid #e9eef5; }
.address-header h3 { margin: 0; font-size: 20px; line-height: 1.5; font-weight: 600; }
.address-body { padding: 24px; }
.address-values { border: 1px solid #e5ebf2; border-radius: 10px; overflow: hidden; }
.values-head, .values-row { display: grid; grid-template-columns: 190px minmax(0, 1fr) minmax(0, 1fr); }
.single .values-head, .single .values-row { grid-template-columns: 190px minmax(0, 1fr); }
.values-head { background: #f6f8fb; color: #40536a; font-size: 14px; font-weight: 600; }
.values-head > :last-child { color: #1765ab; background: #f0f6fd; }
.values-head > *, .values-row > * { padding: 16px 20px; line-height: 1.65; overflow-wrap: anywhere; }
.values-row { font-size: 16px; border-top: 1px solid #edf1f5; }
.field-label { color: #465a70; font-size: 14px; font-weight: 600; background: #fafbfd; }
.previous-value { color: #40536a; }
.submitted-value { font-weight: 500; border-left: 1px solid #edf1f5; }
.changed .submitted-value { color: #155d9f; background: #edf5ff; box-shadow: inset 3px 0 #3d8bce; }
.review-photos { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-top: 24px; }
.review-photos > div { border: 1px solid #e3eaf2; border-radius: 12px; overflow: hidden; background: #f8fafc; }
.photo-label { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; padding: 16px 20px; background: white; border-bottom: 1px solid #e9eef5; }
.photo-button { position: relative; display: block; width: 100%; padding: 16px 16px 0; cursor: pointer; background: #f8fafc; border: 0; color: #476580; transition: background .15s; }
.photo-button:hover { background: #edf4fc; }
.photo-button:focus-visible { outline: 3px solid #1765ab; outline-offset: -3px; }
.photo-button :deep(.q-img) { border-radius: 6px; }
.photo-expand { display: flex; justify-content: center; align-items: center; gap: 7px; padding: 14px; font-size: 14px; font-weight: 500; }
.photo-empty { height: 248px; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 10px; color: #596d83; font-size: 14px; }
.photo-preview { width: 1000px; max-width: 95vw; border-radius: 12px; }
@media (max-width: 700px) {
  .employee-summary { padding: 14px 16px; }
  .enrollment-review { padding: 16px; }
  .address-body { padding: 12px; }
  .values-head, .values-row { grid-template-columns: 110px minmax(0, 1fr) minmax(0, 1fr); }
  .single .values-head, .single .values-row { grid-template-columns: 110px minmax(0, 1fr); }
  .values-head > *, .values-row > * { padding: 10px 8px; }
  .values-row { font-size: 14px; }
  .review-photos { grid-template-columns: 1fr; }
  .address-header { padding: 16px; }
}
@media (max-width: 480px) {
  .values-head { display: none; }
  .values-row, .single .values-row { grid-template-columns: 1fr; }
  .field-label { border-bottom: 1px solid #edf1f5; }
  .previous-value::before { content: "Previous"; }
  .submitted-value::before { content: "Submitted"; }
  .previous-value::before, .submitted-value::before { display: block; font-size: 12px; font-weight: 600; color: #53677d; margin-bottom: 4px; }
  .submitted-value { border-left: 0; }
}
</style>
