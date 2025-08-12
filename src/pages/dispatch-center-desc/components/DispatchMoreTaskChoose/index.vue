<template>
  <ModalBox>
    <div class="moreTaskChoose">
      <i class="el-icon-close" @click="handleClose"></i>
      <div class="moreTaskChooseContent">
        <!-- <div class="taskHeader">
          <span>选择任务</span>
        </div> -->
        <div class="leftTaskList">
          <div class="listHeader">
            <span>任务</span>
            <div class="search">
              <el-input
                v-show="showQuery"
                v-model="queryTaskName"
                placeholder="请输入"
              />
              <img
                @click="showQuery = !showQuery"
                :src="
                  require('../../../air-plan/components/images/' +
                    $store.state.themes +
                    '/search.svg')
                "
              />
            </div>
          </div>
          <!-- 标签筛选 -->
          <TagSelecter
            :groupData="groupData"
            @click="chooseTag"
          />
          <!-- 任务类型筛选 -->
          <div
            class="task-type"
            id="task-type"
          >
            <div
              class="type-logo"
              v-for="(item, i) in taskTypeList"
              :key="i"
              v-show="item.show"
            >
              <img
                :src="require('../../../air-plan/components/images/' + $store.state.themes + '/' + item.imgurl + (item.active ? '2' : '1') + '.svg')"
                :title="item.name"
                @click="chooseType(item)"
              >
            </div>
          </div>
          <div class="taskInfoList" v-if="taskList.length">
            <div class="taskInfo" v-show="taskShow(item.name)" v-for="(item,index) in taskList" :key="index">
              <div class="topInfo">
                <el-checkbox :indeterminate="item.isIndeterminate" v-model="item.checkAll" @change="handleCheckAllVehicles(item,index)"></el-checkbox>
                <div class="info" @click="flodAndUnflod(index)">
                  <div class="name">
                    <img src="../../image/singleV.svg" alt="">
                    <span :title="item.name" @click.stop="flyTo(item)">{{item.name}}</span>
                  </div>
                  <div class="time">最后修改 {{$moment(item.modifyTime).format('YYYY-MM-DD HH:mm')}}</div>
                </div>
                <i class="el-icon-arrow-down" :class="{'rotate':item.isFlod}"></i>
              </div>
              <el-collapse-transition>
                <div class="bottomInfo" v-show="item.isFlod">
                  <el-checkbox-group v-model="item.checkVehicles" @change="handleCheckedVehiclesChange(item,index)">
                    <el-checkbox :label="item1.id" v-for="(item1,index1) in item.vehicles" :key="index1">
                      <span>{{item1.vehiclesName}}</span>
                      <span>{{item1.waypointsNum}}航点</span>
                      <span>{{item1.flightDistance && item1.flightDistance.toFixed(0) || 0}}m</span>
                    </el-checkbox>
                  </el-checkbox-group>
                </div>
              </el-collapse-transition>
            </div>
          </div>
          <div class="taskInfoList noData" v-if="!taskList.length">
            <img src="../../image/noData.svg" alt="">
          </div>
          <div class="taskFooter">
            <div class="chooseTaskNum" v-show="showTaskTotal">{{taskAndVehiclesNum}}</div>
            <div class="operationBtn">
              <div class="reset" @click="resetTask">重置</div>
              <div class="submit" @click="performTask">执行任务</div>
            </div>
          </div>
        </div>
        <!-- 航线信息 -->
        <div class="bottom-box" v-show="false" :class="hideInfoBox">
          <InfoBox ref="infobox" :info="airInfo" :showInfoTime="true"></InfoBox>
        </div>
        <!-- cesium -->
        <div class="map-container">
          <Earth
            ref="earth"
            :mold="mold"
          ></Earth>
        </div>
      </div>
    </div>
  </ModalBox>
</template>

<script>
import ModalBox from "@/components/modal-box";
import Earth from "@/pages/air-plan/components/earth.vue";
import TaskList from "@/pages/air-plan/components/taskList";
import InfoBox from "@/pages/air-plan/components/infoBox";
import TagSelecter from "@/pages/air-plan/components/common/tagSelecter.vue";
import DispatchMainLeftInfoTaskOpearted from "@/pages/dispatch-center-desc/components/DispatchMain/DispatchMainLeftInfo/DispatchMainLeftInfoTaskOpearted";

export default {
  data() {
    return {
      nestDesc: JSON.parse(sessionStorage.getItem("nest")).data,
      mold: 0, //终端类型，0：机巢，1：移动终端
      nestId: null, //机巢id
      nestName: "", //机巢名称
      nestAlt: 0,
      unitId: null, //区域id
      nest: null,
      nestType: null,
      nestPosition: [],
      showNestTask: true,
      hideNestTask: false,
      direction: "rtl",
      dynamicPlanShow: false, // 用于在动态模块显示infoBox
      showModeChange: false,
      airInfo: {},
      takeOffLandAlt: 0, // 起降高度
      groupData: [],
      selectGroup:0,
      // 任务模式列表
      taskTypeList: [
        // show: 是否显示当前模式入口, true: 显示, false: 隐藏
        // disabled: 是否禁用当前模式, true: 禁用, false: 启用
        // active: 是否筛选显示此模式任务, 请勿更改此项默认值
        {
          type: 3,
          name: "本地航线",
          show: true,
          disabled: false,
          active: false,
          imgurl: "local-type"
        },
        {
          type: 1,
          name: "全景采集",
          show: true,
          disabled: false,
          active: false,
          imgurl: "panorama-type"
        },
        {
          type: 2,
          name: "线状巡视",
          show: true,
          disabled: false,
          active: false,
          imgurl: "linear-type"
        },
        {
          type: 0,
          name: "航点飞行",
          show: true,
          disabled: false,
          active: false,
          imgurl: "point-type"
        },
        {
          type: 4,
          name: "动态规划",
          show: true,
          disabled: false,
          active: false,
          imgurl: "dynamic-type"
        },
        {
          type: 5,
          name: "精细巡检",
          show: false,
          disabled: false,
          active: false,
          imgurl: "accurate-type"
        },
        {
          type: 6,
          name: "正射影像",
          show: true,
          disabled: false,
          active: false,
          imgurl: "orthomorphism-type"
        },
        {
          type: 7,
          name: "倾斜摄影",
          show: true,
          disabled: false,
          active: false,
          imgurl: "tilt-type"
        },
        // {
        //   type: 8,
        //   name: '环绕飞行',
        //   show: true,
        //   disabled: false,
        //   active: false,
        //   imgurl: 'tilt-type',
        // },
        {
          type: 10,
          name: "变电站规划",
          show: true,
          disabled: false,
          active: false,
          imgurl: "substation-type"
        },
        // {
        //   type: 11,
        //   name: '环绕飞行',
        //   show: true,
        //   disabled: false,
        //   active: false,
        //   imgurl: 'surrounding-type',
        // }
        {
          type: 12,
          name: "通道巡视",
          show: false,
          disabled: false,
          active: false,
          imgurl: "substation-type"
        }
      ],
      seclectType:null,
      taskList:[],
      showTaskTotal:false,
      drawCheckTaskList:[],
      queryTaskName:'',
      showQuery:false,
      documentObj:null
    };
  },
  props: {
    createdTaskVisiable: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    hideInfoBox() {
      if (this.dynamicPlanShow) {
        return "";
      } else if (!this.showNestTask || this.hideNestTask) {
        return "hide";
      }
    },
    taskAndVehiclesNum(){
      let taskNum = 0,vehicles = 0
      this.taskList.forEach((item)=>{
        if(item.checkVehicles.length){
          taskNum = taskNum + 1
          vehicles = vehicles + item.checkVehicles.length
        }
      })
      if(taskNum > 0){
        this.showTaskTotal = true
      }else{
        this.showTaskTotal = false
      }
      return `已选 ${taskNum}个任务，共${vehicles}个架次`
    }
  },
  watch:{
    showTaskTotal(){
      if(!this.showTaskTotal){
        let position = [this.nestDesc.lon,this.nestDesc.lat,800]
        this.$refs.earth.flyToPosition(position,1)
      }
    }
  },
  components: {
    Earth,
    ModalBox,
    TaskList,
    InfoBox,
    DispatchMainLeftInfoTaskOpearted,
    TagSelecter,
  },
  methods: {
    // 全选某个架次
    handleCheckAllVehicles(item,index){
      let checkedVehicles = this.taskList[index].checkVehicles.length
      let vehiclesLength = this.taskList[index].vehicles.length
      if(checkedVehicles == vehiclesLength){
        this.taskList[index].checkAll = false
        this.taskList[index].isIndeterminate = false
        this.taskList[index].checkVehicles = []
        this.removeCheckAllRoute(item)
      }else{
        this.taskList[index].checkAll = true
        this.taskList[index].isIndeterminate = false
        let checkedList = []
        this.taskList[index].vehicles.forEach((item,index)=>{
          checkedList.push(item.id)
        })
        this.taskList[index].checkVehicles = checkedList
        this.drawCheckAllRoute(item)
      }
    },
    // 勾选架次
    handleCheckedVehiclesChange(item,index){
      if(!this.taskList[index].checkVehicles.length){
        this.taskList[index].checkAll = false
        this.taskList[index].isIndeterminate = false
        this.removeCheckAllRoute(item)
      }else if(this.taskList[index].checkVehicles.length == this.taskList[index].vehicles.length){
        this.taskList[index].checkAll = true
        this.taskList[index].isIndeterminate = false
        this.drawCheckAllRoute(item)
      }else{
        this.taskList[index].checkAll = false
        this.taskList[index].isIndeterminate = true
        this.singleCheckRoute(item)
      }
    },
    // 全选某个任务
    drawCheckAllRoute(item){
      let findIndex = this.drawCheckTaskList.findIndex(item1 => item1.id == item.id)
      if(findIndex == -1){
        this.drawCheckTaskList.push({...item})
      }else{
        this.drawCheckTaskList.splice(findIndex,1,{...item})
      }
      this.hangxiandetail(item)
    },
    // 取消全选某个架次
    removeCheckAllRoute(item){
      let findIndex = this.taskList.findIndex(item1 => item1.id == item.id)
      let drawCheckFindIndex = this.drawCheckTaskList.findIndex(item1 => item1.id == item.id)
      this.taskList[findIndex].vehicles.forEach(item=>{
        this.$refs.earth.moreTaskRemoveAir(item.id);
      })
      this.drawCheckTaskList.splice(drawCheckFindIndex,1)
    },
    // 新增或删除架次
    singleCheckRoute(item){
      let findIndex = this.drawCheckTaskList.findIndex(item1 => item1.id == item.id)
      if(findIndex == -1){
        this.drawCheckTaskList.push({
          ...item
        })
        this.hangxiandetail(item)
      }else{
        if(item.checkVehicles.length > this.drawCheckTaskList[findIndex].checkVehicles.length){
          this.hangxiandetail(item)
        }else{
          this.drawCheckTaskList[findIndex].checkVehicles.forEach(checkItem=>{
            let removeIndex = item.checkVehicles.findIndex(item1 =>item1 == checkItem)
            if(removeIndex == -1){
              this.$refs.earth.moreTaskRemoveAir(checkItem);
            }
          })
        }
        this.drawCheckTaskList.splice(findIndex,1,{...item})
      }
    },
    flyTo(item){
      if(item.checkVehicles.length){
        this.$refs.earth.moreTaskFly(item.checkVehicles[0]);
      }
    },
    // 列表折叠与展开
    flodAndUnflod(index){
      this.taskList[index].isFlod = !this.taskList[index].isFlod
    },
    chooseTag(value) {
      this.selectGroup = value.id
      this.getTaskListByGroupId()
    },
    //任务类型筛选
    chooseType(item) {
      if (item.active) {
        // 取消筛选
        item.active = false;
        this.seclectType = null
      } else {
        // 筛选
        this.taskTypeList.forEach(item => {
          item.active = false;
        });
        item.active = true;
        this.seclectType = item.type;
      }
      this.getTaskListByGroupId();
    },
    // 重置任务
    resetTask(){
      this.taskList.forEach(item=>{
        item.checkAll = false
        item.isIndeterminate = false
        item.checkVehicles = []
      })
      this.drawCheckTaskList.forEach(item=>{
        item.checkVehicles.forEach((item1)=>{
          this.$refs.earth.moreTaskRemoveAir(item1);
        })
      })
      this.drawCheckTaskList = []
    },
    // 执行任务
    performTask(){
      if(!this.showTaskTotal){
        this.$message.info('请先选择任务',3)
        return
      }
      let vehiclesList = []
      this.drawCheckTaskList.forEach((item,index)=>{
        item.checkVehicles.forEach(item1=>{
          let vIndex = item.vehicles.findIndex(item2 => item2.id == item1)
          vehiclesList.push({
            id:item1,
            name:item.vehicles[vIndex].code,
            takeOffLandAlt:item.vehicles[vIndex].takeOffLandAlt || 0,
            heightPoint:item.vehicles[vIndex].heightPoint || 0,
            photoCount:item.vehicles[vIndex].photoCount || 0,
            videoCount:item.vehicles[vIndex].videoCount || 0,
            videoLength:item.vehicles[vIndex].videoLength || 0
          })
        })
      })
      this.$emit('handleCheckVehiclesList',{
        vehiclesList,
        drawCheckTaskList:this.drawCheckTaskList
      })
      console.log('vehiclesList',vehiclesList);
    },
    getTaskListByGroupId(){
      // this.taskList = []
      let querySrc = ''
      if(this.seclectType != null){
        querySrc = `/task/list/task/${this.nestDesc.id}/${this.selectGroup}/${this.seclectType}`
      }else{
        querySrc = `/task/list/task/${this.nestDesc.id}/${this.selectGroup}`
      }
      this.$get(querySrc).then(
        (res) => {
          if (res.code === 20000) {
            const { taskList } = res.param
            taskList.forEach( item =>{
              item.checkAll = false
              item.isIndeterminate = false
              item.checkVehicles = []
              item.isFlod = false
              if(item.vehicles.length){
                item.vehicles.forEach((item1)=>{
                  if(item.vehicles.length == 1){
                    item1.vehiclesName = '架次1'
                  }else{
                    let codeArr = item1.code.split('-')
                    item1.vehiclesName = codeArr[1]
                  }

                })
              }
            })
            this.taskList = taskList;
            if(this.drawCheckTaskList.length){
              this.drawCheckTaskList.forEach(item => {
                let findIndex = this.taskList.findIndex(item1 => item1.id == item.id)
                this.taskList.splice(findIndex,1,{...item})
              })
            }
            // console.log('this.taskList: ', this.taskList);
          } else if(res.code == 40004) {
            this.$message.info(res.msg)
            this.taskList = [];
          }else{
            this.$message.error(res.msg)
            this.taskList = [];
          }
        }
      );
    },
    hangxiandetail(item) {
      if (item.type == 3 || item.type == 0) {
        this.choosePointTask(item)
      } else if (item.type == 1 || item.type == 2) {
        this.choosePanoramaTask(item);
      } else if (item.type == 4) {
        this.chooseDynamicTask(item);
      } else if (item.type == 5){
        this.chooseFineInspection(item)
      } else if (item.type == 6 || item.type == 7) {
        // 正射、倾斜
        this.chooseUnifyTask(item)
      } else if (item.type == 10) {
        // 变电站
        this.chooseSubstationTask(item)
      }
    },
    // 设置最高点
    setHeightPoint(item,heightPoint,index = 0){
      let findIndex = this.taskList.findIndex(item1 => item1.id == item.id)
      let drawFindIndex = this.drawCheckTaskList.findIndex(item1 => item1.id == item.id)
      this.taskList[findIndex].vehicles[index].heightPoint = heightPoint
      this.drawCheckTaskList[drawFindIndex] = {...this.taskList[findIndex]}
    },
    choosePointTask(item) {
      this.$get(`/task/find/task/details/${item.id}`).then((res) => {
        if (res.code != 20000) {
          // this.msgWarning(res.msg);
        } else {
          let taskDetails = res.param.taskDetailsDto;
          this.airrouteInfo = taskDetails.airLineMap;
          // console.log('this.airrouteInfo: ', this.airrouteInfo);
          if (this.airrouteInfo.length == 0) {
            console.log("no airroute");
            return;
          }
          for (let key in this.airrouteInfo) {
            this.handleAirroute(
              this.airrouteInfo[key],
              taskDetails.airLineType,
              item
            );
          }
        }
      });
    },
    async chooseUnifyTask(item) {
      const { code, param, msg }  = await this.$get(`task/find/unify/task/detail/${item.id}`);
      if (code === 20000) {
        const { unifyTaskDto } = param;
        this.handleUnitfyTask(item, unifyTaskDto)
      } else {
        this.$message.error(msg)
      }
    },
    handleUnitfyTask(item1, param) {
      let findIndex = this.taskList.findIndex(item => item.id == item1.id)
      let vehiclesList = this.taskList[findIndex].vehicles
      const {
        mapConfigs: { points },
      } = JSON.parse(param.unifyAirLineJson);
      item1.checkVehicles.forEach(item=>{
        let info = [];
        let infoIndex = vehiclesList.findIndex(item1 => item1.id == item)
        let heightPoint = 0
        let potData = points
        if (Array.isArray(points[infoIndex])) {
          potData = points[infoIndex];
        }
        potData.forEach((item2) => {
          heightPoint = item2.location.alt > heightPoint ? item2.location.alt : heightPoint
          info.push(item2.location.lng, item2.location.lat, item2.location.alt);
        });
        this.setHeightPoint(item1,heightPoint,infoIndex)
        this.$refs.earth.moreTaskDrawAir(item,info,item1.vehicles[infoIndex].code);
      })
    },
    chooseSubstationTask(item) {
      const SUB_LOCAL = 0, SUB_DYNAMIC = 1;
      if (item.subType === SUB_LOCAL) {
        this.choosePointTask(item);
      }else if (item.subType === SUB_DYNAMIC) {
        this.chooseDynamicTask(item);
      }
    },
    async choosePanoramaTask(item) {
      // this.currentTask = id;
      const { code, param, msg } = await this.$get(
        `task/find/unify/task/detail/${item.id}`
      );
      if (code === 20000) {
        const { unifyTaskDto } = param;
        this.handlePanoramaTask(item, unifyTaskDto);
      } else {
        this.$message.error(msg);
      }
    },
    chooseDynamicTask(item) {
      let findIndex = this.taskList.findIndex(item1 => item1.id == item.id)
      let vehiclesList = this.taskList[findIndex].vehicles
      this.$get(`task/find/unify/detail/line/points/${item.id}`).then((res) => {
        if (res.code == 20000) {
          const { lineList } = res.param.taskDetailsDto
          item.checkVehicles.forEach((item4) => {
            let info = []
            let infoIndex = vehiclesList.findIndex(item1 => item1.id == item4)
            let heightPoint = 0
            lineList[infoIndex].airLineList.forEach(item2=>{
              heightPoint = item2.aircraftLocationAltitude > heightPoint ? item2.aircraftLocationAltitude : heightPoint
              info.push(
                item2.aircraftLocationLongitude,
                item2.aircraftLocationLatitude,
                item2.aircraftLocationAltitude
              );
            })
            this.setHeightPoint(item,heightPoint,infoIndex)
            this.$refs.earth.moreTaskDrawAir(item4,info,item.vehicles[infoIndex].code);
          });
        } else {
          this.$message.error(msg);
        }
      });
    },
    handlePanoramaTask(item1, param) {
      if (param) {
        this.airInfo = {
          pointCount: param.pointCount,
          predictMiles: param.predictMiles || 0,
          predictFlyTime: param.predictFlyTime,
          photoCount: param.photoCount,
        };
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        let heightPoint = 0
        points.forEach((item) => {
          heightPoint = item.location.alt > heightPoint ? item.location.alt : heightPoint
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.setHeightPoint(item1,heightPoint)
        this.$refs.earth.moreTaskDrawAir(item1.checkVehicles[0],info,item1.vehicles[0].code);
      }
    },
    handleAirroute(airrouteInfo, airLineType, item) {
      let fromatData = [],
        airPointList = [];
      let airData =
        typeof airrouteInfo === "string"
          ? eval("(" + airrouteInfo + ")")
          : airrouteInfo;
      // console.log('airData: ', airData);
      let heightPoint = 0
      if (airLineType == 3) {
        airData.forEach((item) => {
          heightPoint = item.wayPointAltitude > heightPoint ? item.wayPointAltitude : heightPoint
          airPointList.push(
            item.wayPointLongitude,
            item.wayPointLatitude,
            item.wayPointAltitude
          );
        });
      } else {
        airData.forEach((item) => {
          heightPoint = item.aircraftLocationAltitude > heightPoint ? item.aircraftLocationAltitude : heightPoint
          airPointList.push(
            item.aircraftLocationLongitude,
            item.aircraftLocationLatitude,
            item.aircraftLocationAltitude
          );
        });
      }
      this.setHeightPoint(item,heightPoint)
      this.$refs.earth.moreTaskDrawAir(item.checkVehicles[0],airPointList,item.vehicles[0].code);
    },
    async chooseFineInspection(item) {
      try {
        const { code, param, msg } = await this.$get(
          `task/find/fine/insp/task/details/${item.id}`
        );
        if (code === 20000) {
          let taskDetailsDto = param.fineInspTaskDto;
          let { routeMap } = taskDetailsDto,
            routeArr = [];
          Object.keys(routeMap).forEach(key => {
            if (routeMap[key]) {
              routeArr = routeArr.concat(routeMap[key]);
            }
          });     
          let heightPoint = 0
          let airPointList = []
          routeArr.forEach((item) => {
            heightPoint = item.aircraftLocationAltitude > heightPoint ? item.aircraftLocationAltitude : heightPoint
            airPointList.push(
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude
            );
          });
          console.log('routeArr: ', routeArr);
          this.setHeightPoint(item,heightPoint)
          this.$refs.earth.moreTaskDrawAir(item.checkVehicles[0],airPointList,item.vehicles[0].code);
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
      }
    },
    taskShow(name) {
      if (this.queryTaskName != "") {
        if (name.indexOf(this.queryTaskName) != -1) {
          return true;
        } else {
          return false;
        }
      } else {
        return true;
      }
    },
    // 获取标签列表
    getGroupList() {
      this.groupData = [];
      this.$post("/sysTag/listSysTagBy", {
        nestId: this.nestId,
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
            return function (a, b) {
              var value1 = a[property];
              var value2 = b[property];
              return value1 - value2;
            };
          }
          this.groupData = this.groupData.sort(compare("seq"));
          this.groupData.unshift({ name: "全部分组", id: 0 });
        }
      });
    },
    // 关闭图层列表
    handleClose() {
      this.$emit("closeTaskChoose");
    },
    // 清除航点
    clear() {
      console.log("clear");
      this.$refs.earth.removeAllPoints();
      this.$refs.planList && this.$refs.planList.clearEditPoint();
      this.$refs.panorama && this.$refs.panorama.clearAllPoints();
    },
    //监听鼠标滚轮事件
    setScroolFun() {
      this.documentObj = document.getElementById("task-type"); // 获取DOM元素节点
      this.documentObj.addEventListener(
        "DOMMouseScroll",
        this.handlerMouserScroll,
        false
      );
      this.documentObj.addEventListener(
        "mousewheel",
        this.handlerMouserScroll,
        false
      );
    },
    handlerMouserScroll(event) {
      let detail = event.wheelDelta || event.detail;
      let moveForwardStep = -1;
      let moveBackStep = 1;
      let step = 0;
      step = detail > 0 ? moveForwardStep * 10 : moveBackStep * 10;
      this.documentObj.scrollLeft = this.documentObj.scrollLeft + step;
    }
  },
  mounted() {
    this.setScroolFun()
    let btnshow = JSON.parse(localStorage.getItem("btnshow"));
    btnshow.forEach((item, i) => {
      this.taskTypeList.forEach((items, i) => {
        if (item.name == items.name) {
          items.show = item.active;
        }
      });
    });
    this.nestType = this.nestDesc.nestType;
    this.nestId = this.nestDesc.id;
    this.nestName = this.nestDesc.nestName;
    this.nestPosition = [
      this.nestDesc.lon,
      this.nestDesc.lat,
      this.nestDesc.alt,
    ];
    this.unitId = Number(localStorage.getItem("unit"));
    this.getGroupList();
    this.selectGroup = 0
    this.getTaskListByGroupId()
    // setTimeout(() => {
    this.$refs.earth.removeAir();
    if (this.nestPosition[0] != undefined) {
      this.$refs.earth.drawNest(this.nestPosition, this.nestDesc);
      this.$refs.earth.drawCircle(this.nestPosition);
    }
    this.$refs.infobox.resetAirInfo();
    // }, 100);
  },
  beforeDestroy() {
    if (!this.documentObj) return;
    this.documentObj.removeEventListener(
      "DOMMouseScroll",
      this.handlerMouserScroll
    );
    this.documentObj.removeEventListener(
      "mousewheel",
      this.handlerMouserScroll
    );
  }
};
</script>

<style lang="scss" scoped>
.moreTaskChoose {
  position: relative;
  width: 13.14rem !important;
  height: 7.78rem !important;
  color: #fff;
  font-size: 0.14rem;
  padding: .4rem .16rem .16rem .16rem;
  box-sizing: border-box;
  // @include borderSolid(1px, "op2MainColor");
  background: url('../../image/green/more_task_Bg.svg');
  .moreTaskChooseContent{
    width: 100%;
    height: calc(100% - 0.05rem);
    position: relative;
    @include borderSolid(1px, "op2MainColor");
    background-color: #051d28;
  }
}
// .taskHeader {
//   height: 0.4rem;
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   padding: 0 0.16rem;
//   box-sizing: border-box;
//   @include borderSolidBottom(1px, "op2MainColor");
// }
.el-icon-close {
  position: absolute;
  top: .15rem;
  right: .2rem;
  cursor: pointer;
  &:hover {
    font-size: 0.15rem;
  }
}
.leftTaskList {
  position: absolute;
  right: 0;
  width: 3.2rem;
  height: 100%;
  border-left: none !important;
  box-sizing: border-box;
  .listHeader {
    width: 100%;
    height: 0.4rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    @include borderSolidBottom(1px, "op2MainColor");
    box-sizing: border-box;
    padding:0 .16rem;
    img {
      width: 0.16rem;
      height: 0.16rem;
      margin-left: .05rem;
      cursor: pointer;
    }
    .search{
      display: flex;
      align-items: center;
      /deep/.el-input__inner{
        width: 1.6rem;
        font-size: .14rem;
        height: .28rem;
        background: none;
        @include fontColor('mainColor');
        @include borderSolid(1px, "op5MainColor");
      }
    }
  }
  .task-type {
    height: 0.4rem;
    display: flex;
    align-items: center;
    @include borderSolidBottom(1px, "op2MainColor");
    overflow-x: auto;
    width: 100%;
    .type-logo {
      width: 0.4rem;
      cursor: pointer;
    }
    img {
      width: 0.3rem;
      height: 0.3rem;
      padding-left: 8px;
    }
  }
  .taskInfoList{
    height: calc(100% - 2.1rem);
    overflow: auto;
    .taskInfo{
      .topInfo{
        display: flex;
        align-items: center;
        width: 100%;
        height: .67rem;
        padding: 0 .16rem;
        box-sizing: border-box;
        @include borderSolidBottom(1px, "op2MainColor");
        cursor: pointer;
        /deep/.el-checkbox{
          margin-right: .14rem;
        }
        .info{
          width: 86%;
          .name{
            display: flex;
            align-items: center;
            margin-bottom: .05rem;
            img{
              width: .18rem;
              height: .185rem;
              margin-right: .08rem;
            }
            span{
              max-width: 87%;
              white-space:nowrap;
              overflow:hidden;
              text-overflow:ellipsis;
            }
          }
          .time{
            width: 100%;
            white-space:nowrap;
            overflow:hidden;
            text-overflow:ellipsis;
            font-size: .12rem;
            color: rgba(255, 255, 255, 0.6);
          }
        }
        .el-icon-arrow-down{
          transition: all .5s;
        }
        .rotate{
          transform: rotate(-180deg);
        }
      }
      .bottomInfo{
        padding-left:.45rem;
        box-sizing: border-box;
        background-color: #02141D;
        /deep/.el-checkbox{
          width: 100%;
          display: flex;
          align-items: center;
          padding: .04rem 0;
        }
        /deep/.el-checkbox__label{
          width: 90%;
          display: flex;
          span{
            width: 33.3%;
            color: #fff;
          }
        }
      }

    }
  }
  .noData{
    display: flex;
    justify-content: center;
    align-items: center;
    img{
      width: .92rem;
      height: 1.07rem;
    }
  }
  .taskFooter{
    width: 100%;
    position: absolute;
    bottom: 0;
    .chooseTaskNum{
      width: 100%;
      height: .37rem;
      display: flex;
      justify-content: center;
      align-items: center;
      background: rgba(255,255,255,0.04);
      @include borderSolidBottom(1px, "op2MainColor");
    }
    .operationBtn{
      width: 100%;
      height: .48rem;
      display: flex;
      align-items: center;
      justify-content: space-around;
      padding: 0 1%;
      box-sizing: border-box;
      .reset,.submit{
        width: 47%;
        height: .32rem;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: .04rem;
        cursor: pointer;
      }
      .reset{
        border: 1px solid rgba($color: #fff, $alpha: .6);
        color: #fff;
        &:hover{
          border: 1px solid rgba($color: #fff, $alpha: 1);
        }
        &:active{
          border: 1px solid rgba($color: #fff, $alpha: .6);
        }
      }
      .submit{
        @include backgroundColor("op9MainColor");
        color: #051D28;
        &:hover{
          @include backgroundColor("mainColor");
        }
        &:active{
          @include backgroundColor("op8MainColor");
        }
      }
    }
  }
}
.bottom-box {
  position: absolute;
  width: calc(100% - 3.2rem);
  right: 0;
  height: 1.2rem;
  bottom: 0rem;
  z-index: 999;
  transition: bottom 0.3s linear;
  &.hide {
    bottom: -1.2rem;
  }
}
// 地图容器
.map-container {
  position: absolute;
  left: 0;
  width: calc(100% - 3.2rem);
  height: 100%;
  z-index: 0;
  // @include borderSolid(1px, "op2MainColor");
  border-left: none;
  box-sizing: border-box;
  /deep/.cesium-viewer-animationContainer {
    display: none;
  }
  /deep/.cesium-viewer-bottom {
    display: none;
  }
}
.mode_container {
  position: absolute;
  bottom: 1.2rem;
  right: calc(34% - 0.7rem);
  width: 2.96rem;
  z-index: 999;
}
/deep/.taskParameter {
  bottom: auto;
  top: 0.16rem;
  .parameterRecording {
    width: 40% !important;
  }
}
/deep/::-webkit-scrollbar{
  width: 2px;
  height: 0px;
}
</style>
<style lang="scss">
.el-tooltip__popper {
  z-index: 100002 !important;
}
:focus-visible {
  outline: none !important;
}
.el-checkbox__input.is-checked .el-checkbox__inner, .el-checkbox__input.is-indeterminate .el-checkbox__inner{
  @include backgroundColor("op9MainColor");
  @include borderColor("op9MainColor")
}
</style>