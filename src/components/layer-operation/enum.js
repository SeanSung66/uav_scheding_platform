const SCREENAGE = 0;
const TERRAIN = 1;
const MODAL = 2;
const OTHER = 3;

const LAYER_CONFIG = {
    live: {
        manage: [
            { label: "影像", type: SCREENAGE },
            { label: "地形", type: TERRAIN },
            { label: "模型", type: MODAL },
            { label: "航线", type: OTHER },
            { label: "矢量", type: OTHER },
        ],
        operateion: [
            {
                isToogle: false,
                type: "transform",
                icon: {
                    type: "text",
                    defaluts: "2D",
                    toggle: "3D",
                },
            },
            {
                isToogle: false,
                type: "manage",
                icon: {
                    type: "img",
                    defaluts: require(`./images/${localStorage.getItem('themes')}/operate_manage_layer_icon.svg`),
                    toggle: require(`./images/${localStorage.getItem('themes')}/operate_manage_layer_icon.svg`),
                },
            },
        ],
    },
    defaults: {
        manage: [
            { label: "影像", type: SCREENAGE },
            { label: "地形", type: TERRAIN },
            { label: "模型", type: MODAL },
            { label: "航线", type: OTHER },
            { label: "矢量", type: OTHER },
        ],
        operateion: [
            // {
            //     isToogle: false,
            //     isShow: true,
            //     type: "aricraft",
            //     icon: {
            //         type: "img",
            //         defaluts: require(`./images/${localStorage.getItem('themes')}/operate_hide_aircraft_icon.svg`),
            //         toggle: require(`./images/${localStorage.getItem('themes')}/operate_show_aircraft_icon.svg`)
            //     },
            // },
            {
                isToogle: false,
                isShow: true,
                type: "transform",
                icon: {
                    type: "text",
                    defaluts: "2D",
                    toggle: "3D",
                },
            },
            {
                isToogle: false,
                isShow: true,
                type: "manage",
                icon: {
                    type: "img",
                    defaluts: require(`./images/${localStorage.getItem('themes')}/operate_manage_layer_icon.svg`),
                    toggle: require(`./images/${localStorage.getItem('themes')}/operate_manage_layer_icon.svg`),
                },
            },
            {
                isToogle: false,
                isShow: true,
                type: "config",
                icon: {
                    type: "img",
                    defaluts: {src: require(`./images/${localStorage.getItem('themes')}/map.svg`)},
                    toggle: {src: require(`./images/${localStorage.getItem('themes')}/map.svg`)},
                },
            },
        ],
    },
    waterAffairs: {
        manage: [
            { label: "影像", type: SCREENAGE },
            { label: "地形", type: TERRAIN },
            { label: "模型", type: MODAL },
            { label: "航线", type: OTHER },
            { label: "矢量", type: OTHER },
        ],
        operateion: [
            {
                isToogle: false,
                isShow: true,
                type: "transform",
                icon: {
                    type: "text",
                    defaluts: "2D",
                    toggle: "3D",
                },
            },
            {
                isToogle: false,
                isShow: true,
                type: "manage",
                icon: {
                    type: "img",
                    defaluts: require(`./images/${localStorage.getItem('themes')}/operate_manage_layer_icon.svg`),
                    toggle: require(`./images/${localStorage.getItem('themes')}/operate_manage_layer_icon.svg`),
                },
            },
            {
                isToogle: false,
                isShow: true,
                type: "config",
                icon: {
                    type: "img",
                    defaluts: {
                        src: require(`./images/${localStorage.getItem('themes')}/operate_config_map_icon.svg`),
                        id: 0,
                        name: "天地图",
                        type: "satellite",
                    },
                    toggle: {
                        src: require(`./images/${localStorage.getItem('themes')}/operate_config_map_icon.svg`),
                        id: 1,
                        name: "mapbox",
                        type: "street",
                    },
                },
            },
        ],
    },
};

const MAP_CONFIG = {
    defaultSrc: 0,
    defaultType: "satellite",
    maximumLevel: 18,
    mapList: [
        {
            name: "天地图",
            url: "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            subdomains: "0123",
        },
        {
            name: "mapbox街景图",
            url:
                "http://api.mapbox.com/v4/mapbox.streets-basic/{z}/{x}/{y}.png?access_token=pk.eyJ1IjoiZWx2aXNsY29kZSIsImEiOiJjamZya3RvdmUyMmF0MzNtZGp5ejlqMTN4In0.p3fWkV591iMyammqDjYaMQ",
            subdomains: "",
        },
        {
            name: "openStreet地图",
            url: "https://c.tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=6170aad10dfd42a38d4d8c709a536f38",
            subdomains: "1234",
        },
    ],
    orginMap: {
        mapUrl: "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
        mapSubdomains: "0123",
        lableUrl: "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
        lableSubdomains: "01234567",
    },
};

export { SCREENAGE, TERRAIN, MODAL, OTHER, LAYER_CONFIG, MAP_CONFIG };
