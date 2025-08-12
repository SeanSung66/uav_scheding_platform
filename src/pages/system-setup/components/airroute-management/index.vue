<template>
  <div class="main-box" @click="isclick = 0">
    <!-- 任务管理 -->
    <!-- <div :class="['left-list', {'hide': showNestTask == false || hideNestTask}]"> -->
    <div :class="['left-list', {'hide': hideNestTask}]" v-cloak>
      <div class="nest-list">
        <div class="nest-title">
          <span>基站列表</span>
        </div>
        <NestList @nestInfo="handleNestId"></NestList>
      </div>
      <div class="task-list">
        <AirrouteList
          ref="tasklist"
          @airrouteInfo="handleAirrouteInfo($event)"
          @showNestTask="handleShowNestTask($event)"
          @createTaskInfo="handleCreateTaskInfo($event)"
          @airInfo="handleAirInfo($event)"
          @allInfo="handleAllInfo(arguments)"
          :nestId="nestId"

          @showJsonEditor="handleJsonEditor($event)"
          @isNestAir="handleSwitchLIst($event)"
          @nestAirrouteInfo="handleNestAirrouteInfo($event)"
          @serverAirrouteInfo="handleServerAirrouteInfo($event)"
          :jsonDataSave="jsonDataSave"
          :jsonDataPreview="jsonDataPreview"
          :hidePlanList="hidePlanList"
          >
        </AirrouteList>
      </div>
      <div class="change-show" @click="hideList(0)">
        <img :src="require('../../../air-plan/components/images/' + this.$store.state.themes + '/double-'+ imgurl +'.svg')" alt="">
      </div>
    </div>
    <!-- json编辑 -->
    <!-- <div :class="['right-list', {'hide': showNestTask == true || hidePlanList}]"> -->
    <div :class="['right-list', {'hide': hidePlanList}]" v-cloak>
      <div class="title">
        <span>编辑航线</span>
        <span class="close-btn" @click="hideList(1)">X</span>
      </div>
      <div class="air-name">
          <!-- 航线名称 -->
          <el-input v-model="missionName" placeholder="航线名称"></el-input>
          <!-- 类型选择 -->
          <el-select
            v-model="airLineType"
            placeholder="航线类型"
            :popper-append-to-body="false"
            >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              >
            </el-option>
          </el-select>
          <!-- 架次选择 -->
          <el-select
            v-model="multiMission"
            placeholder="是否多架次"
            :popper-append-to-body="false"
            >
            <el-option
              v-for="item in multiOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              >
            </el-option>
          </el-select>
      </div>
      <div :class="['editor-main', {'readOnly': readOnly}]">
        <jsonEditor
          ref="editor"
          :value="jsonData"
          :readOnly="readOnly"
          >
        </jsonEditor>
      </div>
      <div class="btn-container" v-show="showBtn">
        <div class="btn default-btn" @click="hideList(1)">
          <span>退出</span>
        </div>
        <div class="btn-right">
          <div class="btn default-btn" @click="previewJson()">
            <span>预览</span>
          </div>
          <div class="btn save-btn" @click="saveJson()">
            <span>保存</span>
          </div>
        </div>
      </div>
      <!-- <div class="change-show" @click="hideList(1)">
        <img :src="imgurl" alt="">
      </div> -->
    </div>
    <!-- 航线信息 -->
    <!-- <div :class="['botttom-box', {'hide': showNestTask == false || hideNestTask}]"> -->
    <div :class="['botttom-box', {'hide': hideNestTask}, {'fix': hidePlanList}]" v-cloak>
      <InfoBox
        ref="infobox"
        :info="airInfo"
        :showInfoTime="false"
      ></InfoBox>
    </div>
    <!-- cesium -->
    <div class="map-container">
      <Earth
        ref="earth"
        @pointNum="handlePointNum(arguments)"
        @lineLength="handleLineLength($event)"
        @edit="handleEdit(arguments)"
        @pointIndex="handlePointIndex($event)"
        ></Earth>
    </div>
    <!-- 二三维切换 地图切换 -->
    <div class="layer-bar">
      <div class="layer-inline">
        <div :class="['scene-item', {active: sceneMode == '2D'}]" @click="handleSceneMode(1)">
          <span>2D</span>
        </div>
        <div :class="['scene-item', {active: sceneMode == '3D'}]" @click="handleSceneMode(2)">
          <span>3D</span>
        </div>
      </div>
      <div class="layer-inline">
        <div class="layer-item" @click="handleSwitch(1)">
          <img src="../../../air-plan/components/images/map1.png" alt="">
        </div>
        <div class="layer-item" @click="handleSwitch(2)">
          <img src="../../../air-plan/components/images/map2.png" alt="">
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Earth from '../../../air-plan/components/earth.vue';
import NestList from '../../../air-plan/components/nestList';
import AirrouteList from '../../../air-plan/components/airrouteList';
import InfoBox from '../../../air-plan/components/infoBox';
import jsonEditor from "../../../air-plan/components/jsonEditor.vue";

export default {
  data() {
    return {
      nestId: null,
      currMap: 2,
      nestPosition: [],
      createTaskInfo: null,
      airInfo: null,
      allInfo: null,
      drawer: true,
      showNestTask: false,
      hideNestTask: false,
      hidePlanList: false,
      imgurl: 'left',
      tabId: null, // 0:航线编辑， 1：航点飞行， 2：倾斜摄影
      showToolbar: false,
      showTips: false,

      alreadySetMouseEvent: false,
      pointNum: 0,//航点数
      currPointList: [],//坐标列表
      lineLength: 0,//航线长度
      editInfo: [],//编辑信息
      pointIndex: null,
      sceneMode: '2D',

      showBtn: false,//显示jsonEditor按钮
      // json数据
      jsonData: {
        "title": "JSON Example",
        "msg": "暂无json数据"
      },
      jsonDataSave: null,//航线编辑保存信息
      jsonDataPreview: null,//航线编辑预览信息
      readOnly: true,//编辑器内容是否只读
      missionName: '航线名称',//航线名称
      airLineType: null,//航线类型
      multiMission: null,//是否多架次
      // 航线类型选择
      typeOptions: [{
        value: '1',
        label: '1'
      }, {
        value: '2',
        label: '2'
      }, {
        value: '3',
        label: '3'
      }],
      // 是否多架次选择
      multiOptions: [{
        value: true,
        label: '多架次'
      }, {
        value: false,
        label: '单架次'
      }],
    };
  },
  components: {
    Earth,
    NestList,
    AirrouteList,
    InfoBox,
    jsonEditor
  },
  mounted() {
    // this.getJson()
  },
  methods: {
    // json编辑器显示控制
    hideList(key) {
      if(key == 0) {
        this.hideNestTask = !this.hideNestTask;
        if(this.imgurl == 'left') {
          this.imgurl = 'right'
        }else {
          this.imgurl = 'left'
        }
      };
      if(key == 1) {
        this.hidePlanList = true;
      };
    },
    
    // json编辑
    handleJsonEditor(info) {
      console.log(info);
      this.hidePlanList = !info;
    },
    // 切换基站航线和服务航线
    handleSwitchLIst(flag) {
      this.resetJsonEditor();
      this.$refs.earth.removeAir();
      this.jsonData = {msg: '未选择航线，请选择航线查看对应的Json数据'};
      this.readOnly = flag;
      if (flag) {
        this.showBtn = !flag;
      }else {
        setTimeout(() => {
          this.showBtn =!flag;
        }, 100);
      }
    },
    // 处理基站航线信息
    handleNestAirrouteInfo(taskDetails) {
      this.missionName = taskDetails.missionDetail.name;//航线名称
      this.airLineType = taskDetails.airLineType;//航线类型
      this.multiMission = taskDetails.multiMission;//是否多架次
      // infoBox相关信息
      this.airInfo = {
        pointCount: taskDetails.pointCount,
        predictMiles: taskDetails.airLineLength,
        predictFlyTime: taskDetails.predictFlyTime,
        photoCount: taskDetails.photoCount,
      };
      // 航线相关信息
      this.jsonData = taskDetails.missionDetail;
      // 航点坐标
      let airPointList = [];
      taskDetails.missionDetail.mission.forEach(item => {
        airPointList.push(
          item.wayPointLongitude,
          item.wayPointLatitude,
          item.wayPointAltitude
        )
      });
      this.$refs.earth.removeAir();
      this.$refs.earth.drawAir(airPointList);
    },
    // 处理云端航线信息
    handleServerAirrouteInfo(taskDetails) {
      this.missionName = taskDetails.name;//航线名称
      this.airLineType = taskDetails.airLineType;//航线类型
      this.multiMission = taskDetails.multiMission;//是否多架次
      // infoBox相关信息
      this.airInfo = {
        pointCount: taskDetails.pointCount,
        predictMiles: taskDetails.airLineLength,
        predictFlyTime: taskDetails.predictFlyTime,
        photoCount: taskDetails.photoCount,
      };
      // 航线相关信息
      let airLineMap = taskDetails.airLineMap, data = [], airPointList = [];
      this.jsonData = null;
      console.log('airLineMap', airLineMap);
      for(let index in airLineMap) {
        let missionItem = eval('('+airLineMap[index]+')');
        console.log(missionItem);
        data.push(missionItem);
        if (this.airLineType == 2) {
          missionItem.forEach(item => {
            airPointList.push(
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude
            )
          })
        };
        if (this.airLineType == 3) {
          missionItem.forEach(item => {
             airPointList.push(
              item.wayPointLongitude,
              item.wayPointLatitude,
              item.wayPointAltitude
             )
          }) 
        };
      };
      this.jsonData = {
        mission : eval('('+taskDetails.waypointList+')')
      };
      this.$refs.earth.removeAir();
      this.$refs.earth.drawAir(airPointList);
    },
    // json保存
    saveJson() {
      let json = this.$refs.editor.getValue();
      let jsonSave = eval('('+json+')').mission;

      this.jsonDataSave = {
        nestId: this.nestId,
        name: this.missionName,
        waypoints: JSON.stringify(jsonSave),
        multiMission: this.multiMission
      }
    },
    previewJson() {
      let json = this.$refs.editor.getValue();
      let waypointList = eval('('+json+')').mission;
      let airPointList = [];
      if (this.multiMission) {
        for(let i = 0; i < waypointList.length; i++) {
          if (this.airLineType == 2) {
            waypointList[i].forEach(item => {
              airPointList.push(
                item.aircraftLocationLongitude,
                item.aircraftLocationLatitude,
                item.aircraftLocationAltitude
              )
            })
          };
          if (this.airLineType == 3) {
            waypointList[i].forEach(item => {
              airPointList.push(
                item.wayPointLongitude,
                item.wayPointLatitude,
                item.wayPointAltitude
              )
            }) 
          };
        };
      }else {
        if (this.airLineType == 2) {
          waypointList.forEach(item => {
            airPointList.push(
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude
            )
          })
        };
        if (this.airLineType == 3) {
          waypointList.forEach(item => {
            airPointList.push(
              item.wayPointLongitude,
              item.wayPointLatitude,
              item.wayPointAltitude
            )
          }) 
        };
      }
      
      this.$refs.earth.removeAir();
      this.$refs.earth.drawAir(airPointList);
    },

    // 重置jsonEditor
    resetJsonEditor() {
      this.missionName = '航线名称';
      this.airLineType = null;
      this.multiMission = null;
      this. jsonData = {
        "title": "JSON Example",
        "msg": "暂无json数据"
      }
    },
    
    // 切换显示基站与任务列表
    handleShowNestTask(tag) {
      this.$refs.earth.drawNest(this.nestPosition,this.nestList);
      this.$refs.earth.drawCircle(this.nestPosition);
      if(tag) {
        this.$refs.tasklist.refreshTaskList();
        this.showToolbar = false;
        this.showTips = false;
        this.$refs.earth.resetMouseEvent(false);
        this.clear();
      };
      console.log(tag);
      this.showNestTask = tag;
    },
    // 切换显示任务编辑列表
    handleShowPlan(tag) {
      this.$refs.earth.drawNest(this.nestPosition);
      this.$refs.earth.drawCircle(this.nestPosition);
      console.log(tag);
      if(tag) {
        this.$refs.tasklist.refreshTaskList();
        this.$refs.infobox.resetAirInfo();
      };
      this.showNestTask = tag;
      this.showToolbar = false;
      this.showTips = false;
      this.$refs.earth.removeAir();
      this.$refs.earth.resetMouseEvent(false);
      this.clear();
    },
    // 基站id
    handleNestId(nest) {
      this.nestId = nest.id;
      this.nestPosition = [nest.lon, nest.lat, 1];
      this.$refs.earth.removeAir();
      this.$refs.earth.drawNest(this.nestPosition);
      this.$refs.earth.drawCircle(this.nestPosition);
      this.$refs.infobox.resetAirInfo();
      this.resetJsonEditor();
    },
    // 航线航点信息
    handleAirrouteInfo(info) {
      console.log('get info', info);
      this.$refs.earth.removeAir();
      this.$refs.earth.drawAir(info)
    },
    

    // 地图切换
    handleSwitch(id) {
      if(this.currMap == id) return;
      if(id == 1) {
        this.currMap = id;
        this.$refs.earth.handleSwitchMap(3, "street");
      };
      if(id == 2) {
        this.currMap = id;
        this.$refs.earth.handleSwitchMap(1, "satellite");
      }
    },
    handleSceneMode(i) {
      if(i == 1) {
        this.sceneMode = '2D';
        this.$refs.earth.changeSceneMode('2D');
      };
      if(i == 2) {
        this.sceneMode = '3D';
        this.$refs.earth.changeSceneMode('3D');
      };
    }
  },
};
</script>

<style lang="scss" scoped>
  [v-cloak]{
    display: none;
  }
  ::-webkit-scrollbar {display:none};
  .main-box {
    height: 100%;
    // height: 100%;
    position: relative;
    display: flex;
    color: white;
    // background: rgba(5, 29, 40, 1);
  }
  .change-show {
    cursor: pointer;
    position: relative;
    display: flex;
    top: 1rem;
    width: 0.2rem;
    height: 0.32rem;
    border-top-right-radius: 4px;
    border-bottom-right-radius: 4px;
    background: rgba(3, 31, 28, 0.8);
    img {
      margin-left: auto;
      margin-right: auto;
      width: 0.16rem;
    }
  }
  .change-show:hover {
    background: rgba(45, 134, 167, 0.74);
  }
  .left-list {
    position: absolute;
    width: 4.8rem;
    height: 100%;
    // padding-top: .64rem;
    left: 0;
    // background: rgba(5, 29, 40, 1);
  @include bgUrl("/img/", "/center_bgc.png");
    display: -webkit-inline-box;
    transition: left .3s linear;
    z-index: 99;
    &.hide {
      left: -4.8rem;
    }
    // 基站列表
    .nest-list {
      width: 50%;
      height: 100%;
      position: relative;
      @include borderSolid(1px, "op2MainColor");
      box-sizing: border-box;
      // 基站列表标题
      .nest-title {
        height: 0.4rem;
        display: flex;
        padding: 0 0.16rem;
        align-items: center;
        @include borderSolidBottom(1px, "op2MainColor");
        justify-content: space-between;
        // @include backgroundColor("op04MainColor")
      }
    }
    // 任务列表
    .task-list {
      width: 50%;
      height: 100%;
      left: 0;
      position: relative;
      @include borderSolid(1px, "op2MainColor");
      box-sizing: border-box;
    }
  }
  .right-list {
    position: absolute;
    display: inline-block;
    width: 7.2rem;
    height: 100%;
    @include borderSolid(1px, "op2MainColor");
    // background: rgba(5, 29, 40, 1);
    @include bgUrl("/img/", "/center_bgc.png");
    box-sizing: border-box;
    z-index: 99;
    transition: right .3s linear;
    right: 0;
    &.hide {
      right: -7.2rem;
    }
    .title {
      height: 0.4rem;
      border-bottom: 1px solid rgba(0, 198, 255, 0.2);
      padding: 0 0.16rem;
      line-height: 0.4rem;
      // box-sizing: border-box;
      span {
        vertical-align: middle;
      }
      .close-btn {
        float: right;
        cursor: pointer;
        @include fontColor("mainColor");
      }
    }

    .air-name {
      display: flex;
      justify-content: space-between;
      height: 0.36rem;
      line-height: 0.366rem;
      margin: 0.08rem 0.08rem 0 0.08rem;
      // padding: 0 0.08rem;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 2px;
      /deep/.el-input {
        width: 4rem;
        font-size: 0.14rem;
        background: none;
        .el-input__inner {
          height: 0.36rem;
          border-radius: 2px;
          background: none;
          background-color: rgba(255, 255, 255, 0)!important;
        }
      }
      /deep/.el-select {
        width: 1.4rem;
        .el-input {
          width: 1.4rem;
          .el-input__inner {
            padding-left: 0.15rem;
            padding-right: 0.3rem;
            font-size: 0.14rem;
            border-radius: 2px;
          }
          &.is-focus {
            .el-input__inner {
              @include borderColor("op6MainColor");
            }
          }
        }
        // .el-input__suffix {
        //   line-height: 100%;
        //   display: flex;
        //   vertical-align: middle;
        // }
        .el-input__icon {
          @include fontColor("op6MainColor");
          line-height: 0.36rem;
          &.is-reverse {
            @include fontColor("op8MainColor");
          }
        }
      }
      span {
        vertical-align: middle;
      }
    }
    .editor-main {
      height: calc(100% - 1.48rem);
      padding: 0.08rem;
      transition: .1s linear;
      &.readOnly {
        height: calc(100% - 1rem);
      }
    }
    .btn-container {
      display: flex;
      position: absolute;
      justify-content: space-between;
      height: 0.48rem;
      width: 7.2rem;
      padding: 0 0.16rem;
      bottom: 0;
      border-top: 1px solid rgba(0, 198, 255, 0.2);
      box-sizing: border-box;
      .btn {
        width: 0.88rem;
        height: 0.32rem;
        @include borderSolid(1px, "op2MainColor");
        opacity: 1;
        border-radius: 4px;
        text-align: center;
        margin-top: auto;
        margin-bottom: auto;
        line-height: 0.32rem;
        cursor: pointer;
        span {
          font-size: 0.14rem;
          height: 0.32rem;
          vertical-align: middle;
        }
        &.default-btn {
          @include fontColor("mainColor");
        }
        &.save-btn {
          float: right;
          margin-left: 0.16rem;
          color: #051D28;
          @include backgroundColor("mainColor");
        }
      }
      .btn:hover {
        &.default-btn {
          color: rgba(255, 255, 255, 0.8);
          @include backgroundColor("op2MainColor");
        }
        &.save-btn {
          color: rgba(255, 255, 255, 0.8);
          @include backgroundColor("op2MainColor");
        }
      }
      .btn-right {
        display: flex;
        float: right;
      }
    }
  }
  .botttom-box {
    position: absolute;
    display: flex;
    height: 1.2rem;
    left: 4.8rem;
    right: 7.2rem;
    bottom: 0;
    z-index: 97;
    transition: .3s linear;
    &.hide {
      bottom: -1.2rem;
    }
    &.fix {
      right: 0;
    }
  }
  // 地图容器
  .map-container {
    position: absolute;
    width: 100%;
    height: 100%;
    z-index: 0;
    // @include borderSolid(1px, "op2MainColor");
    border-left: none;
    box-sizing: border-box;
  }
  // 工具栏
  .toolbar {
    top: 0.8rem;
    right: 0.16rem;
    // background: rgba(5, 29, 40, 0.8);
    // @include borderSolid(1px, "op2MainColor");
    position: absolute;
    display: flex;
    .tool-btn {
      height: 0.32rem;
      width: 0.32rem;
      margin: 0 0.08rem;
      display: flex;
      cursor: pointer;
      // align-items: center;
      img {
        width: 0.32rem;
        height: 0.32rem;
        margin: auto;
      }
    }
    .tool-btn:hover {
      border-radius: 50%;
      @include backgroundColor("op2MainColor")
    }
  }
  // 地图切换
  .layer-bar {
    width: 88px;
    height: 88px;
    bottom: 0.2rem;
    right: 0.2rem;
    position: absolute;
    display: grid;
    z-index: 98;
    .layer-inline {
      width: 88px;
      height: 44px;
      display: flex;
      .scene-item {
        cursor: pointer;
        width: 34px;
        height: 34px;
        margin: 5px;
        border-radius: 4px;
        background: rgba(5, 29, 40, 0.8);
        @include borderSolid(1px, "op5MainColor");
        display: flex;
        span {
          width: 100%;
          text-align: center;
          margin-top: auto;
          margin-bottom: auto;
          color: rgba(255, 255, 255, 0.8);
        }
        &.active {
          background: rgba(15, 134, 134, 0.8);
          border: 1px solid rgba(14, 228, 199, 0.8);
        }
      }
      .layer-item {
        cursor: pointer;
      }
    }
  }
  //提示
  .tips {
    // height: 2rem;
    top: 1.8rem;
    right: 0.3rem;
    padding-bottom: 0.2rem;
    background: rgba(5, 29, 40, 0.8);
    @include borderSolid(1px, "op2MainColor");
    position: absolute;
    .close-btn {
      text-align: end;
      padding: 0.05rem 0.1rem;
      span {
        cursor: pointer;
        font-size: 0.14rem;
        color: rgba(255, 255, 255, 0.8);
      }
    }
    .textarea {
      display: flex;
      padding: 0.1rem 0.4rem 0 0.2rem;
      span {
        color: rgba(255, 255, 255, 0.8);
        width: 100%;
      }
    }
  }
  //选择器
  /deep/.el-select-dropdown {
    position: absolute;
    z-index: 1001;
    border-radius: 2px;
    background: rgba(5, 29, 40, 1);
    @include borderSolid(1px, "op2MainColor");
    box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
    box-sizing: border-box;
    margin-top: 0.1rem;
    .el-select-dropdown__item {
      color: rgba(255, 255, 255, 0.6);
      &.hover {
        background: none;
      }
      &.selected {
        @include fontColor("op8MainColor");
        @include backgroundColor("op1MainColor");
      }
    }
    .el-select-dropdown__item:hover {
      @include backgroundColor("op2MainColor");
    }
    .popper__arrow {
      display: none;
    }
  }

</style>
