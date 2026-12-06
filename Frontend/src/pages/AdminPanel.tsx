import { useEffect, useState } from "react";
import api from "../api/client";
import styles from "../styles/AdminPanel.module.css";

interface Device {
  id: number;
  name: string;
  type: string;
  mqttTopic: string;
  ipAddress: string;
  isOn: boolean;
}

export default function AdminPanel() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("ESP32");
  const [mqttTopic, setMqttTopic] = useState("");
  const [ipAddress, setIpAddress] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchDevices = async () => {
    try {
      const response = await api.get<Device[]>("/Device");
      setDevices(response.data);
    } catch {
      setError("Failed to load devices.");
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const payload = { name, type, mqttTopic, ipAddress };

      if (editingId !== null) {
        await api.put(`/Device/${editingId}`, payload);
        setEditingId(null);
      } else {
        await api.post("/Device", payload);
      }

      setName("");
      setType("ESP32");
      setMqttTopic("");
      setIpAddress("");
      fetchDevices();
    } catch {
      setError("Failed to save device.");
    }
  };

  const handleEdit = (device: Device) => {
    setEditingId(device.id);
    setName(device.name);
    setType(device.type);
    setMqttTopic(device.mqttTopic ?? "");
    setIpAddress(device.ipAddress ?? "");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName("");
    setType("ESP32");
    setMqttTopic("");
    setIpAddress("");
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/Device/${id}`);
      fetchDevices();
    } catch {
      setError("Failed to delete device.");
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Admin Panel - Devices</h1>

      {error && <div className={styles.error}>{error}</div>}

      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Device name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className={styles.input}
        />
        <input
          type="text"
          placeholder="Type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          required
          className={styles.input}
        />
        <input
          type="text"
          placeholder="MQTT Topic (e.g. homenode/test/to-esp)"
          value={mqttTopic}
          onChange={(e) => setMqttTopic(e.target.value)}
          required
          className={styles.input}
        />
        <input
          type="text"
          placeholder="IP Address (optional)"
          value={ipAddress}
          onChange={(e) => setIpAddress(e.target.value)}
          className={styles.input}
        />

        <div className={styles.formActions}>
          <button type="submit" className={styles.primaryBtn}>
            {editingId !== null ? "Save changes" : "Add device"}
          </button>
          {editingId !== null && (
            <button type="button" onClick={handleCancelEdit} className={styles.secondaryBtn}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className={styles.list}>
        {devices.length === 0 ? (
          <p className={styles.empty}>No devices added yet.</p>
        ) : (
          devices.map((device) => (
            <div key={device.id} className={styles.card}>
              <div>
                <h3 className={styles.deviceName}>{device.name}</h3>
                <p className={styles.deviceMeta}>
                  {device.type} • {device.mqttTopic || "no MQTT topic"}
                  {device.ipAddress && ` • ${device.ipAddress}`}
                </p>
              </div>
              <div className={styles.cardActions}>
                <button onClick={() => handleEdit(device)} className={styles.editBtn}>
                  Edit
                </button>
                <button onClick={() => handleDelete(device.id)} className={styles.deleteBtn}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}