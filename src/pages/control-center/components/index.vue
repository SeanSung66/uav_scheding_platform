<template>
  <div class="warn-info-box">
    <div class="warning-box" v-for="(item,i) in warning_list" :key="i">
      <div>
        <span class="text1">
          <img src="../images/warning.png" alt />机巢异常警告
        </span>
        <span class="colse" @click="closeWaning(item,)">
          X
        </span>
      </div>
      <div>
        <span class="text2"></span>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  data(){
    return{
      
    }
  },
  props: {
    warning_list: {
      require: true,
    },
  },
  methods:{
    closeWaning(){

    }
  },
  mounted(){
    console.log(this.warning_list);
  }
};
</script>
<style lang="scss" scope>
.warn-info-box {
  position: absolute;
  right: 0;
  top: .5rem;
  z-index: 99999;
  margin-right: 0.15rem;
  .warning-box {
    width: 3.38rem;
    color: white;
    margin-top: 0.2rem;
    height: 0.8rem;
    box-sizing: border-box;
    background: linear-gradient(
      90deg,
      rgba(239, 33, 0, 0.4) 0%,
      rgba(120, 17, 0, 0.04) 100%
    );
    opacity: 1;
    border-radius: 2px;
    div:nth-child(1) {
      display: flex;
      align-items: center;
      margin-left: 0.4rem;
      padding-top: 0.1rem;
      margin-bottom: 0.1rem;
      justify-content: space-between;
    }
    div:nth-child(2) {
      display: flex;
      align-items: center;
      margin-left: 0.4rem;
    }
    img {
      margin-left: 0.1rem;
    }
    .colse{
      margin-right: .2rem;
      cursor: pointer;
    }
    .text1 {
      font-family: Microsoft YaHei;
      font-weight: 400;
      display: inline-block;
      position: relative;
      img {
        position: absolute;
        top: 0;
        left: -40%;
      }
    }
    .text2 {
      color: rgba(255, 255, 255, 0.6);
    }
  }
}
</style>