<template>
    <div 
        class="stat"
        v-if="!hideList"
    >
        <div class="stat-title">
          <div class="stat-title-text">违建点</div>
          <div 
            @click="minify"
            class="stat-title-minify"
          >
            <img src="../assets/stat-minify.png" />
          </div>
        </div>
        <div class="stat-data">
          <div class="stat-data-title">{{ compareTitle }} 对比结果</div>
          <div class="stat-data-number">
            <div class="stat-data-number-item">
              <div class="stat-data-number-item-name">违建点</div>
              <div class="stat-data-number-item-value">{{ buildList.length }}</div>
            </div>
            <div class="stat-data-number-item">
              <div class="stat-data-number-item-name">违建面积(平方米)</div>
              <div class="stat-data-number-item-value">{{ totalArea }}</div>
            </div>
          </div>
        </div>
        <div v-if="buildList.length" class="stat-list">
          <div
            v-for="(item, index) in buildList"
            :key="item.name"
            :class="['stat-list-item', {'active': active === index}]"
            @click="handleClickBuildItem(item.id)"
          >
              <div class="stat-list-item-title">
                <div>{{ item.name }}</div>
                <img
                  v-if="item.photoUrl"
                  src="../assets/list-img.png"
                />
              </div>
              <div class="stat-list-item-area">
                {{ item.area }}平方米
              </div>
          </div>
        </div>
        <div v-if="buildList.length" class="stat-bottom">
          <div class="stat-bottom-edit" @click="handleOnEditBuild">编辑违建点</div>
          <div class="stat-bottom-report" @click="handleOnReport">导出报告</div>
        </div>
    </div>
    <div 
      v-else
      class="stat-hide"
    >
        <div class="stat-hide-title">
          <div class="stat-hide-title-text">违建点</div>
          <div 
            @click="minify"
            class="stat-hide-title-extend"
          >
          </div>
        </div>
    </div>
</template>

<script>

import { mapGetters, mapMutations } from 'vuex';

export default {
    name: "analysis-stat",
    data() {
        return {
          active: -1,
          hideList: false,
          edit: false
        }
    },
    props:{
      source: Number
    },
    mounted() {
      this.getPointList();
    },
    beforeDestroy() {
      if (!this.edit && !this.buildEdit) { 
        // 进入编辑界面可能是当前组件的下方编辑，也可能是点云列表下方的手动标记
        // 进入非编辑界面，直接删除点,清空全局点列表
        this.$emit("toggleRectEarth", null, "removeAll");
        this.setBuildList([]);
      }
    },
    computed: {
      ...mapGetters([ "buildList", "latestDate", "buildEdit" ]),
      totalArea() {
        const all = this.buildList.reduce((prev, cur)=>prev+Number(cur.area), 0);
        return all.toFixed(2);
      },
      compareTitle() {
        if (this.latestDate) {
          return `${this.latestDate[0].split(",")[2]} & ${this.latestDate[1].split(",")[2]}`;
        } else {
          return "";
        }
      },
      pcFileID() {
        return {
              beforeFileId: this.latestDate[0].split(",")[0],
              afterFileId: this.latestDate[1].split(",")[0],
              beforeTime: this.latestDate[0].split(",")[2],
              latestTime: this.latestDate[1].split(",")[2],
          }
      }
    },
    methods: {
        handleClickBuildItem(id, flyto=true) {
          const item = this.buildList.filter(item1=>item1.id===id)[0];
          const index = this.buildList.indexOf(item);
          if (flyto) {
            this.$emit("toggleRectEarth", id, "flyTo");
          }
          this.active = index;
          this.$emit("setSelectedBuild", index);
        },
        handleOnEditBuild() {
          this.edit = true;
          this.setBuildEdit(true);
        },
        async handleOnReport() {
          try {
            window.location.href = `${this.baseUrl}illegalPoint/export/illegal/point?beforeFileId=${this.pcFileID["beforeFileId"]}&afterFileId=${this.pcFileID["afterFileId"]}`;
          } catch(e) {
            this.$message.error(e);
          }
        },
        minify() {
          //
          this.hideList = !this.hideList;
        },
        // 请求违建点列表
        async getPointList() {
          try {
            const { code, param, msg } = await this.$get("/illegalPoint/illegal/point/list", {...this.pcFileID,
              source: this.source
            }
            );
            if (code === 20000) {
              console.log("param: ", param);
              const { list } = param;
              const build = [];
              list.map(item=>{
                const res = {};
                if (item.longitude !== null && item.latitude !== null) {
                  // ["id", "name", "area", "note", "longitude", "latitude", "photoUrl", "coordinates"].forEach(key=>{
                  //   res[key] = item[key];
                  // });
                  for (let key in item) {
                    res[key] = item[key]
                  }
                  build.push(res);
                }
                return item;
              });
              this.setBuildList(build);
              this.$emit("toggleRectEarth", list);
            } else {
              this.$message.error(msg);
            }
          } catch(e) {
            this.$message.error(e);
          }
        },
        async photoMatch() {
          //
          // // 5米经度的差值为 delatLng = 5 / 111194.926644558737
          // console.log(5 / 111194.926644558737);
          // // 5米维度差值为 (lat=23.3456) deltaLat = 5 / (111194.926644 * Math.cos(lat/180*Math.PI))
          // console.log(5 / (111194.926644 * Math.cos(23.3456/180*Math.PI)));
          const item = this.buildList[this.active];
          if (item) {
            const fd = {
              latitude: item.latitude,
              longitude: item.longitude,
              range: 50,
              id: item.id
            }
            this.loading = true;
            try {
              const { code, msg, param } = await this.$get("/illegalPoint/get/range/photo", fd);
              this.loading = false;
              if (code===20000) {
                const { photoUrl } = param;
                // console.log("photoUrl: ", photoUrl);
                if (photoUrl) {
                  this.$message.success("已匹配到照片，已自动保存");
                  item.photoUrl = photoUrl;
                } else {
                  this.$message.warning("未匹配到照片");
                }
              } else {
                this.$message.error(msg);
              }
            } catch(e) {
              this.$message.error(e);
              this.loading = false;
            }
            // console.log(item);
          } else {
            this.$message.warning("请先保存违建点");
          }
        },
        ...mapMutations([ "setBuildEdit", "setBuildList" ])
    }
}
</script>

<style lang="scss" scoped>
.stat {
    position: absolute;
    top: .33rem;
    right: .36rem;
    width: 3.5rem;
    // height: 6.44rem;
    background: rgba(5, 29, 40, 0.8);
    // border: 1px #f00 solid;
    &-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 .1rem;
      height: .4rem;
      @include borderSolidBottom(1px, "op2MainColor");
      &-text {
        font-size: 14px;
        font-family: Microsoft YaHei;
        font-weight: 400;
        line-height: .32rem;
        @include fontColor("mainColor");
      }
      &-minify {
        cursor: pointer;
      }
    }
    &-data {
      height: 1.24rem;
      &-title {
        height: .4rem;
        text-align: center;
        line-height: .4rem;
        font-size: .16rem;
        font-family: Microsoft YaHei;
        font-weight: 300;
        color: rgba(255, 255, 255, 0.6);
      }
      &-number {
        display: flex;
        align-items: center;
        justify-content: space-around;
        padding-right: .2rem;
        &-item {
          width: 1.84rem;
          height: .76rem;
          &-name {
            height: .36rem;
            line-height: .36rem;
            text-align: center;
            font-size: .16rem;
            font-family: Microsoft YaHei;
            font-weight: 400;
            color: #FFFFFF;
          }
          &-value {
            height: .4rem;
            // line-height: .4rem;
            text-align: center;
            font-size: .24rem;
            font-family: Microsoft YaHei;
            font-weight: 400;
            color: #FFFFFF;
          }
        }
      }
    }
    &-list {
      box-sizing: border-box;
      height: 4.16rem;
      overflow-y: auto;
      @include borderSolidBottom(1px, "op2MainColor");
      @include borderSolidTop(1px, "op2MainColor");
      .active {
        @include backgroundColor("op2MainColor");
      }
      padding: .08rem 0;
      &-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: .24rem;
        padding: .05rem;
        color: #fff;
        cursor: pointer;
        &-title {
          // line-height: .24rem;
          display: flex;
          align-items: center;
          padding-left: .1rem;
          font-size: .14rem;
          img {
            margin-left: .1rem;
          }
        }
        &-area {
          padding-right: .1rem;
        }
      }
    }
    &-bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 .1rem;
      height: .64rem;
      &-edit {
        height: .32rem;
        width: 1.56rem;
        @include borderSolid(1px, "op6MainColor");
        @include fontColor("mainColor");
        font-size: .14rem;
        line-height: .32rem;
        text-align: center;
        cursor: pointer;
      }
      &-report {
        height: .32rem;
        width: 1.56rem;
        @include borderSolid(1px, "op6MainColor");
        color: #000;
        font-size: .14rem;
        @include backgroundColor("mainColor");
        border-radius: 4px;
        line-height: .32rem;
        cursor: pointer;
        text-align: center;
      }
    }
}
.stat-hide {
    position: absolute;
    top: .33rem;
    right: .36rem;
    width: 1.5rem;
    // height: 6.44rem;
    background: rgba(5, 29, 40, 0.8);
    // border: 1px #f00 solid;
    &-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 .1rem;
      height: .4rem;
      @include borderSolidBottom(1px, "op2MainColor");
      &-text {
        font-size: 14px;
        font-family: Microsoft YaHei;
        font-weight: 400;
        line-height: .32rem;
        @include fontColor("mainColor");
      }
      &-extend {
        cursor: pointer;
        width: .14rem;
        height: .14rem;
        @include borderSolid(1px, "mainColor");
      }
    }
}
</style>