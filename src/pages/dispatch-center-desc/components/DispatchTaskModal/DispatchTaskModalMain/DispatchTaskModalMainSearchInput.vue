<template>
    <el-input
        :value="value"
        v-bind="$attrs"
        class="input"
        placeholder="请输入关键字"
        size="small"
        suffix-icon="el-icon-search"
        clearabl
        @input="handleInput"
    >
    </el-input>
</template>

<script>
export default {
    props: {
        value: {
            type: String,
            required: true,
            default: ""
        }
    },
    methods: {
        handleInput(value) {
            this.$emit("handle-input", value);
        }
    }
};
</script>

<style lang="scss" scoped>
.el-input {
    width: 95%;
}

.input {
    /deep/.el-input__inner {
        background: transparent;
        border-radius: 0;
        @include borderSolid(1px, "op2MainColor");
        color: #fff;
    }
}
</style>