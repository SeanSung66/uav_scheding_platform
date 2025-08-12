<template>
  <div class="expire-time">
    <div
      class="expire-time-title"
      @click="handleShowTimeList"
    >
      <i class="el-icon-warning"></i>
      <span>RTK过期提醒</span>
    </div>
    <div v-if="isShowTimeList" class="expire-time-list">
      <el-collapse accordion>
        <el-collapse-item
          v-for="(item, i) in computedExpireTime"
          :key="i"
          :title="'RTK到期倒数' + i + '天基站'"
          :name="i"
        >
          <div
            class="expire-nest"
            v-for="(child, j) in item"
            :key="j"
          >
            <span class="name">
              {{child.nestName}}
            </span>
            <span class="time">
              过期时间：{{child.expireTime}}
            </span>
          </div>
        </el-collapse-item>
      </el-collapse>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    rtkExpireTime: {
      type: Object
    }
  },
  data() {
    return {
      isShowTimeList: false
    } 
  },
  computed: {
    computedExpireTime() {
      let time = {};
      for (let entity in this.rtkExpireTime) {
        if (this.rtkExpireTime[entity].length) {
          time[entity] = this.rtkExpireTime[entity];
        }
      }

      return time;
    }
  },
  methods: {
    handleShowTimeList() {
      this.isShowTimeList = !this.isShowTimeList;
    }
  }
};
</script>

<style lang="scss" scoped>
.expire-time {
  position: absolute;
  right: 5.8rem;
  top: 0.08rem;
  color: #e6a23c;
  font-size: 0.12rem;
  &-title {
    // width: 1.1rem;
    // height: 0.32rem;
    // line-height: 0.32rem;
    // text-align: center;
    padding: .05rem .06rem;
    border: 1px solid #e6a23c;
    border-radius: 0.02rem;
    background: rgba(0, 0, 0, 0.6);
    cursor: pointer;
    i {
      margin-right: 0.04rem;
    }
  }
  &-list {
    position: absolute;
    left: -0.2rem;
    width: 1.6rem;
    margin-top: 0.04rem;
    /deep/ .el-collapse {
      border-top: 1px solid rgba(17, 255, 241, 0.4);
      border-bottom: 1px solid rgba(17, 255, 241, 0.4);
      .el-collapse-item__header {
        padding-left: 0.04rem;
        background: #001719;
        border-bottom: 1px solid rgba(17, 255, 241, 0.4);
        color: #fff;
      }
      .el-collapse-item__header.is-active {
        border-bottom: transparent;
      }
      .el-collapse-item__content {
        color: #fff;
      }
      .el-collapse-item__wrap {
        background: #001719;
        border-bottom: 1px solid rgba(17, 255, 241, 0.4);
      }
    }
    .expire-nest {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      padding-top: 0.04rem;
      span {
        display: inline-block;
        width: 1.4rem
      }
      // border-bottom: 1px solid rgba(17, 255, 241, 0.2);
    }
  }
  /deep/ .el-collapse-item__header {
    line-height: 1;
  }
}
</style>