<template>
  <div class="info-container">
    <!-- 任务名称 -->
    <div :class="['misstion-name', {active: edit==true}]">
      <span v-show="!edit" @click.stop="edit = !edit">{{misstionName}}</span>
      <el-input
        ref="nameInput"
        v-show="edit"
        v-model="misstionName"
        ></el-input>
      <img
        :src="require('../images/' + $store.state.themes + '/' +(this.edit==true? 'edit' : 'editon')+'.svg')"
        alt
        class="misstion-w"
        @click.stop="edit = !edit"
      />
    </div>

    <!-- 任务描述 -->
    <div :class="['misstion-description', {active: edit1 == true}]">
      <span v-show="!edit1" @click.stop="edit1 = !edit1">{{description}}</span>
      <el-input
        ref="descriptionInput"
        type="textarea"
        v-show="edit1"
        v-model="description"
        resize="none"
        :autosize="{ minRows: 2, maxRows: 2}"
        ></el-input>
      <img
        :src="require('../images/' + $store.state.themes + '/' +(this.edit1==true? 'edit' : 'editon')+'.svg')"
        alt
        class="misstion-w"
        @click.stop="edit1 = !edit1"
      />
    </div>

    <!-- 标签筛选 -->
    <TagSelecter
      :groupData="groupData"
      :defaultTagId="defaultTagId"
      @click="chooseTag"
    />

    <!-- 航线信息展示 -->
    <div class="misstion-info" @click.stop="edit = false; edit1 = false">
      <div class="nest-info-item">
        <div class="title">航点数量</div>
        <div class="info">{{pointNum}}</div>
      </div>
      <div class="nest-info-item">
        <div class="title">航线总长</div>
        <div class="info">{{(predictMiles).toFixed(2) + ' '}}m</div>
      </div>
      <div class="nest-info-item">
        <div class="title">预计时间</div>
        <div class="info">{{(predictFlyTime/60).toFixed(2) + ' '}}min</div>
      </div>
      <div class="nest-info-item">
        <div class="title">预计拍照数</div>
        <div class="info">{{photoCount}}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {

}
</script>

<style lang="scss" scoped>
  .info-container {
    .misstion-name {
      display: flex;
      height: 0.4rem;
      cursor: pointer;
      @include borderSolidBottom(1px, "op2MainColor");
      @include borderSolidTop(1px, "op2MainColor");
      margin-top: 0.16rem;
      padding: 0 0.16rem;
      justify-content: space-between;
      align-items: center;
      &.active {
        @include borderSolid(1px, "op2MainColor");
      }
      span {
        height: 0.19rem;
        text-align: center;
        font-size: 0.16rem;
        font-family: Microsoft YaHei;
        font-weight: 400;
        line-height: 0.19rem;
        color: rgba(255, 255, 255, 0.8);
        opacity: 1;
      }
      .misstion-w {
        width: 0.16rem;
        height: 0.16rem;
      }
      .set-up {
        width: 50%;
        height: 100%;
        display: flex;
        align-items: center;
        font-size: 0.15rem;
        position: relative;
        color: rgba(255, 255, 255, 0.6);
        font-family: Microsoft YaHei;
        font-weight: 300;
        text-align: center;
        justify-content: center;
        &.active::after {
          content: "";
          position: absolute;
          bottom: 0;
          width: 80%;
          height: 0.02rem;
          @include backgroundColor("mainColor");
        }
        &.active {
          @include fontColor("op8MainColor");
        }
      }
      .switch-btn {
        width: 0.2rem;
        height: 0.2rem;
      }
    }
    .misstion-description {
      display: flex;
      height: 0.64rem;
      cursor: pointer;
      @include borderSolidBottom(1px, "op2MainColor");
      // @include borderSolidTop(1px, "op2MainColor");
      // margin-top: 0.16rem;
      padding: 0 0.16rem;
      justify-content: space-between;
      align-items: center;
      &.active {
        @include borderSolid(1px, "op2MainColor");
      }
      span {
        height: 0.42rem;
        margin-top: 0.11rem;
        margin-bottom: 0.11rem;
        overflow: auto;
        // text-align: center;
        font-size: 0.14rem;
        font-family: Microsoft YaHei;
        font-weight: 400;
        line-height: 0.21rem;
        color: rgba(255, 255, 255, 0.8);
        opacity: 1;
      }
      .misstion-w {
        width: 0.16rem;
        height: 0.16rem;
      }
      .set-up {
        width: 50%;
        height: 100%;
        display: flex;
        align-items: center;
        font-size: 0.15rem;
        position: relative;
        color: rgba(255, 255, 255, 0.6);
        font-family: Microsoft YaHei;
        font-weight: 300;
        text-align: center;
        justify-content: center;
        &.active::after {
          content: "";
          position: absolute;
          bottom: 0;
          width: 80%;
          height: 0.02rem;
          @include backgroundColor("mainColor");
        }
        &.active {
          color: rgba(119, 187, 182, 0.8);
        }
      }
      /deep/.el-textarea {
        height: 0.32rem;
        .el-textarea__inner {
          font-family: Microsoft YaHei;
          text-align: left;
          color: #fff;
          font-size: 0.14rem;
          height: 0.32rem;
          border-radius: 0px;
          border: none;
          line-height: normal;
          background: none;
          @include borderColor("op6MainColor");
        }
      }
    }
  }
</style>