let characteristicRX;
let token = localStorage.getItem("smartdoor_token") || null;

async function connectBLE() {
    try {
        const device = await navigator.bluetooth.requestDevice({
            acceptAllDevices: true,
            optionalServices: ["ffe0"]
        });

        const server = await device.gatt.connect();
        const service = await server.getPrimaryService("ffe0");

        characteristicRX = await service.getCharacteristic("ffe1");

        // Khi kết nối, yêu cầu ESP32 gửi token mới
        sendRaw("GET_TOKEN");

        alert("Đã kết nối Bluetooth!");
    } catch (error) {
        alert("Không thể kết nối: " + error);
    }
}

// Gửi lệnh BLE KHÔNG thêm token (raw command)
function sendRaw(cmd) {
    if (!characteristicRX) return alert("Chưa kết nối Bluetooth!");
    let data = new TextEncoder().encode(cmd);
    characteristicRX.writeValue(data);
}

// Gửi lệnh BLE CÓ token
function sendCMD(cmd) {
    if (!token) return alert("Chưa có TOKEN! Hãy kết nối BLE để nhận token.");
    sendRaw(`TOKEN:${token}|${cmd}`);
}

// Mở cửa
function openDoor() {
    sendCMD("OPEN");
}

// Đóng cửa
function closeDoor() {
    sendCMD("CLOSE");
}

// Trạng thái cửa
function getStatus() {
    sendCMD("STATUS");
}

// Nhận token từ ESP32
navigator.bluetooth.addEventListener("characteristicvaluechanged", event => {
    let value = new TextDecoder().decode(event.target.value);

    if (value.startsWith("TOKEN:")) {
        token = value.replace("TOKEN:", "").trim();

        // Lưu token vào bộ nhớ máy
        localStorage.setItem("smartdoor_token", token);

        // Hiện lên giao diện
        document.getElementById("tokenDisplay").innerText = token;
        document.getElementById("tokenBox").classList.remove("hidden");
    }
});
