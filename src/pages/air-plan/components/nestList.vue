<template>
  <div class="nest-list-box">
    <div
      v-for="(item, index) in targetNestList"
      :key="item.regionId"
      :class="['item-box', { hide: !item.menuShow }]"
    >
      <div class="item-title" @click.stop="changeMenuShow(index)">
        <div class="area-icon">
          <i class="el-icon-location icon"></i>
        </div>
        <span class="area-name" :title="item.regionName">{{ item.regionName }}</span>
        <span :class="['region-arow', { close: !item.menuShow }]"></span>
        <span class="total-nest">共有 {{ item.total }} 个基站</span>
      </div>

      <div :class="['item-content', { hide: !item.menuShow }]">
        <div
          v-for="nest in item.children"
          :key="nest.id"
          @click="showTask(nest)"
          :class="['nest-box', { active: currentNest == nest.id }]"
        >
          <div class="nest-top">
            <span class="nest-name">
              <img
                :src="
                  require('./images/icon_' +
                    (nest.nestType == 0
                      ? 'sit'
                      : nest.nestType == 1
                      ? 'mini'
                      : 'sit') +
                    '.png')
                "
              />
              {{ nest.nestName }}
            </span>
          </div>
          <div class="nest-bottom">{{ nest.nestAddress }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { mapState } from "vuex";

export default {
  data() {
    return {
      nestList: [],
      targetNestList: [],
      timer: null,
      layerMoveProps: {
        center: [],
        scale: null,
      },
      websock: null,
      currentNest: null,
      nestID: null,
      deleteDevice: false,
      firstTime: true,
    };
  },
  props: {
    from: {
      type: String,
      default: "",
    },
  },
  methods: {
    // 展开折叠左侧基站列表
    changeMenuShow(index) {
      let tempTargetNestList = [...this.targetNestList];
      tempTargetNestList[index].menuShow = !tempTargetNestList[index].menuShow;
      this.targetNestList = [...tempTargetNestList];
    },
    // 首次获取基站数据
    getNestList() {
      this.$get("/nest/list/nest/region").then((res) => {
        this.nestList = [...res.param.list];
        // 生成本地需要的基站数据格式
        let targetNestList = this.geneNestList(this.nestList);
        this.targetNestList = [...targetNestList];
        // 默认选中第一个基站
        setTimeout(() => {
          targetNestList[0] && this.showTask(targetNestList[0].children[0]);
        }, 1000);
      });
    },
    // 根据获取回来的基站数据生成本页需要的数据格式
    geneNestList(nestList) {
      if (nestList && nestList.length) {
        // 构造基站数据结构
        let tempTargetNestList = [];
        this.nestList.forEach((nest) => {
          let tempChild = {
            nestName: nest.nestName,
            nestStatus: nest.nestStatus,
            nestAddress: nest.nestAddress,
            picTranUrl: nest.picTranUrl,
            outerVideoUrl: nest.outerVideoUrl,
            innerVideoUrl: nest.innerVideoUrl,
            uuid: nest.uuid,
            id: nest.nestId,
            regionId: nest.regionId,
            unitId: nest.unitId,
            lat: nest.lat,
            nestType: nest.nestType,
            lon: nest.lon,
            nestStatusStr: ["正常", "工作中", "异常"][nest.nestStatus],
          };
          let tempIndex = 0;
          if (
            tempTargetNestList.some((item, index) => {
              tempIndex = index;
              return item.regionId === nest.regionId;
            })
          ) {
            tempTargetNestList[tempIndex].total += 1;
            tempTargetNestList[tempIndex].children.push(tempChild);
          } 
          else if(nestList.length>5){
            let tempObj = {
              regionId: nest.regionId,
              regionName: nest.regionName,
              total: 1,
              menuShow: false, // 此处默认展开
              children: [tempChild],
            };
            tempTargetNestList.push(tempObj);
          }else {
            let tempObj = {
              regionId: nest.regionId,
              regionName: nest.regionName,
              total: 1,
              menuShow: true, // 此处默认展开
              children: [tempChild],
            };
            tempTargetNestList.push(tempObj);
          }
          
        });
        return tempTargetNestList;
      } else {
        return [];
      }
    },
    // 点击基站
    showTask(nest) {
      this.currentNest = nest.id;
      this.$emit("nestInfo", nest);
      // let id = nest.id, item = nest;
      if (this.from === "deviceManage") {
        this.$emit("nestItem", nest);
      }
      // else {
      //   console.log(id);
      //   this.$emit('nestId', id)
      //   return
      // }
    },
    // 更新基站状态
    refreshNestState() {
      // 根据获取回来的基站状态更新targetNestList
      let mockNestState = [
        {
          uuid: "abcdefg",
          nestStatus: Math.random() > 0.5 ? 0 : 1,
        },
        {
          uuid: "abcdefgh",
          nestStatus: Math.random() > 0.5 ? 1 : 2,
        },
        {
          uuid: "abcdefghi",
          nestStatus: Math.random() > 0.5 ? 1 : 2,
        },
        {
          uuid: "abcdefghij",
          nestStatus: Math.random() > 0.5 ? 1 : 0,
        },
        {
          uuid: "abcdefghijk",
          nestStatus: Math.random() > 0.5 ? 0 : 2,
        },
      ];

      if (mockNestState.length) {
        mockNestState.forEach((nest) => {
          let tempTargetNestList = [...this.targetNestList];

          this.targetNestList = tempTargetNestList.map((item) => {
            if (item.children && item.children.length) {
              item.children = item.children.map((it) => {
                if (it.uuid === nest.uuid) {
                  it.id = nest.nestId;
                  it.nestStatus = nest.nestStatus;
                  it.nestStatusStr = ["正常", "工作中", "异常"][
                    nest.nestStatus
                  ];
                }
                return it;
              });
            }
            return item;
          });
          // 根据targetNestList里nestState修改nestList里的nestState
          this.targetNestList.forEach((nest) => {
            if (nest.children && nest.children.length) {
              nest.children.forEach((it) => {
                this.nestList = this.nestList.map((item) => {
                  if (item.uuid === it.uuid) {
                    item.nestStatus = it.nestStatus;
                    it.id = nest.nestId;
                  }
                  return item;
                });
              });
            }
          });
        });
      }
    },
    websocketonopen() {
      // 连接建立之后执行send方法发送数据
      let actions = { test: "12345" };
      this.websocketsend(JSON.stringify(actions));
    },
    websocketonerror() {
      // 连接建立失败重连
      this.initWebSocket();
    },
    websocketonmessage(e) {
      // 数据接收
      const redata = JSON.parse(e.data);
      // console.log(redata)
      if (redata.topic == "NEST_LIST_DTO") {
        this.targetNestList.forEach((item) => {
          item.children.forEach((list) => {
            redata.param.dto.forEach((li) => {
              if (list.uuid == li.uuid) {
                list.id = li.nestId;
                list.nestConnected = li.nestConnected; // 连接状态
                list.nestStatus = li.state;
                list.nestStatusStr = {
                  "-1": "正常",
                  0: "正常",
                  1: "工作中",
                  2: "异常",
                  3: "调试中"
                }[list.nestStatus.toString()];
              }
            });
          });
        });
        // 用来给基站管理页面首次进入时传递连接状态，该值在ws请求里获取，选中基站数据首条的getNestList()方法获取不到
        if (this.firstTime) {
          // this.showTask(this.targetNestList[0].children[0].id, this.targetNestList[0].children[0]);
          this.showTask(this.targetNestList[0].children[0]);
          this.firstTime = false;
        }
      }
      this.refreshNestState();
    },
    websocketsend(Data) {
      // 数据发送
      this.websock.send(Data);
    },
    websocketclose(e) {
      // 关闭
      console.log("断开连接", e);
    },
    initWebSocket() {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      this.websock = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/1/12345`
      );
      this.websock.onmessage = this.websocketonmessage;
      this.websock.onopen = this.websocketonopen;
      this.websock.onerror = this.websocketonerror;
      this.websock.onclose = this.websocketclose;
    },
  },
  mounted() {
    // this.deleteDevice = this.$store.state.deleteDevice
    // http请求获取基站数据
    this.getNestList();
    // this.initWebSocket();
    // websocket监听基站状态更新
    // websocket更新基站数据
  },
  beforeDestroy() {
    if (this.websock) this.websock.close();
    this.timer && clearInterval(this.timer);
  }
};
</script>
<style lang="scss" scoped>
::-webkit-scrollbar {
  display: none;
}
.nest-list-box {
  // height: 100%;
  height: calc(100% - 0.4rem);
  overflow: auto;
  position: absolute;
  // z-index: 400;
  user-select: none;
  width: 100%;
  height: 100%;
  padding-bottom: 1.5rem;
  box-sizing: border-box;
  font-size: .14rem;
  .item-box {
    // background: rgba(5, 29, 40, 0.8);
    // padding-bottom: 0.16rem;
    border-radius: 0.02rem;
    @include borderSolidBottom(1px, "op2MainColor");
    cursor: pointer;
    &.hide {
      padding-bottom: 0;
    }
    .box-title {
      padding-left: 0.16rem;
      font-size: 0.16rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      line-height: 0.48rem;
      color: rgba(255, 255, 255, 0.8);
    }
    .item-title {
      @include fontColor("mainColor");
      height: 0.48rem;
      line-height: 0.48rem;
      padding-left: 0.16rem;
      padding-right: 0.16rem;
      .area-icon {
        display: inline-block;
        width: 0.14rem;
        height: 100%;
        margin-right: 0.06rem;
        img {
          width: 0.14rem;
          height: 0.14rem;
          position: relative;
          top: -0.16rem;
        }
        .icon{
          font-size: .14rem;
          vertical-align: top;
        }
      }
      .area-name {
        font-weight: 400;
        display: inline-block;
        width: 30%;
        overflow: hidden;
        text-overflow:ellipsis; 
        white-space: nowrap;
      }
      .total-nest {
        float: right;
        width: 50%;
        height: 100%;
        overflow: hidden;
        text-overflow:ellipsis; 
        white-space: nowrap;
        margin-right: 0.1rem;
        color: rgba(255, 255, 255, 0.8);
      }
      .region-arow {
        float: right;
        position: relative;
        &::before {
          content: "";
          position: absolute;
          right: 0;
          top: 0.16rem;
          width: 0.08rem;
          height: 0.08rem;
          @include borderSolidLeft(1px, "mainColor");
          @include borderSolidTop(1px, "mainColor");
          transform: rotate(-135deg);
          cursor: pointer;
          transition: all linear 0.2s;
        }
        &:hover {
          &::before {
            @include borderSolidLeft(2px, "mainColor");
            @include borderSolidTop(2px, "mainColor");
          }
        }
        &.close {
          &::before {
            top: 0.23rem;
            transform: rotate(45deg);
            transition: all linear 0.2s;
          }
        }
      }
    }
    .item-content {
      // padding-left: 0.16rem;
      // padding-right: 0.16rem;
      &.hide {
        display: none;
      }
      .nest-box {
        height: 0.9rem;
        // margin-top: 0.16rem;
        border-radius: 0.02rem;
        transition: .05s linear;
        @include borderSolidTop(1px, "op2MainColor");
        box-sizing: border-box;
        &:first-child {
          margin-top: 0;
        }
        &.active {
          @include backgroundColor("op1MainColor");
          .nest-top {
            @include fontColor("mainColor");
          }
          .nest-bottom {
            @include fontColor("op6MainColor");
          }
        }
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding-left: 0.24rem;
        padding-right: 0.24rem;
        .nest-top {
          margin-bottom: 0.06rem;
          font-weight: 400;
          color: #fff;
          width: 92%;
          .nest-name {
            white-space: nowrap;
            font-size: 0.16rem;
            margin-right: 0.16rem;
            img {
              width: 0.2rem;
              position: relative;
              top: 0.04rem;
              margin-right: 0.1rem;
            }
          }
          .nest-status-icon {
            display: inline-block;
            width: 0.06rem;
            height: 0.06rem;
            border-radius: 0.06rem;
            margin-right: 0.08rem;
            position: relative;
            top: -0.02rem;
            &.normal {
              @include backgroundColor("mainColor");
            }
            &.active {
              background: #ffdd00;
            }
            &.error {
              background: #ef2100;
            }
            &.unknown {
              background: rgba(255, 255, 255, 0.6);
            }
          }
          .nest-status {
            font-size: 0.14rem;
          }
        }
        .nest-bottom {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.14rem;
          width: 92%;
        }
        .nest-arow {
          position: absolute;
          right: 0.32rem;
          display: inline-block;
          width: 0.2rem;
          height: 0.32rem;
          cursor: pointer;
          &::before {
            content: "";
            position: absolute;
            right: 0.08rem;
            top: 0.1rem;
            width: 0.08rem;
            height: 0.08rem;
            border-top: 1px solid #fff;
            border-left: 1px solid #fff;
            transform: rotate(135deg);
            font-weight: bold;
          }
          &:hover {
            &::before {
              border-top: 2px solid #fff;
              border-left: 2px solid #fff;
            }
          }
        }
      }
    }
  }
}
.task-list {
  left: 16%;
  padding-top: 0.64rem;
}
</style>
