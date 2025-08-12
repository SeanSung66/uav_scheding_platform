<template>
  <div class="abnormal-find">
    <div class="industry-select">
      <IndustrySelect @selectTypeItem="selectTypeItem"></IndustrySelect>
    </div>
    <div class="question-list">
      <QuestionList
        :btnKey="typeStr"
        @getChooseList="getChooseList"
        @clickDeep="clickDeep"
        @changeTime="changeTime"
        @showExport="showExport"
      >
      </QuestionList>
    </div>
    <div class="question">
      <QuestionTotal :questionTotal="questionTotal" :industryList="industryList" :timeObj="timeObj"></QuestionTotal>
      <QuestionSolve :questionTotal="questionTotal" :timeObj="timeObj"></QuestionSolve>
    </div>
    <div class="control-btn">
      <ControlBtn @questionTotal="getQuestionTotal" :selectTypeName="selectTypeName" :industryList="industryList"></ControlBtn>
    </div>
    <div class="left_infobox">
      <LeftInfoBox :legendList="legendList" activeName="question"></LeftInfoBox>
    </div>
    <ExportReport 
      v-if="isShowExport"
      :chooseList="chooseList"
      :selectTypeName="selectTypeName"
      @showExport="showExport"
    >
    </ExportReport>
    <Earth
      ref="earth"
      :isAbnormal='true'
      :nodeInfo="nodeInfo"
      :clickNum="clickNum"
      :haveLayer="true"
      :layerConfig="layerConfig"
      :industryType="selectTypeName"
      >
    </Earth>
  </div>
</template>

<script>
import QuestionList from './components/question-list'
import QuestionTotal from './components/question-total'
import QuestionSolve from './components/question-solve'
import ControlBtn from './components/control-btn'
import Earth from '../air-plan/components/earth-center'
import LeftInfoBox from './components/infobox-left'
import Moment from 'moment'
import LayerOperation from "@/components/layer-operation";
import IndustrySelect from './components/industry-select'
import ExportReport from './components/exportReport'

export default {
  data(){
    return{
      questionTotal:{},
      legendList: [],
      industryList:[],
      typeStr:null, // 异常发现页面type值
      selectTypeName: sessionStorage.getItem('typeName'), // 当前选中类型名称
      nodeInfo:{},
      clickNum:0,
      nestList:[],
      layerConfig: {
        styleObj: {
          right: '4rem',
          bottom: '0.5rem',
        },
        layerOperationConfigType: 'defaults', // 图层管理加上底图切换
        alpha: true
      },
      timeObj:{
        startTime: Moment().subtract('days', 30).format('YYYY-MM-DD'),
        endTime: Moment().format('YYYY-MM-DD'),
      },  // 时间刷选
      btnList: [], // 下方刷选按钮
      isShowExport: false, // 是否展开导出报告
      chooseList: [],   // 树状选中的列表
    }
  },
  async created() {
    // 暂时不需要
    // await this.getNestOrMobileStationList()
  },
  watch:{
    typeStr(newVal,oldVal){
      if(oldVal){
        this.$refs.earth && this.$refs.earth.toggleProblemPhoto([])
      }
    },
    timeObj: {
      handler(){
        // this.getQuestionTotal(this.btnList)
      },
      deep: true
    },
  },
  methods: {
    // 打开和隐藏导出报告
    showExport(boolean){
      this.isShowExport = boolean
    },
    // 复制的指挥调度的代码
    async getNestOrMobileStationList(curTab = "station") {
      const { url, request, errorTips } = this.getCurTabsRequestInfo(curTab);
      try {
        const { code, param, msg } = await request(url);
        if (code === 20000) {
          const nestList = param.list ? param.list : [];
          const appList = param.appList ? param.appList : [];
          const list = curTab === "station" ? nestList : appList;
		      sessionStorage.setItem('nestLength', nestList.length);
          this.nestList = list;
          this.nestList.forEach((item, i) => {
            if(item.showStatus!=0){
              let positon = [item.lon, item.lat, item.alt];
              if (this.$refs.earth.drawMoreNest != "undefined") {
                this.$refs.earth.drawMoreNest(positon, item);
              }
            }
          });
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        this.$message.error(errorTips);
      }
    },
    getCurTabsRequestInfo(curTab) {
      const url =
        curTab === "station"
          ? "/nest/list/nest/region"
          : "/sysApp/list/sys/app/by/unitId";
      const errorTips =
        curTab === "station"
          ? "获取区域机巢列表错误，请刷新页面重试！"
          : "获取移动终端列表错误，请刷新页面重试！";
      return {
        url,
        request: this.$get,
        errorTips
      };
    },
    selectTypeItem(value,typeName){
      this.industryList = value
      this.selectTypeName = typeName
      sessionStorage.setItem('typeName', typeName)
    },
    handelTransformDimension(is3D) {
        this.$refs.earth.changeSceneMode(is3D);
        this.$refs.earth.removeDynamicLineEntities();
        if (is3D) {
          this.$refs.earth.drawDynamicLineAlt();
        } else {
          this.$refs.earth.drawDynamicLine();
        }
    },
    handlePreloadModal(checkedNodes) {
      const { id, type, geometricError, route, layerRange, hierarchy, name} = checkedNodes;
      if (window.viewer == undefined) {
        console.log('viewer 未初始化，延后加载默认勾选图层');
        setTimeout(() => {
          this.handlePreloadModal({ id, type, geometricError, route, layerRange });
        }, 500);
        return
      }
        if (type === 0) {
          const range = layerRange ? JSON.parse(layerRange) : null;
          this.$refs.earth.orthophoto(route, id, range, hierarchy);
        }

        if (type === 1) {
          this.$refs.earth.initTerrain(route);
        }

        if (type === 2) {
          this.$refs.earth.addModel(
            {
              modelDirPath: route,
              maximumScreenSpaceError: geometricError,
              modelExtraParam: 0
            },
            id
          );
        }

        if (type == 3) {
          if (checkedNodes.nestInfo == null) {
            this.hangxiandetail(checkedNodes);
          }
        }

        if (type == 4) {
          // this.$refs.earth.toggleTubeJson(id, name);
            if (route.substr(route.length - 4, 4) == 'json') {
            this.$refs.earth.toggleTubeJson(id, name);
          } else {
            this.$refs.earth.toggleKml(id, route);
          }
        }
    },
    hangxiandetail(item) {
      if (item.taskType == 3 || item.taskType == 0 || item.taskType == 5) {
        this.$get(`/task/find/task/details/${item.id}`).then((res) => {
          if (res.code != 20000) {
            // this.msgWarning(res.msg);
          } else {
            let taskDetails = res.param.taskDetailsDto;
            this.airrouteInfo = taskDetails.airLineMap;
            if (this.airrouteInfo.length == 0) {
              console.log("no airroute");
              return;
            }
            for (let key in this.airrouteInfo) {
              this.handleAirroute(
                this.airrouteInfo[key],
                taskDetails.airLineType,
                item.id
              );
            }
          }
        });
      } else if (item.taskType == 1 || item.taskType == 2) {
        this.choosePanoramaTask(item.id);
      } else if (item.taskType == 4) {
        this.chooseDynamicTask(item.id);
      } else if (item.taskType == 6 || item.taskType == 7) {
        // 正射、倾斜
        this.chooseUnifyTask(item.id)
      } else if (item.taskType == 10) {
        // 变电站
        this.chooseSubstationTask(item)
      }
    },
    async chooseUnifyTask(id) {
      const { code, param, msg }  = await this.$get(`task/find/unify/task/detail/${id}`);
      if (code === 20000) {
        const { unifyTaskDto } = param;
        // this.$emit('handleUnifyTask', unifyTaskDto);
        this.handleUnitfyTask(id, unifyTaskDto)
      } else {
        this.msgError(msg)
      }
    },
    handleUnitfyTask(id, param) {
      if (param.taskType == 7) {
        this.showModeChange = true;
        this.planMode = 1;
        this.airInfo = param.multiMissionExtraList[0];
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.drawAir(id, info);

        this.airInfoList = param.multiMissionExtraList;
        this.pointsList = points;
      }else {
        this.showModeChange = false;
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
        points[0].forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.drawAir(id, info);
      }
    },
    chooseSubstationTask(item) {
      const SUB_LOCAL = 0, SUB_DYNAMIC = 1;
      if (item.subType === SUB_LOCAL) {
        this.choosePointTask(item.id);
      }else if (item.subType === SUB_DYNAMIC) {
        this.chooseDynamicTask(item.id);
      }
    },
    async choosePanoramaTask(id) {
      // this.currentTask = id;
      const { code, param, msg } = await this.$get(
        `task/find/unify/task/detail/${id}`
      );
      if (code === 20000) {
        const { unifyTaskDto } = param;
        this.handlePanoramaTask(id, unifyTaskDto);
      } else {
        this.$message.error(msg);
      }
    },
    chooseDynamicTask(id) {
      this.$get(`task/find/unify/task/detail/${id}`).then((res) => {
        if (res.code == 20000) {
          const { unifyTaskDto } = res.param;
          let airInfo = {
            pointCount: unifyTaskDto.pointCount,
            predictMiles: unifyTaskDto.predictMiles,
            predictFlyTime: unifyTaskDto.predictFlyTime,
            photoCount: unifyTaskDto.photoCount,
          };
          this.$emit("airInfo", airInfo);
          let unifyAirLineJson = JSON.parse(unifyTaskDto.unifyAirLineJson);
          let airPointList = [];
          unifyAirLineJson.forEach((item) => {
            airPointList.push(
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude
            );
          });
          this.$emit("airrouteInfo", airPointList);
        } else {
          this.msgError(res.msg);
        }
      });
    },
    handlePanoramaTask(id, param) {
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
        points.forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.removeAir();
        this.$refs.earth.drawAir(id, info);
      }
    },
    handleAirroute(airrouteInfo, airLineType, id) {
      let fromatData = [],
        airPointList = [];
      let airData =
        typeof airrouteInfo === "string"
          ? eval("(" + airrouteInfo + ")")
          : airrouteInfo;
      if (airLineType == 3) {
        airData.forEach((item) => {
          airPointList.push(
            item.wayPointLongitude,
            item.wayPointLatitude,
            item.wayPointAltitude
          );
        });
      } else {
        airData.forEach((item) => {
          airPointList.push(
            item.aircraftLocationLongitude,
            item.aircraftLocationLatitude,
            item.aircraftLocationAltitude
          );
        });
      }
      // this.positonList.push(id, airPointList);
      this.$refs.earth.drawAir(id, airPointList);
    },
    handelFlytoEntity(id, type) {
        this.$refs.earth.flyToEntity(id, 2, type);
    },
    handleOtherTypeFlytoPosition(positionOrId) {
      return
        if (typeof positionOrId === "object") {
            this.$refs.earth.flyToPosition(positionOrId, 2);
        } else {
            this.nestList.forEach(item => {
                if (item.nestId === positionOrId) {
                  console.log(item);
                    let position = [item.lon, item.lat, 1000];
                    this.$refs.earth.flyToPosition(position, 2);
                }
            });
        }
    },
    handleRemoveAir(id) {
      this.$refs.earth.removeAir(id);
    },
    handleDelEntities(id, type) {
      this.$refs.earth.delentities(id, type);
    },
    getQuestionTotal(value) {
      this.btnList = value
      this.legendList = value;
      let newArr = []
      value.forEach(item=>{
        if(item.isActive){
          newArr.push(item.idenValue)
        }
      })
      this.typeStr = newArr.join()
      let startTime = this.timeObj.startTime
      let endTime = this.timeObj.endTime
      // this.$get("/stationIdentifyRecord/get/total/by/type", {
      //   typeStr:this.typeStr,
      //   startTime,
      //   endTime
      // }).then((res) => {
      //   this.questionTotal = res.param
      //   if (res.code == 20000) {
      //   } else {
      //     this.$message(
      //       {
      //         type: "warning",
      //         message: `${res.msg}`,
      //       },
      //       100
      //     );
      //   }
      // });
    },
    // 选中的照片列表
    getChooseList(list){
      console.log(list);
      this.$nextTick(()=>{
        this.chooseList = list
        this.$refs.earth.toggleProblemPhoto(list)
      })
    },
    // 点击了最深层的照片
    clickDeep(node){
      if (node.checked) {
        this.nodeInfo = node
        this.clickNum++
        this.$refs.earth.clickProblemPhoto(node.data)
      }
    },
    // 左边时间刷选
    changeTime({startTime, endTime}){
      this.timeObj = {startTime, endTime}
    }
  },
  components:{
    QuestionList,
    QuestionTotal,
    QuestionSolve,
    ControlBtn,
    Earth,
    LeftInfoBox,
    LayerOperation,
    IndustrySelect,
    ExportReport
  },
  beforeDestroy(){
    this.$cancel()
  }
}
</script>

<style lang="scss" socped>
#aaa{
  // color: var(--themeColor);

  @include fontColor("op1MainColor");
  // @include bgUrl("./assets/scss/images/", "/icon_mini_active.png");
  @include borderSolid(1px, "mainColor");
}
.abnormal-find {
  width: 100%;
  height: calc(100% - 0.64rem);
  position: relative;
  margin-top: 0.64rem;
  // background: #051d28;
  color: #fff;
  .industry-select{
    position: absolute;
    top: 0.08rem;
    left: 0.16rem;
    z-index: 100;
  }
  .question-list,
  .question {
    width: 3.6rem;
    height: calc(100% - 0.4rem);
    position: absolute;
    top: 0.08rem;
    left: 0.16rem;
    z-index: 99;
  }
  .question-list{
    height: calc(100% - 1rem);
    top: auto;
    top: .66rem;
  }
  .question {
    left: auto;
    right: 0.16rem;
    // background: transparent;
  }
  .control-btn {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    z-index: 999;
  }
  .left_infobox {
    position: absolute;
    left: 3.88rem;
    top: 0.11rem;
    z-index: 1000;
  }
}
</style>