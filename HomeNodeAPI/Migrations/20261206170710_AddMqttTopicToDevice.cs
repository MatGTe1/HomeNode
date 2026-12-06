using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HomeNodeAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddMqttTopicToDevice : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "MqttTopic",
                table: "Devices",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "MqttTopic",
                table: "Devices");
        }
    }
}
