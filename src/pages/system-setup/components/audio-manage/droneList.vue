<template>
  <div class="drone-list">
    <div
      :class="['drone-box', { active: currentDrone.id == item.id }]"
      v-for="(item, i) in appList"
      @click="handleClick(item, i)"
    >
      {{item.name}}
    </div>
  </div>
</template>

<script>
export default {
  props: {

  },
  components: {

  },
  data(){
    return {
      appList:[],
      currentDrone:{},
    }
  },
  mounted() {
    this.getNestOrMobileStationList("drone");
    // this.initSocket("drone");
  },
  methods: {
    async getNestOrMobileStationList(curTab = "station") {
      const { url, request, errorTips } = this.getCurTabsRequestInfo(curTab);
      try {
        const { code, param, msg } = await request(url);
        if (code === 20000) {
          let deviceHeight = 4.43;
          const nestList = param.list ? param.list : [];
          const appList = param.appList ? param.appList : [];
          this.appList = appList;
          this.currentDrone = this.appList[0];
          const list = curTab === "station" ? nestList : appList;
          this.$emit("nestInfo", list[0]);
          // console.log("nestList: ", list);
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        console.log("e: ", e);
        this.$message.error(errorTips);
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
    handleClick(item, i){
      this.currentDrone = item;
      this.$emit("nestInfo", item);
    },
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
                item.nestStatus = socketItem.state;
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
  },
  beforeDestroy(){

  },
}
</script>

<style lang="scss" scoped>
.drone-list{
  .drone-box{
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
  }
}
</style>