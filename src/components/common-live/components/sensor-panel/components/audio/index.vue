<template>
  <div class="sensor-panel-main-content">
    <div class="tab">
      <span v-for="item in tabList" :key="item.key" class="tab_item" :class="item.key === currentView.key ? 'active' : ''" @click="changeTab(item)">{{item.name}}</span>
    </div>
    <AudioSensor
      v-if="currentView.key === 0"
      :isShowPanel="isShowPanel"
      :currentView="currentView"
      :nestId="nestId"
    ></AudioSensor>
    <div class="record_wrap" v-if="currentView.key === 1">
      <el-popover
        placement="top"
        width="700"
        trigger="click">
        <div class="msg_content">
          <div class="msg_item">
            1、在浏览器的地址栏里输入 chrome://flags/#unsafely-treat-insecure-origin-as-secure  并回车
          </div>
          <div class="msg_item">
            2、在Available下面找到Insecure origins treated as secure，并在输入框中填写{{domain}}，若有多个网址以逗号分隔。
          </div>
          <div class="msg_item">
            3、右边的下拉框选择Enabled
          </div>
          <div class="msg_item">
            4、点击 Relaunch，等待浏览器重新打开，即可。
          </div>
        </div>
        <span slot="reference" class="msgTxt"><i class="el-icon-question msgIcon"></i> 录音使用手册</span>
      </el-popover>
      <div class="wrap_left">
        <Record
          :nest="nest"
          :currentView="currentView"
          :immediatelySpeeking="true"
        ></Record>
      </div>
      <div class="wrap_right">
        <VolumeControl
          :nestId="nestId"
        ></VolumeControl>
      </div>
    </div>
  </div>
</template>
<script>
import AudioSensor from "./components/audio-sensor"
import VolumeControl from "./components/volumeControl"
import Record from "@/pages/system-setup/components/audio-manage/components/record"
const config = {
  "Content-type": "application/json",
};

export default {
  props: {
    isShowPanel: Boolean,
    nestId: Number,
    nest: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      tabList: [
        {
          key: 0,
          component: AudioSensor,
          name: "播放音频"
        },
        {
          key: 1,
          component: Record,
          name: "实时喊话"
        },
      ],
      currentView: null, // 当前显示喊话器还是实时传话
      domain: "",  // 当前系统地址
    };
  },
  mounted() {
    this.currentView = this.tabList[0]
    this.domain = window.location.href.split("#/")[0]
  },
  methods: {
    // 改变tab
    changeTab(item){
      this.currentView = item
    },
  },
  components:{
    AudioSensor,
    Record,
    VolumeControl
  }
};
</script>

<style lang="scss">
.sensor-panel-main-content {
  // height: 2.16rem;
  // display: flex;
  // justify-content: space-between;
  position: relative;
  .tab{
    position: absolute;
    top: -0.35rem;
    right: .1rem;
    .tab_item{
      padding: .03rem .11rem;
      color: rgba(255, 255, 255, 0.6);
      border: 1px solid #707070;
      border-left: none;
      display: inline-block;
      font-size: .14rem;
      &:first-child{
        border-left: 1px solid #707070;
      }
      &.active{ 
        @include fontColor("mainColor");
        @include borderSolid(1px, "mainColor");
      }
    }
  }
  .record_wrap{
    // padding: .15rem;
    display: flex;
    justify-content: space-between;
    // height: 2.16rem;
    .wrap_left{
      width: 100%;
      padding-top: 0.23rem;
    }
    .wrap_right{
      height: 100%;
      width: 0.72rem;
      border-left: 1px solid rgba(255, 255, 255, 0.2);
    }
  }

  img {
    height: 0.2rem;
    width: 0.2rem;
  }
  cursor: pointer;

}
</style>
<style lang="scss" scoped>
  .msg_content {
    padding: 0.1rem;
    padding-bottom: 0;
    .msg_item {
      cursor: text;
      user-select: text;
      margin-bottom: 0.1rem;
    }
  }
  .msgTxt {
    cursor: pointer;
    width: 1.5rem;
    margin-top: 0.1rem;
    display: inline-block;
    position: absolute;
    .msgIcon {
      margin-left: .2rem;
      margin-right: 0.05rem;
    }
  }
</style>