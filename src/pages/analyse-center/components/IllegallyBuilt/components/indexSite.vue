<template>
  <div class="index-site">
    <Earth
      ref="pcearth"
      :is2D="true"
      :toCenter="latestDate && latestDate.length ? true : false"
      markName="疑似建筑"
      @clickPot="clickPot"
      @imgMatch="imgMatch"
      @saveOneAddPoint="saveOneAddPoint"
      @handlePictureOperation="handlePictureOperation"
    />
    <PointCloudList
      title="影像列表"
      :typeId="typeId"
      @togglePC="earthHandlePC"
      @handleMarkHand="markByHand"
      @toUpload="toUpload"
      @toggleAI="toggleAI"
      @toggleRectEarth="toggleRectEarth"
    />
    <BuildingList
      v-if="latestDate"
      ref="BList"
      title="疑似建筑"
      :typeId="typeId"
      :selectedBuild="selectedBuild"
      :matchInfo="matchInfo"
      @toggleRectEarth="toggleRectEarth"
      @updateBuildList="updateBuildList"
      @updatePotId="updatePotId"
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

    <Intellect
      :updateDialogVisible="showAI"
      :isSite="true"
      :matchInfo="matchInfo"
      @closeAI="toggleAI"
      @toggleRectEarth="toggleRectEarth"
    />
  </div>
</template>

<script>
import { mapGetters, mapMutations } from "vuex";
import Earth from "./Cearth";
import PointCloudList from "./PointCloudList";
import BuildingList from "./BuildingList";
import PictureEditor from "./pictureEditor";
import Intellect from "./Intellect";

export default {
  props: {
    typeId: {
      type: Number,
      default: -1
    }
  },
  components: {
    Earth,
    PointCloudList,
    BuildingList,
    PictureEditor,
    Intellect
  },
  computed: {
    ...mapGetters(["latestDate", "buildList", "buildEdit"])
  },
  beforeDestroy() {
    this.setLatestDate(null);
    this.setBuildEdit(false);
    this.setBuildList([]);
  },
  data() {
    return {
      showAI: false,
      showList: false,
      selectedBuild: -1,
      matchInfo: null,
      showPictureEditor: false,
      pictureData: null,
      pictureList: [],
      bodyInfo: {},
    };
  },
  methods: {
    ...mapMutations(["setLatestDate", "setBuildEdit", "setBuildList"]),
    toUpload() {
      this.showList = false;
    },
    earthHandlePC(argus) {
      console.log(argus, 'argus');
      const { data, dataType, problemSource } = argus;
      this.bodyInfo = argus;
      this.matchInfo = {
        dataType: dataType,
        problemSource: problemSource,
        tagId: data.tagId
      };
      this.$refs.pcearth.togglePointCloud(argus);
    },
    markByHand() {
      this.$refs.pcearth.markByHand("orthimage");
    },
    toggleRectEarth(param, optType = "add") {
      this.$refs.pcearth && this.$refs.pcearth.toggleAIrect(param, optType);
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
    handleShowPictureEditor() {
      // this.updateBuildList();
      this.showPictureEditor = !this.showPictureEditor;
      if (!this.showPictureEditor) {
        this.pictureList = [];
      }
    },
    // 历史照片
    getHistoryPhotoList(data) {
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
        if (res.code == 20000) {
          const { list } = res.param;
          this.pictureList = list;
        } else {
          this.pictureList = [];
        }
      });
    },
    // 关联照片
    getRelatedPhoto() {
      this.$get("/illegalPoint/getRelatedPhoto", {
        afterFileId:
          this.matchInfo.problemSource === 24
            ? this.latestDate[0].split(",")[0]
            : this.latestDate[1].split(",")[0],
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
      this.pictureList = [data];
    },
    async updateBuildList(draw = true) {
      const pcFileID = {
        beforeFileId:
          this.matchInfo.problemSource === 24
            ? 0
            : this.latestDate[0].split(",")[0],
        afterFileId:
          this.matchInfo.problemSource === 24
            ? this.latestDate[0].split(",")[0]
            : this.latestDate[1].split(",")[0],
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
      if (this.$refs.BList) {
        this.$refs.BList.handleClickBuildItem(id, false);
      }
    },
    imgMatch() {
      if (this.$refs.BList) {
        this.$refs.BList.photoMatch();
      }
    },
    saveOneAddPoint(...paramObj) {
      if (this.$refs.BList) {
        this.$refs.BList.saveOnePoint(...paramObj);
      }
    },
    updatePotId(id1, id2) {
      this.$refs.pcearth.updatePotId(id1, id2);
    },
    toggleAI(flag) {
      if (!this.latestDate) {
        this.$message.warning({ message: "请勾选正射影像" });
        return;
      }
      this.showAI = flag;
    }
  }
};
</script>

<style scoped lang="scss">
.analysisOrth {
  height: calc(100% - 0.64rem);
  .back {
    position: absolute;
    z-index: 10;
    bottom: -0.1rem;
    left: 0.2rem;
    margin: 0.2rem;
    color: #fff;
    line-height: 0.2rem;
    border: 1px #f00 solid;
    cursor: pointer;
    text-align: center;
  }
}
</style>