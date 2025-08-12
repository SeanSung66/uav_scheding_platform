<template>
  <div class="mini_status_related">
    <div class="status_item" v-for="(item,index) in combineMiniNestInfo" :key="index">
      <div class="item_title">{{item.title}}</div>
      <div class="item_content">{{item.content || '未知'}}</div>
    </div>
  </div>
</template>

<script>
const aircraftPowerStateMap = new Map()
  .set(undefined, "未知")
  .set(0, "未知")
  .set(1, "已关机")
  .set(2, "已开机")
  .set(3, "关机中")
  .set(4, "开机中")
  .set(5, "归中释放")
  .set(6, "开机错误")
  .set(7, "关机错误");
export default {
  props: {
    nestInfo: {
      type: Object,
      default: () => {},
    },
    droneInfo: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      mediaStateList: {
        UNKNOWN: "未知",
        IDLE: "空闲",
        DOWNLOADING: "下载中",
        UPLOADING: "上传中",
        DOWNLOAD_UPLOAD_MEANWHILE: "边下载边上传",
        FORMATTING: "格式化中",
        DELETING: "删除中",
      },
    };
  },
  computed: {
    miniNestBattery(){
      let percentage = ''
      if(this.nestInfo.aircraftConnected == 1){
        percentage = this.droneInfo.batteryPercentage + ' %'
      }else{
        percentage = this.nestInfo.chargePercentage
      }
      return percentage
    },  
    combineMiniNestInfo() {
      return [
        {
          title: "电池电量",
          content:this.miniNestBattery,
        },
        {
          title: "舱内温度",
          content: (() => {
            if (this.nestInfo.insideTemperature > 200) {
              return "NA";
            } else {
              return this.nestInfo.insideTemperature == "未知"
                ? "未知"
                : (this.nestInfo.insideTemperature || 0) + " ℃";
            }
          })(),
        },
        {
          title: "电池温度",
          content: (this.nestInfo.batteryTemperature || 0) + " ℃",
        },
        {
          title: "空调状态",
          content: this.nestInfo.airStateStr || '未知',
        },
        {
          title: "电流",
          content:
            this.nestInfo.current === -1
              ? "未知"
              : (this.nestInfo.current || 0) + " A",
        },
        {
          title: "电压",
          content:
            this.nestInfo.voltage === -1
              ? "未知"
              : (this.nestInfo.voltage || 0) + " V",
        },
        {
          title: "充电状态",
          content: this.nestInfo.chargeStr || '未知',
        },
        {
          title: "电源状态",
          content: aircraftPowerStateMap.get(this.nestInfo.aircraftPowerState),
        },
        {
          title: "归中装置",
          content:
            this.nestInfo.square == "0"
              ? "收紧"
              : this.nestInfo.square == "1"
              ? "释放"
              : "未知",
        },
        {
          title: "数据同步",
          content: this.mediaStateList[this.nestInfo.mediaState] || '未知',
        },
        {
          title: "网速",
          content: (this.droneInfo.sendTraffic || 0) + "kb/s",
        },



        // {
        //   title: "运行状态",
        //   content: this.nestInfo.nest || "未知",
        // },
        // {
        //   title: "平台状态",
        //   content:
        //     this.nestInfo.lift == 0
        //       ? "降落"
        //       : this.nestInfo.lift == 1
        //       ? "升起"
        //       : "未知",
        // },
        // {
        //   title: "舱门情况",
        //   content:
        //     this.nestInfo.cabin == 0
        //       ? "关闭"
        //       : this.nestInfo.cabin == 1
        //       ? "打开"
        //       : "未知",
        // },


      ];
    },
  },
};
</script>

<style lang="scss" scoped>
.mini_status_related {
  flex: 1;
  height: 0;
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  padding-left: .16rem;
  margin-top: .05rem;
  overflow-y: scroll;
  .status_item{
    position: relative;
    width: 33%;
    min-height: .49rem;
    // display: flex;
    // flex-direction: column;
    // justify-content: center;
    .item_title{
      position: absolute;
      top: .02rem;
      left: 0;
      margin-bottom: .02rem;
      font-size: .14rem;
      color: rgba($color: #fff, $alpha: .6);
    }
    .item_content{
      margin-top: .24rem;
      font-size: .16rem;
      line-height: .2rem;
    }
  }
}
::-webkit-scrollbar{
    display: none;
}
</style>