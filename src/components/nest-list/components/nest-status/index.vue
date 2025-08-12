<template>
  <div style="display: inline-block">
    <span
      :class="[
        'nest-status-icon',
        {
          normal: nest.nestStatus === 0,
          active: nest.nestStatus === 1,
          error: nest.nestStatus === 2,
          unknown: nest.nestStatus === -1,
        },
      ]"
    ></span>
    <span class="nest-status" v-show="nest.nestStatusStr == undefined"
      >未知</span
    >
    <span
      class="nest-status"
      v-show="nest.nestStatus == -1 && nest.nestStatusStr != undefined"
      >离线</span
    >
    <span class="nest-status" v-show="nest.nestStatus != -1">{{
      nest.nestStatusStr
    }}{{ nest.nestDebug === 1 ? '(调试)' : '' }}</span>
  </div>
</template>

<script>
export default {
  props: {
    nest: Object,
  },
};
</script>

<style lang="scss">
.nest-status-icon {
  display: inline-block;
  width: 0.06rem;
  height: 0.06rem;
  border-radius: 0.06rem;
  margin-right: 0.08rem;
  position: relative;
  top: -0.02rem;
  &.normal {
    @include backgroundColor("mainColor");
  }
  &.active {
    background: #ffdd00;
  }
  &.error {
    background: #ef2100;
  }
  &.unknown {
    background: rgba(255, 255, 255, 0.6);
  }
}
.nest-status {
  font-size: 0.14rem;
}
</style>