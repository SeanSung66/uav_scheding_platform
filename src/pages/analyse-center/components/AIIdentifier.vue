<template>
  <!--识别完成后的模态框  -->
  <div>
    <!--缺陷识别模态框  -->
    <el-dialog
      custom-class="hiddenFooter"
      :visible.sync="isShowAIIdentifier"
      title="批量AI识别"
      width="964px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :before-close="cancelConfirm"
    >
      <div class="AIDefect">
        <div class="modalLeft">
          <div class="identifyBox">
            <img :src="require('../image/'+$store.state.themes+'/identifyIn.png')" alt="" class="inside" />
            <img :src="require('../image/'+$store.state.themes+'/identifyOut.png')" alt="" class="outside" />
            <div class="picName">
              <div class="precent">{{ currentResult.length>0?(totalNum/currentResult.length*100).toFixed(0):0 }}%</div>
              <div class="text" :title="currentIdentify.picName || ''">
                识别总进度
              </div>
            </div>
          </div>
          <div class="confim" @click="handelConfim" v-if="(totalNum/currentResult.length*100).toFixed(0) == 100">
            确定
          </div>
          <div class="confim" @click="handelCancel" v-else>
            终止识别
          </div>
        </div>
        <div class="modalRight">
          <div class="topTotal">
            <div class="bar_item">
              <div class="bar_title">
                <img :src="require('../image/'+$store.state.themes+'/timeConsuming.png')" alt />
                已耗时
              </div>
              <div class="bar_content">
                <p class="allNum">
                  {{ timeConsuming }}
                  <span>s</span>
                </p>
              </div>
            </div>
          </div>
          <div class="picList">
            <div class="listTitle">识别列表 {{ currentResult.filter(item => item.finish).length }}/{{ currentResult.length }}</div>
            <div class="list">
              <div class="listBox">
                <div
                  class="listItem"
                  v-for="(item, index) in currentResult"
                  :key="index"
                >
                  <div class="picName">
                    <div class="text" :title="item.picName">
                      {{ index | formatIndex }}. {{ item.name || item.picName || item.photoName}}
                    </div>
                  </div>
                  <div class="identifyStatus" v-if="identifierType === 'defecting' && item.finish">
                    <span v-if="item.status == -1"></span>
                    <span v-if="item.status == 1" style="color: #3AC932">正常</span>
                    <span v-if="item.status == 2" style="color: #ef2100">{{item.defectContent}}</span>
                  </div>
                  <div class="identifyStatus" v-if="identifierType !== 'defecting'"></div>
                  <div class="identifyFinishYes" v-if="item.finish && !item.fail">
                    <img :src="require(`../image/${$store.state.themes}/isFinish.png`)" alt="" />
                    已完成
                  </div>
                  <div class="identifyFinishYes" v-if="item.fail && item.finish">
                    <i class="el-icon-warning-outline"></i>
                    识别失败
                  </div>
                  <div class="identifyFinishNo" v-if="!item.finish">
                    <img
                      :src="require(`../image/${$store.state.themes}/onIdentify.png`)"
                      alt=""
                      class="finishYes"
                    />
                    正在识别
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  filters: {
    formatIndex(value) {
      let tempValue = value + 1;
      if (tempValue < 10) {
        return '0' + tempValue;
      } else {
        return tempValue;
      }
    }
  },
  props: {
    isShowAIIdentifier: {
      default: false,
      type: Boolean,
		},
    currentResult: {
      default: function () {
        return [];
      },
      type: Array,
    },
    identifierType: {
      default: "",
      type: String,
		},
		refCurrentResult:{
      default: function () {
        return {};
      },
      type: Object,
    },
    timeStamp:{
      default: -1,
      type: Number,
		}
  },
  data() {
    return {
      identifyPicNum: 0, // 单张图片识别进度
      timeConsuming: 1, // 总耗时
      totalNum:0,
      currentIdentify: {}, // 当前正在识别的成果
      timeConsumingTimer:null, // 定时器
    };
  },
  created(){
	  this.currentResult.forEach((item) => {
      item.picName = item.picName  || item.name;
      item.finish = false
    });
  },
  mounted() {
    this.startIdentify();
  },
  methods: {
    //  点击确定
    handelConfim(){
      this.$emit("update:isShowAIIdentifier", false)
    },
    // 开始识别
    startIdentify() {
      this.timeConsumingTimer = setInterval(() => {
        this.timeConsuming++;
      }, 1000);
    },
    // 取消时的验证
    cancelConfirm() {
      let _this = this;
      let closeText = 0
      this.currentResult.forEach((item) => {
        if(item.finish){
          this.$emit("update:isShowAIIdentifier", false);
        }
        else{
          this.$confirm(("确定要关闭吗?", "关闭后识别会在后台执行"), {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
            customClass:"aiConfirm"
          }).then(() => {
            _this.$emit("update:isShowAIIdentifier", false);
          }).catch(() => {
            this.$message({
              type: "info",
              message: "已取消关闭",
            });
          });
        }
      });
      
    },
    // 终止未完成的AI识别
    handelCancel(){
      let _this = this;
      this.$confirm(("确定要终止吗?", "关闭后未完成的识别将会终止"), {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        customClass:"aiConfirm"
      }).then(() => {
        this.$cancel(this.timeStamp)
        _this.$emit("update:isShowAIIdentifier", false);
      }).catch(() => {

      });
    }
  },
  watch:{
	  refCurrentResult(newVal,oldVal){
      if(this.timeStamp == newVal.timeStamp){
        this.currentResult.forEach((item) => {
          if(newVal.photoId){
            if(item.id == newVal.photoId || item.photoId == newVal.photoId){
              item.status = newVal.status || ''
              item.defectContent = newVal.defectContent || ''
              item.finish = true
              item.fail = newVal.fail ? true : false
              this.totalNum++;
              if(this.totalNum >= this.currentResult.length){
                clearInterval(this.timeConsumingTimer)
              }
            }
          }
          if( newVal.id ){
            if( item.id == newVal.id ){
              item.status = newVal.status || ''
              item.finish = true
              item.fail = newVal.fail ? true : false
              this.totalNum ++;
              if(this.totalNum >= this.currentResult.length){
                clearInterval(this.timeConsumingTimer)
              }
            }
          }
        });
      }
	  }
  },
  destroyed(){
    clearInterval(this.timeConsumingTimer)
  }
};
</script>

<style lang="scss" scoped>
/deep/.el-dialog {
  margin-top: 0.9rem !important;
}
/deep/.el-dialog__wrapper {
  position: absolute;
  overflow: hidden;
  top: .1rem;
}
/deep/.el-dialog__body {
  padding: 17px 77px;
}
/deep/.ant-modal-content {
  border-radius: 0px;
  background: #002e57;
  border: 1px solid #000;
}
/deep/ .el-button.is-disabled,
.el-button.is-disabled:focus,
.el-button.is-disabled:hover {
  background: none;
  @include borderSolid(1px, "op2MainColor");
}
// 识别图片时的modal样式
.hiddenFooter {
  margin-top: 0;
  position: relative;
  .close {
    color: #000;
    right: 0px;
    position: absolute;
    top: 10px;
    cursor: pointer;
    width: 30px;
    display: inline-block;
  }
  .AIDefect {
    // padding: 33px 64px;
    height: 600px;
    display: flex;
    justify-content: space-between;
  }
  .mould {
    // padding: 33px 64px;
    height: auto;
    .footer {
      margin-top: 30px;
      padding: 8px 16px;
      display: flex;
      justify-content: flex-end;
      .footer_btn {
        &:first-child {
          margin-right: 10px;
        }
      }
    }
  }
  .modalLeft {
    width: 35%;
    height: 100%;
    box-sizing: border-box;
    position: relative;
    .identifyBox {
      height: 100%;
      position: relative;
      margin-bottom: 5%;
      display: flex;
      align-items: center;
      .inside,
      .picName {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
      }
      .outside {
        top: 0;
        left: 0;
        animation: rotateImg 10s linear infinite;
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
    }
    .identifyEcharts {
      height: 35%;
      display: flex;
      justify-content: space-between;
      .echartsLeft,
      .echartsRight {
        width: 45%;
        height: 100%;
        text-align: center;
        font-size: 14px;
        color: #00c6ff;
      }
    }
    .termination {
      margin-top: 10px;
      text-align: center;
      button {
        font-size: 14px;
      }
    }
    .picName {
      width: 80%;
      text-align: center;
      .precent {
        font-size: 48px;
        font-weight: 700;
        color: #00c6ff;
      }
      .text {
        font-size: 14px;
        width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: #00c6ff;
      }
    }
    .confim {
      width: 0.89rem;
      height: 0.34rem;
      background: #00c6ff;
      border-radius: 0.04rem;
      color: #051d28;
      font-size: 0.14rem;
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      bottom: .15rem;
      left: 50%;
      transform: translate(-50%);
      cursor: pointer;
    }
  }
  .modalRight {
    width: 58%;
    box-sizing: border-box;
    .topTotal {
      display: flex;
      height: 17%;
      .bar_item {
        p {
          margin-bottom: 0px;
        }
        width: 50%;
        height: 100%;
        .bar_title {
          color: #fff;
          font-size: 16px;
          img {
            margin-right: 1vw;
            margin-top: -2px;
            width: 16px;
            vertical-align:middle
          }
        }
        .bar_content {
          margin-top: 0.12rem;
          padding-left: 2vw;
          display: flex;
          .allNum {
            font-size: 28px;
            font-weight: 400;
            color: #00c6ff;
            span {
              margin-left: 0.5vw;
              font-size: 14px;
            }
          }
        }
      }
    }
    .picList {
      height: 83%;
      .listTitle {
        height: 8%;
        font-size: 14px;
        color: rgba(255, 255, 255, 0.6);
      }
      .list {
        height: 90%;
        border: 1px solid rgba(0, 198, 255, 0.2);
        padding: 14px 4px 19px 16px;
        box-sizing: border-box;
        overflow: hidden;
        .listBox {
          height: 100%;
          width: 100%;
		      color: white;
          overflow: auto;
        }
        .listItem {
          display: flex;
          font-size: 14px;
          padding: 4px 0px;
		      align-items: baseline;
          img {
            width: 18px;
            vertical-align: middle;
            margin-top: -4px;
          }
          .finishYes {
            width: 18px;
            vertical-align: middle;
            margin-top: -4px;
            animation: rotateImg 2s linear infinite;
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
          .picName{
            flex: 5;
            .text {
              width: 2rem;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
          }
          .identifyStatus{
            flex:3;
            .text {
              width: 1.2rem;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            
          }
          .identifyFinishYes,
          .identifyFinishNo {
            flex: 2;
          }
        }
      }
      /deep/ *::-webkit-scrollbar {
        width: 3px;
        height: 3px;
      }
      /deep/ *::-webkit-scrollbar-thumb {
        border-radius: 3px;
        // background: rgba(0,0,0,.2);
        @include backgroundColor("mainColor");
      }
    }
  }
}

</style>
<style lang="scss">
.aiConfirm{
  /deep/ .el-message-box__headerbtn{
    top: 0.05rem;
  }
}

</style>