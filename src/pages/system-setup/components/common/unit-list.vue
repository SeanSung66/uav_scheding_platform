<template>
  <div class="unit-container">
    <List :title="'单位列表'" :data="listData" @click="handleClick" />
  </div>
</template>

<script>
import List from "./list.vue";

export default {
  data() {
    return {
      unitId: null, //单位id
      listData: [], //单位列表
    }
  },
  watch: {
    unitId(val) {
      this.$emit('click', val)
    }
  },
  components: {
    List,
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
          // this.getGroupList(this.unitId);
        }
      });
    },
    // 点击单位
    handleClick(id) {
      this.unitId = id;
      // this.getGroupList(id);
    },
  },
  mounted() {
    this.getUnit();
  },
}
</script>

<style lang="scss" scoped>
.unit-container {
  height: 100%;
  // display: flex;
}
</style>