<template>
  <div class="nest-list-box">
    <div
      v-for="(item, index) in targetNestList"
      :key="item.regionId"
      :class="['item-box', {'hide': !item.menuShow}]"
    >
      <div class="item-title" @click.stop="changeMenuShow(index)">
        <span class="area-icon">
          <i class="el-icon-location icon"></i>
        </span>
        <span class="region-name">{{item.regionName}}</span>
        <span :class="['region-arow', {'close': !item.menuShow}]" ></span>
        <span class="total-nest">共有 {{item.total}} 个基站</span>
      </div>
      <div :class="['item-content', {'hide': !item.menuShow}]">
        <div
          v-for="nest in item.children"
          :key="nest.uuid"
          :class="['nest-box', {'active': nest.nestStatus === 1, 'normal': nest.nestStatus === 0, 'error': nest.nestStatus === 2, 'unknown': nest.nestStatus === -1}]"
        >
          <div class="nest-top">
            <span class="nest-name">{{nest.nestName}}</span>
            <span
              :class="['nest-status-icon', {'normal': nest.nestStatus === 0, 'active': nest.nestStatus === 1, 'error': nest.nestStatus === 2, 'unknown': nest.nestStatus === -1}]"
            ></span>
            <span class="nest-status" v-show="nest.nestStatusStr==undefined">未知</span>
            <span class="nest-status" v-show="nest.nestStatus==-1&&nest.nestStatusStr!=undefined">未知</span>
            <span class="nest-status" v-show="nest.nestStatus!=-1">{{nest.nestStatusStr}}</span>
          </div>
          <div class="nest-bottom">{{nest.nestAddress}}</div>
          <span class="nest-arow" @click="showNestLive(nest)"></span>
        </div>
      </div>
    </div>
  </div> 
</template>
<script>
import { mapState } from "vuex";
export default {
  name: "NestLayer",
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
      nestDrawed: false
    };
  },
  components: {
    // MapLayer,
  },
  methods: {
    testin(event) {
      event.stopPropagation();
    },
    // 展开折叠左侧基站列表
    changeMenuShow(index){
      let tempTargetNestList = [...this.targetNestList];
      tempTargetNestList[index].menuShow = !tempTargetNestList[index].menuShow;
      this.targetNestList = [...tempTargetNestList];
    },
    // 根据获取回来的基站数据生成本页需要的数据格式
    geneNestList(nestList){
      if (nestList && nestList.length) {
        // 构造基站数据结构
        
        let tempTargetNestList = [];
        this.nestList.forEach((nest) => {
          let tempChild = {
            nestName: nest.nestName,
            nestStatus: nest.nestStatus,
            nestAddress: nest.nestAddress,
            picTranUrl:nest.picTranUrl,
            outerVideoUrl:nest.outerVideoUrl,
            innerVideoUrl:nest.innerVideoUrl,
            uuid: nest.uuid,
            id:nest.nestId,
            lat: nest.lat,
            lon: nest.lon,
            nestStatusStr:['正常','工作中','异常'][nest.nestStatus],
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
          } else {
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
    // 首次获取基站数据
    getNestList() {
      return new Promise((resolve) => {
        this.axios.get("/nest/list/nest/region").then((res) => {
          this.nestList = [...res.list];
          // setTimeout(() => {
            // this.nestDrawed = this.$emit("drawNest", this.nestList);
          // }, 400);
          // console.log("this.nestList:",this.nestList);
          // 生成本地需要的基站数据格式
          let targetNestList = this.geneNestList(this.nestList);
          this.targetNestList = [...targetNestList];
          resolve();
        });
      });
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
                  it.nestStatus = nest.nestStatus;
                  it.nestStatusStr = ['正常','工作中','异常'][nest.nestStatus]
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
                  }
                  return item;
                });
              });
            }
          });
        });
      }
    },
    // 点击左侧基站面板右边箭头进入监控图传界面
    showNestLive(nest) {
      // this.websocketclose()
      console.log(this.targetNestList, nest);
      // var datas = {
      //   data:nest,
      //   list:this.targetNestList
      // }
      // var nest = JSON.stringify(datas)
      // //存储
      // sessionStorage.setItem("nest",nest)
      // this.$router.push({
      //  name:'control-live',
      //   params: {
      //     data:nest,
      //     list:this.targetNestList
      //   }
      // });
    },
    // 计算外包含边框坐标，仅仅适用于北半球区域性计算
    calcOuterPoints(points) {
      // console.log('xxxxxxxxx', points);
      if (!!points && Array.isArray(points) && points.length > 1) {
        let maxLat = points[0].lat;
        let maxLng = points[0].lng;
        let minLat = points[1].lat;
        let minLng = points[1].lng;
        points.forEach((point) => {
          if (point.lat > maxLat) {
            maxLat = point.lat;
          }
          if (point.lng > maxLng) {
            maxLng = point.lng;
          }
          if (point.lat < minLat) {
            minLat = point.lat;
          }
          if (point.lng < minLng) {
            minLng = point.lng;
          }
        });

        return [
          [minLat, minLng],
          [maxLat, maxLng],
        ];
      } else if (!!points && Array.isArray(points) && points.length === 1) {
        return [[points[0].lat, points[0].lng]];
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
      // console.log("redata", redata);
      
      if(redata.topic=='NEST_LIST_DTO'){
        // 如果没有画出基站，重画
        if(!this.nestDrawed) {
          let nestDrawed = this.$emit("drawNest", this.nestList);
          console.log("nestDrawed:", nestDrawed);
          if(nestDrawed) {
            this.nestDrawed = true;
          }
          // 
        } else {
          // 更新基站状态
          this.$emit("updateNest", redata.param.dto);
        }
        

        this.targetNestList.forEach((item) => {
          item.children.forEach((list) => {
            // console.log(list);
            redata.param.dto.forEach((li) => {
              if(list.uuid==li.uuid){
                list.nestStatus = li.state
                list.nestStatusStr = { '-1': "正常",'0': "正常", "1": "工作中", "2": "异常" }[
                  list.nestStatus.toString()
                ];
              }
            });
          });
        });
      }
      this.refreshNestState()
    },
    websocketsend(Data) {
      // 数据发送
      this.websock.send(Data);
    },
    websocketclose(e) {
      // 关闭
      console.log("断开连接", e);
    },
    initWebSocket(){
        this.websock = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}nest-api/socket/username/why/12345`
      );
      this.websock.onmessage = this.websocketonmessage;
      this.websock.onopen = this.websocketonopen;
      this.websock.onerror = this.websocketonerror;
      this.websock.onclose = this.websocketclose;
    }
  },

  mounted() {
    // http请求获取基站数据
    this.getNestList();
    this.initWebSocket();
    // websocket监听基站状态更新
    // websocket更新基站数据
  },
  beforeDestroy() {
    this.timer && clearInterval(this.timer);
  }
};
</script>
<style lang="scss" scoped>
.nest-list-box {
  position: absolute;
  left: 0.16rem;
  top: 0.16rem + .64rem;
  z-index: 401;
  padding-bottom: 1.5rem;
  user-select: none;
  width: 4rem; // 加上scoped避免宽度和左移位置影响其他页面
  box-sizing: border-box;
  .item-box {
    // background: rgba(5, 29, 40, 0.8);
    margin-bottom: 0.08rem;
    padding-bottom: 0.16rem;
    border-radius: 0.02rem;
    &.hide {
      padding-bottom: 0;
    }
    .item-title {
      // background: #051D28;
      @include fontColor("mainColor");
      height: 0.48rem;
      line-height: 0.48rem;
      padding-left: 0.16rem;
      padding-right: 0.16rem;
      .area-icon {
        display: inline-block;
        width: 0.14rem;
        height: 0.14rem;
        margin-right: 0.06rem;
        img {
          width: 100%;
          height: 100%;
          position: relative;
          top: 0.02rem;
        }
        .icon{
          font-size: .14rem;
        }
      }
      .region-name {
        font-weight: 400;
      }
      .total-nest {
        float: right;
        margin-right: 0.28rem;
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
      padding-left: 0.16rem;
      padding-right: 0.16rem;
      &.hide {
        display: none;
      }
      .nest-box {
        // width: 92%;
        margin-top: 0.16rem;
        border-radius: 0.02rem;
        box-sizing: border-box;
        &:first-child {
          margin-top: 0;
        }
        &.normal {
          @include backgroundLinearColor(90deg, "op04MainColor", 0%, "op6MainColor", 100%);
          @include borderSolid(1px, "op2MainColor");
          @include borderSolidRight(1px, "op2MainColor");
        }
        &.active {
          background: linear-gradient(
            90deg,
            rgba(255, 221, 0, 0.04) 0%,
            rgba(255, 221, 0, 0.4) 100%
          );
          border: 1px solid rgba(255, 221, 0, 0.4);
          border-right: 1px solid rgba(255, 221, 0, 0.6);
        }
        &.error {
          background: linear-gradient(
            90deg,
            rgba(239, 33, 0, 0.04) 0%,
            rgba(239, 33, 0, 0.4) 100%
          );
          border: 1px solid rgba(239, 33, 0, 0.4);
          border-right: 1px solid rgba(239, 33, 0, 0.6);
        }
        &.unknown {
          background: linear-gradient(
            90deg,
            rgba(255, 255, 255, 0.04) 0%,
            rgba(255, 255, 255, 0.4) 100%
          );
          border: 1px solid rgba(255, 255, 255, 0.4);
          border-right: 1px solid rgba(255, 255, 255, 0.6);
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
            img{
              width: .2rem;
    position: relative;
    top: 0.05rem;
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
</style>