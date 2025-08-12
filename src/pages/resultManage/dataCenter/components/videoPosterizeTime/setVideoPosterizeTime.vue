<template>
  <el-dialog
    :visible.sync="isShowSetVideoPosterizeTime"
    :close-on-click-modal="false"
    :before-close="closed"
    title="视频抽帧"
    width="30%"
  >
    <div class="modal-item-box">
      <div class="title">视频信息</div>
      <div v-if="videoList.length" class="videoList">
        <div v-for="item in videoList">{{item.name}}</div>
      </div>
      <span class="video-title" v-else >{{videoSrtData && videoSrtData.name}}，时长 {{getDuration}}</span>

    </div>
    <div class="modal-item-box">
      <div class="title">抽帧间隔（秒/帧）</div>
      <div class="input-item">
        <el-input-number v-model="seconds" size="small" controls-position="right" @change="changeSecond" :min="1"></el-input-number>
        <span class="photoNum" v-if="!videoList.length && photoNum">预计得到 {{photoNum}} 张照片</span>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="closed">取 消</el-button>
      <el-button type="primary" @click="startVideoPosterizeTime">确认抽帧</el-button>
    </span>
  </el-dialog>
</template>

<script>
import {mapGetters, mapMutations} from "vuex"
import Moment from "moment";
export default {
  props: {
    isShowSetVideoPosterizeTime: {
      type: Boolean,
      default: false
    },
    videoDuration: {
      type: Number,
      default: 0
    },
    videoSrtData: {
      type: Object,
      default: function() {
        return {};
      }
    },
    videoList: {   // 批量抽帧才有
      type: Array,
      default: function() {
        return []
      }
    }
  },
  data() {
    return {
      seconds: 1, // 抽帧秒数
      photoNum: 0, // 预计照片数
      // httpTime: '',
      // wsTime: '',
    }
  },
  computed: {
    ...mapGetters(["isShowPosterizeTimeProgress", 'isZoomInOrOut']),
    getDuration() {
      if(this.videoDuration) {
        let min = ("00" + parseInt(this.videoDuration / 60, 10)).slice(-2)
        let sec = ("00" + parseInt(this.videoDuration % 60, 10)).slice(-2)
        return `${min}:${sec}`
      } else {
        return "无"
      }
    }
  },
  mounted() {
    this.changeSecond(this.seconds)
  },
  methods:{
    ...mapMutations(['setShowPosterizeTimeProgress', 'setIsZoomInOrOut', 'setWsPosterizeData']),
    // 改变抽帧
    changeSecond(second) {
      this.photoNum = parseInt( this.videoDuration / second )
    },
    // 补0
		toDouble(m){
			return m < 10 ? '0' + m : m 
		},
    // 当前时间加一秒
    dateAdd(num, connect){
      let currentTime = new Date()
      currentTime.setTime(currentTime.getTime() + num*1000);
      // let month = (currentTime.getMonth() + 1).length < 2 ? "0" + currentTime.getMonth() + 1 : currentTime.getMonth() + 1
      if(connect) {
        return currentTime.getFullYear()+"-"
          + this.toDouble(currentTime.getMonth() + 1)
          +"-" + this.toDouble(currentTime.getDate())
          +" " + this.toDouble(currentTime.getHours())
          +":" + this.toDouble(currentTime.getMinutes())
          +":" + this.toDouble(currentTime.getSeconds());
      } else {
        return this.toDouble(currentTime.getFullYear()) + ""
          + this.toDouble(currentTime.getMonth() + 1)
          + "" + this.toDouble(currentTime.getDate())
          + "" + this.toDouble(currentTime.getHours())
          + "" + this.toDouble(currentTime.getMinutes())
          + "" + this.toDouble(currentTime.getSeconds());
      }
    },

    // 开始推送
    startVideoPosterizeTime() {
      let submitList = []
      if(this.videoList.length) {
        submitList = this.videoList
      } else {
        submitList = [{ ...this.videoSrtData }]
      }
      for(let i = 0;i < submitList.length; i++) {
        let httpTime = this.dateAdd(i, 1)
        let wsTime = this.dateAdd(i, 0)
        let cSubItem = submitList[i]
        this.$get('/missionVideoPhoto/extractPhoto', {
          id: cSubItem.id,
          seconds: this.seconds,
          extractTime: httpTime,
          // videoName: this.videoSrtData && (this.videoSrtData.name + ' ' + this.videoSrtData.createTime)
          videoName: cSubItem.name
        }).then(({code, msg}) => {
          if (code == 20000) {
            this.$message.success("开始抽帧")
            // 弹框关闭的话打开
            if (!this.isShowPosterizeTimeProgress) {
              this.setShowPosterizeTimeProgress(true)
            } else {
              // 已经打开但收着的话就放开
              if (this.isZoomInOrOut) {
                this.setIsZoomInOrOut(false)
              }
            }
            this.setWsPosterizeData({
              httpTime,
              wsTime,
              id: cSubItem.id,
            })
            // this.isShowSetVideoPosterizeTime = false
            this.$emit("update:isShowSetVideoPosterizeTime", false)
          } else { 
            this.$message.error(`${msg}`)
          }
        })
      }
    },
    // 关闭弹窗
    closed() {
      this.$emit("update:isShowSetVideoPosterizeTime", false)
    }
          
  }, 
}
</script>

<style lang="scss" scoped>
  .modal-item-box{
    margin-bottom: .16rem;
    font-size: .14rem;
    color: #fff;
    .title {
      margin-bottom: .08rem;
    }
    .input-item {
      .photoNum {
        vertical-align: middle;
        margin-left: .16rem;
      }
    }
    .videoList {
      max-height: 2rem;
      overflow: auto;

    }
    /deep/ .el-input-number__decrease:hover:not(.is-disabled) ~ .el-input .el-input__inner:not(.is-disabled), /deep/ .el-input-number__increase:hover:not(.is-disabled) ~ .el-input .el-input__inner:not(.is-disabled) {
      @include borderColor("op4MainColor");
    }
    /deep/ .el-input-number__increase, /deep/ .el-input-number__decrease {
      @include borderColor("op4MainColor");
      background: none;
      &:focus, &:hover {
        @include borderColor("op4MainColor");
      }
      [class*="el-icon"] {
        @include fontColor("mainColor");
      }
    }
    /deep/ .el-button {
      background: none;
      margin-right: 0.1rem;
      @include borderSolid(1px, "op2MainColor");
      span {
        @include fontColor("mainColor");
      }
    }
  }
</style>
