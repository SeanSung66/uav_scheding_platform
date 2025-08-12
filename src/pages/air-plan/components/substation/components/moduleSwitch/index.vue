<template>
  <TabSwitch 
    :data="tabData"
    :defaultTab="defaultTab"
    @click="handleSwitch"
    >
    <template v-slot:local>
      <Local
        :missionName="missionName"
        :description="description"
        :tagId="tagId"
        :identificationType="identificationType"
        :createInfo="createInfo"
        :editTaskInfo="localTaskInfo"
        :nest="nest"
        :startStopAlt="startStopAlt"
        :speed="speed"
        :autoFlightSpeed="autoFlightSpeed"
        :uploadUrl="uploadUrl"
        :uploadInfo="uploadInfo"
        :nestAlt="nestAlt"
        :checkboxOptions="checkboxOptions"
        :defaultCheckboxChecked="defaultCheckboxChecked"
        @defaultAlt="handledefaultAlt"
        @airPointList="handleLocalAirPointList"
        @save-success="handleSaveSuccess"
        @handleDefaultCheckedChange="handleDefaultCheckedChange"
      ></Local>
    </template>
    <template v-slot:dynamic>
      <Dynamic
        :missionName="missionName"
        :description="description"
        :tagId="tagId"
        :identificationType="identificationType"
        :createInfo="createInfo"
        :editTaskInfo="dynamicTaskInfo"
        :nest="nest"
        :startStopAlt="startStopAlt"
        :speed="speed"
        :autoFlightSpeed="autoFlightSpeed"
        @defaultAlt="handledefaultAlt"
        @airPointList="handleDynamicAirPointList"
        @changeflightNum="changeflightNum"
        @save-success="handleSaveSuccess"
      ></Dynamic>
    </template>
  </TabSwitch>
</template>

<script>
import TabSwitch from '../../../common/tabSwitch';
import Local from '../moudle/local';
import Dynamic from '../moudle/dynamic';

export default {
  components: {
    TabSwitch,
    Local,
    Dynamic,
  },
  props: {
    tabData: Array,
    missionName: String,
    description: String,
    tagId: Number,
    identificationType: Number,
    createInfo: Object,
    editTaskInfo: Object,
    nest: Object,
    startStopAlt: Number,
    speed: Number,
    autoFlightSpeed: Number,
    uploadUrl: String,
    uploadInfo: Object,
    nestAlt: Number,
    checkboxOptions: Array,
    defaultCheckboxChecked: Array,
  },
  watch: {
    tabData(val) {
      console.log(val);
    }
  },
  data() {
    return {
      defaultTab: '',
      localTaskInfo: null,
      dynamicTaskInfo: null,
    }
  },
  mounted() {
    if (this.createInfo) {
      this.defaultTab = 'local';
    }else if (this.editTaskInfo) {
      const SUB_LOCAL = 0, SUB_DYNAMIC = 1, { subType } = this.editTaskInfo;
      switch (subType) {
        case SUB_LOCAL:
          this.defaultTab = 'local';
          this.localTaskInfo = this.editTaskInfo;
          break;
        case SUB_DYNAMIC:
          this.defaultTab = 'dynamic';
          this.dynamicTaskInfo = this.editTaskInfo;
          break;
        default:
          break;
      };
      console.log(this.localTaskInfo, this.dynamicTaskInfo);
    }else {
      this.defaultTab = 'local';
    }
  },
  methods: {
    handleDefaultCheckedChange(val) {
      this.$emit('handleDefaultCheckedChange', val)
    },
    handleSwitch(value) {
      this.$emit('switch', value);
      // setTimeout(() => {
      //   this.resizeDOM();
      // }, 0);
    },
    handledefaultAlt(defaultAlt) {
      this.$emit('defaultAlt', defaultAlt);
    },
    handleLocalAirPointList(airPointList) {
      this.$emit('localAirPointList', airPointList)
    },
    handleDynamicAirPointList(airPointList, color, key) {
      this.$emit('dynamicAirPointList', airPointList, color, key)
    },
    changeflightNum(list, allList) {
      this.$emit('changeflightNum', list, allList)
    },
    handleSaveSuccess() {
      this.$emit('save-success')
    },
    // resizeDOM(){
    //   let parentEle = document.getElementsByClassName('substation-main')[0];
    //   let resHeight = parentEle.offsetHeight;
    //   for(let j=0;j<parentEle.children.length;j++){
    //     resHeight -= parentEle.children[j].offsetHeight;
    //   }
    //   console.log("resHeight", resHeight);
    //   let tarEle = document.getElementsByClassName('module-swith')[0];
    //   console.log("tarEle修改前的高度", tarEle.offsetHeight);
    //   console.log(tarEle);
    //   tarEle.style.height=tarEle.offsetHeight + resHeight + 'px';
    //   document.getElementsByClassName('dynamic-main')[0].style.height = tarEle.offsetHeight + 'px';
    //   console.log("dynamic-main修改后的高度", document.getElementsByClassName('dynamic-main')[0].offsetHeight);
    // }
  },
}
</script>

<style>

</style>