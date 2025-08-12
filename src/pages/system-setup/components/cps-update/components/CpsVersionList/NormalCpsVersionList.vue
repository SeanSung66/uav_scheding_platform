<template>
  <ul class="cps-update-version_list_content">
    <li
      v-for="(item, i) in cpsVersionList"
      :key="i"
    >
      <CpsVersionItem v-bind="item" />
    </li>
  </ul>
</template>

<script>
import CpsVersionItem from "./common/CpsVersionItem";

export default {
  props: {
    cpsVersionList: {
      type: Array,
      default: () => []
    }
  },
  components: {
    CpsVersionItem
  },
  updated() {
    console.log(this.cpsVersionList)
  }
};
</script>

<style lang="scss" scoped>
.cps-update-version_list_content {
  max-height: 6.8rem;
  overflow: auto;
  li {
    padding: 0.16rem;
    @include borderSolidBottom(1px, "op2MainColor");
  }
}
</style>