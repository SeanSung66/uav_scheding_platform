<template>
  <div class="main-list">
    <div class="misstion-list">
      <!-- 标题 -->
      <div
        class="misstion-tip"
        @click.stop="edit = false"
      >
        <i
          class="el-icon-arrow-left left-go"
          @click="goback"
        ></i>
        <span>{{ taskTypeMap.get(taskType) }}</span>
      </div>

      <!-- 任务名称 -->
      <div :class="['misstion-name', { active: edit == true }]">
        <span
          v-show="!edit"
          @click.stop="edit = !edit"
        >{{
          misstionName == "" ? "请输入任务名称" : misstionName
        }}</span>
        <el-input
          ref="nameInput"
          v-show="edit"
          v-model="misstionName"
        ></el-input>
        <img
          :src="require(`./images/${$store.state.themes}/edit.svg`)"
          alt
          class="misstion-w"
          @click.stop="edit = !edit"
        />
      </div>
      <!-- 任务描述 -->
      <div :class="['misstion-description', {active: edit1}]">
        <span
          v-show="!edit1"
          @click.stop="edit1 = !edit1"
        >{{
          description == "" ? "请输入任务描述" : description
        }}</span>
        <el-input
          ref="descriptionInput"
          type="textarea"
          v-show="edit1"
          v-model="description"
          resize="none"
          :autosize="{ minRows: 2, maxRows: 2}"
        ></el-input>
        <img
          :src="require(`./images/${$store.state.themes}/edit.svg`)"
          alt
          class="misstion-w"
          @click.stop="edit1 = !edit1"
        />
      </div>
      <!-- 航线信息展示 -->
      <div
        class="misstion-info"
        @click.stop="
          edit = false;
          edit1 = false;
        "
      >
        <div class="nest-info-item">
          <div class="title">面积</div>
          <div class="info">{{ postData.area }} km²</div>
        </div>
        <div class="nest-info-item">
          <div class="title">航线总长</div>
          <div class="info">{{ postData.predictMiles.toFixed(2) + " " }}m</div>
        </div>
        <div class="nest-info-item">
          <div class="title">预计时间</div>
          <div class="info">
            {{
              (postData.predictMiles / postData.speed / 60).toFixed(2) + " "
            }}min
          </div>
        </div>
        <div class="nest-info-item">
          <div class="title">飞行速度</div>
          <div class="info">{{ postData.speed.toFixed(2) }} m/s</div>
        </div>
      </div>
      <TagSelecter
        :groupData="groupData"
        :defaultTagId="tagId"
        @click="chooseTag"
      />
      <!-- 航线编辑/航点编辑切换 -->
      <div class="setup-name">
        <div class="set-up">航线设置</div>
      </div>
      <MissionName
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
      </MissionName>
      <!-- <SelectorTree
        ref="checkboxtreeLine"
        :tags="tags"
        :typeTreeData="typeTreeData"
      /> -->
      <!-- 无人机型号 -->
      <div class="set-input">
        <span>相机型号</span>
        <!-- <div class="plane-name">
            <span>{{aircraftType}}</span>
          </div> -->
        <!-- <el-select
                    v-model="aircraftType"
                    placeholder="请选择"
                    @change="selectChanged"
                    :popper-append-to-body="false"
                    popper-class="set-select"
                >
                    <el-option
                        class="select-menu"
                        v-for="item in aircraftTypeList"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                    ></el-option>
                </el-select> -->
        <span style="margin-left: 0.1rem; font-size: 0.14rem">{{
                    drones.cameraName
                }}</span>
      </div>
      <!-- 航线设置 -->
      <div
        class="set-line"
        v-if="isactive == 0"
      >
        <div
          v-for="(item, i) in airEditList"
          :key="i"
        >
          <InfoEditor
            v-model="airEditList[i]"
            @change="handleEditChange(item)"
          />
        </div>
      </div>

      <!-- 保存任务 -->
      <div class="btn-container-box">
        <div
          class="save-btn"
          @click="saveTask('perform')"
          v-if="isactive == 0 && $isOperation()"
        >
          <span>保存并执行</span>
        </div>
        <div
          class="save-btn"
          :style="{'width': $isOperation() ? '45%' : '90%'}"
          @click="saveTask('save')"
          v-if="isactive == 0"
        >
          <span>保存</span>
        </div>
      </div>
    </div>
    <div class="mapcotaion">
      <MapUi
        ref="child"
        :nestPositon="nestPositon"
        :drones="drones"
        :pointList="pointList"
        :postDatasL="postDatasL"
        :curPlanMode="planMode"
        @area="refrashArea"
        @length="refrashlength"
      ></MapUi>
    </div>
    <div
      class="mode_container"
      v-if="taskType == 7"
    >
      <ModeChange
        :defaultMode="planMode"
        @click="handleChangeMode"
      >
      </ModeChange>
    </div>
  </div>
</template>

<script>
import TagSelecter from "../air-plan/components/common/tagSelecter";
import MapUi from "./MapUi/index";
import ModeChange from "./mode-change";
import InfoEditor from "../air-plan/components/common/infoEditor";
import MissionName from "../air-plan/components/common/missionName";
import CheckboxSelecter from "../air-plan/components/common/checkboxSelecter";
import { hopRoute } from "../air-plan/components/js/hopRoute";
// import SelectorTree from '../air-plan/components/common/selectorTree.vue';
const taskTypeMap = new Map()
  .set(6, "正射影像")
  .set(7, "倾斜摄影")
  .set(8, "环绕飞行");

export default {
  components: {
    MapUi,
    TagSelecter,
    ModeChange,
    InfoEditor,
    MissionName,
    // SelectorTree,
    CheckboxSelecter
  },
  data() {
    return {
      saveStatus: "save",
      taskTypeMap,
      isclick: 0,
      currPage: null,
      mapInfo: null,
      tagId: null,
      postPointList: null,
      editInfo: null,
      pointList: null,
      nestType: 0,
      groupData: [], //标签列表
      drones: {
        // speed: 15, //最大速度
        // focalLength: 8.8, //焦距
        // sensorWidth: 13.2, //传感器宽度
        // sensorHeight: 8.8, //传感器高度
        // pixelSizeWidth: 2.412 //像素点宽度
      },
      altitude: 0, //起降高度
      sideGap: 0, //旁向距离
      routeGap: 0, //航向距离
      angle: 0, //航线方向
      //无人机信息
      drone: [
        {
          id: 0, //id
          name: "", //型号中文名
          model: "", //型号英文名
          speed: 15, //最大速度
          flightTime: 15,
          focalLength: 8.8, //焦距
          sensorWidth: 13.2, //传感器宽度
          sensorHeight: 8.8, //传感器高度
          pixelSizeWidth: 2.412 //像素点宽度
          //1
        },
        {
          id: 0, //id
          name: "", //型号中文名
          model: "", //型号英文名
          speed: 15, //最大速度
          flightTime: 15,
          focalLength: 8.8, //焦距
          sensorWidth: 13.2, //传感器宽度
          sensorHeight: 8.8, //传感器高度
          pixelSizeWidth: 2.412 //像素点宽度
          //2
        },
        {
          id: 0, //id
          name: "", //型号中文名
          model: "", //型号英文名
          speed: 15, //最大速度
          flightTime: 15,
          focalLength: 8.8, //焦距
          sensorWidth: 13.2, //传感器宽度
          sensorHeight: 8.8, //传感器高度
          pixelSizeWidth: 2.412 //像素点宽度
          //3
        },
        {
          id: 0, //id
          name: "", //型号中文名
          model: "", //型号英文名
          speed: 15, //最大速度
          flightTime: 15,
          focalLength: 3.7, //焦距
          sensorWidth: 6.4, //传感器宽度
          sensorHeight: 4.8, //传感器高度
          pixelSizeWidth: 1.6 //像素点宽度
          //4
        },
        {
          id: 0, //id
          name: "", //型号中文名
          model: "", //型号英文名
          speed: 15, //最大速度
          flightTime: 15,
          focalLength: 5.0, //焦距
          sensorWidth: 6.4, //传感器宽度
          sensorHeight: 4.8, //传感器高度
          pixelSizeWidth: 1.6 //像素点宽度
          //5
        },
        {
          id: 0, //id
          name: "", //型号中文名
          model: "", //型号英文名
          speed: 15, //最大速度
          flightTime: 15,
          focalLength: 5.0, //焦距
          sensorWidth: 6.4, //传感器宽度
          sensorHeight: 4.8, //传感器高度
          pixelSizeWidth: 1.6 //像素点宽度
          //6
        },
        {
          id: 0, //id
          name: "", //型号中文名
          model: "", //型号英文名
          speed: 15, //最大速度
          flightTime: 15,
          focalLength: 5.0, //焦距
          sensorWidth: 6.4, //传感器宽度
          sensorHeight: 4.8, //传感器高度
          pixelSizeWidth: 1.6 //像素点宽度
          //7
        },
        {
          id: 0, //id
          name: "", //型号中文名
          model: "", //型号英文名
          speed: 15, //最大速度
          flightTime: 15,
          focalLength: 5.0, //焦距
          sensorWidth: 6.4, //传感器宽度
          sensorHeight: 4.8, //传感器高度
          pixelSizeWidth: 1.6 //像素点宽度
          //8
        }
      ],
      aircraftType: 1, //飞行器类型
      aircraftTypeList: [
        {
          value: 1,
          label: "PHANTOM_4_CAMERA"
        },
        {
          value: 2,
          label: "PHANTOM_4_Advanced_CAMERA"
        },
        {
          value: 3,
          label: "PHANTOM_4_RRO_CAMERA"
        },
        {
          value: 4,
          label: "PHANTOM_4_PV2_CAMERA"
        }
      ],
      miniaircraftTypeList: [
        {
          value: 5,
          label: "MAVIC_PRO_CAMERA"
        },
        {
          value: 6,
          label: "MAVIC_2_PRO_CAMERA"
        },
        {
          value: 7,
          label: "MAVIC_2_ZOOM_CAMERA"
        },
        {
          value: 8,
          label: "MAVIC_2_ENTERPRISE_DUAL_VISUAL_CAMERA"
        }
      ],
      postDatasL: {
        area: 0, //面积
        speed: 15, //飞行速度
        predictMiles: 0, //预计飞行距离
        predictFlyTime: 0, //预计飞行时间
        routeOverlap: 70, //航向重叠度
        sideOverlap: 60, //旁向重叠度
        takeOffLandAlt: 85, //起降高度
        lineAlt: 75, //航线高度,单位m
        direction: 0, //飞行方向
        rotate90: 0, //旋转90°或者不旋转,单位°
        tiltAngle: -45,
        autoFlightSpeed: 4
      },
      postData: {
        area: 0, //面积
        speed: 15, //飞行速度
        predictMiles: 0, //预计飞行距离
        predictFlyTime: 0, //预计飞行时间
        routeOverlap: 70, //航向重叠度
        sideOverlap: 60, //旁向重叠度
        takeOffLandAlt: 85, //起降高度
        lineAlt: 75, //航线高度,单位m
        direction: 0, //飞行方向
        rotate90: 0, //旋转90°或者不旋转,单位°
        tiltAngle: -45,
        autoFlightSpeed: 4
      },
      map: null,
      actions: `${this.baseUrl}/airLine/import/point/cloud`,
      saveUrl: "/task/save/task/details",
      maplat: null,
      fileList: [],
      headers: {
        Authorization: sessionStorage.getItem("token")
      },

      setupList: ["航线设置"],
      edit: false,
      edit1: false,
      isEditTaskInfo: false,
      isSavingTask: false,
      nest: {}, // 基站信息
      nestId: null, //基站id
      id: null, //任务id
      taskId: null,
      misstionName: "航点任务001", //任务名称
      taskType: null, //任务类型
      pointSize: 0, //面积
      pointCount: 0, //航点数
      predictMiles: 0, //预计飞行距离
      predictFlyTime: 0, //预计飞行时间
      speed: 0, //飞行速度
      airLineMap: null, //航线数据
      startStopAlt: 100, //起降高度
      airAlt: 80, //航线高度
      autoFlightSpeed: 4, //自动飞行速度
      description: "任务描述", //任务描述
      gimbalPitch: -45, //云台俯仰角
      canEditPoint: true,
      isactive: 0, //0：航线编辑 1：航点编辑 2：显示航线动作添加 3：显示航点动作添加
      upHeight: 0, //起降高度
      search_text: "",
      nestPositon: [],
      missionList: null,
      value: "",
      createTaskInfo: null, //创建任务信息
      dialogVisible: false, //航线上传弹框
      showTaskListModal: false, //任务选择弹框
      searchTaskListKeyWords: "", // 任务列表筛选条件
      taskInfo: [], // 分配给当前基站的待执行任务列表
      missionId: null, // 航线id
      getMission: false, //是否获取基站航线
      planMode: 1,
      taskType: 6,

      airEditList: [
        {
          title: "起降高度",
          type: "takeOffLandAlt",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 85,
          unit: "m",
          range: [0, 500]
        },
        {
          title: "往返速度",
          type: "autoFlightSpeed",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 10,
          unit: "m/s",
          range: [1, 15]
        },
        {
          title: "飞行高度",
          type: "lineAlt",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 75,
          unit: "m",
          range: [20, 500]
        },
        {
          title: "飞行方向",
          type: "direction",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 0,
          unit: "°",
          range: [-180, 180]
        },
        {
          title: "倾斜角度",
          type: "tiltAngle",
          show: false,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: -45,
          unit: "°",
          range: [-75, -45]
        },
        {
          title: "航向重叠度",
          type: "routeOverlap",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 50,
          unit: "%",
          range: [50, 90]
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
          range: [50, 90]
        }
      ],

      /**
       * 大疆精灵4系列相机参数
       */
      phantom: {
        cameraName: "Phantom", //相机名称
        speed: 15, //速度
        focalLength: 8.8, //焦距
        sensorWidth: 13.2, //传感器宽
        sensorHeight: 8.8, //传感器高
        pixelSizeWidth: 2.412 //像素大小
      },

      /**
       * 御2系列相机参数
       */
      mavic: {
        cameraName: "Mavic",
        speed: 15, //速度
        focalLength: 5.0,
        sensorWidth: 6.4,
        sensorHeight: 4.8,
        pixelSizeWidth: 1.6
      },
      byname: "暂无",
      checkboxOptions: JSON.parse(localStorage.getItem("taskCheckedList")),
      // tags:[],
      // typeTreeData: JSON.parse(localStorage.getItem('taskCheckedList')).map(item=>{
      //   return {
      //     label: item.name,
      //     id: item.id
      //   }
      // }),
      photoPropList: []
    };
  },
  watch: {
    edit(value) {
      if (value) {
        setTimeout(() => {
          this.$refs.nameInput.select();
        }, 100);
      }
    },
    edit1(value) {
      if (value) {
        setTimeout(() => {
          this.$refs.descriptionInput.select();
        }, 100);
      }
    }
  },
  methods: {
    handelPonitNameChange(val) {
      this.byname = val;
    },
    handleCheckedChange(val) {
      this.photoPropList = val;
    },
    handleEditChange(item) {
      this.postDatasL[item.type] = item.value;
      this.postData[item.type] = item.value;
    },
    handleChangeMode(item) {
      this.planMode = item;
    },
    // 筛选标签
    chooseTag(value) {
      this.tagId = value.id;
      console.log("this.submitObj.tagId: ", this.tagId);
    },
    // 获取标签列表
    getGroupList(id) {
      let current = JSON.parse(sessionStorage.getItem("createTaskInfo"));
      this.groupData = [];
      this.$post("/sysTag/listSysTagBy", {
        nestId: id,
        unitId: current.unitId === -1 ? undefined : current.unitId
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
              var value1 = a[property];
              var value2 = b[property];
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
    refrashArea(data) {
      this.postData.area = Number(data);
    },
    refrashlength(data) {
      this.postData.predictMiles = Number(data);
    },
    postchane(data) {
      data = Number(data);
      this.postDatasL = this.postData;
    },
    // selectChanged() {
    //     for (let i = 0; i < this.aircraftTypeList.length; i++) {
    //         if (this.aircraftTypeList[i].label.substr(0, 7) == "PHANTOM") {
    //             this.drones = this.phantom;
    //         } else if (
    //             this.aircraftTypeList[i].label.substr(0, 5) == "MAVIC"
    //         ) {
    //             this.drones = this.mavic;
    //         }
    //     }
    //     // this.drones = this.drone[this.aircraftType];
    // },
    // 任务信息修改
    // 任务信息
    searchTask() {
      this.search_start = !this.search_start;
    },
    canbe_show(name) {
      if (this.search_text != "") {
        if (name.search(this.search_text) != -1) {
          return true;
        } else {
          return false;
        }
      } else {
        return true;
      }
    },
    //切换任务管理
    goback() {
      console.log(JSON.parse(sessionStorage.getItem("createTaskInfo")));
      this.$router.push({
        name: "air-plan",
        params: {
          nestId: this.$route.params.createTaskInfo
            ? this.$route.params.createTaskInfo.nestId
            : JSON.parse(sessionStorage.getItem("createTaskInfo")).nestId
        }
      });
    },
    //处理参数（-）
    decrease(type) {},
    //处理参数（+）
    increase(type) {},
    //高度progress失焦事件
    changebur() {
      if (this.upHeight > 100) {
        this.upHeight = 100;
      } else if (isNaN(this.upHeight) == true) {
        this.upHeight = 0;
      }
    },
    //文本输入切换
    editchange() {
      if (this.edit == true) {
        this.edit = false;
      }
    },
    saveTask(value) {
      this.saveStatus = value;
      if (this.taskType == 6) {
        this.getPoints();
      } else {
        this.getPoints(5);
      }
    },
    getPoints(tag = 1, planMode = 1, points = [], slopePhotoExtraList = []) {
      // console.log(tag, planMode, points);
      this.planMode = planMode;
      setTimeout(() => {
        let point = this.$refs.child.post_point();
        console.log(point);
        let list = [];
        point.forEach(item => {
          item = {
            location: {
              lat: item.lat,
              lng: item.lng,
              alt: this.postData.lineAlt
            }
          };
          list.push(item);
        });
        points.push(list);
        slopePhotoExtraList.push({
          pointCount: Number(point.length),
          photoCount: Number(
            (this.postData.predictMiles / this.postData.speed / 2).toFixed(0)
          ),
          predictMiles: Number(this.postData.predictMiles.toFixed(2)),
          predictFlyTime: Number(
            (this.postData.predictMiles / this.postData.speed).toFixed(2)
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
      this.postPointList = this.$refs.child.getPointList();
      let center = this.$refs.child.getCenters();
      console.log(this.postPointList);
      let res = {
        mode: this.taskType == 6 ? "ORTHOPHOTO" : "SLOPEPHOTO",
        mapConfigs: {
          //地图绘制参数
          points: [
            //地图点
            {
              location: {
                lat: 23.010101001, //纬度
                lng: 113.00020202, //经度
                alt: 60 //高度
              }
            }
          ]
        },
        lineConfigs: {}
      };
      if (this.taskType == 6) {
        // res.lineConfigs.ORTHOPHOTO.rotate90 = "fasle"
        res.lineConfigs.ORTHOPHOTO = {
          //对应正射影像模式的设置项
          resolution: 0, //分辨率,单位cm
          speed: 15, //速度,单位m/s
          sideOverlap: this.postData.sideOverlap, //旁向重叠度
          routeOverlap: this.postData.routeOverlap, //航向重叠度
          rotate90: "false", //旋转90°或者不旋转,单位°
          lineAlt: this.postData.lineAlt, //航线高度,单位m
          takeOffLandAlt: this.postData.takeOffLandAlt, //起降航高,单位m
          surveyDatumAlt: 0, //测绘基准面高度,单位m
          shootPhotoTimeInterval: 2,
          centerPositon: {
            lat: center[1],
            lng: center[0]
          },
          pointList: this.postPointList,
          direction: this.postData.direction,
          autoFlightSpeed: this.postData.autoFlightSpeed,
          aircraftType: this.aircraftType,
          byname: this.byname === "暂无" ? "" : this.byname,
          photoPropList: this.photoPropList
        };
        res.mapConfigs.points = points;
      } else {
        // res.lineConfigs.ORTHOPHOTO.tiltAngle = 45
        res.lineConfigs.SLOPEPHOTO = {
          //对应正射影像模式的设置项
          resolution: 0, //分辨率,单位cm
          speed: 15, //速度,单位m/s
          sideOverlap: this.postData.sideOverlap, //旁向重叠度
          routeOverlap: this.postData.routeOverlap, //航向重叠度
          tiltAngle: this.postData.tiltAngle,
          lineAlt: this.postData.lineAlt, //航线高度,单位m
          takeOffLandAlt: this.postData.takeOffLandAlt, //起降航高,单位m
          surveyDatumAlt: 0, //测绘基准面高度,单位m
          shootPhotoTimeInterval: 2,
          centerPositon: {
            lat: center[1],
            lng: center[0]
          },
          pointList: this.postPointList,
          direction: this.postData.direction,
          aircraftType: this.aircraftType,
          autoFlightSpeed: this.postData.autoFlightSpeed,
          byname: this.byname === "暂无" ? "" : this.byname,
          photoPropList: this.photoPropList
        };
        res.mapConfigs.points = points;
      }
      // console.log("save res", res);
      let current = JSON.parse(sessionStorage.getItem("createTaskInfo"));
      let data = {
        mold: this.mold,
        unitId: current.unitId,
        nestId: current.nestId,
        taskId: this.taskId,
        tagId: this.tagId,
        taskName: this.misstionName,
        taskType: this.taskType,
        description: this.description,
        area: this.area,
        pointCount: slopePhotoExtraList[0].pointCount,
        predictMiles: slopePhotoExtraList[0].predictMiles,
        predictFlyTime: slopePhotoExtraList[0].predictFlyTime,
        photoCount: slopePhotoExtraList[0].photoCount,
        unifyAirLineJson: JSON.stringify(res),
        autoFlightSpeed: this.postData.autoFlightSpeed,
        speed: this.speed,
        airLineType: 1,
        takeOffLandAlt: this.postData.takeOffLandAlt
      };
      data.multiMissionExtraList = slopePhotoExtraList;
      // if (this.taskType == 7) {
      //     data.slopePhotoExtraList = slopePhotoExtraList;
      // }
      this.$post("task/save/or/update/unify/task", data).then(res => {
        console.log("res: ", res);
        if (res.code == 20000) {
          this.msgSuccess(res.msg);
          if (this.saveStatus == "perform") {
            this.$router.push(hopRoute(this.nest, res.param.taskId));
          } else {
            this.goback();
          }
        } else {
          this.$message.error(res.msg);
        }
      });
    },
    //成功消息
    msgSuccess(msg) {
      this.$message({
        message: msg,
        type: "success",
        duration: 2000
      });
    },
    //警告消息
    msgWarning(msg) {
      this.$message({
        message: msg,
        type: "warning",
        duration: 3000
      });
    },
    //错误消息
    msgError(msg) {
      this.$message({
        message: msg,
        type: "error",
        duration: 3000
      });
    },
    getLineInfo(id) {
      sessionStorage.removeItem("pointList");
      sessionStorage.removeItem("nestPosition");
      this.$get(`task/find/unify/task/detail/${id}`).then(res => {
        console.log(res);
        if (res.code == 20000) {
          this.editInfo = res.param.unifyTaskDto;
          this.taskType = this.editInfo.taskType;
          let Json = "";
          if (this.taskType == 6) {
            Json = JSON.parse(this.editInfo.unifyAirLineJson).lineConfigs
              .ORTHOPHOTO;
          } else {
            Json = JSON.parse(this.editInfo.unifyAirLineJson).lineConfigs
              .SLOPEPHOTO;
            this.$set(this.airEditList[4], "show", true);
          }
          this.nestPositon = [Json.centerPositon.lat, Json.centerPositon.lng];
          console.log(this.nestPositon);
          sessionStorage.setItem(
            "nestPosition",
            JSON.stringify(this.nestPositon)
          );
          console.log(JSON.parse(this.editInfo.unifyAirLineJson));
          if (this.taskType == 6) {
            let ORTHOPHOTO = JSON.parse(this.editInfo.unifyAirLineJson)
              .lineConfigs.ORTHOPHOTO;
            this.pointList = ORTHOPHOTO.pointList;
            this.byname = ORTHOPHOTO.byname || "暂无";
            this.photoPropList = ORTHOPHOTO.photoPropList;
          } else {
            let SLOPEPHOTO = JSON.parse(this.editInfo.unifyAirLineJson)
              .lineConfigs.SLOPEPHOTO;
            this.pointList = SLOPEPHOTO.pointList;
            this.byname = SLOPEPHOTO.byname || "暂无";
            this.photoPropList = SLOPEPHOTO.photoPropList;
          }
          sessionStorage.setItem("pointList", JSON.stringify(this.pointList));
          this.taskId = this.editInfo.taskId;
          this.misstionName = this.editInfo.taskName;
          this.description = this.editInfo.description;
          this.aircraftType = Json.aircraftType;
          this.tagId = this.editInfo.tagId ? this.editInfo.tagId : null;
          this.postData.resolution = Json.resolution;
          this.postData.shootPhotoTimeInterval = Json.shootPhotoTimeInterval;
          this.postData.speed = Json.speed;
          this.postData.surveyDatumAlt = Json.surveyDatumAlt;
          this.postData.autoFlightSpeed = Json.autoFlightSpeed;

          // this.postData.takeOffLandAlt = Json.takeOffLandAlt;
          // this.postData.lineAlt = Json.lineAlt;
          // this.pstData.direction = Json.direction;
          // this.pstData.tiltAngle = Json.tiltAngle;
          // this.postData.routeOverlap = Json.routeOverlap;
          // this.postData.sideOverlap = Json.sideOverlap;

          this.$set(this.airEditList[0], "value", Json.takeOffLandAlt);
          this.$set(this.airEditList[1], "value", Json.autoFlightSpeed);
          this.$set(this.airEditList[2], "value", Json.lineAlt);
          this.$set(this.airEditList[3], "value", Json.direction);
          this.$set(this.airEditList[4], "value", Json.tiltAngle);
          this.$set(this.airEditList[5], "value", Json.routeOverlap);
          this.$set(this.airEditList[6], "value", Json.sideOverlap);
        }
      });
    }
  },
  created() {
    let mold = -1; 
    if (this.$route.params && this.$route.params.mold !== undefined) {
      mold = this.$route.params.mold;
      sessionStorage.setItem("qmold", mold);
    } else {
      mold = Number(sessionStorage.getItem("qmold"));
    }
    this.mold = mold;
    if (mold === 0) {
      this.$get(
        `/aircraft/get/camera/param/${
          JSON.parse(sessionStorage.getItem("createTaskInfo")).nestId
        }`
      ).then(({ code, param, msg }) => {
        if (code === 20000) {
          this.drones = {
            ...param,
            speed: 15
          };
        } else {
          this.$message.error(msg);
        }
      });
    } else {
      this.$get(
        `/aircraft/get/camera/param/app/${
          JSON.parse(sessionStorage.getItem("createTaskInfo")).nestId
        }`
      ).then(({ code, param, msg }) => {
        if (code === 20000) {
          this.drones = {
            ...param,
            speed: 15
          };
        } else {
          this.$message.error(msg);
        }
      });
    }
  },
  mounted() {
    if (sessionStorage.getItem("search") != null) {
      this.getLineInfo(sessionStorage.getItem("search"));
    } else {
      this.nestPositon = this.$route.params.poistion;
    }
    this.nestType = this.$route.params.nestType;
    this.nest = this.$route.params.nest;
    this.getGroupList(
      JSON.parse(sessionStorage.getItem("createTaskInfo")).nestId
    );
    this.misstionName = JSON.parse(
      sessionStorage.getItem("createTaskInfo")
    ).name;
    this.taskType = JSON.parse(
      sessionStorage.getItem("createTaskInfo")
    ).taskType;
    if (this.taskType == 7) {
      this.$set(this.airEditList[4], "show", true);
    }
    // if (this.nestType == 1 || this.nestType == 5) {
    //     this.aircraftType = 5;
    //     this.drones = this.mavic;
    //     this.aircraftTypeList = this.miniaircraftTypeList;
    // }
  }
};
</script>

<style lang="scss" scoped>
.tag-select {
  @include borderSolidTop(1px, "op2MainColor");
}
::-webkit-scrollbar {
  display: none;
}
.main-list {
  display: flex;
  height: 100%;
  // padding-top: .64rem!important;
}
//总列表
.misstion-list {
  // overflow: auto;
  width: 18%;
  padding-top: 0.64rem !important;
  height: 100%;
  position: relative;
  @include borderSolid(1px, "op2MainColor");
  box-sizing: border-box;
  background: rgba(5, 29, 40, 1);
  .set-input {
    padding: 0.16rem;
    span {
      font-size: 0.15rem;
      font-family: Microsoft YaHei;
      font-weight: 300;
      line-height: 20px;
      color: rgba(255, 255, 255, 1);
    }
  }
  .action-container {
    // height: 100%;
    height: calc(100% - 3.64rem);
    // height: calc(100% - 0.64rem);
    //航点动作列表
    .action-add {
      overflow: auto;
      // margin-bottom: 1.92rem;
      .action-list {
        // padding: 0.16rem;
        // padding-bottom: 0.5rem;
        box-sizing: border-box;
        .action-item {
          padding: 0.16rem;
          @include borderSolidBottom(1px, "op3MainColor");
          background: rgba(4, 24, 34, 1);
          .tab-title {
            display: flex;
            height: 0.4rem;
            font-size: 0.14rem;
            cursor: pointer;
            justify-content: space-between;
            align-items: center;
          }
        }
      }
      &.air {
        height: calc(100% - 2.35rem);
      }
      &.point {
        height: calc(100% - 2.93rem);
      }
    }
    //航点动作按钮
    .action-tab {
      position: absolute;
      bottom: 0;
      width: 100%;
      height: 1.92rem;
      // padding: 0.16rem;
      margin: 0 auto;
      display: inline-block;
      z-index: 9999;
      @include borderSolidTop(1px, "op2MainColor");
      background: rgba(5, 29, 40, 1);
      .btn-inline {
        display: flex;
        .action-btn {
          margin: 0.16rem;
          // width: 1.6rem;
          width: 50%;
          height: 0.32rem;
          cursor: pointer;
          display: flex;
          @include borderSolid(1px, "op2MainColor");
          opacity: 1;
          align-items: center;
          padding-left: 0.1rem;
          padding-right: 0.1rem;
          @include backgroundColor("mainColor");
          border-radius: 2px;

          box-sizing: border-box;
          justify-content: center;
          position: relative;

          .btn-inner {
            width: 100%;
            height: 100%;
            display: flex;
            span {
              overflow: hidden;
              display: inline-block;
              margin-top: auto;
              margin-bottom: auto;
              width: 85%;
              font-family: Microsoft YaHei;
              font-weight: 400;
              font-size: 0.14rem;
              color: rgba(5, 29, 40, 1);
            }
            p {
              margin-right: -0.1rem;
              margin-top: auto;
              margin-bottom: auto;
              font-size: 0.25rem;
              font-weight: 600;
              color: rgb(54, 61, 63);
            }
          }
          &.disabled {
            color: rgba(5, 29, 40, 0.8);
            @include borderSolid(1px, "op2MainColor");
            @include backgroundColor("op8MainColor");
            cursor: context-menu;
          }
        }
        .action-btn:hover {
          @include backgroundColor("op8MainColor");
        }
      }
    }
  }

  //任务列表标题
  .misstion-tip {
    height: 0.4rem;
    display: flex;
    position: relative;
    padding: 0 0.16rem;
    align-items: center;
    @include borderSolidBottom(1px, "op2MainColor");
    justify-content: space-between;
    @include backgroundColor("op04MainColor");
    .left-go {
      cursor: pointer;
      position: absolute;
      top: 50%;
      transform: translate(-50%, -50%);
      @include fontColor("mainColor");
    }
    img {
      width: 0.2rem;
      height: 0.2rem;
    }
    span {
      margin-left: 0.3rem;
      height: 0.19rem;
      text-align: center;
      font-size: 0.16rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      line-height: 0.19rem;
      color: rgba(255, 255, 255, 0.8);
      opacity: 1;
    }
  }
  .setup-name {
    display: flex;
    height: 0.4rem;
    cursor: pointer;
    // @include borderSolidBottom(1px, "op2MainColor");
    // @include borderSolidTop(1px, "op2MainColor");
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
  .misstion-name {
    display: flex;
    height: 0.4rem;
    cursor: pointer;
    @include borderSolidBottom(1px, "op2MainColor");
    @include borderSolidTop(1px, "op2MainColor");
    margin-top: 0.16rem;
    padding: 0 0.16rem;
    justify-content: space-between;
    align-items: center;
    &.active {
      @include borderSolid(1px, "op2MainColor");
    }
    span {
      height: 0.19rem;
      text-align: center;
      font-size: 0.16rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      line-height: 0.19rem;
      color: rgba(255, 255, 255, 0.8);
      opacity: 1;
    }
    .misstion-w {
      width: 0.16rem;
      height: 0.16rem;
    }
    .set-up {
      width: 50%;
      height: 100%;
      display: flex;
      align-items: center;
      font-size: 0.15rem;
      position: relative;
      color: rgba(255, 255, 255, 0.6);
      font-family: Microsoft YaHei;
      font-weight: 300;
      text-align: center;
      justify-content: center;
      &.active::after {
        content: "";
        position: absolute;
        bottom: 0;
        width: 80%;
        height: 0.02rem;
        @include backgroundColor("mainColor");
      }
      &.active {
        @include fontColor("op8MainColor");
      }
    }
    .switch-btn {
      width: 0.2rem;
      height: 0.2rem;
    }
  }
  .misstion-description {
    display: flex;
    height: 0.64rem;
    cursor: pointer;
    @include borderSolidBottom(1px, "op2MainColor");
    // @include borderSolidTop(1px, "op2MainColor");
    // margin-top: 0.16rem;
    padding: 0 0.16rem;
    justify-content: space-between;
    align-items: center;
    &.active {
      @include borderSolid(1px, "op2MainColor");
    }
    span {
      height: 0.42rem;
      margin-top: 0.11rem;
      margin-bottom: 0.11rem;
      overflow: auto;
      // text-align: center;
      font-size: 0.14rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      line-height: 0.21rem;
      color: rgba(255, 255, 255, 0.8);
      opacity: 1;
    }
    .misstion-w {
      width: 0.16rem;
      height: 0.16rem;
    }
    .set-up {
      width: 50%;
      height: 100%;
      display: flex;
      align-items: center;
      font-size: 0.15rem;
      position: relative;
      color: rgba(255, 255, 255, 0.6);
      font-family: Microsoft YaHei;
      font-weight: 300;
      text-align: center;
      justify-content: center;
      &.active::after {
        content: "";
        position: absolute;
        bottom: 0;
        width: 80%;
        height: 0.02rem;
        @include backgroundColor("mainColor");
      }
      &.active {
        color: rgba(119, 187, 182, 0.8);
      }
    }
    /deep/.el-textarea {
      height: 0.32rem;
      .el-textarea__inner {
        font-family: Microsoft YaHei;
        text-align: left;
        color: #fff;
        font-size: 0.14rem;
        height: 0.32rem;
        border-radius: 0px;
        border: none;
        line-height: normal;
        background: none;
        @include borderColor("op6MainColor");
      }
    }
  }
  .btn-container-box {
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
    @include bgUrl("./images/", "/save_btn.png");
    background-repeat: no-repeat;
    background-position: 0 0;
    background-size: 100% 100%;
    z-index: 9999;
    cursor: pointer;
  }
  .upload-btn {
    margin: 0.16rem;
    height: 0.32rem;
    cursor: pointer;
    display: flex;
    @include borderSolid(1px, "op2MainColor");
    opacity: 1;
    align-items: center;
    @include backgroundColor("mainColor");
    border-radius: 2px;

    box-sizing: border-box;
    justify-content: center;
    position: relative;

    span {
      text-align: center;
      font-family: Microsoft YaHei;
      font-weight: 400;
      font-size: 0.15rem;
      color: rgba(5, 29, 40, 1);
    }
  }
  .upload-btn:hover {
    @include backgroundColor("op8MainColor");
  }

  .choose-item:hover {
    @include borderSolid(1px, "mainColor");
    @include backgroundColor("op1MainColor");
  }
}
.mapcotaion {
  position: absolute;
  top: .64rem;
  right: 0;
  width: 82%;
  height: calc(100% - 0.64rem);
  z-index: 999;
}
.mode_container {
  position: absolute;
  bottom: 0.32rem;
  right: calc(41% - 1.48rem);
  width: 2.96rem;
  z-index: 999;
}
.leaflet-container {
  width: 100%;
}
//航线上传弹框
/deep/.importModel {
  margin-top: 30vh !important;
  .el-dialog__header {
    padding: 0.1rem 0.2rem 0.1rem;
  }
  .el-dialog__body {
    padding: 0.3rem 0.2rem;
    color: #606266;
    font-size: 0.14rem;
    word-break: break-all;
  }
  .el-dialog__footer {
    padding: 0.1rem 0.2rem 0.2rem;
    text-align: right;
    box-sizing: border-box;
  }
  .el-button {
    font-size: 0.14rem;
    line-height: 0.1rem;
    background: none;
    margin-right: 0.1rem;
    @include borderSolid(1px, "op2MainColor");
  }
  span {
    @include fontColor("op8MainColor");
  }
  .model-title {
    display: flex;
    align-items: center;
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    // color: rgba(255,255,255,1);
    img {
      margin-right: 0.1rem;
      width: 0.2rem;
    }
  }
  .stopTop {
    display: flex;
    align-items: center;
    margin-left: 0.3rem;
    margin-bottom: 0.1rem;
    img {
      margin-right: 0.1rem;
      width: 0.2rem;
    }
    span {
      color: rgba(255, 255, 255, 1);
    }
  }
  .stopcenter {
    margin-left: 0.6rem;
    span {
      color: rgba(255, 255, 255, 0.6);
    }
  }
  .el-upload-list__item:hover {
    @include backgroundColor("op1MainColor");
  }
  .el-upload-list__item-name {
    @include fontColor("op8MainColor");
  }
}
// 任务列表弹框
/deep/.chooseModal {
  width: 6.4rem !important;
  background: rgba(5, 29, 40, 1);
  @include borderSolid(1px, "op2MainColor");
  margin-top: 15vh !important;
  margin-bottom: 0;
  font-family: Microsoft YaHei;
  .model-title {
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    color: rgba(255, 255, 255, 0.8);
  }
  .el-scrollbar__wrap {
    overflow-x: hidden;
    margin-right: -0.25rem !important;
  }
  .el-dialog__headerbtn {
    font-size: 0.16rem;
    height: 0.4rem;
    top: 0;
  }
  .el-dialog__header {
    padding: 0.1rem 0.2rem 0.1rem;
    @include borderSolidBottom(1px, "op3MainColor");
  }
  .el-dialog__body {
    // padding: 0.3rem 0.24rem;
    padding: 0.16rem 0;
  }
  .el-form-item {
    margin-bottom: 0.25rem;
    // .el-button {
    //   float: right;
    //   font-size: 0.14rem;
    //   line-height: 0.1rem;
    //   background: none;
    //   margin-left: 0.1rem;
    //   @include fontColor("op6MainColor");
    //   @include borderSolid(1px, "op2MainColor");
    // }
    .input-container {
      padding: 0 0.24rem;
      .el-input {
        font-size: 0.14rem;
        // margin: 0 0.24rem;
        img {
          width: 0.16rem;
          margin-right: 0.08rem;
        }
        .el-input__inner {
          background: none;
          border-radius: 0;
          color: rgba(255, 255, 255, 0.8);
          @include borderSolid(1px, "op2MainColor");
        }
        .el-input__inner:focus {
          color: rgba(255, 255, 255, 0.9);
          @include borderSolid(1px, "op2MainColor");
        }
      }
    }

    .list-container {
      height: 5.4rem;
      .top {
        height: 0.8rem;
        padding: 0 0.24rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        .left {
          flex: 1;
          height: 0.8rem;
          margin-right: 0.12rem;
          .title {
            font-size: 0.16rem;
            font-weight: 400;
            line-height: 0.16rem;
            margin-top: 0.16rem;
            color: #fff;
          }
          .remarks {
            font-size: 0.14rem;
            margin-bottom: 0.16rem;
            color: rgba(255, 255, 255, 0.6);
            font-weight: 400;
          }
        }
        .right {
          width: 1rem;
          text-align: right;
          .select-task-btn {
            display: inline-block;
            width: 0.88rem;
            text-align: center;
            height: 0.32rem;
            line-height: 0.32rem;
            @include borderSolid(1px, "op2MainColor");
            border-radius: 0.04rem;
            @include fontColor("mainColor");
            cursor: pointer;
            user-select: none;
          }
          .select-task-btn:hover {
            @include borderSolid(1px, "op8MainColor");
            @include backgroundColor("op1MainColor");
          }
        }
      }
      .top:hover {
        @include backgroundColor("op05MainColor");
      }
    }
  }
}
// 航线动作弹框
/deep/.addAiractionModal {
  width: 6.4rem !important;
  height: 7.24rem !important;
  background: rgba(5, 29, 40, 1);
  @include borderSolid(1px, "op2MainColor");
  margin-top: 15vh !important;
  margin-bottom: 0;
  font-family: Microsoft YaHei;
  .el-dialog__headerbtn {
    font-size: 0.16rem;
    height: 0.4rem;
    top: 0;
  }
  .el-dialog__header {
    padding: 0.1rem 0.2rem 0.1rem;
    @include borderSolidBottom(1px, "op3MainColor");
    background: rgb(5, 29, 40);
  }
  .el-dialog__body {
    // padding: 0.3rem 0.24rem;
    padding: 0;
  }
  .model-title {
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    color: rgba(255, 255, 255, 0.8);
  }
  .el-form-item {
    margin: 0;
    //航点动作按钮
    .action-tab {
      width: 6.16rem;
      height: 0.96rem;
      padding: 0.08rem 0.16rem;
      display: inline-block;
      @include borderSolidBottom(1px, "op2MainColor");
      @include backgroundColor("op04MainColor");
      .btn-inline {
        display: flex;
        .action-btn {
          margin: 0.08rem;
          width: 1.36rem;
          height: 0.32rem;
          cursor: pointer;
          display: flex;
          @include borderSolid(1px, "op2MainColor");
          opacity: 1;
          align-items: center;
          padding: 0 0.08rem;
          border-radius: 2px;

          box-sizing: border-box;
          justify-content: center;
          position: relative;

          .btn-inner {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            span {
              width: 1.04rem;
              text-align: center;
              font-family: Microsoft YaHei;
              font-weight: 400;
              font-size: 0.14rem;
              @include fontColor("mainColor");
            }
            img {
              width: 0.16rem;
              height: 0.16rem;
              margin-top: auto;
              margin-bottom: auto;
            }
          }
          &.disabled {
            color: rgba(5, 29, 40, 0.8);
            @include borderSolid(1px, "op2MainColor");
            @include backgroundColor("op1MainColor");
            cursor: context-menu;
          }
        }
        .action-btn:hover {
          @include backgroundColor("op1MainColor");
        }
      }
    }
    //航点动作列表
    .action-add {
      overflow: auto;
      height: 5.04rem;
      .action-list {
        box-sizing: border-box;
        .action-item {
          padding: 0.16rem;
          @include borderSolidBottom(1px, "op3MainColor");
          .tab-title {
            display: flex;
            font-size: 0.14rem;
            cursor: pointer;
            justify-content: space-between;
            align-items: center;
            img {
              width: 0.2rem;
              height: 0.2rem;
            }
            .middle {
              width: 4.8rem;
              .input {
                height: 0.4rem;
                display: flex;
                align-items: center;
                justify-content: center;
                .tab {
                  color: #ffffff;
                  margin-right: 0.08rem;
                }
                .pro-input {
                  width: 0.64rem;
                  height: 0.2rem;
                  font-size: 0.14rem;
                  text-align: center;
                  @include fontColor("mainColor");
                  @include borderSolid(1px, "op2MainColor");
                  background: none;
                  border-radius: 2px;
                }
                .unit {
                  @include fontColor("mainColor");
                }
              }
              .slider {
                margin-bottom: 0.16rem;
                /deep/.el-slider {
                  width: 4.32rem;
                  height: 0.04rem;
                  display: flex;
                  align-items: center;
                  .el-slider__runway {
                    height: 4px;
                    margin: 0 0;
                  }
                  .el-slider__button {
                    width: 0.14rem;
                    height: 0.14rem;
                    margin-top: -0.04rem;
                    background: rgba(255, 255, 255, 1);
                    @include borderSolid(1px, "mainColor");
                    border-radius: 50%;
                  }
                  .el-slider__bar {
                    height: 4px;
                    @include backgroundColor("mainColor");
                    opacity: 1;
                  }
                  .el-slider__button-wrapper {
                    width: 0.14rem;
                    height: 0.14rem;
                    top: -6px;
                  }
                }
                .pro-txt {
                  margin-bottom: 0.1rem;
                  font-size: 0.15rem;
                  font-family: Microsoft YaHei;
                  font-weight: 300;
                  line-height: 20px;
                  color: rgba(255, 255, 255, 1);
                  .pro-txt-value {
                    float: right;
                  }
                }
                .pro-input {
                  width: 0.48rem;
                  margin-right: 0.1rem;
                  text-align: center;
                  @include borderSolid(1px, "op2MainColor");
                  background: transparent;
                  @include fontColor("mainColor");
                  border-radius: 2px;
                }
                .pro-div {
                  display: flex;
                  align-items: center;
                  justify-content: space-between;
                  .pro-btn {
                    cursor: pointer;
                    width: 0.16rem;
                    height: 0.16rem;
                    @include backgroundColor("op2MainColor");
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 2px;
                    font-size: 0.16rem;
                    span {
                      font-weight: 400;
                      text-align: center;
                      @include fontColor("mainColor");
                    }
                  }
                }
              }
            }
          }
        }
        .action-item:hover {
          @include backgroundColor("op01MainColor");
        }
      }
    }
    .bottom {
      height: 0.64rem;
      width: 6.4rem;
      @include borderSolidTop(1px, "op2MainColor");
      .btn {
        display: flex;
        float: right;
        height: 100%;
        font-size: 0.14rem;
        .btn-item-left {
          cursor: pointer;
          width: 0.88rem;
          height: 0.32rem;
          @include fontColor("mainColor");
          @include borderSolid(1px, "op2MainColor");
          border-radius: 2px;
          margin-top: auto;
          margin-bottom: auto;
          margin-right: 0.16rem;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          span {
            margin: 0 auto;
            vertical-align: middle;
          }
        }
        .btn-item-left:hover {
          @include backgroundColor("op1MainColor");
        }
        .btn-item-right {
          cursor: pointer;
          width: 0.88rem;
          height: 0.32rem;
          color: #051d28;
          @include backgroundColor("mainColor");
          @include borderSolid(1px, "op2MainColor");
          border-radius: 2px;
          margin-top: auto;
          margin-bottom: auto;
          margin-right: 0.24rem;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          span {
            margin: 0 auto;
            vertical-align: middle;
          }
        }
        .btn-item-right:hover {
          @include backgroundColor("op9MainColor");
        }
      }
    }
  }
}
//进度条
.set-progress {
  margin-bottom: 0.16rem;
  span {
    color: white;
  }
  /deep/.el-slider {
    width: 1.44rem;
    display: flex;

    align-items: center;
    .el-slider__runway {
      height: 4px;
      margin: 0 0;
    }
    .el-slider__button {
      width: 0.14rem;
      height: 0.14rem;
      background: rgba(255, 255, 255, 1);
      @include borderSolid(1px, "mainColor");
      border-radius: 50%;
      opacity: 1;
    }
    .el-slider__bar {
      height: 4px;
      @include backgroundColor("mainColor");
      opacity: 1;
    }
    .el-slider__button-wrapper {
      width: 0.14rem;
      height: 0.14rem;
      top: -6px;
    }
  }
  .pro-txt {
    margin-bottom: 0.1rem;
    font-size: 0.15rem;
    font-family: Microsoft YaHei;
    font-weight: 300;
    line-height: 20px;
    color: rgba(255, 255, 255, 1);
    .pro-txt-value {
      float: right;
    }
  }
  .pro-input {
    width: 0.48rem;
    margin-right: 0.1rem;
    text-align: center;
    @include borderSolid(1px, "op2MainColor");
    background: transparent;
    @include fontColor("mainColor");
    border-radius: 2px;
  }
  .pro-div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .pro-btn {
      cursor: pointer;
      width: 0.2rem;
      height: 0.2rem;
      @include backgroundColor("op2MainColor");
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 2px;
      font-size: 0.16rem;
      span {
        font-weight: 400;
        text-align: center;
        @include fontColor("mainColor");
      }
    }
  }
}
//选择器
.set-input {
  /deep/.set-select {
    position: absolute;
    z-index: 1001;
    border-radius: 2px;
    background: rgba(5, 29, 40, 1);
    @include borderSolid(1px, "op2MainColor");
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    box-sizing: border-box;
    margin-top: 0.1rem;
    margin-left: -0.025rem;
    .popper__arrow {
      display: none;
    }
  }
  /deep/ .el-select-dropdown__item {
    color: rgba(255, 255, 255, 0.6);
    &.hover {
      background: none;
    }
    &.selected {
      @include fontColor("op8MainColor");
    }
  }
  /deep/ .el-select-dropdown__item:hover {
    @include backgroundColor("op1MainColor");
  }
}
//航线设置
/deep/ .el-select .el-input .el-select__caret {
  cursor: pointer;
  @include fontColor("mainColor");
}
.set-line {
  // @include borderSolidBottom(1px, "op2MainColor");
  // height: calc(100% - 4.28rem);

  height: calc(100% - 6.8rem);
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
.misstion-info {
  margin-bottom: 0.1rem;
  overflow: hidden;
  .nest-info-item {
    float: left;
    width: 1.2rem;
    height: 0.5rem;
    padding: 0.16rem 0rem 0rem 0.32rem;
    .info {
      font-size: 0.18rem;
      color: #fff;
      margin-bottom: 0.04rem;
    }
    .title {
      margin-bottom: 0.05rem;
      font-size: 0.14rem;
      color: rgba(255, 255, 255, 0.6);
    }
  }
}
.fade-enter-active {
  transition: opacity 0.5s;
}
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}
.fades-enter-active {
  transition: opacity 0.5s;
}
.fades-leave-active {
  transition: opacity 0.2s;
}
.fades-enter, .fades-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}
</style>
