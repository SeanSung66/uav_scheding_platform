<template>
  <div class="rightList">
    <div class="listTop">
      <div class="title"><i class="el-icon-picture-outline"></i>  照片</div>
    </div>
    <div
      v-show="photoList.length"
      class="content"
    >
      <div class="img_wrap">
        <img
          v-if="showFunPic"
          class="img"
          :src="pic + currentShowPhoto.sunUrl"
          alt=""
          @click="showBigImg(currentShowPhoto.sunUrl)"
        >
        <img
          v-else
          class="img"
          :src=" pic + (currentShowPhoto.recordUrl || currentShowPhoto.defectPhotoThumbPath || currentShowPhoto.thumbnailUrl)"
          @click="showBigImg(currentShowPhoto.recordUrl || currentShowPhoto.defectPhotoPath || currentShowPhoto.photoUrl)"
        />
        <div
          v-if="currentShowPhoto.timeCreated && photoList.length"
          class="img_title"
        >
          <span class="name" :title="currentTreePhoto.photoName.split('.')[0]">{{currentTreePhoto.photoName.split('.')[0]}}</span>
          <span class="date">{{currentShowPhoto.timeCreated}}</span>
          <div style="margin-left: 0.1rem" v-if="getShowChangeStatus">
            <Dropdown
              :status="typeAction === 'defecting' ? currentShowPhoto.status : currentShowPhoto.flag""
              @handle-command="(command) => handleDefectStatusCommand(command, [currentShowPhoto])"
            />
          </div>
        </div>
        <div
          v-if="typeAction === 'meterReading' && (currentShowPhoto.meterNum == 0 || currentShowPhoto.meterNum)"
          class="deviceNum"
        >
          <div class="name">数值</div>
          <template v-if="currentShowPhoto.meterNum == 99 || currentShowPhoto.meterNum == -99">
            <div
              v-if="currentShowPhoto.meterNum == 99"
              class="num"
            >正常</div>
            <div
              v-if="currentShowPhoto.meterNum == -99"
              class="num red-text"
            >异常</div>
          </template>
          <template v-else>
            <div class="num">{{Math.floor(currentShowPhoto.meterNum * 1000) / 1000}}</div>
            <div class="num" v-if="currentShowPhoto.meterNum1">,{{Math.floor(currentShowPhoto.meterNum1 * 1000) / 1000}}</div>
          </template>
        </div>

        <div
          v-if="typeAction === 'thermometry'"
          class="temperature"
        >
          <div class="name">数值</div>
          <div v-if="currentShowPhoto.maxTemperature">
            max {{ currentShowPhoto.maxTemperature.toFixed(1) }}℃
          </div>
          <div v-if="!currentShowPhoto.maxTemperature">max 无</div>
          <div v-if="currentShowPhoto.minTemperature">
            min {{ currentShowPhoto.minTemperature.toFixed(1) }}℃
          </div>
          <div v-if="!currentShowPhoto.minTemperature">min 无</div>
          <div v-if="currentShowPhoto.avgTemperature">
            avg {{ currentShowPhoto.avgTemperature.toFixed(1) }}℃
          </div>
          <div v-if="!currentShowPhoto.avgTemperature">avg 无</div>
        </div>

        <div
          v-if="typeAction === 'meterReading' && currentShowPhoto.meterPhoto"
          class="meter-reading"
          :title="getMeterNum"
        >
          <span class="num">
            {{Math.floor(currentShowPhoto.meterNum * 1000) / 1000}}
            <template v-if="currentShowPhoto.meterNum1">
              ,{{getMeterNum1}}
            </template>
          </span>
          <img
            class="meter-reading-img"
            :src="pic + currentShowPhoto.meterPhoto"
            :alt="currentShowPhoto.name"
          />
        </div>

        <div
          class="photoMark"
          :style="{ top: typeAction === 'meterReading' ? '2.65rem' : '1.7rem' }"
          @click="setMark"
        >标记</div>
      </div>
      <ContentEcharts
        v-if="typeAction === 'meterReading' || typeAction === 'thermometry'"
        :picChangeSize="picChangeSize"
        :showFunPic="showFunPic"
        :typeAction="typeAction"
        :photoList="photoList"
        :currentTreePhoto="currentTreePhoto"
      />

      <div
        v-if="!picChangeSize && typeAction === 'thermometry'"
        class="picChange"
      >
        <img
          class="bigger"
          :src="require('../../../image/'+$store.state.themes+'/toBigger.svg')"
          alt=""
          @click="showFunPic = !showFunPic"
        >
        <img
          class="noFull"
          :src="require('../../../image/'+$store.state.themes+'/toSmall.svg')"
          alt=""
          @click="changeBigAndSmall('pic')"
        >
        <img
          v-if="!showFunPic"
          style="width: 100%;height:100%"
          :src="pic + currentShowPhoto.sunUrl"
          @click="showBigImg(currentShowPhoto.sunUrl)"
        />
        <img
          style="width: 100%;height:100%"
          v-else
          :src="pic + (currentShowPhoto.recordUrl || currentShowPhoto.thumbnailUrl)"
          @click="showBigImg(currentShowPhoto.recordUrl || currentShowPhoto.thumbnailUrl)"
        />
      </div>
      <div
        v-if="picChangeSize && typeAction === 'thermometry'"
        class="picChange picChangeSmall"
        @click="changeBigAndSmall('pic')"
      >
        <img
          class="picImg"
          :src="require(`../../../image/${$store.state.themes}/funPic.svg`)"
          alt=""
          v-if="!showFunPic"
        >
        <p v-if="!showFunPic">可见光</p>
        <img
          class="picImg"
          :src="require(`../../../image/${$store.state.themes}/hotPic.svg`)"
          alt=""
          v-if="showFunPic"
        >
        <p v-if="showFunPic">热红外</p>
      </div>

      <ContentTable
        ref="contentTable"
        :typeAction="typeAction"
        :photoList="photoList"
        :pagination="pagination"
        :currentShowPhoto="currentShowPhoto"
        @show-big-img="showBigImg"
        @open-ai-type="openAIType"
        @reset-status="isShowAllChangeDefectStatus = true"
        @handle-current-change="handleCurrentChange"
        @deletePhoto="deletePhoto"
        @handle-defect-status-command="(command, photoCheckedList) => handleDefectStatusCommand(command, photoCheckedList)"
        @clickTablePhoto="clickTablePhoto"
      />
    </div>
    <div
      class="content"
      v-show="!photoList.length"
    >
      <img
        :src="require('../../../image/'+$store.state.themes+'/nodata2.png')"
        class="nodata"
        alt=""
      >
    </div>

    <el-dialog
      :visible.sync="isShowAllChangeDefectStatus"
      :modal="false"
      width="30%"
      title="修改状态"
    >
      <div
        class="defecting-status"
        style="justify-content: flex-start; align-item: center; color:#fff;"
      >
        <span class="status-text">修改状态为：</span>
        <div
          v-for="item in defectStatusMap"
          class="status-text"
          :class="{ active: defectStatusActive === item.index }"
          :key="item.index"
          @click="changeDefectStatus(item.index)"
        >
          {{ item.name }}
        </div>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="isShowAllChangeDefectStatus = false">取 消</el-button>
        <el-button
          type="primary"
          @click="setAllMissionDefectStatus"
        >确 定</el-button>
      </span>
    </el-dialog>

    <div
      id="images"
      v-viewer
      v-show="false"
    >
      <img
        v-for="(item, index) in showBigImgList"
        :key="index"
        :src="item"
        alt=""
      />
    </div>
  </div>
</template>

<script>
import Dropdown from "../dropdown.vue";
import ContentTable from "./contentTable.vue";
import ContentEcharts from "./contentEcharts.vue";

export default {
  components: {
    Dropdown,
    ContentTable,
    ContentEcharts
  },
  props: {
    typeAction: {
      type: String,
      default: "defecting"
    },
    photoList: {
      type: Array,
      default: () => []
    },
    currentShowPhoto: {
      type: Object,
      default: () => {}
    },
    currentTreePhoto: {
      type: Object,
      default: () => {}
    },
    pagination: {
      type: Object,
      default: () => {
        return {
          totalPage: 0,
          totalCount: 0
        };
      }
    }
  },
  data() {
    return {
      partsTime: "",
      isShowAllChangeDefectStatus: false,
      tableIsFold: false,
      echatsChangeSize: false,
      defectStatusMap: [
        {
          name: "未识别",
          index: 0
        },
        {
          name: "无问题",
          index: 1
        },
        {
          name: "已解决",
          index: 3
        }
      ],
      btnType: 0,
      showBigImgList: [],
      curveTime: [], // 曲线时间
      defectStatusActive: -1,
      showFunPic: false,
      picChangeSize: false,
      pic: `http://${this.wsBaseUrl}`
    };
  },
  computed: {
    // 是否显示状态修改按钮
    getShowChangeStatus() {
      return this.typeAction === "defecting" ? this.currentShowPhoto.status : this.currentShowPhoto.flag
    },
    getMeterNum() {
      if(this.currentShowPhoto.meterNum && this.getMeterNum1) {
        return `${this.currentShowPhoto.meterNum},${this.getMeterNum1}`
      } else if(this.currentShowPhoto.meterNum && !this.getMeterNum1) {
        return this.currentShowPhoto.meterNum
      } else {
        return "无"
      }
    },
    getMeterNum1() {
      if(this.currentShowPhoto.meterType === "bjJ" || this.currentShowPhoto.meterType === "bjK") {
        return this.currentShowPhoto.meterNum1 ? "开" : "合"
      }
      if(typeof(this.currentShowPhoto.meterNum1) === "number") {
        return Math.floor(this.currentShowPhoto.meterNum1 * 1000) / 1000
      } else {
        return this.currentShowPhoto.meterNum1
      }
    },
  },
  methods: {
    handleDefectStatusCommand(command, list) {
      this.$emit("handle-defect-status-command", command, list);
    },
    showBigImg(url) {
      this.showBigImgList = [this.pic + url];
      const viewer = this.$el.querySelector("#images").$viewer;
      viewer.show();
    },
    setMark() {
      this.$emit("set-mark", this.currentShowPhoto);
    },
    deletePhoto(photoIdList) {
      this.$emit("deletePhoto", photoIdList)
    },
    clickTablePhoto(clickItem) {
      this.$emit("clickTablePhoto", clickItem)
    },
    openAIType(photoCheckedList) {
      this.$emit("change-ai-type", photoCheckedList);
    },
    changeBigAndSmall() {
      this.picChangeSize = !this.picChangeSize;
    },
    changeDefectStatus(index) {
      this.defectStatusActive = index;
    },
    setAllMissionDefectStatus() {
      this.$emit("set-all-mission-defect-status", this.defectStatusActive, this.$refs.contentTable.photoCheckedList);
      this.isShowAllChangeDefectStatus = false;
    },
    handleCurrentChange(curPage) {
      this.$emit("handle-current-change", curPage, this.currentTreePhoto);
    },
    // 取消选择
    cancelChoose() {
      this.$refs.contentTable.cancelChoose()
    },
  }
};
</script>

<style lang="scss" scoped>
.rightList {
  width: calc(100% - 3.28rem);
  height: 100%;
  @include bgUrl("../../../image/", "/right_border.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  .listTop {
    height: 3.2vh;
    line-height: 3.6vh;
    padding-top: 0.04rem;
    display: flex;
    justify-content: space-between;
  }
  .title {
    color: #fff;
    font-size: 0.14rem;
    padding-left: 0.16rem;
  }
  .meter-reading {
    position: absolute;
    top: 0.4rem;
    left: 0.17rem;
    width: 1.6rem;
    height: 1.92rem;
    display: flex;
    flex-wrap: wrap;
    padding: 0.08rem;
    background: rgba(5, 29, 40, 0.6);
    color: rgba(255, 255, 255, 0.8);
    z-index: 9;
    .num {
      display: inline-block;
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .meter-reading-img {
      width: 1.6rem;
      height: 1.65rem;
    }
  }
  .content {
    position: relative;
    width: 100%;
    height: calc(100% - 3.6vh);
    display: flex;
    justify-content: space-between;
    padding: 0 0.01rem;
    box-sizing: border-box;
    overflow: hidden;
    .nodata {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%);
      font-size: 14px;
      color: #909399;
    }
    .img_wrap {
      position: relative;
      width: 100%;
      height: 100%;
      &::before {
        content: "";
        position: absolute;
        top: 0;
        width: 100%;
        height: .32rem;
        display: block;
        background: linear-gradient(rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0) 100%);
      }
      .temperature {
        position: absolute;
        top: 0.45rem;
        left: 0.16rem;
        padding: 0.08rem 0.2rem 0.08rem 0.16rem;
        font-size: 0.2rem;
        background: rgba(5, 29, 40, 0.6);
        color: #fff;
        .name {
          font-size: 0.12rem;
          color: rgba(255, 255, 255, 0.6);
          margin-bottom: 0.04rem;
        }
      }
      .img {
        width: 100%;
        height: 100%;
        cursor: pointer;
      }
      .img_title {
        position: absolute;
        top: .04rem;
        left: 0.16rem;
        display: flex;
        align-items: center;
        color: #fff;
        font-size: 16px;
        .name {
          max-width: 4rem;
          overflow: hidden;
          text-overflow:ellipsis;
          white-space: nowrap;
        }
        .date, .name {
          height: 0.24rem;
          line-height: 0.24rem;
        }
        .date {
          font-size: 0.14rem;
          margin-left: 0.1rem;
          color: rgba(255, 255, 255, 0.6);
        }
      }
      .deviceNum {
        position: absolute;
        top: 0.5rem;
        left: 0.16rem;
        padding: 0.08rem 0.2rem 0.08rem 0.16rem;
        font-size: 0.24rem;
        background: rgba(5, 29, 40, 0.6);
        color: #fff;
        .name {
          font-size: 0.12rem;
          color: rgba(255, 255, 255, 0.6);
          margin-bottom: 0.04rem;
        }
      }
      .photoMark {
        position: absolute;
        top: 1.7rem;
        left: 0.16rem;
        width: 0.8rem;
        height: 0.32rem;
        line-height: 0.32rem;
        text-align: center;
        @include backgroundColor("mainColor");
        border-radius: 0.04rem;
        cursor: pointer;
        color: #051d28;
        font-size: 0.14rem;
      }
    }
    .readingChange {
      position: absolute;
      left: 0.1rem;
      bottom: 0.1rem;
      width: 4.8rem;
      height: 2.38rem;
      padding: 0.11rem 0.16rem;
      box-sizing: border-box;
      @include borderSolid(1px, "op2MainColor");
      background: rgba(5, 29, 40, 0.8);
      border-radius: 2px;
      img {
        width: 0.18rem;
        height: 0.18rem;
      }
      .echartsBox {
        height: 50%;
        border: 1px solid rgba(255, 255, 255, 0.4);
        display: flex;
        align-items: center;
      }
      .echartsDate {
        display: flex;
        justify-content: space-between;
        margin-top: 0.05rem;
        font-size: 0.12rem;
        color: rgba(255, 255, 255, 0.6);
      }
      .tag {
        display: flex;
        justify-content: space-between;
        margin-bottom: 0.11rem;
        color: #fff;
        .tag_txt {
          height: 0.32rem;
          line-height: 0.32rem;
        }
        img {
          cursor: pointer;
        }
      }

      // 时间组件样式修改
      /deep/.el-input__inner {
        height: 0.32rem;
        line-height: 0.32rem;
        padding: 0 10px;
        color: #fff;
        background-color: transparent;
        @include borderSolid(1px, "op2MainColor");
      }
      /deep/.el-date-editor .el-range-input {
        background: none;
        color: #fff;
      }
      /deep/.el-date-editor .el-range-separator {
        color: #fff;
      }
    }
    .readingChangeSmall {
      padding: 0;
      width: 1rem;
      height: 0.32rem;
      @include borderSolid(1px, "op2MainColor");
      background: rgba(5, 29, 40, 0.8);
      @include fontColor("mainColor");
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      img {
        margin-right: 0.05rem;
      }
    }
  }

  .defecting-status {
    padding: 0.16rem;
    display: flex;
    justify-content: center;
    .txt {
      height: 0.26rem;
      line-height: 0.26rem;
      margin-right: 0.1rem;
    }
    div {
      font-size: 0.13rem;
      font-weight: 400;
      color: #ffffff;
      word-break: keep-all;
    }
    .status-text {
      display: inline-block;
      margin-left: 0.1rem;
      cursor: pointer;
      padding: 0.05rem;
      background: none;
      &.active {
        @include backgroundColor("mainColor");
        color: black;
        border-radius: 0.02rem;
      }
    }
  }

  .picChange {
    position: absolute;
    left: 0.1rem;
    bottom: 0.1rem;
    width: 4.8rem;
    height: 2.7rem;
    @include borderSolid(1px, "op2MainColor");
    box-sizing: border-box;

    .bigger,
    .noFull {
      position: absolute;
      top: 0.1rem;
      right: 0.15rem;
      width: 0.18rem;
      height: 0.18rem;
      cursor: pointer;
    }
    .noFull {
      right: auto;
      right: 0.49rem;
    }
    .pic {
      width: 100%;
      height: 100%;
    }
  }

  .readingChangeSmall,
  .picChangeSmall {
    padding: 0;
    width: 1rem;
    height: 0.32rem;
    @include borderSolid(1px, "op2MainColor");
    background: rgba(5, 29, 40, 0.8);
    @include fontColor("mainColor");
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    .picImg {
      width: 0.18rem;
      height: 0.18rem;
    }
    img {
      margin-right: 0.05rem;
    }
  }
  .readingBottom {
    bottom: auto;
    bottom: 0.5rem;
  }
}
</style>