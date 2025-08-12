<template>
  <el-dialog
    :visible.sync="isShowProperty"
    :close-on-click-modal="false"
    :before-close="closed"
    title="属性"
    width="30%"
  >
    <div class="showProperty">
      <template v-if="JSON.stringify(propertyData) === '{}'">
        <span class="nodata">暂无数据</span>
      </template>
      <template v-else>
        <div class="property-item" v-for="(value,key) in propertyData">
          <span class="name">{{key}}:</span>
          <span class="value">{{value}}</span>
        </div>
      </template>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="closed">关闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import {typeList} from '../../config';
export default {
  props: {
    isShowProperty: {
      type: Boolean,
      default: false
    },
    curTaskData: {
      type: Object,
      default: function() {
        return {};
      }
    },
    typeActive: {
      type: Number,
      default: -1
    },
    currentMissionRecord: {
      type: Object,
      default: function() {
        return {};
      }
    },
    isAuto: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      propertyData: {}
          
    }
  },
  mounted() {
    this.resetCurTaskData()
  },
  methods:{
    // 重置数据
    resetCurTaskData() {
      let propertyData = {}
      if(this.typeActive === 7) {  // 气体没有其他属性
        propertyData["所属任务"] = this.currentMissionRecord.taskName
        propertyData["所属架次"] = this.currentMissionRecord.name
        propertyData["类型"] = typeList[this.typeActive].txt
      } else if(JSON.stringify(this.curTaskData) !== '{}') {
        propertyData["名字"] = this.curTaskData.name
        propertyData["创建时间"] = this.curTaskData.createTime || this.curTaskData.timeCreated
        propertyData["所属任务"] = this.currentMissionRecord.name
        propertyData["所属架次"] = this.currentMissionRecord.createTime
        propertyData["类型"] = typeList[this.typeActive].txt
        if(this.isAuto) {
          propertyData["所属任务"] = this.currentMissionRecord.taskName
          propertyData["所属架次"] = this.currentMissionRecord.name
        }
      }
      this.propertyData = propertyData
    },
    // 关闭
    closed() {
      this.$emit("update:isShowProperty", false)
    }
          
  }, 
  components: {
          
  }
}
</script>

<style lang="scss" scoped>
  .showProperty {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    width: 100%;
    font-size: .14rem;
    color: #fff;
    .nodata {
      font-size: .16rem;
      color: #fff;
      width: 100%;
      text-align: center;
    }
    .property-item {
      width: 50%;
      margin-bottom: .16rem;
      display: flex;
      .name {
        min-width: 0.7rem;
      }
      .value {
        margin-left: .1rem;
        padding-right: .16rem;
      }
    }
  }
</style>
