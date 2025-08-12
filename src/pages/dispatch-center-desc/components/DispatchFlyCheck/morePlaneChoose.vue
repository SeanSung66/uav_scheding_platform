<template>
  <ModalBox>
    <div class="morePlaneChoose modalBoxBorderStyle">
      <div class="topLeftBoder"></div>
      <div class="topRightBoder"></div>
      <div class="bottomLeftBoder"></div>
      <div class="bottomRightBoder"></div>
      <div class="main">
        <div class="header">
          <span>分配任务</span>
          <i class="el-icon-close" @click="handelCancel"></i>
        </div>
        <div class="content">
          <div class="planes" @click="selectPlane(index)" :class="{'activePlane':index == planeIndex}" v-for="index of 3" :key="index">
            <div class="planeName">
              <div v-show="index != planeIndex" class="planeIcon"></div>
              <img v-show="index == planeIndex" :src="require('../../image/'+$store.state.themes+'/plane_choose.svg')" alt="">
              <div class="name">大疆 经纬M300-1</div>
            </div>
            <div class="planeState">
              <div class="state">待机中</div>
            </div>
          </div>
        </div>
        <div class="footer">
          <div class="footerBtn">
            <div class="cancle" @click="handelCancel">取消</div>
            <div class="confirm" @click="handleConfirm">立即执行</div>
          </div>
        </div>
      </div>
    </div>
  </ModalBox>
</template>

<script>
import ModalBox from "@/components/modal-box";
export default {
  data(){
    return{
      planeIndex:1
    }
  },  
  methods:{
    selectPlane(index){
      this.planeIndex = index
    },
    handelCancel(){
      this.$emit('handle-cancel')
    },
    handleConfirm(){
      this.$emit('handle-confirm')
    }
  },
  components: {
    ModalBox,
  },
};
</script>

<style lang="scss" scoped>
@import "../../base.scss";
.morePlaneChoose{
  width: 6.4rem;
  box-sizing: border-box;
  position: relative;
  border: .05rem solid rgba(28, 193, 255, 0.1);
  font-size: .16rem;
  color: #fff;
  .main{
    background: rgba(5, 29, 40, 0.8);
  }
  .header{
    height: .4rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 .16rem;
    @include borderSolidBottom(0.01rem, "op1MainColor");
    .el-icon-close {
      cursor: pointer;
      font-size: 0.14rem;
      &:hover {
        font-size: 0.15rem;
      }
    }
  }
  .content{
    padding: .24rem;
    .planes{
      height: .48rem;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.1);
      box-sizing: border-box;
      border-radius: .02rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 .16rem;
      margin-bottom: .08rem;
      cursor: pointer;
      .planeName{
        display: flex;
        align-items: center;
        .planeIcon{
          width: .16rem;
          height: .16rem;
          @include baseIconImage((-223px) + (4 * -32px), -32px);
          margin-right: .12rem;
        }
        img{
          width: .18rem;
          height: .18rem;
          margin-right: .1rem;
        }
      }
      .planeState{
        font-size: .14rem;
      }
      &:last-child{
        margin-bottom: 0;
      }
    }
    .activePlane{
      @include backgroundColor("op1MainColor");
      .planeName{
        @include fontColor("mainColor");
      }
      @include borderSolid(1px, "mainColor");

    }
    
  }
  .footer{
    .footerBtn{
      height: .48rem;
      padding: 0 .16rem;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      @include borderSolidTop(0.01rem, "op1MainColor");
      div{
        width: .88rem;
        height: .32rem;
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: .14rem;
        cursor: pointer;
        box-sizing: border-box;
      }
      .cancle{
        border: 1px solid rgba(255, 255, 255, 0.6);
        border-radius: .04rem;
        margin-right: .08rem;
        &:hover{
          border: 1px solid #fff;
        }
        &:active{
          border: 1px solid rgba(255, 255, 255, 0.6);
        }
      }
      .confirm{
        color: #051D28;
        background: linear-gradient(180.25deg, rgba(17,255,241,.9) 0%, rgba(28,193,255,.9) 100%);
        border-radius: .04rem;
        &:hover{
          background: linear-gradient(180.25deg, rgba(17,255,241,1) 0%, rgba(28,193,255,1) 100%);
        }
        &:active{
          background: linear-gradient(180.25deg, rgba(17,255,241,.8) 0%, rgba(28,193,255,.8) 100%);
        }
      }
    }
  }
}
</style>