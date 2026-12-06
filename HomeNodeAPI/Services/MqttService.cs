using MQTTnet;

namespace HomeNodeAPI.Services
{
    public class MqttService : IAsyncDisposable
    {
        private readonly IMqttClient _mqttClient;
        private readonly MqttClientOptions _options;

        public MqttService(IConfiguration configuration)
        {
            var host = configuration["MqttSettings:Host"];
            var port = int.Parse(configuration["MqttSettings:Port"]);
            var clientID = configuration["MqttSettings:ClientID"];

            var factory = new MqttClientFactory();
            _mqttClient = factory.CreateMqttClient();

            _options = new MqttClientOptionsBuilder()
                .WithTcpServer(host,port)
                .WithClientId(clientID)
                .Build();
        }

        public async Task PublishAsync(string topic, string payload)
        {
            if (!_mqttClient.IsConnected)
            {
                await _mqttClient.ConnectAsync(_options);
            }

            var message = new MqttApplicationMessageBuilder()
                .WithTopic(topic)
                .WithPayload(payload)
                .Build();

            await _mqttClient.PublishAsync(message);
        }

        public async ValueTask DisposeAsync()
        {
            if (_mqttClient.IsConnected)
            {
                await _mqttClient.DisconnectAsync();
            }
            _mqttClient.Dispose();
        }
    }
}
