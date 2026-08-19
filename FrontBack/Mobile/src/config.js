// Endereço do servidor (Server/index.js). Como o celular/emulador não roda na
// mesma origem do servidor (diferente do site, que era servido pelo próprio
// Express), aqui é preciso o IP da máquina onde o `node index.js` está rodando.
//
// Como descobrir o IP: no Windows, abra o cmd/PowerShell e rode `ipconfig`,
// procure "Endereço IPv4" da sua rede Wi-Fi/Ethernet (algo como 192.168.0.10).
//
// - Emulador Android: pode usar http://10.0.2.2:3000 (atalho do emulador
//   para o "localhost" da máquina host).
// - Dispositivo físico (Expo Go): use o IP da rede local, ex: http://192.168.0.10:3000
//   (celular e computador precisam estar na mesma rede Wi-Fi).
export const API_URL = "http://192.168.0.155:3000";
