<template>
    <div class="dcdh-notification">
        <i class="dcdh-notification_warning" v-show="warningText"/>
        <span class="dcdh-notification_text" v-show="warningText">{{ warningText }}</span>
    </div>
</template>

<script>
export default {
    name: "DispatchHeaderNotification",
    props: {
        warningText: String
    }
};
</script>

<style lang="scss" scoped>
@import "../../base.scss";

.dcdh-notification {
    flex: 2;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    font-size: $baseFontSize;
    color: #fff;
    .dcdh-notification_warning {
        @include baseIconStyle;
        margin-right: pxToRem(8px);
        margin-top: pxToRem(2px);
        @include baseIconImage(-222px, -32px);
    }
    span {
        display: inline-block;
        height: pxToRem(30px);
        line-height: pxToRem(30px);
        background: linear-gradient(
            90deg,
            rgba(239, 33, 0, 0) 0%,
            rgba(239, 33, 0, 0.6) 100%
        );
    }
}
</style>