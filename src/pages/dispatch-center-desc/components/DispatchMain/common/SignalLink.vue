<template functional>
  <div class="signal-link">
    <div
      v-if=" props.signalType !== '5G'"
      class="signal-link-type"
      :style="{
                transform: props.signalType === 'download' && 'rotateX(180deg)',
                top: props.signalType === 'download' && '10px',
            }"
    ></div>
    <div
      v-else
      class="signal-link-5g"
    >
    </div>
    <ol class="signal-link-status">
      <li class="signal-link-status-item_1"></li>
      <li class="signal-link-status-item_2"></li>
      <li class="signal-link-status-item_3"></li>
      <li class="signal-link-status-item_4"></li>
    </ol>
  </div>
</template>

<script>
export default {
  props: {
    signalType: {
      type: String,
      default: "upload"
    }
  }
};
</script>


<style lang="scss" scoped>
@import "../../../base.scss";

.signal-link {
  width: pxToRem(18px);
  height: pxToRem(18px);
  &-type {
    position: relative;
    top: 2px;
    left: 2px;
    &::before {
      position: absolute;
      content: " ";
      width: 0;
      height: 0;
      border-left: 3px solid transparent;
      border-right: 3px solid transparent;
      border-bottom: 3px solid #fff;
    }
    &::after {
      position: absolute;
      top: 2px;
      left: 2px;
      content: " ";
      height: 6px;
      width: 2px;
      background-color: #fff;
    }
  }
  &-5g {
    position: relative;
    top: 2px;
    left: 2px;
    &::after {
      position: absolute;
      top: -3px;
      left: -4px;
      content: "5G";
      transform: scale(0.6);
    }
  }
  &-status {
    display: flex;
    justify-content: center;
    width: pxToRem(18px);
    height: pxToRem(18px);
    padding: 0;
    transform: rotateX(0) rotateY(180deg) rotateZ(180deg);
    @for $i from 1 through 5 {
      &-item_#{$i} {
        height: 2px * $i;
        width: 2px;
        background-color: #fff;
        margin-right: 1px;
      }
    }
  }
}
</style>