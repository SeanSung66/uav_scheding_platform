<template>
    <div
        class="misstion-name-wrap"
    >
        <div
            :class="['misstion-name', { active: edit == true, text: textarea }]"
        >
            <span v-show="!edit" @click.stop="edit = !edit">{{
                inputData == "" ? "请输入内容" : inputData
            }}</span>
            <el-input
                ref="input"
                v-show="edit && !textarea"
                v-model="inputData"
                @input="handleInput"
            ></el-input>
            <el-input
                ref="inputTextarea"
                type="textarea"
                v-show="edit && textarea"
                v-model="inputData"
                resize="none"
                :autosize="{ minRows: 2, maxRows: 2 }"
                @input="handleInput"
            ></el-input>
            <img
                :src="
                    require('../images/' + $store.state.themes + '/' +
                        (this.edit == true ? 'edit' : 'editon') +
                        '.svg')
                "
                class="misstion-w"
                @click.stop="edit = !edit"
            />
        </div>
        <slot></slot>
    </div>
</template>

<script>
export default {
    data() {
        return {
            edit: false,
            inputData: ""
        };
    },
    props: {
        missionName: String,
        textarea: {
            type: Boolean,
            default: false
        }
    },
    model: {
        prop: "missionName",
        event: "change"
    },
    watch: {
        edit(value) {
            if (value) {
                setTimeout(() => {
                    this.textarea
                        ? this.$refs.inputTextarea.select()
                        : this.$refs.input.select();
                }, 100);
            }
        },
        missionName(newVal, oldVal) {
            if (newVal !== this.inputData) {
                this.inputData = newVal;
            }
        }
    },
    mounted() {
        this.inputData = this.missionName;
    },
    methods: {
        handleInput() {
            // this.inputData = this.inputData.replace(
            //     /[^\a-\z\A-\Z0-9\u4E00-\u9FA5]/g,
            //     ""
            // );
            // this.inputData = this.inputData.replace(
            //     /[`~!@#$%^&*()\-+=<>?:"{}|,.\/;'\\[\]·~！@#￥%……&*（）——\-+={}|《》？：“”【】、；‘’，。、]/g,
            //     ""
            // );
            this.$emit("change", this.inputData);
        }
    }
};
</script>

<style lang="scss" scoped>
.misstion-name-wrap {
    @include borderSolidBottom(1px, "op2MainColor");
    @include borderSolidTop(1px, "op2MainColor");
}
.misstion-name {
    display: flex;
    height: 0.4rem;
    cursor: pointer;
    // @include borderSolidBottom(1px, "op2MainColor");
    // @include borderSolidTop(1px, "op2MainColor");
    margin-top: 0.16rem;
    padding: 0 0.16rem;
    justify-content: space-between;
    align-items: center;
    &.active {
        @include borderSolid(1px, "op2MainColor");
    }
    &.text {
        height: 0.64rem;
        margin-top: 0;
        border-top: none;
        span {
            height: 0.42rem;
            margin-top: 0.11rem;
            margin-bottom: 0.11rem;
            overflow: auto;
            font-size: 0.14rem;
        }
    }
    span {
        height: 0.19rem;
        text-align: center;
        font-size: 0.16rem;
        font-family: Microsoft YaHei;
        font-weight: 400;
        line-height: 0.19rem;
        color: rgba(255, 255, 255, 0.8);
        opacity: 1;
    }
    .misstion-w {
        width: 0.16rem;
        height: 0.16rem;
    }
    .set-up {
        width: 50%;
        height: 100%;
        display: flex;
        align-items: center;
        font-size: 0.15rem;
        position: relative;
        color: rgba(255, 255, 255, 0.6);
        font-family: Microsoft YaHei;
        font-weight: 300;
        text-align: center;
        justify-content: center;
        &.active::after {
            content: "";
            position: absolute;
            bottom: 0;
            width: 80%;
            height: 0.02rem;
            @include backgroundColor("mainColor");
        }
        &.active {
            @include fontColor("op8MainColor");
        }
    }
    .switch-btn {
        width: 0.2rem;
        height: 0.2rem;
    }
}
/deep/.el-input__inner {
    text-align: left;
    color: #fff;
    font-size: 0.15rem;
    height: 0.4rem;
    border-radius: 0px;
    border: none;
    line-height: normal;
    background: none;
    @include borderColor("op6MainColor");
}
/deep/.el-textarea {
    height: 0.32rem;
    .el-textarea__inner {
        font-family: Microsoft YaHei;
        text-align: left;
        color: #fff;
        font-size: 0.14rem;
        height: 0.32rem;
        border-radius: 0px;
        border: none;
        line-height: normal;
        background: none;
        @include borderColor("op6MainColor");
    }
}
</style>