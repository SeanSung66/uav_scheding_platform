<template>
  <InfoWrap>
    <ContentWrap
      height="100%"
      ref="wrap"
    >
      <HeaderWrap>
        <div class="nest-title">
          {{ nestDesc.nestName }}
          <img
            v-if="nestDesc.maintenanceState == 1"
            class="nest-fix"
            src="../../image/icon_fixing.png"
            alt="维修中"
          >
        </div>
      </HeaderWrap>
      <div class="dcdm-info_station_status">
        <DispatchMainLeftInfoStatusLink :stationLinkStatusMap="stationLinkStatusMap" />
        <DispatchMainLeftInfoStatusOpearte
          :batteryList="batteryList"
          :nestDynamicState="nestDynamicState"
          :stationRelatedStatusMap="stationRelatedStatusMap"
          :nestExecutingState="nestExecutingState"
          :nestId="nestDesc.id"
        />
      </div>
    </ContentWrap>
  </InfoWrap>
</template>

<script>
import HeaderWrap from "./common/HeaderWrap";
import ContentWrap from "./common/ContentWrap";
import InfoWrap from "./common/InfoWrap";
import DispatchMainLeftInfoStatusLink from "./DispatchMainLeftInfo/DispatchMainLeftInfoStatusLink.vue";
import DispatchMainLeftInfoStatusOpearte from "./DispatchMainLeftInfo/DispatchMainLeftInfoStatusOpearte";

export default {
  props: {
    nestDesc: {
      type: Object,
      default: () => {}
    },
    nestDynamicState: {
      type: Object,
      default: () => {}
    },
    batteryList: {
      type: Array,
      default: () => []
    },
    stationLinkStatusMap: {
      type: Array,
      default: () => []
    },
    stationRelatedStatusMap: {
      type: Array,
      default: () => []
    },
    nestExecutingState: {
      type: Object,
      default: () => {}
    }
  },
  components: {
    HeaderWrap,
    ContentWrap,
    InfoWrap,
    DispatchMainLeftInfoStatusLink,
    DispatchMainLeftInfoStatusOpearte
  },
  computed: {
    nestType() {
      return Number(this.$route.query.type);
    }
  },
  mounted(){
    console.log('stationLinkStatusMap',this.stationLinkStatusMap);
  },
  watch: {
    nestDesc() {
      this.getSecuringStatus();
    }
  },
  methods: {
    getSecuringStatus() {
      this.$get(
        `maintenance/get/nest/maintenance/state/${this.nestDesc.id}`
      ).then(({ code, param }) => {
        if (code == 20000) {
          this.state = Boolean(Number(param.state));
        } else {
          this.$message.error("查询维保状态失败");
        }
      });
    },
  }
};
</script>

<style lang="scss" scoped>
@import "../../base.scss";

.dcdm-info_header_mission {
  display: flex;
  justify-content: space-between;
  padding: 0 pxToRem(10px);
  align-items: center;
  &_unfold {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    height: pxToRem(24px);
    width: pxToRem(104px);
    background: rgba(5, 29, 40, 0.6);
    clip-path: polygon(100% 0, 100% 70%, 92% 100%, 0 100%, 0 0);
    > i {
      // @include baseIconImage(-1024px, -32px);
      @include baseIconImage(-992px, -32px);
      margin-right: pxToRem(12px);
      @include baseIconStyle(16px, 16px);
      cursor: pointer;
    }
  }
}
.nest-title {
  display: flex;
  align-items: center;
  justify-content: center;
  .nest-fix {
    width: 12px;
    margin-left: 3px;
  }
}
</style>