<template>
  <div class="taskParameter">
    <div class="parameter">
      <span>数据</span>
      <el-tooltip
        v-for="(item, i) in opeartedDataMap"
        :key="i"
        :content="item.text"
        effect="dark"
        placement="top"
      >
        <i
          :class="[`parameter_icon_${i + 1}`]"
          :style="{
            'background-position-y':
              i === getGainDataMode ? '-0.62rem' : '-0.94rem',
          }"
          @click="handleGainDataMode(item, i)"
        />
      </el-tooltip>
    </div>
    <div class="parameterRecording">
      <span>录屏</span>
      <el-tooltip
        v-for="(item, i) in opeartedRecordingMap"
        :key="i"
        :content="item.text"
        effect="dark"
        placement="top"
      >
        <i
          :class="[`parameterRecording_icon_${i + 1}`]"
          :style="{
            'background-position-y':
              i === getGainVideoMode ? '-0.62rem' : '-0.94rem',
          }"
          @click="handleGainVideoMode(item, i)"
        />
      </el-tooltip>
    </div>
  </div>
</template>

<script>
import {
  opeartedDataMap,
  opeartedRecordingMap,
} from "../../../../dispatch-center-desc/unit/map";
export default {
  data() {
    return {
      getGainDataMode: 0,
      getGainVideoMode: 1,
      opeartedDataMap,
      opeartedRecordingMap
    };
  },
  props:{
    planInfo:{
      type:Object,
      default: function() {
        return {};
      }
    },
  },
  mounted(){
    if(JSON.stringify(this.planInfo) != '{}'){
      this.getGainDataMode = Number(this.planInfo.gainDataMode)
      this.getGainVideoMode = Number(this.planInfo.gainVideo)
    }
  },
  methods: {
    handleGainDataMode(item, index) {
      this.getGainDataMode = index;
      this.$emit("handleGainDataMode", index);
    },
    handleGainVideoMode(item, index) {
      this.getGainVideoMode = index;
      this.$emit("handleGainVideoMode", index);
    },
  },
};
</script>

<style lang="scss" scoped>
@import "../../../../dispatch-center-desc/base.scss";
.taskParameter {
  width: 100%;
  padding: 0 0.16rem;
  display: flex;
  justify-content: space-around;
  position: absolute;
  bottom: 0.1rem;
  box-sizing: border-box;
  .parameter,
  .parameterRecording {
    width: 48%;
    height: 0.29rem;
    display: flex;
    align-items: center;
    @include backgroundColor("op1MainColor");
    span {
      margin-left: 0.16rem;
    }
    @for $i from 1 through 3 {
      &_icon_#{$i} {
        @include baseIconImage((-128px) + $i * (-32px), -62px);
        width: 0.18rem;
        height: 0.18rem;
        margin-left: 0.16rem;
        cursor: pointer;
      }
    }
  }
  .parameterRecording {
    @for $i from 1 through 2 {
      &_icon_#{$i} {
        @include baseIconImage((-224px) + $i * (-32px), -62px);
        width: 0.18rem;
        height: 0.18rem;
        margin-left: 0.16rem;
        cursor: pointer;
      }
    }
  }
}
</style>