<template>
  <el-dialog
    id="AIdialog"
    width="4rem"
    :visible="updateDialogVisible"
    :show-close="false"
    :close-on-click-modal="false"
    @close="closeAIDialog"
    v-if="modal"
  >
    <div class="AI">
      <div class="AI-title">
        <span>{{title}}</span>
        <div
          class="close"
          @click="closeDialog"
          :title="'关闭弹窗,取消分析'"
        >x</div>
      </div>
      <div
        class="AI-icon"
        :class="[progress>0?'rotate':'']"
      >
        <div class="AI-icon-inner">
          <img src="../assets/AI.png" />
        </div>
      </div>
      <div class="AI-progress">
        智能分析中... <span>{{ progress }}%</span>
      </div>
      <div class="AI-time">{{ fctime }}</div>
      <div class="AI-bottom">
        <div
          class="AI-bottom-hide"
          v-if="progress == 0"
          @click="startAI"
        >开始分析</div>
        <div
          class="AI-bottom-close"
          v-else
          @click="terminateAI"
        >终止分析</div>
        <div
          class="AI-bottom-hide"
          @click="minifyAI"
        >后台运行</div>
      </div>
      <div
        v-if="!isSite"
        class="demo-input-suffix"
      >
        <span class="txt">阈值设置：</span>
        <el-input
          class="AI-input"
          :disabled="progress != 0"
          v-model="threshold"
          oninput="value=value.replace(/[^\d]/g,'')"
          placeholder="请输入阈值"
        ></el-input>
      </div>
    </div>
  </el-dialog>
  <div
    class="minAI"
    v-else
    v-show="updateDialogVisible"
  >
    <div class="item">违建智能分析中... <span>{{ progress }}%</span></div>
    <div class="item">{{ fctime }}</div>
    <div class="item">
      <span class="min-icon">
        <img
          @click="minifyAI"
          src="../assets/minAI-extend.png"
        />
      </span>
      <span class="min-icon">
        <img
          @click="terminateAI"
          src="../assets/minAI-close.png"
        />
      </span>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapMutations } from "vuex";

export default {
  name: "aintellect-nalysis",
  data() {
    return {
      // updateDialogVisible: false,
      countTime: 0,
      fctime: 0,
      modal: true,
      progress: 0,
      threshold: 500
    };
  },
  props: {
    updateDialogVisible: Boolean,
    kml: {
      type: Object,
      default: null
    },
    matchInfo: Object,
    isSite: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    title: function() {
      if (!this.latestDate) {
        return "";
      }
      let tit = this.latestDate.map(
        item => `${item.split(",")[1]} ${item.split(",")[2]}`
      );
      return `${tit.join(" & ")}`;
    },
    ...mapGetters(["latestDate"])
  },
  watch: {
    countTime: function() {
      if (this.countTime < 60) {
        this.fctime = `${this.countTime}s`;
      } else if (this.countTime < 3600) {
        this.fctime = `${parseInt(this.countTime / 60)}m : ${this.countTime %
          60}s`;
      } else {
        this.fctime = `${parseInt(this.countTime / 3600)}h : ${parseInt(
          (this.countTime % 3600) / 60
        )}m : ${(this.countTime % 3600) % 60}s`;
      }
    },
    updateDialogVisible: function(val) {
      if (val) {
        //this.getParam();
        //this.startAI();
      }
    }
  },
  methods: {
    getParam() {
      this.pcFileID = {
        beforeFileId:
          this.matchInfo.problemSource === 24
            ? 0
            : this.latestDate[0].split(",")[0],
        afterFileId:
          this.matchInfo.problemSource === 24
            ? this.latestDate[0].split(",")[0]
            : this.latestDate[1].split(",")[0],
        kmlUrl: this.kml ? this.kml.kmlUrl : null
      };
    },
    closeAIDialog() {
      this.$emit("closeAI", false);
    },
    closeDialog() {
      if (this.progress > 0) {
        this.terminateAI();
        return;
      }
      this.closeAIDialog();
    },
    terminateAI() {
      this.countTime = 0;
      this.progress = 0;
      this.calcTime(false);
      this.$emit("closeAI", false);
      // 请求取消接口
      this.requestcancelAI();
      // 取消请求
      this.cancel && this.cancel();
    },
    async requestcancelAI() {
      try {
        const { code, msg } = await this.$get(
          "/illegalPoint/stop/smart/analysis",
          this.pcFileID
        );
        if (code === 20000) {
          console.log("中止成功");
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        this.$message.error(e);
      }
    },
    minifyAI() {
      this.modal = !this.modal;
    },
    calcTime(flag) {
      if (flag) {
        if (!this.interval) {
          this.interval = setInterval(() => {
            this.countTime++;
          }, 1000);

          this.progInterval = setInterval(() => {
            if (this.progress < 99) {
              this.progress++;
              if (Math.random() > 0.8 && this.progress < 99) {
                this.progress++;
              }
            }
          }, 100);
        }
      } else {
        if (this.interval) {
          clearInterval(this.interval);
          this.interval = undefined;
          this.countTime = 0;

          clearInterval(this.progInterval);
          this.progInterval = undefined;
          this.progress = 0;
        }
      }
    },
    async handleSiteAIFn() {
      try {
        const { code, msg } = await this.$get("/illegalPoint/analysisKml", {
          afterFileId: this.latestDate[0].split(",")[0]
        });

        this.closeAIDialog();
        this.progress = 100;
        this.calcTime(false);

        if (code !== 20000) {
          return this.$message.error(msg);
        }

        this.getPointList();
        this.$message.success("智能分析完成!");
      } catch (e) {
        this.closeAIDialog();
        this.calcTime(false);
        this.$message.error(e);
      }
    },
    async handleOtherAIFn() {
      try {
        const { code, param, msg } = await this.$get(
          "/illegalPoint/smart/analysis",
          {
            beforeFileId: this.latestDate[0].split(",")[0],
            afterFileId: this.latestDate[1].split(",")[0],
            threshold: this.threshold,
            kmlUrl: this.kml ? this.kml.kmlUrl : null
          }
        );
        if (code === 20000) {
          // 读取违建点列表
          this.getPointList();
          this.$message.success("智能分析完成!");
        } else {
          this.$message.error(msg);
        }
        this.closeAIDialog();
        this.progress = 100;
        this.calcTime(false);
      } catch (e) {
        this.closeAIDialog();
        this.calcTime(false);
        this.$message.error(e);
      }
    },
    startAI() {
      this.getParam();
      this.calcTime(true);
      // console.log("threshold", this.threshold, this.latestDate);
      // console.log(this.kml);
      if (this.matchInfo.problemSource === 24) {
        this.handleSiteAIFn();
      } else {
        this.handleOtherAIFn();
      }
    },
    async getPointList() {
      try {
        const { code, param, msg } = await this.$get(
          "/illegalPoint/illegal/point/list",
          {
            ...this.pcFileID,
            problemSource: this.matchInfo.problemSource
          }
        );
        if (code === 20000) {
          const { list } = param;
          if (this.latestDate) {
            // 重新智能分析，清空地图点
            this.$emit("toggleRectEarth", "", "removeAll");
            this.$emit("toggleRectEarth", list);
          }
          this.setBuildList(list);
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        this.$message.error(e);
      }
    },

    mockData() {
      return new Promise((resolve, reject) => {
        const data = {
          msg: "",
          code: 20000,
          param: null
        };
        setTimeout(() => {
          resolve(data);
        }, 1000000 + Math.random() * 5000);
      });
    },
    ...mapMutations(["setBuildList"])
  }
};
</script>

<style lang="scss">
#AIdialog .el-dialog__header {
  display: none;
}
#AIdialog .el-dialog__body {
  padding: 0.1rem 0.3rem 0.4rem 0.3rem;
  background: #051d28;
  @include borderSolid(1px, "op2MainColor");
}
.AI {
  display: flex;
  flex-direction: column;
  align-items: center;
  &-title {
    height: 0.4rem;
    text-align: center;
    line-height: 0.25rem;
    font-size: 0.16rem;
    color: rgba(255, 255, 255, 0.6);
    // position: relative;
    .close {
      width: 0.2rem;
      height: 0.2rem;
      position: absolute;
      right: 0;
      top: 0;
      cursor: pointer;
      &:hover {
        color: #f00;
      }
    }
  }
  &-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    @include borderDashed(3px, "mainColor");
    margin: 0.2rem 0;
    &-inner {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 1.85rem;
      height: 1.85rem;
      border-radius: 50%;
      @include backgroundColor("op1MainColor");
      @include borderSolid(1px, "mainColor");
    }
  }
  .rotate {
    animation: rotateImg 5s linear infinite;
  }
  @keyframes rotateImg {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
  @-webkit-keyframes rotateImg {
    0% {
      -webkit-transform: rotate(0deg);
    }
    100% {
      -webkit-transform: rotate(360deg);
    }
  }
  &-progress {
    height: 0.3rem;
    text-align: center;
    line-height: 0.3rem;
    font-size: 0.18rem;
    color: rgba(255, 255, 255, 1);
    span {
      @include fontColor("mainColor");
    }
  }
  &-time {
    height: 0.2rem;
    text-align: center;
    line-height: 0.2rem;
    font-size: 0.14rem;
    color: rgba(255, 255, 255, 0.6);
    margin-bottom: 0.3rem;
  }
  &-bottom {
    display: flex;
    justify-content: space-around;
    width: 100%;
    &-close {
      width: 1.4rem;
      height: 0.32rem;
      line-height: 0.32rem;
      text-align: center;
      @include borderSolid(1px, "op2MainColor");
      border-radius: 2px;
      @include fontColor("mainColor");
      cursor: pointer;
    }
    &-hide {
      width: 1.4rem;
      height: 0.32rem;
      line-height: 0.32rem;
      text-align: center;
      @include backgroundColor("mainColor");
      border-radius: 2px;
      cursor: pointer;
    }
  }
  &-input {
    margin-top: 0.18rem;
    width: 2.23rem;
    height: 0.01rem;
    text-align: center;
    line-height: 0.2rem;
    font-size: 0.14rem;
    color: rgba(255, 255, 255, 0.6);
    margin-bottom: 0.3rem;
    .el-input__inner {
      margin-top: 8px;
      height: 25px;
      background-color: #051d28;
      @include borderColor("mainColor");
      @include fontColor("mainColor");
    }
  }
}
.minAI {
  position: fixed;
  bottom: 0.31rem;
  right: 0.32rem;
  height: 0.4rem;
  width: 5.4rem;
  background: rgba(5, 29, 40, 1);
  @include borderSolid(1px, "op2MainColor");
  box-shadow: 0px 3px 6px rgba(0, 0, 0, 0.8);
  color: #fff;
  display: inline-flex;
  justify-content: space-between;
  align-items: center;
  .item {
    margin-left: 0.1rem;
    display: inline-block;
    span {
      @include fontColor("mainColor");
    }
  }
  .min-icon {
    margin-right: 0.1rem;
    cursor: pointer;
  }
}
.demo-input-suffix {
  @include fontColor("mainColor");
}
</style>