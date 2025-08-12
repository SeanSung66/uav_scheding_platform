<template>
  <el-dialog
    :visible.sync="isShowPushAnalyse"
    :close-on-click-modal="false"
    :before-close="closed"
    :modal="false"
    title="推送分析"
    width="30%"
    custom-class="stopModel"
  >
    <div class="modal-input-box">
      <span class="layer-title">选择标签：</span>
      <el-select
        placeholder="请选择标签"
        v-model="params.tagId"
        class="input"
        disabled
      >
        <el-option
          v-for="item in tagList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        >
        </el-option>
      </el-select>
    </div>
    <div class="modal-input-box">
      <span class="layer-title">选择识别类型：</span>
      <el-select
        placeholder="请选择"
        v-model="params.idenIds"
        class="input"
        multiple
      >
        <el-option-group
          v-for="(group, index) in identTypeList"
          :key="index"
          :label="group.typeName"
        >
          <el-option
            v-for="item in group.sysFunctionEntities"
            :key="item.idenValue"
            :label="item.name"
            :value="item.idenValue"
          >
          </el-option>
        </el-option-group>
      </el-select>
    </div>
    <div class="modal-input-box" v-if="params.idenIds.indexOf(2) !== -1">
      <span class="layer-title">选择红外类型：</span>
      <el-select
        placeholder="请选择红外类型"
        v-model="params.infraredType"
        class="input"
      >
        <el-option
          v-for="item in infraredTypeList"
          :key="item.key"
          :label="item.txt"
          :value="item.key"
        >
        </el-option>
      </el-select>
    </div>
    <span
      slot="footer"
      class="dialog-footer"
    >
      <el-button @click="closed">取 消</el-button>
      <el-button
        type="primary"
        @click="submitPush"
      >确认推送</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  props: {
    isShowPushAnalyse: {
      type: Boolean,
      default: false
    },
    nestId: {
      type: Number,
      default: -1
    },
    unitId: {
      type: Number,
      default: -1
    },
    typeActive: {
      type: Number
    },
    pointId: {
      type: Number
    },
    chooseList: {
      type: Array,
      default: function() {
        return [];
      }
    },
    tagId: {
      type: Number,
      default: -1
    }
  },
  data() {
    return {
      params: {
        tagId: undefined,
        idenIds: [],
        dataType: this.typeActive,
        infraredType: 0
      },
      tagList: [], // 标签列表
      identTypeList: [], // 识别类型列表
      infraredTypeList: [{
        key: 0,
        txt: "大疆"
      },{
        key: 1,
        txt: "道通"
      }]
    };
  },
  mounted() {
    this.getTagList();
    this.getIdentTypeList();
  },
  methods: {
    // 获取标签列表
    getTagList() {
      // let params = {
      //   nestId: this.nestId,
      //   unitId: this.unitId !== -1 ? undefined : this.unitId
      // };
      let params = {}
      if (this.nestId !== -1) {
        params.nestId = this.nestId;
      } else {
        params.unitId = this.unitId;
      }

      this.$post("/sysTag/listSysTagBy", params).then(res => {
        if (res.code === 20000) {
          this.tagList = res.param.sysTagEntityList || [];
          this.tagList.push({
            id: -1,
            name: "未定义"
          });
          // tagId为-1即是未定义标签
          if (this.tagId !== -1) {
            res.param.sysTagEntityList.forEach(item => {
              if (item.id === this.tagId) {
                this.params.tagId = item.id;
              }
            });
          } else {
            this.params.tagId = -1;
          }
        } else {
          this.tagList = [];
          this.$message({
            type: "warning",
            message: res.msg
          });
        }
      });
    },
    // 获取识别分类列表
    getIdentTypeList() {
      let localStorageUnitId = localStorage.getItem("unit");
      let unitId =
        localStorageUnitId !== "null"
          ? Number(localStorage.getItem("unit"))
          : -1;
      this.$get(`/sysUnitFunction/listUnitFunctionByUnitId/${unitId}`).then(
        res => {
          if (res.code == 20000) {
            this.identTypeList = []
            res.param.list.forEach(item => {
              if(item.parentName === "分析中台") {
                let sysFunctionEntities = item.sysFunctionEntities.filter(sItem => {
                  return sItem.active
                })
                sysFunctionEntities.length && this.identTypeList.push({
                  parentName: item.parentName,
                  sysFunctionEntities,
                  typeName: item.typeName,
                })
              }
            })
            
              console.log('this.identTypeList: ', this.identTypeList);
          } else {
            this.identTypeList = [];
            this.$message({
              type: "warning",
              message: res.msg
            });
          }
        }
      );
    },
    // 确认推送
    submitPush() {
      if (!this.params.tagId) {
        this.$message({
          type: "warning",
          message: "请先选择标签"
        });
        return;
      }
      if (!this.params.idenIds.length) {
        this.$message({
          type: "warning",
          message: "请先选择识别类型"
        });
        return;
      }
      if (this.typeActive === 3 || this.typeActive === 2) {
        this.$post("/dataCenter/pushData", {
          dataIds: [this.pointId],
          ...this.params
        }).then(res => {
          if (res.code === 20000) {
            this.$message({
              type: "success",
              message: "推送成功"
            });
            this.closed();
          } else {
            this.$message({
              type: "warning",
              message: res.msg
            });
          }
        });
      } else {
        this.$post("/dataCenter/push", {
          photoIds: this.chooseList.map(item => { return item.id }),
          ...this.params,
          infraredType: this.params.idenIds.indexOf(2) === -1 ? undefined : this.params.infraredType,   // 推送到红外需要传这个字段
        }).then(res => {
          if (res.code === 20000) {
            this.$message({
              type: "success",
              message: "推送成功"
            });
            this.closed();
          } else {
            this.$message({
              type: "warning",
              message: res.msg
            });
          }
        });
      }
    },
    // 关闭弹窗
    closed() {
      this.$emit("update:isShowPushAnalyse", false);
    }
  }
};
</script>

<style lang="scss" scoped>
/deep/ .el-select {
  display: block;
}
.modal-input-box {
  margin-bottom: 0.16rem;

  /deep/ .el-button {
    background: none;
    margin-right: 0.1rem;
    @include borderSolid(1px, "op2MainColor");
    span {
      @include fontColor("mainColor");
    }
  }
  .layer-title {
    color: #fff;
    margin-bottom: 0.08rem;
    display: inline-block;
  }
  /deep/ .el-tag.el-tag--info {
    @include backgroundColor("op2MainColor");
    border: none;
    border-radius: 0;
  }
  /deep/ .el-select__tags-text {
    color: #fff;
  }
  /deep/ .el-select .el-tag__close.el-icon-close {
    background: none;
    @include fontColor("mainColor");
  }
  /deep/ .el-input.is-disabled .el-input__inner {
    background: none;
    &:hover {
      @include borderSolid(1px, "op2MainColor");
    }
  }
}
</style>
