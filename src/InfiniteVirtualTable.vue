<template>
  <div class="table-container" ref="containerRef" @wheel="handleWheel">
    <v-stage :config="stageSize" ref="stageRef">
      <v-layer>
        <v-group :config="{
          x: -scrollPosition.x,

          y: -scrollPosition.y
        }" v-for="column in sortedColumns">
          <v-rect

              :config="{
                width: cellWidth,
                height: cellHeight,
                fill: '#f4f4f5',
              }"
          >
          </v-rect>

          <v-text
              :config="{
                  x: column.order * cellWidth,
                  text: column.title,
                  width: cellWidth,
                  height: cellHeight,
                  padding: 4,
                  verticalAlign: 'middle',
                }"
          >
          </v-text>
        </v-group>
      </v-layer>
      <v-layer ref="tableLayer">
        <v-group :config="groupConfig">
          <Cell
              v-for="cell in visibleCells"
              :key="cell.key"
              :model-value="cell.value"
              :x="cell.x"
              :width="props.cellWidth"
              :height="props.cellHeight"
              :y="cell.y"
              :column="cell.column"
              @update:model-value="updateCellValue(cell.rowIndex, cell.column.order, $event)"
          />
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
import {computed, onMounted, onUnmounted, ref, watchEffect} from "vue";
import {useElementSize} from '@vueuse/core';
import Cell from './Cell/index.vue';
import {Column} from './types';

const props = defineProps<{
  data: unknown[][];
  columns: Column[];
  cellWidth: number;
  cellHeight: number;
}>();

const emit = defineEmits(['update:data']);

const containerRef = ref<HTMLDivElement | null>(null);
const {width, height} = useElementSize(containerRef);

const stageRef = ref<any>(null);
const tableLayer = ref<any>(null);

const scrollPosition = ref({x: 0, y: 0});

const sortedColumns = computed(() =>
    props.columns.slice().sort((a, b) => a.order - b.order)
);

const totalWidth = computed(() => sortedColumns.value.length * props.cellWidth);
const totalHeight = computed(() => props.data.length * props.cellHeight);

const stageSize = computed(() => ({
  width: width.value,
  height: height.value,
}));

const groupConfig = computed(() => ({
  x: -scrollPosition.value.x,
  y: -scrollPosition.value.y,
}));

const visibleRowCount = computed(() => Math.ceil(height.value / props.cellHeight) + 1);
const visibleColumnCount = computed(() => Math.ceil(width.value / props.cellWidth) + 1);

const startRowIndex = computed(() => Math.max(0, Math.floor(scrollPosition.value.y / props.cellHeight) - 1));
const startColumnIndex = computed(() => Math.max(0, Math.floor(scrollPosition.value.x / props.cellWidth) - 1));

const visibleCells = computed(() => {
  const cells = [];
  const endRowIndex = Math.min(startRowIndex.value + visibleRowCount.value, props.data.length);
  const endColumnIndex = Math.min(startColumnIndex.value + visibleColumnCount.value, sortedColumns.value.length);

  for (let rowIndex = startRowIndex.value; rowIndex < endRowIndex; rowIndex++) {
    for (let colIndex = startColumnIndex.value; colIndex < endColumnIndex; colIndex++) {
      const column = sortedColumns.value[colIndex];
      cells.push({
        key: `${rowIndex}-${column.order}`,
        value: props.data[rowIndex][colIndex],
        x: column.order * props.cellWidth,
        y: rowIndex * props.cellHeight,
        rowIndex,
        column,
      });
    }
  }
  return cells;
});

const updateCellValue = (rowIndex: number, columnOrder: number, newValue: unknown) => {
  const columnIndex = sortedColumns.value.findIndex(col => col.order === columnOrder);
  const newData = [...props.data];
  newData[rowIndex] = [...newData[rowIndex]];
  newData[rowIndex][columnIndex] = newValue;
  emit('update:data', newData);
};

const handleWheel = (e: WheelEvent) => {
  e.preventDefault();
  const newScrollY = Math.min(Math.max(0, scrollPosition.value.y + e.deltaY), totalHeight.value - height.value);
  const newScrollX = Math.min(Math.max(0, scrollPosition.value.x + e.deltaX), totalWidth.value - width.value);
  scrollPosition.value = {x: newScrollX, y: newScrollY};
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
  scrollPosition.value = {...scrollPosition.value, y: newScrollTop};
};

const onHorizontalDrag = (e: MouseEvent) => {
  if (!containerRef.value) return;
  const containerRect = containerRef.value.getBoundingClientRect();
  const scrollPercentage = (e.clientX - containerRect.left) / containerRect.width;
  const newScrollLeft = scrollPercentage * (totalWidth.value - width.value);
  scrollPosition.value = {...scrollPosition.value, x: newScrollLeft};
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
});

onUnmounted(() => {
  stopDrag();
});

watchEffect(() => {
  const layer = tableLayer.value?.getNode();
  if (layer) {
    layer.batchDraw();
  }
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