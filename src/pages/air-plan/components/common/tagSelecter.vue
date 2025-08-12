<template>
  <div class="tag-select">
    <div class="btn" v-if="groupData.length == 0">
      <span>{{'暂无标签'}}</span>
      <i class="el-icon-arrow-right icon"></i>
    </div>
    <el-dropdown
      v-else
      placement="bottom-end"
      trigger="click">
        <div class="btn">
          <span>{{groupData[currentTag].name}}</span>
          <i class="el-icon-arrow-right icon"></i>
        </div>
      <el-dropdown-menu class="dropdown-menu" slot="dropdown">
        <el-dropdown-item v-for="(item, i) in groupData" :key="i" @click.native="chooseTag(item, i)">{{item.name}}</el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>
  </div>
</template>

<script>
export default {
  data() {
    return {
      currentTag: 0
    }
  },
  props: {
    groupData: Array,
    defaultTagId: Number,
    reset: Number,
  },
  // async mounted() {
  //   var ele = document.getElementById('btn');
  //   this.width = window.getComputedStyle(ele).width;
  //   console.log(this.width);
  // },
  watch: {
    reset(value) {
      this.currentTag = 0
    },
    defaultTagId(value) {
      setTimeout(() => {
        if (value != null) {
          this.handleCurrentTag(value)
        }
      }, 100);
    },
    groupData(){
      if(this.groupData.length > 0){
        this.handleCurrentTag(this.defaultTagId)
      }
    }
  },
  methods: {
    handleCurrentTag(id){
      this.groupData.forEach((item, i) => {
        if (item.id == id) {
          this.currentTag = i
        }
      })
    },
    // 筛选标签
    chooseTag(value, i) {
      if (this.currentTag == i) return;
      this.currentTag = i;
      this.$emit('click', value)
    },
  },
}
</script>

<style lang="scss" scoped>
  .tag-select {
    display: flex;
    height: 0.4rem;
    padding: 0 0.16rem;
    align-items: center;
    @include borderSolidBottom(1px, "op2MainColor");
    .btn {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      .icon{
        font-size: .2rem;
        @include fontColor("mainColor");
      }
    }
    span {
      cursor: pointer;
      font-size: 0.14rem;
      @include fontColor("mainColor");
      width: 100%;
      padding-left: 20px;
      text-align: center;
    }
    img {
      display: flex;
      width: 20px;
      height: 20px;
      cursor: pointer;
    }
  }
  .el-popper {
    margin-right: -150px!important;
    // margin-right: 0;
    // margin-top: -20px!important;
    /deep/.popper__arrow {
      display: none;
    }
  }
  .el-dropdown {
    width: 100%;
    height: 100%;
    display: flex;
  }
  .el-dropdown-menu {
    width:auto;
    background:rgba(5,29,40,1);
    // border: none;
    max-height: 80vh;
    overflow: auto;
    z-index: 100001 !important;
    @include borderSolid(1px, "op2MainColor");
    
    .el-dropdown-menu__item {
      list-style: none;
      line-height: 36px;
      padding: 0 20px;
      margin: 0;
      font-size: 14px;
      @include fontColor("mainColor");
      cursor: pointer;
      outline: 0;
    }
    .el-dropdown-menu__item:hover {
      @include fontColor("mainColor");
      @include backgroundColor("op1MainColor")
    }
  }
::-webkit-scrollbar{
  width: 2px;
  height: 0px;
}
</style>