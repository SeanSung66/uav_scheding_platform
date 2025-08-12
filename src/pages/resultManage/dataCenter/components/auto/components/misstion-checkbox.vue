<template>
  <MisstionWrap :index="index" :activeIndex="activeIndex" class="misstionMain">
    <el-checkbox :label="missionItemObj.id">
      <MisstionListItem
        :index="index"
        :activeIndex="activeIndex"
        :missionItemObj="missionItemObj"
        :mold="mold"
      />
    </el-checkbox>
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
  },
  data() {
    return {};
  },
  methods: {},
  components: {
    MisstionWrap,
    MisstionListItem,
  },
};
</script>
<style lang="scss" scoped>
.misstionMain{
  /deep/.el-checkbox {
    display: flex;
    align-items: center;
    .el-checkbox__input {
      width: 4%;
      margin-left: 0.17rem;
    }
    .el-checkbox__label {
      width: 96%;
      padding-left: 0;
    }
    .el-checkbox__input.is-checked .el-checkbox__inner {
      @include borderColor("mainColor");
    }
    .el-checkbox__inner {
      background-color: transparent;
      @include borderSolid(1px, "op2MainColor");
      &::after {
        @include borderColor("mainColor");
      }
    }
  }

}
</style>