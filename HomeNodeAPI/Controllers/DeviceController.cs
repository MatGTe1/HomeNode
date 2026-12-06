using HomeNodeAPI.Data;
using HomeNodeAPI.Models;
using HomeNodeAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using static HomeNodeAPI.DTOs.DTOs.DeviceDTOs;

namespace HomeNodeAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DeviceController : ControllerBase
    {
        private readonly HomeNodeDbContext _context;
        private readonly MqttService _mqttService;

        public DeviceController(HomeNodeDbContext context, MqttService mqttService)
        {
            _context = context;
            _mqttService = mqttService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Device>>> GetDevices()
        {
            return await _context.Devices.ToListAsync();
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<Device>> CreateDevice(CreateDeviceDTO dto)
        {
            var device = new Device
            {
                Name = dto.Name,
                Type = dto.Type,
                MqttTopic = dto.MqttTopic,
                IpAddress = dto.IpAddress
            };

            _context.Devices.Add(device);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetDevices), new { id = device.Id }, device);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateDevice(int id, UpdateDeviceDTO dto)
        {
            var device = await _context.Devices.FindAsync(id);
            if (device == null)
                return NotFound("Device not found");

            device.Name = dto.Name;
            device.Type = dto.Type;
            device.MqttTopic = dto.MqttTopic;
            device.IpAddress = dto.IpAddress ?? string.Empty;

            await _context.SaveChangesAsync();
            return Ok(device);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteDevice(int id)
        {
            var device = await _context.Devices.FindAsync(id);
            if (device == null)
                return NotFound("Device not found");

            _context.Devices.Remove(device);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPatch("{id}/state")]
        public async Task<IActionResult> UpdateState(int id, [FromBody] bool isOn)
        {
            var device = await _context.Devices.FindAsync(id);
            if (device == null) return NotFound();

            if (string.IsNullOrWhiteSpace(device.MqttTopic))
                return BadRequest("Device has no MQTT topic configured.");

            device.IsOn = isOn;
            await _context.SaveChangesAsync();

            var payload = isOn ? "ON" : "OFF";
            await _mqttService.PublishAsync(device.MqttTopic, payload);

            return Ok(device);
        }
    }
}
