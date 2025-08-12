<template>
  <div class="orth-cesium">
    <AirHeader @go-back="goBack">
      <slot>{{taskType === 6 ? "正射影像" : "倾斜摄影"}}</slot>
    </AirHeader>
    <AirMissionInfo
      :createInfo="createInfo || editTaskInfo"
      @changeMisstion="changeMisstion"
    />
    <TagSelecter
      :groupData="groupData"
      :defaultTagId="tagId"
      @click="chooseTag"
    />
    <!-- 航线信息展示 -->
    <div
      class="misstion-info"
      @click.stop="
        edit = false;
        edit1 = false;
        "
    >
      <div class="nest-info-item">
        <div class="title">测区面积</div>
        <div class="info">{{ postData.area }} km²</div>
      </div>
      <div class="nest-info-item">
        <div class="title">飞行速度</div>
        <div class="info">{{ postData.speed.toFixed(0) }} m/s</div>
      </div>
      <div class="nest-info-item">
        <div class="title">分辨率</div>
        <div class="info">{{ gsd.toFixed(2) }} cm</div>
      </div>
      <div class="nest-info-item">
        <div class="title">预计拍照数</div>
        <div class="info">{{ totalPhotoCount }}</div>
      </div>
      <div class="nest-info-item">
        <div class="title">预计总时间</div>
        <div class="info">{{ postData.allOrthTime }}min</div>
      </div>
      <div class="nest-info-item">
        <div class="title">任务长度</div>
        <div class="info">{{ (postData.predictMiles / 1000).toFixed(2) }}km</div>
      </div>
      <div class="nest-info-item">
        <div class="title">往返长度</div>
        <div class="info">{{ (sumAutoMiles / 1000).toFixed(2) }}km</div>
      </div>
      <div class="nest-info-item">
        <div class="title">总长</div>
        <div class="info">{{ ((postData.predictMiles + sumAutoMiles) / 1000).toFixed(2) }}km</div>
      </div>
      <div
        v-for="(item, index) in postData.divideInfo"
        :key="item.autoFlightMiles+''+index"
        class="mutil-info"
      >
        <div class="mutil-info-item">
          <div class="title">架次{{index+1}}时间</div>
          <div class="info">
            {{ 
              
              item.time
              }}min
          </div>
        </div>
        <div class="mutil-info-item">
          <div class="title">架次{{index+1}}任务长</div>
          <div class="info">{{ (item.predictMiles / 1000).toFixed(2) }}km</div>
        </div>
        <div class="mutil-info-item">
          <div class="title">架次{{index+1}}往返长</div>
          <div class="info">{{ ((item.autoFlightMiles + item.verticalMiles) / 1000).toFixed(2) }}km</div>
        </div>
        <div class="mutil-info-item">
          <div class="title">架次{{index+1}}总长</div>
          <div class="info">{{ ((item.predictMiles + item.autoFlightMiles + item.verticalMiles) / 1000).toFixed(2) }}km</div>
        </div>
      </div>
    </div>
    <!-- 航线编辑/航点编辑切换 -->
    <div class="setup-name">
      <div class="set-up">航线设置</div>
    </div>
    <!-- <MissionName
      class="orthName"
      :missionName="byname"
      @change="handelPonitNameChange"
    >
      <CheckboxSelecter
        :isShowBorder="false"
        :checkboxOptions="checkboxOptions"
        :checkboxChecked="photoPropList"
        @handleCheckedChange="(val) => handleCheckedChange(val)"
      >
      </CheckboxSelecter>
    </MissionName> -->
    <SelectorTree
      ref="checkboxtree"
      :tags="tags"
      :typeTreeData="typeTreeData"
    />
    <!-- 无人机型号 -->
    <div class="set-input">
      <span>相机型号</span>
      <span style="margin-left: 0.1rem; font-size: 0.14rem">{{ drones.cameraName }}</span>
    </div>
    <!-- 航线设置 -->
    <div
      class="set-line"
      v-if="isactive == 0"
    >
      <div
        v-for="(item, i) in airEditList"
        :key="item.type"
      >
        <InfoEditor
          v-model="airEditList[i]"
          @change="handleEditChange(item)"
        />
      </div>
    </div>
    <!-- 保存任务 -->
    <div class="btn-container">
      <div
        class="save-btn"
        @click="saveTask('perform')"
        v-if="isactive == 0 && $isOperation() && mold===0"
      >
        <span>保存并执行</span>
      </div>
      <div
        class="save-btn"
        :style="{'width': $isOperation() && mold===0 ? '45%' : '90%'}"
        @click="saveTask('save')"
        v-if="isactive == 0"
      >
        <span>保存</span>
      </div>
    </div>
    <div
      class="mode_container"
      v-if="taskType === 7"
    >
      <ModeChange 
        :defaultMode="1"
        @click="handleChangeMode"
      />
    </div>
  </div>
</template>

<script>
import AirHeader from "./common/airHeader";
import AirMissionInfo from "./common/airMissionInfo";
import TagSelecter from "./common/tagSelecter";
import InfoEditor from "./common/infoEditor";
import MissionName from "./common/missionName";
import CheckboxSelecter from "./common/checkboxSelecter";
import SelectorTree from './common/selectorTree.vue';
import L from "leaflet";
import ModeChange from "@/pages/misstionPage/mode-change";
import { hopRoute } from "./js/hopRoute";

export default {
  props: {
    editNestId: Number,
    createInfo: Object,
    editTaskInfo: Object,
    unitId: Number,
    mold: Number,
    rectPointList: Array,
    routePointInfo: Array,
    nest: Object,
    drones: Object
    // taskId: Number
  },
  components: {
    AirMissionInfo,
    AirHeader,
    TagSelecter,
    InfoEditor,
    MissionName,
    SelectorTree,
    CheckboxSelecter,
    ModeChange
  },
  data() {
    return {
      taskName: "",
      description: "任务描述",
      tagId: null,
      groupData: [],
      taskId: null,
      postData: {
        area: 0, //面积
        speed: 15, //飞行速度
        predictMiles: 0, //预计飞行距离
        predictFlyTime: 0, //预计飞行时间
        routeOverlap: 60, //航向重叠度
        sideOverlap: 50, //旁向重叠度
        takeOffLandAlt: 152, //起降高度
        lineAlt: 150, //航线高度,单位m
        direction: 90, //飞行方向
        rotate90: 0, //旋转90°或者不旋转,单位°
        tiltAngle: -45,
        autoFlightSpeed: 15,
        autoFlightMiles: 0,
        verticalMiles: 0,
        divideInfo: [],
        allOrthTime: 0,
        deltaTime: 11,
        surveyDatumAlt: 0, // 测绘基准面高度，航高 = lineAlt - surveyDatumAlt
        shootPhotoTimeInterval: 2
      },
      isactive: 0, //0：航线编辑 1：航点编辑 2：显示航线动作添加 3：显示航点动作添加
      // drones: {},
      airEditList: [
        {
          title: "飞行高度",
          type: "lineAlt",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 150,
          unit: "m",
          range: [20, 500]
        },
        {
          title: "起降高度",
          type: "takeOffLandAlt",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 152,
          unit: "m",
          range: [21, 501]
        },
        {
          title: "往返速度",
          type: "autoFlightSpeed",
          show: false,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 15,
          unit: "m/s",
          range: [1, 15]
        },
        {
          title: "飞行方向",
          type: "direction",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 90,
          unit: "°",
          range: [0, 360]
        },
        {
          title: "旁向重叠度",
          type: "sideOverlap",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 50,
          unit: "%",
          range: [10, 90]
        },
        {
          title: "航向重叠度",
          type: "routeOverlap",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 60,
          unit: "%",
          range: [5, 90]
        },
        {
          title: "倾斜角度",
          type: "tiltAngle",
          show: false,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: -60,
          unit: "°",
          range: [-85, -40]
        },
        {
          title: "测绘基准面高度",
          type: "surveyDatumAlt",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 0,
          unit: "m",
          range: [-500, 110]
        },
        {
          title: "单次续航时间",
          type: "deltaTime",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 11,
          unit: "min",
          range: [30 * 0.3, 30 * 0.5]
        }
      ],
      aircraftType: 1, //飞行器类型
      byname: "暂无",
      checkboxOptions: JSON.parse(localStorage.getItem("taskCheckedList")),
      typeTreeData: JSON.parse(localStorage.getItem('taskCheckedList')).map(item=>{
        return {
          label: item.name,
          id: item.id
        }
      }),
      tags: [],
      saveStatus: "save",
      winWidth:document.documentElement.clientWidth,
      shouldUpdate: false,
      verticalSpeed: 2.7,
      taskType: 6,
      MIN_SHOOT_TIME_INTERVAL: 2
    };
  },
  // async created() {
  //   console.log("相机：", this.drones);
  //   // window.nestPosition = [112.9329407028, 23.0969701380, 0];
  //   // 请求相机参数
  //   let url = `/aircraft/get/camera/param/app/${this.editNestId}`;
  //   if (this.mold === 0) {
  //     url = `/aircraft/get/camera/param/${this.editNestId}`;
  //   }
  //   try {
  //     //
  //     const { code, param, msg } = await this.$get(url);
  //     if (code === 20000) {
  //       // if (param.cameraName.includes("M300")) {
  //         this.initDrones(param, "H20");
  //       // } else {
  //         // this.initDrones(param);
  //       // }
  //     } else {
  //       this.$message.error(msg+" 请到基站管理设置相机！");
  //       this.initDrones();
  //     }
  //   } catch(e) {
  //     //
  //     this.$message.error(e+" 请到基站管理设置相机！");
  //     this.initDrones();
  //   }
  //   // window.nestPosition = [112.9329407028, 23.0969701380, 0];
  //       
  // },
  computed: {
    // allOrthTime() {
    //   let postData = this.postData, res;
    //   if (postData.divideInfo.length) {
    //     let time = postData.divideInfo.reduce(
    //       (prev, cur) => {
    //         prev[0] += cur.predictMiles;
    //         prev[1] += cur.autoFlightMiles;
    //         prev[2] += cur.verticalMiles;
    //         return prev;
    //       },
    //       [0, 0, 0]
    //     );
    //     // debugger;
    //     res = (
    //       time[0] / postData.speed / 60 +
    //       time[1] / postData.autoFlightSpeed / 60 +
    //       time[2] / this.verticalSpeed / 60
    //     ).toFixed(1);
    //     // console.log("time res:", res);
    //     return res;
    //   } else {
    //     res = (
    //       postData.predictMiles / postData.speed / 60 +
    //       postData.autoFlightMiles / postData.autoFlightSpeed / 60 +
    //       postData.verticalMiles / 60
    //     ).toFixed(1);
    //     // console.log("time res:", res);
    //     return res;
    //   }
    // },
    sumAutoMiles() {
      let postData = this.postData;
      if (postData.divideInfo.length) {
        let miles = postData.divideInfo.reduce(
          (prev, cur) => {
            prev += cur.autoFlightMiles + cur.verticalMiles;
            return prev;
          }, 0);
        return miles;
      } else {
        return postData.autoFlightMiles + postData.verticalMiles;
      }
    },
    gsd() {
      // console.log("gsd:", this.postData.lineAlt, this.drones.pixelSizeWidth, this.drones.focalLength);
      return (this.postData.lineAlt - this.postData.surveyDatumAlt) * this.drones.pixelSizeWidth / this.drones.focalLength / 10;
    },
    totalPhotoCount() {
      let total = 0;
      this.postData.divideInfo.forEach(item=>{
        // console.log("total: ", item.predictMiles, this.postData.speed, this.shootPhotoTimeInterval);
        total += Math.floor(item.predictMiles / this.postData.speed / this.postData.shootPhotoTimeInterval);
      });
      // console.log("total: ", total);
      return total;
    }
  },
  async mounted() {
    /** 1.8.0版本请求相机参数已放到正射组件外统一获取，如有冲突合并请保留注释参数请求 */
    // // 请求相机参数
    // let url = `/aircraft/get/camera/param/app/${this.editNestId}`;
    // if (this.mold === 0) {
    //   url = `/aircraft/get/camera/param/${this.editNestId}`;
    // }
    // try {
    //   //
    //   const { code, param, msg } = await this.$get(url);
    //   if (code === 20000) {
    //     // if (param.cameraName.includes("M300")) {
    //       // this.initDrones(param, "H20");
    //     // } else {
    //       this.initDrones(param);
    //     // }
    //   } else {
    //     this.$message.error(msg+" 请到基站管理设置相机！");
    //     this.initDrones();
    //   }
    // } catch(e) {
    //   //
    //   this.$message.error(e+" 请到基站管理设置相机！");
    //   this.initDrones();
    // }
    this.nestId = this.editNestId;
    this.getGroupList(this.nestId);
    this.$set(this.airEditList[this.airEditList.length-1], "range", [Math.floor(this.drones.deltaTime*0.3), Math.floor(this.drones.deltaTime*0.45)])
    this.$set(this.airEditList[this.airEditList.length-1], "value", Math.floor(this.drones.deltaTime*0.35));
    this.$set(this.airEditList[this.airEditList.length-1], "inputValue", Math.floor(this.drones.deltaTime*0.35));
    this.postData.deltaTime = Math.floor(this.drones.deltaTime*0.35);

    this.typeTreeData = this.typeTreeData.filter(item => this.$isAuth(item.label) && item);
    console.log(this.typeTreeData);
    if (this.createInfo) {
      this.handleCreateInfo(this.createInfo);
    } else {
      this.handleEditTaskInfo(this.editTaskInfo);
    }
  },
  beforeDestroy() {
    this.$emit("toggleOrthAirInfo", {
        type: "lineAlt",
        value: 75
      }, false);
  },
  methods: {
    initDrones(param=null, type=null) {
      // 初始化相机，默认p4r参数
      this.drones = {
        focalLength: (param && param.focalLength) || 8.8,
        cameraName: (param && param.cameraName) || "未知",
        sensorWidth: (param && param.sensorWidth) || 13.2,
        sensorHeight: (param && param.sensorHeight) || 8.8,
        pixelSizeWidth: (param && param.pixelSizeWidth) || 2.412,
        deltaTime: (param && param.batteryLifeTime) || 30,
        speed: 15
      };
      // this.$set(this.airEditList[this.airEditList.length-1], "range", [Math.floor(this.drones.deltaTime*0.3), Math.floor(this.drones.deltaTime*0.5)])
      // this.$set(this.airEditList[this.airEditList.length-1], "value", Math.floor(this.drones.deltaTime*0.35));
      // this.$set(this.airEditList[this.airEditList.length-1], "inputValue", Math.floor(this.drones.deltaTime*0.35));
      
    //   if (type) {
    //     if (type.includes("P1")) {
    //       this.drones.focalLength = 35;
    //       this.drones.sensorWidth = 35.9;
    //       this.drones.sensorHeight = 24;
    //       this.drones.pixelSizeWidth = 4.4;
    //       this.drones.cameraName = "Zenmuse P1 35mm";
    //       this.drones.deltaTime = 55;
    //     } else if (type.includes("H20")) {
    //       this.drones.focalLength = 4.5;
    //       this.drones.sensorWidth = 6.16;
    //       this.drones.sensorHeight = 4.62;
    //       this.drones.pixelSizeWidth = 1.519;
    //       this.drones.cameraName = "Zenmuse H20 WIDE";
    //       this.drones.deltaTime = 55;
    //     }
    //   }
    //   this.$emit("setDrones", this.drones);
    },
    //创建任务信息
    handleCreateInfo(value) {
      this.shouldUpdate = true;
      this.taskName = value.name;
      this.taskType = value.taskType;
      this.taskId = value.taskId;
      if (this.taskType === 7) {
        this.airEditList[6] = {...this.airEditList[6], show: true};
      }
    },
    handleEditTaskInfo(info) {
      // 载入编辑任务，需要更新postData以及左侧组件绑定的airEditList，其中更新airEditList可能触发航线的变化
      // 有两种解决办法，1 编辑时只加载航线，不计算；2 先装填参数到地图，延时初始化，暂采用2
      this.shouldUpdate = false;
      this.editInfo = info;
      // info.name = info.taskName;
      this.taskType = this.editInfo.taskType;
      if (this.taskType === 7) {
        this.airEditList[6] = {...this.airEditList[6], show: true};
      }
      let Json = "";
      if (this.taskType == 6) {
        Json = JSON.parse(this.editInfo.unifyAirLineJson).lineConfigs
          .ORTHOPHOTO;
      } else {
        Json = JSON.parse(this.editInfo.unifyAirLineJson).lineConfigs
          .SLOPEPHOTO;
        this.$set(this.airEditList[6], "show", true);
      }
      this.nestPositon = [Json.centerPositon.lat, Json.centerPositon.lng];
      // console.log(JSON.parse(this.editInfo.unifyAirLineJson));
      if (this.taskType == 6) {
        let ORTHOPHOTO = JSON.parse(this.editInfo.unifyAirLineJson).lineConfigs
          .ORTHOPHOTO;
        this.pointList = ORTHOPHOTO.pointList;
        this.byname = ORTHOPHOTO.byname || "暂无";
        this.photoPropList = ORTHOPHOTO.photoPropList;
        if (this.photoPropList) {
          this.$refs.checkboxtree.loadDefaultTags(this.photoPropList);
        }
      } else {
        let SLOPEPHOTO = JSON.parse(this.editInfo.unifyAirLineJson).lineConfigs
          .SLOPEPHOTO;
        this.pointList = SLOPEPHOTO.pointList;
        this.byname = SLOPEPHOTO.byname || "暂无";
        this.photoPropList = SLOPEPHOTO.photoPropList;
        if (this.photoPropList) {
          this.$refs.checkboxtree.loadDefaultTags(this.photoPropList);
        }
      }
      // 编辑时装载地图
      // this.$emit("airPointList", this.pointList);

      this.taskId = this.editInfo.taskId;
      this.taskName = this.editInfo.taskName;
      this.description = this.editInfo.description;
      this.aircraftType = Json.aircraftType;
      this.tagId = this.editInfo.tagId ? this.editInfo.tagId : null;
      this.postData.resolution = Json.resolution;
      this.postData.shootPhotoTimeInterval = Json.shootPhotoTimeInterval;
      this.postData.speed = Json.speed;
      this.$emit("toggleOrthAirInfo", {
        type: "droneSpeed",
        value: Json.speed
      });
      this.postData.surveyDatumAlt = Json.surveyDatumAlt;
      this.postData.autoFlightSpeed = Json.autoFlightSpeed;

      // 装填三个参数集合，不更新地图航线
      let params = ["autoFlightSpeed", "sideOverlap", "direction", "tiltAngle", "routeOverlap", "takeOffLandAlt", "lineAlt", "deltaTime", "surveyDatumAlt"];
      for(let i=0; i<params.length; i++) {
        let param = params[i];
        // if (Json[param] === undefined) {
        //   continue;
        // }
        let airEdit = this.airEditList.filter(item=>item.type===param)[0];
        // if (param==="deltaTime") debugger;
        if (airEdit) {
          this.$set(this.airEditList[this.airEditList.indexOf(airEdit)], "value", Json[param]);
          this.$set(this.airEditList[this.airEditList.indexOf(airEdit)], "inputValue", Json[param]);
        }

        this.postData[param] = Json[param];

        this.$emit("toggleOrthAirInfo", {
          type: param,
          value: Json[param]
        }, false);
      }
      
      this.$nextTick(()=>{
        setTimeout(() => {
          this.$emit("airPointList", this.pointList); // initRoute(list)
          this.shouldUpdate = true;
        }, 200);
      });
      
    },
    //切换任务管理
    goBack() {
      this.$emit("toggleOrthAirInfo", { type: "destroy" });
      this.$emit("showPlan", true);
    },
    updateRouteInfo(obj) {
      // console.log("--------------orthgraphic.vue updateRouteInfo:");
      let keys = Object.keys(obj),
        len = keys.length;
      for (let i = 0; i < len; i++) {
        let key = keys[i];
        if (this.postData[key] !== obj[key]) {
          this.postData[key] = obj[key];
          if (
            key === "autoFlightMiles" &&
            this.postData.divideInfo.length === 1
          ) {
            // 单个架次时，需要更新单个架次
            this.postData.divideInfo[0][key] = obj[key];
          }
        }
      }
      // console.log("update key:", updateDiv);
      // if (update) {
      //   this.testDivide();
      // }
    },
    changeMisstion({ name, description }) {
      this.taskName = name;
      this.description = description;
    },
    chooseTag(value) {
      this.tagId = value.id;
    },
    // 获取标签列表
    getGroupList(id) {
      this.groupData = [];
      this.$post("/sysTag/listSysTagBy", {
        nestId: id,
        unitId: this.unitId === -1 ? undefined : this.unitId
      }).then(res => {
        if (res.code == 20000) {
          let sysTagEntityList = res.param.sysTagEntityList;
          sysTagEntityList.forEach(item => {
            this.groupData.push({
              name: item.name,
              id: item.id,
              seq: item.seq
            });
          });
          function compare(property) {
            return function(a, b) {
              let value1 = a[property];
              let value2 = b[property];
              return value1 - value2;
            };
          }
          this.groupData = this.groupData.sort(compare("seq"));
          this.groupData.splice(0, 0, { name: "不添加标签", id: null });
        }
      });
    },
    handelPonitNameChange(val) {
      this.byname = val;
    },
    handleCheckedChange(val) {
      this.photoPropList = val;
    },
    handleEditChange(item) {
      if (item.type == 'lineAlt') {
        item.value == 500 ? this.$set(this.airEditList[1].range, 0, 501) : this.$set(this.airEditList[1].range, 0, item.value + 1);
        this.airEditList[1].value > 501 ? 501 : this.airEditList[1].value;
      }
      if (!this.shouldUpdate) {
        return;
      }
      this.postData[item.type] = item.value;
      if (item.type == 'routeOverlap') {
        let shootTime = this.calcShootTime();
        // console.log("shootPhotoTimeInterval:", shootTime);
        this.postData.shootPhotoTimeInterval = shootTime;
      }
      // 传递触发地图变化
      this.$emit("toggleOrthAirInfo", item);
    },
    // 快速正射模式，参数自设
    fastMode() {
      this.shouldUpdate = false;
      let params = [["lineAlt", 250], ["autoFlightSpeed", 15], ["sideOverlap", 40], ["routeOverlap", 60], 
        ["takeOffLandAlt", 251], ["direction", 90]];
      for(let i=0; i<params.length; i++) {
        let param = params[i];
        let airEdit = this.airEditList.filter(item=>item.type===param[0])[0];
        
        if (airEdit) {
          // airEdit.value = param[1];
          let idx = this.airEditList.indexOf(airEdit);
          // debugger;
          this.$set(this.airEditList[idx], "value", param[1]);
          this.$set(this.airEditList[idx], "inputValue", param[1]);
        }

        this.postData[param[0]] = param[1];

        this.$emit("toggleOrthAirInfo", {
          type: param[0],
          value: param[1]
        }, false);
      }
      this.$nextTick(()=>{
        this.shouldUpdate = true;
        // this.$emit("toggleOrthAirInfo", { type: "lineAlt", value: 250 });
        this.$set(this.airEditList[0], "value", 250);
      });
    },
    getPointList() {
      let res = this.rectPointList
        .map(lnglat => {
          let point = L.CRS.EPSG3857.project(lnglat);
          return point.x + " " + point.y;
        })
        .join(",");
      return res;
    },
    getCenters() {
      let bound = { west: 180, east: -180, north: -90, south: 90 };
      this.rectPointList.forEach(item => {
        if (item.lng < bound.west) {
          bound.west = item.lng;
        }
        if (item.lng > bound.east) {
          bound.east = item.lng;
        }
        if (item.lat > bound.north) {
          bound.north = item.lat;
        }
        if (item.lat < bound.south) {
          bound.south = item.lat;
        }
      });
      return [(bound.west + bound.east) / 2, (bound.south + bound.north) / 2];
    },
    saveTask(value) {
      this.saveStatus = value;
      if (this.taskType == 6) {
        this.getPoints();
      } else {
        this.$emit("getMutilRoutePoints"); // 更新倾斜的5个架次
        this.getPoints(5);
      }
    },
    // 正射多架次保存
    getPoints(tag = 1, planMode = 1, points = [], slopePhotoExtraList = []) {
      // console.log(tag, planMode, points);
      // let test = this.routePointInfo[1];
      this.planMode = planMode;
      setTimeout(() => {
        let point = this.routePointInfo[1][planMode - 1]; // this.$refs.child.post_point();
        // console.log(point);
        let pointCount = 0;
        point.forEach(item0 => {
          let item = this.settleTwoKM(item0);
          let item1 = item.map(coord => {
            return {
              location: {
                lat: coord.lat,
                lng: coord.lng,
                alt: this.postData.lineAlt
              }
            };
          });
          pointCount += item.length;
          points.push(item1);
        });
        this.routePointInfo[1][planMode - 1] = points;
        // .push(list);
        slopePhotoExtraList.push({
          pointCount, // : point.length,
          photoCount: Number(
            Math.floor(this.postData.predictMiles / this.postData.speed / this.postData.shootPhotoTimeInterval)
          ),
          predictMiles: Number(this.postData.predictMiles.toFixed(2)),
          predictFlyTime: Number(
            // this.allOrthTime * 60
            (
              this.postData.predictMiles / this.postData.speed +
              this.postData.autoFlightMiles / this.postData.autoFlightSpeed
            ).toFixed(2)
          )
        });
        planMode += 1;
        if (planMode > tag) {
          this.handleSaveTask(points, slopePhotoExtraList);
          return;
        }
        this.getPoints(tag, planMode, points, slopePhotoExtraList);
      }, 100);
    },
    //保存任务信息
    async handleSaveTask(points, slopePhotoExtraList) {
      /**
       * points: 航线点的记录
       * rectPointList: 外接多边形的坐标记录
       */
      let rectPointList = this.getPointList();
      let center = this.getCenters();
      let res = {
        mode: this.taskType == 6 ? "ORTHOPHOTO" : "SLOPEPHOTO",
        mapConfigs: {
          points: []
        },
        lineConfigs: {}
      };
      if (this.taskType == 6) {
        // res.lineConfigs.ORTHOPHOTO.rotate90 = "fasle"
        res.lineConfigs.ORTHOPHOTO = {
          //对应正射影像模式的设置项
          resolution: this.gsd, //分辨率,单位cm
          speed: this.postData.speed, //速度,单位m/s
          sideOverlap: this.postData.sideOverlap, //旁向重叠度
          routeOverlap: this.postData.routeOverlap, //航向重叠度
          rotate90: "false", //旋转90°或者不旋转,单位°
          lineAlt: this.postData.lineAlt, //航线高度,单位m
          takeOffLandAlt: this.postData.takeOffLandAlt, //起降航高,单位m
          surveyDatumAlt: this.postData.surveyDatumAlt, //测绘基准面高度,单位m
          shootPhotoTimeInterval: this.postData.shootPhotoTimeInterval,
          deltaTime: this.postData.deltaTime,
          centerPositon: {
            lat: center[1],
            lng: center[0]
          },
          pointList: rectPointList,
          direction: this.postData.direction,
          autoFlightSpeed: this.postData.autoFlightSpeed,
          aircraftType: this.aircraftType,
          byname: this.byname === "暂无" ? "" : this.byname,
          photoPropList: this.tags.map(item=>{ return item.id })
        };
        res.mapConfigs.points = points;
      } else {
        // res.lineConfigs.ORTHOPHOTO.tiltAngle = 45
        res.lineConfigs.SLOPEPHOTO = {
          //对应正射影像模式的设置项
          resolution: this.gsd, //分辨率,单位cm
          speed: this.postData.speed, //速度,单位m/s
          sideOverlap: this.postData.sideOverlap, //旁向重叠度
          routeOverlap: this.postData.routeOverlap, //航向重叠度
          tiltAngle: this.postData.tiltAngle,
          lineAlt: this.postData.lineAlt, //航线高度,单位m
          takeOffLandAlt: this.postData.takeOffLandAlt, //起降航高,单位m
          surveyDatumAlt: 0, //测绘基准面高度,单位m
          shootPhotoTimeInterval: this.postData.shootPhotoTimeInterval,
          deltaTime: this.postData.deltaTime,
          centerPositon: {
            lat: center[1],
            lng: center[0]
          },
          pointList: rectPointList,
          direction: this.postData.direction,
          aircraftType: this.aircraftType,
          autoFlightSpeed: this.postData.autoFlightSpeed,
          byname: this.byname === "暂无" ? "" : this.byname,
          photoPropList: this.tags.map(item=>{ return item.id })
        };
        res.mapConfigs.points = points;
      }
      // console.log("save res", res);
      // let current = JSON.parse(sessionStorage.getItem("createTaskInfo"));
      let data = {
        mold: this.mold,
        unitId: this.unitId,
        nestId: this.editNestId,
        taskId: this.taskId,
        tagId: this.tagId,
        taskName: this.taskName,
        taskType: this.taskType,
        description: this.description,
        area: this.postData.area,
        pointCount: slopePhotoExtraList[0].pointCount,
        predictMiles: slopePhotoExtraList[0].predictMiles,
        predictFlyTime: slopePhotoExtraList[0].predictFlyTime,
        photoCount: slopePhotoExtraList[0].photoCount,
        unifyAirLineJson: JSON.stringify(res),
        autoFlightSpeed: this.postData.autoFlightSpeed,
        speed: this.postData.speed,
        airLineType: 1,
        takeOffLandAlt: this.postData.takeOffLandAlt
      };
      // if (this.taskType == 7) {
      //   data.slopePhotoExtraList = slopePhotoExtraList;
      // }
      // debugger;
      if (this.taskType == 6 || this.taskType == 7) {
        let multiMissionExtraList = [];
        res.mapConfigs.points = points.map((lineOne, index) => {
          let info = this.postData.divideInfo[index];
          console.log("time:", this.postData.divideInfo, index, info.time);
          multiMissionExtraList.push({
            pointCount: lineOne.length,
            photoCount: Math.floor(
              info.predictMiles / this.postData.speed / this.postData.shootPhotoTimeInterval
            ),
            predictMiles: info.predictMiles,
            predictFlyTime: Number(info.time) * 60
              // info.predictMiles / this.postData.speed +
              // info.autoFlightMiles / this.postData.autoFlightSpeed
          });
          let points = [];
          lineOne.forEach(item => {
            let item1 = {
              location: {
                lat: item.lat,
                lng: item.lng,
                alt: this.postData.lineAlt
              }
            };
            points.push(item1);
          });
          return points;
        });
        data.multiMissionExtraList = multiMissionExtraList;
      }
      this.$post("task/save/or/update/unify/task", data)
        .then(res => {
          if (res.code == 20000) {
            this.$message.success(res.msg);
            if (this.saveStatus == "perform") {
              this.$router.push(hopRoute(this.nest, res.param.taskId));
            } else {
              this.goBack();
            }
          } else {
            this.$message.error(res.msg);
          }
        })
        .catch(err => {
          // debugger;
          // console.log("task/save/or/update/unify/task", err.message || err);
          this.$message.error(err.message || err);
        });
    },
    // 处理超过2km的两个航点
    settleTwoKM(list) {
      if (!list) {
        return list;
      }
      // console.log("list:", list.length);
      let len = list.length, i = 0, res = [];
      while(i < len-1) {
        res.push(list[i]);
        let dist = L.CRS.EPSG3857.distance(list[i], list[i+1]);
        if (dist > 1999) {
          let num = Math.ceil(dist / 1999), j = 1,
            dlng = (list[i+1].lng - list[i].lng) / num,
            dlat = (list[i+1].lat - list[i].lat) / num;
          // console.log("添加2km点：", i, num);
          while(j < num) {
            res.push({
              lng: list[i].lng + dlng * j,
              lat: list[i].lat + dlat * j
            });
            j++;
          }
        }
        i++;
      }
      res.push(list[i]);
      // console.log("res:", res.length);
      return res;
    },
    handleChangeMode(val) {
      this.$emit("changePlanMode", val);
    },
    // 航向重叠度重新计算拍照间隔时间
    calcShootTime() {
        let speed = (1.0 - this.postData.routeOverlap / 100) * (this.postData.lineAlt - this.postData.surveyDatumAlt) * this.drones.sensorHeight
            / this.drones.focalLength / this.MIN_SHOOT_TIME_INTERVAL;
        if (speed > 15) {
          return (1.0 - this.postData.routeOverlap / 100) * (this.postData.lineAlt - this.postData.surveyDatumAlt) * this.drones.sensorHeight / this.drones.focalLength / 15;
        } else {
          return this.MIN_SHOOT_TIME_INTERVAL;
        }
    },
  }
};
</script>

<style lang="scss" scoped>
.orth-cesium {
  .misstion-info {
    margin-bottom: 0.02rem;
    height: 1.1rem;
    overflow: auto;
    // display: flex;
    .nest-info-item {
      float: left;
      // flex: 1 0;
      width: .9rem;
      height: 0.5rem;
      padding: 0.05rem 0rem 0rem 0.16rem;
      .info {
        font-size: 0.18rem;
        color: #fff;
        margin-bottom: 0.04rem;
        text-overflow: ellipsis;
        white-space: nowrap;
        overflow: hidden;
      }
      .title {
        margin-bottom: 0.05rem;
        font-size: 0.13rem;
        color: rgba(255, 255, 255, 0.6);
        text-overflow: ellipsis;
        white-space: nowrap;
        overflow: hidden;
      }
    }
    .mutil-info {
      float: left;
      display: flex;
      &-item {
        width: 0.9rem;
        height: 0.5rem;
        padding: 0.05rem 0rem 0rem 0.16rem;
        .info {
          font-size: 0.18rem;
          color: #fff;
          margin-bottom: 0.04rem;
          text-overflow: ellipsis;
          white-space: nowrap;
          overflow: hidden;
        }
        .title {
          margin-bottom: 0.05rem;
          font-size: 0.13rem;
          color: rgba(255, 255, 255, 0.6);
          text-overflow: ellipsis;
          white-space: nowrap;
          overflow: hidden;
        }
      }
    }
  }
  .setup-name {
    display: flex;
    height: 0.4rem;
    cursor: pointer;
    // @include borderSolidBottom(1px, "op2MainColor");
    @include borderSolidTop(1px, "op2MainColor");
    // margin-top: 0.16rem;
    padding: 0 0.16rem;
    justify-content: space-between;
    align-items: center;
    .set-up {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: 100%;
      font-size: 0.17rem;
      @include fontColor("mainColor");
    }
    span {
      color: white;
    }
  }
  .set-input {
    padding: .16rem .16rem 0 .16rem;
    span {
      font-size: 0.15rem;
      font-family: Microsoft YaHei;
      font-weight: 300;
      line-height: 20px;
      color: rgba(255, 255, 255, 1);
    }
    .plane-name {
      margin-top: 0.05rem;
      height: 0.32rem;
      display: flex;
      background: rgba(0, 198, 255, 0.1);
      @include borderSolid(1px, "op2MainColor");
      align-items: center;
      padding-left: 0.1rem;
      border-radius: 2px;
      span {
        font-size: 0.15rem;
        font-family: Microsoft YaHei;
        font-weight: 300;
        @include fontColor("mainColor");
      }
    }
    /deep/.el-select {
      @include borderSolid(1px, "op2MainColor");
      width: 99%;
      border-radius: 2px;
      margin-top: 0.05rem;
      height: 0.32rem;
      background: transparent;
      .el-input__icon {
        line-height: normal;
      }
      /deep/.el-input__inner {
        padding-left: 0.1rem;
        text-align: left;
        font-size: 0.15rem;
        height: 0.32rem;
        border-radius: 0px;
        @include fontColor("mainColor");
        border: none;
        background: transparent;
        line-height: normal;
        @include borderColor("op6MainColor");
      }
      input::-webkit-input-placeholder {
        /* WebKit browsers 适配谷歌 */
        @include fontColor("op6MainColor");
      }
    }
  }
  ::-webkit-scrollbar {
    display: block;
  }
  .set-line {
    // @include borderSolidBottom(1px, "op2MainColor");
    // height: calc("100% - 9.28rem");
    height: 3.8rem;
    // height: auto;
    padding: 0.16rem;
    overflow: auto;
    box-sizing: border-box;
    .choose-btn {
      display: flex;
      justify-content: space-between;
      padding-bottom: 0.16rem;
      .choose-item {
        cursor: pointer;
        width: 1.4rem;
        height: 0.32rem;
        @include borderSolid(1px, "op2MainColor");
        opacity: 1;
        border-radius: 4px;
        align-items: center;
        display: flex;
        span {
          margin: 0 auto;
          height: 0.19rem;
          font-size: 0.14rem;
          font-weight: 400;
          line-height: 0.19rem;
          @include fontColor("mainColor");
        }
      }
    }
  }
  .btn-container {
    // position: absolute;
    position:relative;
    width: 100%;
    bottom: 0.2rem;
    background: rgba(5, 29, 40, 1);
    height: 0.64rem;
    display: flex;
    justify-content: space-around;
    align-items: flex-end;
    .save-btn {
      // position: absolute;
      // left: 50%;
      // transform: translateX(-50%);
      // bottom: 0;
      cursor: pointer;
      width: 45%;
      @include bgUrl("./images/", "/save_btn.png");
      background-repeat: no-repeat;
      background-size: 100% 100%;
      height: 0.32rem;
      line-height: 0.32rem;
      border: none;
      box-sizing: border-box;
      justify-content: center;
      z-index: 9999;
      text-align: center;
      color: #fff;
      font-size: 0.14rem;
    }
  }
  .orthName {
    .misstion-name {
      margin-top: 0 !important;
    }
  }
  .mode_container {
    position: fixed;
    bottom: 0.32rem;
    right: calc(41% - 1.48rem);
    width: 2.96rem;
    z-index: 999;
  }
}
</style>
