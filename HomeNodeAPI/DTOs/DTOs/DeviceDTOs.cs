namespace HomeNodeAPI.DTOs.DTOs
{
    public class DeviceDTOs
    {
        public record CreateDeviceDTO(string Name, string Type, string IpAddress);
        public record UpdateDeviceDTO(string Name, string Type, string IpAddress);
    }
}
