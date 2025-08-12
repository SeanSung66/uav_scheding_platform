<template>
    <div
        ref="wrap"
        class="dcdm-info_content_warp"
        :style="{
            height: height,
        }"
    >
        <slot></slot>
    </div>
</template>

<script>
export default {
    props: {
        height: {
            type: String,
            default: "49.5%"
        }
    },
};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

.dcdm-info_content_warp {
    position: relative;
    overflow: hidden;
    padding: 0 pxToRem(4px);
    border: 1px solid transparent;
    // border-image: url(../../../image/info_border.png) 27 stretch;
    @include bgISUrl('../../../image/', '/info_border.png', !important);
    border-image-width: pxToRem(27px)!important;
    border-image-slice: 27;
    border-image-repeat: stretch!important;
    @include baseIconStyle(280px, 40px);
    // @include baseIconImage(-384px, -200px);
    color: #fff;
    transition: height .6s;
    display: flex;
    flex-direction: column;
}
</style>