<template>
  <div class="main-container">
    <List :title="'单位列表'" :data="listData" @click="handleClick" />
    <FunctionList 
      :data="btnData" 
      :unitId="unitId" 
      v-show="functionType =='all' "
      >
    </FunctionList>
  </div>
</template>

<script>
import List from "../common/list.vue";
import FunctionList from "../common/function-list.vue";

export default {
  data() {
    return {
      unitId: null, //单位id
      listData: [], //单位列表
      btnData: [], //标签列表
      functionType:"all",
    };
  },
  components: {
    List,
    FunctionList,
  },
  created() {
    this.getUnit();
  },
  methods: {
    // 获取单位列表
    getUnit() {
      this.$post("/sysUnit/listSysUnitBy", {
        pageSize: 999,
        pageNo: 1,
      }).then((res) => {
        if (res.code == 20000) {
          let unitList = res.param.sysUnitEntityIPage.records;
          unitList.forEach((item) => {
            this.listData.push({
              id: item.id,
              name: item.name,
            });
          });
          this.unitId = this.listData[0].id;
          this.getGroupList(this.unitId);
        } else {
          this.msgError(res.msg);
        }
      });
    },
    // 获取按钮列表
    getGroupList(id) {
      this.groupData = [];
      this.$get(`/sysUnitFunction/listUnitFunctionByUnitId/${id}`).then(
        (res) => {
          if (res.code == 20000) {
            this.btnData = res.param.list;
            //  数据改造
            let tempArr = [];
            let newArr = []
            for (let i = 0; i < this.btnData.length; i++) {
              let parentName = this.btnData[i].parentName === '分析中台' ? '分析应用' : this.btnData[i].parentName
              if (tempArr.indexOf(parentName) == -1 && parentName) {
                newArr.push({
                  parentName,
                  children:[{
                    typeName: this.btnData[i].typeName,
                    sysFunctionEntities: this.btnData[i].sysFunctionEntities,
                  }]
                });
                tempArr.push(parentName);
              } else if(tempArr.indexOf(parentName) !== -1  && parentName) {
                for (let j = 0; j < newArr.length; j++) {
                  if (newArr[j].parentName == parentName) {
                    newArr[j].children.push({
                      typeName: this.btnData[i].typeName,
                      sysFunctionEntities: this.btnData[i].sysFunctionEntities,
                    });
                    break;
                  }
                }
              }else{
                newArr.push({
                  typeName: this.btnData[i].typeName,
                  sysFunctionEntities: this.btnData[i].sysFunctionEntities,
                });
              }
            }
            this.btnData = newArr
          }
        }
      );
    },
    // 点击单位
    handleClick(id) {
      this.unitId = id;
      this.getGroupList(id);
    },
    // 成功消息
    msgSuccess(msg) {
      this.$message({
        message: msg,
        type: "success",
        duration: 1000,
      });
    },
    // 警告消息
    msgWarning(msg) {
      this.$message({
        message: msg,
        type: "warning",
        duration: 1000,
      });
    },
    // 错误消息
    msgError(msg) {
      this.$message({
        message: msg,
        type: "error",
        duration: 1000,
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.main-container {
  display: flex;
  font-size: 0.14rem;
  color: rgba(255, 255, 255, 0.8);
  height: 100%;
}
</style>