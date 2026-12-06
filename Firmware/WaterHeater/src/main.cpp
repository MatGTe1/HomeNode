#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include "secrets.h"

const int LED_PIN = 15;

const char* TOPIC_FROM_ESP = "homenode/test/from-esp";
const char* TOPIC_TO_ESP   = "homenode/test/to-esp";

WiFiClient espClient;
PubSubClient mqtt(espClient);

unsigned long lastMsgTime = 0;

void connectWiFi(){
  Serial.print("Connecting with WiFi...");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while(WiFi.status()!=WL_CONNECTED){
    delay(500);
    Serial.print(".");
  }
  Serial.println("WiFi connected | IP ESP32: " + WiFi.localIP().toString());
}

void connectMQTT(){
  while(!mqtt.connected()){
    Serial.print("Connecting with Mosquitto...");
    if(mqtt.connect("ESP32_C6_HomeNode")){
      Serial.println("Connected with Mosquitto");
      mqtt.subscribe(TOPIC_TO_ESP);
    } else {
      Serial.print(" Error, code: ");
      Serial.print(mqtt.state());
      Serial.println(" - trying again in 2s");
      delay(2000);
    }
  }
}

void mqttCallback(char *topic, byte* payload, unsigned int length){
  String message;
  for(unsigned int i=0;i<length;i++){
    message+=(char)payload[i];
  }

  Serial.print("[Received from PC] Topic: ");
  Serial.print(topic);
  Serial.print(" | Message: ");
  Serial.println(message);

  if(message == "ON"){
    digitalWrite(LED_PIN, HIGH);
    Serial.println("-> LED ON");
  } else if (message == "OFF"){
    digitalWrite(LED_PIN, LOW);
    Serial.println("-> LED OFF");
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
  delay(2000);
  
  connectWiFi();
  mqtt.setServer(MQTT_SERVER,MQTT_PORT);
  mqtt.setCallback(mqttCallback);
}

void loop() {
  if (!mqtt.connected()) {
    connectMQTT();
  }
  mqtt.loop();

  if (millis() - lastMsgTime > 5000) {
    lastMsgTime = millis();
    String msg = "Uptime: " + String(millis() / 1000) + "s | RSSI: " + String(WiFi.RSSI()) + " dBm";
    mqtt.publish(TOPIC_FROM_ESP, msg.c_str());
    Serial.println("[SEND TO PC] " + msg);
  }
}