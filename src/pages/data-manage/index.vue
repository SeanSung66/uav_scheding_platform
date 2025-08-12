<template>
  <div class="data-manage">
    <el-tabs v-model="activeName">
      <!-- <el-tab-pane label="正射影像" name="first" :lazy="true">
        <Orthoimage />
      </el-tab-pane> -->
      <el-tab-pane label="全景" name="first" :lazy="true" v-if="$tabIsAuth('全景')">
        <ManagePanorama />
      </el-tab-pane>
       <el-tab-pane label="点云" name="second" :lazy="true" v-if="$tabIsAuth('点云')">
        <ManagePonitCloud />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
// import Orthoimage from "./components/orthoimage";
import ManagePanorama from "./components/ManagePanorama";
import ManagePonitCloud from "./components/ManagePonitCloud" 

export default {
  components: {
    // Orthoimage,
    ManagePanorama,
    ManagePonitCloud,
  },
  data() {
    return {
      activeName: "first",
    };
  },
  mounted(){
    if(this.$tabIsAuth('全景')){
      this.activeName = 'first'
    }else{
      this.activeName = 'second'
    }
  }
};
</script>

<style lang="scss">
.data-manage {
  height: 100%;
  margin-top: 0.64rem;
  @include bgUrl("/img/", "/center_bgc.png");
  background-size: cover;
  .el-tabs {
    height: 100%;
  }
  .el-tabs__content {
    .el-tab-pane {
      height: 100%;
    }
  }
  .el-tabs__header {
    height: 0.4rem;
    margin: 0;
    z-index: 999;
    .el-tabs__nav-wrap {
      // background: #051d28;
      @include borderSolidTop(1px, "op2MainColor");
      @include borderSolidBottom(1px, "op2MainColor");
      &::after {
        height: 0;
      }
      .el-tabs__nav-scroll {
        padding: 0 0.16rem;
        @include backgroundColor("op04MainColor");
        .el-tabs__nav {
          height: 0.4rem;
        }
        .el-tabs__active-bar {
          @include backgroundColor("mainColor");
        }
        .el-tabs__item {
          line-height: 0.4rem;
          // font-size: 0.14rem;
          // padding: 0 0.2rem;
          color: rgba(255, 255, 255, 0.8);
        }
        .is-active {
          @include fontColor("mainColor");
        }
      }
    }
  }
  .el-tabs__content {
    height: calc(100% - 0.4rem);
  }
}
</style>