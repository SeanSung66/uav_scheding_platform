<template>
  <div class="leftbox_main">
    <div class="btn_container" @click="changeFold"></div>
    <div :class="['info_container', {'fold': fold}]">
      <img :src="fold ? require('../images/'+$store.state.themes+'/leftbox_fold.png') : require('../images/'+$store.state.themes+'/leftbox_unfold.png')" alt="">
      <span class="title">图例</span>
      <div v-show="!fold" class="legend">
        <div class="icon_inline" v-for="(item, i) in iconList" :key="i">
          <div class="icon" v-for="(t, i) in item" :key="i+'inline'">
            <span :style="{background:t.color}" class="dot"></span>
            <span>{{t.label}}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    activeName:{
      default: "",
      type: String
    }
  },
  data() {
    return {
      fold: false,
      iconList: [[{
        label: "有问题",
        color: "#EF2100",
      },{
        label: "已解决",
        color: "#1ac120",
      }]],
    }
  },
  mounted(){
    if(this.activeName !== "question"){
      this.iconList.unshift([{
        label: "未识别",
        color: "#FFEE00",
      },{
        label: "无问题",
        color: this.$store.state.themes == 'blue' ? "#1CC1FF" : "#10FFF2",
      }])
    }
  },
  methods: {
    changeFold() {
      this.fold = !this.fold;
    }
  },
}
</script>

<style lang="scss" scoped>
  .legend::-webkit-scrollbar {
    display: none;
  }
  .leftbox_main {
    .btn_container {
      position: absolute;
      width: 0.2rem;
      height: 0.2rem;
      z-index: 999;
      cursor: pointer;
      img {
        width: 0.2rem;
        height: 0.2rem;
        -webkit-user-drag: none;
      }
    }
    .info_container {
      position: absolute;
      top: 0.03rem;
      left: 0.04rem;
      width: 2.24rem;
      height: 1.29rem;
      user-select: none;
      z-index: 18;
      img {
        width: 2.24rem;
        height: 1.29rem;
        -webkit-user-drag: none;
      }
      &.fold {
        width: 1.05rem;
        height: 0.29rem;
        img {
          width: 1.05rem;
          height: 0.29rem;
        }
      }
      .title {
        position: absolute;
        top: 0.04rem;
        left: 0.24rem;
        height: 0.19rem;
        font-size: 0.14rem;
        line-height: 0.19rem;
        color: #FFFFFF;
      }
      .legend {
        position: absolute;
        left: 0.16rem;
        bottom: 0;
        width: 1.92rem;
        height: 0.8rem;
        overflow: auto;
        .icon_inline {
          display: flex;
          width: 1.92rem;
          margin-bottom: 0.16rem;
          justify-content: space-between;
          .icon {
            display: flex;
            width: 0.88rem;
            height: 0.24rem;
            align-items: center;
            img {
              width: 0.24rem;
              height: 0.24rem;
            }
            span {
              height: 0.19rem;
              margin-left: 0.08rem;
              font-size: 0.14rem;
              line-height: 0.19rem;
              color: #FFFFFF;
            }
            .dot{
              display: inline-block;
              border-radius: 50%;
              width: .08rem;
              height: .08rem;
            }
          }
        }
      }
    }
  }
</style>