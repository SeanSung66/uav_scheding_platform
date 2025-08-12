const planTypeOptions = [{
  value: 1,
  label: '周期计划'
}, {
  value: 0,
  label: '定期计划'
}]

const planModelOptions = [{
  value: 'day',
  label: '天'
}, {
  value: 'week',
  label: '周'
},{
  value: 'month',
  label: '月'
}]

const intervalTimeOptions = [{
  value: 1,
  label: 1
},{
  value: 2,
  label: 2
},{
  value: 3,
  label: 3
},{
  value: 4,
  label: 4
},{
  value: 5,
  label: 5
},{
  value: 6,
  label: 6
},{
  value: 7,
  label: 7
}]

const weekOptions = [{
  value: '周一',
  label: '周一'
},{
  value: '周二',
  label: '周二'
},{
  value: '周三',
  label: '周三'
},{
  value: '周四',
  label: '周四'
},{
  value: '周五',
  label: '周五'
},{
  value: '周六',
  label: '周六'
},{
  value: '周日',
  label: '周日'
}]
export { planTypeOptions, planModelOptions, intervalTimeOptions, weekOptions }