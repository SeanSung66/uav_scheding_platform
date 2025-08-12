<template>
  <div class="radio-container">
    <div>
      <slot name="title"></slot>
    </div>
    <el-radio-group v-model="radio" @change="handleCheck">
      <div v-for="(item, i) in data" :key="i" class="radio-item">
        <el-radio :label="item.label">{{item.name}}</el-radio>
      </div>
    </el-radio-group>
  </div>
</template>

<script>
export default {
  data () {
    return {
      radio: 0
    };
  },
  props: {
    data: Array,
    defaultRadio: Number,
  },
  watch: {
    defaultRadio(val) {
      this.radio = val;
      this.$emit('click', val)
    }
  },
  methods: {
    handleCheck(val) {
      this.$emit('click', val)
    }
  },
}
</script>

<style lang="scss" scoped>
  .radio-container {
    display: flex;
    // height: 0.4rem;
    padding: .1rem 0.16rem;
    font-size: 0.14rem;
    font-family: Microsoft YaHei;
    font-weight: 300;
    align-items: center;
    color: rgba(255, 255, 255, 0.8);
    @include borderSolidBottom(1px, "op2MainColor");
    .radio-title {
      width: 0.7rem;
    }
    /deep/.el-radio-group {
      display: flex;
      // height: 0.4rem;
      width: 100%;
      flex-wrap: wrap;
      // justify-content: space-between;
      align-items: center;
      .radio-item {
        display: flex;
        align-items: center;
        width: 25%;
        margin: .03rem 0;
      }
      .el-radio__input {
        .el-radio__inner {
          width: 0.16rem;
          height: 0.16rem;
          background: none;
          @include borderSolid(1px, "op8MainColor");
        }
        &.is-checked {
          ::after {
            width: 0.08rem;
            height: 0.08rem;
            @include backgroundColor("op8MainColor")
          }
        }
      }
      .el-radio__label {
        font-size: 0.14rem;
        padding-left: 0.1rem;
      }
      .el-radio__input.is-checked+.el-radio__label {
        @include fontColor("op8MainColor")
      }
    }
  }
</style>