<template>
  <div class="main-list">
    <div class="misstion-list">
      <!-- 标题 -->
      <div class="misstion-tip" @click.stop="edit = false">
        <i class="el-icon-arrow-left left-go" @click="goback"></i>
        <span>本地航线任务</span>
      </div>
      <!-- 任务名称 -->
      <div :class="['misstion-name', {active: edit==true}]">
        <span v-show="!edit" @click.stop="edit = !edit">{{misstionName}}</span>
        <el-input
          ref="nameInput"
          v-show="edit"
          v-model="misstionName"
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

      <!-- 标签筛选 -->
      <TagSelecter
        :groupData="groupData"
        :defaultTagId="defaultTagId"
        @click="chooseTag"
      />

      <!-- 航线信息展示 -->
      <div class="misstion-info" @click.stop="edit = false; edit1 = false">
        <div class="nest-info-item" v-if="mold===0">
          <div class="title">航线总长</div>
          <div class="info">{{ routeAllLength.toFixed(2) + " " }}m</div>
        </div>
        <div class="nest-info-item">
          <div class="title">任务长度</div>
          <div class="info">{{ taskLength.toFixed(2) + " " }}m</div>
        </div>
        <div class="nest-info-item" v-if="mold===0">
          <div class="title">往返长度</div>
          <div class="info">{{ wangFanLength.toFixed(2) + " " }}m</div>
        </div>
        <div class="nest-info-item">
          <div class="title">航点数量</div>
          <div class="info">{{pointNum}}</div>
        </div>
        <div class="nest-info-item">
          <div class="title">预计时间</div>
          <div class="info">{{(predictFlyTime/60).toFixed(2) + ' '}}min</div>
        </div>
        <div class="nest-info-item">
          <div class="title">预计拍照数</div>
          <div class="info">{{photoCount}}</div>
        </div>
      </div>
      <!-- 航线编辑/航点编辑切换 -->
      <div class="misstion-name">
        <div
          v-for="(item,i) in setupList"
          :key="i"
          class="set-up"
          :class="{'active':isactive==i || isactive==i+2}"
          @click="changeActive(i)"
        >{{item}}</div>
      </div>
      
      <!-- 航线设置 -->
      <div class="set-line" v-if="isactive==0">
        <!-- 航线选择按钮 -->
        <div class="choose-btn" v-if="taskType == 3 && !isEditTaskInfo">
          <div class="choose-item" @click="dialogVisible = true">
            <span>上传航线</span>
          </div>
          <!-- <div class="choose-item" @click="showMissionModal">
            <span>服务航线</span>
          </div> -->
        </div>
        <!-- <div class="set-input">
          <span>航线高度类型：</span>
          <el-radio v-model="heightMode" label="absolute">绝对高度</el-radio>
          <el-radio v-model="heightMode" label="relative">相对高度</el-radio>
        </div> -->
        <!-- 无人机型号 -->
        <div class="set-input">
          <!-- <span>相机型号：{{drones.cameraName || "未知"}}</span> -->
          <AircarftCameraName 
            :mold="mold"
            :drones="drones"
            :nestId="editNestId"
          />
          <!-- <div class="plane-name">
            <span>{{aircraftType}}</span>
          </div> -->
          <!-- <el-select
            v-model="aircraftType"
            placeholder="请选择"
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
        </div>
        
        <!-- 飞行器偏航角 -->
        <div class="set-input">
          <span>飞行器偏航</span>
          <el-select
            v-model="headingMode"
            placeholder="请选择"
            :popper-append-to-body="false"
            popper-class="set-select"
            >
            <el-option
              class="select-menu"
              v-for="item in headingModeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </div>
        <!-- 起降高度 -->
        <div class="set-progress">
          <div class="pro-txt">起降高度（相对基站）</div>
          <div class="pro-div">
            <div class="pro-btn" @click="decrease('startStopAlt')"><span>-</span></div>
            <el-slider
              v-model="startStopAlt"
              :min="minStartStopAlt"
              :max="maxStartStopAlt"
              :show-tooltip="false"
            >
            </el-slider>
            <div class="pro-btn" @click="increase('startStopAlt')"><span>+</span></div>
            <div>
              <input
                v-model="startStopAlt"
                max="500"
                maxlength="3"
                @input="startStopAlt = Number(startStopAlt)"
                @blur="changebur"
                class="pro-input"
              />
              <span>m</span>
            </div>
          </div>
        </div>

        <!-- 往返速度 -->
        <div class="set-input" v-if="this.taskType != 0">
          <span>往返速度</span>
        </div>
        <div class="set-progress" v-if="this.taskType != 0">
          <div class="pro-div">
            <div class="pro-btn" @click="decrease('autoFlightSpeed')"><span>-</span></div>
            <el-slider
              v-model="autoFlightSpeed"
              :min="1"
              :max="15"
              :show-tooltip="false"
            >
            </el-slider>
              <!-- @input="handleAutoFlightSpeed()" -->
            <div class="pro-btn" @click="increase('autoFlightSpeed')"><span>+</span></div>
            <div>
              <input
                v-model="autoFlightSpeed"
                max="15"
                maxlength="3"
                @input="autoFlightSpeed = Number(autoFlightSpeed)"
                @blur="changebur"
                class="pro-input"
              />
              <span>m/s</span>
            </div>
          </div>
        </div>


        <!-- 航线速度 -->
        <div class="set-input" v-if="this.taskType != 0">
          <span>航线速度</span>
          <!-- <el-select
            v-model="airSpeedMode"
            placeholder="请选择"
            :popper-append-to-body="false"
            popper-class="set-select"
            v-if="canEditPoint && taskType != 0"
            >
            <el-option
              v-for="item in airSpeedModeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              :disabled="item.disabled"
            ></el-option>
          </el-select> -->
        </div>
        <div class="set-progress" v-if="this.taskType != 0">
          <div class="pro-div">
            <div class="pro-btn" @click="decrease('speed')"><span>-</span></div>
            <el-slider
              v-model="speed"
              :min="1"
              :max="15"
              :show-tooltip="false"
              @input="handleSpeed()"
            >
            </el-slider>
            <div class="pro-btn" @click="increase('speed')"><span>+</span></div>
            <div>
              <input
                v-model="speed"
                max="15"
                maxlength="3"
                @input="speed = Number(speed)"
                @blur="changebur"
                class="pro-input"
              />
              <span>m/s</span>
            </div>
          </div>
        </div>
      
      </div>

      <!-- 航点设置 -->
      <div class="set-point" v-if="isactive == 1 && this.pointNum != 0">
        <div class='defaultCheckedBox'>
          <span>默认识别类型： {{defaultChecked }}</span>
          <img
            src="./images/right.png"
            class="switch-btn"
            @click="handleDefaultCheckBoxShow"
          />
        </div>
        <CheckboxSelecter
            v-show="defaultCheckBoxShow"
            :checkboxOptions="checkboxOptions"
            :checkboxChecked="defaultCheckboxChecked"
            @handleCheckedChange="handleDefaultCheckedChange"
        >
            <span style="display: inline-block; margin-right: 0.1rem"
                >默认识别类型:</span
            >
        </CheckboxSelecter>
        <!-- 航点切换 -->
        <div class="misstion-name">
          <img
            src='./images/left.png'
            class="switch-btn"
            @click="switchPoint('last')"
          />
          <span>
            <span>航点 </span><span v-if="!editPointNum">{{ pointId }}</span>
            <!-- <input class="input" v-if="editPointNum" v-model="pointId" @blur="changePointNum"> -->
          </span>
          <img
            src='./images/right.png'
            class="switch-btn"
            @click="switchPoint('next')"
          />
        </div>

        <MissionName
                v-show="pointList[pointId - 1].waypointType === 0"
                :missionName="pointList[pointId - 1].byname"
                @change="handelPonitNameChange"
            >
              <!-- v-model="pointList[pointId].byname" -->
              <div class='defaultCheckedBox'>
                <span>航点识别类型： {{pointCheckType}}</span>
                <img
                  src="./images/right.png"
                  class="switch-btn"
                  @click="handleCheckedBoxShow"
                />
              </div>
              <CheckboxSelecter
                  v-show="checkedBoxShow"
                  :isShowBorder="false"
                  :checkboxOptions="checkboxOptions"
                  :checkboxChecked="
                      pointList[pointId - 1].photoPropList
                  "
                  @handleCheckedChange="
                      (val) =>
                          handleCheckedChange(val, pointId - 1)
                  "
              >
              </CheckboxSelecter>
          </MissionName>
        <!-- 航点编辑 -->
        <div class="info-container">
          
          <!-- 航点高度 -->
          <div class="set-progress" v-if="pointAlt != null">
            <div class="pro-txt">
              <span>航点高度</span>
              <!-- <span class="pro-txt-value" v-if="airAltMode == 'SAME_ALT'">{{airAlt + ' '}}m</span> -->
              <span class="pro-txt-value" v-if="airAltMode == 'SAME_ALT'">{{(pointAlt).toFixed(0) + ' '}}m</span>
            </div>
            <div class="pro-div" v-if="airAltMode == 'WAYPOINT_ALT'">
              <div class="pro-btn" @click="decrease('pointAlt')"><span>-</span></div>
              <el-slider
                v-model="pointAlt"
                :show-tooltip="false"
                :debounce="1000"
                :max="500"
                @input="handlePointAlt"
              >
              </el-slider>
              <div class="pro-btn" @click="increase('pointAlt')"><span>+</span></div>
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
          <!-- 航点速度 -->
          <div class="set-progress" v-if="pointSpeed != null">
            <div class="pro-txt">
              <span>航点速度</span>
              <!-- <span class="pro-txt-value" v-if="airSpeedMode == 'SELF_SPEED'">{{autoFlightSpeed + ' '}}m/s</span> -->
              <span class="pro-txt-value" v-if="airSpeedMode == 'SELF_SPEED'">{{pointSpeed + ' '}}m/s</span>
            </div>
            <div class="pro-div" v-if="airSpeedMode == 'WAYPOINT_SPEED'">
              <div class="pro-btn" @click="decrease('pointSpeed')"><span>-</span></div>
              <el-slider
                v-model="pointSpeed"
                :max="15"
                :show-tooltip="false"
                @input="handlePointSpeed"
              >
              </el-slider>
              <div class="pro-btn" @click="increase('pointSpeed')"><span>+</span></div>
              <div>
                <input
                  v-model="pointSpeed"
                  max="15"
                  maxlength="3"
                  @blur="pointSpeed = pointSpeed < 1 ? 1 : Number(pointSpeed)"
                  class="pro-input"
                />
                <span>m/s</span>
              </div>
            </div>
          </div>
          <!-- 云台俯仰角 -->
          <div class="set-progress" v-if="pointGimbalPitch != null">
            <div class="pro-txt">
              <span>云台俯仰角</span>
              <!-- <span class="pro-txt-value" v-if="gimbalPitchMode == 'SELF_PITCH'">{{gimbalPitch + ' '}}°</span> -->
              <span class="pro-txt-value" v-if="gimbalPitchMode == 'SELF_PITCH'">{{pointGimbalPitch + ' '}}°</span>
            </div>
            <div class="pro-div" v-if="gimbalPitchMode == 'WAYPOINT_PITCH'">
              <div class="pro-btn" @click="decrease('pointGimbalPitch')"><span>-</span></div>
              <el-slider
                v-model="pointGimbalPitch"
                :min="-90"
                :max="0"
                :show-tooltip="false"
                @input="handlePointGimbalPitch"
              >
              </el-slider>
              <div class="pro-btn" @click="increase('pointGimbalPitch')"><span>+</span></div>
              <div>
                <input
                  v-model="pointGimbalPitch"
                  max="0"
                  maxlength="3"
                  @input="pointGimbalPitch = Number(pointGimbalPitch)"
                  @blur="changebur"
                  class="pro-input"
                  validate-event="false"                                     
                />
                <span>°</span>
              </div>
            </div>
          </div>
          <InfoEditor 
            v-if="showFocal" 
            v-model="airEditList[0]" 
            @change="handleAirEdit(airEditList[0])" 
          />
        </div>
      </div>
      <div class="set-point" v-if="isactive == 1 && this.pointNum == 0">
        <div class="tips">暂无航点</div>
      </div>


      <!-- 保存任务 -->
      <div class="btn-container-box">
        <div class="save-btn" @click="saveTask('perform')" v-if="isactive==0 && $isOperation() && mold===0">
          <span>保存并执行</span>
        </div>
        <div class="save-btn" :style="{'width': $isOperation() && mold===0 ? '45%' : '90%'}" @click="saveTask('save')" v-if="isactive==0">
          <span>保存</span>
        </div>
      </div>
    </div>

    <!-- 上传航线弹框 -->
    <el-dialog
      :visible.sync="dialogVisible"
      width="30%"
      class="importModel"
      :modal="false"
      >
      <span class="model-title" slot="title">
        <i class="el-icon-upload icon"></i>
        <span>上传航线</span>
      </span>
      <div class="stopcenter">
        <el-upload
          class="upload-demo"
          ref="upload"
          :headers='headers'
          :action ='actions' 
          :before-upload="beforeUpload"
          :on-preview="handlePreview"
          :on-remove="handleRemove"
          :on-success="handleSuccess"
          :on-error="handleUploadError"
          :on-change="handleChange"
          :file-list="fileList"
          :data="uploadInfo"
          :auto-upload="false">
          <el-button slot="trigger" size="small" type="primary">选取文件</el-button>
          <div slot="tip" class="el-upload__tip">点击取消终止上传，点击确定完成上传，支持data、kml、json等格式</div>
        </el-upload>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancleUpload">取 消</el-button>
        <el-button type="primary" @click="submitUpload">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 选择服务航线弹框 -->
    <el-dialog
      :visible.sync="showTaskListModal"
      width="30%"
      class="chooseModal"
      :modal="false"
      >
      <span class="model-title" slot="title">服务航线列表</span>
      <el-form ref="form">
        <el-form-item>
          <div class="input-container">
            <el-input
              v-model="search_text"
              placeholder="请输入内容"
              @keyup.enter.native="searchTask"
            >
              <img
                slot="suffix"
                :src="require('./images/'+$store.state.themes+'/search.svg')"
                class="el-input__icon el-icon-search"
                @click="searchTask"
              />
            </el-input>
          </div>
        </el-form-item>
        <el-form-item>
          <div class="list-container">
            <el-scrollbar el-scrollbar style="height:100%">
              <div class="top" v-for="(item, index) in taskInfo" :key="index" v-show="canbe_show(item.name)">
                <div class="left">
                  <div class="title">
                    <span>{{ item.name }}</span>
                  </div>
                  <div class="remarks">暂无</div>
                </div>
                <div class="right">
                  <span class="select-task-btn" @click="selectServerTask(nestId, item.missionId, item)">选择航线</span>
                </div>
              </div>
            </el-scrollbar>
          </div>
        </el-form-item>
      </el-form>
    </el-dialog>

    <ConfirmDialog
      :showConfirmDialog="showConfirmDialog"
      @click="handleConfirm"
      >
      <span slot="tip">确认设置本航线起降航高（海拔）为 {{startStopAlt}}m 吗？请注意飞行安全。</span>
    </ConfirmDialog>
  </div>
</template>

<script>
import { Message } from 'element-ui';
import TagSelecter from './common/tagSelecter';
import MissionName from "./common/missionName";
import CheckboxSelecter from "./common/checkboxSelecter";
import ConfirmDialog from '@/components/dialog/confirm';
import AircarftCameraName from './common/aircraftCameraName';
import InfoEditor from "./common/infoEditor.vue";
import { hopRoute } from './js/hopRoute'

export default {
  data() {
    return {
      showConfirmDialog: false, //保存确认提示弹框
      isVideo: false,//是否正在录像
      videoActionList: [],
      isclick: 0,
      currPage: null,
      actions: `${this.baseUrl}/airLine/import/point/cloud`,
      saveUrl: '/task/save/task/details',
      maplat: null,
      fileList: [],
      headers: {
        Authorization:sessionStorage.getItem('token')
      },

      groupData: [],//标签列表
      tagId: null,//标签id
      defaultTagId: null,

      setupList: ["航线设置", "航点设置"],

      alreadyUpload: false,//是否已上传航线
      alreadyCheckMission: false,//是否已选择航线

      showAddAirAction: false,
      showAddPointAction: false,

      edit: false,
      edit1: false,
      isEditTaskInfo: false,
      isSavingTask: false,
    
      nestId: null,//基站id
      id: null,//任务id
      misstionName: "航点任务001",//任务名称
      taskType: null,//任务类型
      pointCount: 0,//航点数
      predictMiles: 0,//预计飞行距离
      predictFlyTime: 0,//预计飞行时间
      photoCount: 0,//拍照点数
      airLineMap: null,//航线数据
      aircraftType: '大疆 精灵4 RTK',//飞行器类型
      // 变焦机型： 御2行业进阶版5-10， h20t：6.83-119.94 mm
      headingMode: 'AUTO',//飞行器偏航角模式

      startStopAlt: 100,//起降高度
      minStartStopAlt: 10,
      maxStartStopAlt: 500,
      airAlt: 75,//航线高度
      speed: 4,
      autoFlightSpeed: 15,//自动飞行速度
      description: '任务描述',//任务描述
      gimbalPitch: -45,//云台俯仰角

      pointActionMode: 'DIFFER_POINT_ACTION',//航点动作设置模式
      gimbalPitchMode: 'SELF_PITCH',//云台俯仰角设置模式
      airSpeedMode: 'SELF_SPEED',//航线速度设置模式
      airAltMode: 'SAME_ALT',//航线高度设置模式
      
      deleteAirrouteKey: [],//上传的航线key，若取消保存任务，用于删除上传的航线
      editAirRouteInfo: [],//航线详细数据，用于航点设置

      pointId: 1,//当前航点编号
      // pointNum: 0,//航点数量
      pointAlt: null,//航点高度
      pointSpeed: null,//航点速度
      pointGimbalPitch: null,//航点云台俯仰角
      currPointList: [],//航点坐标列表

      canEditPoint: true,
      isactive: 0,//0：航线编辑 1：航点编辑 2：显示航线动作添加 3：显示航点动作添加
      upHeight: 0,//起降高度
      search_text: "",
      missionList: null,
      value: "",
      createTaskInfo: null,//创建任务信息
      dialogVisible: false,//航线上传弹框
      showTaskListModal: false,//任务选择弹框
      searchTaskListKeyWords: "", // 任务列表筛选条件
      taskInfo: [], // 分配给当前基站的待执行任务列表
      missionId: null,// 航线id
      getMission: false,//是否获取基站航线

      //上传航线附带参数
      airLineType: 0,//航线类型，1：直接创建 2：本地上传 3:基站航线
      uploadInfo: {
        nestId: null,
        airLineType: null,
        mold:this.mold
      },
      uploadUrl: null,
      //飞行器偏航角模式
      headingModeList: [
        {
          value: 'AUTO',
          label: '沿飞行方向'
        },{
          value: 'USING_INITIAL_DIRECTION',
          label: '沿初始方向'
        },{
          value: 'USING_WAYPOINT_HEADING',
          label: '沿航点方向'
        },{
          value: 'TOWARD_POINT_OF_INTEREST',
          label: '沿航线方向'
        }
      ],
      checkboxOptions: JSON.parse(localStorage.getItem('taskCheckedList')),
      defaultCheckboxChecked: [],
      pointList: [],
      checkedBoxShow:false,
      defaultCheckBoxShow:false,
      defaultChecked:'',
      // altMinus: false,
      heightMode: 'relative',
      absolute: true,
      airEditList: [
        {
          title: '变焦参数',
          type: 'focalLength',
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 10,
          unit: 'mm',
          range: [0, 30]
        }
      ],
      firstChangeActive: true,
      showFocal: false,
      editPointNum: false
    };
  },
  computed: {
    wangFanLength(){
      if(this.editAirRouteInfo.length>0){
        return this.sumAutoMiles[0] + this.startStopAlt*2 + Math.abs(this.startStopAlt-this.editAirRouteInfo[0].aircraftLocationAltitude) + Math.abs(this.startStopAlt-this.editAirRouteInfo[this.editAirRouteInfo.length-1].aircraftLocationAltitude)
      }
      else{
        return 0
      }
    },
    taskLength(){
      return this.lineLength
    },
    routeAllLength(){
      return this.taskLength + this.wangFanLength
    },
    pointCheckType(){
      let pointChecked="";
      this.pointList[this.pointId-1].photoPropList.forEach(item => {
        let finder = this.checkboxOptions.find(
          (obj)=>{
            return obj.label===item
          }
        );
        pointChecked+=(finder.name+","+" ");
      });
      return pointChecked
    },
    pointNum(){
      return this.editAirRouteInfo.length
    }, 
    altMinus(val) {
      return this.heightMode === 'absolute';
    },
    nestHeight() {
      return Math.floor(this.nestAlt);
    },
    isCameraZoom() {
      let zoomName = [
        "Mavic 2 Zoom Camera", 
        "Mavic 2 Enterprise Dual-Visual"
      ]
      return false; //zoomName.includes(this.drones.cameraName);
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
    lineLength: Number,
    sumAutoMiles:Array, 
    editInfo: Array,
    pointIndex: Number,
    nestAlt: Number,
    nest: Object,
    drones: Object
  },
  components: {
    TagSelecter,
    ConfirmDialog,
    MissionName,
    CheckboxSelecter,
    AircarftCameraName,
    InfoEditor
  },
  watch: {
    pointList(nextVal) {
        for (let key in this.airLineMap) {
            this.airLineMap[key] = JSON.stringify(nextVal);
        }
    },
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
    // pointNumEdit(value) {
    //   this.pointNum = value;
    // },
    currPointListEdit(value) {
      this.currPointList = value
    },
    lineLength(value) {
      this.predictMiles = value;
      // this.getFlyTime(value, this.autoFlightSpeed);
      this.getFlyTime2();
    },
    editInfo(value) {
      this.handleEditInfo(value);
    },
    pointIndex(value) {
      this.isactive = 1;
      this.pointId = value;
      this.handlePointInfo(value - 1);
    },
    heightMode(val) {
      this.getFlyTime2();
    }
  },
  methods: {
    changePointNum(val, flyTo=true) {
      let num = Number(val);
      if (!isNaN(num) && this.editAirRouteInfo[num-1]) {
        this.pointId = val;
        this.editPointNum = false;
        this.handlePointInfo(this.pointId - 1);
        this.$emit('pointId', this.pointId, flyTo);
      }
    },
    handelPonitNameChange(val) {
      this.$set(this.pointList, this.pointId - 1, {
        ...this.pointList[this.pointId - 1],
        byname: val
      });
    },
    handleDefaultCheckedChange(val) {
        this.defaultChecked=''
        this.pointList = this.pointList.map(item => {
            return {
                ...item,
                photoPropList: val
            };
        });
        this.defaultCheckboxChecked = val;
        val.forEach(item => {
          let finder = this.checkboxOptions.find(
            (obj)=>{
              return obj.label===item
            }
          )
          this.defaultChecked+=(finder.name+","+" ");
        });
    },
    handleCheckedChange(val, i) {
        this.pointList = this.pointList.map((item, j) => {
            if (i === j) {
                return {
                    ...item,
                    photoPropList: val
                };
            }
            return item;
        });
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
                var value1 = a[property];
                var value2 = b[property];
                return value1 - value2;
            }
          }
          this.groupData = this.groupData.sort(compare('seq'));
          this.groupData.splice(0, 0, {name: '不添加标签', id: null})
        }
      })
    },
    // 筛选标签
    chooseTag(value) {
      this.tagId = value.id;
    },
    //获取服务器航线
    getServerAir(nestId, flag) {
      this.$get(`fixAirLine/list/cloud/air/line/${nestId}`).then((res) => {
        if(res.code == 20000) {
          this.taskInfo = [...res.param.missionList];
          this.getMission = true;
        }else {
          this.getMission = false;
          if(!flag) {
            this.msgError(res.msg);
          }
        }
      })
    },
    // 选择服务航线
    selectServerTask(nestId, missionId, item) {
      if(this.alreadyUpload) {
        this.deleteAirRoute(this.deleteAirrouteKey);
      }
      this.missionId = missionId;
      this.autoFlightSpeed = item.autoFlightSpeed == null ? 2 : item.autoFlightSpeed;
      this.headingMode = item.headingMode == null ? 'AUTO' : item.headingMode;
      this.airLineType = 3;
      this.$post('fixAirLine/choice/air/line', {
        nestId,
        missionId
      }).then(res => {
        if(res.code == 20000) {
          this.showTaskListModal = false;
          this.handleResponseInfo(res);
        }else {
          this.msgError(res.msg);
        }
      })
    },
    // 打开航线列表
    showMissionModal() {
      this.showTaskListModal = true;
      // if(!this.getMission) {
      //   this.getServerAir(this.nestId, true);
      // }
    },
    changeActive(i) {
      this.isactive = i;
      if (this.firstChangeActive && this.pointNum > 0) {
        this.firstChangeActive = false;
        this.pointId = 1;
        this.handlePointInfo(this.pointId - 1);
        this.$emit('pointId', this.pointId)
      }
    },

    // 任务信息修改
    handleEditTaskInfo(info) {
      this.isEditTaskInfo = true;
      this.saveUrl = 'task/update/task/details';

      this.id = info.id;
      this.tagId = this.editTaskInfo.tagId;
      this.defaultTagId = this.editTaskInfo.tagId;
      this.taskType = info.taskType;
      this.misstionName = info.name;
      this.pointCount = info.pointCount;
      this.predictMiles = info.predictMiles;
      this.predictFlyTime = info.predictFlyTime;
      this.photoCount = info.photoCount;
      // this.pointNum = info.pointCount;
      this.absolute = info.absolute;
      this.startStopAlt = info.startStopAlt - (this.absolute ? this.nestHeight : 0);
      this.minStartStopAlt = Number(this.startStopAlt.toFixed(0));
      this.maxStartStopAlt = Number(this.startStopAlt.toFixed(0))+500;

      this.airLineMap = info.airLineMap;
      this.airLineType = info.airLineType;
      this.autoFlightSpeed = info.autoFlightSpeed;
      this.speed = info.speed;
      this.headingMode = info.headingMode;

      info.description.length == 0 ? this.description = '任务描述' : this.description = info.description;

      this.canEditPoint = false;//禁止编辑航点
      // this.airAltMode = 'SAME_ALT';//航线高度统一设置
      // this.airSpeedMode = 'SELF_SPEED';//航线速度统一设置
      // this.gimbalPitchMode = 'SELF_PITCH';//云台俯仰角统一设置
      // this.pointActionMode = 'SAME_POINT_ACTION';//航点动作统一设置
      // this.airAltModeList[1].disabled = true;
      // this.airSpeedModeList[1].disabled = true;
      // this.gimbalPitchModeList[1].disabled = true;
      // this.pointActionModeList[1].disabled = true;

      for(let key in this.airLineMap) {
        this.handleAirroute(this.airLineMap[key], true);
      }
    },
    //清除航点时重置数据
    clearEditPoint() {
      this.photoCount = 0;
      this.predictFlyTime = 0;
      this.pointId = 1;
      this.airActionList = [];
      this.pointActionList = [
        { id: 0, num: 0, children: [] },
      ];
    },

    searchTask() {
      this.search_start = !this.search_start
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
      if(this.fileList.length != 0) {
        this.$refs.upload.clearFiles();
        this.fileList = [];
      }
      this.$emit('showPlan', true)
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
      if (this.airLineType == 2) {
        this.pointAlt = this.editAirRouteInfo[i].aircraftLocationAltitude;
        this.pointSpeed = this.editAirRouteInfo[i].wayPointSpeed;
        this.pointGimbalPitch = this.editAirRouteInfo[i].gimbalPitch;
        this.ponitName = this.editAirRouteInfo[i].byname;
      }
      if (this.taskType == 0 || this.airLineType == 3) {
        this.pointAlt = this.editAirRouteInfo[i].wayPointAltitude;
        this.pointSpeed = this.editAirRouteInfo[i].wayPointSpeed;
        this.pointGimbalPitch = this.editAirRouteInfo[i].gimbalPitch;
        this.ponitName = this.editAirRouteInfo[i].byname
      }
      this.showFocal = (this.isCameraZoom && this.editAirRouteInfo[i].waypointType === 0);
      this.airEditList[0].value = this.editAirRouteInfo[i].focalLength || 0;
      this.airEditList[0].inputValue = this.editAirRouteInfo[i].focalLength || 0;
      // console.log('switchPoint', this.pointId, this.pointAlt, this.pointSpeed, this.pointGimbalPitch, this.byname);
    },
    //创建任务信息
    handleCreateInfo(value) {
      this.createTaskInfo = value;
      // console.log('createTaskInfo', this.createTaskInfo);
      this.misstionName = value.name;
      this.nestId = value.nestId;
      this.taskType = value.taskType;

      // this.getServerAir(this.nestId, false);
      // this.getTaskInfo(this.nestId, false);
      this.airLineType = 2;
      this.canEditPoint = false;//禁止编辑航点
      this.$emit("handleLineLength", 0);
      // this.airAltMode = 'SAME_ALT';//航线高度统一设置
      // this.airSpeedMode = 'SELF_SPEED';//航线速度统一设置
      // this.gimbalPitchMode = 'SELF_PITCH';//云台俯仰角统一设置
      // this.pointActionMode = 'SAME_POINT_ACTION';//航点动作统一设置
      // this.airAltModeList[1].disabled = true;
      // this.airSpeedModeList[1].disabled = true;
      // this.gimbalPitchModeList[1].disabled = true;
      // this.pointActionModeList[1].disabled = true;
    },

    handleSpeed() {
      // console.log('checkThisSpeed', this.speed);
      // this.getFlyTime(this.predictMiles, this.speed)
      this.getFlyTime2();
    },
    
    // handleAutoFlightSpeed() {
    //   this.getFlyTime(this.predictMiles, this.autoFlightSpeed)
    // },
    handleEditInfo(value) {
      this.airLineType = 3;
      if (!value[0]) {
        this.editAirRouteInfo.splice(value[1], 1);
        if (this.editAirRouteInfo.length <= 1) {
          this.predictMiles = 0;
          this.predictFlyTime = 0;
        }
        if (this.editAirRouteInfo.length == 0) {
          this.predictMiles = 0;
          this.predictFlyTime = 0;
          this.photoCount = 0;
          this.pointActionList.splice(value[1], 1, { id: 0, num: 0, children: [] });
        }else {
          this.pointActionList.splice(value[1], 1);
        }
        this.pointAlt = this.editAirRouteInfo.length != 0 ? this.editAirRouteInfo[0].wayPointAltitude : 0;
        this.pointSpeed = this.editAirRouteInfo.length != 0 ? this.editAirRouteInfo[0].wayPointSpeed : 0;
        this.pointGimbalPitch = this.editAirRouteInfo.length != 0 ? this.editAirRouteInfo[0].gimbalPitch : 0;
      }else if(value[3] == "move") {
        this.editAirRouteInfo[value[1]].wayPointLatitude = value[2][1];
        this.editAirRouteInfo[value[1]].wayPointLongitude = value[2][0];
        // console.log('move', this.editAirRouteInfo[value[1]]);
      }else {
        this.editAirRouteInfo.splice(value[1], 1, {
          cornerRadiusInterMeters: 0,
          heading: 0,
          missionID: this.missionId,
          shootPhotoDistanceInterval: 0,
          wayPointAction: "",
          wayPointActionParam: "",
          wayPointAltitude: this.airAlt,
          wayPointLatitude: value[2][1],
          wayPointLongitude: value[2][0],
          wayPointSpeed: this.autoFlightSpeed,
          gimbalPitch: this.gimbalPitch,
        });
        this.pointActionList.splice(value[1], 1, { id: 0, num: 0, children: [] });

        this.pointAlt = this.editAirRouteInfo[this.pointId - 1].wayPointAltitude;
        this.pointSpeed = this.editAirRouteInfo[this.pointId - 1].wayPointSpeed;
        this.pointGimbalPitch = this.editAirRouteInfo[this.pointId - 1].gimbalPitch;
      }
      // console.log(this.editAirRouteInfo[0]);
      // this.getFlyTime(this.predictMiles, this.autoFlightSpeed);
      this.getFlyTime2();
      
      this.handlePhotoCount();
    },

    handlePointAlt() {
      this.pointAlt = this.pointAlt < 10 ? 10 : this.pointAlt;
      this.editAirRouteInfo[this.pointId - 1].wayPointAltitude = this.pointAlt
    },
    handlePointSpeed() {
      this.pointSpeed = this.pointSpeed < 1 ? 1 : this.pointSpeed;
      this.editAirRouteInfo[this.pointId - 1].wayPointSpeed = this.pointSpeed
    },
    handlePointGimbalPitch() {
      this.editAirRouteInfo[this.pointId - 1].gimbalPitch = this.pointGimbalPitch
    },
    handlePhotoCount() {
      let count = 0;
      this.pointActionList.forEach(item => {
        item.children.forEach(child => {
          if (child.actionId == 1) {
            count += 1;
          }
        })
      })
      this.photoCount = count;
      // console.log(this.photoCount);
    },
    //处理参数（-）
    decrease(type) {
      // console.log(type);
      let value = 0;
      if(type == 'startStopAlt') {
        value = this.startStopAlt;
        value == 10 ? value = 10 : value--;
        this.startStopAlt = value;
        this.getFlyTime2();
      }
      if(type == 'airAlt') {
        value = this.airAlt;
        value == 0 ? value = 0 : value--;
        this.airAlt = value;
        this.getFlyTime2();
      }
      if(type == 'autoFlightSpeed') {
        value = this.autoFlightSpeed;
        value == 1 ? value = 1 : value--;
        this.autoFlightSpeed = value;
        // this.getFlyTime(this.predictMiles, this.autoFlightSpeed);
        this.getFlyTime2();
      }
      if(type == 'speed') {
        value = this.speed;
        value == 1 ? value = 1 : value--;
        this.speed = value;
        // this.getFlyTime(this.predictMiles, this.speed);
        this.getFlyTime2();
      }
      if(type == 'gimbalPitch') {
        value = this.gimbalPitch;
        value == -90 ? value = -90 : value--;
        this.gimbalPitch = value
      }
      if(type == 'pointAlt') {
        value = this.pointAlt;
        value == 10 ? value = 10 : value--;
        this.pointAlt = value;
        this.getFlyTime2();
      }
      if(type == 'pointSpeed') {
        value = this.pointSpeed;
        value == 1 ? value = 1 : value--;
        this.pointSpeed = value;
        // this.getFlyTime(this.predictMiles, this.pointSpeed);
        this.getFlyTime2();
      }
      if(type == 'pointGimbalPitch') {
        value = this.pointGimbalPitch;
        value == -90 ? value = -90 : value--;
        this.pointGimbalPitch = value
      }
    },
    //处理参数（+）
    increase(type) {
      let value = 0;
      if(type == 'startStopAlt') {
        value = this.startStopAlt;
        value == 120 ? value = 120 : value++;
        this.startStopAlt = value
        this.getFlyTime2();
      }
      if(type == 'airAlt') {
        value = this.airAlt;
        value == 500 ? value = 500 : value++;
        this.airAlt = value
        this.getFlyTime2();
      }
      if(type == 'autoFlightSpeed') {
        value = this.autoFlightSpeed;
        value == 15 ? value = 15 : value++;
        this.autoFlightSpeed = value;
        this.getFlyTime2();
      }

       if(type == 'speed') {
        value = this.speed;
        value == 15 ? value = 15 : value++;
        this.speed = value;
        // this.getFlyTime(this.predictMiles, this.speed);
        this.getFlyTime2();
      }

      if(type == 'gimbalPitch') {
        value = this.gimbalPitch;
        value == 0 ? value = 0 : value++;
        this.gimbalPitch = value
      }
      if(type == 'pointAlt') {
        value = this.pointAlt;
        value == 120 ? value = 120 : value++;
        this.pointAlt = value
        this.getFlyTime2();
      }
      if(type == 'pointSpeed') {
        value = this.pointSpeed;
        value == 15 ? value = 15 : value++;
        this.pointSpeed = value;
        // this.getFlyTime(this.predictMiles, this.pointSpeed);
        this.getFlyTime2();
      }
      if(type == 'pointGimbalPitch') {
        value = this.pointGimbalPitch;
        value == 30 ? value = 30 : value++;
        this.pointGimbalPitch = value
      }
    },

    //高度progress失焦事件
    changebur() {
      if (this.upHeight > 100) {
        this.upHeight = 100;
      }
      else if(isNaN(this.upHeight) == true) {
        this.upHeight = 0
      }
    },
    //文本输入切换
    editchange() {
      if (this.edit == true) {
        this.edit = false;
      }
    },
    handleAirEdit(item) {
      if (item.type === "focalLength") {
        this.editAirRouteInfo[this.pointId - 1].focalLength = this.airEditList[0].value;
      }
    },
    cancleUpload() {
      this.dialogVisible = false;
      // this.$refs.upload.clearFiles();
      // this.fileList = [];
    },
    //上传航线
    submitUpload() {
      // this.uploadUrl = 'http://${BaseUrl}/airLine/import/point/cloud';
      if(this.alreadyUpload) {
        this.deleteAirRoute(this.deleteAirrouteKey);
      }
      this.$set(this.uploadInfo, 'nestId', this.nestId);
      this.$set(this.uploadInfo, 'sysAppId', this.nestId);
      this.$set(this.uploadInfo, 'airLineType', this.airLineType);
      // console.log('submit', this.uploadInfo);
      this.$refs.upload.submit();
    },
    beforeUpload(file, fileList) {
      return true
    },
    handleChange(file, fileList) {
      // console.log(file, fileList);
      this.fileList = fileList;
      let name = file.name;
      let stringlength = name.length;
      let type = file.name.substring(stringlength-4, stringlength);
      let type1 = file.name.substring(stringlength-3, stringlength);
      if(type == 'data' || type == 'json') {
        return false
      }
      if(type1 == 'kml') {
        return false
      }
      this.msgWarning('航线格式不正确，目前仅支持data、json或kml ！');
      this.$refs.upload.clearFiles();
      this.fileList = [];
      return true
    },
    handleRemove(file, fileList) {
      // console.log(file, fileList);
      this.fileList = fileList;
    },
    handlePreview(file) {
      // console.log(file);
    },
    //获取上传成返回参数(任务信息，航线数据)
    handleSuccess(res) {
      // console.log('upload success', res);
      if (res.code != 20000) {
        this.msgError(res.msg);
        return
      }
      // this.loading = false;
      this.dialogVisible = false;
      // this.$refs.upload.clearFiles();
      this.airLineType = 2;
      this.alreadyUpload = true;
      this.handleResponseInfo(res);
    },
    handleUploadError(err, file) {
      // console.log(err, file);
      Message.error({
        message: `${file.name} 上传失败`,
        duration: 5000
      });
    },
    handleResponseInfo(res) {
      //航线数据
      this.airrouteInfo = res.param.taskDto.airLineMap;
      let info = res.param.taskDto;
      this.absolute = info.absolute;
      this.startStopAlt = Math.ceil(Number(res.param.highestAlt.toFixed(0)) - (this.absolute ? this.nestHeight : 0));
      this.minStartStopAlt = this.startStopAlt; // Number(res.param.highestAlt.toFixed(0));
      this.maxStartStopAlt = this.startStopAlt + 500; // Number(res.param.highestAlt.toFixed(0))+500;
      //各项信息
      this.pointCount = info.pointCount;
      this.predictMiles = info.airLineLength;
      this.predictFlyTime = info.predictFlyTime;
      this.photoCount = info.photoCount;
      this.airLineMap = info.airLineMap;
      // this.pointNum = info.pointCount;
      this.airLineType = info.airLineType;

      for(let key in this.airrouteInfo) {
        // console.log('airrouteInfo', this.airrouteInfo[key]);
        this.handleAirroute(this.airrouteInfo[key]);
        this.deleteAirrouteKey.push(key);
      }
    },
    //删除上传的航线
    deleteAirRoute(key) {
      return;
      this.$post('/airLine/batch/delete/airLine', key).then(res => {
        // console.log('deleteAirRoute', res);
      });
      this.alreadyUpload = false;
      this.deleteAirrouteKey = [];
    },
    //处理航线信息
    handleAirroute(airrouteInfo, flyTo=false) {
      let fromatData = [], airPointList = [];
      let airData = typeof airrouteInfo==="string" ? eval('('+airrouteInfo+')') : airrouteInfo;
      // console.log('get airrouteInfo', airData);
      //保存航点信息用于编辑
      airData.forEach(item => {
        this.editAirRouteInfo.push(item);
      });
      // this.pointNum += airData.length;
      // console.log('editAirRouteInfo', this.editAirRouteInfo, this.pointNum);
      if(this.airLineType == 2) {
        this.pointAlt = this.editAirRouteInfo[0].aircraftLocationAltitude;
        this.pointGimbalPitch = this.editAirRouteInfo[0].gimbalPitch;
        this.pointList = airData.map(item => {
          let defaultCheckboxChecked =
                item.photoPropList && item.photoPropList.length && item.waypointType === 0
                    ? item.photoPropList
                    : this.defaultCheckboxChecked;
            return {
                ...item,
                byname:
                    item.waypointType === 0
                        ? item.byname || "暂无"
                        : undefined,
                pointAlt: item.wayPointAltitude
                    ? Number(item.wayPointAltitude).toFixed(3)
                    : Number(item.aircraftLocationAltitude).toFixed(3),
                gimbalPitch: Number(item.gimbalPitch).toFixed(3),
                photoPropList: defaultCheckboxChecked
            };
        });
      }
      if (this.airLineType == 3) {
        this.pointAlt = this.editAirRouteInfo[0].wayPointAltitude;
        this.pointSpeed = this.editAirRouteInfo[0].wayPointSpeed;
        this.pointGimbalPitch = this.editAirRouteInfo[0].gimbalPitch;
      }
      //处理航线信息用于加载航线
      if(this.airLineType == 2) {
        // 上传航线
        // console.log("this.nestAlt: ", this.nestAlt, airData);
        airData.forEach(item => {
          airPointList.push(
            item.aircraftLocationLongitude,
            item.aircraftLocationLatitude,
            item.aircraftLocationAltitude // - this.altMinus ? this.nestAlt : 0
          )
        });
        // if (this.altMinus) {
        //   this.editAirRouteInfo.forEach(item=>{
        //     item.aircraftLocationAltitude -= this.nestAlt;
        //   });
        // }
        
      }else if(this.airLineType == 3) {
        // 基站航线
        airData.forEach(item => {
          airPointList.push(
            item.wayPointLongitude,
            item.wayPointLatitude,
            item.wayPointAltitude
          )
        });
      }
      // console.log(this.airLineType, airPointList, airData);
      // 画航线
      this.$emit('airPointList', airPointList, flyTo);
    },
    
    
    handleAirLineMap() {
      // console.log('handleAirLineMap', this.editAirRouteInfo, this.pointActionList, this.airLineMap);
      this.airLineMap = { 1: "" };
      for (let i = 0; i < this.editAirRouteInfo.length; i++) {
        // 将航点云台俯仰角作为默认动作
        let action = 5, actionParma = this.editAirRouteInfo[i].gimbalPitch;
        for (let j = 0; j < this.pointActionList[i].children.length; j++) {
          action = action + ', ' + this.pointActionList[i].children[j].actionId;
          actionParma = actionParma + ', ' + this.pointActionList[i].children[j].value;
        }
        this.editAirRouteInfo[i].wayPointAction = action;
        this.editAirRouteInfo[i].wayPointActionParam = actionParma;
        // console.log(this.editAirRouteInfo[i].wayPointAction, this.editAirRouteInfo[i].wayPointActionParam);
      }
      this.airLineMap[1] = JSON.stringify(this.editAirRouteInfo); //航线保存时转为json字符串
      console.log('airLineMap', this.airLineMap);
    },
    
    // 保存
    handleSave() {
      this.showConfirmDialog = true;
    },
    // 保存确认
    handleConfirm(val) {
      if (val) {
        this.saveTask();
      }
      this.showConfirmDialog = false;
    },
    //保存任务信息
    saveTask(value) {
      // this.$confirmBox(`确认设置本航线起降航高（海拔）为 ${this.startStopAlt}m（相对基站 ${(this.startStopAlt - this.nestAlt||0).toFixed(0)}m） 吗？请注意飞行安全。`, "提示", {
      //   confirmButtonText: "确定",
      //   cancelButtonText: "取消",
      //   type: "info",
      //   closeOnClickModal: true,
      // }).then(async () => {
        if(this.isSavingTask) {
          return
        }
        if(this.editAirRouteInfo.length==0){
          this.msgWarning('至少选择一个航点保存')
          return 
        }
        if ((this.startStopAlt - this.editAirRouteInfo[0].wayPointAltitude + (this.absolute ? this.nestHeight : 0)) <= 1) {
          this.msgWarning('起降航高加上机巢海拔至少比第一个航点高1米')
          return
        }
        // let dataaa = this.editAirRouteInfo;
        // debugger;
        this.isSavingTask = true;
        if (this.taskType == 0 && !this.isEditTaskInfo) {
          this.handleAirLineMap();
        } else {
          // this.airLineMap = JSON.stringify(this.editAirRouteInfo);
        }
        this.$post(this.saveUrl, {
          mold: this.mold,
          unitId: this.unitId,
          id: this.id,
          name: this.misstionName,
          taskType: this.taskType,
          pointCount: this.pointCount,
          predictMiles: this.predictMiles,
          predictFlyTime: this.predictFlyTime,
          photoCount: this.photoCount,
          airLineMap: this.airLineMap,
          aircraftType: this.aircraftType,
          headingMode: this.headingMode,
          startStopAlt: this.startStopAlt + (this.absolute ? this.nestHeight : 0),
          autoFlightSpeed: this.autoFlightSpeed,
          speed: this.speed,
          description: this.description,
          nestId: this.nestId,
          tagId: this.tagId,
          missionId: this.missionId,
          airLineType: this.airLineType,
          absolute: this.absolute
        }).then(res => {
          console.log(res);
          this.isSavingTask = false;
          if(!res || res.code != 20000) {
            this.msgError(res.msg);
            return
          }
          this.msgSuccess('保存成功！');
          //  保存并执行
          if(value == 'perform'){
            // 直接跳转到机巢监控页面,传入机巢信息和任务ID
            this.$router.push(hopRoute(this.nest,res.param.taskId))
          }else{
            this.goback();
          }
          // this.$emit('savemsg', )
        });
        this.deleteAirrouteKey = [];
        this.airLineMap = {};
      // });
    },
    
    //计算飞行时间(单位s)
    // getFlyTime(distance, speed) {
    //   // 修改飞行时间的计算方式
    //   if(this.taskType != 0) return;
    //   // startStopDistance 上升下降的所有高度 --> 除以 上升下降的速度3m/s
    //   let startStopDistance = this.startStopAlt*2 + Math.abs(this.startStopAlt - this.editAirRouteInfo[0].wayPointAltitude) + Math.abs(this.startStopAlt - this.editAirRouteInfo[this.editAirRouteInfo.length - 1].wayPointAltitude);
      
    //   let time = distance/speed + startStopDistance/8;
    //   this.predictFlyTime = time.toFixed(0);
    //   // console.log('getFlyTime', distance, speed, this.predictFlyTime);
    // },
    /**
     * // 航线飞行时间 + 升降时间(往返长度中的垂直距离时间) + 往返时间(往返长度中的水平距离时间) + 航点停留时间 + 拍照时间
     * 上升下降的速度：3m/s, ->自动飞行的垂直距离, sumAutoMiles[1],
     * 自动飞行的水平距离上的速度-> 往返速度 autoFlightSpeed
     * 航线上的速度-> 任务速度
     * 每次拍照的时间定位3s, 暂时没有考虑拍照之间的时间间隔
     */
    getFlyTime2(){ 
      if(this.editAirRouteInfo.length){
        // 在移动终端中计算飞行时间只关注航线飞行时间
        if(this.mold === 0){
          this.predictFlyTime= this.taskLength/this.speed + (this.wangFanLength-this.sumAutoMiles[0])/3 + this.sumAutoMiles[0]/this.autoFlightSpeed + this.currPointList.length*3 +this.photoCount*3 || 0; 
        }else{
          this.predictFlyTime= this.taskLength/this.speed +  this.currPointList.length*3 +this.photoCount*3 || 0; 
        }
      }else{
        this.predictFlyTime=0;
      }
     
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
    },
    handleDefaultCheckBoxShow(){
      this.defaultCheckBoxShow=!this.defaultCheckBoxShow;
      if(this.checkedBoxShow && this.defaultCheckBoxShow){
        this.checkedBoxShow=false;
      }
    },
    handleCheckedBoxShow(){
      this.checkedBoxShow=!this.checkedBoxShow;
      if(this.checkedBoxShow && this.defaultCheckBoxShow){
        this.defaultCheckBoxShow=false;
      }
    },
  },
  async mounted() {
    this.checkboxOptions = this.checkboxOptions.map(item => this.$isAuth(item.name) && item);
    this.nestId = this.editNestId;
    this.airEditList[0].range = [this.drones.focalLengthMin || 10, this.drones.focalLengthMax || 50];
    // 任务信息编辑
    if (this.createInfo) {
      this.handleCreateInfo(this.createInfo);
    }else {
      this.handleEditTaskInfo(this.editTaskInfo);
    }
    this.getGroupList(this.nestId);
  },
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
    align-items: flex-end;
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
//航线上传弹框
.importModel {
  margin-top: 30vh !important;
  /deep/.el-dialog__header {
    padding: 0.1rem 0.2rem 0.1rem;
  }
  /deep/.el-dialog__body {
    padding: 0.3rem 0.2rem;
    color: #606266;
    font-size: 0.14rem;
    word-break: break-all;
  }
  /deep/.el-dialog__footer {
    padding: 0.1rem 0.2rem 0.2rem;
    text-align: right;
    box-sizing: border-box;
  }
  /deep/.el-button {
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
  /deep/.el-upload-list__item:hover {
    @include backgroundColor("op1MainColor")
  }
  /deep/.el-upload-list__item-name {
    @include fontColor("op8MainColor");
  }
}
// 任务列表弹框
.chooseModal {
  /deep/.el-dialog {
    width: 6.4rem!important;
    background: rgba(5, 29, 40, 1);
    margin-top: 15vh !important;
    margin-bottom: 0;
  }
  .model-title {
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    color:rgba(255, 255, 255, 0.8);
  }
  /deep/.el-scrollbar__wrap {
    overflow-x: hidden;
    margin-right: -0.25rem!important;
  }
  /deep/.el-dialog__body {
    // padding: 0.3rem 0.24rem;
    padding: 0.16rem 0;
  }
  /deep/.el-form-item {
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
        @include backgroundColor("op05MainColor")
      }
    }

  }

}
// 航线动作弹框
/deep/.addAiractionModal {
  width: 6.4rem!important;
  height: 7.24rem!important;
  background: rgba(5, 29, 40, 1);
  @include borderSolid(1px, "op2MainColor");
  margin-top: 15vh !important;
  margin-bottom: 0;
  font-family:Microsoft YaHei;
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
    color:rgba(255, 255, 255, 0.8);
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
            span{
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
            color:rgba(5, 29, 40, 0.8);
            @include borderSolid(1px, "op2MainColor");
            @include backgroundColor("op1MainColor");
            cursor: context-menu;
          }
        }
        .action-btn:hover {
          @include backgroundColor("op1MainColor")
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
                margin-bottom: .16rem;
                /deep/.el-slider {
                  width: 4.32rem;
                  height: 0.04rem;
                  display: flex;
                  align-items: center;
                  .el-slider__runway{
                    height: 4px;
                    margin: 0 0;
                  }
                  .el-slider__button{
                    width: .14rem;
                    height: .14rem;
                    margin-top: -0.04rem;
                    background: rgba(255,255,255,1);
                    @include borderSolid(1px, "mainColor");
                    border-radius: 50%;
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
                    width: .16rem;
                    height: .16rem;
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
          color: #051D28;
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
  margin-bottom: .16rem;
  /deep/.el-slider {
    width: 1.44rem;
    display: flex;
    
    align-items: center;
    .el-slider__runway{
      height: 4px;
      margin: 0 0;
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
  // @include borderSolidBottom(1px, "op2MainColor");
  // height: calc(100% - 4.28rem);
  height: calc(100% - 4.5rem);
  padding: 0.16rem;
  overflow: auto;
  box-sizing: border-box;
  .choose-btn {
    display: flex;
    justify-content: center;
    padding-bottom: 0.16rem;
    .choose-item {
      cursor: pointer;
      width: 1.40rem;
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
      input::-webkit-input-placeholder {
        /* WebKit browsers 适配谷歌 */
        @include fontColor("op6MainColor");
      }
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

    /deep/.el-radio__input.is-checked + .el-radio__label {
      @include fontColor("mainColor");
    }
    /deep/.el-radio__input.is-checked .el-radio__inner {
      @include borderColor("mainColor");
      @include backgroundColor("mainColor");
    }
  }
  
}
.set-point {
  height: calc(100% - 4.81rem);
  /deep/ .misstion-name-wrap{
    .misstion-name{
      margin-top:0;
    }
  }
  // overflow: auto;
  .defaultCheckedBox{
    display: flex;
    height: 0.4rem;
    cursor: pointer;
    @include borderSolidBottom(1px, "op2MainColor");
    @include borderSolidTop(1px, "op2MainColor");
    // margin-top: 0.16rem;
    padding: 0 0.14rem;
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
    img{
      width:0.23rem;
      left:5rem;
    }
  }
  /deep/ .checkbox-selecter{
    background: rgba(5, 29, 40, 0.8);
    color:rgba(255, 255, 255, 0.8);
    position:absolute;
    left:4.5rem;
    height:2rem;
    width:1.2rem;
    .el-checkbox__label{
      color:white;
    }
  }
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
      input::-webkit-input-placeholder {
        /* WebKit browsers 适配谷歌 */
        @include fontColor("op6MainColor");
      }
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
  // @include borderColor("op6MainColor");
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
