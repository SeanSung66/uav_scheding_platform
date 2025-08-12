<template>
  <div>
    <div class="misstion-name">
      <div
        v-for="(item, i) in setupList"
        :key="i"
        class="set-up"
        :class="{ active: isActive === i || isActive === i + 2 }"
        @click="isActive = i"
      >
        {{ item }}
      </div>
    </div>
    <div v-if="isActive === 0" class="tab-content">
      <!-- <keep-alive> -->
        <slot name="lineSetting"></slot>
      <!-- </keep-alive> -->
    </div>
    <div v-if="isActive === 1" class="tab-content">
      <!-- <keep-alive> -->
        <slot name="pointSetting"></slot>
      <!-- </keep-alive> -->
    </div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      isActive: 0,
      setupList: ["航线设置", "航点设置"],
      winWidth:document.documentElement.clientWidth,
    };
  },
  methods: {
    /**
    使用tab-content占用剩余空间
    父节点的父节点 panorama,
    @date : 0816
     */
    resizeDOM(){
      try {
        // 获取右边编辑栏的总高度
        let parentDOM = document.getElementsByClassName('panorama')[0];
        let allHeight = parentDOM.offsetHeight;
        // console.log("setline height:",parentDOM.offsetHeight);
        for(let i=0;i<parentDOM.children.length;i++){
          allHeight-= parentDOM.children[i].offsetHeight;
        }
        // setline 的新高度
        let tarDOM = document.getElementsByClassName('tab-content')[0]
        tarDOM.style.height = tarDOM.offsetHeight + allHeight-18 +'px';
        // console.log("setline new height:",parentDOM.offsetHeight);
        // let setLineHeight = parentDOM.offsetHeight;
      } catch (e) {
        console.log(e);
      }
    }
  },
  watch: {
      'winWidth':function (params) {
        this.resizeDOM()  
      }
  },
  mounted(){
    this.resizeDOM();
    let _this = this;
    window.onresize = function(){ // 定义窗口大小变更通知事件
        _this.winWidth = document.documentElement.clientWidth; //窗口宽度
    };   
  },
  updated(){
    this.resizeDOM()
  },
};
</script>

<style lang="scss" scoped>
.misstion-name {
  display: flex;
  height: 0.4rem;
  cursor: pointer;
  @include borderSolidBottom(1px, "op2MainColor");
  // @include borderSolidTop(1px, "op2MainColor");
  // margin-top: 0.16rem;
  padding: 0 0.16rem;
  justify-content: space-between;
  align-items: center;
  &.active {
    @include borderSolid(1px, "op2MainColor");
  }
  span {
    height: 0.19rem;
    text-align: center;
    font-size: 0.16rem;
    font-family: Microsoft YaHei;
    font-weight: 400;
    line-height: 0.19rem;
    color: rgba(255, 255, 255, 0.8);
    opacity: 1;
  }
  .misstion-w {
    width: 0.16rem;
    height: 0.16rem;
  }
  .set-up {
    width: 50%;
    height: 100%;
    display: flex;
    align-items: center;
    font-size: 0.15rem;
    position: relative;
    color: rgba(255, 255, 255, 0.6);
    font-family: Microsoft YaHei;
    font-weight: 300;
    text-align: center;
    justify-content: center;
    &.active::after {
      content: "";
      position: absolute;
      bottom: 0;
      width: 80%;
      height: 0.02rem;
      @include backgroundColor("mainColor");
    }
    &.active {
      @include fontColor("op8MainColor");
    }
  }
  .switch-btn {
    width: 0.2rem;
    height: 0.2rem;
  }
}
.tab-content {
  height: 2.5rem;
  // height: calc(100% - 6rem);
  padding: 0.2rem;
  font-size: 0.15rem;
  overflow: hidden;
  box-sizing: border-box;
  >div {
    overflow: auto;
    height: 100%;
  }
}

::-webkit-scrollbar {
  display: none; /* Chrome Safari */
}

</style>