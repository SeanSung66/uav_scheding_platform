<template>
  <!-- 
    !!!!!!!!!!!!!!
    !!!!!!!!!!!!!
    !!!!!!没有用的 !!!
    !!!!!!!!!!!!!!!
    !!!!!!!!!!
  -->
  <div class="analysis">
    <Earth ref="pcearth" :showTwoEarth="showTwoEarth" />
    <PointCloudList
      @togglePC="earthHandlePC"
      @handleShowTwoEarth="handleShowTwoEarth"
      @handleMarkHand="markByHand"
      @toggleAI="toggleAI"
    />
    <BuildingList
      v-if="buildList && latestDate && buildEdit"
      :selectedBuild="selectedBuild"
      @toggleRectEarth="toggleRectEarth"
      @updateBuildList="updateBuildList"
    />
    <!-- <BuildingList v-if="latestDate" /> -->
    <BuildingStatistic
      v-if="latestDate && !buildEdit"
      @toggleRectEarth="toggleRectEarth"
      @setSelectedBuild="setSelectedBuild"
    />
    <Intellect
      :updateDialogVisible="showAI"
      @closeAI="toggleAI"
      @toggleRectEarth="toggleRectEarth"
    />
  </div>
</template>
<script>
import { mapGetters, mapMutations } from "vuex";
import Earth from "./components/Cearth";
import PointCloudList from "./components/PointCloudList";
import BuildingList from "./components/BuildingList";
import BuildingStatistic from "./components/BuildingStatistic";
import Intellect from "./components/Intellect";

export default {
  name: "analysis",
  data() {
    return {
      showTwoEarth: false,
      showAI: false,
      showAIdia: false,
      selectedBuild: -1,
    };
  },
  components: {
    Earth,
    PointCloudList,
    BuildingList,
    BuildingStatistic,
    Intellect,
  },
  beforeDestroy() {
    // 路由切换，置空vuex相关状态
    this.setLatestDate(null);
    this.setBuildEdit(false);
    this.setBuildList([]);
  },
  computed: {
    ...mapGetters(["latestDate", "buildList", "buildEdit"]),
  },
  methods: {
    earthHandlePC(argus) {
      this.$refs.pcearth.togglePointCloud(argus);
    },
    handleShowTwoEarth(val) {
      this.showTwoEarth = val;
    },
    markByHand() {
      //
      return this.$refs.pcearth.markByHand();
    },
    toggleAI(flag) {
      //
      if (flag && !this.latestDate) {
        this.$message.warning({ message: "请勾选两期点云！" });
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
      const pcFileID = {
        beforeFileId: this.latestDate[0].split(",")[0],
        afterFileId: this.latestDate[1].split(",")[0],
        problemSource: 8
      };
      try {
        const { code, param, msg } = await this.$get(
          "/illegalPoint/illegal/point/list",
          pcFileID,
        );
        if (code === 20000) {
          const { list } = param;
          this.setBuildList(list);
          if (draw) {
            this.toggleRectEarth("", "removeAll");
            this.toggleRectEarth(list);
          }
        } else {
          this.$message.error({ message: msg });
        }
      } catch (e) {
        this.$message.error({ message: e });
      }
    },
    ...mapMutations(["setLatestDate", "setBuildEdit", "setBuildList"]),
  },
};
</script>

<style scoped lang="scss">
.analysis {
  // position: relative;
  // margin-top: 0.64rem;
  width: 100%;
  height: calc(100% - 0.64rem);
}
</style>