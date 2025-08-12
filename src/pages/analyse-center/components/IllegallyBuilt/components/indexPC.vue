<template>
  <div
    v-if="showList"
    class="analysisPC"
  >
    <!-- 违建分析 -->
    <Earth
      ref="pcearth"
      :showTwoEarth="showTwoEarth"
      :key="resetEarth"
      markName="疑似违建点"
      @clickPot="clickPot"
      @imgMatch="imgMatch"
      @saveOneAddPoint="saveOneAddPoint"
      @handlePictureOperation="handlePictureOperation"
      @restartEarth="restartEarth"
    />
    <PointCloudList
      :title="'点云列表'"
      :typeId="typeId"
      @togglePC="earthHandlePC"
      @handleShowTwoEarth="handleShowTwoEarth"
      @handleMarkHand="markByHand"
      @toggleAI="toggleAI"
      @toUpload="toUpload"
      @selectItem="selectItem"
      @handleKmlChange="handleKmlChange"
      @toggleRectEarth="toggleRectEarth"
    />
    <BuildingList
      v-if="latestDate"
      ref="BList"
      title="疑似违建点"
      :selectedBuild="selectedBuild"
      :matchInfo="matchInfo"
      @toggleRectEarth="toggleRectEarth"
      @updateBuildList="updateBuildList"
      @updatePotId="updatePotId"
    />
    <!-- <BuildingStatistic 
            :source="3"
            ref="BList"
            v-if="false"
            @toggleRectEarth="toggleRectEarth"
            @setSelectedBuild="setSelectedBuild"
        /> -->
    <Intellect
      :updateDialogVisible="showAI"
      :kml="currKml"
      :matchInfo="matchInfo"
      @closeAI="toggleAI"
      @toggleRectEarth="toggleRectEarth"
    />
    <PictureEditor
      :visible="showPictureEditor"
      :pictureData="pictureData"
      :pictureList="pictureList"
      :problemSource="matchInfo && matchInfo.problemSource"
      @updateBuildList="updateBuildList"
      @handle-close-dialog="handleShowPictureEditor"
    >
    </PictureEditor>
  </div>
  <div
    v-else
    class="analysisPC"
  >
    <el-button
      class="back"
      @click="_=>{this.showList=true}"
    >返回</el-button>
    <UploadPC />
  </div>
</template>
<script>
import { mapGetters, mapMutations } from "vuex";
import Earth from "./Cearth";
import PointCloudList from "./PointCloudList";
import BuildingList from "./BuildingList";
// import BuildingStatistic from "./BuildingStatistic";
import Intellect from "./Intellect";
import UploadPC from "./UploadPC/UploadPC";
import PictureEditor from "./pictureEditor";

export default {
  name: "analysis",
  data() {
    return {
      showTwoEarth: false,
      showAI: false,
      showAIdia: false,
      selectedBuild: -1,

      showList: true,
      matchInfo: null,
      currKml: null,
      showPictureEditor: false,
      pictureData: null,
      pictureList: [],
      bodyInfo: {},
      resetEarth: 1
    };
  },
  props: {
    activeName: {
      default: "",
      type: String
    },
    typeId: {
      type: Number,
      default: -1
    },
    isRefresh: {
      type: Boolean,
      default: false
    }
  },
  components: {
    Earth,
    PointCloudList,
    BuildingList,
    // BuildingStatistic,
    Intellect,
    UploadPC,
    PictureEditor
  },
  beforeDestroy() {
    // 路由切换，置空vuex相关状态
    // this.setLatestDate(null);
    // this.setBuildEdit(false);
    // this.setBuildList([]);
    this.emptyAll();
  },
  computed: {
    ...mapGetters(["latestDate", "buildList", "buildEdit"])
  },
  methods: {
    restartEarth() {
      console.log("重启地球");
      this.$forceUpdate();
      // this.$emit("refresh");
      // if (this.resetEarth > 3) {
      //   return;
      // }
      // setTimeout(() => {
      //   this.resetEarth = this.resetEarth + 1;
      // }, 100);
    },
    toUpload() {
      this.showList = false;
      this.emptyAll();
      this.showTwoEarth = false;
    },
    emptyAll() {
      this.setLatestDate(null);
      this.setBuildEdit(false);
      this.setBuildList([]);
    },
    earthHandlePC(argus) {
      if (argus.optType === "removeAll") {
        this.$refs.pcearth.togglePointCloud(argus);
        this.showTwoEarth = false;
        this.emptyAll();
      } else {
        this.bodyInfo = argus;
        const { data, dataType, problemSource } = argus;
        this.matchInfo = {
          dataType: dataType,
          problemSource: problemSource,
          tagId: data.tagId
        };
        this.$refs.pcearth.togglePointCloud(argus);
      }
    },
    handleShowTwoEarth(val) {
      this.showTwoEarth = val;
    },
    markByHand() {
      this.$refs.pcearth.markByHand("pointcloud");
    },
    toggleAI(flag) {
      if (flag && !this.latestDate) {
        this.$message.warning("请勾选两期点云！");
        return;
      }
      this.showAI = flag;
    },
    toggleRectEarth(param, optType = "add") {
      //
      this.$refs.pcearth && this.$refs.pcearth.toggleAIrect(param, optType);
    },
    setSelectedBuild(idx) {
      this.selectedBuild = idx;
    },
    async updateBuildList(draw = true) {
      this.$refs.pcearth.closeCpop();
      const pcFileID = {
        beforeFileId: this.latestDate[0].split(",")[0],
        afterFileId: this.latestDate[1].split(",")[0],
        problemSource: this.matchInfo.problemSource
      };
      try {
        const { code, param, msg } = await this.$get(
          "/illegalPoint/illegal/point/list",
          pcFileID
        );
        if (code === 20000) {
          const { list } = param;
          this.setBuildList(list);
          if (draw) {
            this.toggleRectEarth("", "removeAll");
            this.toggleRectEarth(list);
          }
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        this.$message.error(e);
      }
    },
    clickPot(id) {
      // console.log("clickPot", id);
      if (this.$refs.BList) {
        this.$refs.BList.handleClickBuildItem(id, false);
      }
      // if (this.$refs.BSList) {
      //     this.$refs.BSList.handleClickBuildItem(id, false);
      // }
    },
    imgMatch() {
      // console.log("imgmatch");
      if (this.$refs.BList) {
        this.$refs.BList.photoMatch();
      }
    },
    saveOneAddPoint(...paramObj) {
      //
      if (this.$refs.BList) {
        this.$refs.BList.saveOnePoint(...paramObj);
      }
    },
    updatePotId(id1, id2) {
      this.$refs.pcearth.updatePotId(id1, id2);
    },
    selectItem(id) {
      // if (this.$refs.BList) {
      //     this.$refs.BList.handleClickBuildItem(id);
      // }
      this.$nextTick(() => {
        this.$refs.BList.handleClickBuildItem(id);
      });
    },
    // 勾选kml矢量
    handleKmlChange(kml) {
      this.currKml = kml;
    },

    // 违建点照片操作
    handleShowPictureEditor() {
      // this.updateBuildList();
      this.showPictureEditor = !this.showPictureEditor;
      if (!this.showPictureEditor) {
        this.pictureList = [];
      }
    },
    handlePictureOperation(pictureData) {
      this.pictureData = pictureData;
      const { data, operation } = pictureData;
      // console.log('handlePictureOperation', data, operation);
      switch (operation) {
        case "history":
          this.getHistoryPhotoList(data);
          break;
        case "change":
          this.getRelatedPhoto(data);
          break;
        case "sign":
          this.markPhoto(data);
      }
      this.handleShowPictureEditor();
    },
    // 历史照片
    getHistoryPhotoList(data) {
      // console.log(data, this.bodyInfo);
      if (!data.photoId) {
        this.pictureList = [];
        return;
      }
      let info = {
        photoId: data.photoId,
        dataType: this.matchInfo.dataType,
        problemSource: this.matchInfo.problemSource,
        tagId: this.matchInfo.tagId,
        dataId: this.latestDate[1].split(",")[0],
        taskId: this.bodyInfo.data.taskId,
        range: 40
      };
      this.$get("/illegalPoint/getHistoryPhotoList", info).then(res => {
        // console.log(res);
        if (res.code == 20000) {
          const { list } = res.param;
          this.pictureList = list;
        } else {
          this.pictureList = [];
        }
        // console.log(this.pictureList);
      });
    },
    // 关联照片
    getRelatedPhoto(data) {
      // console.log('getRelatedPhoto', data, this.latestDate);
      this.$get("/illegalPoint/getRelatedPhoto", {
        afterFileId: this.latestDate[1].split(",")[0],
        dataType: this.matchInfo.dataType
      }).then(res => {
        // console.log(res);
        if (res.code == 20000) {
          const { list } = res.param;
          this.pictureList = list;
        } else {
          this.pictureList = [];
        }
      });
    },
    // 标记照片
    markPhoto(data) {
      // console.log(data);
      this.pictureList = [data];
    },

    ...mapMutations(["setLatestDate", "setBuildEdit", "setBuildList"])
  }
};
</script>

<style scoped lang="scss">
.analysisPC {
  // width: 100%;
  height: calc(100% - 0.64rem);
  .back {
    position: absolute;
    z-index: 10;
    bottom: -0.1rem;
    left: 0.2rem;
    margin: 0.2rem;
    color: #fff;
    // width: .4rem;
    // height: .2rem;
    line-height: 0.2rem;
    border: 1px #f00 solid;
    cursor: pointer;
    text-align: center;
  }
}
</style>