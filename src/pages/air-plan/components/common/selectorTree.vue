<template>
    <div class="id-label">
        <span class="no-tag" v-if="!tags.length" @click="handleshowType">{{selectorTreeTitle}}</span>
        <div class="tag-list" v-else>
          <el-tag
            v-for="tag in tags"
            :key="tag.name"
            closable
            @close="handleCloseTag(tag)"
            :type="tag.type">
            {{tag.name}}
          </el-tag>
        </div>
        <div class="showType" @click="handleshowType" :title="'展开识别类型'"></div>
        <div class="type-tree" v-show="showType">
          <div class="tree-content">
            <el-tree
              :data="typeTreeData"
              show-checkbox
              default-expand-all
              node-key="id"
              ref="tree"
              :highlight-current="false"
              :props="defaultProps"
              @check="handleCheckNode"
              @node-click="handleClickNode"
            >
            </el-tree>
          </div>
        </div>
    </div>
</template>

<script>
export default {
    data() {
        return {
            showType: false,
            defaultProps: {
                children: 'children',
                label: 'label'
            },
        }
    },
    props: {
        tags: {
            type: Array,
            default: () => []
        },
        typeTreeData: {
            type: Array,
            default: () => []
        },
        selectorTreeTitle:{
            type: String,
            default:'无识别类型'
        }
    },
    methods: {
        handleCloseTag(tag) {
            const idx = this.tags.map(item=>item.name).indexOf(tag.name);
            this.tags.splice(idx, 1);
            let treeChecked = [];
            this.$refs.tree.getCheckedKeys().forEach(item=>{
                if (item !== tag.id) {
                treeChecked.push(item);
                }
            });
            this.$refs.tree.setCheckedKeys(treeChecked);
        },
        handleshowType() {
            this.showType = !this.showType;
        },
        handleClickNode() {
            this.$refs.tree.setCurrentKey(null);
        },
        handleCheckNode(p1, p2) {
            // console.log(p1, p2, p3, p4);
            const isCheck = p2.checkedNodes.includes(p1);
            let settleList = p1.children || [p1];
            // console.log(settleList);
            settleList.forEach(item=>{
                const tag = {
                    name: item.label,
                    id: item.id
                };
                if (isCheck) {
                    if (this.tags.filter(item=>item.id===tag.id).length === 0) {
                        this.tags.push(tag);
                    }
                } else {
                    this.handleCloseTag(tag);
                }
            });
        },
        loadDefaultTags(typeList) {
            const treeCheckedDefault = [];
            // console.log("typelist: ", typeList);
            this.typeTreeData.forEach(item=>{
            if (typeList.includes(item.id)) {
                this.tags.push({
                  name: item.label,
                  id: item.id
                });
                treeCheckedDefault.push(item.id);
            }
            });
            this.treeCheckedDefault = treeCheckedDefault;
            this.$refs.tree.setCheckedKeys(treeCheckedDefault);
        }
    }
};
</script>

<style lang="scss" scoped>
.id-label {
    position: relative;
    // height: .4rem;
    @include borderSolidTop(1px, "op2MainColor");
    @include borderSolidBottom(1px, "op2MainColor");
    font-size: .15rem;
    line-height: .4rem;
    .tag-list {
      max-height: .4rem;
      overflow-y: auto;
      &::-webkit-scrollbar {
        /*滚动条整体样式*/
        // display: block;
        width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
        height: 40px;
      }
      &::-webkit-scrollbar-thumb {
        /*滚动条里面小方块*/
        border-radius: 10px;
        background: rgba(90, 129, 139, 0.4);
      }
      &::-webkit-scrollbar-track {
        /*滚动条里面轨道*/
        opacity: 0.6;
      }
    }
    .no-tag {
      padding-left: 40%;
      cursor: pointer;
    }
    .el-tag {
      height: .25rem;
      line-height: .25rem;
      background: transparent;
      @include borderSolid(1px, "op7MainColor");
      border-radius: 1px;
      margin: 0 .05rem 0 .05rem;
      @include backgroundColor("op2MainColor");
      color: #fff;
    }
    .el-tag__close {
      @include fontColor("op8MainColor");
      background: rgba(0, 0, 0, 0); 
    }
    .showType {
      position: absolute;
      right: .15rem;
      top: .15rem;
      width: .1rem;
      height: .1rem;
      @include borderSolidTop(1px, "op7MainColor");
      @include borderSolidRight(1px, "op7MainColor");
      transform: rotate(45deg);
      cursor: pointer;
    }
    .type-tree {
      position: absolute;
      top: 0;
      left: 4.5rem;
      width: 1.6rem;
      background: rgba(5, 29, 40, 0.8);
      padding: .1rem 0;
      .tree-content {
        // height: 2.4rem;
        max-height: 2.4rem;
        overflow-y: scroll;
        &::-webkit-scrollbar {
          /*滚动条整体样式*/
          // display: block;
          width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
          height: 40px;
        }
        &::-webkit-scrollbar-thumb {
          /*滚动条里面小方块*/
          border-radius: 10px;
          background: rgba(90, 129, 139, 0.4);
        }
        &::-webkit-scrollbar-track {
          /*滚动条里面轨道*/
          opacity: 0.6;
        }
        /deep/ .el-tree {
          background: transparent;
          color: #fff;
          
          .el-tree-node__content {
            // margin-bottom: .06rem;
            &:hover {
              background: transparent;
              // .el-tree-node__label {
              //   // height: 0.2rem;
              //   background: rgba(90, 129, 139, 0);
              // }
            }
          }
          .el-checkbox__inner {
            background-color: transparent;
          }
          .is-focusable {
            background: transparent;
          }
          .el-checkbox__inner {
            @include borderColor("mainColor");
            background-color: transparent;
          }
          .el-tree-node:focus > .el-tree-node__content {
            background: none;
          }
        }
      }
    }
}
</style>