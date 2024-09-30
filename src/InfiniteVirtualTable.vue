<template>
  <div class="table-container" ref="containerRef" @wheel="handleWheel">
    <v-stage :config="stageSize" ref="stageRef">
      <v-layer ref="tableLayer">
        <v-group :config="groupConfig">
          <v-rect :config="totalSizeConfig" />
          <v-group ref="cellGroup"></v-group>
        </v-group>
      </v-layer>
    </v-stage>
    <div class="vertical-scrollbar" @mousedown.stop="startVerticalDrag">
      <div class="scrollbar-thumb" :style="verticalScrollbarThumbStyle"></div>
    </div>
    <div class="horizontal-scrollbar" @mousedown.stop="startHorizontalDrag">
      <div class="scrollbar-thumb" :style="horizontalScrollbarThumbStyle"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useElementSize } from '@vueuse/core';
import Konva from 'konva';

const data: string[][] = Array.from({ length: 100000 }, (_, rowIndex) =>
    Array.from({ length: 100 }, (_, colIndex) => `R${rowIndex + 1}C${colIndex + 1}`)
);

const containerRef = ref<HTMLDivElement | null>(null);
const { width, height } = useElementSize(containerRef);

const stageRef = ref<any>(null);
const tableLayer = ref<any>(null);
const cellGroup = ref<any>(null);

const cellWidth = 100;
const cellHeight = 30;
const scrollPosition = ref({ x: 0, y: 0 });

const totalWidth = computed(() => data[0].length * cellWidth);
const totalHeight = computed(() => data.length * cellHeight);

const stageSize = computed(() => ({
  width: width.value,
  height: height.value,
}));

const totalSizeConfig = computed(() => ({
  x: 0,
  y: 0,
  width: totalWidth.value,
  height: totalHeight.value,
  fill: 'white',
}));

const groupConfig = computed(() => ({
  x: -scrollPosition.value.x,
  y: -scrollPosition.value.y,
}));

const visibleRowCount = computed(() => Math.ceil(height.value / cellHeight) + 1);
const visibleColumnCount = computed(() => Math.ceil(width.value / cellWidth) + 1);

const startRowIndex = computed(() => Math.floor(scrollPosition.value.y / cellHeight));
const startColumnIndex = computed(() => Math.floor(scrollPosition.value.x / cellWidth));

let cellShapes: Konva.Shape[] = [];

const updateVisibleCells = () => {
  const group = cellGroup.value?.getNode();
  if (!group) return;

  group.destroyChildren();
  cellShapes = [];

  const endRowIndex = Math.min(startRowIndex.value + visibleRowCount.value, data.length);
  const endColumnIndex = Math.min(startColumnIndex.value + visibleColumnCount.value, data[0].length);

  for (let i = startRowIndex.value; i < endRowIndex; i++) {
    for (let j = startColumnIndex.value; j < endColumnIndex; j++) {
      const rect = new Konva.Rect({
        x: j * cellWidth,
        y: i * cellHeight,
        width: cellWidth,
        height: cellHeight,
        stroke: "lightgray",
        strokeWidth: 1,
      });

      const text = new Konva.Text({
        x: j * cellWidth + 5,
        y: i * cellHeight + 5,
        text: data[i][j],
        fontSize: 12,
        fontFamily: "Arial",
        fill: "black",
      });

      group.add(rect, text);
      cellShapes.push(rect, text);
    }
  }

  const layer = tableLayer.value?.getNode();
  if (layer) {
    layer.batchDraw();
  }};

const handleWheel = (e: WheelEvent) => {
  e.preventDefault();
  const newScrollY = Math.min(Math.max(0, scrollPosition.value.y + e.deltaY), totalHeight.value - height.value);
  const newScrollX = Math.min(Math.max(0, scrollPosition.value.x + e.deltaX), totalWidth.value - width.value);
  scrollPosition.value = { x: newScrollX, y: newScrollY };
  requestAnimationFrame(updateVisibleCells);
};

const verticalScrollbarThumbStyle = computed(() => {
  const thumbHeight = Math.max((height.value / totalHeight.value) * 100, 10);
  const thumbPosition = (scrollPosition.value.y / (totalHeight.value - height.value)) * (100 - thumbHeight);
  return {
    height: `${thumbHeight}%`,
    top: `${thumbPosition}%`,
  };
});

const horizontalScrollbarThumbStyle = computed(() => {
  const thumbWidth = Math.max((width.value / totalWidth.value) * 100, 10);
  const thumbPosition = (scrollPosition.value.x / (totalWidth.value - width.value)) * (100 - thumbWidth);
  return {
    width: `${thumbWidth}%`,
    left: `${thumbPosition}%`,
  };
});

const startVerticalDrag = (e: MouseEvent) => {
  e.preventDefault();
  document.addEventListener('mousemove', onVerticalDrag);
  document.addEventListener('mouseup', stopDrag);
};

const startHorizontalDrag = (e: MouseEvent) => {
  e.preventDefault();
  document.addEventListener('mousemove', onHorizontalDrag);
  document.addEventListener('mouseup', stopDrag);
};

const onVerticalDrag = (e: MouseEvent) => {
  if (!containerRef.value) return;
  const containerRect = containerRef.value.getBoundingClientRect();
  const scrollPercentage = (e.clientY - containerRect.top) / containerRect.height;
  const newScrollTop = scrollPercentage * (totalHeight.value - height.value);
  scrollPosition.value = { ...scrollPosition.value, y: newScrollTop };
  requestAnimationFrame(updateVisibleCells);
};

const onHorizontalDrag = (e: MouseEvent) => {
  if (!containerRef.value) return;
  const containerRect = containerRef.value.getBoundingClientRect();
  const scrollPercentage = (e.clientX - containerRect.left) / containerRect.width;
  const newScrollLeft = scrollPercentage * (totalWidth.value - width.value);
  scrollPosition.value = { ...scrollPosition.value, x: newScrollLeft };
  requestAnimationFrame(updateVisibleCells);
};

const stopDrag = () => {
  document.removeEventListener('mousemove', onVerticalDrag);
  document.removeEventListener('mousemove', onHorizontalDrag);
  document.removeEventListener('mouseup', stopDrag);
};

onMounted(() => {
  const stage = stageRef.value?.getNode();
  if (stage) {
    stage.container().style.position = 'absolute';
  }
  updateVisibleCells();
});

onUnmounted(() => {
  cellShapes.forEach(shape => shape.destroy());
  cellShapes = [];
});

</script>

<style scoped>
.table-container {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

.vertical-scrollbar {
  position: absolute;
  top: 0;
  right: 0;
  width: 10px;
  height: calc(100% - 10px);
  background-color: #f0f0f0;
  cursor: pointer;
}

.horizontal-scrollbar {
  position: absolute;
  bottom: 0;
  left: 0;
  width: calc(100% - 10px);
  height: 10px;
  background-color: #f0f0f0;
  cursor: pointer;
}

.scrollbar-thumb {
  position: absolute;
  background-color: #c0c0c0;
  border-radius: 5px;
}

.vertical-scrollbar .scrollbar-thumb {
  width: 100%;
}

.horizontal-scrollbar .scrollbar-thumb {
  height: 100%;
}
</style>