<template>
  <div class="pages">
    <div>
      <span>共{{ totalCount }}条{{totalName}}</span>
    </div>
    <div class="jiantou">
      <i class="el-icon-arrow-left icon" @click="pre"></i>
      <!-- <img src="../../pages/results/images/left.png" alt="" @click="pre" /> -->
      <div class="nowpage-box">
        <el-input
          v-model="input"
          @input="handleChange"
          class="nowpage"
          :max="totolPage"
          :maxlength="totolPage / 10 + 1"
        ></el-input>
        <span> /</span>
        <span class="totole">{{ totolPage }}</span>
      </div>
      <i class="el-icon-arrow-right icon" @click="next"></i>
      <!-- <img src="../../pages/results/images/right.png" alt="" @click="next" /> -->
    </div>
  </div>
</template>
<script>
export default {
  name: "pages",
  data() {
    return {
      player: null,
      input: 1,
    };
  },
  props: {
    current: null,
    totolPage: null,
    totalCount: null,
    totalName:{
      default:'数据',
      type:String
    },
    isVideo:{
      default:false,
      type:Boolean
    }

  },
  watch: {
    totolPage(nextValue, preValue) {
      //  为了首页直播视频而修改
      if(!this.isVideo){
        if (nextValue !== 0 && (nextValue < preValue)) {
          this.input = nextValue;
        }
      }
    },
    totalCount(newVal) {
      this.input = newVal ? 1 : 0
    },
    current(val) {
      this.input = val
    }
  },
  mounted() {
  },
  methods: {
    pre() {
      if (this.input == 1) {
        return false;
      }
      this.input = Number(this.input) - 1;
      if (this.input <= 0) {
        this.input = 1;
      }
      this.handleChange(this.input);
    },
    next() {
      if (this.input == Number(this.totolPage)) {
        return false;
      }
      this.input = Number(this.input) + 1;
      if (this.input > Number(this.totolPage)) {
        this.input = Number(this.totolPage);
      }
      this.handleChange(this.input);
    },
    handleChange(i, val) {
      this.$emit("handleChange", Number(i));
    },
  },
};
</script>
<style lang="scss" >
.pages {
  position: absolute;
  bottom: 0.17rem;
  display: flex;
  align-items: center;
  right: 0;
  font-family: Microsoft YaHei;
  font-weight: 300;
  line-height: 22px;
  color: rgba(255, 255, 255, 1);
  font-size: 0.15rem;
  opacity: 1;
  img {
    width: 0.3rem;
    height: 0.3rem;
  }
  div {
    display: flex;
    align-items: center;
  }
  .jiantou {
    margin: 0 0.1rem;
    .icon{
      font-size: .3rem;
      @include fontColor("mainColor");
    }
  }
  .nowpage {
    height: 24px;
    opacity: 1;
    background-color: transparent;
    border-radius: 2px;
    color: white;
    margin-right: 0.1rem;
    input {
      width: 0.38rem;
      background-color: transparent;
      border: none;
      color: #ffffff;
      font-family: Microsoft YaHei;
      text-align: center;
      font-weight: 300;
      line-height: 22px;
      color: rgba(255, 255, 255, 1);
      font-size: 0.15rem;
      padding: 0;
      height: 24px;
    }
  }
  .totole {
    margin-left: 0.1rem;
  }
}
</style>