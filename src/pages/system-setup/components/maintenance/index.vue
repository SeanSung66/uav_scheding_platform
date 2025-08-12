<template>
  <div class="maintenance">
    <List
      :title="'故障列表'"
      :data="list"
      @click="handleClick"
    />
    <GroupList
      class="group_list_container"
      title="维保项目"
      addBtnText="新建项目"
      :data="groupData"
      @handle-delete="handleDelete"
      @save="handleSave"
    />
  </div>
</template>

<script>
import List from "../common/list.vue";
import GroupList from "../common/group-list.vue";

export default {
  name: "maintenance",
  components: {
    List,
    GroupList
  },
  data() {
    return {
      type: 0,
      groupData: [],
      tempGroupData: [],
      list: [
        {
          id: 0,
          name: '保养'
        },
        {
          id: 1,
          name: "软件故障"
        },
        {
          id: 2,
          name: "无人机故障"
        },
        {
          id: 3,
          name: "基站硬件故障"
        }
      ]
    };
  },
  created() {
    this.getMaintenanceList();
  },
  methods: {
    handleClick(id) {
      this.type = id;
      this.getMaintenanceList();
    },
    async handleDelete(item) {
      if (item.id) {
        this.$post(
          "/maintenance/list/nest/maintenance/project/delete",
          [item.id],
          { "Content-type": "application/json" }
        );
      }
    },
    async handleSave(list) {
      // let addList = list.filter(item => !item.id).map(item => item.name);
      // let curList = list.filter(item => item.id).map(item => item.name);
      // if (curList.filter(name => addList.includes(name)).length) {
      //   return this.$message.warning('请勿添加相同项目！')
      // }

      const { code, msg } = await this.$post(
        "/maintenance/list/nest/maintenance/project/saveBatch",
        {
          entities: list,
          type: this.type
        },
        { "content-type": "application/json" }
      );

      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.getMaintenanceList();
      this.$message.success("保存成功");
    },
    async getMaintenanceList() {
      const { code, param, msg } = await this.$get(
        `/maintenance/list/nest/maintenance/project/${this.type}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }
      this.groupData = param.projectList;
      this.tempGroupData = JSON.parse(JSON.stringify(param.projectList));
    }
  }
};
</script>

<style lang="scss" scoped>
.maintenance {
  display: flex;
}
</style>