<template functional>
    <ul class="dcdm-info_status_link">
        <slot></slot>
    </ul>
</template>

<script>
export default {};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

.dcdm-info_status_link {
    display: flex;
    align-items: center;
    // width: pxToRem(264px);
    height: pxToRem(30px);
    padding-left: pxToRem(16px);
    @include backgroundColor("op1MainColor");
}
</style>