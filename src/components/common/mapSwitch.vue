<template>
    <div>
        <div
            class="map-list"
            v-for="(item, i) in mapConfig"
            :key="i"
            :class="{ active: mapActive == i }"
            @click="mapChange(i)"
        >
            {{ item.name }}
        </div>
    </div>
</template>

<script>
// import { mapGetter } from 'vuex';
import { mapState, mapMutations } from "vuex";
export default {
    // props: {
    //     mapActive: {
    //         type: Number,
    //         default: 0
    //     }
    // },
    computed:{
       ...mapState(['mapCfg'])
    },
    watch: {
        '$store.state.mapCfg': {
            handler(nextValue) {
                this.mapActive=nextValue.defaultSrc;
                this.mapConfig = nextValue.mapList;
            },
            deep: true,
        }
       
    },
    data() {
        return {
            mapConfig:{},
            mapActive:2,
        }
    },
    mounted(){
        this.mapConfig = this.mapCfg.mapList;
        this.mapActive = this.mapCfg.defaultSrc;
    },
    methods: {
        mapChange(i) {
            this.mapActive = i;
            this.$emit("mapChange", this.mapCfg, i);
        }
    }
}
</script>

<style lang="scss" scoped>
    .map-list {
        width: 1.4rem;
        height: 0.32rem;
        display: flex;
        justify-content: center;
        color: white;
        align-items: center;
        margin-bottom: 0.08rem;
        background: rgba(5, 29, 40, 1);
        &.active {
            @include fontColor("mainColor");
        }
        cursor: pointer;
    }
</style>