<template>
  <div class="modal-outer-box">
    <slot></slot>
  </div>
</template>

<script>
export default {
  name: "modal-box",
  data() {
    return {};
  },
  props: {},
};
</script>

<style lang="scss">
.modal-outer-box {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: rgba(5, 29, 40, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1001;
  .modalBoxBorderStyle {
    position: relative;
    .topLeftBoder,
    .topRightBoder,
    .bottomLeftBoder,
    .bottomRightBoder {
      width: 0.12rem;
      height: 0.12rem;
      position: absolute;
    }
    .topLeftBoder {
      top: -0.05rem;
      left: -0.05rem;
      @include borderSolidTop(1.5px, "op6MainColor");
      @include borderSolidLeft(1.5px, "op6MainColor");
    }
    .topRightBoder {
      top: -0.05rem;
      right: -0.05rem;
      @include borderSolidTop(1.5px, "op6MainColor");
      @include borderSolidRight(1.5px, "op6MainColor");
    }
    .bottomLeftBoder {
      bottom: -0.05rem;
      left: -0.05rem;
      @include borderSolidBottom(1.5px, "op6MainColor");
      @include borderSolidLeft(1.5px, "op6MainColor");
    }
    .bottomRightBoder {
      bottom: -0.05rem;
      right: -0.05rem;
      @include borderSolidBottom(1.5px, "op6MainColor");
      @include borderSolidRight(1.5px, "op6MainColor");
    }
  }
}
</style>
