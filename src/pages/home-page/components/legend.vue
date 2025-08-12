<template>
  <div class="legend_wrap">
    <div class="legend_btn" @click="changeShowLegend">
      <span>图例</span>
      <div class="icon_wrap"><i class="el-icon-caret-bottom icon"></i></div>
    </div>
    <div class="legend_msg" v-show="isShowLegend">
      <span>基站状态</span>
      <div class="legend_detail">
        <div class="legend_item" v-for="(item,index) in legendList" :key="index">
          <img :src="item.icon" class="img"><span class="title">{{item.name}}</span>
        </div>
      </div>
      <span>运行状态</span>
      <div class="service_detail">
        <div class="legend_item" v-for="(item,index) in serviceList" :key="index">
          <img :src="item.icon" class="img"><span class="title">{{item.name}}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      isShowLegend: false,
      legendList:[
        {
          icon: require(`@/pages/air-plan/components/images/nest/0_${0}.png`),
          name: "在线",
          key: 0,
        },{
          icon: require(`@/pages/air-plan/components/images/nest/0_${1}.png`),
          name: "作业中",
          key: 0,
        },{
          icon: require(`@/pages/air-plan/components/images/nest/0_${2}.png`),
          name: "异常",
          key: 0,
        },{
          icon: require(`@/pages/air-plan/components/images/nest/0_${-1}.png`),
          name: "离线",
          key: 0,
        },
      ],
      serviceList: [
        {
          icon: require(`../img/common/icon_fix.png`),
          name: "基站维修中",
          key: 0,
        },{
          icon: require(`../img/common/icon_update.png`),
          name: "CPS更新中",
          key: 0,
        },{
          icon: require(`../img/common/icon_warning.png`),
          name: "气象异常警告",
          key: 0,
        },
      ],
      showArr:[]
    }
  },
  methods:{
    changeShowLegend(){
      this.isShowLegend = !this.isShowLegend
    }     
  }, 
}
</script>

<style lang="scss" scoped>
  .legend_wrap{
    position: absolute;
    left: 4.6rem;
    // top: 0.275rem;
    top: 0.08rem;
    z-index: 9;
    user-select: none;
    transition: cubic-bezier(0, 0, 0.2, 1) .2s;
    .legend_btn{
      width: 0.96rem;
      height: 0.32rem;
      display: flex;
      @include borderSolid(1px, "op2MainColor");
      background: rgba(5, 29, 40, 0.6);
      font-size: .12rem;
      color: #FFFFFF;
      padding: 0 .08rem;
      align-items: center;
      box-sizing: border-box;
      justify-content: space-between;
      cursor: pointer;
    }
    .icon_wrap{
      height: 0.16rem;
      // margin-left: .42rem;
      @include borderSolid(1px, "op2MainColor");
      padding: 0 0.01rem;
      @include backgroundColor("op1MainColor");
      .icon{
        color: #fff;
        font-size: .12rem;
      }
    }
    .legend_msg{
      width: 3.2rem;
      padding: 0.16rem;
      margin-top: 0.08rem;
      @include borderSolid(1px, "op2MainColor");
      background: rgba(5, 29, 40, 0.6);
      font-size: .12rem;
      box-sizing: border-box;
      .legend_tit{
        display: flex;
        justify-content: space-between;
      }
      .icon_wrap{
        cursor: pointer;
      }
      .legend_item_default {
        display: flex;
        flex-direction: column;
        margin-top: .15rem;
        text-align: center;
        font-weight: 300;
        color: rgba(255, 255, 255, 0.8);
        .img{
          height: .6rem;
        }
        .title{
          height: .35rem;
          line-height: .35rem;
          display: inline-block;
          vertical-align: top;
        }
      }
      .legend_detail {
        display: flex;
        margin-bottom: 0.16rem;
        justify-content: space-between;
        .legend_item {
          @extend .legend_item_default;
        }
      }
      .service_detail {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        @extend .legend_item;
        .legend_item {
          @extend .legend_item_default;
          width: 50%;
          flex-direction: row;
          align-items: center;
          .img {
            width: 0.18rem;
            height: 0.18rem;
            margin-right: 0.08rem;
          }
          span {
            height: 0.24rem !important;
            line-height: 0.24rem !important;
          }
        }
      }
    }
  }
</style>
