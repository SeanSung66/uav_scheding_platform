<template>
  <div class="main-list">
    <div class="misstion-list">
      <!-- 标题 -->
      <div class="misstion-tip" @click.stop="edit = false">
        <i class="el-icon-arrow-left left-go" @click="goback"></i>
        <span>线状巡视</span>
      </div>
      <!-- 任务名称 -->
      <div :class="['misstion-name', {active: edit==true}]">
        <span v-show="!edit" @click.stop="edit = !edit">{{taskName}}</span>
        <el-input
          ref="nameInput"
          v-show="edit"
          v-model="taskName"
          ></el-input>
        <img
          :src="require('./images/' + $store.state.themes + '/' +(this.edit==true? 'edit' : 'editon')+'.svg')"
          alt
          class="misstion-w"
          @click.stop="edit = !edit"
        />
      </div>
       <!-- 任务描述 -->
      <div :class="['misstion-description', {active: edit1 == true}]">
        <span v-show="!edit1" @click.stop="edit1 = !edit1">{{description}}</span>
        <el-input
          ref="descriptionInput"
          type="textarea"
          v-show="edit1"
          v-model="description"
          resize="none"
          :autosize="{ minRows: 2, maxRows: 2}"
          ></el-input>
        <img
          :src="require('./images/' + $store.state.themes + '/' +(this.edit1==true? 'edit' : 'editon')+'.svg')"
          alt
          class="misstion-w"
          @click.stop="edit1 = !edit1"
        />
      </div>
      <!-- 标签选择 -->
      <TagSelecter
        :groupData="groupData"
        :defaultTagId="defaultTagId"
        @click="chooseTag"
      />
      <!-- 航线信息展示 -->
      <div class="misstion-info" @click.stop="edit = false; edit1 = false">
        <div class="nest-info-item" v-if="mold===0">
          <div class="title">航线总长</div>
          <div class="info">{{(predictMiles).toFixed(2) + ' '}}m</div>
        </div>
        <div class="nest-info-item">
          <div class="title">任务长度</div>
          <div class="info">{{(taskLength).toFixed(2) + ' '}}m</div>
        </div>
        <div class="nest-info-item"  v-if="mold===0">
          <div class="title">{{quickPatrol ? "往返长度(参考)" : "往返长度"}}</div>
          <div class="info">{{(wangFanLength).toFixed(2) + ' '}}m</div>
        </div>
        <div class="nest-info-item">
          <div class="title">航点数量</div>
          <div class="info">{{pointNum}}</div>
        </div>
        <div class="nest-info-item">
          <div class="title">预计时间</div>
          <div class="info">{{(predictFlyTime/60).toFixed(2) + ' '}}min</div>
        </div>
        <div class="nest-info-item" v-if='taskMode !== "VIDEO_CAPTURE"'>
          <div class="title">预计拍照数</div>
          <div class="info">{{ photoCount }}</div>
        </div>
        <div class="nest-info-item" v-else>
          <div class="title">预计视频时间</div>
          <div class="info">{{ videoTime }} min</div>
        </div>
      </div>
      <!-- 航线编辑/航点编辑切换 -->
      <div class="misstion-name">
        <div
          v-for="(item,i) in setupList"
          :key="i"
          class="set-up"
          :class="{'active':isactive==i || isactive==i+2}"
          @click="changeEditMode(i)"
        >{{item}}</div>
      </div>
      <div :style="{ marginBottom: '10px' }">
        <SelectorTree
          ref="checkboxtreeLine"
          :tags="tags"
          :typeTreeData="typeTreeData"
        />
      </div>
      
      <!-- 航线设置 -->
      <div class="set-line" v-if="isactive==0">
        <!-- <MissionName
            :missionName="byname"
            @change="handelPonitNameChange"
        >
            <CheckboxSelecter
                :isShowBorder="false"
                :checkboxOptions="checkboxOptions"
                :checkboxChecked="photoPropList
                "
                @handleCheckedChange="
                    (val) =>
                        handleCheckedChange(val)
                "
            >
            </CheckboxSelecter>
        </MissionName> -->
        <div class="set-input">
          <!-- <span>相机型号：{{drones.cameraName || "未知"}}</span> -->
          <AircarftCameraName 
            :mold="mold"
            :drones="drones"
            :nestId="editNestId"
          />
        </div>
        <!-- 模式切换 -->
        <div class="mode-choose" style="marginTop: 0.16rem;">
          <span>任务模式</span>
          <div class="choose-btn">
            <div :class="['choose-item', 'left', {active: taskMode == 'VIDEO_CAPTURE'}]" @click="changeTaskMode('VIDEO_CAPTURE')">
              <span>视频拍摄</span>
            </div>
            <div :class="['choose-item', 'right', {active: taskMode == 'CAMERA_TIMER'}]" @click="changeTaskMode('CAMERA_TIMER')">
              <span>定时拍照</span>
            </div>
          </div>
        </div>
        <div class="mode-choose">
          <span>返航模式</span>
          <div class="choose-btn">
            <div :class="['choose-item', 'left', {active: returnMode == 'LINE'}]" @click="changeMode('LINE')">
              <span>直线返航</span>
            </div>
            <div :class="['choose-item', 'right', {active: returnMode == 'ORIGINAL'}]" @click="changeMode('ORIGINAL')">
              <span>原路返航</span>
            </div>
          </div>
        </div>

        <div class="set-input" v-if="taskMode == 'VIDEO_CAPTURE'">
          <span>起飞录制</span>
          <el-switch
            v-model="takeOffRecord"
            :active-color="activeColor"
            inactive-color="#ff4949"
            >
          </el-switch>
        </div>

        <!-- 编辑项列表 -->
        <div style="padding: 0 0.16rem" v-for="(item, i) in airEditList" :key="i">
          <InfoEditor
            v-model="airEditList[i]"
            @change="handleChange(item)"
          />
        </div>
      </div>


      <!-- 航点设置 -->
      <div class="set-point" v-if="isactive == 1 && this.pointNum != 0">
        <!-- 航点切换 -->
        <div class="misstion-name">
          <img
            src='./images/left.png'
            class="switch-btn"
            @click="switchPoint('last')"
          />
          <span>航点{{' ' + pointId}}</span>
          <!-- <el-input v-show="edit" v-model="taskName"></el-input> -->
          <img
            src='./images/right.png'
            class="switch-btn"
            @click="switchPoint('next')"
          />
        </div>

        <!-- 航点编辑 -->
        <div class="info-container">
          <!-- 航点高度 -->
          <div class="set-progress" v-if="pointAlt != null">
            <div class="pro-txt">
              <span>航点高度</span>
              <!-- <span class="pro-txt-value" v-if="airAltMode == 'SAME_ALT'">{{lineAlt + ' '}}m</span> -->
              <span class="pro-txt-value" v-if="airEditList[0].selectValue == 'SAME_ALT'">{{(airEditList[0].value).toFixed(2) + ' '}}m</span>
            </div>
            <div class="pro-div" v-if="airEditList[0].selectValue == 'WAYPOINT_ALT'">
              <div class="pro-btn" @click="changePointAlt('decrease')"><span>-</span></div>
              <el-slider
                v-model="pointAlt"
                :show-tooltip="false"
                :debounce="1000"
                :max="498"
                @input="handlePointAlt"
              >
              </el-slider>
              <div class="pro-btn" @click="changePointAlt('increase')"><span>+</span></div>
              <div>
                <input
                  v-model="pointAlt"
                  max="500"
                  maxlength="3"
                  @blur="pointAlt = pointAlt < 10 ? 10 :Number(pointAlt)"
                  class="pro-input"
                />
                <span>m</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="set-point" v-if="isactive == 1 && this.pointNum == 0">
        <div class="tips">暂无航点</div>
      </div>

      <!-- 保存任务按钮 -->      
      <!-- 保存任务 -->
      <div class="btn-container-box">
        <div class="save-btn" @click="saveTask('perform')" v-if="isactive==0 && $isOperation() && !quickPatrol  && mold===0">
          <span>保存并执行</span>
        </div>
        <div class="save-btn" :style="{'width': $isOperation() && !quickPatrol && mold===0 ? '45%' : '90%'}" @click="handleSaveTask('save')" v-if="isactive==0">
          <span>保存</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import TagSelecter from './common/tagSelecter.vue'
import InfoEditor from './common/infoEditor.vue'
import MissionName from "./common/missionName";
import CheckboxSelecter from "./common/checkboxSelecter";
import { hopRoute } from './js/hopRoute'
import SelectorTree from './common/selectorTree.vue';
import AircarftCameraName from './common/aircraftCameraName';

export default {
  data() {
    return {
      groupData: [],//标签列表
      tagId: null,//标签id
      defaultTagId: null,

      // lineConfigs相关参数
      taskMode: 'VIDEO_CAPTURE', //任务模式 'VIDEO_CAPTURE'：视频拍摄， 'CAMERA_TIMER'：定时拍照
      returnMode: 'LINE', //返航模式 'LINE'：直线返航, 'ORIGINAL'： 原路返航
      resolution: 0,//分辨率
      takeOffRecord: false,//起飞录制
      lineAlt: 75,//航线高度,单位m
      takeOffLandAlt: 85,//起降航高,单位m
      gimbalPitch: -45,//云台角度,单位°
      speed: 15,//飞行速度,单位m/s
      routeOverlap: 75,//航向重叠度
      heading: 99,//机头朝向
      oldSpeed: 15,

      // 任务信息
      nestId: null,//基站id
      taskId: null,//任务id
      taskName: "线状飞行任务001",//任务名称
      description: '任务描述',//任务描述
      taskType: null,//任务类型
      airLineType: 1,//航线类型

      pointCount: 0,//航点数
      predictMiles: 0,//预计飞行距离
      predictFlyTime: 0,//预计飞行时间
      // photoCount: 0,//拍照点数

      createTaskInfo: null,//创建任务信息
      editAirRouteInfo: [],//航线详细数据，用于航点设置

      pointId: 1,//当前航点编号
      pointNum: 0,//航点数量
      pointAlt: null,//航点高度
      currPointList: [],//航点坐标列表

      setupList: ["航线设置", "航点设置"],
      airAltMode: 'SAME_ALT',//航线高度设置模式
      isactive: 0,//0：航线编辑 1：航点编辑 2：显示航线动作添加 3：显示航点动作添加
      // 航线编辑列表
      airEditList: [
        {
          title: '航线高度',
          type: 'lineAlt',
          show: true,
          haveSelect: true,
          haveSlider: true,
          disabled: false,
          option: [
            {
              value: 'SAME_ALT',
              label: '统一高度',
              disabled: false
            },{
              value: 'WAYPOINT_ALT',
              label: '航点设置',
              disabled: false
            }
          ],
          selectValue: 'WAYPOINT_ALT',
          value: 75,
          unit: 'm',
          range: [5, 498],
        },{
          title: '起降高度',
          type: 'takeOffLandAlt',
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 85,
          unit: 'm',
          range: [6, 500],
        },{
          title: '云台角度',
          type: 'gimbalPitch',
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: -45,
          unit: '°',
          range: [-90, 0],
        },{
          title: '飞行速度',
          type: 'speed',
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 15,
          unit: 'm/s',
          range: [1, 15],
        },
        {
          title: '往返速度',
          type: 'autoFlightSpeed',
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 15,
          unit: 'm/s',
          range: [1, 15],
        },{
          title: '航向重叠度',
          type: 'routeOverlap',
          show: false,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 10,
          unit: '%',
          range: [0, 90],
        },{
          title: '机头朝向',
          type: 'heading',
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 0,
          unit: '°',
          range: [-180, 180],
          step: 1,
        }
      ],
      typeTreeData: JSON.parse(localStorage.getItem('taskCheckedList')).map(item=>{
        return {
          label: item.name,
          id: item.id
        }
      }),
      tags:[],
      edit: false,
      edit1: false,
      isEditTaskInfo: false,
      isSavingTask: false,
      canEditPoint: true,
      byname: '暂无',
      checkboxOptions: JSON.parse(localStorage.getItem('taskCheckedList')),
      photoPropList: [],
      activeColor: this.$store.state.themes == 'blue' ? "#1CC1FF" : "#10FFF2",
      outTimeWarning: false,
      shootPhotoTimeInterval: 2,
      MIN_SHOOT_TIME_INTERVAL: 2,
      updateShoot: true
    };
  },
  computed:{
    wangFanLength(){ //原路返航时修改predictMiles
      return this.predictMiles - this.taskLength
    },
    warningTime() {
      return (this.drones.deltaTime || 31) * 0.44;
    },
    airFlyTime() {
      // this.photoCount = Math.floor((this.taskLength / this.speed + this.editAirRouteInfo.length * 3) / this.shootPhotoTimeInterval);
      return this.taskLength / this.speed + this.editAirRouteInfo.length * 3;
    },
    photoCount() {
      return Math.floor(this.airFlyTime / this.shootPhotoTimeInterval);
    },
    videoTime() {
      return this.takeOffRecord ? (this.predictFlyTime / 60).toFixed(2) : (this.airFlyTime / 60).toFixed(2);
    }
  },
  props: {
    mold: Number,
    editTaskInfo: Object,
    editNestId: Number,
    unitId: Number,
    createInfo: Object,
    pointNumEdit: Number,
    currPointListEdit: Array,
    lineTakeOffLandAltLength: Number,
    taskLength:Number, // 航线长度，斜距， earth中计算
    editInfo: Array,
    pointIndex: Number,
    nest: Object,
    quickPatrol: {
      type: Boolean,
      default: false,
    },
    drones: {
      type: Object,
      default: () => {
        return {
          focalLength: 8.8,
          cameraName: "未知",
          sensorWidth: 13.2,
          sensorHeight: 8.8,
          pixelSizeWidth: 2.412,
          deltaTime: 30,
          speed: 15,
          autoFlyLength: 0,
        }
      }
    },
  },
  components: {
    TagSelecter,
    InfoEditor,
    MissionName,
    SelectorTree,
    CheckboxSelecter,
    AircarftCameraName,
  },
  watch: {
    // airEditList(value) {
    //   console.log(value);
    // },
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
    },
    // // 任务信息编辑
    // editTaskInfo(value) {
    //   this.isEditTaskInfo = true;
    //   this.handleEditTaskInfo(value);
    // },
    // editNestId(value) {
    //   this.nestId = value;
    //   console.log('nestId', value);
    // },
    // 新建任务
    // createInfo(value) {
    //   console.log(value);
    //   this.handleCreateInfo(value);
    // },
    pointNumEdit(value) {
      this.pointNum = value;
    },
    currPointListEdit(value) {
      this.currPointList = value
    },
    lineTakeOffLandAltLength(value) {
      // 在清除所有航线点时， 将predictMiles重置为0,
      if(value===0){
        this.predictMiles=0;
      }
      this.$nextTick(()=>{
        this.getFlyTime(value, this.speed);
      })
    },
    editInfo(value) {
      this.handleEditInfo(value);
    },
    pointIndex(value) {
      // this.isactive = 1;
      this.pointId = value;
      this.handlePointInfo(value - 1);
    },
    lineAlt(value) {
      for (let i = 0; i < this.pointNum; i++) {
        this.$emit('pointAlt', i+1, value)
      }
      this.$emit('dafaultAlt', value)
    },
    takeOffLandAlt(){
      this.$emit("takeOffLandAlt", this.takeOffLandAlt)
    },
    nest(val) {
      this.nestId = val.id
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
  methods: {
    handelPonitNameChange(val) {
        this.byname = val;
    },
    handleCheckedChange(val, i) {
        this.photoPropList = val;
    },
    // 获取标签列表
    getGroupList(id) {
      this.groupData = [];
      function compare(property){
        return function(a, b){
            let value1 = a[property];
            let value2 = b[property];
            return value1 - value2;
        }
      }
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
            })
          });
          this.groupData = this.groupData.sort(compare('seq'));
          this.groupData.splice(0, 0, {name: '不添加标签', id: null})
        }
      })
    },
    // 筛选标签
    chooseTag(value) {
      this.tagId = value.id;
    },
    // 任务信息修改
    handleEditTaskInfo(info) {

      this.taskName = info.taskName;
      info.description.length == 0 ? this.description = '任务描述' : this.description = info.description;

      this.nestId = info.nestId;
      this.taskId = info.taskId;
      this.tagId = info.tagId;
      this.defaultTagId = info.tagId;
      this.airLineType = info.airLineType;
      this.taskType = info.taskType;

      // this.photoCount = info.photoCount;
      this.pointNum = info.pointCount;
      this.shootPhotoTimeInterval = info.shootPhotoTimeInterval || 2;
      // this.predictFlyTime = info.predictFlyTime;
      this.predictMiles = info.predictMiles;

      let unifyAirLineJson = eval('('+info.unifyAirLineJson+')');
      let linear = unifyAirLineJson.lineConfigs.LINEAR;
      let points = unifyAirLineJson.mapConfigs.points;

      this.byname = linear.byname || '暂无';
      this.photoPropList = linear.photoPropList;
      
      this.$refs.checkboxtreeLine.loadDefaultTags(this.photoPropList);

      this.updateShoot = false;
      this.oldSpeed = linear.speed;
      this.speed = linear.speed;
      this.airEditList[0].value = linear.lineAlt;
      this.airEditList[1].value = linear.takeOffLandAlt;
      this.airEditList[2].value = linear.gimbalPitch;
      this.airEditList[3].value = Number(linear.speed.toFixed(0));
      this.airEditList[4].value = linear.autoFlightSpeed;
      this.airEditList[5].value = Number((linear.routeOverlap*100).toFixed(0));
      this.airEditList[6].value = linear.heading;
      // this.taskMode = linear.taskMode;
      this.changeTaskMode(linear.taskMode);
      this.returnMode = linear.returnMode;
      this.takeOffRecord = linear.takeOffRecord;

      this.handleAirroute(points, true);
      setTimeout(() => {
        this.updateShoot = true;
      }, 100);
    },
    //清除航点时重置数据
    clearEditPoint() {
      // this.photoCount = 0;
      this.pointNum = 0;
      this.predictFlyTime = 0;
      this.pointId = 1;
      this.editAirRouteInfo = [];
      this.airActionList = [];
      this.pointActionList = [
        { id: 0, num: 0, children: [] },
      ];
    },
    //切换任务管理
    goback() {
      this.$emit('showPlan', true)
    },
    // 切换任务模式
    changeTaskMode(mode) {
      if (this.taskMode == mode) return;
      this.taskMode = mode;
      if (mode == 'VIDEO_CAPTURE') {
        // this.airEditList[3].disabled = false;
        // this.airEditList[3].value = this.oldSpeed;
        // this.airEditList[3].range = [0, 15];
        this.airEditList[5].show = false;
      } else if (mode == 'CAMERA_TIMER') {
        // this.airEditList[3].disabled = true;
        // this.oldSpeed = this.airEditList[3].value;
        // this.airEditList[3].value = 15;
        // this.airEditList[3].range = [15, 15];
        this.airEditList[5].show = true;
      }
      this.$emit('changeTaskMode', mode);
      // this.getFlyTime(this.lineTakeOffLandAltLength, this.speed)
    },

    // infoEditor响应处理
    handleChange(item) {
      this[item.type] = item.value;
      if (item.selectValue == 'SAME_ALT') {
        for (let i = 0; i < this.pointNum; i++) {
          this.$emit('pointAlt', i+1, this.airEditList[0].value)
        }
        this.$emit("dafaultAlt", item.value);
        this.editAirRouteInfo.forEach(item => {
          // console.log(item, this.airEditList[0].value);
          item.wayPointAltitude = this.airEditList[0].value
          // console.log('-', item);
        });
        this.pointAlt = this.airEditList[0].value;
        // console.log(this.editAirRouteInfo);
        this.airEditList[0].disabled = false;
        this.airEditList[0].haveSlider = true;
      }else if (item.selectValue == 'WAYPOINT_ALT') {
        this.editAirRouteInfo.forEach((item, i) => {
          this.$emit('pointAlt', i+1, item.wayPointAltitude)
        });
        this.airEditList[0].disabled = true;
        this.airEditList[0].haveSlider = false;
      }
      if (item.type == 'lineAlt') {
        // item.value == 500 ? this.airEditList[1].range[0] = 500 : this.airEditList[1].range[0] = item.value + 1;
        item.value == 500 ? this.$set(this.airEditList[1].range, 0, 500) : this.$set(this.airEditList[1].range, 0, item.value + 1);
        this.airEditList[1].value > 500 ? 500 : this.airEditList[1].value;
      }
      if(item.type === "speed"){
        this.getFlyTime(this.lineTakeOffLandAltLength, this.speed);
        this.getRouteOverlapBySpeed();
      }
      if(item.type === "takeOffLandAlt"){
        this.getFlyTime(this.lineTakeOffLandAltLength, this.speed)
      }
      if(item.type === "autoFlightSpeed"){
        this.getFlyTime(this.lineTakeOffLandAltLength, this.speed)
      }
      if (item.type == 'routeOverlap') {
        if (this.updateShoot) {
          let shootTime = this.calcShootTime();
          // console.log("shootPhotoTimeInterval:", shootTime);
          this.shootPhotoTimeInterval = shootTime; // Math.floor(shootTime);
        }
      }
    },
    // 航向重叠度重新计算拍照间隔时间
    calcShootTime() {
        let routeOverlap = this.airEditList[5].value;
        let speed = (1.0 - routeOverlap / 100) * (this.lineAlt) * this.drones.sensorHeight
            / this.drones.focalLength / this.MIN_SHOOT_TIME_INTERVAL;
        // 速度更变
        this.speed = speed > 15 ? 15 : speed;
        if (Number(speed.toFixed(0)) !== this.airEditList[3].value) {
          this.airEditList[3].value = Number(speed.toFixed(0));
        }
        // this.getFlyTime(this.lineTakeOffLandAltLength, this.speed);
        if (speed > 15) {
          return (1.0 -  routeOverlap / 100) * (this.lineAlt) * this.drones.sensorHeight / this.drones.focalLength / 15;
        } else {
          return this.MIN_SHOOT_TIME_INTERVAL;
        }
    },
    // 速度变化重新计算重叠度
    getRouteOverlapBySpeed() {
      let rolp = 1 - (this.drones.focalLength * this.MIN_SHOOT_TIME_INTERVAL * this.speed) / (this.lineAlt * this.drones.sensorHeight);
      rolp = Math.floor(rolp * 100);
      if (this.airEditList[5].value > rolp) {
        this.airEditList[5].value = rolp;
        this.shootPhotoTimeInterval = this.MIN_SHOOT_TIME_INTERVAL;
      }
    },
    
    //切换航点
    switchPoint(action) {
      // pointAlt:航点高度
      // pointSpeed:航点速度
      // pointGimbalPitch:航点云台俯仰角
      if(action == 'last') {
        this.pointId == 1 ? this.pointId = this.pointNum : this.pointId--;
      }else if(action == 'next') {
        this.pointId == this.pointNum ? this.pointId = 1 : this.pointId++;
      }
      this.handlePointInfo(this.pointId - 1);
      this.$emit('pointId', this.pointId)
    },
    handlePointInfo(i) {
      // console.log(this.editAirRouteInfo);
      this.pointAlt = this.editAirRouteInfo[i].wayPointAltitude;
    },
    //创建任务信息
    handleCreateInfo(value) {
      this.createTaskInfo = value;
      this.taskName = value.name;
      this.nestId = value.nestId;
      this.taskType = value.taskType;
    },
    // 处理航线编辑信息
    // 添加po
    handleEditInfo(value) {
      if (!value[0]) {
        this.editAirRouteInfo.splice(value[1], 1);
        if (this.editAirRouteInfo.length <= 1) {
          this.predictMiles = 0;
          this.predictFlyTime = 0;
        }
        if (this.editAirRouteInfo.length == 0) {
          this.predictMiles = 0;
          this.predictFlyTime = 0;
          // this.photoCount = 0;
        }
        this.pointAlt = this.editAirRouteInfo.length != 0 ? this.editAirRouteInfo[0].wayPointAltitude : 0;
      } else if(value[3] == "move") {
        this.editAirRouteInfo[value[1]].wayPointLatitude = value[2][1];
        this.editAirRouteInfo[value[1]].wayPointLongitude = value[2][0];
      } else {
        this.editAirRouteInfo.splice(value[1], 1, {
          wayPointAltitude: this.lineAlt,
          wayPointLatitude: value[2][1],
          wayPointLongitude: value[2][0],
        });

        this.pointAlt = this.editAirRouteInfo[this.pointId - 1].wayPointAltitude;
      }
      this.getFlyTime(this.lineTakeOffLandAltLength, this.speed);
      
    },

    handlePointAlt() {
      this.pointAlt = this.pointAlt < 10 ? 10 : this.pointAlt;
      this.editAirRouteInfo[this.pointId - 1].wayPointAltitude = this.pointAlt;
      this.$emit('pointAlt', this.pointId, this.pointAlt)
    },
    changeEditMode(i) {
      this.isactive = i;
      if (i === 1 && this.editAirRouteInfo.length > 0) {
        this.pointAlt = this.editAirRouteInfo[this.pointId - 1].wayPointAltitude;
        this.$emit('pointAlt', this.pointId, this.pointAlt);
      }
    },

    changePointAlt(type) {
      if (type == 'decrease') {
        this.pointAlt = this.pointAlt < 10 ? 10 : this.pointAlt - 1;
      }else {
        this.pointAlt = this.pointAlt > 500 ? 500 : this.pointAlt + 1;
      }
      this.$emit('pointAlt', this.pointId, this.pointAlt)
    },
    //文本输入切换
    editchange() {
      if (this.edit == true) {
        this.edit = false;
      }
    },
    changeMode(type){
      this.returnMode = type
      this.getFlyTime(this.lineTakeOffLandAltLength, this.speed)
    },
    //处理任务编辑航线信息
    handleAirroute(points, flyTo=false) {
      let airPointList = [];
      this.editAirRouteInfo = [];
      
      points.forEach(item => {
        this.editAirRouteInfo.push({
          wayPointAltitude: item.location.alt,
          wayPointLatitude: item.location.lat,
          wayPointLongitude: item.location.lng,
        });
        airPointList.push([
          item.location.lng,
          item.location.lat,
          item.location.alt,
        ])
      });
      this.handlePointInfo(1);
      this.$emit('airPointList', airPointList, flyTo)
    },
    async airLineTest(potData, i, len) {
      if (i < len) {
        let cur = [...potData[i - 1], ...potData[i]];
        let flag = await this.$parent.$refs.earth.crossTestByExtractHeight(cur);
        if (flag !== false) {
          this.savetxt += `${i-1}-${i},`;
        }
        // console.log("async airLineTest", this.savetxt);
        await this.airLineTest(potData, i+1, len);
      }
    },

    //保存任务信息
    async handleSaveTask(value) {
      if(this.editAirRouteInfo.length==0){
        this.msgWarning('至少选择一个航点保存')
        return 
      }
      if (this.airEditList[1].value - this.editAirRouteInfo[0].wayPointAltitude < 1) {
        this.msgWarning('起降航高至少比第一个航点高1米')
        return
      }
      // if (this.quickPatrol) {
      //   this.$emit('onsave')
      // } else {
      //   this.saveTask(value)
      // }

      // 航线检测
      if (!this.$parent.is3D) {
        this.$parent.handleSceneMode();
      }
      let saveTest = "", potData = this.editAirRouteInfo.map(item=>{
        return [item.wayPointLongitude, item.wayPointLatitude, item.wayPointAltitude];
      });
      potData.unshift([nestPosition[0], nestPosition[1], potData[0][2]]);
      
      this.savetxt = "";
      await this.airLineTest(potData, 1, potData.length);
      saveTest = this.savetxt;
      if (saveTest !== "") {
        saveTest = saveTest.slice(0, saveTest.length - 1);
        // this.$message.error(`航点${saveTest}与地形、模型检测有交点，请调整航点高度`, { duration: 6000 });
        this.$message({
          message: `航点${saveTest}与地形检测有交点，请调整航点高度`, 
          type: "error",
          duration: 6000 
        });
        return;
      }
      // 航线检测完成

      if (this.outTimeWarning) {
        // 超出时间的任务，保存时二次确认
        // console.log("二次确认弹框");
        this.$confirm("当前航线飞行时间预计超出续航时间，确定保存或执行任务？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          if (this.quickPatrol) {
            this.$emit('onsave');
          } else {
            this.saveTask(value);
          }
        });
      } else {
        if (this.quickPatrol) {
          this.$emit('onsave');
        } else {
          this.saveTask(value);
        }
      }
    },
    async saveTask(value = 'save') {
      if(this.editAirRouteInfo.length==0){
        this.msgWarning('至少选择一个航点保存')
        return 
      }
      if (this.airEditList[1].value - this.editAirRouteInfo[0].wayPointAltitude < 1) {
        this.msgWarning('起降航高至少比第一个航点高1米')
        return
      }
      this.isSavingTask = true;
      let points = [];
      // let edite = this.editAirRouteInfo;
      // debugger;
      this.editAirRouteInfo.forEach(item => {
        points.push({
          location: {
            lat: item.wayPointLatitude,
            lng: item.wayPointLongitude,
            alt: item.wayPointAltitude
          },
          towerIcon: false,//是否显示杆塔图标
          cirlclePoint: false,//是否是圆形航线的点
        })
      });
      let linear = {
        byname: this.byname === '暂无' ? '' : this.byname,
        photoPropList: this.photoPropList,
        taskMode: this.taskMode,
        returnMode: this.returnMode,
        resolution: this.resolution,
        takeOffRecord: this.takeOffRecord,
        lineAlt: this.airEditList[0].value,
        takeOffLandAlt: this.airEditList[1].value,
        gimbalPitch: this.airEditList[2].value,
        speed: this.speed, // this.airEditList[3].value,
        autoFlightSpeed: this.airEditList[4].value,
        routeOverlap: this.airEditList[5].value/100,
        heading: this.airEditList[6].value,
        shootPhotoTimeInterval: this.taskMode == 'VIDEO_CAPTURE' ? 0 : this.shootPhotoTimeInterval
      };
      let unifyAirLineJson = {
        mode: 'LINEAR',
        mapConfigs: {
          points: points
        },
        lineConfigs: {
          LINEAR: linear
        }        
      };

      let res = await this.$post('/task/save/or/update/unify/task', {
        mold: this.mold,
        unitId: this.unitId,
        nestId: this.nestId,
        taskId: this.taskId,
        tagId: this.tagId,
        taskName: this.taskName,
        taskType: this.taskType,
        description: this.description,
        pointCount: this.pointNum,
        predictMiles: this.predictMiles,
        predictFlyTime: this.predictFlyTime,
        photoCount: this.photoCount,
        unifyAirLineJson: JSON.stringify(unifyAirLineJson),
        speed: this.speed, //  this.airEditList[3].value,
        autoFlightSpeed: this.airEditList[4].value,
        airLineType: this.airLineType,
        takeOffLandAlt: this.airEditList[1].value
      });
      
      this.isSavingTask = false;
      if(res.code != 20000) {
        this.msgError(res.msg);
      } else {
        this.msgSuccess('保存成功！');
        if(value == 'perform'){
          this.$router.push(hopRoute(this.nest,res.param.taskId))
        }else{
          this.takeOffLandAlt = 0
          this.$emit("takeOffLandAlt", this.takeOffLandAlt)
          this.goback();
        }
      }
      return res
    },
    
    //计算飞行时间(单位s)
    getFlyTime(distance, speed) {
      // distance -> this.lineTakeOffLandAltLength(上升到起降高度+水平移动到点1上方+点1上方(起降高度)到点1+航线, 两点之间全是斜距, earth中计算
      if(!this.editAirRouteInfo.length){
        return
      }
      let time = 0
      if(this.returnMode === 'LINE'){
        // 最后一个航点先原地升到起降高度位置的距离
        let endTakeoffLandAltDistance = Math.abs(this.takeOffLandAlt - this.editAirRouteInfo[this.editAirRouteInfo.length - 1].wayPointAltitude)
        // 最后一个航点的离机巢位置的距离，高度都是起降高度
        let startStopDistance = window.nestPosition ?
          this.getDisance(window.nestPosition[1], window.nestPosition[0], this.editAirRouteInfo[this.editAirRouteInfo.length - 1].wayPointLatitude, this.editAirRouteInfo[this.editAirRouteInfo.length - 1].wayPointLongitude)
          : 0;
        // debugger;
        this.predictMiles = startStopDistance + endTakeoffLandAltDistance + distance + this.takeOffLandAlt // 航线总长
        // if(this.taskMode === 'CIDEO_CAPTURE'){
          //   // 视频拍摄
          
        // }
        /**
         * 由于无人机会在到达每个航点的时候进行减速，并且每个点停顿3秒左右，所以经过实飞大约预测，计算的时间加上每个航点*10相对会准确一些(因为没有更好方法)
         * 然后，无人机开始起飞到起飞高度、返航时、降落到机巢的时候加起来大概预计90秒左右
         */
        /**
         * 计算飞行时间，飞行速度 airEditList[3].value, 往返速度 airEditList[4].value，起降高度airEditList[2].value ， 航点列表editAirRouteInfo
         * time=任务长度÷飞行速度 + 往返垂直距离时间÷3m/s + 往返水平距离时间÷往返速度 + 航点停留时间(3s) + ??
         * 移动终端中只考虑航线飞行时间
         */
        let sumAutoVerticalMiles = this.airEditList[2].value*2+Math.abs(this.airEditList[2].value-this.editAirRouteInfo[0].wayPointAltitude)+Math.abs(this.airEditList[2].value-this.editAirRouteInfo[this.editAirRouteInfo.length-1].wayPointAltitude)
        if(this.mold===0){
          time = this.taskLength/this.speed + sumAutoVerticalMiles/3 + (this.wangFanLength-sumAutoVerticalMiles)/this.airEditList[4].value + this.editAirRouteInfo.length*3;
        } else {
          time = this.taskLength/this.speed  + this.editAirRouteInfo.length*3;
        }
        
        
        // time = this.predictMiles / speed // + this.editAirRouteInfo.length * 10 + 100
      } else {
        // 重新计算航线总长
        // 最后一个航点先原地升到起降高度位置的距离
        let endTakeoffLandAltDistance = Math.abs(this.takeOffLandAlt - this.editAirRouteInfo[this.editAirRouteInfo.length - 1].wayPointAltitude)
        // 返回机巢的距离=第一个点到机巢的水平距离+航线的水平距离
        // 第一个航点的离机巢位置的距离，高度都是起降高度
        let startStopDistance = window.nestPosition ?
          this.getDisance(window.nestPosition[1], window.nestPosition[0], this.editAirRouteInfo[0].wayPointLatitude, this.editAirRouteInfo[0].wayPointLongitude)
          : 0;
        let geodesic = new Cesium.EllipsoidGeodesic();
        for(let i=0;i<this.editAirRouteInfo.length-1; i++){
          let start = Cesium.Cartographic.fromDegrees(
            this.editAirRouteInfo[i].wayPointLongitude,
            this.editAirRouteInfo[i].wayPointLatitude,
            this.editAirRouteInfo[i].wayPointAltitude
          );
          let end = Cesium.Cartographic.fromDegrees(
            this.editAirRouteInfo[i+1].wayPointLongitude,
            this.editAirRouteInfo[i+1].wayPointLatitude,
            this.editAirRouteInfo[i+1].wayPointAltitude
          );
          geodesic.setEndPoints(start, end);
          let dis = geodesic.surfaceDistance;
          startStopDistance+=dis
        }
        this.predictMiles = startStopDistance + endTakeoffLandAltDistance + distance + this.takeOffLandAlt // 航线总长
        // 原路返航时: 
        let sumAutoVerticalMiles = this.airEditList[2].value*2+Math.abs(this.airEditList[2].value-this.editAirRouteInfo[0].wayPointAltitude)+Math.abs(this.airEditList[2].value-this.editAirRouteInfo[this.editAirRouteInfo.length-1].wayPointAltitude)
        // 修改wangFanLength
        if(this.mold===0){
          time = this.taskLength/speed + sumAutoVerticalMiles/3 + (this.wangFanLength-sumAutoVerticalMiles)/this.airEditList[4].value + this.editAirRouteInfo.length*3;
        } else {
          time = this.taskLength/speed + this.editAirRouteInfo.length*3;
        }
        
        // this.predictMiles = distance*2;
        // time = this.predictMiles / speed
      }
      // time += this.editAirRouteInfo.length * 10;
      this.predictFlyTime = Number(time.toFixed(0));

      if (!this.quickPatrol) {
        if (time / 60 >= this.warningTime) {
          // 航线变红，触发提示
          // this.$emit("showTolongWarning", "航线时间过长，请注意飞行安全！");
          // if (!this.outTimeWarning) {
            this.$emit("showTolongWarning", "航线时间过长，请注意飞行安全！", 6000);
            this.outTimeWarning = true;
            this.$emit("pathToRed", true);
          // }
        } else {
          // 航线恢复，取消提示
          if (this.outTimeWarning) {
            this.$emit("showTolongWarning", "close");
            this.outTimeWarning = false;
            this.$emit("pathToRed", false);
          }
        }
      }
      
    },
    toRad(d) {  
      return d * Math.PI / 180; 
    },
    // lat为纬度, lng为经度, 一定不要弄错
    getDisance(lat1, lng1, lat2, lng2) {
      let dis = 0;
      let radLat1 = this.toRad(lat1);
      let radLat2 = this.toRad(lat2);
      let deltaLat = radLat1 - radLat2;
      let deltaLng = this.toRad(lng1) - this.toRad(lng2);
      dis = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin(deltaLat / 2), 2) + Math.cos(radLat1) * Math.cos(radLat2) * Math.pow(Math.sin(deltaLng / 2), 2)));
      return dis * 6378137;
    },
    //成功消息
    msgSuccess(msg) {
      this.$message({
        message: msg,
        type: 'success',
        duration: 2000
      });
    },
    //警告消息
    msgWarning(msg) {
      this.$message({
        message: msg,
        type: 'warning',
        duration: 3000
      });
    },
    //错误消息
    msgError(msg) {
      this.$message({
        message: msg,
        type: 'error',
        duration: 3000
      })
    }
  },
  async mounted() {
    this.checkboxOptions = this.checkboxOptions.map(item => this.$isAuth(item.name) && item);
    this.typeTreeData = this.typeTreeData.filter(item => this.$isAuth(item.label) && item);
    this.nestId = this.editNestId;
    // 任务信息编辑
    if (this.createInfo) {
      this.handleCreateInfo(this.createInfo);
    } else {
      this.editFirst = true
      this.handleEditTaskInfo(this.editTaskInfo);
    }
    this.getGroupList(this.nestId);
    this.$emit("takeOffLandAlt", this.takeOffLandAlt);
    // console.log("linear treetype:", this.typeTreeData);
  },
  beforeDestroy(){
    this.takeOffLandAlt = 0
    this.$emit("takeOffLandAlt", this.takeOffLandAlt)
    // 组件销毁时恢复下次航线的颜色
    if (this.outTimeWarning) {
      this.$emit("showTolongWarning", "close");
      this.outTimeWarning = false;
      this.$emit("pathToRed", false);
    }
  }
};
</script>

<style lang="scss" scoped>
::-webkit-scrollbar {display:block}
.main-list {
  height: 100%;
}
//总列表
.misstion-list {
  // overflow: auto;
  width: 100%;
  height: 100%;
  position: relative;
  @include borderSolid(1px, "op2MainColor");
  box-sizing: border-box;
  background: rgba(5, 29, 40, 1);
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
            span{
              overflow: hidden;
              display: inline-block;
              margin-top: auto;
              margin-bottom: auto;
              width: 85%;
              font-family: Microsoft YaHei;
              font-weight: 400;
              font-size: 0.14rem;
              color:rgba(5, 29, 40, 1);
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
            color:rgba(5, 29, 40, 0.8);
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
    .left-go{
      cursor: pointer;
      position: absolute;
      top: 50%;
      transform: translate(-50%,-50%);
      @include fontColor("mainColor");
    }
    img{
      width: .2rem;
      height: .2rem;
    }
    span {
      margin-left: .3rem;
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
  .misstion-name {
    display: flex;
    height: 0.4rem;
    cursor: pointer;
    @include borderSolidBottom(1px, "op2MainColor");
    @include borderSolidTop(1px, "op2MainColor");
    // margin-top: 0.16rem;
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
  .btn-container-box{
    width: 100%;
    height: 0.4rem;
    margin-top:0.1rem;
    display: flex;
    justify-content: space-around;
    align-items: center;
  }
  .save-btn {
    width: 45%;
    height: .32rem;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #fff;
    font-size: .14rem;
    @include bgUrl("./images/", "/save_btn.png");
    background-repeat: no-repeat;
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
      font-size: .15rem;
      color: rgba(5,29,40,1);
    }
  }
  .upload-btn:hover {
    @include backgroundColor("op8MainColor")
  }

  .choose-item:hover {
    @include borderSolid(1px, "mainColor");
    @include backgroundColor("op1MainColor")
  }
}


//进度条
.set-progress {
  margin-bottom: .16rem;
  /deep/.el-slider {
    width: 1.44rem;
    display: flex;
    
    align-items: center;
    .el-slider__runway{
      height: 4px;
      margin: 0 0;
    }
    .el-slider__runway.disabled .el-slider__bar {
      background-color: #C0C4CC;
    }
    .el-slider__button{
      width:.14rem;
      height:.14rem;
      background:rgba(255,255,255,1);
      @include borderSolid(1px, "mainColor");
      border-radius:50%;
      opacity:1;
    }
    .el-slider__bar{
      height: 4px;
      @include backgroundColor("mainColor");
      opacity:1;
    }
    .el-slider__button-wrapper{
      width: .14rem;
      height: .14rem;
      top: -6px;
    }
  }
  .pro-txt{
    margin-bottom: .1rem;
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
    margin-right: .1rem;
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
    .pro-btn{
      cursor: pointer;
      width: .2rem;
      height: .2rem;
      @include backgroundColor("op2MainColor");
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 2px;
      font-size: 0.16rem;
      span{
        font-weight: 400;
          text-align: center;
          @include fontColor("mainColor");
      }
    }
  }
  
}
//选择器
/deep/.set-select {
  position: absolute;
  z-index: 1001;
  border-radius: 2px;
  background: rgba(5, 29, 40, 1);
  @include borderSolid(1px, "op2MainColor");
  box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
  box-sizing: border-box;
  margin-top: 0.1rem;
  margin-left: -0.025rem;
  .el-select-dropdown__item {
    color: rgba(255, 255, 255, 0.6);
    &.hover {
      background: none;
    }
    &.selected {
      @include fontColor("op8MainColor");
    }
  }
  .el-select-dropdown__item:hover {
    @include backgroundColor("op1MainColor");
  }
  .popper__arrow {
    display: none;
  }
}
//航线设置
/deep/ .el-select .el-input .el-select__caret {
  cursor: pointer;
  @include fontColor("mainColor");
}
.set-line {
  height: calc(100% - 4.59rem) !important;
  // padding: 0.16rem;
  overflow: auto;
  box-sizing: border-box;
  .mode-choose {
    padding: 0 0.16rem;
    span {
      font-size: 0.15rem;
      font-family: Microsoft YaHei;
      font-weight: 300;
      line-height: 20px;
      color: rgba(255, 255, 255, 1);
    }
    .choose-btn {
      display: flex;
      justify-content: space-between;
      margin-top: 0.05rem;
      padding-bottom: 0.16rem;
      .choose-item {
        cursor: pointer;
        width: 50%;
        height: 0.32rem;
        opacity: 1;
        // border-radius: 4px;
        border: 1px solid rgba(255, 255, 255, 0.4);
        align-items: center;
        display: flex;
        span {
          margin: 0 auto;
          height: 0.19rem;
          font-size: 0.14rem;
          font-weight: 400;
          line-height: 0.19rem;
          color: rgba(255, 255, 255, 0.6);
        }
        &.left {
          border-top-left-radius: 4px;
          border-bottom-left-radius: 4px;
        }
        &.right {
          border-top-right-radius: 4px;
          border-bottom-right-radius: 4px;
        }
        &.active {
          @include borderSolid(1px, "op2MainColor");
          span {
            @include fontColor("mainColor");
            // color: #0ecfc2;
          }
        }
      }
    }
  }
  .set-input {
    padding:  0  0.16rem;
    margin-bottom: 0.16rem;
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
      margin-top: .05rem;
      height: 0.32rem;
      background: transparent;
      .el-input__icon {
        line-height: normal;
      }
      .el-input__inner {
        padding-left: 0.1rem;
        text-align: left;
        font-size: 0.15rem;
        height: 0.32rem !important;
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
    .el-switch {
      margin-left: 0.16rem;
    }
  }
  
}
.set-point {
  height: calc(100% - 4.81rem);
  .info-container {
    padding: 0.16rem;
    overflow: auto;
    box-sizing: border-box;
  }
  .set-input {
    margin-bottom: 0.16rem;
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
      margin-top: .05rem;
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
  .tips {
    font-size: 0.14rem;
    text-align: center;
    margin-top: 0.4rem;
    color: rgba(255, 255, 255, 0.5);
  }
}
.misstion-info {
  // display: flex;
  overflow: hidden;
  .nest-info-item {
    float: left;
    width: 1.0rem;
    height: 0.5rem;
    padding: 0.1rem 0rem 0rem 0.32rem;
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
/deep/.el-input__inner {
  text-align: left;
  color: #fff;
  font-size: 0.15rem;
  height: 0.32rem;
  border-radius: 0px;
  border: none;
  line-height: normal;
  background: none;
  @include borderColor("op6MainColor");
}
/deep/.el-input__inner:focus {
  color: #fff;
  // @include borderSolid(1px, "op2MainColor");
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
