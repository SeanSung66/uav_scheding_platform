<template>
  <div class="edit-container">
    <div class="edit-container-left">
      <div
        class="container-left-header"
        @click="goBack"
      >
        <span class="left-header">
          {{editHeaderMap[this.$route.query.type]}}
        </span>
      </div>
      <div class="container-left-content">
        <ul class="content-form-list">
          <li
            class="form-list-item"
            :class="{ active: curIndex === i }"
            v-for="(item, i) in formItemList"
            :key="i"
            @click="handleFormChange(item, i)"
          >
            {{ item.label }}
          </li>
        </ul>
      </div>
    </div>
    <!-- @input="changeBackLandPointLng(row.backLandPointLng)" -->
    <div
      class="edit-container-right"
      v-loading="getingStationBackLandPointInfo"
      element-loading-text="CPS备降点经纬度信息获取中,请稍后"
    >
      <BasicForm
        ref="basicForm"
        :formData="curForm.formData"
        :formBasicInfo="curForm"
        @handel-extend-btn="handelExtendBtn"
      >

        <template v-slot:backLandPointLng="{row, value}">
          <div class="backland_row">
            <div class="left">
              <div class="title">{{row.label}}</div>
              <el-input
                type="Number"
                v-model.sync="curForm.formData.backLandPointLng"
                placeholder="请输入备降经度"
              />
            </div>
            <div
              class="arrow"
              title="将CPS备降点经度设为备降经度"
              @click="changeBackLandPointLng(stationBackLandPointInfo.backLandPointLng)"
            >
              <i class="el-icon-arrow-left icon"></i>
              <span class="line">——————</span>
            </div>
            <div class="right">
              <div class="title">CPS备降点经度</div>
              <el-input
                disabled
                v-model="stationBackLandPointInfo.backLandPointLng"
                type="Number"
              />
            </div>
            <img
              class="refresh"
              :src="require('../images/'+$store.state.themes+'/refresh.svg')"
              title="获取CPS备降点经纬度高度信息"
              @click="getStationBackLandPointInfo"
            >
          </div>
        </template>
        <template v-slot:backLandPointLat="{row, value}">
          <div class="backland_row">
            <div class="left">
              <div class="title">{{row.label}}</div>
              <el-input
                type="Number"
                v-model="curForm.formData.backLandPointLat"
                placeholder="请输入备降纬度"
              />
            </div>
            <div
              class="arrow"
              title="将CPS备降点纬度设为备降纬度"
              @click="changeBackLandPointLat(stationBackLandPointInfo.backLandPointLat)"
            >
              <i class="el-icon-arrow-left icon"></i>
              <span class="line">——————</span>
            </div>
            <div class="right">
              <div class="title">CPS备降点纬度</div>
              <el-input
                disabled
                v-model="stationBackLandPointInfo.backLandPointLat"
                type="Number"
              />
            </div>
          </div>
        </template>
        <template v-slot:goToBackLandPointAlt="{row, value}">
          <div class="backland_row">
            <div class="left">
              <div class="title">{{row.label}}</div>
              <el-input
                type="Number"
                v-model="curForm.formData.goToBackLandPointAlt"
                placeholder="请输入备降高度"
              />
            </div>
            <div
              class="arrow"
              title="将CPS备降点高度设为备降高度"
              @click="changeBackLandPointAlt(stationBackLandPointInfo.goToBackLandPointAlt)"
            >
              <i class="el-icon-arrow-left icon"></i>
              <span class="line">——————</span>
            </div>
            <div class="right">
              <div class="title">CPS备降点高度</div>
              <el-input
                type="Number"
                disabled
                v-model="stationBackLandPointInfo.goToBackLandPointAlt"
              />
            </div>
          </div>
        </template>
        <template v-slot:footer>
          <div
            class="btn"
            align="right"
            style="margin-top: 10px; width: 35%"
          >
            <el-button
              plain
              @click="reset"
            >重置</el-button>
            <el-button
              class="save"
              plain
              @click="save"
              :disabled="hasSave"
            >保存</el-button>
          </div>
        </template>
      </BasicForm>
    </div>
  </div>
</template>

<script>
import BasicForm from "@/components/common/BasicForm";
import { station, mobileStation } from "./formConfig";

export default {
  components: { BasicForm },
  data() {
    return {
      getingStationBackLandPointInfo: false,
      stationBackLandPointInfo: {},
      editHeaderMap: {
        station: this.$route.query.id ? "修改基站" : "添加基站",
        drone: this.$route.query.id ? "修改移动终端" : "添加移动终端"
      },
      nestId: "",
      aircraftId: "",
      stationValid: false,
      id: null,
      areaList: [],
      sensorList: [],
      cameraNameList: [], // 相机镜头列表
      unitList: [],
      curIndex: 0,
      curFormId: "",
      curFormIsSave: {},
      curForm: {},
      formItemList: [],
      editabelForm: {},
      editableFormData: {},
      hasSave: false
    };
  },
  created() {
    if (this.$route.query.type === "station") {
      this.curFormId = "station";
      this.formItemList = [
        {
          label: "基站信息",
          formId: "station"
        },
        {
          label: "无人机信息",
          formId: "drone"
        },
        {
          label: "监控信息",
          formId: "monitoring"
        }
      ];
      this.curFormIsSave = {
        station: false,
        drone: false,
        monitoring: false
      };
      this.editabelForm = station;
      this.editableFormData = {
        station: {},
        drone: {},
        monitoring: {}
      };
      this.getStationForm();
    } else {
      this.curFormId = "mobileStation";
      this.formItemList = [
        {
          label: "移动终端信息",
          formId: "mobileStation"
        }
      ];
      this.curFormIsSave = {
        mobileStation: false
      };
      this.editabelForm = mobileStation;
      this.editableFormData = {
        mobileStation: {}
      };
      this.getMobileStationForm();
    }
  },
  methods: {
    changeBackLandPointLng(data) {
      if (data) {
        this.$set(this.editableFormData.station, "backLandPointLng", data);
      }
    },
    changeBackLandPointLat(data) {
      console.log("data: ", data);
      if (data) {
        this.$set(this.editableFormData.station, "backLandPointLat", data);
      }
    },
    changeBackLandPointAlt(data) {
      console.log("data: ", data);
      if (data) {
        this.$set(this.editableFormData.station, "goToBackLandPointAlt", data);
      }
    },
    getStationBackLandPointInfo() {
      this.getingStationBackLandPointInfo = true;
      this.$get(
        `/nest/get/nest/default/back/land/point/${this.$route.query.id}`
      ).then(({ code, msg, param }) => {
        this.getingStationBackLandPointInfo = false;
        if (code == 20000) {
          this.stationBackLandPointInfo = param;
        } else {
          this.$message.error(`${msg || "获取CPS备降点备降信息失败"}`);
        }
      });
    },
    async getStationForm() {
      await this.getAreaList();
      await this.getUnitList();
      await this.getSensorList();
      await this.getCameraNameList();
      await this.getAircraftTypeList();
      if (this.$route.query.id) {
        this.setStationEditFormData();
      }
      this.curForm = {
        ...this.editabelForm["station"],
        formItem: this.editabelForm["station"].formItem.map(item => {
          if (item.key === "regionId") {
            return {
              ...item,
              options: this.areaList
            };
          }
          if (item.key === "unitIds") {
            return {
              ...item,
              options: this.unitList
            };
          }
          if (item.key === "sensorList") {
            return {
              ...item,
              options: this.sensorList
            };
          }
          return item;
        }),
        formData: this.editableFormData["station"]
      };
    },
    async getMobileStationForm() {
      await this.getUnitList();
      await this.getCameraNameList();
      await this.getAircraftTypeList();
      if (this.$route.query.id) {
        this.setMobileStationEditFormData();
      }
      this.curForm = {
        ...this.editabelForm.mobileStation,
        formItem: this.editabelForm.mobileStation.formItem.map(item => {
          if (item.key === "unitId") {
            return {
              ...item,
              options: this.unitList
            };
          }

          if (item.key === "cameraName") {
            return {
              ...item,
              options: this.cameraNameList
            };
          }

          if (item.key === "aircraftTypeValue") {
            return {
              ...item,
              options: this.aircraftList
            };
          }

          return item;
        }),
        formData: this.editableFormData.mobileStation
      };
    },
    handleFormChange(item, i) {
      if (!this.stationValid) {
        this.$message.error("请先填写完基站信息！并保存");
        return;
      }
      this.$refs.basicForm.clearValidate()
      this.curIndex = i;
      this.curFormId = item.formId;
      this.curForm = {
        ...this.editabelForm[item.formId],
        formItem: this.editabelForm[item.formId].formItem.map(item => {
          if (item.key === "regionId") {
            return {
              ...item,
              options: this.areaList
            };
          }

          if (item.key === "unitIds") {
            return {
              ...item,
              options: this.unitList
            };
          }

          if (item.key === "sensorList") {
            return {
              ...item,
              options: this.sensorList
            };
          }
          if (item.key === "cameraName") {
            return {
              ...item,
              options: this.cameraNameList
            };
          }

          if (item.key === "aircraftTypeValue") {
            return {
              ...item,
              options: this.aircraftList
            };
          }
          return item;
        }),
        formData: this.editableFormData[item.formId]
      };
    },
    async getUnitList() {
      await this.$post(
        "/sysUnit/listSysUnitBy",
        {
          pageSize: 999,
          pageNo: 1
        },
        { "content-type": "application/json" }
      ).then(res => {
        if (res.code === 20000) {
          this.unitList = res.param.sysUnitEntityIPage.records.map(item => ({
            label: item.name,
            value: item.id
          }));
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    async getAreaList() {
      await this.$get("/region/getAllRegion").then(res => {
        if (res.code === 20000) {
          this.areaList = res.param.regionEntityList.map(item => ({
            label: item.name,
            value: item.id
          }));
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    async getSensorList() {
      await this.$get("/sensor/list/sensor").then(res => {
        if (res.code === 20000) {
          this.sensorList = res.param.sensorList.map(item => ({
            label: item.name,
            value: item.id
          }));
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    async getCameraNameList() {
      await this.$get("/nest/list/camera/name").then(res => {
        if (res.code === 20000) {
          this.cameraNameList = res.param.cameraNameList.map(item => ({
            label: item,
            value: item
          }));
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    async getAircraftTypeList() {
      const { code, param, msg } = await this.$get(
        "aircraft/list/aircraft/type"
      );
      if (code === 20000) {
        this.aircraftList = param.airCodeList.map(item => ({
          label: item.code,
          value: item.value
        }));
      } else {
        this.$message.error(msg);
      }
    },
    handelExtendBtn(extendName) {
      if (extendName === "生成推流地址") {
        if(this.$route.query.type == 'drone'){
          let { deviceId } = this.curForm.formData
          if(!deviceId){
            this.$message.error('请先输入终端ID')
          }
          this.createAircraftPushUrl();
        }else{
          this.createAircraftPushUrl();
        }
      } else {
        this.getAircraftPushUrl();
      }
    },
    async createAircraftPushUrl() {
      console.log('this.$route.query.type: ', this.$route.query.type);
      console.log('this.$route.query.id: ', this.$route.query.id);
      console.log('this.nestId: ', this.nestId);
      let url =
        this.$route.query.type === "station"
          ? `/nest/get/txLive/default/${this.$route.query.id || this.nestId}`
          : `/sysApp/get/app/txLive/default/${this.curForm.formData.deviceId}`;
      const { code, param, msg } = await this.$get(
        `${url}`
      );
      if (code === 20000) {
        if (this.$route.query.type === "station") {
          this.$set(
            this.editableFormData.monitoring,
            "rtmpUrl",
            param.pullHttp
          );
          this.$set(
            this.editableFormData.monitoring,
            "pushUrl",
            param.pushRtmp
          );
        } else {
          this.$set(
            this.editableFormData.mobileStation,
            "pushRtmp",
            param.pushRtmp
          );
          this.$set(
            this.editableFormData.mobileStation,
            "pullHttp",
            param.pullHttp
          );
        }
      } else {
        this.$message.error(msg);
      }
    },
    async getAircraftPushUrl() {
      const { code, param, msg } = await this.$get(
        `/nest/get/aircraft/push/url/${this.$route.query.id || this.nestId}`
      );
      if (code === 20000) {
        this.$set(
          this.editableFormData.monitoring,
          "nestPushUrl",
          param.pushUrl
        );
      } else {
        this.$message.error(msg);
      }
    },
    goBack() {
      if(this.$route.query.url) {
        this.$router.push({
          path: this.$route.query.url,
          query: {
            type: this.$route.query.type,
            id: this.$route.query.id,
          }
        });
      } else {
        this.$router.go(-1);
      }
    },
    reset() {
      this.curForm.formData = {};
    },
    save() {
      this.hasSave = true;
      this.$refs.basicForm.$refs.form.validate((valid, curItem) => {
        if (valid) {
          if (this.$route.query.type === "station") {
            this.handleStationSave();
          } else {
            this.handleMobileStationSave();
          }
        } else {
          this.hasSave = false;
          if (this.curFormId === "station") {
            this.stationValid = false;
          }
        }
      });
    },
    handleStationSave() {
      if (this.curFormId === "station") {
        this.stationValid = true;
      }
      this.$post("/nest/save/or/update/nest/details", {
        nestId: this.$route.query.id || this.nestId || undefined,
        aircraftId: this.$route.query.droneId || this.aircraftId || undefined,
        ...this.editableFormData.station,
        ...this.editableFormData.drone,
        ...this.editableFormData.monitoring,
        sensorIdList: this.getSensorIdList()
      })
        .then(res => {
          this.hasSave = false;
          if (res.code === 20000) {
            const { nestId, aircraftId } = res.param;
            this.nestId = nestId;
            this.aircraftId = aircraftId;
            this.checkIsGoBack();
            const typeName = {
              station: "基站",
              drone: "无人机",
              monitoring: "监控信息"
            };
            this.$message.success(
              this.$route.query.id
                ? `更新${typeName[this.curFormId]}成功！`
                : `添加${typeName[this.curFormId]}成功！`
            );
            // this.$route.query.id ? "更新移动终端成功" : "添加移动终端成功！"
            // this.$message.success(`添加${typeName[this.curFormId]}成功！`);
          } else {
            this.$message.error(res.msg);
          }
        })
        .catch(e => {
          console.log(e);
          this.hasSave = false;
          this.$message.error("添加基站失败请重试！");
        });
    },
    handleMobileStationSave() {
      const url = this.$route.query.id
        ? "/sysApp/updateSysApp"
        : "/sysApp/addSysApp";
      this.$post(
        url,
        {
          id: Number(this.$route.query.id) || undefined,
          aircraftId: this.$route.query.info ? this.$route.query.info.aircraftId : undefined,
          ...this.editableFormData.mobileStation
        },
        {
          "content-type": "application/json"
        }
      )
        .then(res => {
          this.hasSave = false;
          if (res.code === 20000) {
            this.checkIsGoBack();
            this.$message.success(
              this.$route.query.id ? "更新移动终端成功" : "添加移动终端成功！"
            );
          } else {
            this.$message.error(res.msg);
          }
        })
        .catch(e => {
          console.log(e);
          this.hasSave = false;
          this.$message.error(
            this.$route.query.id
              ? "更新移动终端失败请重试！"
              : "添加移动终端失败请重试！"
          );
        });
    },
    getSensorIdList() {
      return (
        this.editableFormData.station.sensorList &&
        this.editableFormData.station.sensorList.map(item => {
          return item.id ? item.id : item;
        })
      );
    },
    checkIsGoBack() {
      this.curFormIsSave[this.curFormId] = true;
      const keyAry = Object.keys(this.curFormIsSave);
      const valueAry = keyAry.map(item => this.curFormIsSave[item]);
      if (valueAry.every(item => item)) {
        this.$router.go(-1);
      }
    },
    setStationEditFormData() {
      const info = this.$route.query.info || {};
      let {
        name,
        aircraftCode,
        aircraftNumber,
        controllerNumber,
        type = 0,
        regionId,
        longitude,
        latitude,
        altitude,
        backLandPointLng,
        backLandPointLat,
        goToBackLandPointAlt,
        address,
        uuid,
        serverUrl,
        username,
        password,
        rtmpUrl,
        innerVideoUrl,
        outVideoUrl,
        monitorUsername,
        monitorPassword,
        sensorList,
        unitName,
        unitIds,
        cameraName,
        pushUrl,
        aircraftTypeValue,
        nestNumber,
        outVideoId,
        innerVideoId,
        useGb
      } = info;

      const station = {
        name: name,
        uuid: uuid,
        nestNumber,
        address: address,
        serverUrl: serverUrl,
        username: username,
        password: password,
        altitude: altitude,
        goToBackLandPointAlt: goToBackLandPointAlt,
        type: Number(type),
        sensorList: sensorList && sensorList.map(item => item.sensorId),
        regionId,
        unitIds,
        longitude,
        latitude,
        backLandPointLat,
        backLandPointLng
      };

      const drone = {
        aircraftNumber: aircraftNumber, // 无人机序列号
        controllerNumber: controllerNumber, // 遥控器序列号
        aircraftTypeValue: aircraftTypeValue, // 无人机型号
        cameraName: cameraName // 相机型号
      };

      const monitoring = {
        rtmpUrl: rtmpUrl,
        innerVideoUrl: innerVideoUrl,
        outVideoUrl: outVideoUrl,
        monitorUsername: monitorUsername,
        monitorPassword: monitorPassword,
        pushUrl: pushUrl,
        outVideoId,
        innerVideoId,
        useGb:JSON.stringify(useGb)
      };

      this.editableFormData = {
        station,
        drone,
        monitoring
      };

      this.stationValid = true;
    },
    setMobileStationEditFormData() {
      const { name, deviceId, unitId, pullHttp, pushRtmp, cameraName, aircraftTypeValue,aiPullHttp, aiPushRtmp, pullRtmp } =
        this.$route.query.info || {};

      const mobileStation = {
        name,
        deviceId,
        unitId,
        pullHttp,
        pushRtmp,
        cameraName,
        aircraftTypeValue,
        aiPullHttp,
        pullRtmp,
        aiPushRtmp
      };

      this.editableFormData = {
        mobileStation
      };
    }
  }
};
</script>

<style lang="scss">
.edit-container {
  display: flex;
  height: 100%;
  padding-top: 0.64rem;
  @include bgUrl("/img/", "/center_bgc.png");
  background-size: cover;
  &-left {
    width: 3.2rem;
    @include borderSolidRight(1px, "op2MainColor");
    @include borderSolidTop(1px, "op2MainColor");
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.14rem;
    font-weight: 400;
    .container-left-header {
      height: 0.4rem;
      line-height: 0.4rem;
      padding-left: 0.22rem;
      @include borderSolidBottom(1px, "op2MainColor");
      @include backgroundColor("op04MainColor");
      @include fontColor("mainColor");
      .left-header {
        position: relative;
        color: rgba(255, 255, 255, 0.8);
        cursor: pointer;
        &::before {
          content: "";
          position: relative;
          top: -0.01rem;
          display: inline-block;
          height: 0.06rem;
          width: 0.06rem;
          margin-right: 0.13rem;
          border-width: 0.01rem 0.01rem 0 0;
          @include borderColor("mainColor");
          border-style: solid;
          transform: matrix(-0.71, 0.71, 0.71, 0.71, 0, 0);
        }
      }
    }
    .container-left-content {
      padding-top: 0.16rem;
      .content-form-list {
        .form-list-item {
          height: 0.48rem;
          line-height: 0.48rem;
          padding-left: 0.24rem;
          cursor: pointer;
        }
        .active {
          @include backgroundColor("op1MainColor");
          @include fontColor("mainColor");
          @include borderSolidRight(2px, "mainColor");
        }
      }
    }
  }

  .get-nest-url {
    @include backgroundColor("mainColor");
    color: #051d28;
    @include borderColor("op6MainColor");
  }

  &-right {
    width: 100%;
    padding-left: 0.3rem;
    padding-top: 0.32rem;
    position: relative;
    .el-form {
      .el-form-item__label {
        color: #fff;
        margin-right: 0.12rem;
        padding: 0;
      }
      .el-input {
        width: 4.16rem;
        .el-input__inner {
          width: 4.16rem;
          height: 0.42rem;
          @include borderSolid(1px, "op2MainColor");
          padding: 0.07rem;
          opacity: 1;
          font-size: 0.14rem;
          // background: #051d28;
          border-radius: 2px;
          color: rgba(255, 255, 255, 0.5);
          background-color: transparent !important;
        }
        input::-webkit-input-placeholder {
          @include fontColor("op6MainColor");
        }
      }
    }
    .el-loading-mask {
      background-color: rgba(255, 255, 255, 0.1);
    }
    .el-loading-text {
      font-size: 16px;
      @include fontColor("mainColor");
    }
    .el-loading-spinner .path {
      stroke: turquoise;
      stroke-width: 6;
    }
  }
}
.backland_row {
  display: flex;
  align-items: flex-end;
  .title {
    color: white;
  }
  .arrow {
    margin: 0 10px;
    cursor: pointer;
    @include fontColor("op8MainColor");
    span {
      position: relative;
      top: -2px;
      right: 10px;
    }
  }
  .refresh {
    position: relative;
    left: 10px;
    bottom: 7px;
    cursor: pointer;
  }
}
.editableInfo-form {
  /deep/ .el-form-item {
    display: flex;
    justify-content: flex-start;
  }
  /deep/ .el-form-item__label {
    min-width: 1.2rem;
  }
}
/deep/.el-input.is-disabled .el-input__inner {
  background-color: transparent !important;
}
.el-icon-arrow-left{
  font-size: .16rem;
}
</style>