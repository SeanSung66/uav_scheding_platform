<template>
  <el-dialog
    class="AIType"
    title="选择AI算法"
    width="550px"
    :visible="isShowAIType"
    :modal="false"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :before-close="cancelAIType"
  >
    <div class="AITypeList">
      <el-checkbox-group v-model="AITypeCheckedList">
        <el-checkbox :label="item.idenValue" v-for="item in AITypeList" :key="item.id">{{item.name}}</el-checkbox>
      </el-checkbox-group>
    </div>
    <span
      slot="footer"
      class="dialog-footer"
    >
      <el-button @click="cancelAIType">取 消</el-button>
      <el-button
        type="primary"
        @click="submitType"
      >确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
  export default {
    props:{
      isShowAIType: {
        default: false,
        type: Boolean
      },
    },
    data() {
      return {
        AITypeList: [], // 算法列表
        AITypeCheckedList: [], // 选中算法列表
        
      }
    },
    mounted(){
      this.getAIType()
    },
    methods:{
      // 确定
      submitType() {
        this.$emit("submitType", this.AITypeCheckedList)
        this.cancelAIType()
      },
      // 关闭弹窗
      cancelAIType() {
        this.$emit("update:isShowAIType", false)
        this.AITypeCheckedList = []
      },
      // 获取AI算法
      getAIType() {
        this.$get(`/sysUnitFunction/listUnitFunctionByUnitId/${localStorage.getItem('unit') == 'null' ? -1 : localStorage.getItem('unit')}`).then( res => {
          if (res.code == 20000) {
            res.param.list.forEach((item) => {
              if(item.typeName === "算法") {
                this.AITypeList = item.sysFunctionEntities.filter(sItem => sItem.active)
              }
            })
          } else {
            this.identTypeList = [];
            this.$message({
              type: "warning",
              message: res.msg
            });
          }
        });
      }
    }, 
  }
</script>

<style lang="scss" scoped>
  .AIType {
    /deep/ .el-checkbox {
      margin-bottom: .08rem;
    }
    /deep/ .el-checkbox__label {
      color: #fff;
    }
  }
</style>
