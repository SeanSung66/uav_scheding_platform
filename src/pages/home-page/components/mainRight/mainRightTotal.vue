<template>
  <div class="mainRightTotal">
    <div class="checkBox" v-if="hasAnalyseCenter" v-show="false">
      <div class="inspection" :class="{'activeBtn':activeBtn == 'inspection'}" @click="changeShow('inspection')">巡检统计</div>
      <div class="question" :class="{'activeBtn':activeBtn == 'question'}" @click="changeShow('question')">预警统计</div>
      <!-- <div class="results" :class="{'activeBtn':activeBtn == 'results'}" @click="changeShow('results')">成果统计</div> -->
    </div>
    <div class="checkBox" v-if="!hasAnalyseCenter">
      <span>问题统计</span>
    </div>
    <component
      class="totalContent"
      :activeName='activeName'
      :rightShowOrhidden="rightShowOrhidden"
      :is="activeBtn"
      @selectQestion="handleSelectQestion"
    ></component>
  </div>
</template>

<script>
import question from './components/question'
import results from './components/results'
import inspection from './components/inspection'
export default {
  data(){
    return{
      activeBtn: 'inspection',
      hasAnalyseCenter: true
    }
  },
  props:{
    rightShowOrhidden:{
      default:false,
      type:Boolean
    },
    activeName:{
      default:'0',
      type:String
    }
  },
  mounted() {
    let btnShow = JSON.parse(localStorage.getItem("btnshow"));
    let analyseCenter = false
    btnShow.forEach(item=>{
      // idenValue字段是分析应用独有的，其他的值都为-1
      if(item.idenValue>=0 && item.active){
        if(item.active){
          analyseCenter = item.active
        }
      }
    })
    this.hasAnalyseCenter = analyseCenter
  },
  methods:{
    changeShow(val){
      this.activeBtn = val
    },
    handleSelectQestion(question) {
      this.$emit('selectQuestion', question)
    },
  },
  components:{
    question,
    results,
    inspection
  }
}
</script>

<style lang="scss" scoped>
.mainRightTotal{
  height: 100%;
  box-sizing: border-box;
  .checkBox{
    display: flex;
    justify-content: left;
    margin-bottom: .12rem;
    position: relative;
    z-index: 1;
    padding: 0.035rem 0 0.035rem 0;
    background: linear-gradient(to right, rgba(28,193,255,0.1) 0%, rgba(28,193,255,0.2) 100%);
    font-size:.16rem;
    span {
      margin-left: .2rem;
    }
    .question,.results,.inspection{
      padding: .01rem .1rem;
      border: 1px solid rgba(255, 255, 255, 0.6);
      color: rgba(255, 255, 255, 0.6);
      position: relative;
      cursor: pointer;
    }
    .question{
      margin-left: -1px;
      border-left-color: transparent;
    }
    .inspection{
      &.blue {
        background: linear-gradient(to right, rgba(28,193,255,0.1) 0%, rgba(28,193,255,0.2) 100%);
      }
      margin-right: -1px;
      border-right-color: transparent;
    }
    .activeBtn{
      @include borderSolid(1px, "mainColor");
      @include fontColor("mainColor");
      z-index: 1;
    }
  }
  .totalContent{
    height: calc(100% - .37rem);
  }
}
</style>