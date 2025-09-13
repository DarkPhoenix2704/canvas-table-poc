<script setup lang="ts">
import {defineAsyncComponent, ref} from 'vue';
import {Column, UITypes} from '../types';
import {useVModel} from "@vueuse/core";

const props = defineProps<{
  modelValue: unknown;
  x: number;
  y: number;
  width: number;
  height: number;
  column: Column
}>();

const emit = defineEmits(['update:modelValue']);

const modelValue = useVModel(props, 'modelValue', emit)

const cellComponents: {
  [key in UITypes]: any;
} = {
  [UITypes.Checkbox]: defineAsyncComponent(() => import('./Checkbox.vue')),
  [UITypes.SingleLineText]: defineAsyncComponent(() => import('./SingleLineText.vue')),
};


const rectRef = ref({
  fill: 'transparent',
  stroke: '#f4f4f5',
  strokeWidth: 1,
  height: props.height,
  width: props.width,
})


const mouseOver = () => {
  rectRef.value.fill = '#f4f4f5'
}

</script>

<template>

  <v-group
      :config="{
        x: x,
        y: y,
        stroke: 1,
        width: width,
        height: height,
        cursor: 'pointer',
      }"
      @mouseover="mouseOver"
      @mouseleave="rectRef.fill = 'transparent'"
  >
    <v-rect
        :config="rectRef"
    />
    <component
        :height="height"
        :width="width"
        :is="cellComponents[column.type]"
        :model-value="modelValue"
    />
  </v-group>

</template>
