<template functional>
    <h3 :style="{ textAlign: props.textAlign }" class="dcdm-info_header_wrap"><slot></slot></h3>
</template>


<script>
export default {
    props: {
        textAlign: {
            type: String,
            default: 'center'
        }
    }
};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

.dcdm-info_header_wrap {
    @include baseTitle;
    @include bgUrl('../../../image/', '/title_bg.png');
    background-repeat: repeat-x;
    background-position: 0 0;
    // background: url("../../../image/title_bg.png") repeat-x 0 0;
    // text-align: center;
}
</style>