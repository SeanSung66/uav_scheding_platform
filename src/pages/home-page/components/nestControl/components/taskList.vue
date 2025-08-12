<template>
  <div class="taskList">
    <!-- 任务列表 -->
    <div class="task">
      <div class="taskHeader">
        <el-select class="selectGroup" @change="handleGroup" v-model="selectGroup">
          <el-option
            v-for="item in groupList"
            :key="item.value"
            :label="item.name"
            :value="item.id"
          >
          </el-option>
        </el-select>
        <el-input
          class="searchKeyWords"
          v-model="searchTaskListKeyWords"
          placeholder="请输入"
          clearabl
          size="small"
        >
          <i class="el-icon-search" slot="suffix"></i>
        </el-input>
      </div>
      <!-- <div class="taskTagChange">
        <span 
          :class="{'selectTag':selectGroup == item.id}" 
          v-for="(item,index) in groupList" 
          :key="index"
          @click="handleGroup(item,index)"
        >{{item.name}}</span>
      </div> -->
      <div class="listContent">
        <div
          class="listItem"
          style="height:.66rem"
          v-for="(item,index) in taskList"
          v-show="canbe_show(item.vehicles[0].code)"
          :key="index"
        >
          <!-- :style="{ height: selectTask == index ? `${item.vehicles.length * 0.525 + .66}rem` : '.66rem' }" -->
          <div class="taskContent" @click="handleSelectTask(item)">
            <div class="taskName">
              <img
                v-show="selectTask != item.onlyId"
                :src="
                  require('../../../img/' +
                    $store.state.themes +
                    '/task_noActive.svg')
                "
                alt=""
              />
              <img
                v-show="selectTask == item.onlyId"
                :src="
                  require('../../../img/' +
                    $store.state.themes +
                    '/task_active.svg')
                "
                alt=""
              />
              <span :class="{ select: selectTask == item.onlyId }"
                >{{item.name}}</span
              >
            </div>
            <div class="taskDescribe">
              {{item.vehiclesName || "未知"}}
            </div>
          </div>
          <div class="btn">
            <el-button class="performTask" v-if="$isOperation()" @click="handlePerformTask(item)">立即执行</el-button>
          </div>
          <!-- <div class="taskInfo" v-show="selectTask == index" v-for="(item1,index1) in item.vehicles" :key="index1">
            <div class="info">
              <div class="title">架次编号</div>
              <div class="text" :title="item1 && item1.code">{{item1 && item1.code}}</div>
            </div>
            <div class="info">
              <div class="title">航点数量</div>
              <div class="text">{{item1 && item1.waypointsNum}}</div>
            </div>
            <div class="info">
              <div class="title">飞行里程</div>
              <div class="text">{{item1 && item1.flightDistance.toFixed(2)}}m</div>
            </div>
          </div> -->
        </div>
      </div>
      <TaskOperate
        @handleGainDataMode="handleGainDataMode"
        @handleGainVideoMode="handleGainVideoMode"
      ></TaskOperate>
    </div>
  </div>
</template>

<script>
import TaskOperate from './taskOperate.vue'
export default {
  props: {
    nestAircraftInfoDto: {
      type: Object,
      default() {
        return {};
      },
    },
    nestInfo: {
      type: Object,
      default() {
        return {};
      },
    },
  },
  data() {
    return {
      searchTaskListKeyWords: "",
      selectTask: null,
      groupList:[],
      taskList:[],
      selectGroup:0,
    };
  },
  mounted() {
    // let str = '仙湖航点拍摄0'
    // console.log(str.indexOf('0'));
    this.getGroupList()
  },
  methods: {
    handleGroup(value){
      this.selectGroup = value
      this.getTaskListByGroupId()
    },
    getGroupList() {
      let selectAll = {
        name: "全部",
        id: 0,
      };
      this.$post("/sysTag/listSysTagBy", {
        nestId: this.nestInfo.id
      }).then((res) => {
        if (res.code == 20000) {
          let sysTagEntityList = res.param.sysTagEntityList;
          let list = [];
          sysTagEntityList.forEach((item) => {
            if (item.isTask > 0) {
              list.push({
                name: item.name,
                id: item.id,
                seq: item.seq,
              });
            }
          });
          function compare(property) {
            return function (a, b) {
              var value1 = a[property];
              var value2 = b[property];
              return value1 - value2;
            };
          }
          list = list.sort(compare("seq"));
          list.unshift(selectAll);
          this.groupList = list
          console.log('list: ', list);
          this.getTaskListByGroupId()
        } else {
          this.$message.error(res.msg)
        }
      });
    },
    async getTaskListByGroupId(){
      this.taskList = []
      let res = await this.$get(`/task/list/task/${this.nestInfo.id}/${this.selectGroup}`)
      if (res.code === 20000) {
        const { taskList } = res.param
        taskList.forEach((item,index)=>{
          if(item.vehicles.length){
            item.vehicles.forEach((item1,index1)=>{
              let vehiclesName = ''
              if(item.vehicles.length == 1){
                vehiclesName = '架次1'
              }else{
                let codeArr = item1.code.split('-')
                vehiclesName = codeArr[1]
              }
              this.taskList.push({
                ...item,
                homeTaskType:'homeTask',
                flightsId:index1,
                vehiclesName,
                onlyId:item1.id + (Math.random() * 1000).toFixed(0),
                vehicles:[item1]
              })
            })
          }
        })
        // this.taskList = res.param.taskList;
        
        console.log('this.taskList: ', this.taskList);
      } else {
        this.$message.error(res.msg)
        this.taskList = [];
      }
    },
    handlePerformTask(item){
      this.$emit('handle-perform-task',item)
    },
    handleSelectTask(item) {
      if (item.onlyId == this.selectTask) {
        this.selectTask = null;
        this.$emit('drawSelectTaskPoint',{
          value:null,
          nestInfo:this.nestInfo
        })
      } else {
        this.selectTask = item.onlyId;
        this.$emit('drawSelectTaskPoint',{
          value:item,
          nestInfo:this.nestInfo
        })
      }
    },
    handleGainDataMode(index){
      this.$emit('handleGainDataMode',index)
    },
    handleGainVideoMode(index){
      this.$emit('handleGainVideoMode',index)
    },
    canbe_show(name) {
      if (this.searchTaskListKeyWords != "") {
        if (name.indexOf(this.searchTaskListKeyWords) != -1) {
          return true;
        } else {
          return false;
        }
      } else {
        return true;
      }
    },
    async handleExecuteQuickPatrol() {
      await this.getTaskListByGroupId();
      this.taskList.length && this.handlePerformTask(this.taskList[0]);
    },
  },
  components:{
    TaskOperate
  }
};
</script>

<style lang="scss" scoped>
@import "../../../../dispatch-center-desc/base.scss";

.taskList {
  width: 100%;
  height: calc(100% - 3rem);
  .task {
    height: 100%;
    position: relative;
    .taskHeader {
      width: 100%;
      // height: 0.36rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: .16rem;
      box-sizing: border-box;
      .selectGroup{
        /deep/.el-input__inner {
          width: 1.75rem;
          height: .24rem;
          line-height: .24rem;
          background: none;
          border: 0.01rem solid rgba(255, 255, 255, 0.4);
          color: #fff;
          border-radius: 0.02rem;
          font-size: 0.12rem;
        }
        /deep/.el-input__icon{
          line-height: 1;
        }
      }

      .searchKeyWords {
        width: 1.75rem;
        height: 0.24rem;
        /deep/.el-input__inner {
          height: 0.24rem;
          line-height: 0.24rem;
          border-radius: 0.02rem;
          padding-left: 0.08rem;
          font-size: 0.12rem;
          border: 0.01rem solid rgba(255, 255, 255, 0.4);
          color: #fff;
        }
        /deep/.el-input__suffix {
          top: 0.05rem;
        }
      }
    }
    .taskTagChange {
      width: 100%;
      height: 0.33rem;
      display: flex;
      align-items: center;
      @include borderSolidBottom(1px, "op2MainColor");
      margin-bottom: 0.08rem;
      span {
        padding: 0 0.08rem;
        margin: 0 0.16rem;
        display: flex;
        align-items: center;
        height: 100%;
        color: rgba(255, 255, 255, 0.6);
        cursor: pointer;
      }
      .selectTag {
        @include fontColor("mainColor");
        @include borderSolidBottom(0.02rem, "mainColor");
      }
    }
    .listContent {
      height: calc(100% - 1.1rem);
      overflow: auto;
      .listItem {
        width: 100%;
        padding: 0 0.16rem;
        display: flex;
        flex-wrap: wrap;
        box-sizing: border-box;
        cursor: pointer;
        overflow: hidden;
        transition: all 0.5s;
        .taskContent {
          flex: 1;
          width: 0;
          height: 0.66rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
          .taskName {
            display: flex;
            align-items: center;
            .select {
              @include fontColor("mainColor");
            }
          }
          .taskDescribe {
            width: 90%;
            padding-left: 0.24rem;
            margin-top: 0.05rem;
            color: rgba(255, 255, 255, 0.6);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          img {
            width: 0.16rem;
            height: 0.16rem;
            margin-right: 0.08rem;
          }
        }
        .btn {
          width: 0.88rem;
          height: 0.66rem;
          display: flex;
          align-items: center;
        }
        .performTask {
          width: 0.88rem;
          height: 0.32rem;
          padding: 0;
          color: #fff;
          border-radius: 0.04rem;
          background-color: transparent;
          &:hover {
            @include fontColor("mainColor");
            @include borderSolid(1px, "op8MainColor");
          }
        }
        .taskInfo {
          width: 100%;
          height: 0.5rem;
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.1);
          .info {
            width: 33%;
            padding: 0 0.08rem;
            .title {
              margin-bottom: 0.05rem;
              color: rgba(255, 255, 255, 0.6);
            }
            .text {
              width: 100%;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
          }
        }
      }
    }
  }
}
</style>