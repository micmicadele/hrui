import { ref } from "vue";
import { reArrangeArray } from "./utilities";

export function useTableReorder(data, key) {
  const draggedRow = ref(null);

  function onMutation(mutationList) {
    try {
      mutationList.forEach((mutation) => {
        if (mutation.type === "childList" || mutation.type === "attributes") {
          // Update in place
          const rearranged = reArrangeArray(data.body);
          data.body.length = 0; // Clear the array while keeping the reference
          data.body.push(...rearranged); // Push updated items back
        }
      });
    } catch (error) {
      console.error("Error in mutation observer:", error);
    }
  }

  function onDragStart(row) {
    draggedRow.value = row;
  }

  function onDrop(targetRow) {
    if (!draggedRow.value) return;
    try {
      let body = data.body;

      // Swap the orders of the dragged and target rows
      const draggedIndex = body.findIndex(
        (r) => r[key] === draggedRow.value[key]
      );
      const targetIndex = body.findIndex((r) => r[key] === targetRow[key]);
      if (draggedIndex === -1 || targetIndex === -1) return;
      if (draggedIndex !== -1 && targetIndex !== -1) {
        const temp = body[draggedIndex].order;
        body[draggedIndex].order = body[targetIndex].order;
        body[targetIndex].order = temp;

        // Sort in place
        body.sort((a, b) => a.order - b.order);
      }

      draggedRow.value = null;
    } catch (error) {
      console.error("Error in mutation observer:", error);
    }
  }

  function onDragEnd() {
    draggedRow.value = null;
  }

  return {
    draggedRow,
    onMutation,
    onDragStart,
    onDrop,
    onDragEnd,
  };
}
