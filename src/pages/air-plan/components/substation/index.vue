<template>
  <div class="substation-main">
    <AirHeader
      @go-back="goBack"
      >
      <slot>变电站规划</slot>
    </AirHeader>
    <MissionName
      v-model="missionName"
    />
    <MissionName
      v-model="description"
      :textarea="true"
    />
    <TagSelecter
      :groupData="groupData"
      :defaultTagId="defaultTagId"
      @click="chooseTag"
    />
    <RadioSelecter
      v-show="defaultTabName === 'dynamic'"
      :data="radioData"
      :defaultRadio="defaultidentificationType"
      @click="handleRadioSelect"
      >
      <!-- <span slot="title">识别类型：</span> -->
    </RadioSelecter>
    <div class="info-container">
      <div v-for="(item, i) in infoEditList" :key="i" >
        <InfoEditor
          ref="InfoEditor"
          v-model="infoEditList[i]"
          @change="handleAirEdit(item)"
        />
      </div>
    </div>
    <ModuleSwitch
      class="module-swith"
      :tabData="tabList"
      :missionName="missionName"
      :description="description"
      :tagId="tagId"
      :identificationType="identificationType"
      :createInfo="createInfo"
      :editTaskInfo="editTaskInfo"
      :nest="nest"
      :startStopAlt="startStopAlt"
      :speed="speed"
      :autoFlightSpeed="autoFlightSpeed"
      :uploadUrl="uploadUrl"
      :uploadInfo="uploadInfo"
      :nestAlt="nestAlt"
      :checkboxOptions="radioData"
      :defaultCheckboxChecked="defaultCheckboxChecked"
      @switch="handleSwitch"
      @defaultAlt="handledefaultAlt"
      @localAirPointList="handleLocalAirPointList"
      @dynamicAirPointList="handleDynamicAirPointList"
      @changeflightNum="changeflightNum"
      @save-success="goBack"
      @handleDefaultCheckedChange="handleDefaultCheckedChange"
    ></ModuleSwitch>
  </div>
</template>

<script>
import AirHeader from '../common/airHeader';
import MissionName from '../common/missionName';
import TagSelecter from '../common/tagSelecter';
import RadioSelecter from '../common/radioSelecter';
// import CheckboxSelecter from '../common/checkboxSelecter';
import InfoEditor from '../common/infoEditor';
import ModuleSwitch from './components/moduleSwitch';

export default {
  components: {
    AirHeader,
    MissionName,
    TagSelecter,
    RadioSelecter,
    // CheckboxSelecter,
    InfoEditor,
    ModuleSwitch,
  },
  props: {
    createInfo: Object,
    editTaskInfo: Object,
    nest: Object,
    unitId: Number,
    mold: Number,
  },
  data() {
    return {
      nestAlt: 0,
      missionName: '任务名称',
      description: '任务描述',
      groupData: [],//标签列表
      tagId: null,//标签id
      identificationType: 0,//识别类型
      defaultTagId: null,
      defaultidentificationType: null,
      defaultTabName: 'local',
      radioData: JSON.parse(localStorage.getItem('taskCheckedList')), // 识别类型
      defaultCheckboxChecked: [], // 默认选中
      startStopAlt: 75,//起降高度
      autoFlightSpeed: 10,//飞行速度
      speed: 10,
      // 航线信息编辑项
      infoEditList: [
        {
          title: '起降高度（海拔）',
          type: 'startStopAlt',
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 85,
          unit: 'm',
          range: [0, 500],
        }, {
          title: '往返速度',
          type: 'autoFlightSpeed',
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 10,
          unit: 'm/s',
          range: [1, 15],
        }, {
          title: '飞行速度',
          type: 'speed',
          optionName: 'airSpeedMode',
          show: true,
          haveSelect: false,
          haveSlider: true,
          disabled: false,
          value: 10,
          unit: 'm/s',
          range: [1, 15],
        }
      ],
      tabList: [
        {
          label: '本地上传',
          name: 'local',
          disabled: false,
        },{
          label: '动态规划',
          name: 'dynamic',
          disabled: false
        }
      ],
      // 本地上传
      uploadUrl: `${this.baseUrl}/airLine/import/point/cloud`, //航线上传接口
      uploadInfo: {
        nestId: null,
        airLineType: 2,
      },
    }
  },
  watch: {

  },
  updated(){
    this.$refs.InfoEditor[0].resizeDOM();
  },
  mounted() {
    this.getGroupList(this.nest.id);
    if (this.createInfo) {
      this.handleCreateInfo(this.createInfo);
    }else {
      this.handleEditTaskInfo(this.editTaskInfo);
    }
    this.nestAlt = this.nest.alt;
  },
  methods: { 
    handleDefaultCheckedChange(val) {
      this.defaultCheckboxChecked = val;
    },
    //切换任务管理
    goBack() {
      this.$emit('showPlan', true)
    },
    // 获取标签列表
    getGroupList(id) {
      this.groupData = [];
      this.$post("/sysTag/listSysTagBy", {
        nestId:  id,
        unitId: this.unitId === -1 ? undefined : this.unitId
      }).then(res => {
        if (res.code == 20000) {
          let sysTagEntityList = res.param.sysTagEntityList;
          this.groupData = sysTagEntityList.map(item => {
            return {
              name: item.name,
              id: item.id,
              seq: item.seq
            }
          });
          // sysTagEntityList.forEach(item => {
          //   this.groupData.push({
          //     name: item.name,
          //     id: item.id,
          //     seq: item.seq
          //   })
          // });
          function compare(property){
            return function(a, b) {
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
    handleSwitch(value) {
      console.log(value);
      this.defaultTabName = value;
    },
    // 选择标签
    chooseTag(value) {
      this.tagId = value.id;
    },
    // 单选框
    handleRadioSelect(val) {
      this.identificationType = val;
    },
    // 创建任务信息
    handleCreateInfo(value) {
      console.log('handleCreateInfo', value);
      this.missionName = value.name;
      this.$set(this.uploadInfo, 'nestId', value.nestId);
      this.$set(this.uploadInfo, 'mold', this.mold);
    },
    // 编辑任务信息
    handleEditTaskInfo(taskInfo) {
      const SUB_LOCAL = 0, SUB_DYNAMIC = 1, { subType } = taskInfo;
      if (subType === SUB_LOCAL) {
        this.tabList[SUB_DYNAMIC].disabled = true
      }else {
        this.tabList[SUB_LOCAL].disabled = true
      }
      console.log(this.tabList);
      console.log(taskInfo);
      this.missionName = taskInfo.name;
      this.description = taskInfo.description;
      this.defaultTagId = taskInfo.tagId;
      this.defaultidentificationType = taskInfo.identificationType;
      this.infoEditList[0].value = taskInfo.startStopAlt;
      this.infoEditList[1].value = taskInfo.autoFlightSpeed;
      this.infoEditList[2].value = taskInfo.speed;
    },
    // 默认起降行高
    handledefaultAlt(defaultAlt) {
      if (this.createInfo) {
        this.infoEditList[0].value = Number(defaultAlt);
        this.infoEditList[0].inputValue = Number(defaultAlt);
      }
      this.infoEditList[0].range[0] = Number(defaultAlt);
      this.infoEditList[0].range[1] = Number(defaultAlt) + 500;
      if (this.infoEditList[0].value < defaultAlt) {
        this.infoEditList[0].value = Number(defaultAlt)
      }
    },
    // 本地规划航点坐标
    handleLocalAirPointList(airPointList) {
      this.$emit('localAirPointList', airPointList)
    },
    // 动态规划
    handleDynamicAirPointList(airPointList, color, key) {
      this.$emit('dynamicAirPointList', airPointList, color, key)
    },
    // 切换架次显示
    changeflightNum(list, allList) {
      this.$emit('changeflightNum', list, allList)
    },
    handleAirEdit(item) {
      this[item.type] = item.value;
    },
  },
}
</script>

<style lang="scss" scoped>
  ::-webkit-scrollbar {
    display: none;
  }
  .substation-main {
    // width: 4.8rem;
    // height: 1016px;
    height:100%;
    // background: #051D28;
    .info-container {
      height: 1.4rem;
      padding: 0.16rem 0.16rem 0 0.16rem;
      overflow: auto;
      box-sizing: border-box;
      @include borderSolidBottom(1px, "op2MainColor");
    }
  }
  .module-swith{
    height:5rem;
    /deep/.info-container{
        //加了选择框之后，保存按钮被挤没了
        height: 0.9rem !important;
    }
  }
  ::-webkit-scrollbar {
      display: none;
  }
</style>
