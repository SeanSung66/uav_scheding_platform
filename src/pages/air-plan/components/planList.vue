<template>
  <div class="main-list">
    <div class="misstion-list">
      <!-- 标题 -->
      <div class="misstion-tip" @click.stop="edit = false">
        <i class="el-icon-arrow-left left-go" @click="goback"></i>
        <span>{{quickPatrol ? '指哪飞哪' : '航点模式规划'}}</span>
      </div>
      <!-- 任务名称 -->
      <div :class="['misstion-name', { active: edit == true }]">
        <span v-show="!edit" @click.stop="edit = !edit">{{
          misstionName
        }}</span>
        <el-input
          ref="nameInput"
          v-show="edit"
          v-model="misstionName"
        ></el-input>
        <img
          :src="
            require('./images/' +
              $store.state.themes +
              '/' +
              (this.edit == true ? 'edit' : 'editon') +
              '.svg')
          "
          alt
          class="misstion-w"
          @click.stop="edit = !edit"
        />
      </div>
      <!-- 任务描述 -->
      <div v-if="!quickPatrol" :class="['misstion-description', { active: edit1 == true }]">
        <span v-show="!edit1" @click.stop="edit1 = !edit1">{{
          description
        }}</span>
        <el-input
          ref="descriptionInput"
          type="textarea"
          v-show="edit1"
          v-model="description"
          resize="none"
          :autosize="{ minRows: 2, maxRows: 2 }"
        ></el-input>
        <img
          :src="
            require('./images/' +
              $store.state.themes +
              '/' +
              (this.edit1 == true ? 'edit' : 'editon') +
              '.svg')
          "
          alt
          class="misstion-w"
          @click.stop="edit1 = !edit1"
        />
      </div>

      <!-- 标签筛选 -->
      <TagSelecter
        v-if="!quickPatrol"
        :groupData="groupData"
        :defaultTagId="defaultTagId"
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
          <div class="info">{{ pointNum }}</div>
        </div>
        <div class="nest-info-item">
          <div class="title">预计时间</div>
          <div class="info">
            {{ (predictFlyTime / 60).toFixed(2) + " " }}min
          </div>
        </div>
        <div class="nest-info-item">
          <div class="title">预计拍照数</div>
          <div class="info">{{ photoCount }}</div>
        </div>
      </div>
      <!-- 航线编辑/航点编辑切换 -->
      <div class="misstion-name">
        <div
          v-for="(item, i) in setupList"
          :key="i"
          class="set-up"
          :class="{ active: isactive == i || isactive == i + 2 }"
          @click="isactive = i"
        >
          {{ item }}
        </div>
      </div>

      <!-- 航线设置 -->
      <div class="set-line" v-show="isactive == 0">
        <div class="set-input">
          <!-- <span>相机型号：{{drones.cameraName || "未知"}}</span> -->
          <AircarftCameraName 
            :mold="mold"
            :drones="drones"
            :nestId="editNestId"
          />
        </div>
        <div v-for="(item, i) in airEditList" :key="i">
          <InfoEditor v-model="airEditList[i]" @change="handleAirEdit(item)" />
        </div>
        <!-- 航点动作-航线 -->
        <div class="set-input">
          <div
            :class="['btn-box', { disabled: pointActionMode == 'DIFFER' }]"
            @click="startEditAirAction()"
          >
            <span>添加动作</span>
          </div>
        </div>
      </div>

      <!-- 航点设置 -->
      <div v-show="isactive == 1">
        <div class="set-point" v-show="this.pointNum != 0">
          <div class='defaultCheckedBox' v-show="defaultCheckBoxShow">
            <span>默认识别类型： {{defaultChecked }}</span>
            <img
              src="./images/right.png"
              class="switch-btn"
              @click="handleDefaultCheckBoxShow"
            />
          </div>
          <CheckboxSelecter
            v-show="defaultCheckBoxShow"
            v-if="computedPointActionListShootChildren"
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
              src="./images/left.png"
              class="switch-btn"
              @click="switchPoint('last')"
            />
            <span>航点{{ " " + pointId }}</span>
            <img
              src="./images/right.png"
              class="switch-btn"
              @click="switchPoint('next')"
            />
          </div>

          <MissionName
            v-if="
              editAirRouteInfo.length && computedCurPointActionShootChildren
            "
            :missionName="editAirRouteInfo[pointId - 1].byname"
            @change="handelPonitNameChange"
          >
            <!-- v-model="editAirRouteInfo[pointId].byname" -->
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
              :checkboxChecked="editAirRouteInfo[pointId - 1].photoPropList"
              @handleCheckedChange="
                (val) => handleCheckedChange(val, pointId - 1)
              "
            >
            </CheckboxSelecter>
          </MissionName>
          <!-- 航点编辑 -->
          <div class="info-container" :key="pointId">
            <div v-for="(item, i) in pointEditList" :key="i">
              <InfoEditor
                v-model="pointEditList[i]"
                @change="handlePointEdit(item)"
              />
            </div>
            <!-- 航点动作 -->
            <div class="set-input">
              <span>航点动作</span>
              <div
                :class="['btn-box', { disabled: pointActionMode == 'SAME' }]"
                @click="startEditPointAction()"
              >
                <span>{{ pointActionList[pointId - 1].num + " " }}个动作</span>
              </div>
            </div>
          </div>
        </div>
        <div class="set-point" v-show="this.pointNum == 0">
          <div class="tips">暂无航点</div>
        </div>
      </div>

      <!-- 保存任务按钮 -->
      <div class="btn-container-box" v-if="isactive == 0">
        <!-- 两个保存并执行按钮名字相同用法暂时不同，待合并 -->
        <div
          class="save-btn"
          @click="saveTask('perform')"
          v-if="!evidenceCollection && $isOperation() && !quickPatrol && mold===0"
        >
          <span>保存并执行</span>
        </div>
        <div
          class="save-btn"
          @click="saveTask('execute')"
          v-if="evidenceCollection && !quickPatrol"
        >
          <span>保存并执行</span>
        </div>
        <div
          class="save-btn"
          @click="saveTask('exit')"
          :style="{'width': $isOperation() && !quickPatrol && mold===0 ? '45%' : '90%'}"
          v-if="!evidenceCollection"
        >
          <span>保存</span>
        </div>
      </div>
    </div>

    <!-- 航线动作弹框 -->
    <el-dialog
      :visible.sync="showAddAirAction"
      width="30%"
      class="addAiractionModal"
      :modal="false"
    >
      <span class="model-title" slot="title">航线动作</span>
      <el-form ref="form">
        <el-form-item>
          <!-- 动作添加按钮 -->
          <div class="action-tab">
            <div
              class="btn-inline"
              v-for="(item, index) in actionBtnList"
              :key="index"
            >
              <div
                :class="[
                  'action-btn',
                  { disabled: btn.key == 2 || btn.key == 3 },
                ]"
                @click="addAirAction(btn)"
                v-for="(btn, i) in item"
                :key="i"
              >
                <div class="btn-inner">
                  <img
                    :src="
                      require('./images/' + $store.state.themes + '/add.svg')
                    "
                    alt=""
                  />
                  <span>{{ btn.name }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 动作列表 -->
          <div class="action-add">
            <div class="action-list">
              <draggable :animation="300" v-model="airActionList">
                <div
                  class="action-item"
                  v-for="(item, i) in airActionList"
                  :key="i"
                >
                  <ActionEditor
                    v-model="airActionList[i]"
                    @change="editAirAction(item)"
                    @delete="deleteAirAction(i)"
                  />
                </div>
              </draggable>
            </div>
          </div>

          <!-- 按钮 -->
          <div class="bottom">
            <div class="btn">
              <div class="btn-item-left" @click="handleAirAction(false)">
                <span>重置</span>
              </div>
              <div class="btn-item-right" @click="handleAirAction(true)">
                <span>保存</span>
              </div>
            </div>
          </div>
        </el-form-item>
      </el-form>
    </el-dialog>
    <!-- 航点动作弹框 -->
    <el-dialog
      :visible.sync="showAddPointAction"
      width="30%"
      class="addAiractionModal"
      :modal="false"
    >
      <span class="model-title" slot="title">航点动作 航点{{ pointId }}</span>
      <el-form ref="form">
        <el-form-item>
          <!-- 动作添加按钮 -->
          <div class="action-tab">
            <div
              class="btn-inline"
              v-for="(item, index) in actionBtnList"
              :key="index"
            >
              <div
                :class="['action-btn', { disabled: pointActionMode == 'SAME' }]"
                @click="addPointAction({ key: btn.key }, pointId - 1)"
                v-for="(btn, i) in item"
                :key="i"
              >
                <div class="btn-inner">
                  <img
                    :src="
                      require('./images/' + $store.state.themes + '/add.svg')
                    "
                    alt=""
                  />
                  <span>{{ btn.name }}</span>
                </div>
              </div>
            </div>
          </div>
          <!-- 动作列表 -->
          <div class="action-add">
            <div class="action-list">
              <draggable
                :animation="300"
                v-model="pointActionList[pointId - 1].children"
              >
                <div
                  class="action-item"
                  v-for="(item, i) in pointActionList[pointId - 1].children"
                  :key="i"
                >
                  <ActionEditor
                    v-model="pointActionList[pointId - 1].children[i]"
                    @change="editPointAction(item)"
                    @delete="deletePointAction(i, pointId - 1)"
                  />
                </div>
              </draggable>
            </div>
          </div>
          <!-- 按钮 -->
          <div class="bottom">
            <div class="btn">
              <div class="btn-item-right" @click="switchPoint('last')">
                <span>上一个</span>
              </div>
              <div class="btn-item-right" @click="switchPoint('next')">
                <span>下一个</span>
              </div>
              <div class="btn-item-left" @click="handlePointAction(false)">
                <span>重置</span>
              </div>
              <div class="btn-item-right" @click="handlePointAction(true)">
                <span>保存</span>
              </div>
            </div>
          </div>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import Draggable from "vuedraggable";
import TagSelecter from "./common/tagSelecter.vue";
import InfoEditor from "./common/infoEditor.vue";
import ActionEditor from "./common/actionEditor";
import MissionName from "./common/missionName";
import CheckboxSelecter from "./common/checkboxSelecter";
import draggable from "vuedraggable";
import { hopRoute } from "./js/hopRoute";
import AircarftCameraName from './common/aircraftCameraName';
import nestPopVue from './common/nestPop.vue';


export default {
  data() {
    return {
      firstRander: null,
      isVideo: false, //是否正在录像
      videoActionList: [],
      isclick: 0,
      currPage: null,
      mapInfo: null,
      map: null,
      actions: `${this.baseUrl}/airLine/import/point/cloud`,
      saveUrl: "/task/save/task/details",
      maplat: null,
      fileList: [],

      groupData: [], //标签列表
      tagId: null, //标签id
      defaultTagId: null,

      setupList: ["航线设置", "航点设置"],

      alreadyUpload: false, //是否已上传航线
      alreadyCheckMission: false, //是否已选择航线

      showAddAirAction: false,
      showAddPointAction: false,

      edit: false,
      edit1: false,
      isEditTaskInfo: false,
      isSavingTask: false,

      nestId: null, //基站id
      id: null, //任务id
      misstionName: "航点任务001", //任务名称
      description: "任务描述", //任务描述

      taskType: null, //任务类型
      pointCount: 0, //航点数
      predictMiles: 0, //预计飞行距离
      predictFlyTime: 0, //预计飞行时间
      photoCount: 0, //拍照点数
      airLineMap: null, //航线数据

      aircraftType: "大疆 精灵4 RTK", //无人机型号
      headingMode: "AUTO", //飞行器偏航角模式

      airAltMode: "SAME", //航线高度设置模式
      airSpeedMode: "SAME", //航线速度设置模式
      gimbalPitchMode: "SAME", //云台俯仰角设置模式
      pointActionMode: "SAME", //航点动作设置模式

      airAlt: 75, //航线高度
      startStopAlt: 100, //起降高度
      autoFlightSpeed: 15, //航线速度
      gimbalPitch: -45, //云台俯仰角

      deleteAirrouteKey: [], //上传的航线key，若取消保存任务，用于删除上传的航线
      editAirRouteInfo: [], //航线详细数据，用于航点设置
      airLineMapKey: 1, //airLineMap的key值

      pointId: 1, //当前航点编号
      pointNum: 0, //航点数量
      pointAlt: null, //航点高度
      pointSpeed: null, //航点速度
      pointGimbalPitch: null, //航点云台俯仰角
      currPointList: [], //航点坐标列表

      canEditPoint: true,
      isactive: 0, //0：航线编辑 1：航点编辑 2：显示航线动作添加 3：显示航点动作添加
      upHeight: 0, //起降高度
      search_text: "",
      missionList: null,
      value: "",
      createTaskInfo: null, //创建任务信息
      dialogVisible: false, //航线上传弹框
      showTaskListModal: false, //任务选择弹框
      searchTaskListKeyWords: "", // 任务列表筛选条件
      taskInfo: [], // 分配给当前基站的待执行任务列表
      missionId: null, // 航线id

      // 航线编辑项
      airEditList: [
        {
          title: "无人机型号",
          optionName: "aircraftType",
          show: false,
          haveSelect: true,
          haveSlider: false,
          disabled: false,
          option: [
            {
              value: "大疆 精灵4 RTK",
              label: "大疆 精灵4 RTK",
              disabled: false,
            },
            {
              value: "大疆 御2 双光",
              label: "大疆 御2 双光",
              disabled: false,
            },
            {
              value: "大疆 经纬 M210",
              label: "大疆 经纬 M210",
              disabled: false,
            },
            {
              value: "大疆 经纬 M300",
              label: "大疆 经纬 M300",
              disabled: false,
            },
          ],
          selectValue: "大疆 精灵4 RTK",
        },
        {
          title: "飞行器偏航",
          optionName: "headingMode",
          show: true,
          haveSelect: true,
          haveSlider: false,
          disabled: false,
          option: [
            {
              value: "AUTO",
              label: "沿飞行方向",
              disabled: false,
            },
            {
              value: "USING_INITIAL_DIRECTION",
              label: "沿初始方向",
              disabled: false,
            },
            {
              value: "USING_WAYPOINT_HEADING",
              label: "沿航点方向",
              disabled: false,
            },
            {
              value: "TOWARD_POINT_OF_INTEREST",
              label: "沿航线方向",
              disabled: false,
            },
          ],
          selectValue: "AUTO",
        },
        {
          title: "航线高度",
          type: "airAlt",
          optionName: "airAltMode",
          show: true,
          haveSelect: true,
          haveSlider: true,
          disabled: false,
          option: [
            {
              value: "SAME",
              label: "统一高度",
              disabled: false,
            },
            {
              value: "DIFFER",
              label: "航点设置",
              disabled: false,
            },
          ],
          selectValue: "SAME",
          value: 75,
          unit: "m",
          range: [0, 498],
        },
        {
          title: "起降高度",
          type: "startStopAlt",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 85,
          unit: "m",
          range: [0, 500],
        },
        {
          title: "往返速度",
          type: "autoFlightSpeed",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 15,
          unit: "m/s",
          range: [1, 15],
        },
        {
          title: "航线速度",
          type: "speed",
          optionName: "airSpeedMode",
          show: true,
          haveSelect: true,
          haveSlider: true,
          disabled: false,
          option: [
            {
              value: "SAME",
              label: "统一设置",
              disabled: false,
            },
            {
              value: "DIFFER",
              label: "航点设置",
              disabled: false,
            },
          ],
          selectValue: "SAME",
          value: 10,
          unit: "m/s",
          range: [0, 15],
        },
        {
          title: "云台俯仰角",
          type: "gimbalPitch",
          optionName: "gimbalPitchMode",
          show: true,
          haveSelect: true,
          haveSlider: true,
          disabled: false,
          option: [
            {
              value: "SAME",
              label: "统一设置",
              disabled: false,
            },
            {
              value: "DIFFER",
              label: "航点设置",
              disabled: false,
            },
          ],
          selectValue: "SAME",
          value: -45,
          unit: "°",
          range: [-90, 0],
        },
        {
          title: "航点动作",
          optionName: "pointActionMode",
          show: true,
          haveSelect: true,
          haveSlider: false,
          disabled: false,
          option: [
            {
              value: "SAME",
              label: "统一设置",
              disabled: false,
            },
            {
              value: "DIFFER",
              label: "航点设置",
              disabled: false,
            },
          ],
          selectValue: "SAME",
        },
      ],
      // 航点编辑项
      pointEditList: [
        {
          title: "航点高度",
          type: "pointAlt",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 75,
          sameValue: 75,
          unit: "m",
          range: [0, 500],
        },
        {
          title: "航点速度",
          type: "pointSpeed",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 10,
          sameValue: 10,
          unit: "m/s",
          range: [0, 15],
        },
        {
          title: "云台俯仰角",
          type: "pointGimbalPitch",
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: -45,
          sameValue: -45,
          unit: "°",
          range: [-90, 0],
        },
      ],

      //动作添加按钮列表
      actionBtnList: [
        [
          {
            key: 0,
            name: "悬停",
            default: {
              actionId: 0,
              actionType: "STAY",
              actionName: "悬停",
              haveSlider: true,
              value: 1000,
              unit: "ms",
              range: [0, 30000],
            },
          },
          {
            key: 1,
            name: "拍照",
            default: {
              actionId: 1,
              actionType: "START_TAKE_PHOTO",
              actionName: "开始拍照",
              haveSlider: false,
              value: 0,
              unit: "na",
              range: [0, 1],
            },
          },
          {
            key: 4,
            name: "飞机偏航角",
            default: {
              actionId: 4,
              actionType: "ROTATE_AIRCRAFT",
              actionName: "飞行器偏航角",
              haveSlider: true,
              value: 0,
              unit: "°",
              range: [-180, 180],
            },
          },
          {
            key: 5,
            name: "云台俯仰角",
            default: {
              actionId: 5,
              actionType: "GIMABLE_PITCH",
              actionName: "云台俯仰角度",
              haveSlider: true,
              value: -45,
              unit: "°",
              range: [-90, 0],
            },
          },
        ],
        [
          {
            key: 2,
            name: "开始录像",
            default: {
              actionId: 2,
              actionType: "START_RECORD",
              actionName: "开始录像",
              haveSlider: false,
              value: 0,
              unit: "na",
              range: [0, 1],
            },
          },
          {
            key: 3,
            name: "停止录像",
            default: {
              actionId: 3,
              actionType: "STOP_RECORD",
              actionName: "停止录像",
              haveSlider: false,
              value: 0,
              unit: "na",
              range: [0, 1],
            },
          },
        ],
      ],
      //航线动作列表
      airActionList: [],
      //航点动作列表
      pointActionList: [{ id: 0, num: 0, children: [] }],
      //动作列表存档
      preAirActionList: [],
      prePointActionList: [],
      //航线动作列表数据格式如下
      airActionListFake: [
        {
          actionId: 0,
          actionType: "动作类型",
          actionName: "动作名称",
          haveSlider: true,
          value: 0,
          unit: "",
          range: [0, 100],
        },
      ],
      checkboxOptions: JSON.parse(localStorage.getItem("taskCheckedList")),
      defaultCheckboxChecked: [],
      pointList: [],
      checkedBoxShow:false,
      defaultCheckBoxShow:false,
      defaultChecked:'',
      // pointCheckType:'',
      outTimeWarning: false
    };
  },
  components: {
    Draggable,
    TagSelecter,
    InfoEditor,
    ActionEditor,
    draggable,
    MissionName,
    CheckboxSelecter,
    AircarftCameraName,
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
    sumAutoMiles:Array, //自动飞行长度, 0->水平长度, 1->高度的长度
    editInfo: Array,
    taskLengthList:Array,
    pointIndex: Number,
    nestAlt: Number,
    nest: Object,
    evidenceCollection: {
      type: Boolean,
      default: false,
    },
    quickPatrol: {
      type: Boolean,
      default: false,
    },
    drones: Object,
    airSafe: Boolean
  },
  computed: {
    computedPointActionListShootChildren() {
      return this.pointActionList
        .map((item) => item.children)
        .flat()
        .filter((item) => item.actionType === "START_TAKE_PHOTO").length;
    },
    computedCurPointActionShootChildren() {
      return this.pointActionList[this.pointId - 1].children.filter(
        (item) => item.actionType === "START_TAKE_PHOTO"
      ).length;
    },
    // this.sumAutoMiles[0]:自动飞行的水平距离
    wangFanLength(){
      if(this.editAirRouteInfo.length>0){
        // return this.sumAutoMiles[0] + this.startStopAlt*2 + this.startStopAlt -this.currPointList[0][2] + this.startStopAlt - this.currPointList[this.currPointList.length-1][2]
        return this.sumAutoMiles[0] + this.startStopAlt*2 + Math.abs(this.startStopAlt-this.editAirRouteInfo[0].wayPointAltitude) + Math.abs(this.startStopAlt-this.editAirRouteInfo[this.editAirRouteInfo.length-1].wayPointAltitude)
      }
      else{
        // return this.sumAutoMiles[0] + this.sumAutoMiles[1]
        return 0
      }
    },
    taskLength(){
      // if(this.sumAutoMiles[0]){
      //   return this.predictMiles-this.sumAutoMiles[0]
      // } else {
      //   return 0
      // }
      return this.lineLength
    },
    routeAllLength(){
      // if(this.taskLength){
        return this.taskLength + this.wangFanLength 
      // } else {
      //   return 0
      // }
    },
    pointCheckType(){
      let pointChecked="";
      this.editAirRouteInfo[this.pointId-1].photoPropList.forEach(item => {
        let finder = this.checkboxOptions.find(
          (obj)=>{
            return obj.label===item
          }
        );
        pointChecked+=(finder.name+","+" ");
      });
      return pointChecked
    },
    warningTime() {
      return (this.drones.deltaTime || 31) * 0.44;
    }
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
    },
    pointNumEdit(value) {
      this.pointNum = value;
    },
    currPointListEdit(value) {
      this.currPointList = value;
    },
    lineLength(value) {
      this.predictMiles = value;
      // this.getFlyTime(value, this.autoFlightSpeed);
      this.getFlyTime2();
    },
    editInfo(value) {
      // console.log(value, 'watch');
      this.handleEditInfo(value);
    },
    pointIndex(value) {
      // this.isactive = 1;
      this.pointId = value;
      this.handlePointInfo(value - 1);
    },
    nest(val) {
      this.nestId = val.id
    },
    
  },
  methods: {
    handelPonitNameChange(val) {
      this.$set(this.editAirRouteInfo, this.pointId - 1, {
        ...this.editAirRouteInfo[this.pointId - 1],
        byname: val,
      });
    },
    handleDefaultCheckedChange(val) {
      this.defaultChecked=''
      this.editAirRouteInfo = this.editAirRouteInfo.map((item) => {
        return {
          ...item,
          photoPropList: val,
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
      // this.defaultChecked=checkboxOptions
    },
    handleCheckedChange(val, i) {
      this.editAirRouteInfo = this.editAirRouteInfo.map((item, j) => {
        if (i === j) {
          return {
            ...item,
            photoPropList: val,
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
        unitId: this.unitId === -1 ? undefined : this.unitId,
      }).then((res) => {
        if (res.code == 20000) {
          let sysTagEntityList = res.param.sysTagEntityList;
          sysTagEntityList.forEach((item) => {
            this.groupData.push({
              name: item.name,
              id: item.id,
              seq: item.seq,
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
          this.groupData.splice(0, 0, { name: "不添加标签", id: null });
        }
      });
    },
    // 筛选标签
    chooseTag(value) {
      this.tagId = value.id;
    },
    // 任务信息修改
    handleEditTaskInfo(info) {
      // console.log("taskEdit", info);
      this.isEditTaskInfo = true;
      this.saveUrl = "task/update/task/details";

      this.airEditList.forEach((item, i) => {
        if (item.selectValue && i > 1) {
          item.selectValue = "DIFFER";
        }
      });
      this.pointActionMode = "DIFFER";

      this.id = info.id;
      this.tagId = this.editTaskInfo.tagId;
      this.defaultTagId = this.editTaskInfo.tagId;
      this.taskType = info.taskType;
      this.misstionName = info.name;
      this.pointCount = info.pointCount;
      this.predictMiles = info.predictMiles;
      this.predictFlyTime = info.predictFlyTime;

      this.pointNum = info.pointCount;
      // this.startStopAlt = info.startStopAlt;
      this.airLineMap = info.airLineMap;
      this.airLineType = info.airLineType;
      // this.autoFlightSpeed = info.autoFlightSpeed;
      this.airEditList[3].value = info.startStopAlt;
      this.airEditList[4].value = info.autoFlightSpeed;
      this.airEditList[5].value = info.speed;
      this.airEditList[1].selectValue = info.headingMode;
      this.headingMode = info.headingMode;

      info.description.length == 0
        ? (this.description = "任务描述")
        : (this.description = info.description);

      // this.canEditPoint = false;//禁止编辑航点

      this.editAirRouteInfo = [];
      this.pointActionList = [];

      for (let key in this.airLineMap) {
        this.airLineMapKey = key;
        let airData = eval("(" + this.airLineMap[key] + ")");
        let airPointList = [];
        //处理航线信息用于加载航线
        if (this.airLineType == 2) {
          // 上传航线
          airData.forEach((item) => {
            airPointList.push([
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude,
            ]);
          });
          this.airEditList[2].value = airPointList[0][2];
        } else if (this.airLineType == 3) {
          // 基站航线
          airData.forEach((item, i) => {
            airPointList.push([
              item.wayPointLongitude,
              item.wayPointLatitude,
              item.wayPointAltitude,
            ]);
            this.editAirRouteInfo.push({
              cornerRadiusInterMeters: 0,
              heading: 0,
              missionID: this.missionId,
              shootPhotoDistanceInterval: 0,
              wayPointAction: "",
              wayPointActionParam: "",
              wayPointAltitude: item.wayPointAltitude,
              wayPointLatitude: item.wayPointLatitude,
              wayPointLongitude: item.wayPointLongitude,
              wayPointSpeed: item.wayPointSpeed,
              gimbalPitch: item.gimbalPitch,
              byname: item.byname || "暂无",
              photoPropList: item.photoPropList,
            });
            this.pointActionList.push({ id: 0, num: 0, children: [] });
            let actionList = [],
              actionParamList = [];
            if (typeof item.wayPointAction == "number") {
              actionList.push(item.wayPointAction);
              actionParamList.push(item.wayPointActionParam);
            } else {
              actionList = item.wayPointAction.split(",").map((item) => {
                return Number(item);
              });
              actionParamList = item.wayPointActionParam
                .split(",")
                .map((item) => {
                  return Number(item);
                });
            }

            // console.log(actionList, "actionList");
            actionList.forEach((action, index) => {
              // console.log(action, "action");
              if (index > 0) {
                this.addPointAction({ key: action }, i);
                this.pointActionList[i].children[index - 1].value =
                  actionParamList[index];
              }
            });
          });

          this.airEditList[2].value = airPointList[0][2];
        }
        this.handlePointInfo(0);

        this.$emit("airPointList", airPointList, true);
        if (this.mold===1) {
          this.pointCount = airPointList.length;
          this.pointNum = airPointList.length;
        } else {
          this.photoCount = info.photoCount;
        }
      }
      // console.log(this.photoCount, "12123123213123");
    },
    //清除航点时重置数据
    clearEditPoint() {
      this.photoCount = 0;
      this.pointNum = 0;
      this.predictFlyTime = 0;
      this.pointId = 1;
      this.editAirRouteInfo = [];
      this.airActionList = [];
      this.pointActionList = [{ id: 0, num: 0, children: [] }];
    },
    //切换任务管理
    goback() {
      if (this.fileList.length != 0) {
        this.$refs.upload.clearFiles();
        this.fileList = [];
      }
      this.$route.params.createTaskInfo = null;
      this.$emit("showPlan", true);
    },
    //重置参数
    resetData() {
      this.saveUrl = "/task/save/task/details";
      this.airrouteInfo = null;
      this.pointCount = 0;
      this.predictMiles = 0;
      this.predictFlyTime = 0;
      this.photoCount = 0;
      this.pointNum = 0;
      this.editAirRouteInfo = [];
      this.startStopAlt = 100;
      this.airAlt = 80;
      this.autoFlightSpeed = 15;
      this.description = "任务描述";
      this.aircraftType = "大疆 精灵4 RTK";
      this.gimbalPitch = -45;
      this.pointId = 1;
      this.isactive = 0;
      this.pointAlt = null;
      this.pointSpeed = null;
      this.pointGimbalPitch = null;
      this.pointActionList = [{ id: 0, num: 0, children: [] }];
      this.prePointActionList = [];
      this.isEditTaskInfo = false;
      // this.createInfo = {};
      // this.editTaskInfo = {};
    },
    //切换航点
    switchPoint(action) {
      // pointAlt:航点高度
      // pointSpeed:航点速度
      // pointGimbalPitch:航点云台俯仰角
      if (action == "last") {
        this.pointId == 1 ? (this.pointId = this.pointNum) : this.pointId--;
      } else if (action == "next") {
        // console.log("pointNum", this.pointNum);
        this.pointId == this.pointNum ? (this.pointId = 1) : this.pointId++;
      }
      this.handlePointInfo(this.pointId - 1);
      this.$emit("pointId", this.pointId);
    },
    handlePointInfo(i) {
      if (this.airLineType == 2) {
        this.pointEditList[0].value = this.editAirRouteInfo[
          i
        ].aircraftLocationAltitude;
        this.pointEditList[1].value = this.editAirRouteInfo[i].wayPointSpeed;
        this.pointEditList[2].value = this.editAirRouteInfo[i].gimbalPitch;
      }
      if (this.taskType == 0 || this.airLineType == 3) {
        this.pointEditList[0].value = this.editAirRouteInfo[i].wayPointAltitude;
        this.pointEditList[1].value = this.editAirRouteInfo[i].wayPointSpeed;
        this.pointEditList[2].value = this.editAirRouteInfo[i].gimbalPitch;
      }
    },
    //创建任务信息
    handleCreateInfo(value) {
      this.createTaskInfo = value;
      // console.log("createTaskInfo", this.createTaskInfo);
      this.misstionName = value.name;
      this.nestId = value.nestId;
      this.$emit("handleLineLength", 0);
      this.$emit("handleSumAutoMiles", []);
      this.taskType = value.taskType;
      if (value.tagId) {
        this.defaultTagId = value.tagId;
      }
      if (value.photoProp) {
        this.defaultCheckboxChecked = [value.photoProp];
      }
    },
    // 添加航点时更新信息
    handleEditInfo(value) {
      // console.log("handleEditInfo", value);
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
          this.pointActionList.splice(value[1], 1, {
            id: 0,
            num: 0,
            children: [],
          });
        } else {
          this.pointActionList.splice(value[1], 1);
        }
        this.pointAlt =
          this.editAirRouteInfo.length != 0
            ? this.editAirRouteInfo[0].wayPointAltitude
            : 0;
        this.pointSpeed =
          this.editAirRouteInfo.length != 0
            ? this.editAirRouteInfo[0].wayPointSpeed
            : 0;
        this.pointGimbalPitch =
          this.editAirRouteInfo.length != 0
            ? this.editAirRouteInfo[0].gimbalPitch
            : 0;
      } else if (value[3] == "move") {
        this.editAirRouteInfo[value[1]].wayPointLatitude = value[2][1];
        this.editAirRouteInfo[value[1]].wayPointLongitude = value[2][0];
        // console.log('move', this.editAirRouteInfo[value[1]]);
      } else {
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
          wayPointSpeed: this.speed,
          gimbalPitch: this.gimbalPitch,
          byname: "暂无",
          photoPropList: this.defaultCheckboxChecked,
        });
        this.pointActionList.splice(value[1], 1, {
          id: 0,
          num: 0,
          children: [],
        });

        this.pointAlt = this.editAirRouteInfo[
          this.pointId - 1
        ].wayPointAltitude;
        this.pointSpeed = this.editAirRouteInfo[this.pointId - 1].wayPointSpeed;
        this.pointGimbalPitch = this.editAirRouteInfo[
          this.pointId - 1
        ].gimbalPitch;

        if (this.evidenceCollection) {
          // console.log("添加默认拍照动作");
          // this.addPointAction(1, 0)
          this.addAirAction({
            key: 1,
            name: "拍照",
            default: {
              actionId: 1,
              actionType: "START_TAKE_PHOTO",
              actionName: "开始拍照",
              haveSlider: false,
              value: 0,
              unit: "na",
              range: [0, 1],
            },
          });
          this.addAirAction({
            key: 0,
            name: "悬停",
            default: {
              value: 5000,
            },
          });
        }
      }
      // this.getFlyTime(this.predictMiles, this.speed);
      this.getFlyTime2();

      this.handlePhotoCount();
    },

    handlePhotoCount() {
      let count = 0;
      this.pointActionList.forEach((item) => {
        item.children.forEach((child) => {
          if (child.actionId == 1) {
            count += 1;
          }
        });
      });
      this.photoCount = count;
    },

    //航线编辑项
    handleAirEdit(item) {
      if (item.value || item.value == 0) {
        this[item.type] = item.value;
      }
      if (item.selectValue) {
        this[item.optionName] = item.selectValue;
      }

      if (item.type == "autoFlightSpeed") {
        this.getFlyTime2();
      }
      if (item.type == "startStopAlt") {
        this.getFlyTime2();
      }

      // 航线高度
      if (item.type == "airAlt") {
        if (!this.firstRander) {
          this.pointEditList[0].sameValue = item.value;
          this.pointEditList[0].value = item.value;
        }
        // let limit = item.value - this.nestAlt.toFixed(0) + 1;
        // limit = limit >= 0 ? limit : 0;
        // item.value == 500 ? this.$set(this.airEditList[3].range, 0, 500) : this.$set(this.airEditList[3].range, 0, limit);
        item.value == 500
          ? this.$set(this.airEditList[3].range, 0, 500)
          : this.$set(this.airEditList[3].range, 0, item.value + 1);
        this.airEditList[3].value > 500 ? 500 : this.airEditList[3].value;
        if (item.selectValue == "SAME") {
          for (let i = 0; i < this.pointNum; i++) {
            this.$emit("pointAlt", i + 1, item.value);
          }
          this.$emit("dafaultAlt", item.value); // 修改高度后，新建的航点高度也要是该高度
          item.disabled = false;
          item.haveSlider = true;
          this.pointEditList[0].haveSlider = false;
          this.editAirRouteInfo.forEach((item) => {
            item.wayPointAltitude = this.airAlt;
          });
        } else if (item.selectValue == "DIFFER") {
          this.editAirRouteInfo.forEach((item, i) => {
            this.$emit("pointAlt", i + 1, item.wayPointAltitude);
          });
          item.disabled = true;
          item.haveSlider = false;
          this.pointEditList[0].haveSlider = true;
        }
        this.getFlyTime2();
      }
      // 航线速度
      if (item.type == "speed") {
        if (!this.firstRander) {
          this.pointEditList[1].sameValue = item.value;
          this.pointEditList[1].value = item.value;
        }
        if (item.selectValue == "SAME") {
          item.disabled = false;
          item.haveSlider = true;
          this.pointEditList[1].haveSlider = false;
          this.editAirRouteInfo.forEach((item) => {
            item.wayPointSpeed = this.speed;
          });
        } else if (item.selectValue == "DIFFER") {
          item.disabled = true;
          item.haveSlider = false;
          this.pointEditList[1].haveSlider = true;
        }
        // this.getFlyTime(this.predictMiles, this.speed);
        this.getFlyTime2();
      }
      // 俯仰角
      if (item.type == "gimbalPitch") {
        if (!this.firstRander) {
          this.pointEditList[2].sameValue = item.value;
          this.pointEditList[2].value = item.value;
        }
        if (item.selectValue == "SAME") {
          item.disabled = false;
          item.haveSlider = true;
          this.pointEditList[2].haveSlider = false;
          this.editAirRouteInfo.forEach((item) => {
            item.gimbalPitch = this.gimbalPitch;
          });
        } else if (item.selectValue == "DIFFER") {
          item.disabled = true;
          item.haveSlider = false;
          this.pointEditList[2].haveSlider = true;
        }
      }
      // 航点动作
      if (item.optionName == "pointActionMode") {
        if (item.selectValue == "SAME") {
          this.updatePointActionList();
        }
      }
    },
    //航点编辑项
    handlePointEdit(item) {
      if (this.pointNum == 0) return;
      // 航点高度
      if (item.type == "pointAlt") {
        this.editAirRouteInfo[this.pointId - 1].wayPointAltitude = item.value;
        this.$emit("pointAlt", this.pointId, item.value);
        this.getFlyTime2();
      }
      // 航点速度
      if (item.type == "pointSpeed") {
        this.editAirRouteInfo[this.pointId - 1].wayPointSpeed = item.value;
        this.getFlyTime2();
      }
      // 航点俯仰角
      if (item.type == "pointGimbalPitch") {
        this.editAirRouteInfo[this.pointId - 1].gimbalPitch = item.value;
      }
    },

    //文本输入切换
    editchange() {
      if (this.edit == true) {
        this.edit = false;
      }
    },

    //处理航线信息
    handleAirroute(airrouteInfo) {
      let fromatData = [],
        airPointList = [];
      let airData =
        typeof airrouteInfo === "string"
          ? eval("(" + airrouteInfo + ")")
          : airrouteInfo;
      // console.log("get airrouteInfo", airData);
      //保存航点信息用于编辑
      airData.forEach((item) => {
        this.editAirRouteInfo.push(item);
      });
      // this.pointNum += airData.length;
      // console.log("editAirRouteInfo", this.editAirRouteInfo, this.pointNum);
      for (let i = 0; i < this.pointNum; i++) {
        this.pointActionList.push({ id: i, num: 0, children: [] });
      }
      if (this.airLineType == 2) {
        this.pointAlt = this.editAirRouteInfo[0].aircraftLocationAltitude;
        this.pointGimbalPitch = this.editAirRouteInfo[0].gimbalPitch;
      }
      if (this.airLineType == 3) {
        this.pointAlt = this.editAirRouteInfo[0].wayPointAltitude;
        this.pointSpeed = this.editAirRouteInfo[0].wayPointSpeed;
        this.pointGimbalPitch = this.editAirRouteInfo[0].gimbalPitch;
      }
      // //处理航线信息用于加载航线
      // if(this.airLineType == 2) {
      //   // 上传航线
      //   airData.forEach(item => {
      //     airPointList.push([
      //       item.aircraftLocationLongitude,
      //       item.aircraftLocationLatitude,
      //       item.aircraftLocationAltitude
      //     ])
      //   });
      // }else if(this.airLineType == 3) {
      //   // 基站航线
      //   airData.forEach(item => {
      //     airPointList.push([
      //       item.wayPointLongitude,
      //       item.wayPointLatitude,
      //       item.wayPointAltitude
      //     ])
      //   });
      // };
      // // console.log(this.airLineType, airPointList, airData);
      // this.$emit('airPointList', airPointList)
    },

    //航线动作重置、保存
    startEditAirAction() {
      if (this.pointActionMode == "DIFFER") {
        this.msgWarning("请先将航点动作设置模式改为统一设置！");
        return;
      }
      if (this.pointNum <= 0) {
        this.msgWarning("请先添加航点！");
        return;
      }
      this.showAddAirAction = true;
      this.preAirActionList = [];
      this.airActionList.forEach((item) => {
        this.preAirActionList.push(item);
      });
      // console.log("startEditAirAction", this.preAirActionList);
    },
    startEditPointAction() {
      if (this.pointActionMode == "SAME") {
        this.msgWarning("请先将航点动作设置模式改为航点设置！");
        return;
      }
      this.showAddPointAction = true;
      this.prePointActionList = [];
      for (let i = 0; i < this.pointActionList.length; i++) {
        this.prePointActionList.push({
          id: this.pointActionList[i].id,
          num: this.pointActionList[i].num,
          children: [],
        });
        this.pointActionList[i].children.forEach((item) => {
          this.prePointActionList[i].children.push(item);
        });
      }
      // console.log("startEditPointAction", this.prePointActionList);
    },
    handleAirAction(flag) {
      if (flag) {
        //保存动作列表
        this.showAddAirAction = false;
      } else {
        //重置动作列表
        // console.log("重置航线动作", this.preAirActionList);
        this.airActionList = [...this.preAirActionList];
      }
    },
    handlePointAction(flag) {
      if (flag) {
        //保存动作列表
        this.showAddPointAction = false;
      } else {
        //重置动作列表
        // console.log("重置航点动作 prePointActionList", this.prePointActionList);
        this.pointActionList = [];
        for (let i = 0; i < this.prePointActionList.length; i++) {
          this.pointActionList.push({
            id: this.prePointActionList[i].id,
            num: this.prePointActionList[i].num,
            children: [],
          });
          this.prePointActionList[i].children.forEach((item) => {
            this.pointActionList[i].children.push(item);
          });
        }
      }
    },
    //添加航点动作(航线)
    addAirAction(item) {
      if (item.key == 2 || item.key == 3) {
        this.msgWarning("录像动作请在航点设置中添加！");
        return;
      }
      // this.airActionList.push(item.default);
      const defaultList = [
        {
          actionId: 0,
          actionType: "STAY",
          actionName: "悬停",
          haveSlider: true,
          value: 1000,
          unit: "ms",
          range: [0, 30000],
        },
        {
          actionId: 1,
          actionType: "START_TAKE_PHOTO",
          actionName: "开始拍照",
          haveSlider: false,
          value: 0,
          unit: "na",
          range: [0, 1],
        },
        {
          actionId: 2,
          actionType: "START_RECORD",
          actionName: "开始录像",
          haveSlider: false,
          value: 0,
          unit: "na",
          range: [0, 1],
        },
        {
          actionId: 3,
          actionType: "STOP_RECORD",
          actionName: "停止录像",
          haveSlider: false,
          value: 0,
          unit: "na",
          range: [0, 1],
        },
        {
          actionId: 4,
          actionType: "ROTATE_AIRCRAFT",
          actionName: "飞行器偏航角",
          haveSlider: true,
          value: 0,
          unit: "°",
          range: [-180, 180],
        },
        {
          actionId: 5,
          actionType: "GIMABLE_PITCH",
          actionName: "云台俯仰角度",
          haveSlider: true,
          value: -45,
          unit: "°",
          range: [-90, 0],
        },
      ];
      if (item.key === 0 && item.default) {
        defaultList[item.key].value = item.default.value;
      }
      this.airActionList.push(defaultList[item.key]);
      for (let i = 0; i < this.pointNum; i++) {
        this.addPointAction(item, i);
      }
    },
    //删除航点动作（航线）
    deleteAirAction(i) {
      this.airActionList.splice(i, 1);
      this.updatePointActionList();
      this.getFlyTime2();
    },
    //添加航点动作 (航点)
    addPointAction(item, i) {
      let key = item.key;
      if (this.pointActionList[i].num == 15) {
        this.msgWarning("单个航点最多添加15个动作！");
        return;
      }
      if(key == 0){
        this.getFlyTime2();
      }
      if (key == 2) {
        if (this.isVideo) {
          this.msgWarning("请先为上一个录像动作添加停止录像动作");
          return;
        }
        this.isVideo = true;
        this.videoActionList.push({
          index: i,
          type: 0,
        });
      }
      if (key == 3) {
        if (!this.isVideo) {
          this.msgWarning("请先添加开始录像动作");
          return;
        }
        let curVideo = this.videoActionList.filter(item=>item.index===i && item.type===0);
        if (curVideo.length > 0) {
          this.msgWarning("同一个点不能同时添加开始录像和停止录像");
          return;
        }
        this.isVideo = false;
        this.videoActionList.push({
          index: i,
          type: 1,
        });
      }
      const defaultList = [
        {
          actionId: 0,
          actionType: "STAY",
          actionName: "悬停",
          haveSlider: true,
          value: 1000,
          unit: "ms",
          range: [0, 30000],
        },
        {
          actionId: 1,
          actionType: "START_TAKE_PHOTO",
          actionName: "开始拍照",
          haveSlider: false,
          value: 0,
          unit: "na",
          range: [0, 1],
        },
        {
          actionId: 2,
          actionType: "START_RECORD",
          actionName: "开始录像",
          haveSlider: false,
          value: 0,
          unit: "na",
          range: [0, 1],
        },
        {
          actionId: 3,
          actionType: "STOP_RECORD",
          actionName: "停止录像",
          haveSlider: false,
          value: 0,
          unit: "na",
          range: [0, 1],
        },
        {
          actionId: 4,
          actionType: "ROTATE_AIRCRAFT",
          actionName: "飞行器偏航角",
          haveSlider: true,
          value: 0,
          unit: "°",
          range: [-180, 180],
        },
        {
          actionId: 5,
          actionType: "GIMABLE_PITCH",
          actionName: "云台俯仰角度",
          haveSlider: true,
          value: -45,
          unit: "°",
          range: [-90, 0],
        },
      ];
      this.pointActionList[i].children.push(defaultList[key]);
      this.pointActionList[i].num += 1;
      if (key == 1) {
        this.photoCount += 1;
        this.getFlyTime2();
      }
      // console.log("this.pointActionList[i]: ", this.pointActionList[i]);
    },
    //删除航点动作（航点）
    deletePointAction(i, id) {
      // 更新录像列表
      if ([2, 3].includes(this.pointActionList[id].children[i].actionId)) {
        this.videoActionList.splice(i, 1);
      }
      this.pointActionList[id].children.splice(i, 1);
      this.pointActionList[id].num -= 1;
      // console.log(this.pointActionList[id]);
      this.handlePhotoCount();
    },

    // 航线动作列表响应
    editAirAction(value) {
      this.updatePointActionList();
      // console.log("editAirAction", this.airActionList, this.pointActionList);
    },
    editPointAction(value) {
      // console.log("editPointAction", value);
    },
    updatePointActionList() {
      // console.log("updatePointActionList");
      this.getFlyTime2();
      this.pointActionList.forEach((item, i) => {
        item.children = [];
        item.children = [...this.airActionList];
        item.num = this.airActionList.length;
      });
      this.handlePhotoCount();
    },

    handleAirLineMap() {
      // console.log('handleAirLineMap', this.editAirRouteInfo, this.pointActionList, this.airLineMap);
      // if (this.airAltMode == 'SAME') {
      //   this.editAirRouteInfo.forEach(item => {
      //     item.wayPointAltitude = this.airAlt
      //   })
      // };
      // if (this.airSpeedMode == 'SAME') {
      //   this.editAirRouteInfo.forEach(item => {
      //     item.wayPointSpeed = this.autoFlightSpeed
      //   })
      // };
      // if (this.gimbalPitchMode == 'SAME') {
      //   this.editAirRouteInfo.forEach(item => {
      //     item.gimbalPitch = this.gimbalPitch
      //   })
      // };
      this.airLineMap = { 1: "" };
      for (let i = 0; i < this.editAirRouteInfo.length; i++) {
        // 将航点云台俯仰角作为默认动作
        let action = "5",
          actionParma = this.editAirRouteInfo[i].gimbalPitch + "";
        for (let j = 0; j < this.pointActionList[i].children.length; j++) {
          action = action + ", " + this.pointActionList[i].children[j].actionId;
          actionParma =
            actionParma + ", " + this.pointActionList[i].children[j].value;
        }                                                                                                                                                                                                                                                       
        this.editAirRouteInfo[i].wayPointAction = action;
        this.editAirRouteInfo[i].wayPointActionParam = actionParma;
        this.editAirRouteInfo[i].byname =
          this.editAirRouteInfo[i].byname === "暂无"
            ? ""
            : this.editAirRouteInfo[i].byname;
        // console.log(
        //   this.editAirRouteInfo[i].wayPointAction,
        //   this.editAirRouteInfo[i].wayPointActionParam
        // );
      }
      this.airLineMap[this.airLineMapKey] = JSON.stringify(
        this.editAirRouteInfo
      );
      // console.log("airLineMap", this.airLineMap);
    },
    searchAdress() {
      let xhr = new XMLHttpRequest();
      // xhr.open("get", 'http://api.tianditu.gov.cn/geocoder?ds={"keyWord":"广州中科云图智能科技有限公司"}&tk=2a232bf8c9125e5080e2982d4b1c65dd');
      xhr.open("get", `https://api.map.baidu.com/place/v2/suggestion?query=广州&output=json&ak=NarF7GuTDRp6gkcPQuGMxRCO`);
      xhr.send();
      xhr.onreadystatechange = function() {
        let r = xhr.responseText;          
        console.log(r);
        if (xhr.readyState == 4 && xhr.status == 0) {
          let r = xhr.responseText;          
          console.log(r);
        }
      }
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
    async saveTask(operation) {
      // 地名搜索
      // this.searchAdress();
      if (this.isSavingTask) {
        return;
      }
      if (this.editAirRouteInfo.length == 0) {
        this.msgWarning("至少选择一个航点保存");
        return;
      }
      if (this.startStopAlt - this.editAirRouteInfo[0].wayPointAltitude < 1) {
        this.msgWarning("起降航高至少比第一个航点高1米");
        return;
      }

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
            this.$emit('onsave')
          } else {
            this.handleSaveTask(operation)
          }
        });
      } else {
        if (this.quickPatrol) {
          this.$emit('onsave')
        } else {
          this.handleSaveTask(operation)
        }
      }
    },
    async handleSaveTask(operation = 'exit') {
      
      this.isSavingTask = true;
      if (this.taskType == 0) {
        this.handleAirLineMap();
      }
      let data = {
        mold: this.mold,
        unitId: this.unitId,
        id: this.id,
        name: this.misstionName,
        taskType: this.taskType,
        pointCount: this.pointNum,
        predictMiles: this.predictMiles,
        predictFlyTime: this.predictFlyTime,
        photoCount: this.photoCount,
        airLineMap: this.airLineMap,
        aircraftType: this.aircraftType,
        headingMode: this.headingMode,
        startStopAlt: this.startStopAlt,
        autoFlightSpeed: this.autoFlightSpeed,
        speed: this.speed,
        description: this.description,
        nestId: this.nestId,
        tagId: this.tagId,
        missionId: this.missionId,
        airLineType: this.airLineType,
      };
      // console.log("saveTask", data);
      let res = await this.$post(this.saveUrl, data);
      
      // console.log(res);
      this.isSavingTask = false;
      if (!res || res.code != 20000) {
        this.msgError(res.msg);
        return;
      }
      this.msgSuccess("保存成功！");
      // console.log("operation", operation);
      if (operation == "execute") {
        this.$router.push({
          name: "home-page",
          params: {
            nestId: this.nestId,
            taskId: res.param.taskId,
          },
        });
      } else if (operation == "exit") {
        this.goback();
      } else if (operation == "perform") {
        this.$router.push(hopRoute(this.nest, res.param.taskId));
      }
      this.deleteAirrouteKey = [];
      this.airLineMap = {};
      return res
    },

    //计算飞行时间(单位s)
    getFlyTime(distance, speed) {
      if (this.taskType != 0 || this.editAirRouteInfo.length == 0) return;
      let startStopDistance =
        this.startStopAlt * 2 +
        Math.abs(
          this.startStopAlt - this.editAirRouteInfo[0].wayPointAltitude
        ) +
        Math.abs(
          this.startStopAlt -
            this.editAirRouteInfo[this.editAirRouteInfo.length - 1]
              .wayPointAltitude
        );
      let time = distance / speed + startStopDistance / 8;
      this.predictFlyTime = time.toFixed(0);
      // console.log("getFlyTime", distance, speed, this.predictFlyTime);
    },
    /**
     * // 航线飞行时间 + 升降时间(往返长度中的垂直距离时间) + 往返时间(往返长度中的水平距离时间) + 航点停留时间 + 拍照时间 + 动作中的停留时间()
     * 上升下降的速度：3m/s, ->自动飞行的垂直距离, sumAutoMiles[1],
     * 自动飞行的水平距离上的速度-> 往返速度 autoFlightSpeed
     * 航线上的速度-> 任务速度
     * 每次拍照的时间定位3s, 暂时没有考虑拍照之间的时间间隔
     */
    getFlyTime2(){ 
      let hoverTime=0;
      if(this.pointActionList.length>0){
        this.pointActionList.forEach(item=>{
          if(item.children && item.children.length){
            item.children.forEach(ele => {
              if(ele.actionName==="悬停"){
                hoverTime+=ele.value;
              }
            });
          }
        })
      }
      // this.predictFlyTime= this.taskLength/this.speed + this.sumAutoMiles[0]/3 + this.sumAutoMiles[1]/this.autoFlightSpeed //+ this.currPointList.length*3 +this.photoCount*3 + hoverTime/1000 || 0; 
      // this.predictFlyTime= this.taskLength/this.speed + (this.wangFanLength-this.sumAutoMiles[0])/3 + this.sumAutoMiles[0]/this.autoFlightSpeed + this.currPointList.length*3 +this.photoCount*3 + hoverTime/1000 || 0; 
      if(this.editAirRouteInfo.length){
        if(this.airSpeedMode==="SAME"){
          if(this.mold === 0){
            this.predictFlyTime= this.taskLength/(this.editAirRouteInfo[0].wayPointSpeed) + (this.wangFanLength-this.sumAutoMiles[0])/3 + this.sumAutoMiles[0]/this.autoFlightSpeed + this.editAirRouteInfo.length*3 +this.photoCount*3 + hoverTime/1000 || 0; 
          } else {
            this.predictFlyTime= this.taskLength/(this.editAirRouteInfo[0].wayPointSpeed) + this.editAirRouteInfo.length*3 +this.photoCount*3 + hoverTime/1000 || 0; 
          }
          
        }else{
          // 求分段的任务距离
          this.$emit("handleDividedTaskLength", this.editAirRouteInfo);
          // console.log("taskLengthList", taskLengthList);
          // 航线上，时间分段求(两个航点之间为一段，一段求一次时间)
          let taskTime=0;
          this.taskLengthList.forEach((item, i)=>{
            if (this.editAirRouteInfo[i]) {
              taskTime+=item/this.editAirRouteInfo[i].wayPointSpeed;
            }
          })
          // 移动终端只考虑航线飞行时间
          if(this.mold === 0){
            this.predictFlyTime=taskTime+(this.wangFanLength-this.sumAutoMiles[0])/3 + this.sumAutoMiles[0]/this.autoFlightSpeed + this.editAirRouteInfo.length*3 +this.photoCount*3 + hoverTime/1000 || 0;
          } else {
            this.predictFlyTime=taskTime+ this.editAirRouteInfo.length*3 +this.photoCount*3 + hoverTime/1000 || 0;
          }
          
        }
      }
      if (this.predictFlyTime / 60 >= this.warningTime) {
        // 航线变红，触发提示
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
    },

    //成功消息
    msgSuccess(msg) {
      this.$message({
        message: msg,
        type: "success",
        duration: 2000,
      });
    },
    //警告消息
    msgWarning(msg) {
      this.$message({
        message: msg,
        type: "warning",
        duration: 3000,
      });
    },
    //错误消息
    msgError(msg) {
      this.$message({
        message: msg,
        type: "error",
        duration: 3000,
      });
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
    }
  },
  async mounted() {
    this.nestId = this.editNestId;
    // 任务信息编辑
    if (this.createInfo) {
      this.firstRander = false;
      this.handleCreateInfo(this.createInfo);
    } else {
      this.firstRander = true;
      this.handleEditTaskInfo(this.editTaskInfo);
    }
    this.getGroupList(this.nestId);
    setTimeout(() => {
      this.firstRander = false;
    }, 100);  
    console.log("this.drones:", this.drones);
  },
  beforeDestroy() {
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
// ::-webkit-scrollbar {
//   display: none;
// }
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
  .btn-container-box {
    width: 100%;
    height: 0.64rem;
    display: flex;
    justify-content: space-around;
    align-items: flex-end;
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
// 航线动作弹框
.addAiractionModal {
  /deep/.el-dialog {
    width: 6.4rem !important;
    height: 7.24rem !important;
    margin-top: 15vh !important;
    margin-bottom: 0;
  }
  /deep/.el-dialog__body {
    // padding: 0.3rem 0.24rem;
    padding: 0;
  }
  .model-title {
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    color: rgba(255, 255, 255, 1);
  }
  /deep/.el-form-item {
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
// .set-select{
//   position: absolute;
//   z-index: 1001;
//   border-radius: 2px;
//   background: rgba(5, 29, 40, 1);
//   @include borderSolid(1px, "op2MainColor");
//   box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
//   box-sizing: border-box;
//   margin-top: 0.1rem;
//   margin-left: -0.025rem;
//   /deep/.el-select-dropdown{
//     @include borderColor("mainColor");
//   }
//   /deep/.el-select-dropdown__item {
//     color: rgba(255, 255, 255, 0.6);
//     &.hover {
//       background: none;
//     }
//     &.selected {
//       @include fontColor("op8MainColor");
//     }
//   }
//   /deep/.el-select-dropdown__item:hover {
//     @include backgroundColor("op1MainColor");
//   }
//   .popper__arrow {
//     display: none;
//   }
// }
// dropdown
.el-dropdown-menu {
  width: 120px;
  background: rgba(5, 29, 40, 1);
  border: none;
  .el-dropdown-menu__item {
    list-style: none;
    line-height: 36px;
    padding: 0 20px;
    margin: 0;
    font-size: 14px;
    @include fontColor("mainColor");
    cursor: pointer;
    outline: 0;
  }
  .el-dropdown-menu__item:hover {
    @include fontColor("mainColor");
    @include backgroundColor("op1MainColor");
  }
}
.el-popper {
  margin-left: 45px;
  margin-top: -20px !important;
  /deep/.popper__arrow {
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
    .btn-box {
      cursor: pointer;
      user-select: none;
      margin-top: 0.16rem;
      height: 0.32rem;
      display: flex;
      @include borderSolid(1px, "op2MainColor");
      opacity: 1;
      align-items: center;
      // padding-left: 0.1rem;
      border-radius: 2px;
      justify-content: center;
      position: relative;
      span {
        text-align: center;
        font-family: Microsoft YaHei;
        font-weight: 300;
        @include fontColor("mainColor");
      }
      ::after {
        content: "";
        position: absolute;
        width: 0.25rem;
        height: 0.25rem;
        right: 0.1rem;
        top: 50%;
        background: url("./images/right.png") no-repeat center;
        background-size: 100% 100%;
        transform: translate(-0%, -50%);
      }
      &.disabled {
        @include backgroundColor("op1MainColor");
        cursor: context-menu;
      }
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
.set-point {
  height: 5rem;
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
    top:4.5rem;
    left:4.45rem;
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
    .btn-box {
      cursor: pointer;
      margin-top: 0.16rem;
      height: 0.32rem;
      display: flex;
      @include borderSolid(1px, "op2MainColor");
      opacity: 1;
      align-items: center;
      padding-left: 0.1rem;
      border-radius: 2px;
      justify-content: center;
      position: relative;

      span {
        text-align: center;
        font-family: Microsoft YaHei;
        font-weight: 300;
        @include fontColor("mainColor");
      }
      ::after {
        content: "";
        position: absolute;
        width: 0.25rem;
        height: 0.25rem;
        right: 0.1rem;
        top: 50%;
        background: url("./images/right.png") no-repeat center;
        background-size: 100% 100%;
        transform: translate(-0%, -50%);
      }
      &.disabled {
        @include backgroundColor("op1MainColor");
        cursor: context-menu;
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
