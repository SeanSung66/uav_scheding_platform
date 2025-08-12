<template>
  <div class="question-solve" :style="{height:isPackUp ? '.65rem' : '2.65rem'}">
    <div class="question-title">
      <div class="text">解决问题</div>
      <img :src="require('../images/'+$store.state.themes+'/border_top.png')" alt="" />
    </div>
    <div class="content" v-if="!isPackUp">
      <!-- <img class="shadow" :src="require('../images/'+$store.state.themes+'/shadow_top.png')" alt="" />
      <img
        class="shadow shadow-bottom"
        :src="require('../images/'+$store.state.themes+'/shadow_bottom.png')"
        alt=""
      /> -->
      <div class="content-text">
        <div class="item_left">
          <div class="data_item">
            <span class="dot leftTop"></span>
            <span class="dot rightTop"></span>
            <span class="dot leftBottom"></span>
            <span class="dot rightBottom"></span>
            <div class="left">
              <div class="icon_bg">
                <img :src="require('../images/'+$store.state.themes+'/error.png')" alt="" class="icon" />
              </div>
            </div>
            <div class="right">
              <div class="title1">发现问题</div>
              <span class="num">{{questionTotal.issueTotalNum || 0}}</span>
            </div>
          </div>
          <div class="data_item">
            <span class="dot leftTop"></span>
            <span class="dot rightTop"></span>
            <span class="dot leftBottom"></span>
            <span class="dot rightBottom"></span>

            <div class="left">
              <div class="icon_bg">
                <img :src="require('../images/'+$store.state.themes+'/finish.png')" alt="" class="icon" />
              </div>
            </div>
            <div class="right">
              <div class="title1">解决问题</div>
              <span class="num">{{questionTotal.resolvedIssueTotalNum || 0}}</span>
            </div>
          </div>
        </div>
        <div class="item_right">
          <div id="solveRate" style="width: 90%; height: 90%"></div>
        </div>
      </div>
    </div>
    <div class="bottom-swith">
      <img
        v-if="!isPackUp"
        @click="packUp"
        :src="require('../images/'+$store.state.themes+'/bottom_on.png')"
        alt=""
      />
      <img
        v-if="isPackUp"
        @click="packUp"
        :src="require('../images/'+$store.state.themes+'/bottom_off.png')"
        alt=""
      />
    </div>
  </div>
</template>

<script>
import Echarts from "echarts";
import "echarts-liquidfill";
export default {
  props:{
    questionTotal:{
      default:{},
      type:Object
    }
  },
  watch:{
    questionTotal(){
      this.solveRateNum = this.questionTotal.resolvedIssueRate || 0
      this.solveRateChart();
    }
  },
  data() {
    return {
      solveRate: null, // 解决率Echarts
      solveRateNum: 0, //  解决率
      isPackUp: false, // 是否收起
    };
  },
  mounted() {
    this.solveRateChart();
    this.init();
  },
  methods: {
    packUp() {
      this.isPackUp = !this.isPackUp;
      if(this.isPackUp){
        return
      }
      setTimeout(() => {
        this.solveRateChart();
        this.init();
      },500);
    },
    solveRateChart() {
      this.solveRate = Echarts.init(document.getElementById("solveRate"));
      this.solveRate.setOption({
        title: {
          text: "{a|解决率}\n" + "{b|" + this.solveRateNum.toFixed(2) + "%" + "}",
          left: "center",
          top: "center",
          textStyle: {
            fontWeight: "normal",
            color: "#BECBE3",
            rich: {
              a: {
                color: "rgba(255, 255, 255, 0.6)",
                align: "center",
                padding: [10, 0, 0, 0],
                fontSize: 14,
              },
              b: {
                color: "#FFDC00",
                align: "center",
                fontSize: 24,
              },
            },
          },
        },
        series: [
          {
            type: "liquidFill",
            radius: "90%",
            center: ["50%", "50%"],
            data: [this.solveRateNum / 100], // data个数代表波浪数
            backgroundStyle: {
              borderWidth: 0,
              color: "transparent",
            },
            color: [
              new Echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 0,
                  color: "rgba(255, 220, 0, 0.2)",
                },
                {
                  offset: 1,
                  color: "rgba(255, 220, 0, 0.2)",
                },
              ]),
            ],
            textStyle: {
              fontSize: 34,
              fontWeight: "normal",
              color: "#BECBE3",
            },
            outline: {
              show: false,
            },
            label: {
              normal: {
                formatter: "",
                textStyle: {
                  fontSize: 12,
                },
              },
            },
          },
          {
            type: "pie",
            center: ["50%", "50%"],
            radius: ["98%", "100%"],
            hoverAnimation: false,
            data: [
              {
                name: "",
                value: 1,
                labelLine: {
                  show: false,
                },
                itemStyle: {
                  color: "rgba(255, 220, 0, 0.6)",
                },
                emphasis: {
                  labelLine: {
                    show: false,
                  },
                  itemStyle: {
                    color: "rgba(255, 220, 0, 0.6)",
                  },
                },
              },
            ],
          },
        ],
      });
    },
    // echarts 初始化
    init() {
      setTimeout(() => {
        window.addEventListener("resize", () => {
          this.solveRate && this.solveRate.resize();
        });
      }, 20);
    },
  },
  // 移除监听
  destroyed() {
    window.removeEventListener("resize", this.init, 20);
  },
};
</script>

<style lang="scss" scoped>
.question-solve {
  width: 100%;
  height: 2.65rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin-top: .15rem;
  position: relative;
  z-index: 2;
  transition: height .5s;
  font-size: .14rem;
  // @include backgroundColor("op2MainColor");
  .question-title {
    width: 100%;
    height: 0.42rem;
    position: relative;
    .text {
      position: absolute;
      left: 0.16rem;
      bottom: 0.06rem;
    }
    img {
      width: 100%;
      height: 100%;
    }
  }
  .bottom-swith {
    width: 100%;
    height: 0.23rem;
    img {
      width: 100%;
      height: 100%;
      cursor: pointer;
    }
  }
  .content {
    flex: 1;
    height: 0;
    display: flex;
    justify-content: center;
    width: 100%;
    position: relative;
    @include bgUrl("../images/", "/content_bg.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    .content-text{
      width: 92%;
      display: flex;
      align-items: center;
    }
    .shadow {
      width: 100%;
      height: 0.48rem;
      position: absolute;
      top: 0;
      left: 0;
    }
    .shadow-bottom {
      top: auto;
      bottom: 0;
    }
    .data_item {
      position: relative;
      border: 1px solid rgba(0, 255, 182, 0.2);
      box-sizing: border-box;
      height: 1.46rem;
    }
    .dot {
      display: inline-block;
      width: 2px;
      height: 2px;
      @include backgroundColor("mainColor");
      position: absolute;
      &.leftTop {
        top: 0;
        left: 0;
      }
      &.rightTop {
        top: 0;
        right: 0;
      }
      &.leftBottom {
        bottom: 0;
        left: 0;
      }
      &.rightBottom {
        bottom: 0;
        right: 0;
      }
    }
    .item_left {
      flex: 1;
      margin-right: 0.08rem;
      .data_item {
        height: 0.7rem;
        display: flex;
        align-items: center;
        .left {
          width: 0.5rem;
          height: 0.5rem;
          display: flex;
          justify-content: center;
          align-items: center;
          @include backgroundColor("op2MainColor");
          margin-right: 0.1rem;
          margin-left: 0.08rem;
        }
        .right {
          .title1 {
            font-size: 0.14rem;
            color: rgba(255, 255, 255, 0.6);
            margin-bottom: 0.03rem;
          }
          .num {
            font-size: 0.22rem;
            @include fontColor("mainColor");
          }
        }
        &:first-child {
          margin-bottom: 0.04rem;
        }
      }
    }
    .item_right {
      width: 1.44rem;
      height: 1.44rem;
      @include bgUrl("../images/", "/rate_bg.png");
      background-repeat: no-repeat;
      background-size: 100% 100%;
      position: relative;
      #solveRate {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }
    }
  }
}
.icon {
  width: 80%;
  margin-left: 10%;
  margin: 10%;
}
</style>