<template>
  <div class="container">
    <div class="title">功能权限</div>
      <div class="content">
        <!-- <div>这是权限分组</div> -->
        <div class="choseBtn">
          <!-- <el-checkbox :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">全选</el-checkbox> -->
          <div class="typeItem" v-for="(item,index) in data" :key="index">
            <!-- 如果是单层 -->
            <div v-if="item.sysFunctionEntities">
              <div class="permissionTypes">
                <div class="white"></div>
                <div class="type">{{item.typeName}}</div>
              </div>
              <el-checkbox-group v-model="taskListCheck">
                <el-checkbox v-for="(city,i) in item.sysFunctionEntities" :label="city" :key="i" @change="handleCheckedCitiesChange(city,$event)">{{city.name}}</el-checkbox>
              </el-checkbox-group>
            </div>
            <!-- 如果是多层 -->
            <div v-if="item.children">
              <div class="permissionTypes">
                <div class="white"></div>
                <div class="type">{{item.parentName}}</div>
              </div>
              <div class="childrenItem" v-for="(childrenItem,childrenIndex) in item.children" :key="childrenIndex">
                <div class="permissionTypes">
                  <div class="type">{{childrenItem.typeName}}</div>
                </div>
                <el-checkbox-group v-model="taskListCheck">
                  <el-checkbox v-for="(city,i) in childrenItem.sysFunctionEntities" :label="city" :key="i" @change="handleCheckedCitiesChange(city,$event)">{{city.name}}</el-checkbox>
                </el-checkbox-group>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
</template> 

<script>
const delay = (function () {
 let timer = 0
 return function (callback, ms) {
  clearTimeout(timer)
  timer = setTimeout(callback, ms)
 }
})()
const cityOptions = ['上海', '北京', '广州', '深圳'];
export default {
  data() {
    return {
      isIndeterminate:false,
      list: [],
      cities: cityOptions,
      checked:null,
      checkAll: false,
      taskListCheck:[],
      arr:[
        {
          name:'其他',
          sysFunctionEntities:['1','2']
        },
        {
          name:'分析中台',
          children:[
            {
              name:'变电站',
              sysFunctionEntities:['1','2']
            },
            {
              name:'水务',
              sysFunctionEntities:['1','2']
            },
          ]
        },
      ]
    }
  },
  props: {
    data: Array,
    unitId:null,
  },
  watch: {
    data(value) {
      let typeNum = 0
      this.list = value
      this.list.forEach((item) => {
        // 如果是单层的
        if(item.sysFunctionEntities){
          item.sysFunctionEntities.forEach(i=>{
            typeNum ++ 
            if(i.active == true){
              this.taskListCheck.push(i)
            }
          })
        // 如果有子结构
        }else if(item.children){
          item.children.forEach(childrenItem=>{          
            childrenItem.sysFunctionEntities.forEach(i=>{
              typeNum ++ 
              if(i.active == true){
                this.taskListCheck.push(i)
              }
            })
          })
        }
      });
      if(this.taskListCheck.length == typeNum){
        this.isIndeterminate=true
      }
    }
  },
  async mounted() {
    this.list = this.data;
  },
  methods: {
    addBtn() {
        delay(() => {
          this.list.forEach((item,i) => {
            this.$post('sysUnitFunction/addSysUnitFunction',{
              unitId:this.unitId,
              functionId:item.id
            }).then(res=>{
              if(res.code==20000){
                  this.msgSuccess(res.msg)
                }
                else{
                  this.msgWarning(res.msg)
                }
              this.isIndeterminate = false;
            })
          });
        }, 1000)
      },
      delBtn(){
         delay(() => {
          this.list.forEach((item,i) => {
            this.$post('sysUnitFunction/deleteSysUnitFunction',{
              unitId:this.unitId,
              functionId:item.id
            }).then(res=>{
              if(res.code==20000){
                  this.msgSuccess(res.msg)
                }
                else{
                  this.msgWarning(res.msg)
                }
            })
          });
        }, 1000)
      },
     handleCheckAllChange(val) {
        if(this.taskListCheck=val){
          this.addBtn();
          this.taskListCheck = this.list
          this.isIndeterminate = false;
        }
        else{
          this.delBtn()
          this.taskListCheck= []
          this.isIndeterminate = false;
        }
      },
      handleCheckAllChanges(value){
        let checkedCount = value.length;
        this.checkAll = checkedCount === this.list.length;
        this.isIndeterminate = checkedCount > 0 && checkedCount < this.list.length;
      },
      handleCheckedCitiesChange(value,i) {
        //TODOS：转到后端
        if(value.type==="map"){
          // 将地图配置改为单选
          this.taskListCheck = this.taskListCheck.filter((item) => item.type!=="map")
          this.taskListCheck.push(value)
          return
        }
        if(i==true){
           delay(() => {
              this.$post('sysUnitFunction/addSysUnitFunction',{
                unitId:this.unitId,
                functionId:value.id
              }).then(res=>{
                if(res.code==20000){
                  this.msgSuccess(res.msg)
                }
                else{
                  this.msgWarning(res.msg)
                }
              })
          }, 1000)
        }
        else{
          delay(() => {
              this.$post('sysUnitFunction/deleteSysUnitFunction',{
                unitId:this.unitId,
                functionId:value.id
              }).then(res=>{
                if(res.code==20000){
                  this.msgSuccess(res.msg)
                }
                else{
                  this.msgWarning(res.msg)
                }
              })
          }, 1000)
        }
      },
      // 成功消息
    msgSuccess(msg) {
      this.$message({
        message: msg,
        type: 'success',
        duration: 1000
      });
    },
    // 警告消息
    msgWarning(msg) {
      this.$message({
        message: msg,
        type: 'warning',
        duration: 1000
      });
    },
    // 错误消息
    msgError(msg) {
      this.$message({
        message: msg,
        type: 'error',
        duration: 1000
      })
    },
  },
}
</script>

<style lang="scss" scoped>
/deep/.el-checkbox__label{
  span{
    color: white;
  }
}
/deep/.el-checkbox{
  color: white;
  margin-bottom: .1rem;
}

/deep/.el-radio{
  color: white;
  margin-bottom: .1rem;
  .el-radio__label{
    // color: #000 !important;
  }
}

  .container {
    width: 100%;
    height: 100%;
    .title {
      height: 0.4rem;
      line-height: 0.4rem;
      padding-left: 0.16rem;
      @include borderSolidBottom(1px, "op2MainColor");
    }
    .content {
      overflow: auto;
      padding: 0.26rem 0 0 0.26rem;
      height: calc(100% - 0.67rem);
      .choseBtn{
        width: 100%;
        height: 100%;
        overflow: auto;
      }
      .el-button {
        margin: 0 0.2rem 0.16rem 0;
        font-size: 0.15rem;
        @include fontColor("mainColor");
        background-color: transparent;
      }
      .typeItem{
        margin-bottom: .32rem;
      }
      .permissionTypes{
        display: flex;
        align-items: center;
        margin-bottom: .17rem;
        .white{
          width: .04rem;
          height: .2rem;
          background-color: #fff;
          margin-right: .16rem;
        }
        .type{
          font-size: .18rem;
          color: #fff;
        }
      }
    }
    .default {
      height: 0.4rem;
    }
    .list-item {
      display: flex;
      margin-bottom: 0.16rem;
      .drag-btn {
        display: flex;
      }
      .input-container {
        width: 4.8rem;
        padding: 0 0.16rem;
      }
      .delete-btn {
        display: flex;
        cursor: pointer;
      }

    }
  }
  .childrenItem{
    margin-left: .3rem;
  }
  .map-manage {
    display:flex;
    padding-left:0.3rem;
    img {
      height:0.3rem;
      // margin:auto;
    }
    span {
      padding:0.03rem 0.1rem 0.01rem 0.01rem;
      display:flex;
      font-size:0.18rem;
    }
  }
</style>