<template>
  <div class="more_plane_task_list">
    <div class="task_list_content" :class="{'no_has_task':selectedTaskList.length == 0}">
      <div class="task_operation" v-show="selectedTaskList.length > 1">
        <div class="progress">进度 0/4</div>
        <div class="operation">
          <div class="termination">终止任务列</div>
          <div class="stop">暂停任务列</div>
        </div>
      </div>
      <div class="has_task" v-show="selectedTaskList.length">
        <div class="task_content">
          <div class="task_item" :class="{'to_perform_task':item.missionProgressDtoList[0].missionState == -1}" v-for="(item,index) in selectedTaskList" :key="index">
            <div class="task_info">
              <div class="name" :title="item.missionProgressDtoList[0].missionName">{{item.missionProgressDtoList[0].missionName}}</div>
              <div class="progress" v-if="item.missionProgressDtoList[0].missionState !== -1">{{(item.missionProgressDtoList[0].missionPercentage * 100).toFixed(0)}}%</div>
              <div class="operation" v-else>
                <div class="to_perform">立即执行</div>
                <div class="more_operation">
                  <i class="el-icon-more"></i>
                </div>
              </div>
            </div>
            <div class="plane_info">
              <div class="name" title="大疆 经纬M300-2">大疆 经纬M300-2</div>
              <div class="bettery" v-if="item.missionProgressDtoList[0].missionState !== 1">
                <div class="plane_bettery">
                  <div class="bettery_main">
                    <div class="electricity" :style="{'width':`${index * 10}%`}"></div>
                  </div>
                  <div class="bettery_right"></div>
                </div>
                <span>{{index * 10}}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="no_task M300" v-show="!selectedTaskList.length && nestType == 2"></div>
      <div class="no_task P4R" v-show="!selectedTaskList.length && nestType == 0"></div>
    </div>
    <div class="flight_operation" @click="flightOperation">
      飞行作业
    </div>
  </div>
</template>

<script>
export default {
  props:{
    selectedTaskList: {
      type: Array,
      default: () => []
    },
  },
  watch:{
    selectedTaskList(){
      // console.log('selectedTaskList',this.selectedTaskList);
    }
  },
  computed:{
    nestType() {
      return Number(this.$route.query.type);
    },
  },
  data(){
    return{
      // morePlaneTaskList:[]
    }
  },
  methods:{
    flightOperation(){
      this.$emit('handle-flight-operation')
    }
  }
}
</script>

<style lang="scss" scoped>
@import "../../../base.scss";
  .more_plane_task_list{
    display: flex;
    flex-direction: column;
    height: calc(100% - .5rem);
    font-size: .14rem;
    color: #fff;
    .task_list_content{
      flex: 1;
      height: 0;
      .task_operation{
        display: flex;
        justify-content: space-between;
        height: .32rem;
        padding: 0 .08rem;
        box-sizing: border-box;
        .progress{
          padding-top: .02rem;
          box-sizing: border-box;
        }
        .operation{
          display: flex;
          .termination,.stop{
            display: flex;
            justify-content: center;
            align-items: center;
            // width: .76rem;
            height: .26rem;
            padding: 0rem .05rem;
            font-size: .12rem;
            margin-left: .08rem;
            border: 1px solid rgba($color: #fff, $alpha: .6);
            border-radius: .02rem;
            box-sizing: border-box;
            cursor: pointer;
            &:hover{
              border: 1px solid rgba($color: #fff, $alpha: 1);
            }
            &:active{
              border: 1px solid rgba($color: #fff, $alpha: .6);
            }
          }
        }
      }
      .has_task{
        height: calc(100% - .32rem);
        padding: 0 .08rem;
        box-sizing: border-box;
        .task_content{
          width: 100%;
          height: 100%;
          overflow: auto;
          .task_item{
            display: flex;
            flex-direction: column;
            justify-content: center;
            width: 100%;
            height: .65rem;
            padding: 0 .08rem;
            margin-bottom: .08rem;
            border: 1px solid rgba(255, 255, 255, 0.4);
            border-radius: .02rem;
            box-sizing: border-box;
            cursor: pointer;
            &:last-child{
              margin-bottom: 0;
            }
            .task_info{
              display: flex;
              justify-content: space-between;
              margin-bottom: .05rem;
              .name{
                max-width: 80%;
                overflow: hidden;
                text-overflow:ellipsis;
                white-space: nowrap;
              }
              .operation{
                display: flex;
                font-size: .12rem;
                @include fontColor("mainColor"); 
                .to_perform{
                  height: .22rem;
                  line-height: .23rem;
                  padding: 0rem .04rem;
                  @include borderSolid(1px, "op6MainColor");
                  border-radius: .02rem;
                  border-top-right-radius: 0;
                  border-bottom-right-radius: 0;
                  &:hover{
                    @include borderSolid(1px, "mainColor");
                  }
                  &:active{
                    @include borderSolid(1px, "op6MainColor");
                  }
                }
                .more_operation{
                  .el-icon-more{
                    height: .22rem;
                    line-height: .22rem;
                    padding: 0rem .04rem;
                    @include borderSolid(1px, "op6MainColor");
                    border-radius: .02rem;
                    border-top-left-radius: 0;
                    border-bottom-left-radius: 0;
                  }
                }
              }
            }
            .plane_info{
              display: flex;
              justify-content: space-between;
              color: rgba(255, 255, 255, 0.6);
              .name{
                max-width: 75%;
                overflow: hidden;
                text-overflow:ellipsis;
                white-space: nowrap;
              }
              .bettery{
                display: flex;
                align-items: center;
                .plane_bettery{
                  position: relative;
                  width: .14rem;
                  height: .1rem;
                  margin-right: .09rem;
                  .bettery_main{
                    width: .12rem;
                    height: .1rem;
                    padding: .01rem;
                    border: 1px solid rgba($color: #fff, $alpha: .6);
                    border-radius: .02rem;
                    box-sizing: border-box;
                    .electricity{
                      height: 100%;
                      background-color: rgba($color: #fff, $alpha: .6);
                    }
                  }
                  .bettery_right{
                    position: absolute;
                    right: 0rem;
                    top: 50%;
                    transform: translateY(-50%);
                    width: .03rem;
                    height: .05rem;
                    border: 1px solid rgba($color: #fff, $alpha: .6);
                    box-sizing: border-box;

                  }
                }
              }
            }
          }
          .to_perform_task{
            border: none;
            .task_info{
              .name{
                max-width: 65%
              }
            }
          }
        }
      }
      .no_task{
        @include baseIconStyle(179px, 219px);
      }
      .M300{
        @include baseIconImage(-1276px, -29px);
      }
      .P4R{
        @include baseIconImage(-1640px, -29px);
      }
    }
    .no_has_task{
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .flight_operation{
      @include baseIconStyle(256px, 42px);
      @include baseIconImage(-392px, -61px);
      display: flex;
      justify-content: center;
      align-items: center;
      margin: .1rem auto;
      color: rgba($color: #fff, $alpha: .9);
      cursor: pointer;
      &:hover{
        color: rgba($color: #fff, $alpha: 1);
      }
    }
  }
/deep/::-webkit-scrollbar{
  width: 2px;
  height: 0px;
}
</style>