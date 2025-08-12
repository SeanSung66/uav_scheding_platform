import env from "@/env.js";
class Socket {
    constructor(type, uuid) {
        this.type = type;
        this.uuid = uuid;
    }

    init(callback) {
        const phone = localStorage.getItem("phone");
        const account = localStorage.getItem("account");
        const userName = account || phone;
        this.callback = typeof callback === "function" ? callback : () => {};
        this.websocket = new WebSocket(`${env.wsProtocol}//${env.wsBaseUrl}ws/${userName}/${this.type}/${this.uuid}`);
        this.websocket.onopen = this._onOpen.bind(this);
        this.websocket.onmessage = this._onMessage.bind(this);
        this.websocket.onerror = this._onError.bind(this);
        this.websocket.onclose = this._onClose.bind(this);
    }

    _onOpen() {
        const sendData = JSON.stringify({ test: "12345" });
        this.websocket.send(sendData);
    }

    _onMessage({ data: socketData }) {
        const { code, topic, param, msg } = JSON.parse(socketData);
        this.callback({ code, topic, param, msg });
    }

    _onError() {
        this.init(this.callback);
    }

    _onClose() {}

    close() {
        this.websocket.close();
    }
}


export { Socket };
