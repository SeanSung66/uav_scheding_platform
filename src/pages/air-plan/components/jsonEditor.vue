<template>
  <div class="json-editor">
    <textarea ref="textarea" />
  </div>
</template>
 
<script>
import CodeMirror from "codemirror";
import "codemirror/addon/lint/lint.css";
import "codemirror/addon/fold/foldgutter.css";
import "codemirror/lib/codemirror.css";
import "codemirror/theme/rubyblue.css";
import "codemirror/addon/fold/foldcode.js";
import "codemirror/addon/fold/foldgutter.js";
import "codemirror/addon/fold/brace-fold.js";
import "codemirror/addon/fold/comment-fold.js";
import "codemirror/mode/javascript/javascript";
import "codemirror/addon/lint/lint";
import "codemirror/addon/lint/json-lint";

require("script-loader!jsonlint");

export default {
	name: "JsonEditor",
	/* eslint-disable vue/require-prop-types */
	props: {
		value: {
			type: Object,
			default() {
				return {
          json: '暂无json数据'
        };
			},
		},
		// 是否只读，默认否
		readOnly: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
      jsonEditor: false,
      options: {
	      lineNumbers: true,
				mode: "application/json",
				gutters: ["CodeMirror-lint-markers", "CodeMirror-linenumbers", "CodeMirror-foldgutter"],
        theme: "rubyblue",
        lineWrapping: true,
        foldGutter: true,
        matchBrackets: true,
        lint: true,
        indentUnit: 2,
        tabSize: 2,
        smartIndent: true
      }
		};
	},
	watch: {
		value(value) {
			const editorValue = this.jsonEditor.getValue();
			if (value !== editorValue) {
				this.jsonEditor.setValue(JSON.stringify(this.value, null, 2));
			}
    },
    readOnly(value) {
		  this.jsonEditor.setOption("readOnly", value);
    }
	},
	mounted() {
		this.initJsonEditor();
		this.jsonEditor.setOption("readOnly", this.readOnly);
	},
	methods: {
		// 初始化jsonEditor
		initJsonEditor() {
			this.jsonEditor = CodeMirror.fromTextArea(this.$refs.textarea, this.options);
			this.jsonEditor.setValue(JSON.stringify(this.value, null, 2));
			this.jsonEditor.on("change", cm => {
				this.$emit("changed", cm.getValue());
				this.$emit("input", cm.getValue());
			});
		},
		// 获取json
		getValue() {
			return this.jsonEditor.getValue();
		},
	},
};
</script>
 
<style lang="scss">
::-webkit-scrollbar {display:none}
.json-editor {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  position: relative;
  font-size: 14px;
  border-radius: 2px;
  // border: 1px solid #ddd;
  .CodeMirror {
    height: 100%;
    background: rgba(255, 255, 255, 0.1);
    .CodeMirror-line {
      line-height: 1.5;
    }
  }
  .CodeMirror-scroll {
    color: cadetblue;
  }
 
  .CodeMirror-gutters {
    border-right: 0;
    .CodeMirror-lint-markers {
      background: rgba(255, 255, 255, 0.1);
    }
    .CodeMirror-linenumbers {
      // height: 21px;
      line-height: 21px;
      color: rgba(218, 211, 211, 0.7);
    }
    .CodeMirror-foldgutter {
      background: rgba(255, 255, 255, 0.05);
    }
  }
  .CodeMirror-guttermarker-subtle {
    color: rgb(148, 201, 226);
  }
  .CodeMirror-foldmarker {
    color: rgb(74, 102, 114);
    text-shadow: none;
  }
  span.cm-string {
    color: #f08047;
  }
}
</style>