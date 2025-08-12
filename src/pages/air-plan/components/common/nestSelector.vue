<template>
  <el-dialog
    :visible.sync="dialogVisible"
    width="30%"
    class="model"
    :modal="false"
    >
    <span class="model-title" slot="title">请选择巡查基站</span>
    <el-form ref="form">
      <el-form-item>
        <el-radio-group v-model="selected" @change="handleCheck">
          <div v-for="(item, i) in evidenceNestList" :key="i" class="radio-item">
            <el-radio :label="i">
              <span>{{item.nestName}}</span>
              <span class="info_distance">距离{{item.distance >= 1000 ? (item.distance/1000).toFixed(1) + 'km' : item.distance + 'm'}}</span>
            </el-radio>
          </div>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <div class="btn_container" slot="footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="onSubmit">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>

export default {
  props: {
    evidenceNestList: Array,
    visible: Boolean,
    evidenceInfo: Object,
  },
  watch: {
    visible(val, oldval) {
      if (val) {
        this.dialogVisible = val
      }
    },
    dialogVisible(val, oldval) {
      this.selected = 0,
      this.$emit('handle-close-dialog', val)
    },
  },
  data() {
    return {
      dialogVisible: false,
      selected: 0,
    }
  },
  methods: {
    handleCheck() {

    },
    onSubmit() {
      let nestId = this.evidenceNestList[this.selected].nestId;
      const { taskName, tagId, longitude, latitude, altitude, lng, lat, alt, type } = this.evidenceInfo;
      let evidencePosition = [longitude || lng, latitude || lat, altitude || alt || 0];
      let createTaskInfo = {
        nestId: nestId,
        // name: taskName || '新建现场取证任务',
        name: taskName ? `现场取证：${taskName}` : '新建现场取证任务',
        tagId: tagId,
        taskType: 0,
        showNestTask: false,
        evidencePosition: evidencePosition,
        photoProp: type,
      };
      this.$router.push({
        name: 'air-plan',
        params: {
          nestId: nestId,
          createTaskInfo: createTaskInfo,
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
  ::-webkit-scrollbar {
    display: none;
  }
  .model {
    /deep/.el-dialog{
      background: none;
      margin-top: 30vh !important;
    }
    // .model-title {
    //   font-size: 0.16rem;
    //   font-weight: 300;
    //   line-height: 0.2rem;
    //   color:rgba(255, 255, 255, 0.8);
    // }
    /deep/.el-dialog__headerbtn {
      font-size: 0.16rem;
      .el-dialog__close {
        color: rgba(255, 255, 255, 0.8);
      }
      .el-dialog__close:hover {
        @include fontColor("mainColor");
      }
    }
    /deep/.el-dialog__header {
      padding: 0.1rem 0.2rem 0.1rem;
      background: rgba(5, 29, 40, 0.8);
      backdrop-filter: blur(3px);
      -webkit-backdrop-filter: blur(3px);
    }
    /deep/.el-dialog__body {
      padding: 0.3rem 0.6rem 0.1rem;
      backdrop-filter: blur(3px);
      -webkit-backdrop-filter: blur(3px);
      background: rgba(5, 29, 40, 0.8);
    }
    /deep/.el-dialog__footer {
      background: rgba(5, 29, 40, 0.8);
      backdrop-filter: blur(3px);
      -webkit-backdrop-filter: blur(3px);
      padding: 0;
      // .el-button {
      //   float: right;
      //   font-size: 0.14rem;
      //   background: none;
      //   margin-left: 0.1rem;
      //   text-align: center;
      //   height: 0.32rem;
      //   padding-top: 0;
      //   padding-top: 0;
      //   @include borderSolid(1px, "op2MainColor");
      //   span{
      //     display: inline-block;
      //     height: 0.32rem;
      //     line-height: 0.32rem;
      //     @include fontColor("op6MainColor");
      //   }
      // }
      // .el-button:hover {
      //   @include backgroundColor("op1MainColor");
      // }
    }
    .btn_container {
      height: 0.48rem;
      padding: 0 0.16rem;
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }
    /deep/.el-form-item {
      margin-bottom: 0.25rem;
      .el-input {
        font-size: 0.14rem;
      }
      .el-input__inner {
        background: none;
        border-radius: 0;
        color: rgba(255, 255, 255, 0.8);
        @include borderSolid(1px, "op2MainColor");
      }
      .el-input__inner:focus {
        color: rgba(255, 255, 255, 0.9);
        @include borderSolid(1px, "op2MainColor");
      }
    }
    /deep/.el-radio-group {
      display: flex;
      // height: 0.4rem;
      width: 100%;
      flex-wrap: wrap;
      // justify-content: space-between;
      align-items: center;
      max-height: 2rem;
      overflow: auto;
      .radio-item {
        display: flex;
        align-items: center;
        width: 100%;
        margin: .08rem 0;
      }
      .el-radio {
        color: #fff;
      }
      .el-radio__input {
        .el-radio__inner {
          width: 0.16rem;
          height: 0.16rem;
          background: none;
          @include borderSolid(1px, "op8MainColor");
        }
        &.is-checked {
          ::after {
            width: 0.08rem;
            height: 0.08rem;
            @include backgroundColor("op8MainColor")
          }
        }
      }
      .el-radio__label {
        font-size: 0.14rem;
        padding-left: 0.1rem;
      }
      .el-radio__input.is-checked+.el-radio__label {
        @include fontColor("op8MainColor")
      }
    }
  }
  .info_distance {
    margin-left: 0.16rem;
    color: rgba(255, 255, 255, 0.6);
  }
</style>