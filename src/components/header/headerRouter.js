export const headerRouter = [
    {
        name: "指挥调度",
        to: "/home-page",
        menuPos: "left",
        show:true
    },
    {
        name: "调度中台",
        to: "/control-center",
        menuPos: "left",
        show:true
    },
    {
        name: "航线规划",
        to: "/air-plan",
        childTo: "/misstion-contrl",
        menuPos: "left",
        show:true
    },
    {
        name: "数据管理",
        to: "/data-manage",
        menuPos: "left",
        show:true
    },
    {
        name: "分析应用",
        to: "/abnormal-find",
        menuPos: "right",
        show:true
    },
    {
        name: "终端管理",
        to: "/device-manage",
        childTo: "/device-editable",
        menuPos: "right",
        show:true
    },
    {
        name: "系统设置",
        to: "/system-setup",
        menuPos: "right",
        show:true
    },
    // {
    //     name: "数据管理",
    //     to: "/data-manage",
    //     menuPos: "right",
    //     show:true
    // },
    // {
    //     name: "分析中台",
    //     to: "/analyse-center",
    //     menuPos: "right",
    //     show:true
    // },
];
