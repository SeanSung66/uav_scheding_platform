<template>
  <div class="fence-list-container">
    <div class="title">
      <span>区域</span>
      <div class="btn-container">
        <el-input ref="searchInput" v-if="showSearch" v-model="searchText"></el-input>
        <img src="../images/set.svg" @click="dialogVisible = true">
        <img src="../images/search.svg" @click="changeSearchShow">
      </div>
    </div>
    <div class="fence-list">
      <div class="fence-list-item" v-for="(item, index) in fenceList" :key="index" v-show="item.name.indexOf(searchText) !== -1">
        <div class="fence-name">
          <img :src="require(`../images/${item.type == 2 ? 'disable' : 'enable'}_${item.show ? 'active' : 'default'}.svg`)" @click="handleChangeShow(item)">
          <el-input
            ref="nameInput"
            v-if="currentEdit == item.id"
            v-model="item.name"
            placeholder="请输入名称"
            @blur="handleUpdateName(item)"
          ></el-input>
          <span v-else @click="handleClickFence(item)">{{item.name}}</span>
        </div>
        <div class="btn-container">
          <el-switch
            v-model="item.state"
            inactive-color="#ffffff33"
            :active-value="1"
            :inactive-value="2"
            @change="handleFenceSwitch(item)"
          >
          </el-switch>
          <img src="../images/edit.svg" @mousedown="changeEditState($event, item.id)">
          <img src="../images/delete.svg" @click="deleteFence(item, index)">
        </div>
      </div>
    </div>
    <el-dialog
      title="缓冲区设置"
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      :modal="false"
      width="6.48rem"
      style="top: 15%"
      @closed="cancelEditBufferRange"
    >
      <div class="buffer-setting">
        <div class="setting-item">
          <span>禁飞区缓冲</span>
          <el-input-number v-model="banRange" controls-position="right" :min="1"></el-input-number>
        </div>
        <div class="setting-item">
          <span>适航区缓冲</span>
          <el-input-number v-model="suitRange" controls-position="right" :min="1" :max="100"></el-input-number>
        </div>
      </div>
      <span slot="footer">
        <el-button @click="cancelEditBufferRange">取 消</el-button>
        <el-button type="primary" @click="saveBuffer">保 存</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  props: {
    editMode: String,
    unitId: {
      type: Number,
      default: -1,
    },
  },
  data() {
    return {
      dialogVisible: false,
      showSearch: false,
      searchText: "",
      bufferRangeObj: {
        banRange: 5,
        suitRange: 2,
      },
      bufferRangeId: null,
      banRange: 5,
      suitRange: 2,
      currentEdit: null,
      fencenameObj: {
        'disable': {
          name: '禁飞区',
          type: 2,
        },
        'enable': {
          name: '适航区',
          type: 1,
        },
      },
      fenceList: [],
    }
  },
  watch: {
    async unitId() {
      await this.getBufferRange();
      this.getFenceList();
    },
  },
  methods: {
    // 电子围栏开关 
    handleFenceSwitch(fence) {
      const { id, state } = fence;
      this.$get(`/electronicFence/update/state?id=${id}&state=${state}`).then(res => {
        const { code, msg } = res;
        if (code !== 20000) {
          fence.state = fence.state == 1 ? 2 : 1;
          this.$message.error(msg, 2000);
        } else {
          let state = fence.state == 1;
          state !== fence.show && this.handleChangeShow(fence)
        }
      })
    },
    // 搜索框显隐
    changeSearchShow() {
      this.showSearch = !this.showSearch;
      this.showSearch && this.$nextTick(() => {
        this.$refs.searchInput.focus();
      })
    },
    // 点击围栏
    handleClickFence(item) {
      this.$emit('clickFence', item)
    },
    // 切换显示状态
    handleChangeShow(item) {
      item.show = !item.show;
      this.$emit('changeShow', item.key);
    },
    // 切换名称编辑状态
    changeEditState(event, id) {
      event.preventDefault();
      if (this.currentEdit == id) {
        this.currentEdit = null
      } else {
        this.currentEdit = null;
        setTimeout(() => {
          this.currentEdit = id;
          this.$nextTick(() => {
            this.$refs.nameInput[0].focus();
          })
        }, 100);
      }
    },
    // 修改名称
    handleUpdateName(item) {
      this.currentEdit = null;
      const { id, key, name } = item;
      this.$post('/electronicFence/update/info', {
        id,
        name,
      }).then(res => {
        const { code, msg } = res;
        if (code == 20000) {
          this.$emit('changeName', {
            key,
            name,
          })
        } else {
          this.$message.error(msg, 2000);
        }
      });
    },
    // 获取缓冲区数值
    async getBufferRange() {
      this.$get(`/sysUnitFence/get/fence/range?unitId=${this.unitId}`).then(res => {
        const { code, msg, param: { data } } = res;
        if (code == 20000) {
          if (data) {
            this.bufferRangeObj = data;
            const { id, banRange, suitRange } = data;
            this.bufferRangeId = id == 'null' ? null : id;
            this.banRange = banRange;
            this.suitRange = suitRange;
          }
          this.$emit('bufferRange', {
            banRange: this.banRange,
            suitRange: this.suitRange,
          });
          this.fenceList.length && this.$emit('initFence', this.fenceList, this.banRange, this.suitRange);
        } else {
          this.$message.error(msg, 2000);
        }
      })
    },
    // 取消编辑缓冲区数值
    cancelEditBufferRange() {
      this.dialogVisible = false;
      const { banRange, suitRange } = this.bufferRangeObj;
      this.banRange = banRange;
      this.suitRange = suitRange;
    },
    // 缓冲区设置保存
    saveBuffer() {
      let data = {
        id: this.bufferRangeId,
        unitId: this.unitId,
        banRange: this.banRange,
        suitRange: this.suitRange,
      }
      this.$post('/sysUnitFence/set/fence/range', data).then(res => {
        const { code, msg } = res;
        if (code == 20000) {
          this.dialogVisible = false;
          this.getBufferRange();
        } else {
          this.$message.error(msg, 2000);
        }
      })
    },
    // 获取电子围栏列表
    getFenceList() {
      this.$get(`/electronicFence/all/list?unitId=${this.unitId}`).then(res => {
        const { code, msg, param: { list } } = res;
        if (code == 20000) {
          this.fenceList = list.map(item => {
            return {
              key: item.id,
              show: item.state == 1,
              edit: false,
              ...item,
            }
          });
          this.$emit('initFence', this.fenceList);
        } else {
          this.$message.error(msg, 2000)
        }
      })
    },
    // 添加新电子围栏
    addFence(key, id) {
      this.fenceList.push({
        id: id,
        key: key,
        name: `新建${this.fencenameObj[this.editMode].name}`,
        state: 1,
        type: this.fencenameObj[this.editMode].type,
        show: true,
        edit: false,
      })
    },
    // 删除电子围栏
    deleteFence(item, index) {
      this.$post('/electronicFence/delete', [item.id]).then(res => {
        const { code, msg } = res;
        if (code == 20000) {
          this.$emit('deleteFence', item);
          this.fenceList.splice(index, 1);
        } else {
          this.$message.error(msg, 2000);
        }
      })
    }
  },
}
</script>

<style lang="scss" scoped>
.fence-list-container {
  width: 3.2rem;
  height: 100%;
  display: flex;
  flex-direction: column;
  font-size: 0.14rem;
  color: #fff;
  @include borderSolidRight(1px, "op2MainColor");
  user-select: none;
  .title {
    height: 0.4rem;
    padding: 0 0.16rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    @include borderSolidBottom(1px, "op2MainColor");
    span {
      font-size: 0.14rem;
      color: #fff;
      white-space: nowrap;
    }
    /deep/.el-input__inner {
      width: 1.8rem;
      height: 0.24rem;
      border-radius: 0;
    }
  }
  .fence-list {
    width: 100%;
    height: calc(100% - 0.4rem);
    overflow: auto;
    &-item {
      height: 0.37rem;
      line-height: 100%;
      padding: 0 0.16rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      .fence-name {
        display: flex;
        align-items: center;
        img {
          width: 0.18rem;
          height: 0.18rem;
          margin-right: 0.08rem;
          cursor: pointer;
        }
        /deep/.el-input__inner {
          width: 80%;
          height: 0.24rem;
          border-radius: 0;
        }
        span {
          width: 1.8rem;
          line-height: 0.37rem;
          cursor: pointer;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
      }
    }
    &-item:hover {
      @include backgroundColor("op1MainColor");
    }
  }
  .btn-container {
    display: flex;
    align-items: center;
    img {
      width: 0.18rem;
      height: 0.18rem;
      margin-left: 0.08rem;
      cursor: pointer;
    }
  }
  /deep/.el-switch {
    height: 0.16rem;
    .el-switch__core {
      width: 0.32rem !important;
      height: 0.16rem;
    }
    .el-switch__core:after {
      width: 0.12rem;
      height: 0.12rem;
    }
    &.is-checked {
      .el-switch__core::after {
        margin-left: -0.13rem;
      }
    }
  }
  /deep/.el-dialog__body {
    padding: 0;
  }
  .buffer-setting {
    // height: 0.72rem;
    padding: 0.24rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .setting-item {
      height: 0.24rem;
      display: flex;
      align-items: center;
      span {
        margin-right: 0.08rem;
        font-size: 0.16rem;
        color: #fff;
      }
      /deep/.el-input-number {
        width: 1.92rem;
        line-height: 0.24rem;
        .el-input-number__decrease, .el-input-number__increase {
          width: 0.21rem;
          height: 0.12rem;
          line-height: 0.12rem;
          box-sizing: border-box;
          background: none;
          @include fontColor("op6MainColor");
          @include borderColor("op2MainColor");
        }
        .el-input-number__increase {
          border-bottom: none;
        }
        .el-input__inner {
          height: 0.24rem;
        }
      }
    }
  }
}
</style>