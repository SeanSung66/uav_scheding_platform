<template>
  <div class="main-list">
    <div class="misstion-list">
      <!-- 标题 -->
      <div class="misstion-tip" @click.stop="edit = false">
        <i class="el-icon-arrow-left left-go" @click="goback"></i>
        <span>通道巡视</span>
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
        <div class="nest-info-item">
          <div class="title">航点数量</div>
          <div class="info">{{pointNum}}</div>
        </div>
        <div class="nest-info-item">
          <div class="title">航线总长</div>
          <div class="info">{{(predictMiles).toFixed(2) + ' '}}m</div>
        </div>
        <div class="nest-info-item">
          <div class="title">预计时间</div>
          <div class="info">{{(predictFlyTime/60).toFixed(2) + ' '}}min</div>
        </div>
        <!-- <div class="nest-info-item">
          <div class="title">预计拍照数</div>
          <div class="info">{{photoCount}}</div>
        </div> -->
      </div>
      <div class="upload">
        <el-upload
          v-if="!zipName"
          class="upload-demo"
          action="/"
          :limit="1"
          :multiple="false"
          :auto-upload="true"
          :http-request="uploadAirZip"
          :file-list="fileList"
        >
          <img :src="require('./images/'+$store.state.themes+'/upload.svg')" alt />
          <el-button size="small" type="primary">上传航线包</el-button>
        </el-upload>
        <span class="zip-name" v-else>
          {{zipName}}
          <el-button @click="zipName=null" type="primary" icon="el-icon-delete"></el-button>
        </span>
      </div>
      <div class="tower-list" v-loading="loading">
        <el-checkbox 
          class="title"
          :indeterminate="isIndeterminate" 
          v-model="checkAll" 
          v-if="towerList.length"
          @change="handleCheckTowerAll"
        >
          全选
        </el-checkbox>
        <div class="list-content" v-if="towerList.length">
          <el-checkbox-group v-model="checkedCities" @change="handleCheckedCitiesChange">
            <div 
              v-for="(item, index) in towerList"
              :key="item.id"
              class="list-item"
            >
              <el-checkbox 
                @change="handleTowerChange($event, index)"
                v-model="towerCheckedList[index]"
              >
                {{item.towerName}}
              </el-checkbox>
            </div>
          </el-checkbox-group>
        </div>
        <div class="no-tower" v-else>暂无台账，请先上传航线包</div>
      </div>
      <SelectorTree
        ref="checkboxtree"
        :tags="tags"
        :typeTreeData="typeTreeData"
      />
      <!-- 航线编辑/航点编辑切换 -->
      <div class="misstion-name">
        <div
          v-for="(item,i) in setupList"
          :key="i"
          class="set-up"
          :class="{'active':isactive==i || isactive==i+2}"
          @click="isactive=i"
        >{{item}}</div>
      </div>
      <!-- 航线设置 -->
      <div class="set-line" v-if="isactive==0">    
        <!-- 模式切换 -->
        <div class="mode-choose" style="marginTop: 0.08rem;">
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
                :max="500"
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
        <div class="save-btn" @click="saveTask('perform')" v-if="isactive==0 && $isOperation() && mold===0">
          <span>保存并执行</span>
        </div>
        <div class="save-btn" :style="{'width': $isOperation() ? '45%' : '90%'}" @click="saveTask('save')" v-if="isactive==0">
          <span>保存</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import TagSelecter from './common/tagSelecter.vue';
import InfoEditor from './common/infoEditor.vue';
import SelectorTree from './common/selectorTree.vue';
import MissionName from "./common/missionName";
import CheckboxSelecter from "./common/checkboxSelecter";
import { hopRoute } from './js/hopRoute'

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
      photoCount: 0,//拍照点数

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
          range: [0, 498],
        },{
          title: '起降高度',
          type: 'takeOffLandAlt',
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 85,
          unit: 'm',
          range: [0, 500],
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
          value: 10,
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
          value: 10,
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
          range: [0, 100],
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
      edit: false,
      edit1: false,
      isEditTaskInfo: false,
      isSavingTask: false,
      canEditPoint: true,
      byname: '暂无',
      checkboxOptions: JSON.parse(localStorage.getItem('taskCheckedList')),
      photoPropList: [],
      activeColor: this.$store.state.themes == 'blue' ? "#1CC1FF" : "#10FFF2",
      tags: [],
      typeTreeData: JSON.parse(localStorage.getItem('taskCheckedList')).map(item=>{
        return {
          label: item.name,
          id: item.id
        }
      }),
      loading: false,
      fileList: [], //上传的文件列表
      towerList: [],
      towerCheckedList: [],

      checkAll: false,
      checkedCities: [],
      cities: [],
      isIndeterminate: true,
      zipName: null
    };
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
    editInfo: Array,
    pointIndex: Number,
    nest: Object,
  },
  components: {
    TagSelecter,
    InfoEditor,
    MissionName,
    CheckboxSelecter,
    SelectorTree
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
      this.$nextTick(()=>{
        this.getFlyTime(value, this.speed);
      })
    },
    editInfo(value) {
      this.handleEditInfo(value);
    },
    pointIndex(value) {
      this.isactive = 1;
      this.pointId = value;
      this.handlePointInfo(value - 1);
    },
    lineAlt(value) {
      for (let i = 0; i < this.pointNum; i++) {
        this.$emit('pointAlt', i+1, value)
      };
      this.$emit('dafaultAlt', value)
    },
    takeOffLandAlt(){
      this.$emit("takeOffLandAlt", this.takeOffLandAlt)
    }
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
          function compare(property){
            return function(a, b){
                let value1 = a[property];
                let value2 = b[property];
                return value1 - value2;
            }
          };
          this.groupData = this.groupData.sort(compare('seq'));
          this.groupData.splice(0, 0, {name: '不添加标签', id: null})
        };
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

      this.photoCount = info.photoCount;
      this.pointNum = info.pointCount;
      // this.predictFlyTime = info.predictFlyTime;
      this.predictMiles = info.predictMiles;

      let unifyAirLineJson = eval('('+info.unifyAirLineJson+')');
      let linear = unifyAirLineJson.lineConfigs.LINEAR;
      let points = unifyAirLineJson.mapConfigs.points;

      this.byname = linear.byname || '暂无';
      this.photoPropList = linear.photoPropList;

      this.oldSpeed = linear.speed;
      this.airEditList[0].value = linear.lineAlt;
      this.airEditList[1].value = linear.takeOffLandAlt;
      this.airEditList[2].value = linear.gimbalPitch;
      this.airEditList[3].value = linear.speed;
      this.airEditList[4].value = linear.autoFlightSpeed;
      this.airEditList[5].value = Number((linear.routeOverlap*100).toFixed(0));
      this.airEditList[6].value = linear.heading;
      // this.taskMode = linear.taskMode;
      this.changeTaskMode(linear.taskMode);
      this.returnMode = linear.returnMode;
      this.takeOffRecord = linear.takeOffRecord;

      this.handleAirroute(points);
    },
    // 上传航线压缩包
    async uploadAirZip(file) {
      // 处理立即上传
      // console.log("filelist[0]:", file);
      this.fileList = [];
      // return;
      const fd = new FormData();
      fd.append("multipartFile", file.file);
      try {
        const { code, param, msg } = await this.$post("/airLine/upload/fine/inspection/zip",
          fd, {
            "Content-Type": "multipart/form-data"
          }  
        );
        if (code === 20000) {
          // console.log("upload param:", param);
          this.zipName = file.file.name;
          this.clearEarthData();
          this.towerCheckedList = [];
          this.towerList = param.fineParseResDto.towerList.map(item=>{
            if (!item.position) {
              item.position = [120.10355667, 30.12498592, 77];
            }
            item.id = item.towerId;
            this.towerCheckedList.push(false);
            return item;
          });
          this.zipId = param.fineParseResDto.zipId;
          // 删除地图数据，还原航线信息
          this.clearAirInfo();
        } else {
          this.$message.error(msg);
        }
        this.fileList = [];
      } catch(err) {
        this.$message.error(err);
        this.fileList = [];
      }
    },
    //清除航点时重置数据
    clearEditPoint() {
      this.photoCount = 0;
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
      // this.getFlyTime(this.lineTakeOffLandAltLength, this.speed)
    },
    // 勾选/去勾选杆塔台账
    async handleTowerChange(val, idx) {
      const cur = this.towerList[idx];
      if (!cur) {
        console.log("无效的杆塔id:", idx);
        return;
      }
      if (val) {
        // 编辑情况下，直接到
        if (cur.checked === undefined) {
          // 首次勾选，请求数据
          try {
            this.loading = true;
            // const { code, param } = await this.getAirlinePointCloudMock(idx);
            const { code, param, msg } = await this.$get(`/airLine/request/point/cloud/route/${cur.id}`);  // 
            this.loading = false;
            if (code===20000) {
              // console.log("pc route param ", param);
              // return;
              // this.updateAirInfo(param);
              // 保存加载的航线信息
              let addItem = {
                id: cur.id,
                order: idx,
                waypoints: param.route,
                checked: true,
                pointCount: param.routeRes.pointCount,
                airLineLength: param.routeRes.routeLength,
                predictFlyTime: 100,
                photoCount: param.routeRes.photoActionCount
              }
              // 如果是编辑状态，直接拿新的去更新waypoints
              if (this.routeMap && this.routeMap[cur.towerId]) {
                addItem.waypoints = this.routeMap[cur.towerId];
              }
              this.selectedAirLine.push(addItem);
              this.flightVelocity = (this.lineDistanceSum / this.predictFlyTime) || 0;
              // 绘制航线和点云
              // param.pcList.forEach(item=>{
              //   if (item[0] < item[1]) {
              //     [ item[0], item[1] ] = [ item[1], item[0] ];
              //   }
              // });
              this.$emit("toggleTxtPointCloud", cur.id, "add", param.pcList, cur);
              this.toggleAirLineEarth(param.route, cur.id, "add");
            } else {
              this.$message.error(msg);
            }
          } catch(err) {
            this.$message.error("请求数据出错", err);    
          }
        } else {
          const curAirLine = this.selectedAirLine.filter(item=>item.id === cur.id)[0];
          if (curAirLine) {
            curAirLine.checked = true;
          }
          // this.updateAirInfo(curAirLine, true);
          this.$emit("toggleTxtPointCloud", cur.id, "add", [], cur);
          this.toggleAirLineEarth([], cur.id, "add");
        }
      } else {
        // 去勾选，删除点云航线
        this.$emit("airPointList", [], cur.id, "remove");
        this.$emit("toggleTxtPointCloud", cur.id, "remove", []);
        //
        const curAirLine = this.selectedAirLine.filter(item=>item.id === cur.id)[0];
        if (curAirLine) {
          curAirLine.checked = false;
        }
        // this.updateAirInfo(curAirLine, false);
      }
      cur.checked = val;
      this.towerCheckedList[idx] = val;
      this.checkedNum = this.towerList.filter(item=>item.checked).length;
    },
    handleCheckTowerAll() {
      // 
      this.checkedCities = val ? cityOptions : [];
      this.isIndeterminate = false;
    },
    handleCheckedCitiesChange(value) {
      let checkedCount = value.length;
      this.checkAll = checkedCount === this.cities.length;
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.cities.length;
    },
    // infoEditor响应处理
    handleChange(item) {
      this[item.type] = item.value;
      if (item.selectValue == 'SAME_ALT') {
        for (let i = 0; i < this.pointNum; i++) {
          this.$emit('pointAlt', i+1, this.airEditList[0].value)
        };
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
      };
      if (item.type == 'lineAlt') {
        // item.value == 500 ? this.airEditList[1].range[0] = 500 : this.airEditList[1].range[0] = item.value + 1;
        item.value == 500 ? this.$set(this.airEditList[1].range, 0, 500) : this.$set(this.airEditList[1].range, 0, item.value + 1);
        this.airEditList[1].value > 500 ? 500 : this.airEditList[1].value;
      }
      if(item.type === "speed"){
        this.getFlyTime(this.lineTakeOffLandAltLength, this.speed)
      }
      if(item.type === "takeOffLandAlt"){
        this.getFlyTime(this.lineTakeOffLandAltLength, this.speed)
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
      };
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
        };
        if (this.editAirRouteInfo.length == 0) {
          this.predictMiles = 0;
          this.predictFlyTime = 0;
          this.photoCount = 0;
        };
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
      };
      // this.getFlyTime(this.predictMiles, this.airEditList[3].value);
      
    },

    handlePointAlt() {
      this.pointAlt = this.pointAlt < 10 ? 10 : this.pointAlt;
      this.editAirRouteInfo[this.pointId - 1].wayPointAltitude = this.pointAlt;
      this.$emit('pointAlt', this.pointId, this.pointAlt)
    },

    changePointAlt(type) {
      if (type == 'decrease') {
        this.pointAlt = this.pointAlt < 10 ? 10 : this.pointAlt - 1;
      }else {
        this.pointAlt = this.pointAlt > 500 ? 500 : this.pointAlt + 1;
      };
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
    handleAirroute(points) {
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
      this.$emit('airPointList', airPointList)
    },

    //保存任务信息
    saveTask(value) {
      if(this.editAirRouteInfo.length==0){
        this.msgWarning('至少选择一个航点保存')
        return 
      };
      if (this.airEditList[1].value - this.editAirRouteInfo[0].wayPointAltitude < 1) {
        this.msgWarning('起降航高至少比第一个航点高1米')
        return
      };
      this.isSavingTask = true;
      let points = [];
      this.editAirRouteInfo.forEach(item => {
        points.push({
          location: {
            lat: item.wayPointLatitude,
            lng: item.wayPointLongitude,
            alt: this.airEditList[0].value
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
        speed: this.airEditList[3].value,
        autoFlightSpeed: this.airEditList[4].value,
        routeOverlap: this.airEditList[5].value/100,
        heading: this.airEditList[6].value,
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
      this.$post('/task/save/or/update/unify/task', {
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
        speed: this.airEditList[3].value,
        autoFlightSpeed: this.airEditList[4].value,
        airLineType: this.airLineType,
        takeOffLandAlt: this.airEditList[1].value,
      }).then(res => { 
        this.isSavingTask = false;
        if(res.code != 20000) {
          this.msgError(res.msg);
          return
        };
        this.msgSuccess('保存成功！');
        if(value == 'perform'){
          this.$router.push(hopRoute(this.nest,res.param.taskId))
        }else{
          this.takeOffLandAlt = 0
          this.$emit("takeOffLandAlt", this.takeOffLandAlt)
          this.goback();
        }
      })
    },
    
    //计算飞行时间(单位s)
    getFlyTime(distance, speed) {
      if(!this.editAirRouteInfo.length){
        return
      }
      let time = 0
      if(this.returnMode === 'LINE'){
        // 最后一个航点先原地升到起降高度位置的距离
        let endTakeoffLandAltDistance = Math.abs(this.takeOffLandAlt - this.editAirRouteInfo[this.editAirRouteInfo.length - 1].wayPointAltitude)
        // 最后一个航点的离机巢位置的距离，高度都是起降高度
        let startStopDistance = this.getDisance(window.nestPosition[1], window.nestPosition[0], this.editAirRouteInfo[this.editAirRouteInfo.length - 1].wayPointLatitude, this.editAirRouteInfo[this.editAirRouteInfo.length - 1].wayPointLongitude)
        this.predictMiles = startStopDistance + endTakeoffLandAltDistance + distance
        // if(this.taskMode === 'CIDEO_CAPTURE'){
          //   // 视频拍摄
          
        // }
        /**
         * 由于无人机会在到达每个航点的时候进行减速，并且每个点停顿3秒左右，所以经过实飞大约预测，计算的时间加上每个航点*10相对会准确一些(因为没有更好方法)
         * 然后，无人机开始起飞到起飞高度、返航时、降落到机巢的时候加起来大概预计90秒左右
         */
        time = this.predictMiles / speed + this.editAirRouteInfo.length * 10 + 100
      } else {
        this.predictMiles = distance*2;
        time = this.predictMiles / speed
      }
      this.predictFlyTime = Number(time.toFixed(0));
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
    this.nestId = this.editNestId;
    // 任务信息编辑
    if (this.createInfo) {
      this.handleCreateInfo(this.createInfo);
    } else {
      this.editFirst = true
      this.handleEditTaskInfo(this.editTaskInfo);
    };
    this.getGroupList(this.nestId);
    this.$emit("takeOffLandAlt", this.takeOffLandAlt)
  },
  beforeDestroy(){
    this.takeOffLandAlt = 0
    this.$emit("takeOffLandAlt", this.takeOffLandAlt)
  }
};
</script>

<style lang="scss" scoped>
::-webkit-scrollbar {display:none}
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
    height: 0.64rem;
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

  .tower-list {
    // position: relative;
    overflow-y: auto;
    // outline: 1px #f00 solid;
    height: 1.5rem; // 2.4rem
    // max-height: 2.05rem;
    &::-webkit-scrollbar {
      width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
      height: 40px;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 10px;
      background: rgba(90, 129, 139, 0.4);
    }
    &::-webkit-scrollbar-track {
      opacity: 0.6;
    }
    padding: 0 .16rem;
    .no-tower {
      // position: absolute;
      // top: 50%;
      // left: 50%;
      // transform: translate(-50%, -50%);
      width: 100%;
      // height: calc(100% - .36rem);
      text-align: center;
      padding-top: .2rem;
      // line-height: calc(100% - .36rem);
      font-size: .14rem;
      color: rgba(255, 255, 255, 0.6);
    }
    .title {
      font-weight: 400;
      margin: .1rem 0;
    }
    .list-content {
      
      .list-item {
        height: .24rem;
        display: flex;
        justify-content: space-between;
        img {
          width: .16rem;
          height: .16rem;
          cursor: pointer;
        }
        /deep/ .el-checkbox__input.is-checked+.el-checkbox__label {
          @include fontColor("mainColor");
        }
        /deep/ .el-checkbox__input.is-checked .el-checkbox__inner, .el-checkbox__input.is-indeterminate .el-checkbox__inner {
          @include fontColor("mainColor");
          border-color: rgba(0, 0, 0, 0);
          @include backgroundColor("mainColor");
        }
        /deep/ .el-checkbox__inner {
          border-color: rgba(0, 0, 0, 0);
        }
      }
    }
  }
}
.upload {
    height: .4rem;
    @include borderSolidTop(1px, "op4MainColor");
    @include borderSolidBottom(1px, "op4MainColor");
    display: flex;
    align-items: center;
    justify-content: center;
    /deep/ .el-button--primary {
      // width: 1.88rem;
      height: .32rem;
      @include fontColor("mainColor");
      background: transparent;
      border: none;
      border-radius: 3px;
      padding: 0 .05rem;
    }
    /deep/ .el-upload {
      display: flex;
      align-items: center;
    }
    img {
      width: .16rem;
      height: .16rem;
    }
    .zip-name {
      font-size: .15rem;
      line-height: .5rem;
      @include fontColor("mainColor");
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
  height: calc(100% - 5.85rem);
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
      padding-bottom: 0.08rem;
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
    width: 1.2rem;
    height: 0.5rem;
    padding: 0.07rem 0rem 0.05rem 0.2rem;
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
  height: 0.4rem;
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
