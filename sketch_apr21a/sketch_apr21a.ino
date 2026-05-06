#include <WiFi.h>
#include <WebServer.h>

#define HEART_PIN 36
#define TRIG 5
#define ECHO 18

const char* ssid = "Nalin's F55";
const char* password = "11223344";

WebServer server(80);

int bpm = 0;
int distance = 0;

// Heart variables
int threshold = 1600;
bool pulseHigh = false;
unsigned long lastBeat = 0;

// Ultrasonic timer
unsigned long lastUltra = 0;

void handleData() {
  String json = "{";
  json += "\"heartRate\":" + String(bpm) + ",";
  json += "\"distance\":" + String(distance);
  json += "}";

  server.send(200, "application/json", json);
}

void setup() {
  Serial.begin(115200);

  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());

  server.on("/data", handleData);
  server.begin();
}

void loop() {

  server.handleClient();

  // ---------------- HEART SENSOR FAST ----------------
  int signal = analogRead(HEART_PIN);

  if (signal > threshold && !pulseHigh) {

    pulseHigh = true;

    unsigned long now = millis();
    unsigned long diff = now - lastBeat;

    if (diff > 400 && diff < 1500) {
      bpm = 60000 / diff;
    }

    lastBeat = now;
  }

  if (signal < threshold - 100) {
    pulseHigh = false;
  }

  // ---------------- ULTRASONIC EVERY 1 SEC ----------------
  if (millis() - lastUltra > 1000) {

    lastUltra = millis();

    digitalWrite(TRIG, LOW);
    delayMicroseconds(2);

    digitalWrite(TRIG, HIGH);
    delayMicroseconds(10);
    digitalWrite(TRIG, LOW);

    long duration = pulseIn(ECHO, HIGH, 25000);

    if (duration == 0) {
      distance = -1;
    } else {
      distance = duration * 0.034 / 2;
    }

    // print once per sec
    Serial.print("Heart: ");
    Serial.print(bpm);
    Serial.print(" BPM   Distance: ");

    if(distance == -1)
      Serial.println("No Object");
    else {
      Serial.print(distance);
      Serial.println(" cm");
    }
  }
}