using HomeNodeAPI.Data;
using HomeNodeAPI.Models;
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

        public DeviceController(HomeNodeDbContext context)
        {
            _context = context;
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
            device.IpAddress = dto.IpAddress;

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
    }
}
