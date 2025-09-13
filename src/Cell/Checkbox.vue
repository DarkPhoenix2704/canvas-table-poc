<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  modelValue: boolean;
  height: number;
  width: number;
}>();

const emit = defineEmits(['update:value']);

const value = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:value', value)
});

const size = 20;

const toggleCheckbox = () => {
  value.value = !value.value;
};

const checkboxConfig = computed(() => ({
  x: 0,
  y: 0,
  width: size,
  height: size,
  fill: 'white',
  stroke: 'black',
  strokeWidth: 2
}));

const checkmarkConfig = computed(() => ({
  points: [5, size / 2, size / 2, size - 5, size - 5, 5],
  stroke: 'black',
  strokeWidth: 2,
  lineCap: 'round',
  lineJoin: 'round'
}));
</script>

<template>
  <v-group @click="toggleCheckbox" :config="{ height, width }">
    <v-rect :config="checkboxConfig" />
    <v-line v-if="value" :config="checkmarkConfig" />
  </v-group>
</template>
