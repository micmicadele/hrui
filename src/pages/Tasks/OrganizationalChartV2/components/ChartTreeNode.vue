<script setup>
import { computed, ref } from "vue";
import { groupReports } from "../groupReports.mjs";
import { jobClassOffsets } from "../jobClassOffsets.mjs";
import placeholder from "src/assets/placeholder.png";
import EmployeeResponsibilities from "./EmployeeResponsibilities.vue";
const props = defineProps({
  node: { type: Object, required: true },
  disabled: Boolean,
  depth: { type: Number, default: 0 },
  branchIndex: { type: Number, default: 0 },
  classOffset: { type: Number, default: 0 },
});
const colors = ["#accff7", "#ffd4b5", "#b1e6e6", "#f7bfc6", "#d8cef1"];
defineEmits(["add", "remove"]);
const collapsed = ref(false);
const responsibilitiesPopup = ref(null);
const reportGroups = computed(() => groupReports(props.node.children));
const reportOffsets = computed(() => jobClassOffsets(props.node.children));
function offsetFor(label) {
  return reportOffsets.value.get(String(label || "").trim().toUpperCase()) || 0;
}
function photoError(event) {
  if (event.target.getAttribute("src") !== placeholder)
    event.target.src = placeholder;
}
</script>

<template>
  <li class="tree-node" :style="{ '--class-offset': `${classOffset}px` }">
    <q-card
      bordered
      flat
      class="person-card"
      :style="{
        backgroundColor:
          depth === 0 ? '#eeeeee' : colors[branchIndex % colors.length],
      }"
    >
      <q-card-section
        class="person-details"
        tabindex="0"
        :aria-label="`${node.Name}, view job responsibilities`"
        @mouseenter="responsibilitiesPopup?.open()"
        @mouseleave="responsibilitiesPopup?.close()"
        @focus="responsibilitiesPopup?.open()"
        @blur="responsibilitiesPopup?.close()"
        @click="responsibilitiesPopup?.open()"
        @keydown.enter.prevent="responsibilitiesPopup?.open()"
        @keydown.space.prevent="responsibilitiesPopup?.open()"
      >
        <EmployeeResponsibilities
          ref="responsibilitiesPopup"
          :employee="node"
        />
        <q-avatar size="46px" class="person-photo">
          <img
            :src="node.img_src || placeholder"
            :alt="`${node.Name} photo`"
            style="object-fit: cover"
            @error="photoError"
          />
        </q-avatar>
        <div class="person-copy">
          <div class="person-name" :title="node.Name">{{ node.Name }}</div>
          <div class="person-position" :title="node.Position">
            {{ node.Position || "Position not specified" }}
          </div>
          <div
            class="person-classification"
            :title="node.job_classification || 'Unclassified'"
          >
            {{ node.job_classification || "Unclassified" }}
          </div>
        </div>
        <q-btn
          flat
          round
          dense
          size="sm"
          icon="more_horiz"
          class="person-menu"
          @mouseenter.stop="responsibilitiesPopup?.close()"
          @click.stop="responsibilitiesPopup?.close()"
          :aria-label="`Actions for ${node.Name}`"
          :disable="disabled"
        >
          <q-menu>
            <q-list style="min-width: 170px">
              <q-item clickable v-close-popup @click="$emit('add', node)">
                <q-item-section avatar
                  ><q-icon name="person_add" color="primary"
                /></q-item-section>
                <q-item-section>Add employee</q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="$emit('remove', node)">
                <q-item-section avatar
                  ><q-icon name="person_remove" color="negative"
                /></q-item-section>
                <q-item-section>Remove</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
      </q-card-section>
      <q-btn
        v-if="node.children.length"
        round
        dense
        size="xs"
        class="collapse-button"
        :icon="collapsed ? 'add' : 'remove'"
        :aria-label="`${collapsed ? 'Expand' : 'Collapse'} reports for ${
          node.Name
        }`"
        :aria-expanded="!collapsed"
        @click="collapsed = !collapsed"
      />
    </q-card>
    <ul v-if="reportGroups.length && !collapsed" class="tree-children">
      <li
        v-for="(group, index) in reportGroups"
        :key="group.label"
        class="tree-node job-class-group"
        :style="{ '--class-offset': `${offsetFor(group.label)}px` }"
      >
        <ul class="group-stack">
          <ChartTreeNode
            v-for="child in group.employees"
            :key="child.empid"
            :node="child"
            :depth="depth + 1"
            :branch-index="depth === 0 ? index : branchIndex"
            :disabled="disabled"
            @add="$emit('add', $event)"
            @remove="$emit('remove', $event)"
          />
        </ul>
      </li>
    </ul>
    <ul v-else-if="node.children.length && !collapsed" class="tree-children">
      <ChartTreeNode
        v-for="(child, index) in node.children"
        :key="child.empid"
        :node="child"
        :class-offset="offsetFor(child.job_classification)"
        :depth="depth + 1"
        :branch-index="depth === 0 ? index : branchIndex"
        :disabled="disabled"
        @add="$emit('add', $event)"
        @remove="$emit('remove', $event)"
      />
    </ul>
  </li>
</template>

<style scoped>
.tree-node {
  position: relative;
  padding: calc(32px + var(--class-offset, 0px)) 20px 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.person-card {
  position: relative;
  width: 280px;
  height: 168px;
  border: 1px solid #969fa5;
  border-radius: 6px;
  flex-shrink: 0;
  box-shadow: 0 1px 2px #00000012;
  overflow: visible;
}
.person-details {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 20px 10px 10px;
  height: 100%;
}
.person-copy {
  flex: 1;
  height: 100%;
  min-width: 0;
  overflow: hidden;
}
.person-photo {
  flex-shrink: 0;
  border: 2px solid white;
  background: white;
}
.person-name {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.15;
  color: #24313c;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.person-position {
  width: 100%;
  overflow-wrap: anywhere;
  font-size: 18px;
  color: #3e4d59;
  margin-top: 2px;
  line-height: 1.2;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.person-classification {
  max-width: 100%;
  margin-top: 2px;
  font-size: 18px;
  color: #3e4d59;
  line-height: 1.2;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.person-menu {
  position: absolute;
  right: 0;
  top: 0;
  color: #52606b;
  opacity: 0.45;
}
.person-card:hover .person-menu,
.person-card:focus-within .person-menu {
  opacity: 1;
}
.collapse-button {
  position: absolute;
  bottom: -9px;
  left: calc(50% - 9px);
  z-index: 1;
  background: white;
  color: #7a858d;
  border: 1px solid #d4d7da;
  min-width: 18px;
  min-height: 18px;
}
.tree-children {
  display: flex;
  padding: 24px 0 0;
  margin: 0;
  position: relative;
}
.tree-children::before {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  height: 24px;
  border-left: 1px solid #687681;
}
.tree-node::before,
.tree-node::after {
  content: "";
  position: absolute;
  top: 0;
  width: 50%;
  height: calc(32px + var(--class-offset, 0px));
  border-top: 1px solid #687681;
}
.tree-node::before {
  right: 50%;
}
.tree-node::after {
  left: 50%;
  border-left: 1px solid #687681;
}
.tree-node:first-child::before,
.tree-node:last-child::after {
  border-top: 0;
}
.tree-node:first-child::after {
  border-top-left-radius: 8px;
}
.tree-node:only-child::after {
  border-radius: 0;
}
.tree-node:only-child::before {
  display: none;
}
.group-stack {
  padding: 0;
  margin: 0;
  list-style: none;
}
.group-stack > :deep(.tree-node) {
  padding: 18px 0 0 28px;
}
/* A shared side rail connects every employee to the same approver. */
.group-stack > :deep(.tree-node)::before {
  display: block;
  top: 0;
  bottom: 0;
  left: 0;
  right: auto;
  width: 0;
  height: auto;
  border: 0;
  border-left: 1px solid #687681;
}
.group-stack > :deep(.tree-node)::after {
  top: 102px;
  left: 0;
  width: calc(50% - 126px);
  height: 0;
  border: 0;
  border-top: 1px solid #687681;
  border-radius: 0;
}
.group-stack > :deep(.tree-node):last-child::before {
  height: 102px;
  bottom: auto;
}
.group-stack {
  position: relative;
}
.group-stack::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 50%;
  border-top: 1px solid #687681;
}
</style>
