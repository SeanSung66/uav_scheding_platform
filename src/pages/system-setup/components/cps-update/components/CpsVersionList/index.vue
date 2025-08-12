<template>
  <div class="cps-version-list">
    <NormalCpsVersionList
      v-if="!isShowCpsCheckbox"
      :cpsVersionList="cpsVersionList"
    />
    <CheckboxCpsVersionList
      v-else
      :checkedFrom="checkedFrom"
      :cpsVersionList="cpsVersionList"
      @handle-checked-cps-version-change="handleCheckedCpsVersionChange"
    />
  </div>
</template>

<script>
import NormalCpsVersionList from "./NormalCpsVersionList";
import CheckboxCpsVersionList from "./CheckboxCpsVersionList";
export default {
  components: {
    NormalCpsVersionList,
    CheckboxCpsVersionList
  },
  props: {
    isShowCpsCheckbox: {
      type: Boolean,
      default: false
    },
    checkedFrom: {
      type: Object,
      default: () => {}
    },
    cpsVersionList: {
      type: Array,
      default: () => []
    }
  },
  mounted() {
    console.log(this.cpsVersionList);
  },
  data() {
    return {};
  },
  methods: {
    handleCheckedCpsVersionChange(val) {
      this.$emit("handle-checked-cps-version-change", val);
    }
  }
};
</script>

<style lang="scss" scoped>
.cps-version-list {
  max-height: 6.8rem;
}
</style>