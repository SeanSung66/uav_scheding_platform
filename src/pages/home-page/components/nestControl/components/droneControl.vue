<template>
  <div class="droneControl">
    <el-button class="controlBtn" :disabled="!$isOperation()" @click="handleCloundContrl">云台控制</el-button>
    <el-popconfirm
      icon="el-icon-info"
      icon-color="red"
      title="确定要暂停任务吗？"
      @onConfirm="confirmStopTask"
    >
      <el-button class="controlBtn red" :disabled="!$isOperation()" style="margin:0 .1rem" slot="reference">暂停任务</el-button>
    </el-popconfirm>
    <el-popconfirm
      icon="el-icon-info"
      icon-color="red"
      title="确定要一键返航吗？"
      @onConfirm="confirmGoBack"
    >
      <el-button class="controlBtn red" :disabled="!$isOperation()" slot="reference">一键返航</el-button>
    </el-popconfirm>
  </div>
</template>

<script>
export default {
  props:{
    nestInfo:{
      type:Object,
      default(){
        return {}
      }
    }
  },  
  methods:{
    handleCloundContrl(){
      this.$emit('handle-clound-contrl',true)
    },
    confirmGoBack(){
      this.$post(`/nest/return/to/home/${this.nestInfo.id}`).then(res=>{
        if(res.code == 20000){
          this.$message.success(res.msg)
        }else{
          this.$message.error(res.msg)
        }
      })
    },
    confirmStopTask(){
      this.$post(`/mission/pause/mission/${this.nestInfo.id}`).then(res=>{
        if(res.code == 20000){
          this.$message.success('暂停任务成功',3)
        }else{
          this.$message.error(res.msg)
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.droneControl{
  width: 100%;
  height: .38rem;
  position: absolute;
  bottom: 0;
  left: 0;
  @include backgroundColor("op1MainColor");
  display: flex;
  align-items: center;
  justify-content: center;
  .controlBtn {
    padding: .03rem .05rem;
    color: #fff;
    font-size: .12rem;
    border-radius: 0.02rem;
    background-color: transparent;
  }
  .red{
    color: #F12F0D;
    border: 1px solid rgba(241, 47, 13, 0.6);
  }
  /deep/.el-popconfirm__action{
    margin-top: .1rem;
  }
}
</style>
<style lang="scss">
.el-popconfirm__main{
  margin-bottom: .05rem;
}
</style>