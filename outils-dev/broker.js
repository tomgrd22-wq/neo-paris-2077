// Broker MQTT local pour les tests (WebSocket sur le port 8888)
const aedes=require('aedes')();const http=require('http');const ws=require('websocket-stream');
const srv=http.createServer();ws.createServer({server:srv},aedes.handle);
srv.listen(8888,()=>console.log('Broker MQTT de test : ws://localhost:8888'));
