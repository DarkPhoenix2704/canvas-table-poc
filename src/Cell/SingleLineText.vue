<script setup lang="ts">
import {useVModel} from "@vueuse/core";

const props = defineProps<{
  modelValue: string;
  height: number;
  width: number;
}>();

const emit = defineEmits(['update:value']);

const modelValue = useVModel(props, 'modelValue', emit)
</script>

<template>
    <v-text :config="{
      text: modelValue || '',
      width: width,
      padding: 4,
      height: height,
      verticalAlign: 'middle',
    }">
    </v-text>
</template>
