<template functional>
    <div class="dcdh-back">
        <div class="to-back" v-on="listeners" v-if="!props.concisionModal">
            <i class="el-icon-arrow-left" />
            <span class="dcdh-back_text">返回</span>
        </div>
    </div>
</template>

<script>
export default {
    name: "DispatchHeaderBack",
    props:{
        concisionModal:false
    }
};
</script>

<style lang="scss" scoped>
@import "../../base.scss";

.dcdh-back {
    flex: 2;
    margin-left: pxToRem(17px);
    @include fontColor("op9MainColor");
    color: #fff;
    font-size: .14rem;
    span{
        margin-left: .1rem;
    }
}
.to-back{
    display: inline-block;
    cursor: pointer;
    &:hover{
        @include fontColor("mainColor");
    }
}
</style>