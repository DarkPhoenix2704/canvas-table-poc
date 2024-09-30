<script setup lang="ts">
import { defineAsyncComponent } from 'vue';
import {Column, UITypes} from '../types';
import {useVModel} from "@vueuse/core";

const props = defineProps<{
  modelValue: unknown;
  x: number;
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
};

</script>

<template>

  <v-group
      :config="{
        x: x,
        width: width,
        height: height,
      }"
  >
    <component
        :is="cellComponents[column.type]"
        :model-value="modelValue"
    />
  </v-group>

</template>
