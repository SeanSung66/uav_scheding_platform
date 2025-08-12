<template>
  <div class="fine-inspect" v-loading="isSavingTask">
    <AirHeader @go-back="goBack">
      <slot>精细巡检</slot>
    </AirHeader>
    <AirMissionInfo
      :createInfo="createInfo || editTaskInfo"
      @changeMisstion="changeMisstion"
    />
    <!-- <TagSelecter
      :groupData="groupData"
      :defaultTagId="defaultTagId"
      @click="chooseTag"
    /> -->
    <AirRouteInfo
      :predictMiles="lineDistanceSum"
      :pointNum="pointCount"
      :photoCount="photoCount"
      :predictFlyTime="predictFlyTime"
    />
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
    <div class="set-line">
      <div class="set-progress" v-if="showAirInfo">
        <div class="pro-txt">起降高度</div>
        <div class="pro-div">
          <div
            class="pro-btn"
            @click="
              calculate({
                type: 'decrease',
                limit: uniformHeightMinLimit,
                name: 'landingHeight',
              })
            "
          >
            <span>-</span>
          </div>
          <el-slider
            v-model="landingHeight"
            :min="6"
            :max="500"
            :show-tooltip="false"
            @change="(value) => handleInput('landingHeight', value)"
          >
          </el-slider>
          <div
            class="pro-btn"
            @click="
              calculate({ type: 'increase', limit: 500, name: 'landingHeight' })
            "
          >
            <span>+</span>
          </div>
          <div>
            <input
              v-model="landingHeight"
              class="pro-input"
              :min="6"
              max="500"
              maxlength="3"
              @input="() => handleInput('landingHeight', landingHeight)"
            />
            <span>m</span>
          </div>
        </div>
      </div>
      <div class="set-progress" v-if="showAirInfo">
        <div class="pro-txt">往返速度</div>
        <div class="pro-div">
          <div
            class="pro-btn"
            @click="
              calculate({ type: 'decrease', limit: 1, name: 'flightVelocity2' })
            "
          >
            <span>-</span>
          </div>
          <el-slider
            v-model="flightVelocity2"
            :min="1"
            :max="15"
            :show-tooltip="false"
            @change="(value) => handleInput('flightVelocity2', value)"
          >
          </el-slider>
          <div
            class="pro-btn"
            @click="
              calculate({ type: 'increase', limit: 15, name: 'flightVelocity2' })
            "
          >
            <span>+</span>
          </div>
          <div>
            <input
              v-model="flightVelocity2"
              class="pro-input"
              max="120"
              maxlength="3"
              @input="() => handleInput('flightVelocity2', flightVelocity2)"
            />
            <span>m/s</span>
          </div>
        </div>
      </div>
      <div class="set-progress" v-if="showAirInfo">
        <div class="pro-txt">绕塔速度</div>
        <div class="pro-div">
          <div
            class="pro-btn"
            @click="
              calculate({ type: 'decrease', limit: 1, name: 'flightVelocity' })
            "
          >
            <span>-</span>
          </div>
          <el-slider
            v-model="flightVelocity"
            :min="1"
            :max="15"
            :show-tooltip="false"
            @change="(value) => handleInput('flightVelocity', value)"
          >
          </el-slider>
          <div
            class="pro-btn"
            @click="
              calculate({ type: 'increase', limit: 15, name: 'flightVelocity' })
            "
          >
            <span>+</span>
          </div>
          <div>
            <input
              v-model="flightVelocity"
              class="pro-input"
              max="120"
              maxlength="3"
              @input="() => handleInput('flightVelocity', flightVelocity)"
            />
            <span>m/s</span>
          </div>
        </div>
      </div>
      <div class="mini-info" v-if="!showAirInfo">飞行参数</div>
      <div class="switch-btn" @click="showAirInfo=!showAirInfo">
        <div :class='["rotate", showAirInfo?"rotated":""]'></div>
      </div>
    </div>
    
    <div class="tower">
      <SelectorTree
        ref="checkboxtree"
        :tags="tags"
        :typeTreeData="typeTreeData"
      />
      <div class="tower-list" v-loading="loading">
        <div class="title">杆塔台账</div>
        <div class="list-content" v-if="towerList.length">
          <div 
            v-for="(item, index) in towerList"
            :key="item.id"
            class="list-item"
          >
            <el-checkbox 
              @change="handleChange($event, index)"
              v-model="towerCheckedList[index]"
            >
              {{item.towerName}}
            </el-checkbox>
            <img 
              @click="showTowerDetail(item, index)" 
              :src="require(`./images/${$store.state.themes}/detail.svg`)" 
              v-if="selectedAirLine.filter(line=>line.id===item.id).length"
            />
          </div>
        </div>
        <div class="no-tower" v-else>暂无台账，请先上传航线包</div>
      </div>
    </div>
    <div class="bottom">
      <div class="bottom-sum">已选 {{ checkedNum }} 级塔</div>
      <div class="btn-bottom">
        <div class="btn" :style="{'width': $isOperation() ? '31%' : '45%'}" @click="createAirLine">生成航线</div>
        <div class="btn" @click="saveMission('perform')" v-if="$isOperation() && mold===0">保存并执行</div>
        <div class="btn" :style="{'width': $isOperation() ? '31%' : '45%'}" @click="saveMission('save')">保存</div>
      </div>
    </div>
    <div class="air-detail" v-if="showDetail">
      <div class="air-header">
        <div class="title">
          {{towerList[detailIndex].towerName}}
        </div>
        <div class="close" @click="closeDetail"><img :src="require('./images/'+$store.state.themes+'/close.svg')" /></div>
      </div>
      <div class="detail-show">
        <span @click="airPotDetailshow=!airPotDetailshow">{{airPotDetailshow ? "隐藏航点详情":"显示航点详情"}}</span>
      </div>
      <div class="air-list">
        <div v-for="(item, index) in airList" :key="item.id" class="item">
          <!-- <div class="name">{{item.name}}</div> -->
          <div class="airpot-name">
            <span
              :class="[potActive===index ? 'active':'']"
              @click.stop="highlightPot(index)"
            >
              {{`${index+1}:${item.waypointType===0?"拍照点":"辅助点"}`}}
            </span>
            <img :src=" require('./images/' + $store.state.themes + '/' + (airPotEditIdx == index ? 'edit' : 'editon') + '.svg')"
              alt
              class="airpot-w"
              :title="'修改拍照点名称'"
              @click.stop="handleEditAirPot(index)"
            />
          </div>
          <div class="photoname-input">
            <span v-if="airPotEditIdx!==index">{{item.byname}}</span>
            <input v-else v-model="item.byname" />
            <!-- <span v-else>输入框</span> -->
          </div>
          <div class="lonlat" v-if="airPotDetailshow">经纬度：{{`${item.aircraftLocationLongitude.toFixed(6)},${item.aircraftLocationLatitude.toFixed(6)}`}}</div>
          <div class="lonlat" v-if="airPotDetailshow">海拔：{{item.aircraftLocationAltitude.toFixed(4)}}</div>
          <div class="lonlat" v-if="item.waypointType===0&&airPotDetailshow">飞机朝向：{{item.aircraftYaw}}</div>
          <div class="lonlat" v-if="item.waypointType===0&&airPotDetailshow">云台俯仰：{{item.gimbalPitch}}</div>
          <div class="lonlat" v-if="item.waypointType===0&&airPotDetailshow">
            航点信息：{{item.photoPositionList[0].displayName || ""}}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import AirHeader from "./common/airHeader";
import AirMissionInfo from "./common/airMissionInfo";
import AirRouteInfo from "./common/airRouteInfo";
import SelectorTree from './common/selectorTree.vue';
// import TagSelecter from "./common/tagSelecter";
import { hopRoute } from './js/hopRoute'

export default {
  props: {
    editNestId: Number,
    createInfo: Object,
    editTaskInfo: Object,
    unitId: Number,
    mold: Number,
    nest: Object,
    groupData: [],
  },
  data() {
    return {
      taskName: "", // '任务名称',
      description: '任务描述',
      pointNum: 0,
      predictFlyTime: 0,
      photoCount: 0,
      tagId: null,
      pointCount: 0,
      lineDistanceSum: 0,
      landingHeight: 6, // 起降高度
      flightVelocity: 1, // 
      flightVelocity2: 1,
      isChoose: 0,
      fileList: [], //上传的文件列表
      towerList: [],
      airList: [],
      checkedNum: 0,
      loading: false,
      showDetail: false,
      detailIndex: 0,
      showType: false,
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      typeTreeData: JSON.parse(localStorage.getItem('taskCheckedList')).map(item=>{
        return {
          label: item.name,
          id: item.id
        }
      })
      // [
      //   { id: "1,", label: "变电站", children: [
      //     { id: "4", label: "缺陷识别"},
      //     { id: "5", label: "表计读数"},
      //     { id: "6", label: "红外测温"}
      //   ] },
      //   { id: "2,", label: "水务", children: [
      //     { id: "7", label: "河道巡查"},
      //     { id: "8", label: "排污检测"},
      //     { id: "9", label: "管道巡查"}
      //   ] }
      // ]
      ,
      tags: [
        // { name: '标签一' },
        // { name: '标签二' },
        // { name: '标签三' },
        // { name: '标签四' }
      ],
      isSavingTask: false,
      towerCheckedList: [],
      potActive: -1,
      airPotEditIdx: -1,
      airPotDetailshow: true,
      showAirInfo: true,
      zipName: null
    }
  },
  // watch: {
  //   flightVelocity: function(val) {
  //     this.predictFlyTime = this.lineDistanceSum / val;
  //   }
  // },
  components: {
    AirHeader,
    // AirInfo
    AirMissionInfo,
    AirRouteInfo,
    SelectorTree,
    // TagSelecter
  },
  beforeDestroy() {
    this.$emit("changeSceneModeFineIns");
    this.clearEarthData();
  },
  created() {
    this.selectedAirLine = []; // 保存所有勾选过的航线
    // console.log("mounted info: ", this.createInfo, this.editTaskInfo);
  },
  mounted() {
    this.$emit("changeSceneModeFineIns");
    if (this.createInfo) {
      this.handleCreateInfo(this.createInfo);
    } else {
      this.handleEditTaskInfo(this.editTaskInfo);
    };
  },
  methods: { 
    //创建任务信息
    handleCreateInfo(value) {
      this.taskName = value.name;
      this.taskType = value.taskType;
      // this.createTaskInfo = value;
      // this.taskName = value.name;
      // this.nestId = value.nestId;
      // this.taskType = value.taskType;
    },
    handleEditTaskInfo(info) {
      // console.log("info", info);
      this.taskName = info.taskName;
      info.description.length == 0 ? this.description = '任务描述' : this.description = info.description;

      this.nestId = info.nestId;
      this.taskId = info.taskId;
      this.tagId = info.tagId;
      this.zipId = info.zipId;
      this.zipName = info.zipName || "未知";
      this.defaultTagId = info.tagId;
      // this.airLineType = info.airLineType;
      this.taskType = info.taskType;

      this.photoCount = info.photoActionCount;
      this.pointCount = info.pointCount;
      // this.predictFlyTime = info.predictFlyTime;
      this.lineDistanceSum = info.predictMiles;
      this.predictFlyTime = info.predictFlyTime;
      this.landingHeight = info.takeOffLandAlt;

      this.flightVelocity = info.speed;
      this.flightVelocity2 = info.autoFlightSpeed;
      this.towerList = info.towerList.map(item=>{
        item.id = item.towerId;
        return item;
      });
      // 勾选选中的杆塔台账
      let allIds = this.towerList.map(item=>{
        this.towerCheckedList.push(false);
        return item.id;
      });
      this.routeMap = info.routeMap;
      this.saveRouteMap = info.routeMap;
      info.towerIdList.forEach(id=>{
        let idx = allIds.indexOf(id);
        this.towerCheckedList[idx] = true;
        
        this.handleChange(true, idx);
        // this.towerList[idx].checked = true;
      });

      // 加载默认识别类型
      const route2 = Object.keys(info.routeMap).map(key=>{
        return info.routeMap[key] || [];
      });
      const route = route2.flat();
      const typeList = route[0].photoPropList;
      if (typeList) {
        this.$refs.checkboxtree.loadDefaultTags(typeList);
        // const treeCheckedDefault = [];
        // console.log("typelist: ", typeList);
        // this.typeTreeData.forEach(item=>{
        //   if (typeList.includes(item.id)) {
        //     this.tags.push({
        //       name: item.label,
        //       id: item.id
        //     });
        //     treeCheckedDefault.push(item.id);
        //   }
        // });
        // this.treeCheckedDefault = treeCheckedDefault;
        // this.$refs.tree.setCheckedKeys(treeCheckedDefault);
      }
      this.newAirLineId = "nest-" + info.towerIdList.join(",");
      this.newAirLines = route;
      this.toggleAirLineEarth(route, this.newAirLineId, "add", 
        [ ...window.nestPosition,
          // 120.10252130435045, 30.12978209968473, 20, 
        this.landingHeight]);
    },
    //切换任务管理
    goBack() {
      this.$emit('showPlan', true)
    },
    changeMisstion({ name, description }) {
      this.taskName = name;
      this.description = description;
    },
    chooseTag(value) {
      this.tagId = value.id;
    },
    calculate({ type, limit, name }) {
      let tempValue = this[name];
      this[name] === limit
        ? (tempValue = limit)
        : type === "increase"
        ? tempValue++
        : tempValue--;
      // this[name] = tempValue;
      this.handleInput(name, tempValue);
    },
    
    handleInput(key, val) {
      let value = Number(val);
      // console.log("key, val: ", key, val, value);
      if (isNaN(value)) {
        value = 0;
      }
      this[key] = value;
      this.calculateTime();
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
    // 勾选/去勾选杆塔台账
    async handleChange(val, idx) {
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

              // this.flightVelocity = (this.lineDistanceSum / this.predictFlyTime) || 0;
              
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
        if (this.detailIndex === idx) {
          this.closeDetail();
        }
        // this.updateAirInfo(curAirLine, false);
      }
      cur.checked = val;
      this.towerCheckedList[idx] = val;
      this.checkedNum = this.towerList.filter(item=>item.checked).length;
    },
    // 更新航线4点信息
    updateAirInfo(orderList=[]) {
      
    },
    getLonlatDistance(pos1, pos2) {
      const DELTA = 30.9 * 3600; //1秒30.9米
      let d1 = Math.abs(pos1[0] - pos2[0]) * DELTA * Math.cos(pos1[1]*Math.PI/180);
      let d2 = Math.abs(pos1[1] - pos2[1]) * DELTA;
      let d3 = Math.abs(pos1[2] - pos2[2]);
      return Math.sqrt(d1 * d1 + d2 * d2 + d3 * d3);
    },
    // 绘制或删除地图上的航线
    toggleAirLineEarth(waypoints, id, optType, nestPosition=null) {
      // let airPoints = [];
      // if (optType === "add") {
      //   waypoints.forEach(item=>{
      //     airPoints.push(
      //       item.aircraftLocationLongitude,
      //       item.aircraftLocationLatitude,
      //       item.aircraftLocationAltitude
      //     )
      //   });
      // }
      // this.$emit("airPointList", airPoints, id, optType, flyTo);
      // nestPosition是否画从头开始的点
      this.$emit("airPointList", waypoints, id, optType, nestPosition);
    },
    // 模拟接口
    getAirlinePointCloudMock(i) {
      const dlon = 0.002, dlat = 0.001;
      return new Promise((resolve, reject)=>{
        setTimeout(() => {
          resolve({
            "code": 20000,
            "msg": "success",
            "param": {
              "waypoints": [{
                  "name": "航点1",
                  "gimbalPitch": 39,
                  "aircraftLocationLongitude": 108.10348997480642+i*dlon,
                  "waypointType": 0,
                  "aircraftLocationAltitude": 91.6240005493164,
                  "aircraftYaw": 11,
                  "photoPositionList": [
                      {
                          "altitude": 60.837001800537109,
                          "site": "",
                          "focusdist": 39.700000762939453,
                          "displayName": "ȫ\ufffd\ufffd",
                          "latitude": 30.12498591910413,
                          "name": "T01",
                          "feederName": "#\ufffd\ufffd",
                          "saveName": "#01-220kV-#\ufffd\ufffd-ȫ\ufffd\ufffd",
                          "longitude": 120.10355667045714
                      }
                  ],
                  "aircraftLocationLatitude": 30.124763984548323+i*dlat
                },
                {
                  "name": "航点2",
                  "gimbalPitch": 47,
                  "aircraftLocationLongitude": 108.10348907480642+i*dlon,
                  "waypointType": 0,
                  "aircraftLocationAltitude": 90.469001770019531,
                  "aircraftYaw": 11,
                  "photoPositionList": [
                    {
                        "altitude": 69.388999938964844,
                        "site": "",
                        "focusdist": 31.200000762939453,
                        "displayName": "\ufffd\ufffdͷ",
                        "latitude": 30.12498591910413,
                        "name": "T02",
                        "feederName": "#\ufffd\ufffd",
                        "saveName": "#01-220kV-#\ufffd\ufffd-\ufffd\ufffdͷ",
                        "longitude": 120.10355667045714
                    }
                  ],
                  "aircraftLocationLatitude": 30.124990800890032+i*dlat
                }
              ],
              "potList": PO.potList.map(item=>{return [item[0]+i*dlon, item[1]+i*dlat, item[2]]}),
              "photoCount": 2,
              "pointCount": 2,
              "predictFlyTime": 60,
              "airLineLength": 120
            }
          })
        }, 1000 + 1000 * Math.random());
      });
    },
    showTowerDetail(select, index) {
      const curTower = this.selectedAirLine.filter(item=>item.id === select.id)[0];
      if (curTower) {
        this.airList = curTower.waypoints.map((item, index)=>{
          if (item.byname === undefined) {
            item.byname = "";
          }
          item.editAirTitle = false;
          item.id = (item.byname || "辅助点") + index;
          return item;
        });
        this.detailIndex = index;
        this.showDetail = true;
      }
      // setTimeout(() => {
      //   this.airList[0].editAirTitle = true;
      // }, 9000);
    },
    createAirLine() {
      if (this.createAirLineFlag) {
        clearTimeout(this.createAirLineFlag);
        this.createAirLineFlag = setTimeout(() => {
          this.createAirLineFlag = undefined;
        }, 1000);
        return;
      } else {
        this.createAirLineFlag = setTimeout(() => {
          this.createAirLineFlag = undefined;
        }, 1000);
      }
      try {
        const checkedAirLines = this.selectedAirLine.filter(item=>item.checked);
        if (this.newAirLineId) {
          this.toggleAirLineEarth([], this.newAirLineId, "destroy");
          this.newAirLineId = undefined;
          this.newAirLines = undefined;
        }
        if (checkedAirLines.length < 1) {
          this.$message.warning("请选择至少1个杆塔");
          return;
        }
        checkedAirLines.sort((a, b)=>{
          return a.order - b.order;
        });
        let id = [], potCount = 0, photoCount = 0, saveRouteMap = {};
        const newAirLines = checkedAirLines.reduce((prev, cur)=>{
          potCount += cur.pointCount;
          photoCount += cur.photoCount;
          let curId = this.towerList[cur.order].towerId;
          id.push(curId);
          saveRouteMap[curId] = cur.waypoints;
          return prev.concat(cur.waypoints);
        }, []);
        
        this.pointCount = potCount;
        this.photoCount = photoCount;

        this.newAirLineId = "nest-" + id.join(",");
        this.newAirLines = newAirLines;
        this.saveRouteMap = saveRouteMap;

        // 计算航线长度，预计时间
        this.lineDistanceSum = this.newLineLength(checkedAirLines);
        if (this.landingHeight < newAirLines[0].aircraftLocationAltitude) {
          this.landingHeight = Math.floor(newAirLines[0].aircraftLocationAltitude) + 2;
        }
        
        this.toggleAirLineEarth(newAirLines, this.newAirLineId, "add", 
          [ ...window.nestPosition, this.landingHeight ]
        );
        this.calculateTime();
        this.$message.success("生成航线成功");
      } catch(err) {
        this.$message.error("生成航线失败 ", err);
      }
    },
    async saveMission(value) {
      if (!this.newAirLineId) {
        this.$message.warning("请先生成航线");
        return;
      }
      // 搜集新建任务所需的参数，提交
      this.isSavingTask = true;
      // console.log("saveMission", this.createInfo, this.unitId, this.newAirLines);
      let photoPropList = this.tags.map(item=>{ return item.id });
      this.newAirLines.forEach(item=>{
        item.photoPropList = photoPropList;
      });
      // let unitId = localStorage.getItem('unit') == 'null' ? -1 : localStorage.getItem('unit')
      let towerIdList = this.towerList.filter(item=>item.checked).map(item=>{return item.id});
      const args = {
        towerIdList,
        unitId: this.unitId,
        nestId: this.editNestId,
        mold: this.mold,
        taskId: this.taskId,
        zipId: this.zipId,
        taskName: this.taskName,
        taskType: this.taskType,
        description: this.description,
        pointCount: this.pointCount,
        photoActionCount: this.photoCount,
        predictMiles: this.lineDistanceSum,
        predictFlyTime: this.predictFlyTime,
        takeOffLandAlt: this.landingHeight,
        autoFlightSpeed: this.flightVelocity2,
        speed: this.flightVelocity,
        // route: this.newAirLines
        routeMap: this.saveRouteMap
      };
      // console.log("savemission:", args.routeMap);
      if (this.tagId !== null) {
        args.tagId = this.tagId;
      }
      try {
        let { msg, code ,param } = await this.$post("/task/save/or/update/file/insp/task", args);
        if (code === 20000) {
          this.$message.success("任务保存成功");
          if(value == 'perform'){
						this.$router.push(hopRoute(this.nest,param.taskId))
          }else{
            this.goBack();
          }
        } else {
          this.$message.error(msg);
        }
        this.isSavingTask = false;
      } catch(err) {
        this.$message.error(err);
        this.isSavingTask = false;
      }
    },
    // changeAirTitle(value, item) {
    //   console.log("value: ", this.airList);
    // },
    // 计算生成的航线长度 
    newLineLength(checkedList) {
      let l = checkedList.length, sum = 0;
      for(let i = 0; i < l-2; i++) {
        const cur = checkedList[i], next = checkedList[i+1], len = cur.waypoints.length;
        sum = cur.airLineLength + this.getLonlatDistance(
          [
            cur.waypoints[len-1].aircraftLocationLongitude,
            cur.waypoints[len-1].aircraftLocationLatitude,
            cur.waypoints[len-1].aircraftLocationAltitude,
          ],
          [
            next.waypoints[0].aircraftLocationLongitude,
            next.waypoints[0].aircraftLocationLatitude,
            next.waypoints[0].aircraftLocationAltitude,
          ]
        );
      }
      sum += checkedList[l-1].airLineLength;
      return sum;
    },
    calculateTime() {
      // 
      if (!this.newAirLines) {
        return;
      }
      // console.log("this.newAirLines:", this.newAirLines);
      const len = this.newAirLines.length;
      let s = [this.newAirLines[0].aircraftLocationLongitude, this.newAirLines[0].aircraftLocationLatitude, this.newAirLines[0].aircraftLocationAltitude],
        e = [this.newAirLines[len-1].aircraftLocationLongitude, this.newAirLines[len-1].aircraftLocationLatitude, this.newAirLines[len-1].aircraftLocationAltitude],
        nest = [...window.nestPosition], 
        // nest = [...[120.10252130435045, 30.12978209968473, 20]], 
        flyheight = this.landingHeight, 
        v1 = this.flightVelocity, 
        v2 = this.flightVelocity2;
      if (s[2] >= flyheight) {
        flyheight = s[2] + 1; //至少高一米
      }
      // 往返总距离
      let gobackDist = flyheight + this.getLonlatDistance(nest, s) + (flyheight - s[2])
        + (flyheight - e[2]) + this.getLonlatDistance(e, nest) + flyheight;
      if (v1 === 0) {
        v1 = 1;
      }
      if (v2 === 0) {
        v2 = 1;
      }
      // 总时间为往返时间 + 绕塔飞行时间
      this.predictFlyTime = gobackDist / v2 + this.lineDistanceSum / v1;
      // console.log(sumDistance, div, this.predictFlyTime);
    },
    // handleshowType() {
    //   this.showType = !this.showType;
    // },
    // handleCloseTag(tag) {
    //   const idx = this.tags.map(item=>item.name).indexOf(tag.name);
    //   this.tags.splice(idx, 1);
    //   let treeChecked = [];
    //   this.$refs.tree.getCheckedKeys().forEach(item=>{
    //     if (item !== tag.id) {
    //       treeChecked.push(item);
    //     }
    //   });
    //   this.$refs.tree.setCheckedKeys(treeChecked);
    // },
    // handleClickNode() {
    //   this.$refs.tree.setCurrentKey(null);
    // },
    // handleCheckNode(p1, p2) {
    //   // console.log(p1, p2, p3, p4);
    //   const isCheck = p2.checkedNodes.includes(p1);
    //   let settleList = p1.children || [p1];
    //   settleList.forEach(item=>{
    //     const tag = {
    //       name: item.label,
    //       id: item.id
    //     };
    //     if (isCheck) {
    //       if (this.tags.filter(item=>item.id===tag.id).length === 0) {
    //         this.tags.push(tag);
    //       }
    //     } else {
    //       this.handleCloseTag(tag);
    //     }
    //   });
    // },
    // 清除地图上的航线和杆塔等资源
    clearEarthData() {
      this.$emit("toggleTxtPointCloud", "1", "removeAll", []);
      this.towerList.forEach(item=>{
        this.$emit("airPointList", [], item.id, "destroy");
      });
      if (this.newAirLineId) {
        this.$emit("airPointList", [], this.newAirLineId, "destroy");
      }
    },
    // 还原航线信息、起降速度、识别类型等
    clearAirInfo() {
      this.pointCount = 0;
      this.lineDistanceSum = 0;
      this.photoCount = 0;
      this.predictFlyTime = 0;
      // this.flightVelocity = 1;
      // this.landingHeight = 1;
      this.newAirLineId = undefined;
      this.newAirLines = [];
      this.routeMap = undefined;
      this.route = undefined;
      this.selectedAirLine = [];
      this.closeDetail();
    },
    clickPotEdit(item) {
      // console.log(item);
      // debugger;
      this.airList[item].editAirTitle = !this.airList[item].editAirTitle;
      // item.editAirTitle = !item.editAirTitle;
    },
    // 点击点高亮显示
    highlightPot(idx) {
      this.potActive = idx;
      if (idx >= 0) {
        this.toggleAirLineEarth([], `${this.towerList[this.detailIndex].id}+${idx}`, "highlight");
      }
    },
    handleEditAirPot(idx=null) {
      if (this.airPotEditIdx !== -1) {
        this.airPotEditIdx = -1;
      } else {
        // 添加window的点击事件
        if (idx !== null) {
          this.airPotEditIdx = idx;
        }
        
        // const recovery = () => {
        //   this.airPotEditIdx = -1;
        //   window.removeEventListener("click", recovery);
        // }
        // window.addEventListener("click", recovery);
      }
    },
    cancelEditAirPot() {
      
      document.removeEventListener("click", this.cancelEditAirPot);
      this.airPotEditIdx = -1;
    },
    closeDetail() {
      this.showDetail = false;
      this.potActive = -1;
      this.toggleAirLineEarth([], "", "clearHighlight");
    }
  },
}
</script>

<style lang="scss" scoped>
  .fine-inspect {
    position: relative;
    height: 100%;
    /deep/ .el-loading-mask {
      background: rgba(0,0,0,0.2);
    }
  }
  .upload {
    height: .5rem;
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
  .set-progress {
    margin-bottom: 0.1rem;
    // transition: linear all 0.1s;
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
      @include borderSolid(1px, "op4MainColor");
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
  .set-line {
    // @include borderSolidBottom(1px, "op4MainColor");
    // height: calc(100% - 4.28rem);
    // height: 5.2rem; //calc(100% - 5.21rem);
    padding: .02rem 0.16rem;
    overflow: auto;
    box-sizing: border-box;
    position: relative;
    .choose-btn {
      display: flex;
      justify-content: space-between;
      padding-bottom: 0.16rem;
      .choose-item {
        cursor: pointer;
        width: 1.40rem;
        height: 0.32rem;
        @include borderSolid(1px, "op6MainColor");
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
        @include borderSolid(1px, "op4MainColor");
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
        @include borderSolid(1px, "op4MainColor");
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
          @include borderColor(1px, "op2MainColor");
        }
        input::-webkit-input-placeholder {
          /* WebKit browsers 适配谷歌 */
          @include fontColor("op2MainColor");
        }
      }
    }
    .switch-btn {
      position: absolute;
      left: calc(50% - .2rem);
      bottom: 0;
      width: .4rem;
      height: .12rem;
      @include backgroundColor("op2MainColor");
      cursor: pointer;
      .rotate {
        width: .04rem;
        height: .04rem;
        @include borderSolidTop(1px, "mainColor");
        @include borderSolidRight(1px, "mainColor");
        transform: rotate(135deg);
        margin: .04rem auto;
      }
      .rotated {
        transform: rotate(-45deg);
      }
    }
    .mini-info {
      height: .35rem;
      font-size: .15rem;
      text-align: center;
    }
  }
  .bottom {
    position: absolute;
    bottom: .1rem;
    width: 100%;
    .bottom-sum {
      // position: absolute;
      // bottom: 0;
      height: .32rem;
      line-height: .32rem;
      @include backgroundColor("op1MainColor");
      text-align: center;
    }
    .btn-bottom {
      display: flex;
      align-items: center;
      justify-content: space-around;
      width: 100%;
      @include borderSolidTop(1px, "op2MainColor");
      padding-top: .1rem;
      .btn {
        width: 31%;
        height: .32rem;
        @include backgroundColor("op8MainColor");
        color: #000;
        line-height: .32rem;
        text-align: center;
        border-radius: 3px;
        cursor: pointer;
      }
    }
  }
  
  .id-label {
    position: relative;
    // height: .4rem;
    
    @include borderSolidTop(1px, "op2MainColor");
    @include borderSolidBottom(1px, "op2MainColor");
    font-size: .15rem;
    line-height: .4rem;
    .tag-list {
      max-height: .4rem;
      overflow-y: auto;
      &::-webkit-scrollbar {
        /*滚动条整体样式*/
        // display: block;
        width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
        height: 40px;
      }
      &::-webkit-scrollbar-thumb {
        /*滚动条里面小方块*/
        border-radius: 10px;
        background: rgba(90, 129, 139, 0.4);
      }
      &::-webkit-scrollbar-track {
        /*滚动条里面轨道*/
        opacity: 0.6;
      }
    }
    .no-tag {
      padding-left: 40%;
    }
    .el-tag {
      height: .25rem;
      line-height: .25rem;
      background: transparent;
      @include borderSolid(1px, "op7MainColor");
      border-radius: 1px;
      margin: 0 .05rem 0 .05rem;
      @include backgroundColor("op2MainColor");
      color: #fff;
    }
    .el-tag__close {
      @include fontColor("op8MainColor");
      background: rgba(0, 0, 0, 0); 
    }
    .showType {
      position: absolute;
      right: .15rem;
      top: .15rem;
      width: .1rem;
      height: .1rem;
      @include borderSolidTop(1px, "op7MainColor");
      @include borderSolidRight(1px, "op7MainColor");
      transform: rotate(45deg);
      cursor: pointer;
    }
    .type-tree {
      position: absolute;
      top: 0;
      left: 4.5rem;
      width: 2.1rem;
      background: rgba(5, 29, 40, 0.8);
      padding: .1rem 0;
      .tree-content {
        // height: 2.4rem;
        max-height: 2.4rem;
        overflow-y: scroll;
        &::-webkit-scrollbar {
          /*滚动条整体样式*/
          // display: block;
          width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
          height: 40px;
        }
        &::-webkit-scrollbar-thumb {
          /*滚动条里面小方块*/
          border-radius: 10px;
          background: rgba(90, 129, 139, 0.4);
        }
        &::-webkit-scrollbar-track {
          /*滚动条里面轨道*/
          opacity: 0.6;
        }
        /deep/ .el-tree {
          background: transparent;
          color: #fff;
          
          .el-tree-node__content {
            // margin-bottom: .06rem;
            &:hover {
              background: transparent;
              // .el-tree-node__label {
              //   // height: 0.2rem;
              //   background: rgba(90, 129, 139, 0);
              // }
            }
          }
          .el-checkbox__inner {
            background-color: transparent;
          }
          .is-focusable {
            background: transparent;
          }
          .el-checkbox__inner {
            @include borderColor("mainColor");
            background-color: transparent;
          }
          .el-tree-node:focus > .el-tree-node__content {
            background: none;
          }
        }
      }
    }
  }
  .tower-list {
    // position: relative;
    overflow-y: auto;
    // outline: 1px #f00 solid;
    height: 2.05rem; // 2.4rem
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
      font-size: .15rem;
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
  
  .air-detail {
    position: absolute;
    top: .1rem;
    left: 4.8rem;
    height: 7.5rem;
    // max-height: 7.5rem;
    width: 2.4rem;
    background: rgba(5, 29, 40, 0.8);
    .air-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 .15rem;
      @include borderSolidBottom(1px, "op2MainColor");
      height: .4rem;
      // width: 100%;
      .title {
        font-size: .15rem;
      }
      .close {
        cursor: pointer;
      }
    }
    .air-list {
      padding: 0 .16rem;
      max-height: calc(100% - .9rem);
      overflow-y: auto;
      &::-webkit-scrollbar {
        /*滚动条整体样式*/
        // display: block;
        width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
        height: 40px;
      }
      &::-webkit-scrollbar-thumb {
        /*滚动条里面小方块*/
        border-radius: 10px;
        background: rgba(90, 129, 139, 0.4);
      }
      &::-webkit-scrollbar-track {
        /*滚动条里面轨道*/
        opacity: 0.6;
      }
      .item {
        padding: .1rem 0;
        @include borderSolidBottom(1px, "op2MainColor");
        .name {
          font-size: .15rem;
          font-weight: 400;
        }
        .lonlat {
          font-size: .12rem;
          font-weight: 0;
          color: rgba(255, 255, 255, 0.6);
        }
      }
    }
  }
  
  .airpot-name {
    display: flex;
    height: 0.3rem;
    cursor: pointer;
    justify-content: space-between;
    align-items: center;
    .active {
      @include fontColor("mainColor");
    }
    span {
      height: 0.19rem;
      text-align: center;
      font-size: 0.16rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      line-height: 0.19rem;
      color: rgba(255, 255, 255, 1);
    }
    
    .airpot-w {
      width: 0.16rem;
      height: 0.16rem;
    }
    
  }
  .detail-show {
    height: .3rem;
    line-height: .3rem;
    padding-left: .16rem;
    // @include borderSolidTop(1px, "op2MainColor");
    @include borderSolidBottom(1px, "op2MainColor");
    span {
      font-size: .14rem;
      @include fontColor("mainColor");
      cursor: pointer;
    }
  }
  .photoname-input {
    span {
      font-size: 0.14rem;
      font-family: Microsoft YaHei;
      font-weight: 100;
    }
    input {
      height: .25rem;
      color: #fff;
      // border: none;
      @include borderSolid(1px, "op6MainColor");
      background: none;
      font-size: .15rem;
    }
  }
  
</style>