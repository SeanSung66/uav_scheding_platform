<template>
  <div class="module-select" @click="selectShow = !selectShow">
    {{ selectTypeName }}
    <div class="select-triangle">
      <img :src="require('../../analyse-center/image/'+$store.state.themes+'/small_triangle.png')" alt="" />
    </div>
    <div
      class="select-content"
      @click.stop
      :class="{ 'select-show': selectShow }"
      :style="{ height: `${btnData.length * 0.5}rem` }"
    >
      <div
        class="select-item"
        :class="{ 'select-active': item.typeName == selectTypeName }"
        v-for="(item, index) in btnData"
        :key="index"
        @click="selectItem(item)"
      >
        {{ item.typeName }}
      </div>
    </div>
  </div>
</template>

<script>
import {
  permissionsMenu,
  getCurrentTab,
  getOrderMenuList
} from "../../analyse-center/permissions";
export default {
  data() {
    return {
      selectShow: true,
      btnData: [],
      selectTypeName: "", // 当前选中的类型名称
    };
  },
  async mounted() {
    await this.$get(`/sysUnitFunction/listUnitFunctionByUnitId/${localStorage.getItem('unit') == 'null' ? -1 : localStorage.getItem('unit')}`).then(
      (res) => {
        if (res.code == 20000) {
          this.btnData = res.param.list;
          //  数据改造
          let newArr = [];
          for (let i = 0; i < this.btnData.length; i++) {
            if (
              this.btnData[i].parentName &&
              this.btnData[i].parentName == "分析中台"
            ) {
              let permissionsList = [];
              this.btnData[i].sysFunctionEntities.forEach((item) => {
                if (item.active) {
                  let btnObj = this.findItem({ key: "name", val: item.name });
                  permissionsList.push({
                    ...item,
                    ...btnObj,
                  });
                }
              });
              // console.log(permissionsList);
              if (permissionsList.length) {
                newArr.push({
                  typeName: this.btnData[i].typeName,
                  sysFunctionEntities: permissionsList,
                });
              }
            }
          }
          // 按照固定顺序排序
          let orderList = getOrderMenuList(newArr)
          this.btnData = orderList;
          
          // let { typeName } = this.$route.params
          let typeName = this.$route.params.typeName || sessionStorage.getItem('typeName');
          console.log(typeName)
          if(typeName){
            this.btnData.forEach(item=>{
              if(item.typeName == typeName){
                this.selectTypeName = item.typeName;
                this.tabList = item.sysFunctionEntities;
              }
            })
          }else{
            this.selectTypeName = this.btnData[0].typeName;
            this.tabList = this.btnData[0].sysFunctionEntities;

          }
          this.$emit('selectTypeItem',this.tabList,this.selectTypeName)
        }
      }
    );
  },
  methods: {
    // 下拉选择
    selectItem(item) {
      this.btnData.forEach((t, i) => {
        if (t.typeName == item.typeName) {
          this.selectShow = true;
          this.selectTypeName = item.typeName;
          this.tabList = this.btnData[i].sysFunctionEntities;
          this.$emit('selectTypeItem',this.tabList,this.selectTypeName)
        }
      });
    },
    // 匹配按钮
    findItem(obj) {
      for (let i = 0; i < permissionsMenu.length; i++) {
        let item = permissionsMenu[i];
        if (String(item[obj.key]) === String(obj.val)) {
          return item;
        }
      }
      return null;
    },
  },
};
</script>

<style lang="scss" scoped>
.module-select {
  width: 3.58rem;
  height: 0.48rem;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 0.18rem;
  color: #fff;
  @include bgUrl("../images/", "/industry_select_bg.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  cursor: pointer;
  .select-triangle {
    width: 0.16rem;
    height: 0.16rem;
    position: absolute;
    right: 0.38rem;
    top: 50%;
    transform: translateY(-50%);
    background: rgba(16, 255, 242, 0.2);
    @include borderSolid(0.01rem, "op6MainColor");
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .select-content {
    width: 86%;
    padding: 5px;
    // height: 2.5rem;
    position: absolute;
    top: 0.75rem;
    left: 50%;
    transform: translateX(-50%);
    box-sizing: border-box;
    // background: url("../../analyse-center/image/select_center.png");
    // background-size: 100% 100%;
    background-color: rgba(5, 29, 40, 0.6);
    @include borderSolid(0.01rem, "op6MainColor");
    transition: all 0.2s;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    z-index: 3;
    .select-item {
      width: 100%;
      height: 0.4rem;
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      // margin: .08rem 0;
      z-index: 2;
      &:hover {
        @include backgroundColor("op2MainColor");
      }
    }
    .select-active {
      @include backgroundColor("op2MainColor");
    }
    img {
      width: 100%;
    }
    .select-top-bg,
    .select-bottom-bg {
      position: absolute;
      top: -0.2rem;
      left: 0;
    }
    .select-bottom-bg {
      top: auto;
      bottom: -0.2rem;
    }
  }
  .select-show {
    height: 0 !important;
    overflow: hidden;
    display: none;
  }
}
</style>