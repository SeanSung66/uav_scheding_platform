<template>
  <div class="cps-version-item">
    <h6 class="content-title">
      <i class="el-icon-document" />
      <span>{{name}}</span>
    </h6>
    <div
      ref="cpsUpdateLog"
      class="content-desc"
      :style="{ display: isShowMoreCpsUpdateLog && 'block', maxHeight:  isShowMoreCpsUpdateLog && '4rem' }"
    >
      更新日志：{{log}}
    </div>
    <p
      v-if="!isShowMoreCpsUpdateLog && log && log.length >= 80"
      class="content-more"
    >
      <span @click.stop="isShowMoreCpsUpdateLog = !isShowMoreCpsUpdateLog">
        更多
        <i class="el-icon-arrow-down" />
      </span>
    </p>
  </div>
</template>

<script>
export default {
  props: {
    name: String,
    log: String
  },
  data() {
    return {
      isShowMoreCpsUpdateLog: false
    };
  }
};
</script>

<style lang="scss" scoped>
.cps-version-item {
  .content-title {
    margin-bottom: 0.1rem;
    font-weight: normal;
    font-style: normal;
    font-size: 0.16rem;
    span {
      margin-left: 0.08rem;
    }
  }
  .content-desc {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    max-height: 0.35rem;
    margin-bottom: 0.08rem;
    white-space: pre-wrap;
    font-size: 0.12rem;
    text-align: left;
    color: rgba(255, 255, 255, 0.6);
    transition: max-height 0.8s;
  }
  .content-more {
    text-align: right;
    > span {
      cursor: pointer;
    }
  }
}
</style>