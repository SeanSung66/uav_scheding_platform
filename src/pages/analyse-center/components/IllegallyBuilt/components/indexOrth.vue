<template>
  <div
    v-if="showList"
    class="analysisOrth"
  >
    <Earth
      ref="pcearth"
      :showTwoEarth="showTwoEarth"
      :is2D="true"
      markName="疑似违章点"
      @clickPot="clickPot"
      @imgMatch="imgMatch"
      @saveOneAddPoint="saveOneAddPoint"
      @handlePictureOperation="handlePictureOperation"
    />
    <PointCloudList
      title="正射列表"
      :typeId="typeId"
      @togglePC="earthHandlePC"
      @handleShowTwoEarth="handleShowTwoEarth"
      @handleMarkHand="markByHand"
      @toUpload="toUpload"
      @toggleRectEarth="toggleRectEarth"
    />
    <BuildingList
      v-if="latestDate"
      ref="BList"
      title="疑似违章点"
      :selectedBuild="selectedBuild"
      :matchInfo="matchInfo"
      @toggleRectEarth="toggleRectEarth"
      @updateBuildList="updateBuildList"
      @updatePotId="updatePotId"
    />
    <!-- <BuildingStatistic 
            :source="2"
            v-if="latestDate && !buildEdit"
            @toggleRectEarth="toggleRectEarth"
            @setSelectedBuild="setSelectedBuild"
        /> -->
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
    class="analysisOrth"
  >
    <UploadOrth />
    <el-button
      class="back"
      @click="_=>{this.showList=true}"
    >返回</el-button>
  </div>
</template>
<script>
import { mapGetters, mapMutations } from "vuex";
import Earth from "./Cearth";
import PointCloudList from "./PointCloudList";
import BuildingList from "./BuildingList";
import BuildingStatistic from "./BuildingStatistic";
import UploadOrth from "./UploadPC/UploadOrth";
import PictureEditor from "./pictureEditor";

export default {
  name: "analysis",
  props: {
    typeId: {
      type: Number,
      default: -1
    }
  },
  data() {
    return {
      showTwoEarth: false,
      showAI: false,
      showAIdia: false,
      selectedBuild: -1,
      showList: true,
      matchInfo: null,
      showPictureEditor: false,
      pictureData: null,
      pictureList: [],
      bodyInfo: {}
    };
  },
  components: {
    Earth,
    PointCloudList,
    BuildingList,
    BuildingStatistic,
    PictureEditor,
    UploadOrth
  },
  beforeDestroy() {
    // 路由切换，置空vuex相关状态
    this.setLatestDate(null);
    this.setBuildEdit(false);
    this.setBuildList([]);
  },
  computed: {
    ...mapGetters(["latestDate", "buildList", "buildEdit"])
  },
  methods: {
    toUpload() {
      this.showList = false;
    },
    earthHandlePC(argus) {
      // console.log(argus);
      const { data, dataType, problemSource } = argus;
      this.bodyInfo = argus;
      this.matchInfo = {
        dataType: dataType,
        problemSource: problemSource,
        tagId: data.tagId
      };
      this.$refs.pcearth.togglePointCloud(argus);
    },
    handleShowTwoEarth(val) {
      this.showTwoEarth = val;
    },
    markByHand() {
      this.$refs.pcearth.markByHand("orthimage");
    },
    toggleAI(flag) {
      if (flag && !this.latestDate) {
        this.$message.warning("请勾选两期影像！");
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
    handlePictureOperation(pictureData) {
      this.pictureData = pictureData;
      const { data, operation } = pictureData;
      // console.log("handlePictureOperation", data, operation);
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
    // 违建点照片操作
    handleShowPictureEditor() {
      // this.updateBuildList();
      this.showPictureEditor = !this.showPictureEditor;
      if (!this.showPictureEditor) {
        this.pictureList = [];
      }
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
      // console.log("getRelatedPhoto", data, this.latestDate);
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
    async updateBuildList(draw = true) {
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
          // console.log("param: ", param);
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
    ...mapMutations(["setLatestDate", "setBuildEdit", "setBuildList"])
  }
};
</script>

<style scoped lang="scss">
.analysisOrth {
  // position: relative;
  // margin-top: .64rem;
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