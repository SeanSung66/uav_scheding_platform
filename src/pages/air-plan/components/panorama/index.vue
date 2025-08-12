<template>
  <div class="panorama">
    <AirHeader @go-back="goback">全景采集</AirHeader>
    <AirMissionInfo
      :createInfo="createInfo || editInfo"
      @changeMisstion="changeMisstion"
    />
    <TagSelecter
      :groupData="groupData"
      :defaultTagId="defaultTagId"
      @click="chooseTag"
    />
    <AirRouteInfo
      :mold="mold"
      :predictMiles="lineDistanceSum"
      :pointNum="pointEditEntityNext.length"
      :photoCount="photoCount"
      :predictFlyTime="predictFlyTime"
      :taskLength="taskLength"
      :lineDistance="lineDistance"
    />

    <!-- <MissionName
      :missionName="byname"
      @change="handelPointNameChange"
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
      ref="checkboxtreeLine"
      :tags="tags"
      :typeTreeData="typeTreeData"
    />

    <AirTabs>
      <template v-slot:lineSetting>
        <LineSetting
          :returnMode="returnMode"
          :lineSetting="pointEditEntityNext"
          :editMode="curMode"
          :editFlightHeight="flightHeight"
          :editLandingHeight="landingHeight"
          :editAutoFlightSpeed="autoFlightSpeed"
          @handleInput="handleInput"
          @handleReturnMode="handleReturnMode"
          @handleModeSelectChange="handleModeSelectChange"
        >
          <template v-slot:AircarftCameraName>
            <AircarftCameraName 
              :mold="mold"
              :drones="drones"
              :nestId="editNestId"
            />
          </template>
        </LineSetting>
      </template>
      <template v-slot:pointSetting>
        <PointSetting
          :curMode="curMode"
          :pointSettingAry="pointEditEntityNext"
          @handlePointInput="handlePointInput"
        />
      </template>
    </AirTabs>
    <!-- 保存任务 -->
    <div class="btn-container-box">
      <div class="save-btn" v-if="$isOperation() && mold===0" @click="handleSave('perform')">
          <span>保存并执行</span>
      </div>
      <div
        class="save-btn"
        :style="{'width': $isOperation() && mold===0 ? '45%' : '90%'}"
        @click="handleSave('save')"
      >
        <span>保存</span>
      </div>
    </div>
  </div>
</template>
<script>
import AirHeader from "../common/airHeader";
import AirMissionInfo from "../common/airMissionInfo";
import AirRouteInfo from "../common/airRouteInfo";
import AirTabs from "../common/airTabs";
import TagSelecter from "../common/tagSelecter";
import LineSetting from "./components/lineSetting";
import PointSetting from "./components/pointSetting";
import MissionName from "../common/missionName";
import CheckboxSelecter from "../common/checkboxSelecter";
import { hopRoute } from "../js/hopRoute";
import SelectorTree from '../common/selectorTree.vue';
import AircarftCameraName from '../common/aircraftCameraName';
import banFlyData from "../json/banFly.json";
import * as turf from '@turf/turf'; // 地理坐标计算库

export default {
  props: {
    editNestId: Number,
    createInfo: Object,
    editPanoramaInfo: Object,
    unitId: Number,
    mold: Number,
    nest: Object,
    drones: Object,
    fenceStore: Object,
    banfly: Boolean
  },
  components: {
    AirHeader,
    AirMissionInfo,
    AirRouteInfo,
    AirTabs,
    LineSetting,
    PointSetting,
    TagSelecter,
    MissionName,
    SelectorTree,
    CheckboxSelecter,
    AircarftCameraName,
  },
  data() {
    return {
      returnMode: "LINE",
      nestId: null,
      viewer: null,
      Cesium: null,
      pointIndex: null,
      cameraHeight: 0,
      longitude: null,
      latitude: null,
      curPos: [],
      groupData: [],
      defaultTagId: null,
      tagId: null,
      isMovingPoint: false,
      pointEditEntityNext: [],
      name: "",
      description: "",
      lineDistance: 0, // taskLength(斜距) + 自动飞行的水平距离
      curMode: "UNIFORM_HEIGHT",
      uniformHeight: 75, // 航线高度
      flightHeight: 15, // 飞行速度
      autoFlightSpeed: 15, // 往返速度
      landingHeight: 85, // 起降航高
      editInfo: {},
      byname: "暂无",
      checkboxOptions: JSON.parse(localStorage.getItem("taskCheckedList")),
      tags:[],
      typeTreeData: JSON.parse(localStorage.getItem('taskCheckedList')).map(item=>{
        return {
          label: item.name,
          id: item.id
        }
      }),
      photoPropList: [],
      taskLength:0, // 任务长度, 第一个航点到最后一个航点的距离(包括水平和垂直)
      lineDistanceSum: 0,
      outTimeWarning: false,
      pathRed: false,
      banFlyAreaList: []
    };
  },
  computed: {
    photoCount() {
      const POINT_SHOOT_COUNT = 31;
      return POINT_SHOOT_COUNT * this.pointEditEntityNext.length
       
    },
    predictFlyTime() {
      // lineDistance 机巢到航点得距离
      const ONE_SHOOT_TIME = 6; //拍照前转向2秒， 拍照1.5秒，升降高度还要2.5s
      const photoCountTime = this.photoCount * ONE_SHOOT_TIME;
      const {
        landingHeightSum,
        landingHeightAndUniformHeightDistance
      } = this.calculateLineOfLandingUniform();
      // 计算飞行时间
      if(this.editPanoramaInfo){
        if(this.mold === 0){
          return this.taskLength/this.flightHeight + (this.lineDistance-this.taskLength)/this.autoFlightSpeed + (landingHeightSum+landingHeightAndUniformHeightDistance)/3 + this.photoCount*ONE_SHOOT_TIME +this.pointEditEntityNext.length*3
        }else {
          return this.taskLength/this.flightHeight  + this.photoCount*ONE_SHOOT_TIME +this.pointEditEntityNext.length*3
        }
        // return this.editPanoramaInfo.predictFlyTime
      }else {
        // 任务时间+往返时间+升降时间+拍照时间+每个点停留3秒
        // 拍照时间：航点数*每个航点拍照31(POINT_SHOOT_COUNT)次*每次拍照2.5(ONE_SHOOT_TIME)s
        if(this.mold === 0){
          return this.taskLength/this.flightHeight + (this.lineDistance-this.taskLength)/this.autoFlightSpeed + (landingHeightSum+landingHeightAndUniformHeightDistance)/3 + this.photoCount*ONE_SHOOT_TIME +this.pointEditEntityNext.length*3
        }else {
          return this.taskLength/this.flightHeight  + this.photoCount*ONE_SHOOT_TIME +this.pointEditEntityNext.length*3
        }
        
      }
    },
    warningTime() {
      return (this.drones.deltaTime || 31) * 0.44;
    }
  },
  watch: {
    pointEditEntityNext(nextValue) {
      if (nextValue.length) {
        this.landingHeight = Number(nextValue[0].curPos[2]) + 2;
      }
    },
    lineDistance(nextValue) {  //linedistance= taskLength(斜距) + 自动飞行的水平距离
      if (nextValue) {
        const {
          landingHeightSum,   // 两次上升的垂直距离
          landingHeightAndUniformHeightDistance // 两次下降的垂直距离(起降高度-第一个/第三个 点的高度)
        } = this.calculateLineOfLandingUniform();
        this.lineDistanceSum =   // lineDistanceSum 总长度
          nextValue + landingHeightSum + landingHeightAndUniformHeightDistance;
      // console.log('lineDistance',landingHeightSum, landingHeightAndUniformHeightDistance );
      }
    },
    // 选中时修改photoPropList
    tags(nextValue){
      this.photoPropList= []; 
      nextValue.forEach(item => {
        let findres = this.checkboxOptions.find(
          (obj)=>{
            return obj.name===item.name;
          }
        );
        this.photoPropList.push(findres.id);
      });
    },
  },
  created() {
    this.initCesium();

    if (this.createInfo) {
      const { name, description } = this.createInfo;
      this.name = name;
      this.description = description;
    }

    if (this.editPanoramaInfo) {
      const {
        taskName,
        description,
        predictMiles,
        unifyAirLineJson,
        speed,
        autoFlightSpeed,
        tagId
      } = this.editPanoramaInfo;

      console.log(autoFlightSpeed, ' 100000');

      const {
        mapConfigs: { points },
        lineConfigs: {
          PANORAMA: { takeOffLandAlt, byname, photoPropList, returnMode }
        }
      } = JSON.parse(unifyAirLineJson);
      this.editInfo = {
        name: taskName,
        description
      };
      this.defaultTagId = tagId;
      this.name = taskName;
      this.flightHeight = speed; // 飞行速度
      this.autoFlightSpeed = autoFlightSpeed; // 往返速度
      this.lineDistanceSum = predictMiles || 0;
      this.taskLength = 0;
      this.landingHeight = takeOffLandAlt;
      this.description = description;
      this.byname = byname || "暂无";
      this.photoPropList = photoPropList;
      this.returnMode = returnMode;
      this.updateEditCurMode(points);
      this.updateEditPointList(points);
    }

    this.drawEditLine();
  },
  mounted() {
    this.getGroupList(this.editNestId);
    this.getDistance();
    this.typeTreeData = this.typeTreeData.filter(item => this.$isAuth(item.label) && item);
    this.$refs.checkboxtreeLine.loadDefaultTags(this.photoPropList);
  },
  methods: {
    handelPointNameChange(val) {
      this.byname = val;
    },
    handleCheckedChange(val) {
      this.photoPropList = val;
    },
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
          this.groupData.splice(0, 0, {
            name: "不添加标签",
            id: null
          });
        }
      });
    },
    calculateLineOfLandingUniform() {
      if(this.pointEditEntityNext.length){
        console.log('calculateLineOfLandingUniform', this.pointEditEntityNext, this.pointEditEntityNext.length);
        // const [firstPoint, , thirdPoint] = this.pointEditEntityNext;
        let firstPoint,thirdPoint ;
        if(this.pointEditEntityNext.length===3){
          firstPoint = this.pointEditEntityNext[0];
          thirdPoint = this.pointEditEntityNext[2];
        } else if(this.pointEditEntityNext.length===2) {
          firstPoint = this.pointEditEntityNext[0];
          thirdPoint = this.pointEditEntityNext[1];
        } else{
          firstPoint = this.pointEditEntityNext[0];
          thirdPoint = this.pointEditEntityNext[0];
        }
        const landingHeightSum = this.landingHeight * 2;

        const landingHeightAndUniformHeightDistance =
          this.curMode === "UNIFORM_HEIGHT"
            ? (this.landingHeight - this.uniformHeight) * 2
            : this.landingHeight * 2 -
              (firstPoint.curPos[2] + thirdPoint.curPos[2]);
        return { landingHeightSum, landingHeightAndUniformHeightDistance };
      }else{
        let landingHeightSum=0, landingHeightAndUniformHeightDistance=0;
        return { landingHeightSum, landingHeightAndUniformHeightDistance };
      }  
    },
    updateEditCurMode(points) {
      const { alt } = points[0].location;
      let isSameAlt = points.every(item => item.location.alt === alt);
      this.curMode = isSameAlt ? "UNIFORM_HEIGHT" : "VARIABLE_HEIGHT";
    },
    updateEditPointList(points) {
      this.pointEditEntityNext = points.map(
        ({ location: { lng, lat, alt } }) => ({
          alt,
          point: null,
          line: null,
          curPos: [lng, lat, alt],
          prevEditEntity: null
        })
      );
    },
    goback() {
      this.clearBanflyData();
      this.$emit("showPlan", true);
      this.removeEarthMouseEvent();
    },
    changeMisstion({ name, description }) {
      this.name = name;
      this.description = description;
    },
    handleModeSelectChange(value) {
      this.curMode = value;
    },
    // lineSetting
    handleInput(name, value) {
      // 输入值改变后，修改高度
      const {
        landingHeightSum,
        landingHeightAndUniformHeightDistance
        } = this.calculateLineOfLandingUniform();
      this.lineDistanceSum =
        this.lineDistance + landingHeightSum + landingHeightAndUniformHeightDistance;
      if (this.pointEditEntityNext.length && name === "uniformHeight") {
        this.uniformHeight = Number(value);
        this.pointEditEntityNext = this.pointEditEntityNext.map(
          (item, index) => {
            return {
              ...item,
              curPos: [item.curPos[0], item.curPos[1], Number(value)]
            };
          }
        );
        this.pointEditEntityNext.forEach((item, index) => {
          this.pointIndex = index;
          this.updatePointAlt(item.curPos);
        });
      } else {
        this[name] = value;
      }
    },
    // ponitSetting
    handlePointInput(index) {
      this.pointIndex = index;
      this.updatePointAlt(this.pointEditEntityNext[index].curPos);
    },
    // 需要更新pointEditEntityNext的坐标值
    updatePointAlt(curPos) {
      // 改变高度，在此告警
      let [flag, name] = this.settleBanFly([curPos]);
      if (flag === "banFlyHeight") {
        this.$emit("showBanFlyWarning", name);
      } else if (flag === "pass") {
        this.$emit("showBanFlyWarning", "close");
      }
      let pointPosition = new Cesium.Cartesian3.fromDegrees(...curPos);
      this.pointEditEntityNext[
        this.pointIndex
      ].point.position = new Cesium.CallbackProperty(() => {
        return pointPosition;
      }, false);
      this.redrawLine();
      this.getDistance();
    },
    chooseTag(value) {
      this.tagId = value.id;
    },
    handleReturnMode(mode) {
      this.returnMode = mode;
      this.getDistance();
    },
    async handleSave(value) {
      if (!this.pointEditEntityNext.length) {
        this.$message.warning("请添加航点！");
        return;
      }
      if (this.outTimeWarning) {
        // 超出时间的任务，保存时二次确认
        // console.log("二次确认弹框");
        this.$confirm("当前航线飞行时间可能超出续航时间，确定保存或执行任务？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.handleSaveConfirm(value);
        });
      } else {
        this.handleSaveConfirm(value);
      }

      // let res = await this.handleRequestSaveOrUpdateApi();
      // if (res.code == 20000 && value == "perform") {
      //   this.$router.push(hopRoute(this.nest,res.param.taskId))
      // } else {
      //   this.goback();
      // }
    },
    async handleSaveConfirm(value) {
        let res = await this.handleRequestSaveOrUpdateApi();
        if (res.code == 20000 && value == "perform") {
          this.$router.push(hopRoute(this.nest,res.param.taskId))
        } else {
          this.goback();
        }
    },
    async handleRequestSaveOrUpdateApi() {
      const unifyAirLineJson = {
        mode: "PANORAMA",
        mapConfigs: {
          points: this.pointEditEntityNext.map(item => {
            return {
              location: {
                lng: item.curPos[0],
                lat: item.curPos[1],
                alt: item.curPos[2] || this.uniformHeight
              }
            };
          })
        },
        lineConfigs: {
          PANORAMA: {
            // type: "AUTO",
            returnMode: this.returnMode,
            takeOffLandAlt: this.landingHeight,
            speed: this.flightHeight,
            autoFlightSpeed: this.autoFlightSpeed,
            lineAlt: 0,
            resolution: 0,
            byname: this.byname === "暂无" ? "" : this.byname,
            photoPropList: this.photoPropList
          }
        }
      };
      const payload = {
        mold: this.mold,
        unitId: this.unitId,
        taskId: this.editPanoramaInfo
          ? this.editPanoramaInfo.taskId
          : undefined,
        nestId: this.editNestId || nestId,
        taskName: this.name,
        description: this.description,
        taskType: 1,
        airLineType: 1,
        tagId: this.tagId,
        pointCount: this.pointEditEntityNext.length,
        predictMiles: this.lineDistanceSum,
        predictFlyTime: this.predictFlyTime,
        photoCount: this.photoCount,
        speed: this.flightHeight,
        autoFlightSpeed: this.autoFlightSpeed,
        unifyAirLineJson: JSON.stringify(unifyAirLineJson),
        takeOffLandAlt: this.landingHeight
      };
      // console.log(payload, "payload");

      try {
        const res = await this.$post(
          "/task/save/or/update/unify/task",
          payload,
          {
            "Content-type": "application/json"
          }
        );
        if (res.code === 20000) {
          this.$message.success("保存全景模式任务成功");
        } else {
          this.$message.error(res.msg);
        }
        return res;
      } catch (e) {
        console.log(e);
        this.$message.error("未知错误，请联系管理员!");
      }
    },
    setEarthMouseEvent() {
      this.setMouseMove();
      this.setMouseWheel();
      this.setMouseLeftClick();
      window.viewerLine.scene.mode === 2 && this.setMouseLeftDown();
      window.viewerLine.scene.mode === 2 && this.setMouseRightDown();
      window.viewerLine.scene.mode === 2 && this.setMouseLeftUp();
    },
    removeEarthMouseEvent() {
      this.handleEvent.removeInputAction(this.MOUSE_MOVE);
      this.handleEvent.removeInputAction(this.WHEEL);
      this.handleEvent.removeInputAction(this.LEFT_CLICK);
      this.handleEvent.removeInputAction(this.RIGHT_DOWN);
      this.handleEvent.removeInputAction(this.RIGHT_UP);
    },
    setMouseMove() {
      const ellipsoid = this.viewerScene.globe.ellipsoid;
      this.handleEvent.setInputAction(movement => {
        let cursor = this.viewer.scene.pick(movement.endPosition);
        if (cursor && cursor.id) {
          if (cursor.id.type === "point") {
            if (!this.pointer) {
              this.changeCursor("pointer");
              this.pointer = true;
            }
          } else if (this.pointer) {
              this.changeCursor();
              this.pointer = false;
          }
        } else if (this.pointer) {
            this.changeCursor();
            this.pointer = false;
        }
        this.transformPos(movement.endPosition, ellipsoid);
        if (this.isMovingPoint) {
          this.viewerScene.screenSpaceCameraController.enableTranslate = false; //锁定相机
          window.viewerLine.scene.mode === 2 && this.movePoint(movement);
        }
      }, this.MOUSE_MOVE);
    },
    setMouseWheel() {
      this.handleEvent.setInputAction(() => {
        this.height = Math.ceil(this.viewer.camera.positionCartographic.height);
      }, this.WHEEL);
    },
    setMouseLeftClick() {
      this.handleEvent.setInputAction(() => {
        const entity = this.viewer.selectedEntity;
        if (entity && (entity.type === "path" || entity.type === "point")) {
          // this.resetPointColor();
          // this.isMovingPoint = true;
          // this.pointIndex = entity._key - 1;
          // entity.point.color = this.setRgbaColor(0xfe0000ff);
          return;
        } else {
          this.resetPointColor();
          this.pointIndex = null;
        }

        // 判断点是否在禁飞限高区
        let testPos = this.pointEditEntityNext.length > 0 ? 
          [this.pointEditEntityNext[this.pointEditEntityNext.length - 1].curPos, this.curPos] : [this.curPos];
        let [flag, name] = this.settleBanFly(testPos);
        // console.log(flag, name);
        if (flag === "banFly") {
          this.$emit("showBanFlyWarning", `航线经过 ${name} 禁飞区！`);
          if (this.banfly) {
            return;
          }
        } else if (flag === "banFlyHeight") {
          this.$emit("showBanFlyWarning", name);
        } else if (flag === "pass") {
          this.$emit("showBanFlyWarning", "close");
        }

        if (this.pointEditEntityNext.length === 3) {
          this.$emit("showTolongWarning", "全景模式最多添加3个点");
          return;
        }
        
        // 判断新加的点是否超过2km
        if (this.pointEditEntityNext.length > 0) {
          let distPos = this.getTwoPointsDistance(this.curPos, this.pointEditEntityNext[this.pointEditEntityNext.length - 1].curPos);
          // console.log("distance:", distPos);
          if (distPos >= 2000) {
            this.$emit("showTolongWarning", "航点距离超过2km！");
            return;
          } else {
            this.$emit("showTolongWarning", "close");
          }
        }
        
        this.drawPoint();
        this.drawLine();
        this.getDistance();
      }, this.LEFT_CLICK);
    },
    setMouseLeftDown() {
      this.handleEvent.setInputAction(movement => {
        this.pointDraged = this.viewerScene.pick(movement.position);
        // console.log("left_down:", this.pointDraged);
        if (this.pointDraged) {
          if (this.pointDraged.id.type === "point") {
            this.viewerScene.screenSpaceCameraController.enableTranslate = false; //解锁相机
            this.resetPointColor();
            this.isMovingPoint = true;
            this.pointIndex = this.pointDraged.id.key - 1;
            // this.pointDraged.id.point.color = this.setRgbaColor(0xfff6dd00);
            this.pointDraged.id.point.color = this.setRgbaColor(0xfe0000ff);
            // this.changeCursor("pointer");
          }
        }
      }, this.LEFT_DOWN);
    },
    // setMouseRightUp() {
    //   this.handleEvent.setInputAction(() => {
    //     this.isMovingPoint = false;
    //     this.viewerScene.screenSpaceCameraController.enableTranslate = true; //解锁相机
    //     this.changeCursor();
    //   }, this.RIGHT_UP);
    // },
    setMouseRightDown() {
      this.handleEvent.setInputAction(movement => {
        let rpot = this.viewerScene.pick(movement.position);
        if (rpot) {
          if (rpot.id.type === "point") {
            this.resetPointColor();
            this.pointIndex = rpot.id.key - 1;
            rpot.id.point.color = this.setRgbaColor(0xfe0000ff);
            setTimeout(() => {
              this.removePoint();              
            }, 100);
          }
        }
      }, this.RIGHT_DOWN);
    },
    setMouseLeftUp() {
      this.handleEvent.setInputAction(() => {
        this.isMovingPoint = false;
        this.viewerScene.screenSpaceCameraController.enableTranslate = true; //解锁相机
        // this.changeCursor();
      }, this.LEFT_UP);
    },
    drawPoint(editPos, index) {
      const key = !editPos ? this.pointEditEntityNext.length : index;
      const curPos = !editPos ? this.curPos : editPos;
      const point = this.viewerEntities.add({
        key: key + 1,
        type: "point",
        position: new this.ClassSetDegress(...curPos),
        point: {
          pixelSize: 18,
          color: this.WHITE,
          outlineColor: this.WHITE,
          outlineWidth: 2,
          clampToGround: false,
          scaleByDistance: new Cesium.NearFarScalar(4000, 0.8, 4001, 0.5)
        },
        label: {
          text: "航点" + key,
          font: "15px sans-serif",
          fillColor: this.WHITE,
          showBackground: true,
          backgroundColor: this.Cesium.Color.DARKSLATEGRAY,
          verticalOrigin: this.Cesium.VerticalOrigin.BOTTOM,
          // pixelOffset: new Cesium.Cartesian2(0, 30),
          eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          scaleByDistance: new Cesium.NearFarScalar(150, 1, 151, 0),
          // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 500)
        }
      });
      if (!key) {
        point.point.color = this.setRgbaColor(0xff58ca1f);
      }

      if (!editPos) {
        this.pointEditEntityNext.push({
          point,
          curPos: this.curPos,
          line: null,
          label: null,
          prevEditEntity: null
        });
      } else {
        this.$set(this.pointEditEntityNext, index, {
          ...this.pointEditEntityNext[index],
          point
        });
      }
    },
    commonDrawLine(curKey) {
      if (!this.pointEditEntityNext[curKey] || !this.pointEditEntityNext[curKey + 1]) {
        return;
      }
      const { curPos } = this.pointEditEntityNext[curKey];
      const { curPos: nextPos } = this.pointEditEntityNext[curKey + 1];
      const linePos = [...curPos, ...nextPos];
      const material = this.pathRed ? Cesium.Color.RED : this.setRgbaColor(0xffffc11c);
      const path = this.viewerEntities.add({
        key: curKey,
        type: "path",
        polyline: {
          positions: new this.ClassCbProperty(() => {
            return new this.ClassSetArrayDegress(linePos);
          }, false),
          width: 2,
          material, //: this.setRgbaColor(0xfff1ff11),
          clampToGround: false,
          eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        }
      });

      this.drawLabel(curKey, path, curPos, nextPos);
    },
    drawLabel(curKey, path, curPos, nextPos) {
      const distance = this.getTwoPointsDistance(curPos, nextPos);
      const [curLng, curLat, curAlt] = curPos;
      const [nextLng, nextLat, nextAlt] = nextPos;
      const label = this.viewerEntities.add({
        position: new this.ClassSetDegress(
          (curLng + nextLng) / 2,
          (curLat + nextLat) / 2,
          (curAlt + nextAlt) / 2
        ),
        label: {
          text: distance + "m",
          font: "15px sans-serif",
          fillColor: this.WHITE,
          showBackground: true,
          backgroundColor: this.Cesium.Color.DARKSLATEGRAY,
          verticalOrigin: this.Cesium.VerticalOrigin.BOTTOM,
          pixelOffset: new Cesium.Cartesian2(0, 40),
          eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          clampToGround: false,
          scaleByDistance: new Cesium.NearFarScalar(800, 1, 801, 0),
          // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 500)
        }
      });

      this.$set(this.pointEditEntityNext, curKey, {
        ...this.pointEditEntityNext[curKey],
        label,
        line: path
      });

      this.$set(this.pointEditEntityNext, curKey + 1, {
        ...this.pointEditEntityNext[curKey + 1],
        prevEditEntity: this.pointEditEntityNext[curKey]
      });
    },
    drawLine() {
      const length = this.pointEditEntityNext.length;
      if (length >= 2) {
        this.commonDrawLine(length - 2);
      }
    },
    movePoint(movement) {
      const ray = this.viewer.camera.getPickRay(movement.endPosition);

      // 判断点是否在禁飞限高区
      let nextList = this.pointEditEntityNext.map(item=>item.curPos);
      nextList[this.pointIndex] = this.curPos;
      let [flag, name] = this.settleBanFly(nextList);
      if (flag === "banFly") {
        this.$emit("showBanFlyWarning", `航线经过 ${name} 禁飞区！`);
        if (this.banfly) {
          return;
        }
      } else if (flag === "banFlyHeight") {
        this.$emit("showBanFlyWarning", name);
      } else if (flag === "pass") {
        this.$emit("showBanFlyWarning", "close");
      }

      // 在此处判断拖动过程中是否超过2km
      if (this.pointEditEntityNext.length >= 1) {
        // 航点间距超过2km
        let preDsit = this.pointIndex > 0 ? this.getTwoPointsDistance(this.pointEditEntityNext[this.pointIndex - 1].curPos, this.curPos) : 0;
        let nextDsit = this.pointIndex < this.pointEditEntityNext.length - 1 ? this.getTwoPointsDistance(this.pointEditEntityNext[this.pointIndex + 1].curPos, this.curPos) : 0;
        if (preDsit >= 2000 || nextDsit >= 2000) {
          this.$emit("showTolongWarning", "航点距离超过2km！");
          return;
        } else {
          this.$emit("showTolongWarning", "close");
        }
      }

      this.pointDraged.id.position = new this.ClassCbProperty(() => {
        return this.viewerScene.globe.pick(ray, this.viewerScene);
      }, false);
      this.$set(this.pointEditEntityNext, this.pointIndex, {
        ...this.pointEditEntityNext[this.pointIndex],
        curPos: this.curPos
      });
      this.redrawLine();
      this.getDistance();
    },
    resetPointColor() {
      this.pointEditEntityNext.forEach((item, i) => {
        if (!i) {
          item.point.point.color = this.setRgbaColor(0xff58ca1f);
        } else {
          item.point.point.color = this.WHITE;
        }
      });
    },
    redrawLine() {
      const { line, label, prevEditEntity } = this.pointEditEntityNext[
        this.pointIndex
      ];

      this.commonRemoveLine({ line, label, prevEditEntity });

      if (line && label) {
        this.commonDrawLine(this.pointIndex);
      }

      if (!(line && label) || (line && label && prevEditEntity)) {
        this.commonDrawLine(this.pointIndex - 1);
      }
    },
    commonRemoveLine({ line, label, prevEditEntity }) {
      if (line && label) {
        this.viewerEntities.remove(line);
        this.viewerEntities.remove(label);
        this.$set(this.pointEditEntityNext, this.pointIndex, {
          ...this.pointEditEntityNext[this.pointIndex],
          line: null,
          label: null
        });
      }
      if (prevEditEntity) {
        this.viewerEntities.remove(prevEditEntity.line);
        this.viewerEntities.remove(prevEditEntity.label);
        this.$set(this.pointEditEntityNext, this.pointIndex, {
          ...this.pointEditEntityNext[this.pointIndex],
          prevEditEntity: {
            ...this.pointEditEntityNext[this.pointIndex].prevEditEntity,
            line: null,
            label: null
          }
        });
      }
    },
    removePoint() {
      if (this.pointIndex === null) {
        return;
      }
      if (this.pointIndex === 1 && this.pointEditEntityNext.length > 2) {
        let prePos = this.pointEditEntityNext[this.pointIndex - 1].curPos, 
          nextPos = this.pointEditEntityNext[this.pointIndex + 1].curPos;
        // 禁飞限高区
        let testPos = [prePos, nextPos];
        let [flag, name] = this.settleBanFly(testPos);
        if (flag === "banFly") {
          if (this.banfly) {
            this.$confirm(`删除航点后航线经过 ${name} 禁飞区，请调整航点后再删除`, "警告", {
              confirmButtonText: "确定",
              type: "warning",
            }).then(() => {
              return;
            });
          } else {
            // 删除中间点，距离超过2km，不让删除并做提示
            if (this.getTwoPointsDistance(nextPos, prePos) >= 2000) {
              this.$confirm("删除点后航点距离超过2km，请调整距离后再删除", "警告", {
                confirmButtonText: "确定",
                type: "warning",
              }).then(() => {
                return;
              });
            } else {
              this.removePointExe();
            }
          }
        } else {
          if (flag === "banFlyHeight") {
            this.$emit("showBanFlyWarning", name);
          }
          // 删除中间点，距离超过2km，不让删除并做提示
          if (this.getTwoPointsDistance(nextPos, prePos) >= 2000) {
            this.$confirm("删除点后航点距离超过2km，请调整距离后再删除", "警告", {
              confirmButtonText: "确定",
              type: "warning",
            }).then(() => {
              return;
            });
          } else {
            this.removePointExe();
          }
        }
      } else {
        this.removePointExe();
      }
    },
    removePointExe() {
      const entityLength = this.pointEditEntityNext.length;
      if (!entityLength && typeof this.pointIndex !== Number) {
        return;
      }

      const { line, point, label, prevEditEntity } = this.pointEditEntityNext[
        this.pointIndex
      ];

      this.viewerEntities.remove(point);
      this.commonRemoveLine({ line, label, prevEditEntity });
      this.pointEditEntityNext = this.pointEditEntityNext.filter(
        (item, i) => i !== this.pointIndex
      );

      this.pointEditEntityNext.forEach((item, i) => {
        item.point._key = i + 1;
      });
      if (this.pointEditEntityNext.length > 0) {
        this.pointEditEntityNext[0].point.point.color = this.setRgbaColor(
          0xff58ca1f
        );
      } else {
        this.lineDistanceSum = 0;
      }
      // 删除点也要更新航线信息
      this.getDistance();

      if (
        entityLength >= 2 &&
        this.pointIndex !== 0 &&
        this.pointIndex !== entityLength - 1
      ) {
        this.commonDrawLine(this.pointIndex - 1);
      }

      this.pointIndex = null;
    },
    clearAllPoints() {
      if (!this.pointEditEntityNext.length) return;
      this.pointEditEntityNext.forEach(item => {
        this.viewerEntities.remove(item.point);
        this.viewerEntities.remove(item.line);
        this.viewerEntities.remove(item.label);
      });

      this.pointEditEntityNext = [];
    },
    drawEditLine() {
      this.pointEditEntityNext.forEach((item, i) => {
        this.drawPoint(item.curPos, i);
        if (i !== this.pointEditEntityNext.length - 1) {
          this.commonDrawLine(i);
        }
      });
      viewerLine.flyTo(this.pointEditEntityNext.map(item=>item.point), {
        duration: 1.0
      });
    },
    flyToAirRoute() {
      const posList = this.pointEditEntityNext.length
        ? this.pointEditEntityNext.map(item => item.point)
        : window.nestPosition;
      this.viewer.flyTo(posList, {
        duration: 2,
        offset: {
          heading: Cesium.Math.toRadians(0.0),
          pitch: Cesium.Math.toRadians(-15.0),
          range: this.pointEditEntityNext.length ? null : 800
        }
      });
    },
    transformPos(pos, ellipsoid) {
      const cartesian = this.viewer.camera.pickEllipsoid(pos, ellipsoid);
      if (cartesian) {
        // 将笛卡尔坐标转换为地理坐标
        const cartographic = ellipsoid.cartesianToCartographic(cartesian);
        // 获取相机高度
        this.cameraHeight = Math.ceil(
          this.viewer.camera.positionCartographic.height
        );
        // 将弧度转为度的十进制度表示
        this.longitude = this.Cesium.Math.toDegrees(cartographic.longitude);
        this.latitude = this.Cesium.Math.toDegrees(cartographic.latitude);
        this.curPos = [this.longitude, this.latitude, this.uniformHeight];
      }
    },
    getTwoPointsDistance(curPos, nextPos) {
      const geodesic = new this.Cesium.EllipsoidGeodesic();
      const start = this.Cesium.Cartographic.fromDegrees(...curPos);
      const end = this.Cesium.Cartographic.fromDegrees(...nextPos);
      geodesic.setEndPoints(start, end);
      let L = geodesic.surfaceDistance, H = curPos[2] - nextPos[2];
      return Math.round(Math.sqrt(L * L + H * H));
    },
    // 计算航线长度
    getDistance() {
      // 每次计算航线长度都需要清空lineDistance
      this.lineDistance = 0;
      this.taskLength = 0;
      const curPosAry = this.pointEditEntityNext.map(item => item.curPos);
      const pointList = [
        window.nestPosition,
        ...curPosAry,
        window.nestPosition
      ];
      if (pointList.length < 3) return;
      const geodesic = new this.Cesium.EllipsoidGeodesic();
      // 这里的lineDistance没有考虑机巢到开始和结束的航点的高度差，对此进行修改
      // for (let i = 0; i < pointList.length - 1; i++) {
      //   let start = this.Cesium.Cartographic.fromDegrees(
      //     pointList[i][0],
      //     pointList[i][1],
      //     pointList[i][2]
      //   );
      //   let end = this.Cesium.Cartographic.fromDegrees(
      //     pointList[i + 1][0],
      //     pointList[i + 1][1],
      //     pointList[i + 1][2]
      //   );
      //   geodesic.setEndPoints(start, end);
      //   this.lineDistance += Math.round(geodesic.surfaceDistance);
      // }
      // 任务长度--斜距
      for (let i = 1; i < pointList.length - 2; i++) {
        let start = this.Cesium.Cartographic.fromDegrees(
          pointList[i][0],
          pointList[i][1],
          pointList[i][2]
        );
        let end = this.Cesium.Cartographic.fromDegrees(
          pointList[i + 1][0],
          pointList[i + 1][1],
          pointList[i + 1][2]
        );
        geodesic.setEndPoints(start, end);
        let distance = geodesic.surfaceDistance;
        let height = pointList[i][2]-pointList[i+1][2];
        // this.lineDistance += Math.round(geodesic.surfaceDistance);
        this.taskLength += Math.round(Math.sqrt(distance * distance + height * height));
      }
      // 获取自动飞行的水平距离
      let sumAutoMiles = 0;
      if(this.returnMode==="LINE"){
        let start = this.Cesium.Cartographic.fromDegrees(
          pointList[0][0],
          pointList[0][1], 
          pointList[1][2]
        );
        let end = this.Cesium.Cartographic.fromDegrees(
          pointList[1][0],
          pointList[1][1],
          pointList[1][2]
        );
        geodesic.setEndPoints(start, end);
        sumAutoMiles = geodesic.surfaceDistance;
        start = this.Cesium.Cartographic.fromDegrees(
          pointList[pointList.length-2][0],
          pointList[pointList.length-2][1],
          pointList[pointList.length-2][2]
        );
        end = this.Cesium.Cartographic.fromDegrees(
          pointList[pointList.length-1][0],
          pointList[pointList.length-1][1],
          pointList[pointList.length-2][2]
        );
        geodesic.setEndPoints(start, end);
        sumAutoMiles+=geodesic.surfaceDistance;
      } else {
        let start = this.Cesium.Cartographic.fromDegrees(
          pointList[0][0],
          pointList[0][1], 
          pointList[1][2]
        );
        let end = this.Cesium.Cartographic.fromDegrees(
          pointList[1][0],
          pointList[1][1],
          pointList[1][2]
        );
        geodesic.setEndPoints(start, end);
        // 机巢到第一个航点的水平距离*2+航线的水平距离
        sumAutoMiles = geodesic.surfaceDistance * 2;
        for (let i = 1; i < pointList.length - 2; i++) {
          let start = this.Cesium.Cartographic.fromDegrees(
            pointList[i][0],
            pointList[i][1],
            pointList[i][2]
          );
          let end = this.Cesium.Cartographic.fromDegrees(
            pointList[i + 1][0],
            pointList[i + 1][1],
            pointList[i + 1][2]
          );
          geodesic.setEndPoints(start, end);
          sumAutoMiles += Math.round(geodesic.surfaceDistance);
        }
      }
      this.lineDistance = this.taskLength + sumAutoMiles;
    },
    initCesium() {
      if (window.viewerLine && window.Cesium && !this.viewer && !this.Cesium) {
        this.viewer = window.viewerLine;
        this.Cesium = window.Cesium;
        this.viewerEntities = this.viewer.entities;
        this.viewerScene = this.viewer.scene;

        // 事件监听枚举
        this.LEFT_DOUBLE_CLICK = this.Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK;
        this.MOUSE_MOVE = this.Cesium.ScreenSpaceEventType.MOUSE_MOVE;
        this.WHEEL = this.Cesium.ScreenSpaceEventType.WHEEL;
        this.LEFT_CLICK = this.Cesium.ScreenSpaceEventType.LEFT_CLICK;
        this.RIGHT_DOWN = this.Cesium.ScreenSpaceEventType.RIGHT_DOWN;
        this.LEFT_DOWN = this.Cesium.ScreenSpaceEventType.LEFT_DOWN;
        this.RIGHT_UP = this.Cesium.ScreenSpaceEventType.RIGHT_UP;
        this.LEFT_UP = this.Cesium.ScreenSpaceEventType.LEFT_UP;

        // 颜色枚举
        this.WHITE = this.Cesium.Color.WHITE;

        // 颜色设置函数
        this.setRgbaColor = this.Cesium.Color.fromRgba;

        // 角度设置函数
        this.ClassSetDegress = this.Cesium.Cartesian3.fromDegrees;
        // 设置一组角度设置
        this.ClassSetArrayDegress = this.Cesium.Cartesian3.fromDegreesArrayHeights;
        // 事件回调
        this.ClassCbProperty = this.Cesium.CallbackProperty;

        // Screen事件处理函数
        this.ClassScreenEvent = this.Cesium.ScreenSpaceEventHandler;

        this.handleEvent = new this.ClassScreenEvent(this.viewerScene.canvas);
        this.handleEvent.removeInputAction(this.LEFT_DOUBLE_CLICK);
        this.setEarthMouseEvent();
      }
    },
    // 
    pathToRedOrRecovery(toRed = true) {
      if (toRed) {
        this.pathRed = true;
        this.pointEditEntityNext.forEach(item=>{
          let { line } = item;
          if (line) {
            line.polyline.material = Cesium.Color.RED;
          }
        });
      } else {
        this.pathRed = false;
        this.pointEditEntityNext.forEach(item=>{
          let { line } = item;
          if (line) {
            line.polyline.material = this.setRgbaColor(0xfff1ff11);
          }
        });
      }
    },
    calcWarningTime(time) {
      // console.log("calcWarningTime::", time / 60, this.warningTime);
      if (time / 60 >= this.warningTime) {
        // 航线变红，触发提示
        // this.msgWarning("航线时间过长！");
        this.$emit("showTolongWarning", "航线时间过长，请注意飞行安全！");
        if (!this.outTimeWarning) {
          this.outTimeWarning = true;
          this.pathToRedOrRecovery(true);
        }
      } else {
        // 航线恢复，取消提示
        if (this.outTimeWarning) {
          this.$emit("showTolongWarning", "close");
          this.outTimeWarning = false;
          this.pathToRedOrRecovery(false);
        }
      }
    },
    changeCursor(val=null) {
      // move pointer
      const edom = document.getElementById("earth");
      if (val) {
        edom.style.cursor = val;
      } else {
        edom.style.cursor = "default";
      }
    },
    // 禁飞区限制航线统一处理
    settleBanFly(airLineList) {
      if (this.banFlyAreaList.length === 0) {
        Object.keys(this.fenceStore).forEach(key=>{
          if (this.fenceStore[key].type === "disable") {
            this.banFlyAreaList.push(this.fenceStore[key].buffered);
          }
        });
        // TODO 加入大疆的禁飞区
        const resMap = new Map();
        let res = banFlyData.filter(
          list => !resMap.has(list.name) && resMap.set(list.name, 1)
        );
        //
        if (res.length > 0) {
          for (let i=0; i<res.length; i++) {
            let item = res[i];
            if (this.isAroundNest(item.lng, item.lat)) {
              item.sub_areas && item.sub_areas.forEach(area => {
                if (area.polygon_points) {
                  if (area.height === 0) {
                    //禁飞区
                    // console.log("area.polygon_points:", JSON.stringify(area.polygon_points), turf.polygon(area.polygon_points));
                    this.banFlyAreaList.push(turf.buffer(turf.polygon(area.polygon_points, { name: item.name }), 5/1000, {units: 'kilometers'}));
                  } else {
                    // 限高区
                    this.banFlyAreaList.push(turf.buffer(turf.polygon(area.polygon_points, { name: item.name, limitHeight: area.height }), 5/1000, {units: 'kilometers'}));
                  }
                }
              });
            }
          }
        }
      }
      // console.log("area.polygon_points:", this.banFlyAreaList);
      let polyline = airLineList.length > 1 ? turf.lineString(airLineList) : turf.point(airLineList[0]);
      let maxHeight = airLineList.reduce((prv, cur) => cur[2] > prv ? cur[2] : prv, 0), limHigh = null;
      // console.log("maxheight:", maxHeight);
      for (let i = 0; i < this.banFlyAreaList.length; i++) {
        let ban = this.banFlyAreaList[i];
        if (!turf.booleanDisjoint(polyline, ban)) {
          if (ban.properties.limitHeight) {
            if (maxHeight > ban.properties.limitHeight) {
              limHigh = `当前为限高区，限高${ban.properties.limitHeight}`;
            }
          } else {
            return ["banFly", ban.properties.name];
          }
        }
      }
      if (limHigh) {
        return ["banFlyHeight", limHigh];
      }
      return ["pass"];
    },
    clearBanflyData() {
      this.banFlyAreaList = [];
    },
    isAroundNest(lng, lat) {
      let nest = window.nestPosition, delta = 1;
      if (lng > nest[0] - delta && lng < nest[0] + delta && lat > nest[1] - delta && lat < nest[1] + delta) {
        return true;
      }
      return false;
    },
  }
};
</script>

<style lang="scss" scoped>
.panorama {
  width: 100%;
  height:100%;
  .btn-container-box {
    position: absolute;
    bottom: 0;
    width: 100%;
    height: 0.64rem;
    display: flex;
    justify-content: space-around;
    align-items: center;
  }
  .save-btn {
    width: 45%;
    height: 0.32rem;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #fff;
    font-size: 0.14rem;
    @include bgUrl("../images/", "/save_btn.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    z-index: 9999;
    cursor: pointer;
  }
}
</style>