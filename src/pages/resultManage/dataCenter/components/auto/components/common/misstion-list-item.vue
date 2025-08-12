<template>
  <div class="misstion-list-l">
    <div class="misstion-con">
      <div class="left">
        <template v-if="typeActive === 1">
          <el-dropdown v-if="getVideoType === true" trigger="click" @command="changeVideoType">
            <span class="type" @click.stop>{{videoType}}<i class="el-icon-arrow-down icon"></i></span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-for="item in videoTypeList" :key="item.key" :command="item.label">{{item.label}}</el-dropdown-item>
              <!-- <el-dropdown-item v-for="item in currentVideoTypeList" :key="item.key" :command="item.label">{{item.label}}</el-dropdown-item> -->
            </el-dropdown-menu>
          </el-dropdown>
          <span class="type" v-else-if="typeof(getVideoType) === 'number'">{{videoTypeList[getVideoType].label}}</span>
          <span class="type" v-else>{{getVideoType}}</span>
        </template>
        <span class="taskName" :class="activeIndex === index ? 'active' : ''">{{
          missionItemObj.taskName
        }}</span>
      </div>
      <span
        v-show="mold === 0 && typeActive === 0"
        :class="{
          isSyncActive: missionSyncStatusMap[missionItemObj.dataStatus].isSyncActive,
        }"
        >{{ missionSyncStatusMap[missionItemObj.dataStatus].text }}</span
      >
    </div>
    <div class="misstion-ton">
      <span v-if="getMissionObjName">{{`${getMissionObjName}#${missionItemObj.flyIndex}`}}</span>
      <span v-else>{{`架次1#${missionItemObj.flyIndex}`}}</span>
      <div class="misstion-time">
        <span>{{ missionItemObj.startTime ? missionItemObj.startTime.replace(/-/g, "/") : null}}</span>
      </div>
    </div>
  </div>
</template>
<script>
import {videoTypeList} from "../../../../../config"
export default {
  props: {
    index: {
      type: Number,
      default: 0,
    },
    activeIndex: {
      type: Number,
      default: 0,
    },
    missionItemObj: {
      type: Object,
      default: function() {
        return {};
      }
    },
    mold: Number,
    typeActive: Number,
  },
  computed: {
    getVideoType() {
      if(this.missionItemObj.gainVideo && this.missionItemObj.videoCount) {
        return true
      } else if(this.missionItemObj.gainVideo){
        return 0
      } else if(this.missionItemObj.videoCount){
        return 1
      } else {
        return "无视频"
      }
      // if(this.missionItemObj.gainVideo && this.missionItemObj.videoCount) {
      //   return this.currentVideoTypeList = [].push(this.videoTypeList[0], this.videoTypeList[this.missionItemObj.videoCount - 1])
      // } else if(this.missionItemObj.gainVideo){
      //   return 0
      // } else if(this.missionItemObj.videoCount){
      //   console.log('this.missionItemObj.videoCount: ', this.missionItemObj.videoCount);
      //   return this.missionItemObj.videoCount - 1 
      // } else {
      //   return "无视频"
      // }
    },
    getMissionObjName() {
      let arr = this.missionItemObj.name.split('-')
      return arr[arr.length - 1]
    }
  },
  data() {
    return {
      missionSyncStatusMap: {
        0: { text: "尚未同步", isSyncActive: false },
        1: { text: "已同步到机巢", isSyncActive: false },
        2: { text: "已同步到平台", isSyncActive: true },
        3: { text: "同步到机巢异常", isSyncActive: false },
        4: { text: "同步到平台异常", isSyncActive: false },
        5: { text: "已停止同步", isSyncActive: false },
      },
      videoTypeList: videoTypeList,
      videoType: "录屏",  // 视频类型
      currentVideoTypeList: [],  // 视频类型列表
    };
  },
  methods: {
    // 切换视频类型
    changeVideoType(val) {
      this.videoType = val
      this.$emit("videoType", val)
    }
  }
};
</script>
<style lang="scss" scoped>
.misstion-list-l {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  .misstion-con {
    margin: 0.18rem 0.16rem 0.1rem 0.18rem;
    display: flex;
    margin-top: 0;
    padding-top: 0.18rem;
    justify-content: space-between;
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.16rem;
    // .noactive {
    //   @include fontColor("mainColor");
    // }
    .isSyncActive {
      color: #fff;
    }
    span:last-child {
      font-size: 0.14rem;
    }
    .taskName {
      color: #fff;
      &.active {
        @include fontColor("mainColor", important);
      }
    }
    .left {
      .type {
        display: inline-block;
        font-size: .12rem;
        padding: .01rem .05rem;
        border: 1px solid rgba(255, 255, 255, 0.6);
        border-radius: .02rem;
        color: #fff;
        margin-right: .08rem;
        [class*="el-icon"] {
          margin-left: .02rem;
        }
      }
    }
    /deep/ .el-dropdown {
      .type {
        @include backgroundColor("mainColor");
        color: #051A28;
      }
    }
  }
  .misstion-ton {
    padding: 0 0.16rem;
    margin-bottom: 0.18rem;
    display: flex;
    justify-content: space-between;
    span {
      color: rgba(255, 255, 255, 0.6);
    }
    .misstion-time {
      font-size: 0.14rem;
    }
  }
}
</style>