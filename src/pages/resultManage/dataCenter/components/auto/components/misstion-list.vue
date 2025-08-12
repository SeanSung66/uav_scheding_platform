<template>
  <MisstionWrap :index="index" :activeIndex="activeIndex">
    <MisstionListItem
      :index="index"
      :activeIndex="activeIndex"
      :mold="mold"
      :typeActive="typeActive"
      :missionItemObj="missionItemObj"
      @videoType="getVideoType"
    />
  </MisstionWrap>
</template>
<script>
import MisstionWrap from "./common/misstion-wrap";
import MisstionListItem from "./common/misstion-list-item";
export default {
  props: {
    index: Number,
    activeIndex: Number,
    missionItemObj: {
      type: Object,
      default: function() {
        return {};
      }
    },
    mold: Number,
    typeActive: Number,
  },
  data() {
    return {};
  },
  methods: {
    getVideoType(videoType) {
      this.$emit("videoType", videoType, this.index)
    }
  },
  components: {
    MisstionWrap,
    MisstionListItem,
  },
};
</script>
<style lang="scss" scoped>
</style>