<template>
  <div class="main-container">
    <div class="pop">
      <div class="pop-inner">
        <div class="pop-inner-title">
          <span>快速巡查</span>
        </div>
        <div class="pop-inner-tip">
          <span>选择基站</span>
        </div>
        <div class="pop-inner-nest_list">
          <div ref="nestBorder" class="nest_list-border">
            <div class="nest_list-border-inner"></div>
            <div class="conner-left-top"></div>
            <div class="conner-right-top"></div>
            <div class="conner-left-bottom"></div>
            <div class="conner-right-bottom"></div>
          </div>
          <div
            :class="[
              'nest_list-item', {
                unknown: nest.nestStatus === -1,
                normal: nest.nestStatus === 0,
                active: nest.nestStatus === 1,
                error: nest.nestStatus === 2,
              }
            ]"
            v-for="(nest, i) in nestList"
            :key="i"
            @click="handleClickNest(nest, i)"
          >
            <div class="nest-left">
              <img :src="require(`../../../../components/nest-list/components/nest-area-list/images/icon_${getnestIcon(nest.nestType)}.png`)">
              <span class="nest-name" :title="nest.nestName">{{ nest.nestName }}</span>
            </div>
            <div class="nest-right">
              <div class="distance">
                <span>距离{{nest.distance}}km</span>
              </div>
              <div class="nest-status-icon"></div>
              <span>{{nestStatusList.get(nest.nestStatus)}}</span>
            </div>
          </div>
        </div>
        <div class="pop-inner-tip">
          <span>任务信息</span>
          <span class="btn" @click="handleCancel">修改任务</span>
        </div>
        <div class="pop-inner-switch">
          <div
            :class="['switch-item', {'active': taskMode == item.type}]"
            v-for="(item, i) in tabList"
            :key="i"
            @click="handleChangeTaskMode(item.type)"
          >
            <span>{{item.name}}</span>
          </div>
        </div>
        <div class="pop-inner-btn_container">
          <div class="btn-calcel" @click="handleCancel">
            <span>取消</span>
          </div>
          <div class="btn-execute" @click="handleExecute">
            <span>立即执行</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    nestList: {
      type: Array,
      default: () => []
    },
    startPointPosition: {
      type: Array,
      default: () => []
    },
  },
  data() {
    return {
      nestStatusList: new Map().set(-1, '离线').set(0, '正常').set(1, '工作中').set(2, '异常'),
      tabList: [
        {
          name: '视频拍摄',
          type: 'VIDEO_CAPTURE',
        },{
          name: '定点拍照',
          type: 'CAMERA_TIMER',
        }
      ],
      taskMode: 'VIDEO_CAPTURE',
    }
  },
  methods: {
    getnestIcon(nestType) {
      let icon = "mini"
      if(nestType === 0) {
        icon = "sit"
      } else if(nestType === 2) {
        icon = "M300"
      } else if(nestType === 3) {
        icon = "jianyi"
      } else{
        icon = "mini"
      }
      return icon;
    },
    handleClickNest(nest, index) {
      this.$refs.nestBorder.style.top = `${index*0.37 + 0.03}rem`;
      this.$emit('clickNest', nest);
    },
    handleChangeTaskMode(type) {
      if (this.taskMode == type) return;
      this.taskMode = type;
      this.$emit('changeTaskMode', type);
    },
    handleCancel() {
      this.$emit('cancel')
    },
    handleExecute() {
      this.$emit('execute')
    },
    getDistance() {
      this.nestList.forEach(item => {
        let positonList = [...this.startPointPosition, item.lon, item.lat, item.alt];
        let distance = Number((this.$parent.$refs.earth.getTwoPointsDistance(positonList)[0]/1000).toFixed(1));
        item.distance = distance
      })
      this.nestList.sort((a, b) => {
        return a.distance - b.distance
      })
      this.$emit('clickNest', this.nestList[0]);
    },
  },
  created() {
    // console.log('----------------', this.startPointPosition)
    this.getDistance();
  },
}
</script>

<style lang="scss" scoped>
.main-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  z-index: 9999;
  .pop {
    position: absolute;
    top: 35%;
    left: 50%;
    width: 5rem;
    height: 3.32rem;
    padding: 0.08rem;
    transform: translateX(-50%) translateY(-50%);
    box-sizing: border-box;
    background: rgba(5, 29, 40, 0.6);
    user-select: none;
    @include borderSolid(1px, "op6MainColor");
    transition: linear .2s;
    z-index: 10;
    .pop-inner {
      width: 100%;
      height: 100%;
      padding: 0.16rem 0.08rem 0.08rem;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      background: rgba(5, 29, 40, 0.8);
      @include borderSolid(1px, "op4MainColor");
      &-title {
        position: relative;
        height: 0.32rem;
        margin: 0 0.08rem;
        font-size: 0.16rem;
        color: #fff;
        align-items: center;
        line-height: 0.32rem;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        span {
          margin-left: 0.16rem;
        }
      }
      &-title::after {
        content: '';
        position: absolute;
        top: 0.1rem;
        left: 0;
        width: 0.04rem;
        height: 0.12rem;
        background: #fff;
      }
      &-tip {
        height: 0.28rem;
        margin: 0 0.08rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        color: rgba(255,255,255,1);
        font-size: 0.14rem;
        font-weight: 400;
        .btn {
          @include fontColor("mainColor");
          cursor: pointer;
        }
        .btn:hover {
          @include fontColor("op8MainColor");
        }
      }
      &-nest_list {
        position: relative;
        height: 1.2rem;
        margin-bottom: 0.08rem;
        overflow: auto;
        .nest_list-item {
          height: 0.29rem;
          margin: 0.08rem;
          padding: 0 0.08rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.14rem;
          box-sizing: border-box;
          border-radius: 2px;
          transition: linear .2s;
          cursor: pointer;
          &.normal {
            @include backgroundLinearColor(90deg, "op04MainColor", 0%, "op4MainColor", 100%);
            @include borderSolid(1px, "op2MainColor");
            @include borderSolidLeft(1px, "op1MainColor");
            .nest-status-icon {
              @include backgroundColor("mainColor");
            }
          }
          &.active {
            background: linear-gradient(
              90deg,
              rgba(255, 221, 0, 0.04) 0%,
              rgba(255, 221, 0, 0.4) 100%
            );
            border: 1px solid rgba(255, 221, 0, 0.4);
            border-right: 1px solid rgba(255, 221, 0, 0.6);
            .nest-status-icon {
              background: #ffdd00;
            }
          }
          &.error {
            background: linear-gradient(
              90deg,
              rgba(239, 33, 0, 0.04) 0%,
              rgba(239, 33, 0, 0.4) 100%
            );
            border: 1px solid rgba(239, 33, 0, 0.4);
            border-right: 1px solid rgba(239, 33, 0, 0.6);
            .nest-status-icon {
              background: #ef2100;
            }
          }
          &.unknown {
            background: linear-gradient(
              90deg,
              rgba(255, 255, 255, 0.04) 0%,
              rgba(255, 255, 255, 0.4) 100%
            );
            border: 1px solid rgba(255, 255, 255, 0.4);
            border-right: 1px solid rgba(255, 255, 255, 0.6);
            .nest-status-icon {
              background: rgba(255, 255, 255, 0.6);
            }
          }
          .nest-left {
            display: flex;
            align-items: center;
            .nest-name {
              width: 1.56rem;
              overflow: hidden;
              white-space: nowrap;
              text-overflow: ellipsis;
              color: rgba(255,255,255,1);
              font-size: 0.14rem;
              font-weight: 400;
            }
            img {
              margin-right: 0.08rem;
            }
          }
          .nest-right {
            display: flex;
            align-items: center;
            .nest-status-icon {
              width: 0.06rem;
              height: 0.06rem;
              border-radius: 0.06rem;
              margin-left: 0.16rem;
              margin-right: 0.08rem;
            }
          }
        }
        .nest_list-border {
          position: absolute;
          top: 0.03rem;
          left: 0;
          width: -webkit-fill-available;
          height: 0.39rem;
          margin: 0 0.03rem;
          display: flex;
          box-sizing: border-box;
          transition: cubic-bezier(0, 0, 0.2, 1) .1s;
          cursor: pointer;
          pointer-events: none;
          &-inner {
            width: 100%;
            @include borderSolid(2px, "op6MainColor");
          }
          .conner {
            content: '';
            position: absolute;
            @include backgroundColor("mainColor");
          }
          .row {
            width: 6px;
            height: 2px;
          }
          .colum {
            width: 2px;
            height: 6px;
          }
          .conner-left-top {
            @extend .conner;
            left: 0;
            top: 0;
          }
          .conner-left-top::before {
            @extend .conner;
            @extend .row;
            top: 0;
            left: 0;
          }
          .conner-left-top::after {
            @extend .conner;
            @extend .colum;
            top: 0;
            left: 0;
          }
          .conner-right-top {
            @extend .conner;
            top: 0;
            right: 0;
          }
          .conner-right-top::before {
            @extend .conner;
            @extend .row;
            top: 0;
            right: 0;
          }
          .conner-right-top::after {
            @extend .conner;
            @extend .colum;
            top: 0;
            right: 0;
          }
          .conner-left-bottom {
            @extend .conner;
            bottom: 0;
            left: 0;
          }
          .conner-left-bottom::before {
            @extend .conner;
            @extend .row;
            bottom: 0;
            left: 0;
          }
          .conner-left-bottom::after {
            @extend .conner;
            @extend .colum;
            bottom: 0;
            left: 0;
          }
          .conner-right-bottom {
            @extend .conner;
            bottom: 0;
            right: 0;
          }
          .conner-right-bottom::before {
            @extend .conner;
            @extend .row;
            bottom: 0;
            right: 0;
          }
          .conner-right-bottom::after {
            @extend .conner;
            @extend .colum;
            bottom: 0;
            right: 0;
          }
        }
      }
      &-switch {
        height: 0.29rem;
        margin: 0 0.08rem;
        display: flex;
        cursor: pointer;
        .switch-item {
          width: 50%;
          height: 100%;
          display: flex;
          border: 1px solid rgba(255, 255, 255, 0.4);
          span {
            margin: auto;
          }
          &.active {
            @include fontColor("mainColor");
            @include borderColor("op6MainColor");
          }
        }
      }
      &-btn_container {
        height: 0.32rem;
        margin-top: 0.16rem;
        display: flex;
        justify-content: space-between;
        .btn {
          display: flex;
          cursor: pointer;
          span {
            margin: auto;
          }
        }
        .btn-calcel {
          @extend .btn;
          width: 0.48rem;
          color: rgba(255,255,255,1);
          background: rgba(255,255,255,0.2);
        }
        .btn-calcel:hover {
          color: rgba(255,255,255,0.8);
          background: rgba(255,255,255,0.1);
        }
        .btn-execute {
          flex: 1;
          margin-left: .1rem;
          @extend .btn;
          @include fontColor("mainColor");
          @include backgroundColor("op2MainColor");
        }
        .btn-execute:hover {
          @include fontColor("op8MainColor");
          @include backgroundColor("op1MainColor");
        }
      }
      &-close {
        position: absolute;
        right: 0.1rem;
        top: 0.08rem;
        font-size: 0.12rem;
        font-weight: 100;
        cursor: pointer;
        transition: linear .1s;
      }
      &-close::before {
        content: '\2716';
      }
      &-close:hover {
        font-size: 0.14rem;
        @include fontColor("mainColor")
      }
    }
  }
  .pop::before {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      width: 0;
      height: 0;
      @include borderSolidTop(.1rem, "op8MainColor");
      border-left: .1rem solid transparent;
  }
  .pop::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 0;
    height: 0;
    @include borderSolidBottom(.1rem, "op8MainColor");
    border-right: .1rem solid transparent;
  }
  .pop:hover {
    @include borderSolid(1px, "mainColor");
    z-index: 999;
  }
}
</style>