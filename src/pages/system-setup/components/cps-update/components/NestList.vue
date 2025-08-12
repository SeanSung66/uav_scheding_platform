<template>
  <ul class="cps-update-nest_list_content">
    <li
      v-for="(item, i) in nestList"
      :key="i"
    >
      <div class="content_nest">
        <h5>
          <i
            class="content_nest_icon"
            :style="{ backgroundImage: `url(${require('../images/icon_' + nestMap[item.nestType] + '.png')})` }"
          />
          {{item.nestName}}
        </h5>
        <!-- <span>太和岗路20号黄花岗街道</span> -->
      </div>
      <div class="content_version">
        <div class="version">
          <h6>{{item.cpsVersion || '暂无版本号'}}</h6>
          <el-tooltip placement="bottom">
            <ul slot="content" v-if="item.updateRecords">
              <li
                v-for="(scope, j) in item.updateRecords"
                :key="j"
                :style="{ padding: '0.06rem 0', borderBottom: '1px solid #fff' }"
              >
                <p :style="{ marginBottom: '0.04rem' }">{{scope.record}}</p> {{scope.time}}
              </li>
            </ul>
            <div slot="content" v-else>暂无更新记录</div>
            <span>更新记录</span>
          </el-tooltip>
        </div>
        <el-button
          size="small"
          @click="handleCheckCpsUpdate(item.nestId)"
        >检查更新</el-button>
      </div>
    </li>
  </ul>
</template>

<script>
export default {
  props: {
    nestList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      nestMap: {
        0: "p4r",
        1: "mini",
        2: "m300",
        3: "simple",
        5: "mini"
      }
    };
  },
  methods: {
    handleCheckCpsUpdate(nestId) {
      this.$emit("handle-check-cps-update", nestId);
    }
  }
};
</script>

<style lang="scss" scoped>
.cps-update-nest_list_content {
  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 0.96rem;
    padding: 0 0.12rem;
    @include borderSolidBottom(1px, "op2MainColor");
    .content_nest {
      h5 {
        font-size: 0.16rem;
        font-weight: normal;
        margin-bottom: 0.09rem;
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
      span {
        font-size: 0.14rem;
        color: rgba(255, 255, 255, 0.6);
      }
    }
    .content_version {
      display: flex;
      align-items: center;
      .version {
        margin-right: 0.16rem;
        text-align: right;
        font-size: 0.14rem;
        h6 {
          margin-bottom: 0.09rem;
          font-weight: normal;
          font-size: 0.14rem;
        }
        span {
          @include fontColor("mainColor");
          cursor: pointer;
        }
      }
    }
  }
}
</style>