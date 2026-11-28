#include <Arduino.h>

void setup() {
  Serial.begin(115200);

  delay(2000);
  Serial.println("Ready");
}

void loop() {
  Serial.println("Message from ESP32...");
  delay(2000);
}