<template>
  <div
    class="cps-download"
    :style="{  width: !isZoomInOut ? '6.4rem' : '4.4rem', height: !isZoomInOut ? '4rem' : '0.4rem' }"
  >
    <div class="cps-download-title">
      <span>正在下载({{hasDownloadSuccess}}/{{cpsVersionDownloadList.length}})</span>
      <span>
        <i
          v-if="!isZoomInOut"
          class="el-icon-minus"
          @click="handleZoomInOrOut"
        />
        <i
          v-else
          class="cps-download-extend"
          @click="handleZoomInOrOut"
        />
        <i
          class="el-icon-close"
          @click="handleCpsDownloadClose"
        />
      </span>
    </div>
    <ul
      v-if="!isZoomInOut"
      class="cps-download-content"
    >
      <li
        v-for="(item, i) in cpsVersionDownloadList"
        :key="i"
      >
        <h6>
          <i
            class="content_nest_icon"
            :style="{ backgroundImage: `url(${require('../images/icon_' + nestMap[item.nestType] + '.png')})` }"
          />
          {{item.nestName}}
        </h6>
        <div class="cps-download-content-progress">
          <div style="display: flex; align-items: center;">
            <i class="el-icon-document" />
            <span>{{item.cpsApkName}}</span>
          </div>
          <span class="cps-download-content-progress_size">{{item.cpsApkSize}} MB</span>
          <el-progress :percentage="item.downloadProgress" />
          <span>{{item.updateState}}</span>
        </div>
      </li>
    </ul>
  </div>
</template>

<script>
export default {
  props: {
    cpsVersionDownloadList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      isZoomInOut: false,
      nestMap: {
        0: "p4r",
        1: "mini",
        2: "m300",
        3: "simple",
        5: "mini"
      }
    };
  },
  computed: {
    hasDownloadSuccess() {
      return (
        this.cpsVersionDownloadList.length &&
        this.cpsVersionDownloadList.filter(
          item => item.downloadProgress === 100
        ).length
      );
    }
  },
  methods: {
    handleZoomInOrOut() {
      this.isZoomInOut = !this.isZoomInOut;
    },
    handleCpsDownloadClose() {
      this.$emit("handle-cps-download-close");
    }
  }
};
</script>

<style lang="scss" scoped>
.cps-download {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 6.4rem;
  height: 4rem;
  @include borderSolid(1px, "op2MainColor");
  background-color: #051a28;
  transition: width 0.6s, height 0.6s;
  &-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 0.4rem;
    padding: 0 0.16rem;
    @include borderSolidBottom(1px, "op2MainColor");
    font-size: 0.14rem;
    span:last-child {
      @include fontColor("mainColor");
      font-size: 0.16rem;
      cursor: pointer;
      transition: transform 0.2s;
      i {
        &:hover {
          transform: translate(0, 2px);
        }
      }

      .cps-download-extend {
        display: inline-block;
        width: 0.1rem;
        height: 0.1rem;
        margin-right: 0.16rem;
        @include borderSolid(1px, "mainColor");
        border-radius: 1px;
      }

      .el-icon-minus {
        margin-right: 0.16rem;
      }
    }
  }
  &-content {
    height: 3.59rem;
    overflow: auto;
    li {
      padding: 0.16rem;
      @include borderSolidBottom(1px, "op2MainColor");
      h6 {
        margin-bottom: 0.14rem;
        font-size: 0.16rem;
        font-weight: normal;
        .content_nest_icon {
          display: inline-block;
          width: 0.22rem;
          height: 0.22rem;
          background-image: url("../images/icon_p4r.png");
          background-size: 0.22rem 0.22rem;
          vertical-align: middle;
          font-size: 0.18rem;
        }
      }
      .cps-download-content-progress {
        display: flex;
        justify-content: space-between;
        font-size: 0.14rem;
        div {
          i {
            vertical-align: text-top;
          }
          span {
            display: inline-block;
            width: 1.6rem;
            margin-left: 0.08rem;
            text-overflow: ellipsis;
            overflow: hidden;
          }
        }
        &_size {
          margin: 0 0.28rem 0 0.14rem;
        }
        .el-progress {
          width: 2rem;
          padding: 0;
          /deep/ .el-progress-bar__inner {
            @include backgroundColor("mainColor");
          }
        }
      }
    }
  }
}
</style>