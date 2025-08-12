<template>
  <div class="list-edit">
    <el-button
      size="mini"
      @click="handleAddMarkItem"
    >新建标签</el-button>
    <Draggable
      v-model="localMarkList"
      class="list-drag"
      :animation="300"
    >
      <div
        v-for="(item, i) in localMarkList"
        :key="item.id"
      >
        <div class="list-item">
          <div class="drag-btn">
            <img
              :src="require('../../images/'+$store.state.themes+'/drag-btn.svg')"
              alt=""
            />
          </div>
          <div class="input-container">
            <el-input
              v-model="item.name"
              size="mini"
              :ref="'input' + i"
              @input="inputLimit(item, i)"
            ></el-input>
          </div>
          <div
            class="delete-btn"
            @click="handleDeleteMarkItem(i, item)"
          >
            <i class="el-icon-close" />
          </div>
        </div>
      </div>
    </Draggable>
    <div class="list-edit-save">
      <el-button
        size="mini"
        @click="handleCancelMarkList"
      >取消</el-button>
      <el-button
        size="mini"
        @click="handleSaveMarkList"
      >保存</el-button>
    </div>
  </div>
</template>

<script>
import Draggable from "vuedraggable";

export default {
  components: {
    Draggable
  },
  props: {
    markList: {
      type: Array
    }
  },
  watch: {
    markList: {
      handler(nextValue, oldValue) {
        this.localMarkList = [...nextValue] ;
        if (this.oldMarkNum < nextValue.length && !nextValue[nextValue.length - 1].id) {
          this.$nextTick(() => {
            let ref = "input" + (nextValue.length - 1);
            this.$refs[ref][0].focus();
          });
        }
        this.oldMarkNum = nextValue.length
      },
      immediate: true
    },
  },
  data() {
    return {
      localMarkList: [],
    };
  },
  beforeCreate() {
    this.oldMarkNum = 0   // 记录上次标签的数量
  },
  methods: {
    handleAddMarkItem() {
      this.$emit("handle-add-mark-item");
    },
    handleDeleteMarkItem(index, item) {
      // 不是新增的标签
      if(item.id) {
        this.$get('/dataCenter/delTag', {
          tagId: item.id
        }).then(res => {
          if (res.code == 20000) {
            if(res.param.isTag) {
              this.$confirm("该操作将同时会把该标签删除, 是否继续?", "提示", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning"
              }).then(() => {
                this.$emit("handle-delete-mark-item", index);
              });
            } else {
              this.$message.error("该标签下存在数据，若要删除，请先删除对应的数据", 2000);
            }
          } else {
            this.$message.error(res.msg, 2000);
          }
        })
      } else {   // 新增的标签
        this.$emit("handle-delete-mark-item", index);
      }
    },
    inputLimit(item, index) {
      this.$emit("input-limit", item, index, this.localMarkList);
    },
    handleCancelMarkList() {
      this.$emit("handle-cancel-mark-list");
    },
    handleSaveMarkList() {
      this.$emit("handle-save-mark-list", this.localMarkList);
    }
  }
};
</script>

<style lang="scss" scoped>
@mixin baseListStyle {
  height: 0.4rem;
  line-height: 0.4rem;
  padding: 0 0.16rem;
  margin-top: 0.08rem;
  background: transparent;
  cursor: pointer;
}

::-webkit-scrollbar {
  display: none; /* Chrome Safari */
}

.list-edit {
  position: relative;
  padding: 0.16rem 0;
  text-align: center;
  height: calc(100% - .3rem);
  .el-button {
    width: 2.08rem;
    margin-bottom: 0.16rem;
    @include fontColor("mainColor");
    @include borderColor("op6MainColor");
    background-color: transparent;
  }
  .list-drag {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    max-height: 5.5rem;
    padding: 0 0.16rem;
    overflow: auto;
    .list-item {
      display: flex;
      align-items: center;
      margin-bottom: 0.16rem;
      .input-container {
        width: 1.66rem;
        padding: 0 0.08rem;
        /deep/ .el-input__inner {
          padding: 0 0.08rem;
          color: #fff;
          @include borderColor("op6MainColor");
          border-radius: 0.02rem;
        }
      }
      .delete-btn {
        font-size: 0.1rem;
        @include fontColor("mainColor");
        cursor: pointer;
      }
    }
  }
  &-save {
    position: absolute;
    bottom: 0.16rem;
    right: 0.16rem;
    .el-button {
      width: 0.6rem;
      margin-bottom: 0;
    }
    .el-button:last-child {
      color: #051a28;
      @include backgroundColor("mainColor");
    }
  }
}
</style>