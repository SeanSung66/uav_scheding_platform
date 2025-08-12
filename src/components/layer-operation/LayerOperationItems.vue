<template>
    <div>
        <!-- 引入测量工具 -->
        <div class="measure-tools">
            <MeasureTools
                :viewerStr="'viewer'"
                @measureType="handleMeasureType"
            >

            </MeasureTools>
        </div>
        <!--引入绘制工具 -->
        <div class="mapping-tools">
          <MappingTools
              :viewerStr="'viewer'"
              @mappingState="handleMappingState"
          >

          </MappingTools>
        </div>
        <ul class="layer-operation-items">
            <li
                v-for="(item, i) in layerOperationItems"
                :key="i"
                :style="{
                    'background-color':
                        item.type === 'aricraft' && item.isToogle
                            ? 'rgba(14, 228, 199, 1)'
                            : 'rgba(0, 0, 0, 0.6)',
                }"
                class="layer-operation-items-config"
                @click="handleLayerOperationClick(item.type, item.isToogle, i, item)"
            >
                <img
                    v-if="item.type === 'config'"
                    :src="!item.isToogle ? item.icon.defaluts.src : item.icon.toggle.src"
                    alt=""
                />
                <img
                    v-else-if="item.icon.type === 'img'"
                    :src="!item.isToogle ? item.icon.defaluts : item.icon.toggle"
                    alt=""
                />
                <span v-else>{{
                    !item.isToogle ? item.icon.defaluts : item.icon.toggle
                }}</span>
            </li>
        </ul>
    </div>

</template>

<script>
import MeasureTools from "@/components/common/measureTools";
import MappingTools from "@/components/common/mappingTools";
export default {
    name: "LayerOperationItems",
    components:{
        MeasureTools,
        MappingTools,
    },
    props: {
        layerOperationItems: {
            type: Array,
            required: true,
            default: () => []
        }
    },
    data() {
        return {
          measureType: null,
          mappingState: false,
        };
    },
    watch: {
      usingTools(val) {
        this.$emit('toolState', val)
      }
    },
    computed: {
      usingTools() {
        let val = this.mappingState || this.measureType !== null
        return val
      }
    },
    methods: {
        handleLayerOperationClick(operationType, operationToogle, i, item) {
            this.$emit("handle-layer-operation-click", { operationType, operationToogle, i, item });
        },
        handleMeasureType(type) {
          this.measureType = type;
        },
        handleMappingState(state) {
          this.mappingState = state;
        },
    }
};
</script>

<style lang="scss" scoped>
.layer-operation-items {
    // position: fixed;
    // right: 0.3rem;
    // bottom: 0.2rem;
    cursor: pointer;
    z-index: 9999;
    &-config {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 0.4rem;
        width: 0.4rem;
        margin-top: 0.2rem;
        border-radius: 4px;
        @include borderSolid(1px, "op5MainColor");
        background-color: rgba($color: #000000, $alpha: 0.6);
        @include fontColor("mainColor");
    }
}
.measure-tools{
    background-color: rgba($color: #000000, $alpha: 0.6);
    width:.41rem;
    border-radius:4px;
}
.mapping-tools{
    margin-top:0.2rem;
    background-color: rgba($color: #000000, $alpha: 0.6);
}
</style>
