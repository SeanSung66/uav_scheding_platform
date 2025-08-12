<template>
  <div class="control">
    <div class="select-all" @click="selectAll">全选</div>
    <div class="btn-box">
      <img class="arrow-left" :src="require('../images/'+$store.state.themes+'/arrow_left.png')" alt="" />
      <img class="arrow-right" :src="require('../images/'+$store.state.themes+'/arrow_right.png')" alt="" />
      <div class="btn-list">
        <div
          class="btn"
          :class="{ 'btn-no-active': !item.isActive }"
          v-for="(item, index) in btnList"
          :key="index"
          @click="selectType(index)"
        >
          {{ item.name }}
        </div>
      </div>
    </div>
    <div class="jump-to">
      <img :src="require('../images/'+$store.state.themes+'/entrance_arrow.png')" alt="" />
      <span @click="jumpTo">进入分析</span>
    </div>
  </div>
</template>

<script>
export default {
  props:{
    industryList:{
      default:[],
      type:Array
    },
    selectTypeName:{
      default:"",
      type:String
    }
  },
  data() {
    return {
      btnList: [],
      jump: "all"
    };
  },
  watch:{
    industryList(){
      this.jump = "all"
      this.btnList = this.industryList
      this.btnList.forEach(item=>{
        item.isActive = true // 默认选中
      })
      this.$emit('questionTotal',this.btnList)
    }
  },
  mounted() {
      
  },
  methods: {
    // 跳转到
    jumpTo() {
      this.$cancel()
      this.$router.push({ 
        name: "analyse-center",
        params:{
          typeName:this.selectTypeName,
          activeName:this.jump
        }
      });
    },
    // 全选
    selectAll() {
      this.btnList.forEach((item) => {
        item.isActive = true;
      });
      this.jump = "all";
      this.$forceUpdate();
      this.$emit('questionTotal',this.btnList)
    },
    selectType(index) {
      this.btnList.forEach((t, i) => {
        if (index == i) {
          t.isActive = true;
          this.jump = t.name;
        } else {
          t.isActive = false;
        }
      });
      let arr = []
      this.btnList.forEach(item=>{
        if(item.isActive){
          arr.push(item)
        }
      })
      this.$forceUpdate();
      this.$emit('questionTotal',arr)
    },
  },
};
</script>

<style lang="scss" scoped>
.control {
  width: 100%;
  height: 0.76rem;
  @include bgUrl("../images/", "/bottom_box.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  position: relative;
  font-size: .14rem;
  .select-all {
    width: .9rem;
    height: .24rem;
    display: flex;
    justify-content: center;
    align-items: center;
    position: absolute;
    top: 0;
    left: 50%;
    transform: translate(-50%);
    @include fontColor("mainColor");
    cursor: pointer;
  }
  .jump-to {
    width: 3.2rem;
    height: 0.4rem;
    @include bgUrl("../images/", "/entrance.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    position: absolute;
    top: -0.55rem;
    left: 50%;
    transform: translate(-50%);
    display: flex;
    justify-content: center;
    align-items: center;
    span {
      margin-top: -0.02rem;
      font-size: 0.16rem;
      color: #fff;
      cursor: pointer;
    }
    img {
      width: 0.1rem;
      height: 0.1rem;
      position: absolute;
      right: 0.8rem;
      top: 50%;
      transform: translateY(-50%);
    }
  }
  .btn-box {
    width: 38%;
    height: 0.55rem;
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translate(-50%);
    .arrow-left,
    .arrow-right {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      left: 0;
      width: 0.2rem;
      height: 0.22rem;
      cursor: pointer;
    }
    .arrow-right {
      left: auto;
      right: 0;
    }
    .btn-list {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      .btn {
        width: 1.2rem;
        height: 0.34rem;
        font-size: 0.16rem;
        display: flex;
        color: #fff;
        justify-content: center;
        align-items: center;
        margin: 0 0.1rem;
        @include bgUrl("../images/", "/active_yes.png");
        background-repeat: no-repeat;
        background-size: 100% 100%;
        cursor: pointer;
      }
      .btn-no-active {
        color: rgba(255, 255, 255, 0.6);
        @include bgUrl("../images/", "/active_no.png");
        background-repeat: no-repeat;
        background-size: 100% 100%;
      }
    }
  }
}
</style>