<template>
    <div v-if="allInfo.length">
        <div class="info" v-for="(boxData, index) in allInfo" :key="index">
            <div class="info-title">{{boxData.title}}</div>
            <div class="info-content" v-if="boxData.editable">
                <div class="info-content-item">
                    <BasicForm ref="basicForm" :formData="boxData.formData" :formBasicInfo="boxData.formBasicInfo" :showBtn="index === allInfo.length-1" @save="save">
                        <template v-slot:footer>
                            <div class="btn" v-if="index === allInfo.length-1" align="right" style="margin-top:10px">
                                <el-button plain @click="reset">重置</el-button>
                                <el-button class="save" plain @click="save">保存</el-button>
                            </div> 
                        </template>
                    </BasicForm>
                </div>
            </div>
            <div :class="['info-content', boxData.boxStyle]" v-if="!boxData.editable && boxData.info && boxData.info.length">
                <div class="info-content-item" v-for="(item, i) in boxData.info" :key="i" :style="{width: boxData.columsWidth}">
                    <div class="label">{{item.label}}</div>
                    <div class="value">{{item.value}}</div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import BasicForm from './BasicForm'
export default {
    props: {
        allInfo: {
            type: Array,
            default: function() {
                return []
            }
        }
    },
    data() {
        return {
            deviceStatus: 'xxxxx',
        }
    },
    components: { BasicForm },
    mounted() {},
    methods: {
        save() {
            let flag = 0
            this.$refs.basicForm.forEach(item => {
                item.$refs.form.validate(valid => {
                    if (valid) {
                        flag += 1
                    } else {
                        return false
                    }
                })
            })
            // 验证都通过再发请求
            if (flag === this.$refs.basicForm.length) {
                const formData = Object.assign(this.allInfo[0].formData, this.allInfo[1].formData)
                this.$emit('save', formData)
            }
        },
        reset() {
            this.$confirm("确认重置?", "提示", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning",
                closeOnClickModal: true,
                customClass: 'customMesgBox'
            })
            .then(() => {
                this.$emit('reset')
            })
            .catch(() => {});
        },
    }
}
</script>

<style lang="scss" scoped>
.info {
    margin-top: 0.31rem;
    &-title {
        padding-bottom: 0.22rem;
        @include borderSolidBottom(1px, "op2MainColor");
        font-size:0.18rem;
        font-weight:400;
        line-height:0.24rem;
    }
    &-content {
        margin-top: 0.24rem;
            // display: flex;
        &-item {
            display: inline-block;
            margin-bottom: 0.2rem;
            font-size:0.14rem;
            font-weight:300;
            line-height:0.19rem;
            .label, .value {
                display: inline-block;
            }
            &:last-child {
                margin-bottom: 0rem;
            }
        }
    }
}
</style>