<template>
  <div class="main_container">
    <List
      :title="'单位列表'"
      :data="listData"
      @click="handleClick"
    />
    <GroupList
      class="group_list_container"
      :data="groupData"
      @save="handleSave"
    />
  </div>
</template>

<script>
import List from '../common/list.vue'
import GroupList from '../common/group-list.vue'

export default {
  data() {
    return {
      unitId: null,//单位id
      listData: [],//单位列表
      groupData: [],//标签列表
    }
  },
  components: {
    List,
    GroupList
  },
  created() {
    this.getUnit();
  },
  methods: {
    // 获取单位列表
    getUnit() {
      this.$post("/sysUnit/listSysUnitBy", {
            pageSize: 999,
            pageNo: 1
          }).then(res => {
        if (res.code == 20000) {
          let unitList = res.param.sysUnitEntityIPage.records;
          unitList.forEach(item => {
            this.listData.push({
              id: item.id,
              name: item.name,
            })
          });
          this.unitId = this.listData[0].id;
          this.getGroupList(this.unitId);
        }else {
          this.msgError(res.msg)
        }
      })
    },
    // 获取标签列表
    getGroupList(id) {
      this.groupData = [];
      this.$post("/sysTag/listSysTagBy", {
        unitId: id,
        // nestId: this.nestId
      }).then(res => {
        if (res.code == 20000) {
          let sysTagEntityList = res.param.sysTagEntityList;
          sysTagEntityList.forEach(item => {
            this.groupData.push({
              name: item.name,
              id: item.id,
              seq: item.seq
            })
          });
          function compare(property){
            return function(a, b){
                var value1 = a[property];
                var value2 = b[property];
                return value1 - value2;
            }
          };
          this.groupData = this.groupData.sort(compare('seq'));
        }else {
          this.msgError(res.msg)
        }
      })
    },
    // 点击单位
    handleClick(id) {
      this.unitId = id;
      this.getGroupList(id);
    },
    // 保存标签列表
    handleSave(data) {
      if (data.length == 0) {
        data = null
      };
      this.$post('sysTag/saveSysTag', {
        unitId: this.unitId,
        sysTagEntityList: data,
      }).then(res => {
        if (res.code == 20000) {
          this.msgSuccess(res.msg)
        }else {
          this.msgError(res.msg)
        }
      })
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
    }
  },
}
</script>

<style lang="scss" scoped>
  .main_container {
    display: flex;
    font-size: 0.14rem;
    color: rgba(255, 255, 255, 0.8);
  }
</style>