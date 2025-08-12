<template>
  <div class="orthoimage">
      <CommonSearch />
      <CommonOperate />
      <div class="content">
          <CommonDataContent />
      </div>
  </div>
</template>

<script>
import CommonSearch from "./common/CommonSearch";
import CommonOperate from "./common/CommonOperate";
import CommonDataContent from "./common/CommonDataContent";

export default {
    components: {
        CommonSearch,
        CommonOperate,
        CommonDataContent
    }
}
</script>

<style lang="scss">
.orthoimage {
    height: 100%;
    padding: 0.16rem;
    background-color: #051d28;
}
</style>