<template functional>
  <div class="dcdm-info">
      <slot></slot>
  </div>
</template>

<script>
export default {

}
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

.dcdm-info {
    height: calc(100% - .06rem);
    width: pxToRem(290px);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}
</style>