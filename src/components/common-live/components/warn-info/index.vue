<template>
  <div class="warn-info-box">
    <div class="warning-box">
      <div>
        <span class="text1">
          <img src="../../images/warning.png" alt />任务信息提醒
        </span>
      </div>
      <div>
        <span class="text2">{{warnText}}</span>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    warnText: {
      require: true,
    },
  },
};
</script>
<style lang="scss" scope>
.warn-info-box {
  position: absolute;
  right: 0;
  top: .5rem;
  z-index: 777;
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
    }
    div:nth-child(2) {
      display: flex;
      align-items: center;
      margin-left: 0.4rem;
    }
    img {
      margin-left: 0.1rem;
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