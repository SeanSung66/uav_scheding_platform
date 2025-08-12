<template>
  <div class="tab-title">
    <img :src="require('../images/'+$store.state.themes+'/menu.svg')" alt="">
    <div class="middle">
      <div class="input">
        <span class="tab">{{item.actionName}}</span>
        <input
          v-model="item.value"
          :max="item.range[1]"
          @input="handleInput(item)"
          @blur="changebur(item)"
          class="pro-input"
          v-if="item.haveSlider"
        />
        <span class="unit" v-if="item.haveSlider">{{item.unit}}</span>
      </div>
      <div class="slider" v-if="item.haveSlider">
        <div class="pro-div">
          <div class="pro-btn" @click="decrease(item)"><span>-</span></div>
          <el-slider
            v-model="item.value"
            :min="item.range[0]"
            :max="item.range[1]"
            :show-tooltip="false"
            @input="handleSliderInput(item)"
          >
          </el-slider>
          <div class="pro-btn" @click="increase(item)"><span>+</span></div>
        </div>
      </div>
    </div>
    <img :src="require('../images/'+$store.state.themes+'/delete.svg')" alt="" @click="deleteAction()">
  </div>
</template>

<script>
export default {
  props: ['item'],
  model: {
    prop: 'item',
    event: 'change'
  },
  methods: {
    changebur(item) {
      if (item.value === '-') {
        item.value = 0
      };
      this.$emit('change', item)
    },
    // 输入框
    handleInput(item) {
      if (item.value.substr(item.value.length - 1, 1) === '-') {
        item.range[0] < 0 ? item.value = '-' : item.value = 0
      }else {
        item.value = Number(item.value);
      }
    },
    // 进度条
    handleSliderInput(item) {
      item.value = Number(item.value);
      this.$emit('change', item)
    },
    // 处理参数（-）
    decrease(item) {
      console.log(item);
      if (item.disabled) return;
      let value = item.value;
      value == item.range[0] ? value = item.range[0] : value-- ;
      item.value = value;
      this.$emit('change', item)
    },
    // 处理参数（+）
    increase(item) {
      console.log(item);
      if (item.disabled) return;
      let value = item.value;
      value == item.range[1] ? value = item.range[1] : value++ ;
      item.value = value;
      this.$emit('change', item)
    },
    // 删除项
    deleteAction() {
      this.$emit('delete')
    }
  },
}
</script>

<style lang="scss" scoped>
  .tab-title {
    display: flex;
    height: 0.4rem;
    font-size: 0.14rem;
    cursor: pointer;
    justify-content: space-between;
    align-items: center;
    img {
      width: 0.2rem;
      height: 0.2rem;
    }
    .middle {
      width: 4.8rem;
      .input {
        height: 0.4rem;
        display: flex;
        align-items: center;
        justify-content: center;
        .tab {
          color: #ffffff;
          margin-right: 0.08rem;
        }
        .pro-input {
          width: 0.64rem;
          height: 0.2rem;
          font-size: 0.14rem;
          text-align: center;
          @include fontColor("mainColor");
          @include borderSolid(1px, "op2MainColor");
          background: none;
          border-radius: 2px;
        }
        .unit {
          @include fontColor("mainColor");
        }
      }
      .slider {
        margin-bottom: .16rem;
        /deep/.el-slider {
          width: 4.32rem;
          height: 0.04rem;
          display: flex;
          align-items: center;
          .el-slider__runway{
            height: 4px;
            margin: 0 0;
          }
          .el-slider__button{
            width: .14rem;
            height: .14rem;
            margin-top: -0.04rem;
            background: rgba(255,255,255,1);
            @include borderSolid(1px, "mainColor");
            border-radius: 50%;
          }
          .el-slider__bar{
            height: 4px;
            @include backgroundColor("mainColor");
            opacity:1;
          }
          .el-slider__button-wrapper{
            width: .14rem;
            height: .14rem;
            top: -6px;
          }
        }
        .pro-txt{
          margin-bottom: .1rem;
          font-size: 0.15rem;
          font-family: Microsoft YaHei;
          font-weight: 300;
          line-height: 20px;
          color: rgba(255, 255, 255, 1);
          .pro-txt-value {
            float: right;
          }
        }
        .pro-input {
          width: 0.48rem;
          margin-right: .1rem;
          text-align: center;
            @include borderSolid(1px, "op2MainColor");
            background: transparent;
            @include fontColor("mainColor");
            border-radius: 2px;
        }
        .pro-div {
          display: flex;
          align-items: center;
          justify-content: space-between;
          .pro-btn{
            cursor: pointer;
            width: .16rem;
            height: .16rem;
            @include backgroundColor("op2MainColor");
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 2px;
            font-size: 0.16rem;
            span{
              font-weight: 400;
                text-align: center;
                @include fontColor("mainColor");
            }
          }
        }
      }
    }
  }
</style>