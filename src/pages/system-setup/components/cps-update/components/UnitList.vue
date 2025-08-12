<template>
  <ul class="cps-update-unit_list_content">
    <li
      v-for="(item, i) in unitList"
      :key="i"
      :data-unit-id="item.id"
      :style="{
        background: item.id === unitId ? 'rgba(28, 193, 255, 0.1)' : 'transparent'
      }"
      @click="handleUnitListClick"
    >
      {{item.name}}
    </li>
  </ul>
</template>

<script>
export default {
  props: {
    unitId: {
      type: Number
    },
    unitList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
    };
  },
  methods: {
    handleUnitListClick(e) {
      if (e.target.tagName.toLocaleLowerCase() === "li") {
        let unitId = Number(e.target.dataset.unitId);
        this.$emit("handle-unit-list-click", unitId);
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.cps-update-unit_list_content {
  max-height: 6.8rem;
  overflow: auto;
  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 0.43rem;
    padding: 0 0.16rem;
    font-size: 0.14rem;
    cursor: pointer;
  }
}
</style>