<template>
  <div
    class="mainRight infoBorderCom"
    :class="{ noneActive: tabHide }"
    :style="{ height: isFull ? 'calc(100% - .2rem)' : '0.65rem' }"
  >
    <el-tabs
      v-model="activeName"
      :stretch="true"
      @tab-click="handleClick"
      v-if="!layerStatus"
      :class="[tabHide ? 'fullSreen' : '', $store.state.themes]"
    >
      <el-tab-pane
        v-for="(item, i) in tabList"
        :key="i"
        :label="item.name"
        :name="i.toString()"
        :lazy="true"
      >
        <!-- <img :src="require('../../img/'+$store.state.themes+'/inside_top.png')" class="inside_top" v-if="!tabHide"/>
        <img :src="require('../../img/'+$store.state.themes+'/inside_bottom.png')" class="inside_bottom" v-if="!tabHide"/> -->
        <div
          class="right_wrap"
          :is="item.url"
          :tabActive="tabActive"
          :rightShowOrhidden="rightShowOrhidden"
          :tabHide="tabHide"
          :activeName="activeName"
          :nestLists="nestLists"
          @change-screen="changeScreen"
          ref="rightChild"
          @selectQuestion="handleSelectQestion"
          @handle-fly-ctrl="handleFlyCtrl"
          @handle-add-fly-ctrl="handleAddFlyCtrl"
        ></div>
      </el-tab-pane>
    </el-tabs>
    <Layer v-show="layerStatus" :Layerdata="data"></Layer>
    <div
      class="bottom-swith"
      v-if="!tabHide && !layerStatus"
      @click="isFull = !isFull"
    >
      <img
        :src="
          require('../../img/' + $store.state.themes + '/bottom_btn_close.png')
        "
        alt=""
        class="img"
        v-if="isFull"
      />
      <img
        :src="
          require('../../img/' + $store.state.themes + '/bottom_btn_open.png')
        "
        alt=""
        class="img"
        v-if="!isFull"
      />
    </div>
  </div>
</template>

<script>
import Total from "./mainRightTotal";
import Layer from "./layer.vue";
import Video from "./mainRightVideo";
export default {
  data() {
    return {
      tabList: [
        {
          url: "Total",
          name: "数据统计",
        },
        {
          url: "Video",
          name: "多屏监控",
        },
      ],
      activeName: "0",
      tabHide: false,
      isFull: true,
    };
  },
  props: {
    nestLists: {
      type: Array,
      require: true,
    },
    data: {
      type: Array,
      require: true,
    },
    rightShowOrhidden: {
      default: false,
      type: Boolean,
    },
    layerStatus: {
      default: false,
      type: Boolean,
    },
    tabActive: {
      default: 0,
      type: Number,
    },
  },
  methods: {
    handleFlyCtrl(flag) {
      this.$emit("handle-fly-ctrl", flag);
    },
    handleAddFlyCtrl(list) {
      this.$emit('handle-add-fly-ctrl', list)
    },
    refrashList() {
      if (this.$refs.rightChild.activeBtn != "results") {
        this.$refs.rightChild[1] && this.$refs.rightChild[1].updateVideoList();
      }
    },
    changeScreen(status) {
      this.tabHide = status;
      this.$emit("change-screen", status);
    },
    handleClick(tab, event) {
      this.activeName = tab.name;
    },
    fullOrSplit(type) {},
    handleSelectQestion(question) {
      this.$emit("selectQuestion", question);
    },
  },
  mounted() {
    if (localStorage.getItem("multiMornitorRouteStatus")) {
      let status = JSON.parse(localStorage.getItem("multiMornitorRouteStatus"));
      this.activeName = "1";
      this.tabHide = status.screenStatus;
    }
  },
  components: {
    Total,
    Video,
    Layer,
  },
};
</script>

<style lang="scss" scoped>
.right_wrap {
  padding-top: 0.24rem;
  @include borderSolid(1px, "op2MainColor");
  border-top: none;
  border-bottom: none;
  background: rgba(5, 29, 40, 0.8);
}
/deep/.el-tabs {
  height: calc(100% - 0.12rem);
  box-sizing: border-box;
}
/deep/ .el-tabs__item {
  color: rgba(255, 255, 255, 0.6);
  padding-top: 0.05rem;
  padding: 0;
  height: 0.22rem;
  line-height: 0.22rem;
}
/deep/.el-tabs__nav {
  width: 80%;
}
/deep/.el-tabs__nav-scroll {
  display: flex;
  justify-content: center;
  height: 100%;
  align-items: center;
}
/deep/.el-tabs__nav.is-stretch {
  min-width: 80%;
}
/deep/.el-tabs__item:hover,
/deep/.el-tabs__item.is-active {
  color: #fff;
  // @include bgUrl("../../img/", "/btn_tab_active.png");//绿色
  background-repeat: no-repeat;
  background-position: center center;
  // background: url("../../img/blue/btn_tab_active.png") no-repeat center center;
}
.noneActive {
  /deep/.el-tabs__header {
    display: none !important;
  }
}
.mainRight {
  /deep/.el-tabs__header {
    display: block;
  }
  /deep/.el-tabs__nav-wrap::after {
    @include backgroundColor("op2MainColor");
  }
}
/deep/.el-tabs__active-bar {
  display: none;
}

/deep/ .blue {
  .el-tabs__nav-wrap {
    background: url("../../img/blue/top_bg.png");
    // @include bgUrl("../../img/", "/top_bg.png");//!!!!
    background-repeat: no-repeat;
    background-size: 100% 100%;
    height: 0.42rem;
    line-height: 0.42rem;
  }
}
/deep/ .green {
  .el-tabs__nav-wrap {
    background: url("../../img/green/top_bg.png");
    // @include bgUrl("../../img/", "/top_bg.png");//!!!!
    background-repeat: no-repeat;
    background-size: 100% 100%;
    height: 0.42rem;
    line-height: 0.42rem;
  }
}
/deep/.el-tabs--top .el-tabs__item.is-top:nth-child(2),
/deep/.el-tabs--top .el-tabs__item.is-top:last-child {
  width: 50%;
  text-align: center;
  margin-top: 0.08rem;
}
/deep/.el-tabs__header {
  margin: 0;
  @include bgUrl("../../img/", "/top_bg.png"); //!!!!
}
.fullSreen {
  height: 100% !important;
  /deep/.el-tabs__content {
    // height: calc(100% - .25rem);
    height: 100%;
  }
}
/deep/.el-tabs__content {
  height: calc(100% - 0.52rem);
  // height: 100%;
}
/deep/.el-tab-pane {
  height: 100%;
}
.bottom-swith {
  margin-top: -0.11rem;
  .img {
    width: 100%;
    cursor: pointer;
  }
}
.content {
  height: 100%;
}
.inside_top {
  width: 100%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
}
.inside_bottom {
  width: 100%;
  position: absolute;
  bottom: 0;
  left: 0;
}
</style>