<template>
    <div
        class="checkbox-selecter"
        :class="isShowBorder ? 'showBorder' : ''"
    >
        <div class="checkbox-selecter-title"><slot></slot></div>
        <el-checkbox-group :value="checkboxChecked">
            <el-checkbox
                v-for="(item, i) in checkboxOptions"
                :label="item.label"
                :key="i"
                @change="handleCheckedChange(item.label)"
                >{{ item.name }}</el-checkbox
            >
        </el-checkbox-group>
    </div>
</template>

<script>
export default {
    props: {
        isShowBorder: {
            type: Boolean,
            default: true
        },
        checkboxOptions: {
            type: Array,
            default: () => []
        },
        checkboxChecked: {
            type: Array,
            default: () => []
        }
    },
    methods: {
        handleCheckedChange(val) {
            let checkedChangeVal = this.checkboxChecked.includes(val)
                ? this.checkboxChecked.filter(item => item !== val)
                : [...this.checkboxChecked, val];
            this.$emit("handleCheckedChange", checkedChangeVal);
        }
    }
};
</script>

<style lang="scss" scoped>
.checkbox-selecter {
    display: flex;
    flex-wrap: wrap;
    // justify-content: space-between;
    height: 1rem;
    line-height: 0.36rem;
    padding-left: 0.16rem;
    overflow: auto;
    width:1rem;
    // @include borderSolidTop(1px, "op2MainColor");
    > div {
        font-size: 0.14rem;
    }
    .showBorder {
        @include borderSolidTop(1px, "op2MainColor", important);
    }
    /deep/.el-checkbox {
        margin-right: 0.1rem;
    }
    
    /deep/.el-checkbox__label {
        padding-left: 0.1rem;
        font-size: 0.14rem;
        &::after {
            width: 0.03rem;
            height: 0.07rem;
            left: 0.04rem;
            top: 0.01rem;
        }
    }
    /deep/.el-checkbox__inner {
        @include borderColor("mainColor");
        background: none;
    }
    /deep/.el-checkbox__inner:hover {
        @include borderColor("mainColor");
    }
    /deep/.el-checkbox__input.is-checked .el-checkbox__inner {
        @include backgroundColor("mainColor");
        @include borderColor("mainColor");
    }
    /deep/.el-checkbox__inner::after {
        border-color: #051D28;
    }
    /deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner::before {
        @include backgroundColor("mainColor");
    }
    /deep/.el-checkbox__inner {
        width: 0.14rem;
        height: 0.14rem;
        &::after {
            width: 0.03rem;
            height: 0.07rem;
            left: 0.04rem;
            top: 0.01rem;
        }
    }
    
    /deep/ .el-checkbox__input.is-checked + .el-checkbox__label {
        @include fontColor("mainColor");
    }
}

::-webkit-scrollbar {
  display: none; /* Chrome Safari */
}

</style>