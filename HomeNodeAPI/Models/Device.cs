namespace HomeNodeAPI.Models
{
    public class Device
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Type { get; set; } = "ESP32";
        public string IpAddress { get; set; } = string.Empty;
        public string MqttTopic { get; set; } = string.Empty;
        public bool IsOn { get; set; } = false;
    }
}
