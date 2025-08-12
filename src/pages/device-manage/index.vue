<template>
  <div
    class="main-box"
    @click="isclick = 0"
  >
    <div class="left-container">
      <NestList
        ref="NestList"
        from="deviceManage"
        @nestInfo="getNestItem"
        @add-device="addDevice"
      ></NestList>
    </div>
    <!-- 右侧 设备信息 -->
    <div class="right-container">
      <el-tabs v-model="activeName">
        <el-tab-pane
          v-for="(item, i) in tabList"
          :key="i"
          :label="item.name"
          :name="i.toString()"
          :lazy="true"
        >
          <div
            :is="item.url"
            :nestId="nestId"
            :nestUuid="nestUuid"
            :deviceInfo="descInfo"
            :deviceName="deviceName"
            :activeName="activeName"
            :nestType="nestType"
            @to-edit="toEdit"
            @to-del="toDel"
            @refreshVersion="refreshVersion"
            @resetMqttClient="resetMqttClient"
            @refreshLoginStatus="refreshLoginStatus"
            @handle-set-select-value="handleSetSelectValue"
          ></div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import NestList from "../../components/nest-list";
import DeviceInfo from "./components/deviceInfo/index.vue";
import DeviceLog from "./components/deviceLog/index.vue";
import Maintenance from "./components/maintenance/index.vue";
import StatusInfo from './components/statusInfo/index.vue';
import MachineInfo from './components/machineInfo/index.vue';

export default {
  data() {
    return {
      nestUuid: 0,
      tabsList: [],
      expireTime: "",
      role: localStorage.getItem("role"),
      type: "station",
      activeName: "0",
      nestId: 0,
      nestType: 0,
      mobileStationId: 0,
      aircraftId: 0,
      deviceName: "",
      nestDetailsDto: {},
      descInfo: [],
      deviceInfo: [
        {
          key: "station",
          name: "基站信息",
          icon: require(`./components/images/${this.$store.state.themes}/station.svg`),
          info: []
        },
        {
          key: "drone",
          name: "无人机信息",
          icon: require(`./components/images/${this.$store.state.themes}/drone.svg`),
          info: []
        },
        {
          key: "monitoring",
          name: "监控信息",
          icon: require(`./components/images/${this.$store.state.themes}/monitoring.svg`),
          info: []
        },
        {
          key: "version",
          name: "版本信息",
          icon: require(`./components/images/${this.$store.state.themes}/icon_version.svg`),
          info: []
        }
        // {
        //     key: "landing",
        //     name: "备降点信息",
        //     elIcon: 'el-icon-location-outline',
        //     info: []
        // },
      ],
      mobileStationInfo: [
        {
          key: "mobileStation",
          name: "终端信息",
          icon: require(`./components/images/${this.$store.state.themes}/mobile-station.svg`),
          info: []
        },
        {
          key: "figurePass",
          name: "图传信息",
          icon: require(`./components/images/${this.$store.state.themes}/monitoring.svg`),
          info: []
        }
      ]
    };
  },
  computed: {
    tabList() {
      return this.type === "station"
        ? [
            {
              name: "基站信息",
              url: "DeviceInfo"
            },
            {
              name: "状态信息",
              url: "StatusInfo"
            },
            {
              name: "设备维保",
              url: "Maintenance"
            },
            {
              name: "基站日志",
              url: "DeviceLog"
            },
            // {
            //   name: "设备台账",
            //   url: "MachineInfo"
            // }
          ]
        : [
            {
              name: "移动终端信息",
              url: "DeviceInfo"
            }
          ];
    }
  },
  components: {
    NestList,
    DeviceInfo,
    Maintenance,
    DeviceLog,
    StatusInfo,
    MachineInfo
  },
  methods: {
    refreshVersion() {
      this.getVersion(this.nestId, true);
    },
    resetMqttClient() {
      this.$post(`/mqtt/reset/nest/mqtt/client/${this.nestId}`).then(res => {
        if (res.code == 20000) {
          this.$message.success(res.msg);
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    async refreshLoginStatus(value) {
      const loading = this.$loading({
        lock: true,
        background: "rgba(5, 29, 40, .8)"
      });
      let djLogin = "未知";
      await this.$get(`nest/get/dji/login/status/${this.nestId}`).then(res => {
        if (res.code == 50000) {
          djLogin = res.msg;
        }
        if (res.code == 20000) {
          djLogin = res.param.loginStatus ? "已登录" : "未登录";
        }
      });
      this.descInfo.forEach(item => {
        if (item.key == "drone") {
          item.info.forEach(item2 => {
            if (item2.label == "大疆账号登录状态：") {
              item2.value = djLogin;
            }
          });
        }
      });
      loading.close();
      this.$forceUpdate();
      if (value != "登录") {
        this.$message.success("大疆账号登录状态刷新成功");
      }
    },
    addDevice(type) {
      this.type = type;
      this.$router.push({
        path: "device-editable",
        query: { type: this.type }
      });
    },
    toEdit() {
      if (this.nestId || this.mobileStationId) {
        this.$router.push({
          path: "device-editable",
          query: {
            type: this.type,
            id: this.type === "station" ? this.nestId : this.mobileStationId,
            droneId: this.aircraftId,
            info: this.nestDetailsDto,
            url: this.$route.path
          }
        });
      } else {
        const tips = this.nestId
          ? "未获取基站详情，暂不可编辑"
          : "为获取移动终端详情，暂不可编辑";
        this.$message.error(tips);
      }
    },
    toDel() {
      const cutStation = this.type === "station" ? "机巢" : "移动终端";
      this.$confirm(`此操作将永久删除该${cutStation}, 是否继续?`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        closeOnClickModal: true,
        customClass: "customMesgBox"
      })
        .then(() => {
          if (this.type === "station") {
            this.$get(`/nest/delete/nest/${this.nestId}`).then(res => {
              this.$refs.NestList.$children[0].getNestOrMobileStationList(
                this.type
              ); // 更新机巢列表
              this.$message({
                type: "success",
                message: res.msg
              });
            });
          } else {
            this.$post(
              "/sysApp/deleteSysApp",
              { id: this.mobileStationId },
              { "content-type": "application/json" }
            ).then(res => {
              if (res.code === 20000) {
                this.$refs.NestList.$children[0].getNestOrMobileStationList(
                  this.type
                ); // 更新机巢列表
                this.$message({
                  type: "success",
                  message: "删除成功"
                });
              } else {
                this.$message({
                  type: "warning",
                  message: res.msg
                });
              }
            });
          }
        })
        .catch(() => {});
    },
    async getNestItem(id, pos, type, nest) {
      this.nestUuid = nest.uuid;
      this.type = type;
      this.activeName = "0";
      this.nestType = nest.nestType;
      if (type === "station") {
        await this.getVersion(id, false);
        this.getDetailInfo({ nestId: id });
        this.$get(`/rtk/getNestExpireTime?nestId=${id}`).then(
          ({ code, param }) => {
            if (code === 20000) {
              this.expireTime = param.expireTime;
            }
          }
        );
      } else {
        id !== -1
          ? this.getMobileStationDescInfo({ mobileStationId: id })
          : (this.descInfo = []);
      }
    },
    getVersion(id, clearCache) {
      this.$get(`nest/get/version/info/${id}/${clearCache}`)
        .then(res => {
          let data = res.param || {},
            temp = [],
            mapLabel = {
              sysVersion: "平台系统版本号：",
              batteryVersion: "无人机电池版本：",
              mpsVersion: "mps版本号：",
              rcVersion: "遥控器版本：",
              cameraVersion: "相机版本号：",
              fcVersion: "飞控版本号：",
              cpsVersion: "cps版本："
            };
          Object.keys(data).length &&
            Object.keys(data).forEach(key => {
              temp.push({
                label: mapLabel[key],
                value: data[key]
              });
            });
          // return temp
          this.deviceInfo[3].info = temp;
          this.descInfo[3].info = temp;
        })
        .catch(() => {});
      //   }
    },
    handleSetSelectValue(label, param, index) {
      this.$set(this.descInfo[1].info, index, {
        ...this.descInfo[1].info[index],
        value: param
      });
    },
    mapDroneList({ data, djLogin }) {
      if (this.nestType === 5) {
        return this.getDroneInfo({ ...data, djLogin })
        // .concat(
        //   {
        //     label: "低电量智能关机(%)：",
        //     value: "未知",
        //     type: "operate",
        //     operate: "input",
        //     api: "/aircraft/get/low/battery/intelligent/shutdown",
        //     nestType: 5
        //   },
        //   {
        //     label: "开/关低电量智能关机：",
        //     value: false,
        //     type: "operate",
        //     operate: "switch",
        //     api: "/aircraft/get/low/battery/intelligent/shutdown",
        //     nestType: 5
        //   }
        // );
      }

      if (this.nestType === 2) {
        return this.getDroneInfo({ ...data, djLogin })
        // .concat({
        //   label: "拍照/录像源类型：",
        //   value: [],
        //   type: "operate",
        //   operate: "select",
        //   nestType: 2
        // });
      }

      if (this.nestType === 3) {
        return this.getDroneInfo({ ...data, djLogin }).filter(
          item => item.label !== "大疆账号登录状态："
        );
      }

      return this.getDroneInfo({ ...data, djLogin });
    },
    async getDetailInfo({ nestId }) {
      const loading = this.$loading({
        lock: true,
        background: "rgba(5, 29, 40, .8)"
      });
      let djLogin = "未知";
      // await this.$get(`nest/get/dji/login/status/${nestId}`).then(res => {
      //   if (res.code == 50000) {
      //     djLogin = res.msg;
      //   }
      //   if (res.code == 20000) {
      //     djLogin = res.param.loginStatus ? "已登录" : "未登录";
      //   }
      // });
      this.$get(`/nest/get/nest/details/${nestId}`)
        .then(res => {
          debugger
          loading.close();
          if (res.code === 20000) {
            const data =
              res.param && res.param.nestDetailsDto
                ? res.param.nestDetailsDto
                : {};
            const info = {
              station: this.getStationInfo({ ...data }),
              drone: this.mapDroneList({ data, djLogin }),
              monitoring: this.getMonitoringInfo({
                ...data
              }),
              // version: this.getersionInfo({ ...data }),
              landing: this.getLandingInfo({ ...data })
            };
            this.nestId = nestId;
            this.aircraftId = data.aircraftId;
            this.nestDetailsDto = data;
            this.deviceName = data.name;
            this.descInfo = this.deviceInfo.map(item => {
              return item.key == "version"
                ? item
                : {
                    ...item,
                    info: info[item.key]
                  };
            });
          } else {
            this.descInfo = [];
            this.$message.error(res.msg);
          }
        })
        .catch(e => {
          console.log(e);
          this.descInfo = [];
          loading.close();
          this.$message.error("获取基站信息失败，请刷新页面重试！");
        });
    },
    getMobileStationDescInfo({ mobileStationId }) {
      const loading = this.$loading({
        lock: true,
        background: "rgba(5, 29, 40, .8)"
      });
      this.$get(`/sysApp/getSysApp/${mobileStationId}`)
        .then(res => {
          loading.close();
          if (res.code === 20000) {
            const data = res.param && res.param.sysAppEntity;
            const info = {
              mobileStation: this.getMobileStationInfo({
                ...data
              }),
              figurePass: this.getFigurePassInfo({
                ...data
              })
            };
            this.mobileStationId = mobileStationId;
            this.nestDetailsDto = data;
            this.deviceName = data.name;
            this.descInfo = this.mobileStationInfo.map(item => {
              return {
                ...item,
                info: info[item.key]
              };
            });

            console.log(this.descInfo);
          } else {
            this.descInfo = [];
            this.$message.error(res.msg);
          }
        })
        .catch(e => {
          console.log(e);
          this.descInfo = [];
          loading.close();
          this.$message.error("获取移动终端信息失败，请刷新页面重试！");
        });
    },
    getStationInfo({
      type,
      uuid,
      serverUrl,
      username,
      password,
      regionId,
      regionName,
      longitude,
      latitude,
      altitude,
      address,
      unitName,
      sensorList,
      nestNumber
    }) {
      // const mapLocation = ["广州", "佛山", "攀枝花"];
      const stationMap = new Map()
        .set(0, "固定基站")
        .set(1, "mini基站")
        .set(2, "G900固定基站")
        .set(3, "简易基站")
        .set(4, "车载基站")
        .set(5, "mini2代基站");
      return [
        // { label: "连接状态：", value: this.isLink ? "已连接" : "已关闭" },
        {
          label: "基站型号：",
          value: stationMap.get(type)
        },
        { label: "基站ID：", value: uuid },
        { label: "基站编号：", value: nestNumber },
        // { label: "连接地址：", value: serverUrl },
        // { label: "管理账号：", value: username },
        // { label: "管理密码：", value: password },
        { label: "所属区域：", value: regionName },
        { label: "所属单位：", value: unitName },
        {
          label: "坐标：",
          value: longitude && longitude + "，" + latitude
        },
        { label: "海拔：", value: altitude && altitude + "米" },
        { label: "地址：", value: address },
        {
          label: "传感器：",
          value: sensorList.map(item => item.sensorName).join(" ")
        }
      ];
    },
    getDroneInfo({
      aircraftCode,
      controllerNumber,
      aircraftNumber,
      cameraName,
      djLogin
    }) {
      return [
        { label: "无人机型号：", value: aircraftCode },
        { label: "无人机序列号：", value: aircraftNumber },
        { label: "遥控器序列号：", value: controllerNumber },
        { label: "相机型号：", value: cameraName },
        // { label: "大疆账号登录状态：", value: djLogin },
        // {
        //   label: "RTK开关：",
        //   value: false,
        //   type: "operate",
        //   operate: "switch",
        //   api: "/rtk/getRtkIsEnable"
        // },
        // {
        //   label: "RTK过期时间：",
        //   value: this.expireTime,
        //   type: "operate",
        //   operate: "time"
        // },
        // {
        //   label: "开/关低电量智能返航：",
        //   value: false,
        //   type: "operate",
        //   operate: "switch"
        // },
        // {
        //   label: "最大飞行高度(米)：",
        //   value: "未知",
        //   type: "operate",
        //   operate: "input",
        //   api: "/aircraft/get/air/fly/alt"
        // },
        // {
        //   label: "大疆默认返航高度(米)：",
        //   value: "未知",
        //   type: "operate",
        //   operate: "input",
        //   api: "/aircraft/get/rth/alt"
        // },
        // {
        //   label: "备降点状态：",
        //   value: "未知",
        //   type: "operate",
        //   operate: "get",
        //   api: "/nest/get/back/land/point/fun"
        // }
      ];
    },
    getMonitoringInfo({
      rtmpUrl,
      innerVideoUrl,
      outVideoUrl,
      monitorUsername,
      monitorPassword
    }) {
      return [
        { label: "图传地址：", value: rtmpUrl },
        { label: "巢内监控：", value: innerVideoUrl },
        { label: "巢外监控：", value: outVideoUrl },
        // { label: "监控账号：", value: monitorUsername },
        // { label: "监控密码：", value: monitorPassword }
      ];
    },
    getMobileStationInfo({
      name,
      unitName,
      cameraName,
      aircraftCode,
      deviceId
    }) {
      return [
        { label: "终端名称：", value: name },
        { label: "终端ID：", value: deviceId },
        { label: "单位：", value: unitName },
        { label: "无人机型号：", value: aircraftCode },
        { label: "相机型号：", value: cameraName }
      ];
    },
    getFigurePassInfo({ pullHttp, pushRtmp, aiPullHttp,aiPushRtmp, pullRtmp }) {
      return [
        { label: "图传地址：", value: pullHttp },
        { label: "推流地址：", value: pushRtmp },
        { label: "图传rtmp地址：", value: pullRtmp },
        { label: "AI图传地址：", value: aiPullHttp},
        { label: "AI推流地址：", value: aiPushRtmp}
      ];
    },
    getLandingInfo({
      backLandPointLng,
      backLandPointLat,
      goToBackLandPointAlt
    }) {
      return [
        {
          label: "坐标：",
          value: backLandPointLng && backLandPointLng + "，" + backLandPointLat
        },
        {
          label: "高度：",
          value: goToBackLandPointAlt && goToBackLandPointAlt + "米"
        }
      ];
    }
  }
};
</script>

<style lang="scss" scoped>
/deep/.el-tabs__content {
  max-height: 84vh;
  overflow: auto;
  &::-webkit-scrollbar {
    width: 5px;
    height: 5px;
  }
  &::-webkit-scrollbar-thumb {
    border-radius: 5px;
    @include backgroundColor("op2MainColor");
  }
}
.main-box {
  height: 100%;
  position: relative;
  display: flex;
  color: white;
  @include bgUrl("/img/", "/center_bgc.png");
  background-size: cover;
}

/deep/ .el-tabs {
  overflow: hidden;
  height: 100%;
}
/deep/.el-tabs__header {
  margin: 0;
  background-color: none;
}

::-webkit-scrollbar {
  display: none;
}
// 基站列表
.left-container {
  width: 16%;
  height: 100%;
  position: relative;
  padding-top: 0.64rem;
  @include borderSolid(1px, "op2MainColor");
  box-sizing: border-box;
}
// 列表标题
.nest-title {
  height: 0.4rem;
  display: flex;
  overflow: auto;
  padding: 0 0.16rem;
  align-items: center;
  @include borderSolidBottom(1px, "op2MainColor");
  justify-content: space-between;
  // @include backgroundColor("op04MainColor")
  .add-btn {
    width: 0.16rem;
    height: 0.16rem;
    line-height: 0.17rem;
    text-align: center;
    background: rgba(0, 0, 0, 0);
    @include borderSolid(1px, "mainColor");
    @include fontColor("mainColor");
    opacity: 1;
    border-radius: 0rem;
    cursor: pointer;
  }
}
// 右侧容器
.right-container {
  width: 84%;
  height: 100%;
  padding-top: 0.64rem;
  @include borderSolid(1px, "op2MainColor");
  border-left: none;
  position: relative;
  // box-sizing: border-box;
  &-content {
    width: 100%;
    height: 100%;
    overflow: auto;
    position: relative;
    box-sizing: border-box;
    padding: 0.2rem 0.24rem;
    padding-bottom: 1.6rem;
  }
  /deep/ .el-tabs__nav-wrap {
    padding-left: 0.16rem;
    &::after {
      height: 1px;
      @include backgroundColor("op2MainColor");
    }
    .el-tabs__nav-scroll {
      display: flex;
      // justify-content: space-around;
      .el-tabs__active-bar {
        @include backgroundColor("mainColor");
      }
      .el-tabs__item {
        // width: 1rem;
        text-align: center;
        color: rgba(255, 255, 255, 0.6);
      }
      .is-active {
        @include fontColor("mainColor");
      }
    }
  }
}
</style>