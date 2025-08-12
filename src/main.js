import Vue from 'vue'
import axios from 'axios';
import VueAxios from 'vue-axios';
import App from './App.vue';
import router from './router';
import store from './store';
import Viewer from 'v-viewer'
import 'viewerjs/dist/viewer.css'
import env from './env';
import animated from 'animate.css';
import echarts from 'echarts';
import {
	post,
	get,
	isAuth,
	tabIsAuth,
	isOperation
} from "./env"
import { Button, Message, Input, MessageBox } from 'element-ui';
import 'element-ui/lib/theme-chalk/index.css';
import CollapseTransition from 'element-ui/lib/transitions/collapse-transition';
import ElementUI from 'element-ui';
import VideoPlayer from 'vue-video-player'
import Moment from 'moment'
// var Cesium = require('cesium/Cesium');
// var widgets = require('cesium/Widgets/widgets.css');
// Vue.prototype.Cesium = Cesium;
// Vue.prototype.widgets = widgets;
require('video.js/dist/video-js.css')
require('vue-video-player/src/custom-theme.css')

Vue.use(VideoPlayer)
Vue.use(ElementUI);
Vue.use(Viewer, {
	defaultOptions: {
	  zIndex: 999999,
	  toolbar: false,
		// navbar:false,
	  title: false
	},
	ready: function (e) {
	  console.log(e.type);
	},
	show: function (e) {
	  console.log(e.type);
	},
	hide: function (e) {
	  console.log(e.type)
	}
  })
Vue.component(CollapseTransition.name, CollapseTransition)
Vue.prototype.$echarts = echarts;
Vue.prototype.$isAuth = isAuth;
Vue.prototype.$tabIsAuth = tabIsAuth;
Vue.prototype.$isOperation = isOperation;
// ui组件使用Vue.use引入
Vue.use(Button);
Vue.use(Input);
Vue.use(animated)
// message方法绑定到vue原型上
Vue.prototype.$message = Message;
Vue.prototype.$confirmBox = MessageBox.confirm;

// 动态进入mockjs数据
const mock = true;
if (mock) {
	require('./mock/api');  // import是编译阶段引入，而require是执行阶段引入
}
Vue.prototype.$moment = Moment
Vue.prototype.wsBaseUrl = env.wsBaseUrl;
Vue.prototype.baseUrl = env.baseUrl;
Vue.prototype.wsProtocol = env.wsProtocol;
axios.defaults.baseURL = env.baseUrl;
Vue.prototype.$get = get;
Vue.prototype.$post = post;
window.axiosCancel = []  // 全局定义一个存放取消请求的标识
// 将cancel,挂载到vue原型上
Vue.prototype.$cancel = function(key){
	// key为对应的请求key
	// 获取缓存的 请求取消标识 数组，取消所有关联的请求
	let cancelArr = window.axiosCancel
  cancelArr.forEach((ele, index) => {
		if(key){
			if(ele.key === key){
				ele.cancel("取消了请求")  // 在失败函数中返回这里自定义的错误信息
				delete window.axiosCancel[index]
			}
		} else {
			ele.cancel("取消了请求")  // 在失败函数中返回这里自定义的错误信息
			delete window.axiosCancel[index]
		}
  })
}
// axios.defaults.timeout = 8000;  // 超时时间
axios.defaults.headers.post['Content-Type'] = 'application/x-www-form-urlencoded'
axios.interceptors.request.use(function (config) {
	// 每次请求时会从localStorage中获取token
	let token = sessionStorage.getItem("token")
	if (token && config.url !== 'sys/login') {
		config.headers['Authorization'] = token
	}
	//删除pending中的请求
  config.cancelToken = new axios.CancelToken(cancel=>{
    window.axiosCancel.push({
			key: config.data && config.data.key ? config.data.key : undefined,
      cancel
    })
  })
	return config
}, function (error) {
	console.log(error, 'axios请求出错')
	return Promise.reject(error)
})
axios.interceptors.response.use(function (response) {
	let res = response.data
	if (res.code === 40100) {
		localStorage.removeItem("token")
		localStorage.removeItem('phone')
		localStorage.removeItem('role')
		localStorage.removeItem("auth")
		localStorage.removeItem("sysFunction")
		localStorage.removeItem("subMenuAuth")
		localStorage.removeItem("audioSettings")
		router.currentRoute.path !== '/login' && router.replace({
			path: 'login',
			query: { redirect: router.currentRoute.fullPath }
		})
	}
	return res;
}, (error) => {
	return Promise.reject(error);
});

Vue.use(VueAxios, axios);
Vue.config.productionTip = false

new Vue({
	router,
	store,
	render: h => h(App)
}).$mount('#app')
