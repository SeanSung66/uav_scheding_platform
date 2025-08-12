<template>
    <CommonLive live-type="mini" />
</template>

<script>
import CommonLive from "@/components/common-live";
export default {
    name: "control-mini-live",
    components: {
        CommonLive
    }
};
</script>

<style lang="scss" scoped>
/deep/.el-message-box__message p {
    color: white;
}
</style>