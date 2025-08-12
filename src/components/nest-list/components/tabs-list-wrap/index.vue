<template>
  <div
    class="nest-list-box"
    ref="TabsWrap"
  >
    <el-tabs
      v-model="activeName"
      @tab-click="handleClick(activeName)"
    >
      <el-tab-pane
        v-for="(item, i) in tabsList"
        :key="i"
        :label="item.name"
        :name="item.activeName"
      >
        <div class="search">
          <el-input
            v-model="inputName"
            placeholder="请输入搜索内容"
            suffix-icon="el-icon-search"
            size="small"
            clearable
            @input="handleInputChange"
          />
        </div>
        <slot
          :name="item.activeName"
          v-bind:type="activeName"
          v-bind:targetNestList="targetNestList"
          :loadingList="loadingList"
        ></slot>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import { mapState, mapMutations, mapGetters } from "vuex";
import { debounce } from "@/units.js";

export default {
  props: {
    isHide: Boolean,
    ctrlCenter: Boolean,
    nestOrAppId: {
      // 默认选择的机巢或者移动终端id
      type: Number,
      default: -1
    },
    nestOrAppName: {
      // 有nestOrAppId的话就有是基站还是移动终端
      type: String,
      default: ""
    }
  },
  data() {
    return {
      wsAll:[],
      tabsList: [],
      nestList: [],
      targetNestList: [],
      activeName: "station",
      inputName: "",
      searchList: [],
      appList: [],
      loadingList: false
    };
  },
  // watch: {
  //     maintenanceStateChanged() {
  //         // if (this.currentNest && this.nest.id == this.currentNest) {
  //         //     this.getSecuringStatus()
  //         // }
  //         // this.getNestOrMobileStationList(this.activeName);
  //         // this.setMaintenanceStateChanged(false)
  //     },
  // },
  computed: {
    ...mapState(["isBatchTask", "maintenanceStateChanged"])
  },
  async created() {
    /**
     * 请求tabs基站接口，切换请求接口并处理数据通过slot传参进去
     * 调度中心，添加socket请求
     */
    let subMenuAuth = JSON.parse(localStorage.getItem("subMenuAuth"));
    if (subMenuAuth && subMenuAuth.length) {
      this.tabsList = subMenuAuth.map(item => {
        const activeName = item.name === "基站" ? "station" : "drone";
        return {
          ...item,
          activeName
        };
      });
    } else {
      JSON.parse(localStorage.getItem("auth")).forEach(item => {
        if (item.name === "调度中台" || item.name === "指挥调度") {
          this.tabsList = item.subMenuLists.map(item => {
            const activeName = item.name === "基站" ? "station" : "drone";
            return {
              ...item,
              activeName
            };
          });
        }
      });
    }
    if (this.tabsList.length) {
      this.tabsList.forEach((item, index) => {
        if (item.activeName === this.nestOrAppName) {
          this.activeName = item.activeName;
        } else if (index === this.tabsList.length - 1) {
          this.activeName = this.tabsList[0].activeName;
        }
      });
      this.handleClick(this.activeName);
      // this.initSocket(this.activeName);
      // await this.getNestOrMobileStationList(this.activeName);
    }
  },
  mounted(){
    
  },
  methods: {
    ...mapMutations(['setNestInfo']),
    handleInputChange: debounce(function() {
      let list =
        this.activeName === "station"
          ? this.searchList.filter(item =>
              item.nestName.includes(this.inputName)
            )
          : this.searchList.filter(item => item.name.includes(this.inputName));
      const targetNestList = this.geneNestOrMobileStationList(list);
      this.targetNestList = [...targetNestList];
    }, 300),
    initSocket(curTab = "station") {
      // 设置状态排序，-1（未知）：最后，0（正常）：第二  1（执行中）：第一  2（异常）：第三
      const socketSeqMap = new Map()
        .set(-1, 3)
        .set(0, 1)
        .set(1, 0)
        .set(2, 2);
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      const socketType = curTab === "station" ? 1 : 5;
      this.socket = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/${socketType}/12345`
      );
      this.socket.onopen = () => {
        this.socket.send(JSON.stringify({ test: 12345 }));
      };
      this.socket.onmessage = e => {
        const {
          topic,
          param: { dto, appStateList }
        } = JSON.parse(e.data);
        // console.log('--------', dto);
        const children = this.targetNestList.flatMap(item => item.children);
        if (topic === "NEST_LIST_DTO" && this.activeName === "station") {
          children.length &&
            children.forEach(item => {
              dto.forEach(socketItem => {
                if (item.uuid === socketItem.uuid) {
                  item.flying = socketItem.flying;
                  item.aircraftLocation = socketItem.aircraftLocation;
                  item.alarmHandle = socketItem.alarmHandle;
                  item.nestStatus = socketItem.state;
                  item.missionName = socketItem.missionName;
                  item.seq = socketSeqMap.get(socketItem.state);
                  item.maintenanceState = socketItem.maintenanceState;
                  item.rain = socketItem.rain;
                  item.speed = socketItem.speed;
                  item.alarmRainWeather = socketItem.alarmRainWeather;
                  item.alarmSpeedWeather = socketItem.alarmSpeedWeather;
                  item.taskName = socketItem.taskName;
                  item.taskId = socketItem.taskId;
                  item.taskType = socketItem.taskType;
                  item.nestDebug = socketItem.nestDebug;
                  // item.showStatus = socketItem.showStatus;
                  item.nestStatusStr = {
                    "-1": "正常",
                    0: "正常",
                    1: "工作中",
                    2: "异常",
                  }[socketItem.state.toString()];
                }
              });
            });

          this.nestList = this.nestList.map(item => {
            dto.forEach(socketItem => {
              if (item.uuid === socketItem.uuid) {
                item.id = item.nestId;
                item.nestStatus = socketItem.state;
                item.alarmHandle = socketItem.alarmHandle;
                item.flying = socketItem.flying;
                item.aircraftLocation = socketItem.aircraftLocation;
                item.maintenanceState = socketItem.maintenanceState;
                item.rain = socketItem.rain;
                item.speed = socketItem.speed;
                item.alarmRainWeather = socketItem.alarmRainWeather;
                item.alarmSpeedWeather = socketItem.alarmSpeedWeather;
                item.seq = socketSeqMap.get(socketItem.state);
                // item.showStatus = socketItem.showStatus;
                item.altitude = socketItem.altitude;
                item.taskName = socketItem.taskName;
                item.taskId = socketItem.taskId;
                item.taskType = socketItem.taskType;
                item.nestDebug = socketItem.nestDebug;
              }
            });
            return item;
          });

          this.setNestInfo(this.nestList)

          this.appList = [];

          if (this.ctrlCenter) {
            // console.log(this.nestList, dto);
            this.$emit("handleTabsChange", this.nestList, dto);
          }
        }
        if (topic === "APP_LIST_DTO" && this.activeName === "drone") {
          children.length &&
            children.forEach(item => {
              appStateList.forEach(socketItem => {
                if (item.deviceId === socketItem.deviceId) {
                  item.nestStatus = socketItem.state;
                  item.alarmHandle = socketItem.alarmHandle;
                  item.aircraftLocation = socketItem.aircraftLocation;
                  item.seq = socketSeqMap.get(socketItem.state);
                  // item.showStatus = socketItem.showStatus;
                  item.nestStatusStr = {
                    "-1": "正常",
                    0: "正常",
                    1: "工作中",
                    2: "异常",
                  }[socketItem.state.toString()];
                }
              });
            });

          this.appList = this.appList.map(item => {
            appStateList.forEach(socketItem => {
              if (item.deviceId === socketItem.deviceId) {
                item.alarmHandle = socketItem.alarmHandle;
                item.aircraftLocation = socketItem.aircraftLocation;
                item.seq = socketSeqMap.get(socketItem.state);
                item.lat = item.latitude;
                item.lon = item.longitude;
                item.type = "drone";
                item.nestId = item.id;
                item.nestName = item.name;
                // item.showStatus = socketItem.showStatus;
                item.nestStatusStr = {
                  "-1": "正常",
                  0: "正常",
                  1: "工作中",
                  2: "异常",
                }[socketItem.state.toString()];
              }
            });

            return item;
          });

          this.nestList = [];

          if (this.ctrlCenter) {
            this.$emit("handleTabsChange", this.appList, appStateList);
          }
        }

        this.targetNestList = this.targetNestList.map(item => {
          return {
            ...item,
            children: item.children.sort((a, b) => a.seq - b.seq)
          };
        });
      };
      this.socket.onerror = () => {
        // this.socket.close();
        // this.socket = null;
        // this.initSocket();
      };
    },
    async handleClick(tab) {
      if (tab == "station") {
        this.$emit("mold", 0);
      } else if (tab == "drone") {
        this.$emit("mold", 1);
      }
      this.socket && this.socket.close();
      this.initSocket(tab);
      await this.getNestOrMobileStationList(tab);
    },
    async getNestOrMobileStationList(curTab = "station") {
      const { url, request, errorTips } = this.getCurTabsRequestInfo(curTab);
      try {
        this.loadingList = true
        const { code, param, msg } = await request(url);
        if (code === 20000) {
          let deviceHeight = 4.43;
          const nestList = param.list ? param.list : [];
          const appList = param.appList ? param.appList : [];
          const list = curTab === "station" ? nestList : appList;
          sessionStorage.setItem("nestLength", nestList.length);
          if (nestList.length <= 1) {
            deviceHeight = 2.9;
          } else if(nestList.length == 2) {
            deviceHeight = 3.2;
          } else if(nestList.length == 3) {
            deviceHeight = 3.6;
          } else if(nestList.length == 4) {
            deviceHeight = 4;
          } else if (nestList.length >= 5) {
            deviceHeight = 4.43;
          } else {
            deviceHeight = 4.43
          }
          // this.searchConfirmInfo(list); // 寻找所有终端的报警信息，有确认的险情时，发出报警声
          this.searchList = list;
          this.nestList = list;
          this.appList = list;
          if(this.tabsList.length == 1 && (this.appList.length == 1 || this.nestList.length == 1)){
            this.$emit('handleHasOneSmart', true)
          }
          if (list.length) {
            const targetNestList = this.geneNestOrMobileStationList(list);
            const guangzhou = targetNestList.filter(item => {
              return curTab === "station"
                ? item.regionName.includes("广州")
                : item.unitName.includes("广州");
            });
            const foshan = targetNestList.filter(item => {
              return curTab === "station"
                ? item.regionName.includes("佛山")
                : item.unitName.includes("佛山");
            });
            let tempTargetNestList = targetNestList
              .filter(item => {
                return curTab === "station"
                  ? !item.regionName.includes("广州") &&
                      !item.regionName.includes("佛山")
                  : !item.unitName.includes("广州") &&
                      !item.unitName.includes("佛山");
              })
              .sort((a, b) => {
                return curTab === "station"
                  ? a.regionName.localeCompare(b.regionName, "zh")
                  : a.unitName.localeCompare(b.unitName, "zh");
              });
            if (foshan.length) {
              tempTargetNestList.unshift(...foshan);
            }
            if (guangzhou.length) {
              tempTargetNestList.unshift(...guangzhou);
            }
            this.targetNestList = [...tempTargetNestList];


            // this.targetNestList.unshift(guangzhou, foshan);
            let curNestIndex = 0;
            let curNestChildIndex = 0;
            if (this.targetNestList.length <= 1) {
              this.targetNestList[0].menuShow = true;
            }
            // 若有默认的显示的机巢或者移动终端，则找出对应id
            if (this.nestOrAppId !== -1) {
              this.targetNestList.forEach((item, key) => {
                item.children.forEach((child, index) => {
                  if (child.id === this.nestOrAppId) {
                    curNestChildIndex = index;
                    curNestIndex = key;
                  }
                });
              });
              this.targetNestList[curNestIndex].menuShow = true;
            }
            if (!this.ctrlCenter || this.nestOrAppId !== -1) {
              if(this.$route.query && this.$route.query.id) {
                for(let i = 0;i < this.targetNestList.length; i++) {
                  for(let j = 0;j < this.targetNestList[i].children.length; j++) {
                    if(this.targetNestList[i].children[j].id === Number(this.$route.query.id)) {
                      this.targetNestList[i].menuShow = true;
                      this.$emit(
                        "handle-cur-tab-item",
                        this.targetNestList[i].children[j],
                        this.activeName
                      );
                      break
                    }
                  }
                }
              } else {
                this.$emit(
                  "handle-cur-tab-item",
                  this.targetNestList[curNestIndex].children[curNestChildIndex],
                  this.activeName
                );
              }
            } else {
              if(curTab === "station"){
                this.$emit("handle-set-device-height", deviceHeight);
              }
            }
          } else {
            this.targetNestList = [];
            this.$emit("handle-cur-tab-item", null, this.activeName);
          }
          // if (curTab == "station") {
            localStorage.setItem(
              "stationTargetNestList",
              JSON.stringify(this.targetNestList)
            );
          // }
        } else {
          this.$message.error(msg);
        }
        this.loadingList = false
      } catch (e) {
        console.log("e: ", e);
        this.$message.error(errorTips);
        this.loadingList = false
      }
    },
    getCurTabsRequestInfo(curTab) {
      const url =
        curTab === "station"
          ? "/nest/list/nest/region"
          : "/sysApp/list/sys/app/by/unitId";
      const errorTips =
        curTab === "station"
          ? "获取区域机巢列表错误，请刷新页面重试！"
          : "获取移动终端列表错误，请刷新页面重试！";
      return {
        url,
        request: this.$get,
        errorTips
      };
    },
    geneNestOrMobileStationList(list) {
      if (list && list.length) {
        let tempTargetNestList = [];
        list.forEach(nest => {
          let tempChild = {
            regionId: nest.regionId,
            alt: nest.alt ? nest.alt : 0,
            nestName: nest.nestName || nest.name,
            nestStatus: nest.nestStatus || nest.state,
            nestAddress: nest.nestAddress,
            picTranUrl: nest.picTranUrl,
            outerVideoUrl: nest.outerVideoUrl,
            innerVideoUrl: nest.innerVideoUrl,
            deviceId: nest.deviceId,
            uuid: nest.uuid,
            id: nest.nestId || nest.id,
            lat: nest.lat || nest.latitude,
            nestType: nest.nestType,
            lon: nest.lon || nest.longitude,
            picSendUrl: nest.pullHttp,  
            aiSendUrl:nest.aiPullHttp,          
            alarmHandle: 0,
            showStatus: nest.showStatus,
            unitName: nest.unitName,
            unitId: nest.unitId,
            missionName: nest.missionName,
            maintenanceState: nest.maintenanceState,
            rain: nest.rain,
            speed: nest.speed,
            alarmRainWeather: nest.alarmRainWeather,
            alarmSpeedWeather: nest.alarmSpeedWeather,
            nestStatusStr: ["正常", "工作中", "异常"][
              nest.nestStatus || nest.state
            ],
            nestDebug: 0,
          };
          let tempIndex = 0;
          if (
            tempTargetNestList.some((item, index) => {
              tempIndex = index;
              return item.regionId
                ? item.regionId === nest.regionId
                : item.unitId === nest.unitId;
            })
          ) {
            tempTargetNestList[tempIndex].total += 1;
            tempTargetNestList[tempIndex].children.push(tempChild);
          } else if (list.length > 5) {
            let tempObj = {
              regionId: nest.regionId,
              regionName: nest.regionName,
              unitName: nest.unitName,
              unitId: nest.unitId,
              total: 1,
              showStatus: nest.showStatus,
              menuShow: false, // 此处默认展开
              children: [tempChild]
            };
            tempTargetNestList.push(tempObj);
          } else {
            let tempObj = {
              regionId: nest.regionId,
              regionName: nest.regionName,
              unitId: nest.unitId,
              showStatus: nest.showStatus,
              unitName: nest.unitName,
              total: 1,
              menuShow: true, // 此处默认展开
              children: [tempChild]
            };
            tempTargetNestList.push(tempObj);
          }
        });
        return tempTargetNestList;
      } else {
        return [];
      }
    },
    /**
     * 寻找所有终端的报警信息，
     */
    searchConfirmInfo(list){
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      list.forEach(nest=>{
        this.wsAll.push(new WebSocket(`${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/6/${nest.deviceId}`))
      })
      this.wsAll.forEach(ws=>{
        ws.onopen = () => {
          console.log(ws.url+"连接成功");
          // this.$parent.$parent.$refs.toPlayAlarm=true;
          this.$parent.$parent.$refs.audioBtn.click();
        }
        ws.onmessage = (e) =>{
          let rData = JSON.parse(e.data);
          let topic = rData.topic;
          if(topic==="CONFIRM_AI_STREAM_INFO") {
            // let {alarmName, cls, coordinates, deviceId, findtime, id, lat, lng,recordId} = rData.param;
            if(rData.param.length){
              confirmInfoLength = rData.param.length;
              // 发出报警声
              console.log(this.$parent.$parent)
              // this.$parent.$parent.$refs.audioBtn.click();
              return 
              // this.$parent.$parent.toPlayAlarm=true;
            }
          }
        }
        ws.onclose = ()=>{
          console.log(ws.url+"关闭连接")
        }
      })
    },
  },
  beforeDestroy() {
    // clearInterval(this.refrased);
    this.socket && this.socket.close();
    // if(this.wsAll  && this.wsAll.length){
    //   this.wsAll.forEach(ws=>{
    //     ws.close();
    //   })
    // }
  }
};
</script>
<style lang="scss" scoped>
/deep/ .el-tabs {
  overflow: hidden;
  height: 100%;
}
.nest-list-box {
  /deep/ .el-tabs__nav-wrap {
    &::after {
      height: 1px;
      @include backgroundColor("op2MainColor");
    }
    .el-tabs__nav-scroll {
      display: flex;
      justify-content: space-around;
      .el-tabs__active-bar {
        @include backgroundColor("mainColor");
      }
      .el-tabs__item {
        width: 1rem;
        text-align: center;
        color: rgba(255, 255, 255, 0.6);
      }
      .is-active {
        @include fontColor("mainColor");
      }
    }
  }
}
/deep/.el-tabs__header {
  margin: 0;
  background-color: none;
}

::-webkit-scrollbar {
  display: none;
}
.nest-list-box {
  position: absolute;
  // top: 0.64rem;
  z-index: 401;
  user-select: none;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding-bottom: 1rem;
}

.search {
  display: flex;
  align-items: center;
  padding: 0.16rem;
  @include borderSolidBottom(1px, "op2MainColor");
  /deep/ .el-input__inner {
    @include borderColor("op6MainColor");
    color: #fff;
  }
  .el-button {
    margin-left: 0.1rem;
    color: #000;
    @include backgroundColor("mainColor");
    @include borderColor("mainColor");
  }
  .el-button:last-child {
    @include fontColor("mainColor");
    background-color: transparent;
    @include borderColor("op6MainColor");
  }
}
.task-list {
  left: 16%;
}
/deep/ .el-tab-pane {
  height: 100% !important;
  overflow: inherit !important;
}
/deep/ .el-tabs__content {
  height: calc(100% - 0.4rem) !important;
  overflow: inherit !important;
}
</style>








